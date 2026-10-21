import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Business } from "@/models/Business";

const API_VERSION = process.env.META_GRAPH_API_VERSION || "v23.0";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json().catch(() => ({}));

    let business = (await Business.findOne({ status: "active" })) || (await Business.findOne());

    const phoneId = body.phoneNumberId || business?.phoneNumberId || process.env.WHATSAPP_PHONE_NUMBER_ID;
    const token = body.accessToken || business?.accessToken || process.env.WHATSAPP_ACCESS_TOKEN;
    let recipient = body.recipientPhone || business?.phone || "8943139694";
    const textToSend = body.messageText || business?.automations?.welcomeMessage || "👋 Test Message from Fixvil WhatsApp Automation!";

    // Format phone to international format without + or spaces
    recipient = recipient.replace(/\D/g, "");
    if (recipient.length === 10) {
      recipient = "91" + recipient; // default India prefix
    }

    if (!phoneId) {
      return NextResponse.json({
        success: false,
        error: "Missing Phone Number ID. Please configure your Meta Phone Number ID in Settings or Automation."
      }, { status: 400 });
    }

    if (!token) {
      return NextResponse.json({
        success: false,
        error: "Missing Meta Access Token. Please paste your Access Token from Meta Developer Portal > WhatsApp > API Setup."
      }, { status: 400 });
    }

    console.log(`📡 [Test Send] Sending test message to ${recipient} via Phone ID ${phoneId}...`);

    const metaRes = await fetch(`https://graph.facebook.com/${API_VERSION}/${phoneId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: recipient,
        type: "text",
        text: { body: textToSend }
      })
    });

    const metaJson = await metaRes.json();
    console.log("📡 [Test Send Response]:", metaJson);

    if (metaJson.messages && metaJson.messages.length > 0) {
      return NextResponse.json({
        success: true,
        message: `✅ Test message successfully sent to ${recipient}! Check your WhatsApp now.`,
        metaData: metaJson
      });
    }

    return NextResponse.json({
      success: false,
      error: metaJson.error?.message || "Meta API rejected message send request.",
      metaDetails: metaJson.error
    }, { status: 400 });

  } catch (error: any) {
    console.error("Test send API error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
