import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Business } from "@/models/Business";
import { subscribeWabaToApp, getWhatsAppCredentials } from "@/lib/whatsapp";
import { getAuthenticatedTenant } from "@/lib/tenant";
import { encryptToken } from "@/lib/encryption";

export async function POST(req: NextRequest) {
  try {
    const tenant = await getAuthenticatedTenant(req);
    if (!tenant) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const body = await req.json().catch(() => ({}));

    const creds = await getWhatsAppCredentials({
      businessId: tenant.businessId.toString()
    });

    const wabaId = body.wabaId || creds.wabaId;
    const phoneId = body.phoneNumberId || creds.phoneNumberId;
    const token = body.accessToken || creds.accessToken;

    if (!wabaId) {
      return NextResponse.json(
        { success: false, error: "WABA ID is required." },
        { status: 400 }
      );
    }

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

    // Save validated credentials to DB scoped to authenticated tenant
    await Business.findByIdAndUpdate(tenant.businessId, {
      accessToken: token,
      encryptedAccessToken: encryptToken(token),
      wabaId,
      ...(phoneId ? { phoneNumberId: phoneId } : {}),
      automationActive: true,
      status: "active"
    });

    if (subResult.success) {
      return NextResponse.json({
        success: true,
        message: "✅ Successfully linked WABA to Webhook! Incoming messages will now reach Fixvil.",
        details: subResult.data
      });
    }

    return NextResponse.json(
      {
        success: false,
        error: subResult.error || "Meta API subscription check failed.",
        details: subResult.data
      },
      { status: 400 }
    );
  } catch (error: any) {
    console.error("Subscribe WABA error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
