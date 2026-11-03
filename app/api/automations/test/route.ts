import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Business } from "@/models/Business";
import { sendWhatsAppText, normalizePhoneNumber } from "@/lib/whatsapp";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json().catch(() => ({}));

    const business = (await Business.findOne({ status: "active" })) || (await Business.findOne());
    let recipient = body.recipientPhone || business?.phone || "8943139694";
    const textToSend =
      body.messageText ||
      business?.automations?.welcomeMessage ||
      "👋 Test Message from Fixvil WhatsApp Automation!";

    const cleanRecipient = normalizePhoneNumber(recipient);

    const result = await sendWhatsAppText(cleanRecipient, textToSend, {
      businessId: business?._id?.toString()
    });

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: `✅ Test message successfully sent to ${cleanRecipient}! Check your WhatsApp now.`,
        metaData: { messageId: result.metaMessageId }
      });
    }

    return NextResponse.json(
      {
        success: false,
        error: result.error || "Meta API rejected message send request.",
        metaDetails: result.details
      },
      { status: 400 }
    );
  } catch (error: any) {
    console.error("Test send API error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
