import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Business } from "@/models/Business";
import { Doctor } from "@/models/Doctor";
import { TurfSlot } from "@/models/TurfSlot";

const META_APP_ID = process.env.META_APP_ID || "1020860290572585";
const META_APP_SECRET = process.env.META_APP_SECRET || "fcab3bf6e2f6e7f2410d32300352487d";
const META_API_VERSION = process.env.META_GRAPH_API_VERSION || "v23.0";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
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
      pin,
      plan,
      maxContacts,
      maxFreeMessages
    } = body;

    // 1. If Meta OAuth code returned from Embedded Signup, exchange it for permanent token
    if (metaCode && !accessToken) {
      try {
        const tokenExchangeUrl = `https://graph.facebook.com/${META_API_VERSION}/oauth/access_token?client_id=${META_APP_ID}&client_secret=${META_APP_SECRET}&code=${metaCode}`;
        const tokenRes = await fetch(tokenExchangeUrl);
        const tokenJson = await tokenRes.json();
        if (tokenJson.access_token) {
          accessToken = tokenJson.access_token;
          console.log("✅ Successfully exchanged Meta Code for Access Token");
        } else {
          console.warn("⚠️ Meta code exchange returned no token:", tokenJson);
        }
      } catch (err: any) {
        console.warn("⚠️ Token exchange fetch failed:", err.message);
      }
    }

    // 2. If token exists but phoneNumberId / wabaId missing, query Meta Graph API to find them
    if (accessToken && (!phoneNumberId || !wabaId)) {
      try {
        // Query businesses or debug token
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
        console.warn("⚠️ Graph API account query warning:", err.message);
      }
    }

    // 3. AUTOMATIC REGISTRATION FOR DOUBLE TICKS (Crucial!)
    // When a phone number is registered on Meta Cloud API, it goes LIVE and incoming messages get DOUBLE TICKS
    if (phoneNumberId && accessToken) {
      try {
        console.log(`📡 Registering Phone Number ID ${phoneNumberId} on Meta Cloud API...`);
        const regRes = await fetch(
          `https://graph.facebook.com/${META_API_VERSION}/${phoneNumberId}/register`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              messaging_product: "whatsapp",
              pin: pin || "123456"
            })
          }
        );
        const regJson = await regRes.json();
        console.log("✅ Meta Registration result:", regJson);
      } catch (regErr: any) {
        console.warn("⚠️ Phone registration API call warning:", regErr.message);
      }

      // Also subscribe the WABA to receive Webhook events
      if (wabaId) {
        try {
          console.log(`📡 Subscribing WABA ${wabaId} to App Webhooks...`);
          const subRes = await fetch(
            `https://graph.facebook.com/${META_API_VERSION}/${wabaId}/subscribed_apps`,
            {
              method: "POST",
              headers: { Authorization: `Bearer ${accessToken}` }
            }
          );
          const subJson = await subRes.json();
          console.log("✅ Subscribed Apps result:", subJson);
        } catch (subErr: any) {
          console.warn("⚠️ Subscribed apps API call warning:", subErr.message);
        }
      }
    }

    // 4. Update or Create Business in MongoDB
    let business = await Business.findOne({ status: "active" });
    if (!business) {
      business = await Business.findOne() || new Business();
    }

    business.name = businessName || "Sol Clinic & Turf";
    business.category = category || "clinic";
    if (phoneNumber) business.phone = String(phoneNumber).replace(/\s+/g, "");
    if (phoneNumberId) business.phoneNumberId = String(phoneNumberId).trim();
    if (wabaId) business.wabaId = String(wabaId).trim();
    if (accessToken) business.accessToken = String(accessToken).trim();

    business.status = "active";
    business.automationActive = true;
    business.plan = plan || "Starter (₹899)";
    business.maxContacts = maxContacts || 2000;
    business.maxFreeMessages = maxFreeMessages || 2500;

    await business.save();

    // Auto-seed doctors if clinic and none exist
    if (category === "clinic" || category === "both") {
      const docCount = await Doctor.countDocuments();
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
            name: "Dr. Ahmed (Pediatrician)",
            specialty: "Child Specialist",
            timings: "02:00 PM - 06:00 PM",
            timeSlots: ["02:30 PM", "03:30 PM", "04:30 PM", "05:30 PM"],
            fee: 600,
            isActive: true
          },
          {
            businessId: business._id,
            name: "Dr. Priya (Cardiologist)",
            specialty: "Heart & General",
            timings: "06:00 PM - 09:00 PM",
            timeSlots: ["06:30 PM", "07:30 PM", "08:30 PM"],
            fee: 800,
            isActive: true
          }
        ]);
      }
    }

    // Auto-seed turf slots if turf and none exist
    if (category === "turf" || category === "both") {
      const turfCount = await TurfSlot.countDocuments();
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
          },
          {
            businessId: business._id,
            pitchName: "Pitch 2 (5v5)",
            slotTime: "08:00 PM - 09:00 PM",
            label: "Prime Slot",
            price: 1000,
            isActive: true
          },
          {
            businessId: business._id,
            pitchName: "Pitch 2 (5v5)",
            slotTime: "09:00 PM - 10:00 PM",
            label: "Late Night Match",
            price: 1000,
            isActive: true
          }
        ]);
      }
    }

    return NextResponse.json({
      success: true,
      message: "Onboarding completed successfully with Starter Plan (₹899)",
      businessId: business._id,
      connectedWhatsApp: {
        phone: business.phone,
        phoneNumberId: business.phoneNumberId,
        wabaId: business.wabaId,
        isConnected: Boolean(business.phoneNumberId || business.phone)
      }
    });
  } catch (error: any) {
    console.error("Onboarding API error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
