import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Business } from "@/models/Business";
import { subscribeWabaToApp, getWhatsAppCredentials } from "@/lib/whatsapp";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json().catch(() => ({}));

    const creds = await getWhatsAppCredentials({
      wabaId: body.wabaId,
      phoneNumberId: body.phoneNumberId
    });

    const wabaId = body.wabaId || creds.wabaId || "4474921252776291";
    const phoneId = body.phoneNumberId || creds.phoneNumberId || "1390548524140017";
    const token = body.accessToken || creds.accessToken;

    if (!token) {
      return NextResponse.json(
        {
          success: false,
          error: "Meta Access Token is required. Please paste your Access Token from Meta Developer Portal > WhatsApp > API Setup."
        },
        { status: 400 }
      );
    }

    const subResult = await subscribeWabaToApp(wabaId, token);

    // Save validated credentials to DB
    if (creds.businessId) {
      await Business.findByIdAndUpdate(creds.businessId, {
        accessToken: token,
        wabaId,
        phoneNumberId: phoneId,
        automationActive: true,
        status: "active"
      });
    }

    if (subResult.success) {
      return NextResponse.json({
        success: true,
        message: "✅ Successfully linked WABA to Webhook! Incoming messages will now reach Fixvil.",
        details: subResult.details
      });
    }

    return NextResponse.json(
      {
        success: false,
        error: subResult.message || "Meta API subscription check failed.",
        details: subResult.details
      },
      { status: 400 }
    );
  } catch (error: any) {
    console.error("Subscribe WABA error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
