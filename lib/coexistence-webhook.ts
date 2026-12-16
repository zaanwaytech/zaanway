import { Business } from "@/models/Business";
import { Conversation } from "@/models/Conversation";
import { Contact } from "@/models/Contact";
import { WebhookEvent } from "@/models/WebhookEvent";
import { normalizePhoneNumber } from "@/lib/whatsapp";

export async function findBusinessForWebhook(phoneNumberId?: string, wabaId?: string) {
  if (phoneNumberId) {
    const byPhone = await Business.findOne({ phoneNumberId: String(phoneNumberId) });
    if (byPhone) return byPhone;
  }
  if (wabaId) {
    const byWaba = await Business.findOne({ wabaId: String(wabaId) });
    if (byWaba) return byWaba;
  }
  return null;
}

/**
 * Handles Meta WhatsApp Business App Coexistence webhook events:
 * - smb_message_echoes: outgoing messages sent from the business's mobile app
 * - history: 1:1 chat history sync chunks
 * - smb_app_state_sync: contact synchronization
 *
 * Never triggers chatbot/Flow Engine and never counts observed app messages
 * against Fixvil's Cloud API messagesSentCount quota.
 */
export async function handleCoexistenceWebhookEvent(
  changeField: string | undefined,
  value: any,
  phoneNumberId?: string,
  wabaId?: string
): Promise<{ handled: boolean; status?: string }> {
  if (!changeField && !value?.message_echoes && !value?.history && !value?.state_sync) {
    return { handled: false };
  }

  // 1. Observed outgoing messages from WhatsApp Business App
  if (changeField === "smb_message_echoes" || Array.isArray(value?.message_echoes)) {
    const business = await findBusinessForWebhook(phoneNumberId, wabaId);
    if (!business) {
      return { handled: true, status: "ECHO_BUSINESS_NOT_FOUND" };
    }

    const echoes = Array.isArray(value?.message_echoes) ? value.message_echoes : [];
    for (const echo of echoes) {
      const echoId = echo?.id;
      if (echoId) {
        const exists = await WebhookEvent.findOne({ eventId: echoId });
        if (exists) continue;
        await WebhookEvent.create({
          eventId: echoId,
          metaMessageId: echoId,
          eventType: "smb_message_echo",
          processed: true
        });
      }

      const rawRecipient = echo?.to || echo?.to_user_id || "";
      if (!rawRecipient) continue;
      const customerPhone = normalizePhoneNumber(rawRecipient);
      const textBody =
        echo?.text?.body ||
        (echo?.type ? `[${echo.type} sent from WhatsApp Business App]` : "[Message sent from WhatsApp Business App]");
      const ts = echo?.timestamp ? new Date(Number(echo.timestamp) * 1000) : new Date();

      await Conversation.findOneAndUpdate(
        { businessId: business._id, customerPhone },
        {
          $setOnInsert: {
            businessId: business._id,
            customerPhone,
            customerName: customerPhone
          },
          $set: {
            lastMessage: textBody,
            lastMessageTime: ts
          },
          $push: {
            messages: {
              sender: "business",
              text: textBody,
              timestamp: ts,
              type: "outgoing",
              metaMessageId: echoId || undefined
            }
          }
        },
        { upsert: true, new: true }
      );
    }

    return { handled: true, status: "SMB_MESSAGE_ECHOES_PROCESSED" };
  }

  // 2. Historical chat synchronization chunks
  if (changeField === "history" || Array.isArray(value?.history)) {
    const business = await findBusinessForWebhook(phoneNumberId, wabaId);
    if (!business) {
      return { handled: true, status: "HISTORY_BUSINESS_NOT_FOUND" };
    }

    const historyChunks = Array.isArray(value?.history) ? value.history : [];
    let maxProgress = business.syncStatus?.historyProgress || 0;

    for (const chunk of historyChunks) {
      const progress = Number(chunk?.metadata?.progress ?? 0);
      if (progress > maxProgress) maxProgress = progress;

      const threads = Array.isArray(chunk?.threads) ? chunk.threads : [];
      for (const thread of threads) {
        const customerPhone = normalizePhoneNumber(thread?.id || "");
        if (!customerPhone) continue;

        const incomingMsgs = Array.isArray(thread?.messages) ? thread.messages : [];
        const echoMsgs = Array.isArray(thread?.message_echoes) ? thread.message_echoes : [];
        const combined = [
          ...incomingMsgs.map((m: any) => ({ ...m, _dir: "incoming" })),
          ...echoMsgs.map((m: any) => ({ ...m, _dir: "outgoing" }))
        ].sort((a, b) => Number(a.timestamp || 0) - Number(b.timestamp || 0));

        if (combined.length === 0) continue;

        const formatted = combined.map((m: any) => ({
          sender: m._dir === "outgoing" ? "business" : "customer",
          text: m?.text?.body || `[${m?.type || "message"}]`,
          timestamp: m?.timestamp ? new Date(Number(m.timestamp) * 1000) : new Date(),
          type: m._dir,
          metaMessageId: m?.id || undefined
        }));

        const last = formatted[formatted.length - 1];
        await Conversation.findOneAndUpdate(
          { businessId: business._id, customerPhone },
          {
            $setOnInsert: {
              businessId: business._id,
              customerPhone,
              customerName: customerPhone
            },
            $set: {
              lastMessage: last.text,
              lastMessageTime: last.timestamp
            },
            $push: {
              messages: { $each: formatted }
            }
          },
          { upsert: true }
        );
      }
    }

    await Business.findByIdAndUpdate(business._id, {
      "syncStatus.history": maxProgress >= 100 ? "completed" : "in_progress",
      "syncStatus.historyProgress": maxProgress
    });

    return { handled: true, status: "HISTORY_SYNC_PROCESSED" };
  }

  // 3. Contact synchronization
  if (changeField === "smb_app_state_sync" || Array.isArray(value?.state_sync)) {
    const business = await findBusinessForWebhook(phoneNumberId, wabaId);
    if (!business) {
      return { handled: true, status: "SYNC_BUSINESS_NOT_FOUND" };
    }

    const items = Array.isArray(value?.state_sync) ? value.state_sync : [];
    for (const item of items) {
      if (item?.type === "contact" && item?.contact?.phone_number) {
        const phone = normalizePhoneNumber(item.contact.phone_number);
        const name = item.contact.full_name || item.contact.first_name || phone;
        await Contact.findOneAndUpdate(
          { businessId: business._id, phone },
          {
            $setOnInsert: { businessId: business._id, phone },
            $set: { name }
          },
          { upsert: true }
        );
      }
    }

    await Business.findByIdAndUpdate(business._id, {
      "syncStatus.contacts": "completed"
    });

    return { handled: true, status: "SMB_APP_STATE_SYNC_PROCESSED" };
  }

  return { handled: false };
}
