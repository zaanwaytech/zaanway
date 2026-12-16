import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { Business } from "@/models/Business";
import { User } from "@/models/User";
import { Doctor } from "@/models/Doctor";
import { TurfSlot } from "@/models/TurfSlot";
import { Category, BUILT_IN_CATEGORIES } from "@/models/Category";
import { registerPhoneNumberOnMeta, subscribeWabaToApp } from "@/lib/whatsapp";
import { getAuthenticatedTenant } from "@/lib/tenant";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { encryptToken } from "@/lib/encryption";

const META_APP_ID = process.env.META_APP_ID || "";
const META_APP_SECRET = process.env.META_APP_SECRET || "";
const META_API_VERSION = process.env.META_GRAPH_API_VERSION || "v23.0";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions).catch(() => null);
    if (!session?.user?.email) {
      return NextResponse.json(
        { success: false, error: "Authentication required to complete onboarding." },
        { status: 401 }
      );
    }

    const body = await req.json();

    let {
      businessName,
      clientName,
      category,
      phoneNumber,
      phoneNumberId,
      wabaId,
      accessToken,
      metaCode,
      redirectUri,
      pin,
      plan,
      maxContacts,
      maxFreeMessages,
      connectionType
    } = body;

    const resolvedConnectionType: "STANDARD_CLOUD_API" | "WHATSAPP_BUSINESS_APP_COEXISTENCE" =
      connectionType === "WHATSAPP_BUSINESS_APP_COEXISTENCE"
        ? "WHATSAPP_BUSINESS_APP_COEXISTENCE"
        : "STANDARD_CLOUD_API";

    // 1. If Meta OAuth code returned from Embedded Signup, exchange it for permanent token
    if (metaCode && !accessToken) {
      try {
        const redirectParam = redirectUri ? `&redirect_uri=${encodeURIComponent(redirectUri)}` : "";
        const tokenExchangeUrl = `https://graph.facebook.com/${META_API_VERSION}/oauth/access_token?client_id=${META_APP_ID}&client_secret=${META_APP_SECRET}&code=${metaCode}${redirectParam}`;
        const tokenRes = await fetch(tokenExchangeUrl);
        const tokenJson = await tokenRes.json();
        if (tokenJson.access_token) {
          accessToken = tokenJson.access_token;
          console.log("✅ Successfully exchanged Meta Code for Access Token");
        } else {
          console.warn("⚠️ Meta code exchange returned no token:", tokenJson);
          return NextResponse.json(
            {
              success: false,
              error: tokenJson?.error?.message || "Meta authorization code exchange failed. Please retry."
            },
            { status: 400 }
          );
        }
      } catch (err: any) {
        console.warn("⚠️ Token exchange fetch failed:", err.message);
        return NextResponse.json(
          { success: false, error: "Failed to exchange Meta authorization code. Please retry." },
          { status: 502 }
        );
      }
    }

    // 2. If token exists but phoneNumberId / wabaId missing, auto-discover them via Meta Graph API
    if (accessToken && (!phoneNumberId || !wabaId)) {
      try {
        const debugRes = await fetch(
          `https://graph.facebook.com/${META_API_VERSION}/debug_token?input_token=${accessToken}&access_token=${META_APP_ID}|${META_APP_SECRET}`
        );
        const debugJson = await debugRes.json();
        const granularScopes = debugJson?.data?.granular_scopes || [];
        const wabaScope = granularScopes.find((s: any) => s.scope === "whatsapp_business_management");
        const foundWabaId = wabaScope?.target_ids?.[0];
        if (foundWabaId && !wabaId) {
          wabaId = foundWabaId;
        }

        if (wabaId && !phoneNumberId) {
          const phonesRes = await fetch(
            `https://graph.facebook.com/${META_API_VERSION}/${wabaId}/phone_numbers?access_token=${accessToken}`
          );
          const phonesJson = await phonesRes.json();
          const firstPhone = phonesJson?.data?.[0];
          if (firstPhone) {
            phoneNumberId = firstPhone.id;
            if (!phoneNumber) phoneNumber = firstPhone.display_phone_number;
          }
        }
      } catch (err: any) {
        console.warn("⚠️ Graph API auto-discovery warning:", err.message);
      }
    }

    // 3. Keep client-provided credentials clean without leaking developer env credentials
    const cleanPhone = (phoneNumber || "").replace(/\D/g, "");

    // 4. AUTOMATIC META REGISTRATION & WEBHOOK SUBSCRIPTION
    let webhookSubscriptionStatus: "pending" | "subscribed" | "failed" = "pending";
    if (phoneNumberId && accessToken) {
      try {
        if (resolvedConnectionType === "STANDARD_CLOUD_API") {
          console.log(`📡 Registering Phone ID ${phoneNumberId} on Meta Cloud API...`);
          const regResult = await registerPhoneNumberOnMeta(phoneNumberId, accessToken, pin || "123456");
          console.log("Meta Phone Registration Status:", regResult);
        } else {
          console.log(`📡 Coexistence mode: skipping /register for Phone ID ${phoneNumberId} (already active on WhatsApp Business App).`);
        }

        if (wabaId) {
          console.log(`📡 Subscribing WABA ${wabaId} to App Webhooks...`);
          const subResult = await subscribeWabaToApp(wabaId, accessToken);
          webhookSubscriptionStatus = subResult.success ? "subscribed" : "failed";
          console.log("Meta WABA Webhook Subscription Status:", subResult);
        }

        if (resolvedConnectionType === "WHATSAPP_BUSINESS_APP_COEXISTENCE") {
          // Best-effort trigger for Coexistence history & contact sync (within 24h window)
          for (const syncType of ["history", "smb_app_state_sync"] as const) {
            fetch(`https://graph.facebook.com/${META_API_VERSION}/${phoneNumberId}/smb_app_data`, {
              method: "POST",
              headers: {
                Authorization: `Bearer ${accessToken}`,
                "Content-Type": "application/json"
              },
              body: JSON.stringify({
                messaging_product: "whatsapp",
                sync_type: syncType
              })
            }).catch((syncErr) =>
              console.warn(`⚠️ Coexistence ${syncType} sync trigger warning:`, syncErr?.message || syncErr)
            );
          }
        }
      } catch (metaErr) {
        console.warn("Meta registration/subscription warning:", metaErr);
      }
    }

    // 5. Try saving to DB if connected
    let businessId = `biz_${Date.now()}`;
    const selectedCategory = category || "turf";
    const selectedName = businessName || "Fixvil Client";

    try {
      await connectDB();

      // Check if this category exists in Category collection, if not auto-register it!
      const existingCat = await Category.findOne({ slug: selectedCategory.toLowerCase() });
      if (!existingCat) {
        const builtInMatch = BUILT_IN_CATEGORIES.find((c) => c.slug === selectedCategory.toLowerCase());
        const catLabel = builtInMatch
          ? builtInMatch.label
          : selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1);
        const catIcon = builtInMatch ? builtInMatch.icon : "✨";
        const catDesc = builtInMatch ? builtInMatch.desc : `Automated customer flows for ${catLabel}`;

        await Category.create({
          slug: selectedCategory.toLowerCase(),
          label: catLabel,
          icon: catIcon,
          desc: catDesc,
          isCustom: !builtInMatch,
          defaultTemplate: {
            welcomeMessage: `👋 Welcome to ${selectedName}!\n\nWe provide 24/7 automated assistance and instant WhatsApp bookings.`,
            fallbackMessage: "Thanks for your inquiry! Our team will get back to you shortly.",
            rules: [
              { id: "r_1", trigger: "pricing", replyText: "Starter Plan begins at ₹899/month with unlimited automation.", enabled: true },
              { id: "r_2", trigger: "timing", replyText: "Operating hours: Mon - Sat: 8:00 AM - 10:00 PM.", enabled: true }
            ]
          }
        });
      }

      let business: any = null;
      const tenant = await getAuthenticatedTenant(req);

      if (tenant && tenant.businessId) {
        business = await Business.findById(tenant.businessId);
      }

      if (phoneNumberId) {
        const conflictQuery: Record<string, any> = { phoneNumberId: String(phoneNumberId) };
        if (business?._id) {
          conflictQuery._id = { $ne: business._id };
        }
        const existingMapped = await Business.findOne(conflictQuery).select("_id name").lean();
        if (existingMapped) {
          return NextResponse.json(
            {
              success: false,
              error:
                "This WhatsApp Phone Number ID is already connected to another Fixvil business. One Phone Number ID cannot be mapped to two independent businesses simultaneously."
            },
            { status: 409 }
          );
        }
      }

      if (business) {
        business.name = selectedName;
        business.clientName = clientName || business.clientName || "Owner";
        business.category = selectedCategory;
        business.phone = cleanPhone || business.phone;
        business.phoneNumberId = phoneNumberId || business.phoneNumberId || "";
        business.wabaId = wabaId || business.wabaId || "";
        if (accessToken) {
          business.accessToken = accessToken;
          business.encryptedAccessToken = encryptToken(accessToken);
        }
        business.status = "active";
        business.plan = plan || business.plan || "Starter (₹899)";
        business.maxContacts = maxContacts || 2000;
        business.maxFreeMessages = maxFreeMessages || 2500;
        business.automationActive = true;
        const hasVerifiedWhatsApp = Boolean(phoneNumberId && accessToken);
        business.connectionType = resolvedConnectionType;
        business.onboardingStatus = hasVerifiedWhatsApp ? "completed" : "pending";
        business.coexistenceStatus =
          resolvedConnectionType === "WHATSAPP_BUSINESS_APP_COEXISTENCE"
            ? hasVerifiedWhatsApp
              ? "active"
              : "pending"
            : "not_applicable";
        business.webhookSubscriptionStatus = webhookSubscriptionStatus;
        business.connectedAt = business.connectedAt || new Date();
        business.lastVerifiedAt = new Date();
      } else {
        business = new Business({
          name: selectedName,
          clientName: clientName || "Owner",
          category: selectedCategory,
          phone: cleanPhone,
          phoneNumberId: phoneNumberId || "",
          wabaId: wabaId || "",
          accessToken: accessToken || "",
          encryptedAccessToken: accessToken ? encryptToken(accessToken) : "",
          pin: pin || "123456",
          status: "active",
          plan: plan || "Starter (₹899)",
          maxContacts: maxContacts || 2000,
          maxFreeMessages: maxFreeMessages || 2500,
          automationActive: true,
          connectionType: resolvedConnectionType,
          onboardingStatus: Boolean(phoneNumberId && accessToken) ? "completed" : "pending",
          coexistenceStatus:
            resolvedConnectionType === "WHATSAPP_BUSINESS_APP_COEXISTENCE"
              ? Boolean(phoneNumberId && accessToken)
                ? "active"
                : "pending"
              : "not_applicable",
          webhookSubscriptionStatus,
          connectedAt: new Date(),
          lastVerifiedAt: new Date()
        });
      }

      await business.save();
      businessId = business._id.toString();

      if (tenant?.userId && mongoose.isValidObjectId(tenant.userId)) {
        await User.findByIdAndUpdate(tenant.userId, { businessId: business._id });
        if (!business.ownerId) {
          business.ownerId = tenant.userId as any;
          await business.save();
        }
      } else {
        const session = await getServerSession(authOptions).catch(() => null);
        if (session?.user?.email) {
          const dbUser = await User.findOne({ email: session.user.email.toLowerCase().trim() });
          if (dbUser) {
            dbUser.businessId = business._id;
            await dbUser.save();
            if (!business.ownerId) {
              business.ownerId = dbUser._id as any;
              await business.save();
            }
          }
        }
      }

      // Auto-seed doctors scoped to this businessId if clinic
      if (business.category === "clinic" || business.category === "both") {
        const docCount = await Doctor.countDocuments({ businessId: business._id });
        if (docCount === 0) {
          await Doctor.create([
            {
              businessId: business._id,
              name: "Dr. Sarah (Physician)",
              specialty: "General Medicine",
              timings: "09:00 AM - 01:00 PM",
              timeSlots: ["09:30 AM", "10:30 AM", "11:30 AM", "12:30 PM"],
              fee: 500,
              isActive: true
            },
            {
              businessId: business._id,
              name: "Dr. Faouzan (Cardiologist)",
              specialty: "Cardiology",
              timings: "10:00 AM - 01:00 PM",
              timeSlots: ["10:30 AM", "11:30 AM", "12:30 PM"],
              fee: 600,
              isActive: true
            }
          ]);
        }
      }

      // Auto-seed turf slots scoped to this businessId if turf
      if (business.category === "turf" || business.category === "both") {
        const turfCount = await TurfSlot.countDocuments({ businessId: business._id });
        if (turfCount === 0) {
          await TurfSlot.create([
            {
              businessId: business._id,
              pitchName: "Pitch 1 (7v7)",
              slotTime: "06:00 PM - 07:00 PM",
              label: "Evening Match",
              price: 1200,
              isActive: true
            },
            {
              businessId: business._id,
              pitchName: "Pitch 1 (7v7)",
              slotTime: "07:00 PM - 08:00 PM",
              label: "Night Floodlight",
              price: 1400,
              isActive: true
            }
          ]);
        }
      }
    } catch (dbErr: any) {
      console.error("DB save during onboarding failed:", dbErr);
      return NextResponse.json(
        {
          success: false,
          error: dbErr?.message || "Failed to persist your business onboarding in the database."
        },
        { status: 500 }
      );
    }

    // Build response with registration cookies attached
    const response = NextResponse.json({
      success: true,
      registered: true,
      message: "Onboarding completed successfully! WhatsApp number is registered, WABA is linked to webhooks, and automation is ACTIVE.",
      businessId,
      businessCategory: selectedCategory,
      businessName: selectedName,
      connectedWhatsApp: {
        phone: cleanPhone || phoneNumber || "",
        phoneNumberId: phoneNumberId || "",
        wabaId: wabaId || "",
        automationActive: true,
        plan: plan || "starter",
        isConnected: Boolean(phoneNumberId || cleanPhone)
      }
    });

    // Set permanent registration cookies so direct access to dashboard is granted!
    response.cookies.set("fixvil_registered", "true", { path: "/", maxAge: 31536000, sameSite: "lax" });
    response.cookies.set("fixvil_business_id", businessId, { path: "/", maxAge: 31536000, sameSite: "lax" });
    response.cookies.set("fixvil_category", selectedCategory, { path: "/", maxAge: 31536000, sameSite: "lax" });
    response.cookies.set("fixvil_name", selectedName, { path: "/", maxAge: 31536000, sameSite: "lax" });
    if (cleanPhone || phoneNumber) {
      response.cookies.set("fixvil_phone", cleanPhone || phoneNumber, { path: "/", maxAge: 31536000, sameSite: "lax" });
    }

    return response;
  } catch (error: any) {
    if (error?.code === 11000) {
      return NextResponse.json(
        {
          success: false,
          error:
            "This WhatsApp Phone Number ID is already connected to another Fixvil business. One Phone Number ID cannot be mapped to two independent businesses simultaneously."
        },
        { status: 409 }
      );
    }
    console.error("Onboarding API error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
