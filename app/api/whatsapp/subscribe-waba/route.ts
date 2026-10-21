import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Business } from "@/models/Business";

const META_API_VERSION = process.env.META_GRAPH_API_VERSION || "v23.0";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json().catch(() => ({}));

    let business = (await Business.findOne({ status: "active" })) || (await Business.findOne());

    const wabaId = body.wabaId || business?.wabaId || "1405070211688783";
    const phoneId = body.phoneNumberId || business?.phoneNumberId || "104928374829102";
    const token = body.accessToken || business?.accessToken || process.env.WHATSAPP_ACCESS_TOKEN;
    const pin = body.pin || "123456";

    if (!token) {
      return NextResponse.json({
        success: false,
        error: "Meta Access Token is required. Please paste your Access Token from Meta Developer Portal > WhatsApp > API Setup."
      }, { status: 400 });
    }

    const results: Record<string, any> = {};

    // 1. Subscribe WABA to Webhook Events
    if (wabaId) {
      console.log(`📡 [WABA Subscription] Subscribing WABA ${wabaId} to App webhooks...`);
      const subRes = await fetch(
        `https://graph.facebook.com/${META_API_VERSION}/${wabaId}/subscribed_apps`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      const subJson = await subRes.json();
      results.wabaSubscription = subJson;
      console.log("📡 [WABA Subscription Result]:", subJson);
    }

    // 2. Ensure Phone Number is Registered for Double Ticks
    if (phoneId) {
      console.log(`📡 [Phone Registration] Registering Phone ID ${phoneId} on Meta Cloud API...`);
      const regRes = await fetch(
        `https://graph.facebook.com/${META_API_VERSION}/${phoneId}/register`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            pin: String(pin)
          })
        }
      );
      const regJson = await regRes.json();
      results.phoneRegistration = regJson;
      console.log("📡 [Phone Registration Result]:", regJson);
    }

    // 3. Save validated credentials to DB
    if (business) {
      if (token) business.accessToken = token;
      if (wabaId) business.wabaId = wabaId;
      if (phoneId) business.phoneNumberId = phoneId;
      business.automationActive = true;
      await business.save();
    }

    const isSubscribed = results.wabaSubscription?.success === true;
    const isRegistered = results.phoneRegistration?.success === true;

    if (isSubscribed || isRegistered) {
      return NextResponse.json({
        success: true,
        message: "✅ Successfully linked WABA to Webhook and verified Cloud API registration! Incoming messages will now reach Fixvil.",
        details: results
      });
    }

    return NextResponse.json({
      success: false,
      error: results.wabaSubscription?.error?.message || results.phoneRegistration?.error?.message || "Meta API subscription check failed.",
      details: results
    }, { status: 400 });

  } catch (error: any) {
    console.error("Subscribe WABA error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
