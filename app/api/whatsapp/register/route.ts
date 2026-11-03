import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Business } from "@/models/Business";
import { registerPhoneNumberOnMeta, getWhatsAppCredentials } from "@/lib/whatsapp";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json().catch(() => ({}));

    const creds = await getWhatsAppCredentials({
      phoneNumberId: body.phoneNumberId
    });

    const phoneId = body.phoneNumberId || creds.phoneNumberId;
    const token = body.accessToken || creds.accessToken;
    const pin = body.pin || "123456";

    if (!phoneId) {
      return NextResponse.json(
        { success: false, error: "Phone Number ID is required to register on Meta Cloud API." },
        { status: 400 }
      );
    }

    if (!token) {
      return NextResponse.json(
        { success: false, error: "Meta Access Token is required to register." },
        { status: 400 }
      );
    }

    console.log(`📡 Calling Meta Graph API /register for Phone ID: ${phoneId}...`);
    const regResult = await registerPhoneNumberOnMeta(phoneId, token, pin);

    if (regResult.success) {
      if (creds.businessId) {
        await Business.findByIdAndUpdate(creds.businessId, {
          automationActive: true,
          status: "active"
        });
      }

      return NextResponse.json({
        success: true,
        message: "Phone number registered successfully on Meta Cloud API! Double ticks are now active.",
        metaResponse: regResult.details
      });
    }

    return NextResponse.json(
      {
        success: false,
        error: regResult.message || "Failed to register number on Meta",
        metaResponse: regResult.details
      },
      { status: 400 }
    );
  } catch (error: any) {
    console.error("Register endpoint error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
