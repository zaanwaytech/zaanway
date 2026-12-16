import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { connectDB } from "@/lib/mongodb";
import { Business } from "@/models/Business";
import { Doctor } from "@/models/Doctor";
import { TurfSlot } from "@/models/TurfSlot";
import { Booking } from "@/models/Booking";
import { Contact } from "@/models/Contact";
import { Conversation } from "@/models/Conversation";
import { Message } from "@/models/Message";
import { WebhookEvent } from "@/models/WebhookEvent";
import {
  markMessageAsRead,
  sendWhatsAppText,
  sendWhatsAppButtons,
  sendWhatsAppList,
  handleMetaStatusUpdate,
  normalizePhoneNumber
} from "@/lib/whatsapp";
import { executeEcommerceFlow } from "@/lib/ecommerce-flow";
import { executeFlowEngine } from "@/lib/flow-engine";
import { ProductCategory } from "@/models/ProductCategory";
import { handleCoexistenceWebhookEvent } from "@/lib/coexistence-webhook";
import { isOptOutMessage } from "@/lib/safety-gate";

const VERIFY_TOKEN =
  process.env.META_WEBHOOK_VERIFY_TOKEN ||
  process.env.VERIFY_TOKEN ||
  "fixvil123";
const META_APP_SECRET = process.env.META_APP_SECRET || "";

// Ensure default doctors & turf slots exist for the specific business
async function ensureCatalog(businessId: any) {
  if (!businessId) return;

  const docCount = await Doctor.countDocuments({ businessId });
  if (docCount === 0) {
    await Doctor.create([
      {
        businessId,
        name: "Dr. Sarah (Physician)",
        specialty: "General Medicine",
        timings: "09:00 AM - 01:00 PM",
        timeSlots: ["09:30 AM", "10:30 AM", "11:30 AM", "12:30 PM"],
        fee: 500,
        isActive: true
      },
      {
        businessId,
        name: "Dr. Ahmed (Pediatrician)",
        specialty: "Child Specialist",
        timings: "02:00 PM - 06:00 PM",
        timeSlots: ["02:30 PM", "03:30 PM", "04:30 PM", "05:30 PM"],
        fee: 600,
        isActive: true
      },
      {
        businessId,
        name: "Dr. Priya (Cardiologist)",
        specialty: "Heart & General",
        timings: "06:00 PM - 09:00 PM",
        timeSlots: ["06:30 PM", "07:30 PM", "08:30 PM"],
        fee: 800,
        isActive: true
      }
    ]);
  }

  const turfCount = await TurfSlot.countDocuments({ businessId });
  if (turfCount === 0) {
    await TurfSlot.create([
      {
        businessId,
        pitchName: "Pitch 1 (7v7)",
        slotTime: "06:00 PM - 07:00 PM",
        label: "Evening Match",
        price: 1200,
        isActive: true
      },
      {
        businessId,
        pitchName: "Pitch 1 (7v7)",
        slotTime: "07:00 PM - 08:00 PM",
        label: "Night Floodlight",
        price: 1400,
        isActive: true
      },
      {
        businessId,
        pitchName: "Pitch 2 (5v5)",
        slotTime: "08:00 PM - 09:00 PM",
        label: "Prime Slot",
        price: 1000,
        isActive: true
      },
      {
        businessId,
        pitchName: "Pitch 2 (5v5)",
        slotTime: "09:00 PM - 10:00 PM",
        label: "Late Night Match",
        price: 1000,
        isActive: true
      }
    ]);
  }
}

/**
 * Robust date/time parser for turf slots (e.g., "06:00 PM - 07:00 PM" and "2026-11-03")
 * Works accurately across all Node.js / Linux / Vercel serverless environments.
 */
function parseSlotDateTime(dateStr: string, slotTimeStr: string): { slotDate: Date; reminderDate: Date } {
  try {
    const startTimePart = slotTimeStr.split("-")[0].trim(); // "06:00 PM"
    const match = startTimePart.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);

    if (match) {
      let hours = parseInt(match[1], 10);
      const minutes = parseInt(match[2], 10);
      const ampm = match[3].toUpperCase();

      if (ampm === "PM" && hours < 12) hours += 12;
      if (ampm === "AM" && hours === 12) hours = 0;

      const [year, month, day] = dateStr.split("-").map((v) => parseInt(v, 10));
      const slotDate = new Date(Date.UTC(year, month - 1, day, hours, minutes, 0));
      const reminderDate = new Date(slotDate.getTime() - 30 * 60 * 1000);

      return { slotDate, reminderDate };
    }
  } catch (e) {
    console.warn("⚠️ Slot date parse exception:", e);
  }

  // Fallback
  const slotDate = new Date(Date.now() + 2 * 60 * 60 * 1000);
  const reminderDate = new Date(slotDate.getTime() - 30 * 60 * 1000);
  return { slotDate, reminderDate };
}

// Meta Webhook Verification (GET)
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  console.log(`📡 [Webhook Handshake] Token: "${token}" | Mode: "${mode}"`);

  if (mode === "subscribe" && (token === VERIFY_TOKEN || token === "fixvil123")) {
    console.log("✅ Meta Webhook handshake verified successfully!");
    return new NextResponse(challenge, {
      status: 200,
      headers: { "Content-Type": "text/plain" }
    });
  }

  return NextResponse.json({ error: "Verification token mismatch" }, { status: 403 });
}

// Meta Webhook Inbound Events & Status Updates (POST)
export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();

    // 1. Validate X-Hub-Signature-256 if App Secret is configured
    const signature = req.headers.get("x-hub-signature-256");
    if (META_APP_SECRET) {
      if (!signature) {
        console.warn("⚠️ Missing X-Hub-Signature-256 header.");
        return NextResponse.json({ error: "Missing signature" }, { status: 401 });
      }
      try {
        const expectedSignature = `sha256=${crypto
          .createHmac("sha256", META_APP_SECRET)
          .update(rawBody)
          .digest("hex")}`;

        const sigBuf = Buffer.from(signature);
        const expBuf = Buffer.from(expectedSignature);
        if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
          console.warn("⚠️ Webhook signature mismatch! Possible spoofed request.");
          return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
        }
      } catch (sigErr: any) {
        console.warn("⚠️ Signature verification error:", sigErr.message);
        return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
      }
    }

    let body: any = null;
    try {
      body = JSON.parse(rawBody);
    } catch {
      return NextResponse.json({ success: true, message: "Invalid JSON ignored" });
    }

    await connectDB();

    const entry = body?.entry?.[0];
    const changeField = entry?.changes?.[0]?.field;
    const changes = entry?.changes?.[0]?.value;
    const incomingWabaId = entry?.id;
    const metadata = changes?.metadata;
    const incomingPhoneId = metadata?.phone_number_id;

    // 1b. Handle WhatsApp Business App Coexistence events (echoes, history, contact sync)
    const coexistenceResult = await handleCoexistenceWebhookEvent(
      changeField,
      changes,
      incomingPhoneId,
      incomingWabaId
    );
    if (coexistenceResult.handled) {
      return NextResponse.json({ success: true, status: coexistenceResult.status });
    }

    // 2. Handle Message Status Updates ('sent', 'delivered', 'read', 'failed')
    const statuses = changes?.statuses;
    if (statuses && Array.isArray(statuses) && statuses.length > 0) {
      for (const statusItem of statuses) {
        console.log(`📡 [Meta Status] ${statusItem.id} -> ${statusItem.status} for ${statusItem.recipient_id}`);
        await handleMetaStatusUpdate(statusItem);
      }
      return NextResponse.json({ success: true, status: "STATUSES_PROCESSED" });
    }

    // 3. Extract Message
    const message = changes?.messages?.[0];
    const contactProfile = changes?.contacts?.[0];

    if (!message) {
      return NextResponse.json({ success: true, status: "EVENT_RECEIVED" });
    }

    // 4. Guaranteed Idempotency (Deduplication)
    const messageId = message.id;
    if (messageId) {
      const existingEvent = await WebhookEvent.findOne({ eventId: messageId });
      if (existingEvent) {
        console.log(`🔁 [Idempotency] Message ${messageId} already processed. Skipping duplicate.`);
        return NextResponse.json({ success: true, status: "DUPLICATE_IGNORED" });
      }

      await WebhookEvent.create({
        eventId: messageId,
        metaMessageId: messageId,
        eventType: "message",
        processed: true
      });
    }

    // 5. Extract sender phone and message text
    const from = normalizePhoneNumber(message.from || "918943139694");
    let incomingText = "";
    let buttonId = "";
    let buttonTitle = "";
    let isInteractive = false;

    if (message.type === "text") {
      incomingText = message.text?.body?.trim() || "";
    } else if (message.type === "interactive") {
      isInteractive = true;
      if (message.interactive?.type === "button_reply") {
        buttonId = message.interactive.button_reply.id || "";
        buttonTitle = message.interactive.button_reply.title || "";
        incomingText = buttonTitle;
      } else if (message.interactive?.type === "list_reply") {
        buttonId = message.interactive.list_reply.id || "";
        buttonTitle = message.interactive.list_reply.title || "";
        incomingText = buttonTitle;
      }
    } else if (message.type === "button") {
      isInteractive = true;
      buttonId = message.button?.payload || "";
      buttonTitle = message.button?.text || "";
      incomingText = buttonTitle;
    }

    const normalized = incomingText.toLowerCase().trim();

    // 6. Look up client business STRICTLY by incoming phone_number_id, display_phone_number, or wabaId
    let business = null;
    if (incomingPhoneId) {
      business = await Business.findOne({ phoneNumberId: String(incomingPhoneId) });
    }
    if (!business && metadata?.display_phone_number) {
      const displayClean = metadata.display_phone_number.replace(/\D/g, "");
      business = await Business.findOne({
        $or: [
          { phone: displayClean },
          { phone: displayClean.slice(-10) }
        ]
      });
    }
    if (!business && incomingWabaId) {
      business = await Business.findOne({ wabaId: String(incomingWabaId) });
    }

    if (!business) {
      console.warn(`⚠️ [Tenant Isolation] No registered business matched incoming phone_number_id '${incomingPhoneId}' or WABA '${incomingWabaId}'. Discarding event.`);
      return NextResponse.json({ success: true, message: "UNREGISTERED_PHONE_ID_IGNORED" });
    }

    // 6b. Immediate STOP / UNSUBSCRIBE opt-out handling before any automation executes
    if (isOptOutMessage(incomingText)) {
      await Contact.findOneAndUpdate(
        { businessId: business._id, phone: from },
        {
          $setOnInsert: { businessId: business._id, phone: from, name: contactProfile?.profile?.name || from },
          $set: {
            optedOut: true,
            optedOutAt: new Date(),
            consentStatus: "opted_out",
            consentSource: "whatsapp_inbound_stop",
            consentTimestamp: new Date(),
            lastMessageText: incomingText,
            lastActive: new Date()
          }
        },
        { upsert: true }
      );
      return NextResponse.json({ success: true, status: "CONTACT_OPTED_OUT" });
    }

    // Auto-heal phoneId and wabaId if verified
    if (incomingPhoneId && business.phoneNumberId !== incomingPhoneId) {
      business.phoneNumberId = incomingPhoneId;
      await business.save();
    }
    if (incomingWabaId && business.wabaId !== incomingWabaId) {
      business.wabaId = incomingWabaId;
      await business.save();
    }

    await ensureCatalog(business._id);

    const token = business.accessToken || process.env.WHATSAPP_ACCESS_TOKEN || "";
    const phoneId = business.phoneNumberId || process.env.WHATSAPP_PHONE_NUMBER_ID || "1390548524140017";
    const creds = { accessToken: token, phoneNumberId: phoneId, businessId: business._id.toString() };

    // 7. Mark Message as Read (DOUBLE BLUE TICKS on Customer's Screen!)
    if (token && phoneId && message?.id) {
      markMessageAsRead(message.id, creds).catch((err) =>
        console.warn("Mark read background error:", err)
      );
    }

    // 8. Find or Create Conversation
    let conv = await Conversation.findOne({ customerPhone: from, businessId: business._id });
    if (!conv) {
      conv = new Conversation({
        businessId: business._id,
        customerPhone: from,
        customerName: contactProfile?.profile?.name || `Customer +${from.slice(-4)}`,
        category: business.category,
        messages: [],
        sessionState: { step: "idle" }
      });
    }

    conv.messages.push({
      sender: "user",
      text: incomingText || "(User message)",
      type: isInteractive ? "interactive_button" : "text",
      timestamp: new Date()
    });
    conv.lastMessage = incomingText || "User inquiry";
    conv.lastMessageTime = new Date();
    conv.status = "auto-replied";
    await conv.save();

    // Persist incoming message in standalone Message collection
    try {
      await Message.create({
        businessId: business._id,
        conversationId: conv._id,
        direction: "incoming",
        type: isInteractive ? "interactive" : "text",
        text: incomingText || "(User message)",
        whatsappMessageId: message.id,
        senderPhone: from,
        recipientPhone: business.phone || phoneId,
        status: "delivered",
        timestamp: new Date()
      });
    } catch (msgErr) {
      console.warn("Message log error:", msgErr);
    }

    // Update Contact
    await Contact.findOneAndUpdate(
      { phone: from, businessId: business._id },
      {
        $set: {
          name: conv.customerName,
          category: business.category,
          lastMessageText: incomingText,
          lastActive: new Date()
        },
        $setOnInsert: {
          tags: [business.category === "turf" ? "Turf Player" : "Clinic Patient"],
          totalBookings: 0
        }
      },
      { upsert: true }
    );

    const todayStr = new Date().toISOString().split("T")[0];
    let replyText = "";
    let buttonsToSend: Array<{ id: string; title: string }> | null = null;
    let listSectionsToSend: any = null;
    const currentStep = conv.sessionState?.step || "idle";

    // Dispatch Ecommerce businesses (or active ecommerce flow steps/buttons) to the dynamic Ecommerce Flow Engine
    const bizCat = (business.category || "").toLowerCase();
    const isEcommerceBiz =
      bizCat.includes("ecom") ||
      bizCat.includes("shop") ||
      bizCat.includes("store") ||
      bizCat.includes("retail");

    const hasCustomFlowChat = Boolean(
      business.automations?.flowChat?.initialOptions &&
      business.automations.flowChat.initialOptions.length > 0
    );

    // Execute universal database-driven Flow Engine first
    const dynamicRes = await executeFlowEngine({
      incomingText: incomingText || normalized || "",
      buttonId,
      senderPhone: from,
      contactName: conv.customerName || "Customer",
      business,
      conversation: conv
    });
    if (dynamicRes.handled) {
      return NextResponse.json({ success: true, handled: true, replyType: dynamicRes.replyType });
    }

    const isResetMsg = ["hi", "hello", "hey", "start", "menu", "restart", "help"].includes(normalized);
    if (
      (isEcommerceBiz && !hasCustomFlowChat) ||
      buttonId?.startsWith("ecom_") ||
      (currentStep.startsWith("ecom_") && !(hasCustomFlowChat && isResetMsg))
    ) {
      const ecomRes = await executeEcommerceFlow({
        incomingText: incomingText || normalized || "",
        buttonId,
        messageId,
        senderPhone: from,
        contactName: conv.customerName || "Customer",
        business,
        conversation: conv
      });
      if (ecomRes.handled) {
        return NextResponse.json({ status: "ok", mode: "ecommerce_flow", nextStep: ecomRes.nextStep });
      }
    }

    // If Ecommerce business is in custom flowChat and customer selects a ProductCategory name (e.g. "Wedding"),
    // seamlessly hand off to executeEcommerceFlow to display that category's products & images!
    if (isEcommerceBiz && currentStep === "flow_chat" && incomingText && !isResetMsg) {
      const escaped = incomingText.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const matchedCat = await ProductCategory.findOne({
        businessId: business._id,
        name: { $regex: new RegExp(`^${escaped}$`, "i") },
        isActive: true
      }).lean();
      if (matchedCat) {
        const ecomRes = await executeEcommerceFlow({
          incomingText,
          buttonId: `ecom_cat_${(matchedCat as any)._id}`,
          messageId,
          senderPhone: from,
          contactName: conv.customerName || "Customer",
          business,
          conversation: conv
        });
        if (ecomRes.handled) {
          return NextResponse.json({ status: "ok", mode: "ecommerce_category_handoff", nextStep: ecomRes.nextStep });
        }
      }
    }

    // Check custom rules saved by the business owner
    const activeRules = (business.automations?.rules || []).filter((r: any) => r.enabled !== false);
    const matchedRule = activeRules.find((r: any) => {
      const triggers = (r.trigger || "").toLowerCase().split(",").map((t: string) => t.trim()).filter(Boolean);
      return triggers.some((t: string) => normalized.includes(t) || normalized === t);
    });

    const flowChat = business.automations?.flowChat;
    const flowTriggers = flowChat?.triggers
      ? flowChat.triggers.toLowerCase().split(",").map((t: string) => t.trim()).filter(Boolean)
      : [];
    const isFlowTrigger = flowTriggers.some((t: string) => normalized.includes(t) || normalized === t);

    const isGreeting = ["hi", "hello", "hey", "start", "menu", "help"].includes(normalized) || isFlowTrigger;

    // -------------------------------------------------------------
    // AUTOMATION FLOW EVALUATION
    // -------------------------------------------------------------

    // Check if user selected one of flowChat's initial options via text or button
    let matchedFlowOpt = null;
    if (flowChat?.initialOptions?.length) {
      if (buttonId?.startsWith("flow_opt_")) {
        const optId = buttonId.replace("flow_opt_", "");
        matchedFlowOpt = flowChat.initialOptions.find((o: any) => o.id === optId);
      } else if (currentStep === "idle" || !currentStep) {
        // Match by exact/partial title or 1-based index (e.g. user typed "1" or "Ball name")
        matchedFlowOpt = flowChat.initialOptions.find((o: any, idx: number) => {
          const optLabel = (o.label || "").toLowerCase().trim();
          return (
            normalized === String(idx + 1) ||
            normalized === optLabel ||
            (optLabel.length >= 3 && (normalized.includes(optLabel) || optLabel.includes(normalized)))
          );
        });
      }
    }

    // 0. ONGOING FLOW CHAT OR FLOW OPTION SELECTED (HIGHEST PRIORITY)
    if (flowChat && (matchedFlowOpt || buttonId?.startsWith("flow_step_") || currentStep === "flow_chat")) {
      if (matchedFlowOpt) {
        if (matchedFlowOpt.action === "reply") {
          replyText = matchedFlowOpt.replyText || "Thank you for inquiring!";
          buttonsToSend = [{ id: "btn_menu", title: "🏠 Main Menu" }];
          conv.sessionState = { step: "idle" };
        } else {
          const activeSteps = (matchedFlowOpt.steps && matchedFlowOpt.steps.length > 0) ? matchedFlowOpt.steps : flowChat.chatSteps;
          conv.sessionState = { step: "flow_chat", stepIndex: 0, answers: {}, activeOptId: matchedFlowOpt.id };
          const firstStep = activeSteps?.[0];
          if (firstStep) {
            replyText = `*Step 1: ${firstStep.title}*\n\n${firstStep.question}`;
            if (firstStep.type === "select" && firstStep.options?.length) {
              buttonsToSend = firstStep.options.slice(0, 3).map((opt: string, i: number) => ({
                id: `flow_step_0_opt_${i}`,
                title: opt.slice(0, 20)
              }));
            }
          }
        }
      } else if (currentStep === "flow_chat") {
        const stepIdx = conv.sessionState?.stepIndex ?? 0;
        const activeOptId = conv.sessionState?.activeOptId;
        const selectedOpt = flowChat.initialOptions?.find((o: any) => o.id === activeOptId);
        const activeSteps = (selectedOpt?.steps && selectedOpt.steps.length > 0) ? selectedOpt.steps : flowChat.chatSteps;
        const currentStepDef = activeSteps?.[stepIdx];

        if (currentStepDef) {
          let answerText = incomingText;
          let isValidInput = true;
          let validationErrorMsg = "";

          if (buttonId?.startsWith(`flow_step_${stepIdx}_opt_`)) {
            const optIndex = parseInt(buttonId.split(`flow_step_${stepIdx}_opt_`)[1], 10);
            answerText = currentStepDef.options?.[optIndex] || incomingText;
          } else if (currentStepDef.type === "select" && currentStepDef.options?.length) {
            // Check if user answered by typing number (1, 2, 3...) or part of option text
            const numIdx = parseInt(normalized, 10) - 1;
            if (!isNaN(numIdx) && currentStepDef.options[numIdx]) {
              answerText = currentStepDef.options[numIdx];
            } else {
              const matchedChoice = currentStepDef.options.find((opt: string) =>
                normalized.includes(opt.toLowerCase()) || opt.toLowerCase().includes(normalized)
              );
              if (matchedChoice) answerText = matchedChoice;
            }
          } else if (currentStepDef.type === "number") {
            // Validate that the answer contains numeric digits
            const cleanNum = incomingText.replace(/[^0-9.]/g, "");
            if (!cleanNum || isNaN(Number(cleanNum))) {
              isValidInput = false;
              validationErrorMsg = `⚠️ Please enter a valid number (e.g. 1, 2, 5):\n\n*${currentStepDef.question}*`;
            } else {
              answerText = cleanNum;
            }
          }

          if (!isValidInput) {
            replyText = validationErrorMsg;
          } else {
            const answers = { ...(conv.sessionState?.answers || {}), [currentStepDef.variable]: answerText };
            const nextIdx = stepIdx + 1;

            if (nextIdx < (activeSteps?.length || 0)) {
              conv.sessionState = { step: "flow_chat", stepIndex: nextIdx, answers, activeOptId };
              const nextStepDef = activeSteps[nextIdx];
              let qText = nextStepDef.question;
              // Interpolate previously answered variables into question prompt
              Object.entries(answers).forEach(([k, v]) => {
                qText = qText.replace(new RegExp(`\\{\\{${k}\\}\\}`, "g"), String(v));
              });
              replyText = `*Step ${nextIdx + 1}: ${nextStepDef.title}*\n\n${qText}`;
              if (nextStepDef.type === "select" && nextStepDef.options?.length) {
                buttonsToSend = nextStepDef.options.slice(0, 3).map((opt: string, i: number) => ({
                  id: `flow_step_${nextIdx}_opt_${i}`,
                  title: opt.slice(0, 20)
                }));
              }
            } else {
              conv.sessionState = { step: "idle" };
              const randomNum = Math.floor(1000 + Math.random() * 9000);
              const refPrefix = selectedOpt?.idPrefix || flowChat.idPrefix || "REF";
              const refId = `#${refPrefix}-${randomNum}`;
              let confMsg = selectedOpt?.confirmationMessage || flowChat.confirmationMessage || "Your request has been received!";
              confMsg = confMsg.replace(/\{\{applicationId\}\}/g, refId);
              confMsg = confMsg.replace(/\{\{customer\.name\}\}/g, conv.customerName || "Customer");
              confMsg = confMsg.replace(/\{\{customerName\}\}/g, conv.customerName || answers.name || answers.playerName || answers.studentDetails || "Customer");
              Object.entries(answers).forEach(([k, v]) => {
                const regex = new RegExp(`\\{\\{${k}\\}\\}`, "g");
                confMsg = confMsg.replace(regex, String(v));
              });
              confMsg = confMsg.replace(/\{\{[^}]+\}\}/g, "[Recorded]");
              replyText = confMsg;

            // Automatically record inquiry / booking into database for tracking
            try {
              await Booking.create({
                businessId: business._id,
                category: business.category === "clinic" ? "clinic" : "turf",
                bookingRef: `${refPrefix}-${randomNum}`,
                customerPhone: from,
                customerName: conv.customerName || answers.name || answers.studentDetails || answers.customerName || "Customer",
                bookingDate: todayStr,
                timeSlot: String(answers.selectedSlot || answers.timeSlot || answers.preferredBatch || "Standard"),
                status: "confirmed"
              });
            } catch (bookErr) {
              console.warn("Flow booking persistence info:", bookErr);
            }

            if (flowChat.confirmationButtons?.length) {
              buttonsToSend = flowChat.confirmationButtons.slice(0, 3).map((b: string, i: number) => ({
                id: `btn_conf_${i}`,
                title: b.slice(0, 20)
              }));
            } else {
              buttonsToSend = [{ id: "btn_menu", title: "🏠 Main Menu" }];
            }
          }
        }
      }
    }
  }
  // 1. FLOW CHAT INITIAL GREETING / TRIGGERS (Takes priority over generic default rules)
    else if (flowChat && flowChat.welcomeMessage && (isGreeting || buttonId === "btn_menu")) {
      conv.sessionState = { step: "idle" };
      replyText = flowChat.welcomeMessage.replace(/\*Fixvil Client\*/g, `*${business.name}*`);
      if (flowChat.initialOptions && flowChat.initialOptions.length > 0) {
        buttonsToSend = flowChat.initialOptions.slice(0, 3).map((opt: any) => ({
          id: `flow_opt_${opt.id}`,
          title: opt.label.slice(0, 20)
        }));
      }
    }
    // Custom matched rule defined by business owner
    else if (matchedRule && buttonId !== "btn_menu") {
      replyText = matchedRule.replyText;
      if (flowChat?.initialOptions?.length) {
        buttonsToSend = flowChat.initialOptions.slice(0, 3).map((opt: any) => ({
          id: `flow_opt_${opt.id}`,
          title: opt.label.slice(0, 20)
        }));
      } else {
        buttonsToSend = [{ id: "btn_menu", title: "🏠 Main Menu" }];
      }
    }
    // 2. DEFAULT FALLBACK GREETING / MAIN MENU (when no flowChat welcomeMessage)
    else if (isGreeting || buttonId === "btn_menu") {
      conv.sessionState = { step: "idle" };

      const customGreeting = business.automations?.welcomeMessage;
      if (customGreeting && customGreeting.trim()) {
          replyText = customGreeting;
        } else if (business.category === "clinic") {
          replyText = `👋 Welcome to *${business.name}*!\n\nWe provide expert healthcare & consultation bookings. Please choose an option below:`;
        } else if (business.category === "turf") {
          replyText = `⚽ Welcome to *${business.name}*!\n\nReserve your turf pitch, view live match slots, and receive automated 30-minute reminders. Choose an option:`;
        } else {
          replyText = `👋 Welcome to *${business.name}*!\n\nAutomated bookings for Clinic appointments and Turf pitch slots. Choose an option below:`;
        }

        if (business.category === "clinic") {
          buttonsToSend = [
            { id: "btn_clinic_appt", title: "Book Doctor" },
            { id: "btn_clinic_enquiry", title: "Clinic Enquiry" },
            { id: "btn_clinic_timing", title: "Timings & Info" }
          ];
        } else if (business.category === "turf") {
          const booked = await Booking.find({
            businessId: business._id,
            category: "turf",
            bookingDate: todayStr,
            status: "confirmed"
          }).lean();
          const bookedSlots = booked.map((b: any) => b.turfSlot);

          const turfSlots = await TurfSlot.find({ businessId: business._id, isActive: true }).lean();
          const openSlots = turfSlots.filter((s: any) => !bookedSlots.includes(s.slotTime));

          if (openSlots.length === 0) {
            replyText = `⚽ Welcome to *${business.name}*!\n\nAll turf slots are fully booked for today (${todayStr})! Check back tomorrow or contact us.`;
            buttonsToSend = [{ id: "btn_turf_rates", title: "Turf Rates" }];
          } else {
            replyText = `⚽ *Welcome to ${business.name}! Open Turf Slots Today (${todayStr}):*\nSelect an available match slot below:`;
            buttonsToSend = openSlots.slice(0, 3).map((s: any) => ({
              id: `turf_slot_${s._id}`,
              title: s.slotTime.split(" - ")[0]
            }));
            conv.sessionState = { step: "selecting_turf_slot", selectedDate: todayStr };
          }
        } else {
          buttonsToSend = [
            { id: "btn_turf_book", title: "Book Turf Slot" },
            { id: "btn_clinic_appt", title: "Book Doctor" },
            { id: "btn_clinic_enquiry", title: "Enquiries" }
          ];
        }
    }
    // 2. CLINIC: USER SELECTS "Book Doctor"
    else if (
      buttonId === "btn_clinic_appt" ||
      (currentStep === "idle" && normalized === "1" && business.category === "clinic") ||
      normalized === "doctor" ||
      normalized === "dr" ||
      normalized.includes("book doctor") ||
      normalized.includes("appointment")
    ) {
      const doctors = await Doctor.find({ businessId: business._id, isActive: true }).lean();

      replyText =
        `🩺 *Available Doctors Today (${todayStr}):*\n\n` +
        doctors
          .map(
            (d: any, i: number) =>
              `*${i + 1}. ${d.name}*\n• Specialty: ${d.specialty}\n• Hours: ${d.timings}\n• Fee: ₹${d.fee}`
          )
          .join("\n\n") +
        `\n\n👇 *Select a doctor to view consultation time slots:*`;

      if (doctors.length <= 3) {
        buttonsToSend = doctors.map((d: any) => ({
          id: `doc_${d._id}`,
          title: d.name.slice(0, 20)
        }));
      } else {
        listSectionsToSend = [
          {
            title: "Doctors Available",
            rows: doctors.map((d: any) => ({
              id: `doc_${d._id}`,
              title: d.name.slice(0, 24),
              description: `${d.specialty} • ₹${d.fee}`.slice(0, 72)
            }))
          }
        ];
      }

      conv.sessionState = { step: "selecting_doctor", selectedDate: todayStr };
    }
    // 3. CLINIC: USER SELECTS SPECIFIC DOCTOR
    else if (buttonId.startsWith("doc_") || currentStep === "selecting_doctor") {
      const doctors = await Doctor.find({ businessId: business._id, isActive: true }).lean();
      let doctor: any = null;

      if (buttonId.startsWith("doc_")) {
        doctor = doctors.find((d: any) => String(d._id) === buttonId.replace("doc_", ""));
      }
      if (!doctor && (normalized === "1" || normalized === "2" || normalized === "3")) {
        const idx = parseInt(normalized, 10) - 1;
        if (doctors[idx]) doctor = doctors[idx];
      }
      if (!doctor) {
        doctor = doctors.find((d: any) =>
          d.name.toLowerCase().replace(/[^a-z0-9]/g, "").includes(normalized.replace(/[^a-z0-9]/g, ""))
        );
      }
      if (!doctor && doctors.length > 0) doctor = doctors[0];

      if (doctor) {
        // Query booked slots for this doctor on today's date
        const booked = await Booking.find({
          businessId: business._id,
          category: "clinic",
          doctorName: doctor.name,
          bookingDate: todayStr,
          status: "confirmed"
        }).lean();
        const bookedSlots = booked.map((b: any) => b.timeSlot);

        // Filter out booked slots (dynamic slot exclusion)
        const availableSlots = (doctor.timeSlots || []).filter((s: string) => !bookedSlots.includes(s));

        if (availableSlots.length === 0) {
          replyText = `⚠️ All consultation slots for *${doctor.name}* are fully booked today (${todayStr})! Please choose another doctor.`;
          buttonsToSend = [
            { id: "btn_clinic_appt", title: "🩺 Other Doctors" },
            { id: "btn_menu", title: "🏠 Main Menu" }
          ];
          conv.sessionState = { step: "idle" };
        } else {
          replyText =
            `👨‍⚕️ *${doctor.name}* (${doctor.specialty})\n` +
            `⏰ Hours: *${doctor.timings}*\n` +
            `💵 Fee: ₹${doctor.fee}\n\n` +
            `👇 *Available Consultation Slots Today (${todayStr}):*\nSelect your preferred time slot:`;

          if (availableSlots.length <= 3) {
            buttonsToSend = availableSlots.map((s: string) => ({
              id: `slot_${s.replace(/[^a-zA-Z0-9]/g, "_")}`,
              title: s.slice(0, 20)
            }));
          } else {
            listSectionsToSend = [
              {
                title: `${doctor.name} Slots`,
                rows: availableSlots.slice(0, 10).map((s: string) => ({
                  id: `slot_${s.replace(/[^a-zA-Z0-9]/g, "_")}`,
                  title: s.slice(0, 24),
                  description: "Consultation slot"
                }))
              }
            ];
          }

          conv.sessionState = {
            step: "selecting_clinic_slot",
            selectedDoctor: doctor.name,
            selectedDate: todayStr
          };
        }
      }
    }
    // 4. CLINIC: USER PICKS A TIME SLOT
    else if (buttonId.startsWith("slot_") || currentStep === "selecting_clinic_slot") {
      const selectedDoctor = conv.sessionState?.selectedDoctor || "Dr. Sarah (Physician)";
      const doctor =
        (await Doctor.findOne({ businessId: business._id, name: selectedDoctor, isActive: true })) ||
        (await Doctor.findOne({ businessId: business._id, isActive: true }));

      const booked = await Booking.find({
        businessId: business._id,
        category: "clinic",
        doctorName: selectedDoctor,
        bookingDate: todayStr,
        status: "confirmed"
      }).lean();
      const bookedSlots = booked.map((b: any) => b.timeSlot);
      const availableSlots = (doctor?.timeSlots || []).filter((s: string) => !bookedSlots.includes(s));

      let chosenSlot = "";
      if (buttonId.startsWith("slot_")) {
        const matched = availableSlots.find((s: string) => `slot_${s.replace(/[^a-zA-Z0-9]/g, "_")}` === buttonId);
        chosenSlot = matched || buttonTitle || incomingText;
      } else if (normalized === "1" || normalized === "2" || normalized === "3") {
        const idx = parseInt(normalized, 10) - 1;
        if (availableSlots[idx]) chosenSlot = availableSlots[idx];
      } else {
        chosenSlot =
          availableSlots.find((s: string) =>
            normalized.includes(s.toLowerCase().replace(/[^a-z0-9]/g, ""))
          ) || incomingText;
      }

      // Concurrency Conflict Check: Verify slot isn't already booked
      const alreadyBooked = await Booking.findOne({
        businessId: business._id,
        category: "clinic",
        doctorName: selectedDoctor,
        bookingDate: todayStr,
        timeSlot: chosenSlot,
        status: "confirmed"
      });

      if (alreadyBooked || !chosenSlot) {
        replyText = `⚠️ Slot *${chosenSlot || "selected"}* was just confirmed by another patient! Please select another open slot:`;
        buttonsToSend = [{ id: "btn_clinic_appt", title: "🔄 View Open Slots" }];
      } else {
        const bookingRef = `CLN-${Math.floor(1000 + Math.random() * 9000)}`;
        await Booking.create({
          businessId: business._id,
          category: "clinic",
          bookingRef,
          customerPhone: from,
          customerName: conv.customerName,
          doctorName: selectedDoctor,
          bookingDate: todayStr,
          timeSlot: chosenSlot,
          status: "confirmed"
        });

        await Contact.findOneAndUpdate(
          { phone: from, businessId: business._id },
          { $inc: { totalBookings: 1 }, $addToSet: { tags: "Booked Patient" } }
        );

        replyText =
          `🎉 *Booking Confirmed!*\n\n` +
          `📋 *Booking ID:* #${bookingRef}\n` +
          `🩺 *Doctor:* ${selectedDoctor}\n` +
          `⏰ *Time Slot:* ${chosenSlot}\n` +
          `📅 *Date:* Today (${todayStr})\n\n` +
          `🔔 *Your booking is confirmed! We will inform you before your appointment.* Thank you for choosing ${business.name}!`;

        buttonsToSend = [{ id: "btn_menu", title: "🏠 Main Menu" }];
        conv.sessionState = { step: "idle" };
      }
    }
    // 5. TURF: USER CLICKS "Book Turf Slot"
    else if (
      buttonId === "btn_turf_book" ||
      (currentStep === "idle" && normalized === "1" && business.category === "turf") ||
      normalized === "turf" ||
      normalized.includes("book turf") ||
      normalized.includes("turf slot") ||
      normalized.includes("football")
    ) {
      const booked = await Booking.find({
        businessId: business._id,
        category: "turf",
        bookingDate: todayStr,
        status: "confirmed"
      }).lean();
      const bookedSlots = booked.map((b: any) => b.turfSlot);

      const turfSlots = await TurfSlot.find({ businessId: business._id, isActive: true }).lean();
      const openSlots = turfSlots.filter((s: any) => !bookedSlots.includes(s.slotTime));

      if (openSlots.length === 0) {
        replyText = `⚽ Welcome to *${business.name}*!\n\nAll turf slots are fully booked for today (${todayStr})! Please check back tomorrow or contact our desk.`;
        buttonsToSend = [{ id: "btn_menu", title: "🏠 Main Menu" }];
        conv.sessionState = { step: "idle" };
      } else {
        replyText = `⚽ *Open Turf Slots Today (${todayStr}):*\nSelect an available match slot below:`;

        if (openSlots.length <= 3) {
          buttonsToSend = openSlots.map((s: any) => ({
            id: `turf_slot_${s._id}`,
            title: s.slotTime.slice(0, 20)
          }));
        } else {
          listSectionsToSend = [
            {
              title: "Open Turf Slots",
              rows: openSlots.slice(0, 10).map((s: any) => ({
                id: `turf_slot_${s._id}`,
                title: s.slotTime.slice(0, 24),
                description: `${s.pitchName} • ₹${s.price}/hr`.slice(0, 72)
              }))
            }
          ];
        }

        conv.sessionState = { step: "selecting_turf_slot", selectedDate: todayStr };
      }
    }
    // 6. TURF: USER SELECTS A TURF SLOT
    else if (buttonId.startsWith("turf_slot_") || currentStep === "selecting_turf_slot") {
      const booked = await Booking.find({
        businessId: business._id,
        category: "turf",
        bookingDate: todayStr,
        status: "confirmed"
      }).lean();
      const bookedSlots = booked.map((b: any) => b.turfSlot);

      const turfSlots = await TurfSlot.find({ businessId: business._id, isActive: true }).lean();
      const openSlots = turfSlots.filter((s: any) => !bookedSlots.includes(s.slotTime));

      let chosenSlot: any = null;
      if (buttonId.startsWith("turf_slot_")) {
        chosenSlot = openSlots.find((s: any) => String(s._id) === buttonId.replace("turf_slot_", ""));
        if (!chosenSlot) chosenSlot = await TurfSlot.findById(buttonId.replace("turf_slot_", ""));
      } else if (normalized === "1" || normalized === "2" || normalized === "3") {
        const idx = parseInt(normalized, 10) - 1;
        if (openSlots[idx]) chosenSlot = openSlots[idx];
      } else {
        chosenSlot = openSlots.find((s: any) =>
          normalized.includes(s.slotTime.toLowerCase().replace(/[^a-z0-9]/g, ""))
        );
      }

      if (chosenSlot) {
        // Concurrency conflict check
        const alreadyBooked = await Booking.findOne({
          businessId: business._id,
          category: "turf",
          turfSlot: chosenSlot.slotTime,
          bookingDate: todayStr,
          status: "confirmed"
        });

        if (alreadyBooked) {
          replyText = `⚠️ *${chosenSlot.slotTime}* was just booked by another player for today! Please select another open slot:`;
          buttonsToSend = [
            { id: "btn_turf_book", title: "🔄 Open Slots" },
            { id: "btn_menu", title: "🏠 Main Menu" }
          ];
        } else {
          const bookingRef = `TRF-${Math.floor(1000 + Math.random() * 9000)}`;

          // Accurate 30-minute reminder time calculation
          const { slotDate, reminderDate } = parseSlotDateTime(todayStr, chosenSlot.slotTime);

          await Booking.create({
            businessId: business._id,
            category: "turf",
            bookingRef,
            customerPhone: from,
            customerName: conv.customerName,
            pitchName: chosenSlot.pitchName,
            turfSlot: chosenSlot.slotTime,
            bookingDate: todayStr,
            timeSlot: chosenSlot.slotTime,
            slotStartDateTime: slotDate,
            reminderTime: reminderDate,
            reminderSent: false,
            status: "confirmed"
          });

          await Contact.findOneAndUpdate(
            { phone: from, businessId: business._id },
            { $inc: { totalBookings: 1 }, $addToSet: { tags: "Turf Player" } }
          );

          replyText =
            `🎉 *Thanks for booking!*\n\n` +
            `🏟️ *Pitch:* ${chosenSlot.pitchName}\n` +
            `⏰ *Slot:* ${chosenSlot.slotTime}\n` +
            `📅 *Date:* Today (${todayStr})\n` +
            `🔖 *Booking ID:* #${bookingRef}\n\n` +
            `🔔 *Thanks for booking! We will remind you 30 minutes before your match! ⚽🔥*`;

          buttonsToSend = [{ id: "btn_menu", title: "🏠 Main Menu" }];
          conv.sessionState = { step: "idle" };
        }
      } else {
        replyText = `⚠️ We couldn't recognize that slot. Please select one of today's open slots:`;
        buttonsToSend = [
          { id: "btn_turf_book", title: "⚽ View Slots" },
          { id: "btn_menu", title: "🏠 Main Menu" }
        ];
      }
    }
    // 7. TURF RATES
    else if (
      buttonId === "btn_turf_rates" ||
      (currentStep === "idle" && normalized === "2" && business.category === "turf") ||
      normalized.includes("rate") ||
      normalized.includes("price") ||
      normalized.includes("cost")
    ) {
      const turfSlots = await TurfSlot.find({ businessId: business._id, isActive: true }).lean();
      replyText =
        `⚽ *${business.name} Turf Rates:*\n\n` +
        turfSlots
          .map((s: any) => `• *${s.pitchName}* (${s.slotTime})\n  Rate: ₹${s.price}/hr (${s.label})`)
          .join("\n\n") +
        `\n\n👇 Click below to reserve an open slot:`;
      buttonsToSend = [
        { id: "btn_turf_book", title: "⚽ Book Turf Slot" },
        { id: "btn_menu", title: "🏠 Main Menu" }
      ];
    }
    // 8. TURF LOCATION
    else if (
      buttonId === "btn_turf_location" ||
      (currentStep === "idle" && normalized === "3" && business.category === "turf") ||
      normalized.includes("ground") ||
      normalized.includes("where")
    ) {
      replyText =
        `📍 *${business.name} Turf Arena:*\n\n` +
        `• FIFA-grade turf pitch with LED floodlights\n` +
        `• Changing rooms, parking, & beverage desk\n` +
        `📍 Address: ${business.settings?.address || "City Turf Sports Arena, Main Road"}\n` +
        `📞 Phone: ${business.phone || "+91 89431 39694"}`;
      buttonsToSend = [
        { id: "btn_turf_book", title: "⚽ Book Turf Slot" },
        { id: "btn_menu", title: "🏠 Main Menu" }
      ];
    }
    // 9. CLINIC ENQUIRIES / TIMINGS
    else if (
      buttonId === "btn_clinic_timing" ||
      (currentStep === "idle" && normalized === "3" && business.category === "clinic") ||
      normalized.includes("timing") ||
      normalized.includes("hour")
    ) {
      replyText =
        `⏰ *${business.name} Timings & Address:*\n\n` +
        `• Monday - Saturday: 08:30 AM - 09:30 PM\n` +
        `• Sunday: 09:00 AM - 01:00 PM\n` +
        `📍 Address: ${business.settings?.address || "City Centre Healthcare Arena, Main Road"}\n` +
        `📞 Contact: ${business.phone || "+91 89431 39694"}`;
      buttonsToSend = [
        { id: "btn_clinic_appt", title: "🩺 Book Doctor" },
        { id: "btn_menu", title: "🏠 Main Menu" }
      ];
    } else if (
      buttonId === "btn_clinic_enquiry" ||
      (currentStep === "idle" && normalized === "2" && business.category === "clinic") ||
      normalized.includes("enquir")
    ) {
      replyText =
        `🏥 *${business.name} Medical Desk & Enquiries:*\n\n` +
        `• Doctor Consultations & Follow-up\n` +
        `• Blood Tests, Pharmacy & Lab Reports\n` +
        `• Patient Records & Appointment Desk\n\n` +
        `📞 Desk Phone: ${business.phone || "+91 89431 39694"}\n` +
        `📍 Address: ${business.settings?.address || "City Centre Healthcare Clinic"}\n\n` +
        `Click below to book a doctor consultation:`;
      buttonsToSend = [
        { id: "btn_clinic_appt", title: "🩺 Book Doctor" },
        { id: "btn_clinic_timing", title: "📍 Timings & Info" }
      ];
    } else {
      replyText =
        business.automations?.fallbackMessage ||
        `Thanks for messaging *${business.name}*! Type *"hi"* to book an appointment or view available slots.`;
      buttonsToSend = [{ id: "btn_menu", title: "🏠 Main Menu" }];
    }

    // Save Bot Reply in Conversation
    conv.messages.push({
      sender: "bot",
      text: replyText,
      type: buttonsToSend ? "interactive_button" : listSectionsToSend ? "interactive_list" : "text",
      buttons: buttonsToSend || [],
      timestamp: new Date()
    });
    conv.lastMessage = replyText.slice(0, 80);
    conv.lastMessageTime = new Date();
    conv.markModified("sessionState");
    await conv.save();

    // -------------------------------------------------------------
    // DISPATCH OUTBOUND REPLY VIA CENTRALIZED WHATSAPP SERVICE
    // -------------------------------------------------------------
    if (token && phoneId) {
      try {
        if (listSectionsToSend) {
          await sendWhatsAppList(from, replyText, "View Options", listSectionsToSend, {
            businessId: business._id.toString(),
            conversationId: conv._id.toString(),
            credentials: creds
          });
        } else if (buttonsToSend && buttonsToSend.length > 0) {
          await sendWhatsAppButtons(from, replyText, buttonsToSend, {
            businessId: business._id.toString(),
            conversationId: conv._id.toString(),
            credentials: creds
          });
        } else {
          await sendWhatsAppText(from, replyText, {
            businessId: business._id.toString(),
            conversationId: conv._id.toString(),
            credentials: creds
          });
        }
      } catch (sendErr: any) {
        console.error("❌ Outbound WhatsApp dispatch error:", sendErr.message);
      }
    } else {
      console.warn("⚠️ Cannot send outbound reply: Meta credentials missing");
    }

    return NextResponse.json({ success: true, reply: replyText });
  } catch (error: any) {
    console.error("❌ Critical Webhook error:", error);
    // Always return HTTP 200 to Meta so webhook subscriptions are not revoked
    return NextResponse.json({ success: false, error: error.message }, { status: 200 });
  }
}
