import { connectDB } from "@/lib/mongodb";
import { Business } from "@/models/Business";
import { Message } from "@/models/Message";
import { Conversation } from "@/models/Conversation";

const META_GRAPH_API_VERSION = process.env.META_GRAPH_API_VERSION || "v23.0";
const META_BASE_URL = `https://graph.facebook.com/${META_GRAPH_API_VERSION}`;

export interface WhatsAppCredentials {
  accessToken: string;
  phoneNumberId: string;
  wabaId?: string;
  businessId?: string;
}

export interface SendResult {
  success: boolean;
  metaMessageId?: string;
  error?: string;
  details?: any;
}

/**
 * Normalizes phone numbers into E.164 digits without leading '+'.
 * E.g., "+91 89431-39694" -> "918943139694"
 * E.g., "8943139694" (10 digits) -> "918943139694" (defaults to India code 91 if 10 digits)
 */
export function normalizePhoneNumber(phone: string): string {
  if (!phone) return "";
  const cleaned = String(phone).replace(/\D/g, "");
  if (cleaned.length === 10) {
    return `91${cleaned}`;
  }
  return cleaned;
}

/**
 * Resolves active WhatsApp Cloud API credentials for a business.
 * Priority: Specific Business by businessId or phoneId -> Active Business -> Fallback to Environment.
 */
export async function getWhatsAppCredentials(
  identifier?: { businessId?: string; phoneNumberId?: string; wabaId?: string }
): Promise<WhatsAppCredentials> {
  await connectDB();

  let business: any = null;

  if (identifier?.businessId) {
    business = await Business.findById(identifier.businessId);
  } else if (identifier?.phoneNumberId) {
    business = await Business.findOne({ phoneNumberId: String(identifier.phoneNumberId) });
  } else if (identifier?.wabaId) {
    business = await Business.findOne({ wabaId: String(identifier.wabaId) });
  }

  if (!business) {
    business = await Business.findOne({
      accessToken: { $exists: true, $ne: "" },
      status: "active"
    });
  }

  if (!business) {
    business = await Business.findOne({ accessToken: { $exists: true, $ne: "" } });
  }

  if (!business) {
    business = (await Business.findOne({ status: "active" })) || (await Business.findOne());
  }

  const accessToken =
    business?.accessToken || process.env.WHATSAPP_ACCESS_TOKEN || "";
  const phoneNumberId =
    business?.phoneNumberId || process.env.WHATSAPP_PHONE_NUMBER_ID || "1390548524140017";
  const wabaId =
    business?.wabaId || process.env.WHATSAPP_BUSINESS_ACCOUNT_ID || "4474921252776291";

  return {
    accessToken,
    phoneNumberId,
    wabaId,
    businessId: business?._id?.toString()
  };
}

/**
 * Immediately mark incoming message as read on Meta Cloud API.
 * This triggers DOUBLE BLUE TICKS on the customer's phone!
 */
export async function markMessageAsRead(
  messageId: string,
  credentials?: Partial<WhatsAppCredentials>
): Promise<boolean> {
  if (!messageId) return false;

  try {
    const creds = credentials?.accessToken && credentials?.phoneNumberId
      ? (credentials as WhatsAppCredentials)
      : await getWhatsAppCredentials(credentials);

    if (!creds.accessToken || !creds.phoneNumberId) {
      console.warn("⚠️ Cannot mark message as read: missing access token or phone ID");
      return false;
    }

    const res = await fetch(`${META_BASE_URL}/${creds.phoneNumberId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${creds.accessToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        status: "read",
        message_id: messageId
      })
    });

    const json = await res.json();
    return json.success === true;
  } catch (err: any) {
    console.warn("⚠️ Mark read error:", err.message);
    return false;
  }
}

/**
 * Send a plain text message via Meta WhatsApp Cloud API.
 */
export async function sendWhatsAppText(
  to: string,
  text: string,
  options?: {
    businessId?: string;
    conversationId?: string;
    credentials?: WhatsAppCredentials;
  }
): Promise<SendResult> {
  const recipient = normalizePhoneNumber(to);
  if (!recipient || !text?.trim()) {
    return { success: false, error: "Recipient and text are required" };
  }

  const creds = options?.credentials || (await getWhatsAppCredentials({ businessId: options?.businessId }));
  if (!creds.accessToken || !creds.phoneNumberId) {
    return {
      success: false,
      error: "WhatsApp Cloud API credentials (Access Token or Phone Number ID) not configured"
    };
  }

  try {
    const res = await fetch(`${META_BASE_URL}/${creds.phoneNumberId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${creds.accessToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: recipient,
        type: "text",
        text: { body: text.trim(), preview_url: false }
      })
    });

    const json = await res.json();

    if (json.messages && json.messages.length > 0) {
      const metaMessageId = json.messages[0].id;

      // Persist in Message collection with status 'accepted'
      try {
        await Message.create({
          businessId: creds.businessId,
          conversationId: options?.conversationId,
          direction: "outgoing",
          type: "text",
          text: text.trim(),
          whatsappMessageId: metaMessageId,
          recipientPhone: recipient,
          status: "accepted",
          timestamp: new Date()
        });

        // Increment messagesSentCount
        if (creds.businessId) {
          await Business.findByIdAndUpdate(creds.businessId, { $inc: { messagesSentCount: 1 } });
        }
      } catch (dbErr) {
        console.warn("⚠️ Message persistence warning:", dbErr);
      }

      return { success: true, metaMessageId, details: json };
    }

    const errorMessage = json.error?.message || "Failed to send text message via Meta API";
    console.error("❌ Meta sendText error:", json.error || json);
    return { success: false, error: errorMessage, details: json.error };
  } catch (err: any) {
    console.error("❌ Meta sendText network exception:", err.message);
    return { success: false, error: err.message };
  }
}

/**
 * Send an interactive quick-reply button message (up to 3 buttons).
 * If more than 3 buttons are supplied, automatically falls back to an interactive list or text.
 */
export async function sendWhatsAppButtons(
  to: string,
  bodyText: string,
  buttons: Array<{ id: string; title: string }>,
  options?: {
    businessId?: string;
    conversationId?: string;
    credentials?: WhatsAppCredentials;
  }
): Promise<SendResult> {
  const recipient = normalizePhoneNumber(to);
  if (!recipient || !bodyText) {
    return { success: false, error: "Recipient and message body are required" };
  }

  // If more than 3 buttons, route to interactive list to comply with WhatsApp 3-button limit
  if (buttons.length > 3) {
    return sendWhatsAppList(to, bodyText, "Choose Option", [
      {
        title: "Options",
        rows: buttons.map((b) => ({ id: b.id, title: b.title.slice(0, 24) }))
      }
    ], options);
  }

  const creds = options?.credentials || (await getWhatsAppCredentials({ businessId: options?.businessId }));
  if (!creds.accessToken || !creds.phoneNumberId) {
    return {
      success: false,
      error: "WhatsApp Cloud API credentials not configured"
    };
  }

  try {
    const formattedButtons = buttons.slice(0, 3).map((b) => ({
      type: "reply",
      reply: {
        id: b.id,
        title: b.title.slice(0, 20) // WhatsApp 20-char max title limit
      }
    }));

    const res = await fetch(`${META_BASE_URL}/${creds.phoneNumberId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${creds.accessToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: recipient,
        type: "interactive",
        interactive: {
          type: "button",
          body: { text: bodyText },
          action: { buttons: formattedButtons }
        }
      })
    });

    const json = await res.json();

    if (json.messages && json.messages.length > 0) {
      const metaMessageId = json.messages[0].id;

      try {
        await Message.create({
          businessId: creds.businessId,
          conversationId: options?.conversationId,
          direction: "outgoing",
          type: "interactive",
          text: bodyText,
          whatsappMessageId: metaMessageId,
          recipientPhone: recipient,
          status: "accepted",
          rawPayload: { buttons },
          timestamp: new Date()
        });

        if (creds.businessId) {
          await Business.findByIdAndUpdate(creds.businessId, { $inc: { messagesSentCount: 1 } });
        }
      } catch (dbErr) {
        console.warn("⚠️ Message persistence warning:", dbErr);
      }

      return { success: true, metaMessageId, details: json };
    }

    // Fallback: If interactive buttons rejected by Meta (e.g. policy or device limit), send formatted text
    console.warn("⚠️ Interactive buttons rejected, falling back to text list:", json.error?.message);
    const textFallback =
      `${bodyText}\n\n` +
      buttons.map((b, idx) => `👉 Reply *${idx + 1}* for *${b.title}*`).join("\n");
    return sendWhatsAppText(recipient, textFallback, options);
  } catch (err: any) {
    console.error("❌ sendWhatsAppButtons exception:", err.message);
    return sendWhatsAppText(recipient, bodyText, options);
  }
}

/**
 * Send an interactive list message (for up to 10 options, e.g. doctors or time slots).
 */
export async function sendWhatsAppList(
  to: string,
  bodyText: string,
  buttonLabel: string,
  sections: Array<{
    title: string;
    rows: Array<{ id: string; title: string; description?: string }>;
  }>,
  options?: {
    businessId?: string;
    conversationId?: string;
    credentials?: WhatsAppCredentials;
  }
): Promise<SendResult> {
  const recipient = normalizePhoneNumber(to);
  const creds = options?.credentials || (await getWhatsAppCredentials({ businessId: options?.businessId }));

  if (!creds.accessToken || !creds.phoneNumberId) {
    return { success: false, error: "WhatsApp credentials missing" };
  }

  try {
    const formattedSections = sections.map((sec) => ({
      title: sec.title.slice(0, 24),
      rows: sec.rows.slice(0, 10).map((r) => ({
        id: r.id,
        title: r.title.slice(0, 24),
        description: r.description ? r.description.slice(0, 72) : undefined
      }))
    }));

    const res = await fetch(`${META_BASE_URL}/${creds.phoneNumberId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${creds.accessToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: recipient,
        type: "interactive",
        interactive: {
          type: "list",
          body: { text: bodyText },
          action: {
            button: (buttonLabel || "View Options").slice(0, 20),
            sections: formattedSections
          }
        }
      })
    });

    const json = await res.json();
    if (json.messages && json.messages.length > 0) {
      const metaMessageId = json.messages[0].id;

      try {
        await Message.create({
          businessId: creds.businessId,
          conversationId: options?.conversationId,
          direction: "outgoing",
          type: "interactive",
          text: bodyText,
          whatsappMessageId: metaMessageId,
          recipientPhone: recipient,
          status: "accepted",
          timestamp: new Date()
        });

        if (creds.businessId) {
          await Business.findByIdAndUpdate(creds.businessId, { $inc: { messagesSentCount: 1 } });
        }
      } catch (dbErr) {
        console.warn("⚠️ Message persistence warning:", dbErr);
      }

      return { success: true, metaMessageId, details: json };
    }

    // Text fallback if list rejected
    console.warn("⚠️ List rejected, sending text fallback:", json.error?.message);
    let fallbackText = `${bodyText}\n\n`;
    let count = 1;
    for (const sec of sections) {
      for (const row of sec.rows) {
        fallbackText += `• Reply *${count}* for *${row.title}*\n`;
        count++;
      }
    }
    return sendWhatsAppText(recipient, fallbackText, options);
  } catch (err: any) {
    console.error("❌ sendWhatsAppList exception:", err.message);
    return sendWhatsAppText(recipient, bodyText, options);
  }
}

/**
 * Register phone number on Meta Cloud API for two-step verification.
 * Enables live double ticks!
 */
export async function registerPhoneNumberOnMeta(
  phoneNumberId: string,
  accessToken: string,
  pin: string = "123456"
): Promise<{ success: boolean; message: string; details?: any }> {
  try {
    const res = await fetch(`${META_BASE_URL}/${phoneNumberId}/register`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        pin: String(pin)
      })
    });

    const json = await res.json();
    if (json.success) {
      return {
        success: true,
        message: "Phone number registered successfully on Meta Cloud API!",
        details: json
      };
    }
    return {
      success: false,
      message: json.error?.message || "Registration failed",
      details: json
    };
  } catch (err: any) {
    return { success: false, message: err.message };
  }
}

/**
 * Subscribes a WABA to this Meta App's webhooks.
 */
export async function subscribeWabaToApp(
  wabaId: string,
  accessToken: string
): Promise<{ success: boolean; message: string; details?: any }> {
  try {
    const res = await fetch(`${META_BASE_URL}/${wabaId}/subscribed_apps`, {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}` }
    });

    const json = await res.json();
    if (json.success) {
      return {
        success: true,
        message: "WABA subscribed successfully to webhooks!",
        details: json
      };
    }
    return {
      success: false,
      message: json.error?.message || "WABA subscription failed",
      details: json
    };
  } catch (err: any) {
    return { success: false, message: err.message };
  }
}

/**
 * Update message delivery status from Meta Webhook status updates.
 * Tracks: 'sent' -> 'delivered' (double grey ticks) -> 'read' (double blue ticks) -> 'failed'
 */
export async function handleMetaStatusUpdate(statusObj: any): Promise<void> {
  const metaMessageId = statusObj?.id;
  const newStatus = statusObj?.status; // 'sent' | 'delivered' | 'read' | 'failed'
  const recipientPhone = statusObj?.recipient_id;
  const timestamp = statusObj?.timestamp ? new Date(Number(statusObj.timestamp) * 1000) : new Date();

  if (!metaMessageId || !newStatus) return;

  try {
    await connectDB();

    const updateFields: any = {
      status: newStatus,
      updatedAt: new Date()
    };

    if (newStatus === "failed" && statusObj.errors?.length > 0) {
      updateFields.failureCode = statusObj.errors[0].code;
      updateFields.failureReason = statusObj.errors[0].message || statusObj.errors[0].title;
    }

    // Update Message document
    await Message.findOneAndUpdate(
      { whatsappMessageId: metaMessageId },
      { $set: updateFields }
    );

    // If read, update unread count on conversation
    if (newStatus === "read" && recipientPhone) {
      const cleanPhone = normalizePhoneNumber(recipientPhone);
      await Conversation.findOneAndUpdate(
        { customerPhone: cleanPhone },
        { $set: { unreadCount: 0 } }
      );
    }
  } catch (err: any) {
    console.error("❌ handleMetaStatusUpdate error:", err.message);
  }
}
