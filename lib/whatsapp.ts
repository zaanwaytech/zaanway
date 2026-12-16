import { connectDB } from "@/lib/mongodb";
import { Business } from "@/models/Business";
import { Message } from "@/models/Message";
import { Conversation } from "@/models/Conversation";
import { decryptToken } from "@/lib/encryption";
import { checkAndReserveMessageQuota, releaseReservedMessageQuota } from "@/lib/quota";
import { evaluateSafetyGate } from "@/lib/safety-gate";

const RESTRICTION_ERROR_CODES = new Set([190, 368, 131031, 131026]);

export async function tripCircuitBreakerOnMetaError(
  businessId: string | undefined,
  errorCode: number | undefined,
  errorMessage: string
) {
  if (!businessId || !errorCode || !RESTRICTION_ERROR_CODES.has(errorCode)) return;
  const status = errorCode === 190 ? "DISCONNECTED" : "RESTRICTED";
  await Business.findByIdAndUpdate(businessId, {
    sendingPaused: true,
    accountHealthStatus: status,
    sendingPauseReason: `Sending paused because Meta reported error ${errorCode}: ${errorMessage}`
  }).catch(() => null);
}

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
  quotaBlocked?: boolean;
}

/**
 * Normalizes phone numbers into E.164 digits without leading '+'.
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
 * Resolves active WhatsApp Cloud API credentials for a business with decrypted tokens.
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
    return {
      accessToken: "",
      phoneNumberId: "",
      wabaId: "",
      businessId: undefined
    };
  }

  const rawToken = business.encryptedAccessToken
    ? decryptToken(business.encryptedAccessToken)
    : business.accessToken || "";

  const phoneNumberId = business.phoneNumberId || "";
  const wabaId = business.wabaId || "";

  return {
    accessToken: rawToken,
    phoneNumberId,
    wabaId,
    businessId: business._id?.toString()
  };
}

/**
 * Immediately mark incoming message as read on Meta Cloud API.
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
    return Boolean(json.success);
  } catch (err: any) {
    console.warn("markMessageAsRead error:", err.message);
    return false;
  }
}

/**
 * Send a plain WhatsApp text message through Meta Cloud API with quota check.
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
      error: "WhatsApp Cloud API credentials not configured"
    };
  }

  if (creds.businessId) {
    const safety = await evaluateSafetyGate({
      businessId: creds.businessId,
      recipientPhone: recipient,
      messageType: "text",
      automationSource: "whatsapp_text"
    });
    if (!safety.allowed) {
      return { success: false, error: safety.reason || "Blocked by WhatsApp Safety Gate" };
    }
  }

  // Quota check and reservation for Starter ₹899 plan
  if (creds.businessId) {
    const quota = await checkAndReserveMessageQuota(creds.businessId);
    if (!quota.allowed) {
      console.warn(`🛑 Message quota exceeded for business ${creds.businessId}. Send rejected.`);
      return {
        success: false,
        quotaBlocked: true,
        error: "Monthly message allowance (2,500 messages) exhausted for Starter package."
      };
    }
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
      } catch (dbErr) {
        console.warn("⚠️ Message persistence warning:", dbErr);
      }

      return { success: true, metaMessageId, details: json };
    }

    // Release quota on permanent Meta failure
    if (creds.businessId) {
      await releaseReservedMessageQuota(creds.businessId);
    }

    const errorMessage = json.error?.message || "Failed to send text message via Meta API";
    return { success: false, error: errorMessage, details: json.error };
  } catch (err: any) {
    if (creds.businessId) {
      await releaseReservedMessageQuota(creds.businessId);
    }
    return { success: false, error: err.message };
  }
}

/**
 * Send an interactive quick-reply button message with quota check.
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

  if (buttons.length > 3) {
    return sendWhatsAppList(
      to,
      bodyText,
      "Choose Option",
      [
        {
          title: "Options",
          rows: buttons.map((b) => ({ id: b.id, title: b.title.slice(0, 24) }))
        }
      ],
      options
    );
  }

  const creds = options?.credentials || (await getWhatsAppCredentials({ businessId: options?.businessId }));
  if (!creds.accessToken || !creds.phoneNumberId) {
    return {
      success: false,
      error: "WhatsApp Cloud API credentials not configured"
    };
  }

  if (creds.businessId) {
    const safety = await evaluateSafetyGate({
      businessId: creds.businessId,
      recipientPhone: recipient,
      messageType: "text",
      automationSource: "whatsapp_text"
    });
    if (!safety.allowed) {
      return { success: false, error: safety.reason || "Blocked by WhatsApp Safety Gate" };
    }
  }

  if (creds.businessId) {
    const quota = await checkAndReserveMessageQuota(creds.businessId);
    if (!quota.allowed) {
      return {
        success: false,
        quotaBlocked: true,
        error: "Monthly message allowance (2,500 messages) exhausted for Starter package."
      };
    }
  }

  try {
    const formattedButtons = buttons.slice(0, 3).map((b) => ({
      type: "reply",
      reply: {
        id: b.id,
        title: b.title.slice(0, 20)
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
          timestamp: new Date()
        });
      } catch (dbErr) {
        console.warn("Message log warning:", dbErr);
      }
      return { success: true, metaMessageId, details: json };
    }

    if (creds.businessId) {
      await releaseReservedMessageQuota(creds.businessId);
    }
    return { success: false, error: json.error?.message || "Failed to send buttons", details: json.error };
  } catch (err: any) {
    if (creds.businessId) {
      await releaseReservedMessageQuota(creds.businessId);
    }
    return { success: false, error: err.message };
  }
}

/**
 * Send an interactive list message with quota check.
 */
export async function sendWhatsAppList(
  to: string,
  bodyText: string,
  buttonTitle: string,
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
  if (!recipient || !bodyText) {
    return { success: false, error: "Recipient and message body are required" };
  }

  const creds = options?.credentials || (await getWhatsAppCredentials({ businessId: options?.businessId }));
  if (!creds.accessToken || !creds.phoneNumberId) {
    return {
      success: false,
      error: "WhatsApp Cloud API credentials not configured"
    };
  }

  if (creds.businessId) {
    const safety = await evaluateSafetyGate({
      businessId: creds.businessId,
      recipientPhone: recipient,
      messageType: "text",
      automationSource: "whatsapp_text"
    });
    if (!safety.allowed) {
      return { success: false, error: safety.reason || "Blocked by WhatsApp Safety Gate" };
    }
  }

  if (creds.businessId) {
    const quota = await checkAndReserveMessageQuota(creds.businessId);
    if (!quota.allowed) {
      return {
        success: false,
        quotaBlocked: true,
        error: "Monthly message allowance (2,500 messages) exhausted for Starter package."
      };
    }
  }

  try {
    const sanitizedSections = sections.map((s) => ({
      title: s.title.slice(0, 24),
      rows: s.rows.slice(0, 10).map((r) => ({
        id: r.id.slice(0, 200),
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
            button: buttonTitle.slice(0, 20),
            sections: sanitizedSections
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
      } catch (dbErr) {
        console.warn("Message log warning:", dbErr);
      }
      return { success: true, metaMessageId, details: json };
    }

    if (creds.businessId) {
      await releaseReservedMessageQuota(creds.businessId);
    }
    return { success: false, error: json.error?.message || "Failed to send list", details: json.error };
  } catch (err: any) {
    if (creds.businessId) {
      await releaseReservedMessageQuota(creds.businessId);
    }
    return { success: false, error: err.message };
  }
}

/**
 * Handle delivery status updates ('sent', 'delivered', 'read', 'failed')
 */
export async function handleMetaStatusUpdate(statusItem: {
  id: string;
  status: "sent" | "delivered" | "read" | "failed";
  timestamp: string;
  recipient_id: string;
  errors?: any[];
}): Promise<boolean> {
  try {
    await connectDB();
    const updateData: any = {
      status: statusItem.status,
      timestamp: new Date(Number(statusItem.timestamp) * 1000)
    };

    if (statusItem.status === "failed" && statusItem.errors?.[0]) {
      updateData.failureCode = statusItem.errors[0].code;
      updateData.failureReason = statusItem.errors[0].message;
    }

    await Message.findOneAndUpdate(
      { whatsappMessageId: statusItem.id },
      { $set: updateData }
    );
    return true;
  } catch (err) {
    console.error("handleMetaStatusUpdate error:", err);
    return false;
  }
}

/**
 * Register phone number with Meta Cloud API.
 */
export async function registerPhoneNumberOnMeta(
  phoneNumberId: string,
  accessToken: string,
  pin: string = "123456"
): Promise<{ success: boolean; data?: any; error?: string }> {
  try {
    const res = await fetch(`${META_BASE_URL}/${phoneNumberId}/register`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        pin: pin
      })
    });
    const json = await res.json();
    if (json.success) {
      return { success: true, data: json };
    }
    return { success: false, error: json.error?.message || "Registration failed", data: json };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

/**
 * Subscribe WABA to Fixvil App Webhooks.
 */
export async function subscribeWabaToApp(
  wabaId: string,
  accessToken: string
): Promise<{ success: boolean; data?: any; error?: string }> {
  try {
    const res = await fetch(`${META_BASE_URL}/${wabaId}/subscribed_apps`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    });
    const json = await res.json();
    if (json.success) {
      return { success: true, data: json };
    }
    return { success: false, error: json.error?.message || "Subscription failed", data: json };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}


export async function sendWhatsAppImage(
  to: string,
  imageUrl: string,
  caption: string,
  options?: {
    businessId?: string;
    conversationId?: string;
    credentials?: WhatsAppCredentials;
  }
): Promise<SendResult> {
  const recipient = normalizePhoneNumber(to);
  if (!recipient || !imageUrl) {
    return { success: false, error: "Recipient and imageUrl are required" };
  }

  const creds = options?.credentials || (await getWhatsAppCredentials({ businessId: options?.businessId }));
  if (!creds.accessToken || !creds.phoneNumberId) {
    return { success: false, error: "WhatsApp Cloud API credentials not configured" };
  }

  if (creds.businessId) {
    const safety = await evaluateSafetyGate({
      businessId: creds.businessId,
      recipientPhone: recipient,
      messageType: "image",
      automationSource: "whatsapp_image"
    });
    if (!safety.allowed) {
      return { success: false, error: safety.reason || "Blocked by WhatsApp Safety Gate" };
    }
  }

  if (creds.businessId) {
    const quota = await checkAndReserveMessageQuota(creds.businessId);
    if (!quota.allowed) {
      return {
        success: false,
        quotaBlocked: true,
        error: "Monthly message allowance (2,500 messages) exhausted for Starter package."
      };
    }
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
        type: "image",
        image: {
          link: imageUrl,
          caption: caption.slice(0, 1024)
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
          type: "image",
          text: caption,
          whatsappMessageId: metaMessageId,
          recipientPhone: recipient,
          status: "accepted",
          timestamp: new Date()
        });
      } catch (dbErr) {
        console.warn("Could not log outgoing image Message:", dbErr);
      }
      return { success: true };
    }

    if (creds.businessId) await releaseReservedMessageQuota(creds.businessId);
    return { success: false, error: json.error?.message || "Meta image send failed" };
  } catch (err: any) {
    if (creds.businessId) await releaseReservedMessageQuota(creds.businessId);
    return { success: false, error: err.message };
  }
}

export interface CarouselCardInput {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  buttonTitle?: string;
}

/**
 * Sends an official WhatsApp Cloud API interactive carousel where supported,
 * and gracefully falls back to sequential product image cards + interactive list
 * if the WABA/API rejects the carousel payload.
 */
export async function sendWhatsAppProductCarousel(
  to: string,
  bodyText: string,
  cards: CarouselCardInput[],
  options?: {
    businessId?: string;
    conversationId?: string;
    credentials?: WhatsAppCredentials;
  }
): Promise<SendResult> {
  const recipient = normalizePhoneNumber(to);
  if (!recipient || cards.length === 0) {
    return { success: false, error: "Recipient and at least one card are required" };
  }

  const creds = options?.credentials || (await getWhatsAppCredentials({ businessId: options?.businessId }));
  if (!creds.accessToken || !creds.phoneNumberId) {
    return { success: false, error: "WhatsApp Cloud API credentials not configured" };
  }

  if (creds.businessId) {
    const safety = await evaluateSafetyGate({
      businessId: creds.businessId,
      recipientPhone: recipient,
      messageType: "carousel",
      automationSource: "whatsapp_carousel"
    });
    if (!safety.allowed) {
      return { success: false, error: safety.reason || "Blocked by WhatsApp Safety Gate" };
    }
  }

  const validHttpsCards = cards.filter((c) => c.imageUrl?.startsWith("https://")).slice(0, 10);
  if (validHttpsCards.length >= 2) {
    if (creds.businessId) {
      const quota = await checkAndReserveMessageQuota(creds.businessId);
      if (!quota.allowed) {
        return {
          success: false,
          quotaBlocked: true,
          error: "Monthly message allowance (2,500 messages) exhausted for Starter package."
        };
      }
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
          type: "interactive",
          interactive: {
            type: "carousel",
            body: { text: bodyText.slice(0, 1024) },
            action: {
              cards: validHttpsCards.map((c, idx) => ({
                card_index: idx,
                type: "cta_url",
                header: {
                  type: "image",
                  image: { link: c.imageUrl }
                },
                body: {
                  text: `${c.title}\n${c.description}`.slice(0, 160)
                },
                action: {
                  name: "cta_url",
                  parameters: {
                    display_text: (c.buttonTitle || "View").slice(0, 20),
                    url: c.imageUrl
                  }
                }
              }))
            }
          }
        })
      });

      const json = await res.json();
      if (json.messages && json.messages.length > 0) {
        const metaMessageId = json.messages[0].id;
        await sendWhatsAppList(
          recipient,
          "Select a product below to order:",
          "Choose Product",
          [
            {
              title: "Products",
              rows: cards.slice(0, 10).map((c) => ({
                id: c.id,
                title: c.title.slice(0, 24),
                description: c.description.slice(0, 72)
              }))
            }
          ],
          options
        );
        return { success: true };
      }
      if (creds.businessId) await releaseReservedMessageQuota(creds.businessId);
    } catch {
      if (creds.businessId) await releaseReservedMessageQuota(creds.businessId);
    }
  }

  // Fallback: send individual product image cards (for HTTP/HTTPS URLs) + interactive selection list
  for (const card of cards.slice(0, 5)) {
    if (card.imageUrl?.startsWith("http")) {
      await sendWhatsAppImage(recipient, card.imageUrl, `*${card.title}*\n${card.description}`, options);
    }
  }

  return sendWhatsAppList(
    recipient,
    bodyText,
    "Select Product",
    [
      {
        title: "Available Products",
        rows: cards.slice(0, 10).map((c) => ({
          id: c.id,
          title: c.title.slice(0, 24),
          description: c.description.slice(0, 72)
        }))
      }
    ],
    options
  );
}
