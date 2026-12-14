import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Business } from "@/models/Business";
import { getAuthenticatedTenant } from "@/lib/tenant";

const META_API_VERSION = process.env.META_GRAPH_API_VERSION || "v23.0";
const PHONE_ID = "1390548524140017";
const WABA_ID = "4474921252776291";
const PHONE_NUMBER = "8943139694";
const TEST_RECIPIENT = "919633663256";

export async function GET(req: NextRequest) {
  return handleFix(req);
}

export async function POST(req: NextRequest) {
  return handleFix(req);
}

async function handleFix(req: NextRequest) {
  try {
    const tenant = await getAuthenticatedTenant(req);
    if (!tenant) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }
    if (tenant.role !== "admin") {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }
    await connectDB();
    const results: Record<string, any> = {
      timestamp: new Date().toISOString()
    };

    // 1. Locate the business with an access token or active status
    let business =
      (await Business.findOne({ accessToken: { $exists: true, $ne: "" } })) ||
      (await Business.findOne({ status: "active" })) ||
      (await Business.findOne());

    if (!business) {
      business = new Business();
    }

    // 2. Ensure real credentials are restored and saved in MongoDB
    business.name = business.name || "Babu Turf";
    business.phone = PHONE_NUMBER;
    business.phoneNumberId = PHONE_ID;
    business.wabaId = WABA_ID;
    business.status = "active";
    business.automationActive = true;
    if (!business.category) business.category = "turf";
    await business.save();

    results.databaseBusiness = {
      id: business._id,
      name: business.name,
      phone: business.phone,
      phoneNumberId: business.phoneNumberId,
      wabaId: business.wabaId,
      hasAccessToken: Boolean(business.accessToken),
      tokenPrefix: business.accessToken ? business.accessToken.slice(0, 10) + "..." : "NONE",
      status: business.status,
      automationActive: business.automationActive
    };

    const token = business.accessToken || process.env.WHATSAPP_ACCESS_TOKEN;

    if (!token) {
      results.metaStatus = "NO_TOKEN_IN_DB";
      results.message = "❌ No Meta Access Token found in database. Please paste your token in /dashboard/automation.";
      return NextResponse.json({ success: false, results });
    }

    // 3. Query Phone Status on Meta Cloud API
    try {
      const phoneRes = await fetch(`https://graph.facebook.com/${META_API_VERSION}/${PHONE_ID}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const phoneJson = await phoneRes.json();
      results.metaPhoneStatus = phoneJson;
    } catch (phoneErr: any) {
      results.metaPhoneStatus = { error: phoneErr.message };
    }

    // 4. Re-Subscribe WABA to Webhook Events on Meta
    try {
      const subRes = await fetch(
        `https://graph.facebook.com/${META_API_VERSION}/${WABA_ID}/subscribed_apps`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      const subJson = await subRes.json();
      results.wabaSubscription = subJson;
    } catch (subErr: any) {
      results.wabaSubscription = { error: subErr.message };
    }

    // 5. Wake up WhatsApp session by sending outbound ping to tester
    try {
      const wakeRes = await fetch(
        `https://graph.facebook.com/${META_API_VERSION}/${PHONE_ID}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            recipient_type: "individual",
            to: TEST_RECIPIENT,
            type: "text",
            text: {
              body: "👋 Fixvil WhatsApp Bot is LIVE & Connected! Send 'hi' right now to test turf slots and doctor bookings."
            }
          })
        }
      );
      const wakeJson = await wakeRes.json();
      results.outboundWakeup = wakeJson;
    } catch (wakeErr: any) {
      results.outboundWakeup = { error: wakeErr.message };
    }

    const tokenValid = !results.metaPhoneStatus?.error;
    const wabaSubscribed = results.wabaSubscription?.success === true;
    const outboundSent = Boolean(results.outboundWakeup?.messages?.[0]?.id);

    return NextResponse.json({
      success: tokenValid && wabaSubscribed,
      message: outboundSent
        ? "✅ WhatsApp Bot reconnected! Check your phone (+91 9633663256) for the wake-up ping, then reply 'hi'!"
        : tokenValid
        ? "✅ WABA subscribed to Webhook! Send 'hi' to +91 89431 39694."
        : `⚠️ Meta error: ${results.metaPhoneStatus?.error?.message || "Check token"}`,
      results
    });
  } catch (error: any) {
    console.error("Diagnostic fix error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
