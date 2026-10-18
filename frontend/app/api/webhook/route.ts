import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const VERIFY_TOKEN = process.env.VERIFY_TOKEN!;
const ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN!;
const PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID!;
const API_VERSION = process.env.META_API_VERSION || "v23.0";

const DATA_FILE = path.join(process.cwd(), "data", "automations.json");

function getActiveAutomations() {
  try {
    if (!fs.existsSync(DATA_FILE)) return [];
    const data = fs.readFileSync(DATA_FILE, "utf-8");
    const parsed = JSON.parse(data);
    return Array.isArray(parsed) ? parsed.filter((r: any) => r.status === "Active") : [];
  } catch (err) {
    console.error("Error reading automations in webhook:", err);
    return [];
  }
}

// Meta webhook verification
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    console.log("✅ Webhook Verified");
    return new NextResponse(challenge, { status: 200 });
  }

  return NextResponse.json({ error: "Verification failed" }, { status: 403 });
}

// Receive WhatsApp messages & Button replies
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    console.log("Incoming WhatsApp:", JSON.stringify(body, null, 2));

    const message = body?.entry?.[0]?.changes?.[0]?.value?.messages?.[0];

    if (!message) {
      return NextResponse.json({ success: true });
    }

    const from = message.from;
    const isInteractive = message.type === "interactive";
    const buttonReplyTitle = message.interactive?.button_reply?.title?.trim();
    const buttonReplyId = message.interactive?.button_reply?.id?.trim();
    const incomingText = message.text?.body?.trim();

    const normalizedInput = (buttonReplyTitle || incomingText || "").toLowerCase();

    console.log("Message from:", from, "Type:", message.type, "Normalized:", normalizedInput);

    const activeRules = getActiveAutomations();

    // 1. Check if input matches any button's custom response in any active rule
    let matchedButtonResponse: string | null = null;
    for (const rule of activeRules) {
      if (Array.isArray(rule.buttons)) {
        for (const btn of rule.buttons) {
          const btnTitle = (btn.title || "").toLowerCase();
          const btnId = (btn.id || "").toLowerCase();
          if (
            (buttonReplyId && btnId === buttonReplyId.toLowerCase()) ||
            btnTitle === normalizedInput
          ) {
            matchedButtonResponse = btn.response || `You selected ${btn.title}`;
            break;
          }
        }
      }
      if (matchedButtonResponse) break;
    }

    if (matchedButtonResponse) {
      console.log("🎯 Matched dynamic button response:", matchedButtonResponse);
      await sendWhatsAppMessage(from, matchedButtonResponse);
      return NextResponse.json({ success: true });
    }

    // 2. Check if input matches a rule's trigger keyword
    const matchedRule = activeRules.find((r: any) => {
      const val = (r.keyword || r.triggerValue || "").toLowerCase().replace(/['"]/g, "").trim();
      const mode = r.matchingMode || "exact";

      if (mode === "exact" || mode === "Exact Match") {
        return val === normalizedInput;
      } else if (mode === "contains" || mode === "Contains Keyword") {
        return normalizedInput.includes(val);
      } else if (mode === "starts_with" || mode === "Starts With") {
        return normalizedInput.startsWith(val);
      }
      return val === normalizedInput;
    });

    if (matchedRule) {
      console.log("🎯 Matched automation rule:", matchedRule.name);

      if (matchedRule.actionType === "interactive_buttons" && matchedRule.buttons?.length > 0) {
        await sendWhatsAppInteractiveButtons(
          from,
          matchedRule.replyMessage,
          matchedRule.buttons
        );
      } else {
        await sendWhatsAppMessage(
          from,
          matchedRule.replyMessage || "Thanks for your response!"
        );
      }
    } else {
      // Default fallback if no automation matched
      await sendWhatsAppMessage(
        from,
        "Thanks for your message! Our team will contact you soon."
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Webhook Error:", error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}

async function sendWhatsAppMessage(to: string, message: string) {
  if (!ACCESS_TOKEN || !PHONE_NUMBER_ID) {
    console.warn("WhatsApp credentials not set; skipped sending API message.");
    return;
  }

  const response = await fetch(
    `https://graph.facebook.com/${API_VERSION}/${PHONE_NUMBER_ID}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${ACCESS_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to,
        type: "text",
        text: { body: message },
      }),
    }
  );

  const data = await response.json();
  console.log("Send Text Response:", data);
  return data;
}

async function sendWhatsAppInteractiveButtons(
  to: string,
  bodyText: string,
  buttons: Array<{ id?: string; title: string }>
) {
  if (!ACCESS_TOKEN || !PHONE_NUMBER_ID) {
    console.warn("WhatsApp credentials not set; skipped sending interactive buttons API.");
    return;
  }

  const formattedButtons = buttons.slice(0, 3).map((b, index) => ({
    type: "reply",
    reply: {
      id: b.id || `btn_${index}_${b.title.toLowerCase().replace(/[^a-z0-9]/g, "_").slice(0, 20)}`,
      title: b.title.slice(0, 20),
    },
  }));

  const payload = {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to,
    type: "interactive",
    interactive: {
      type: "button",
      body: { text: bodyText },
      action: {
        buttons: formattedButtons,
      },
    },
  };

  const response = await fetch(
    `https://graph.facebook.com/${API_VERSION}/${PHONE_NUMBER_ID}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${ACCESS_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  const data = await response.json();
  console.log("Send Interactive Buttons Response:", data);
  return data;
}