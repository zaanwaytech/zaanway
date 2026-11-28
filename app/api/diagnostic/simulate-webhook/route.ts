import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Business } from "@/models/Business";
import { getAuthenticatedTenant } from "@/lib/tenant";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const tenant = await getAuthenticatedTenant(req);
    const body = await req.json().catch(() => ({}));
    const senderPhone = body.senderPhone || body.phone || "918943139694";
    const text = body.text || "hi";
    const buttonId = body.buttonId;
    const buttonTitle = body.buttonTitle || text;

    let business: any = tenant?.business;
    if (!business && body.businessId) {
      business = await Business.findById(body.businessId);
    }
    if (!business) {
      business = (await Business.findOne({ status: "active" })) || (await Business.findOne());
    }
    const phoneId = business?.phoneNumberId || process.env.WHATSAPP_PHONE_NUMBER_ID || "1390548524140017";
    const wabaId = business?.wabaId || process.env.WHATSAPP_BUSINESS_ACCOUNT_ID || "4474921252776291";

    const messageObj: any = {
      from: senderPhone,
      id: `sim_${Date.now()}`,
      timestamp: String(Math.floor(Date.now() / 1000))
    };

    if (buttonId) {
      messageObj.type = "interactive";
      messageObj.interactive = {
        type: "button_reply",
        button_reply: { id: buttonId, title: buttonTitle }
      };
    } else {
      messageObj.type = "text";
      messageObj.text = { body: text };
    }

    // Build standard Meta WhatsApp Cloud API webhook payload
    const simulatedMetaPayload = {
      object: "whatsapp_business_account",
      entry: [
        {
          id: wabaId,
          changes: [
            {
              value: {
                messaging_product: "whatsapp",
                metadata: {
                  display_phone_number: business?.phone || "8943139694",
                  phone_number_id: phoneId
                },
                contacts: [
                  {
                    profile: { name: "Test User" },
                    wa_id: senderPhone
                  }
                ],
                messages: [messageObj]
              },
              field: "messages"
            }
          ]
        }
      ]
    };

    // Call our own webhook internally
    const webhookUrl = new URL("/api/webhook", req.url).toString();
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(simulatedMetaPayload)
    });

    const resJson = await res.json();

    return NextResponse.json({
      success: true,
      message: `Simulated inbound '${text}' from ${senderPhone} processed by webhook!`,
      webhookResult: resJson
    });
  } catch (error: any) {
    console.error("Simulate webhook error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
