import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Business } from "@/models/Business";

const META_API_VERSION = process.env.META_GRAPH_API_VERSION || "v23.0";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json().catch(() => ({}));

    let business = await Business.findOne({ status: "active" }) || await Business.findOne();

    const phoneId = body.phoneNumberId || business?.phoneNumberId || process.env.WHATSAPP_PHONE_NUMBER_ID;
    const token = body.accessToken || business?.accessToken || process.env.WHATSAPP_ACCESS_TOKEN;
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

    const metaRes = await fetch(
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

    const metaJson = await metaRes.json();
    console.log("Meta /register response:", metaJson);

    if (metaJson.success) {
      if (business) {
        business.automationActive = true;
        await business.save();
      }
      return NextResponse.json({
        success: true,
        message: "Phone number registered successfully on Meta Cloud API! Double ticks are now active.",
        metaResponse: metaJson
      });
    }

    return NextResponse.json({
      success: false,
      error: metaJson.error?.message || "Failed to register number on Meta",
      metaResponse: metaJson
    }, { status: 400 });
  } catch (error: any) {
    console.error("Register endpoint error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
