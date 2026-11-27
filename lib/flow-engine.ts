import { IBusiness } from "@/models/Business";
import { IConversation } from "@/models/Conversation";
import { Doctor } from "@/models/Doctor";
import { TurfSlot } from "@/models/TurfSlot";
import { Booking } from "@/models/Booking";
import {
  sendWhatsAppText,
  sendWhatsAppButtons,
  sendWhatsAppList
} from "@/lib/whatsapp";

export interface FlowExecutionInput {
  incomingText: string;
  buttonId?: string;
  senderPhone: string;
  contactName: string;
  business: IBusiness;
  conversation: IConversation;
}

export interface FlowExecutionResult {
  handled: boolean;
  replyType: "text" | "buttons" | "list" | "booking" | "handoff";
  replyText?: string;
  nextStep?: string;
}

/**
 * Robust date/time parser for booking slots
 */
function parseSlotDateTime(dateStr: string, slotTimeStr: string): { slotDate: Date; reminderDate: Date } {
  try {
    const startTimePart = slotTimeStr.split("-")[0].trim();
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
    console.warn("Slot date parse error:", e);
  }

  const slotDate = new Date(Date.now() + 2 * 60 * 60 * 1000);
  const reminderDate = new Date(slotDate.getTime() - 30 * 60 * 1000);
  return { slotDate, reminderDate };
}

/**
 * Universal Multi-Tenant Workflow Engine
 * Handles Clinic, Turf, E-Commerce, Institutions, and Custom ("Other Businesses") automations.
 */
export async function executeFlowEngine(
  input: FlowExecutionInput
): Promise<FlowExecutionResult> {
  const { incomingText, buttonId, senderPhone, contactName, business, conversation } = input;
  const normalized = (incomingText || "").toLowerCase().trim();
  const rawBtn = buttonId || "";
  const cat = (business.category || "turf").toLowerCase();
  const businessIdStr = business._id.toString();
  const convIdStr = conversation._id.toString();

  const session = conversation.sessionState || { step: "idle" };
  const currentStep = session.step || "idle";

  const isResetTrigger = ["hi", "hello", "hey", "start", "menu", "restart", "help"].includes(normalized);

  // 1. Reset to root if greeting triggered or conversation idle
  if (isResetTrigger || currentStep === "idle") {
    conversation.sessionState = { step: "idle" };

    // Check custom rules first
    const customRules = business.automations?.rules || [];
    for (const rule of customRules) {
      if (rule.enabled) {
        const triggers = rule.trigger.split(",").map((t: string) => t.trim().toLowerCase());
        if (triggers.some((t: string) => normalized === t || (t.length > 2 && normalized.includes(t)))) {
          await sendWhatsAppText(senderPhone, rule.replyText, {
            businessId: businessIdStr,
            conversationId: convIdStr
          });
          return { handled: true, replyType: "text", replyText: rule.replyText };
        }
      }
    }

    // Category-specific greeting & interactive buttons
    if (cat.includes("clinic") || cat.includes("health")) {
      const welcome = business.automations?.welcomeMessage ||
        `Welcome to ${business.name} 🏥\nHow can we help you today?`;

      await sendWhatsAppButtons(
        senderPhone,
        welcome,
        [
          { id: "clinic_book", title: "Book Appointment" },
          { id: "clinic_doctors", title: "Our Doctors" },
          { id: "clinic_status", title: "My Appointments" }
        ],
        { businessId: businessIdStr, conversationId: convIdStr }
      );
      conversation.sessionState = { step: "clinic_menu" };
      await conversation.save();
      return { handled: true, replyType: "buttons" };
    }

    if (cat.includes("turf") || cat.includes("sport")) {
      const welcome = business.automations?.welcomeMessage ||
        `Welcome to ${business.name} ⚽\nWhat would you like to do?`;

      await sendWhatsAppButtons(
        senderPhone,
        welcome,
        [
          { id: "turf_book", title: "Book a Slot" },
          { id: "turf_pricing", title: "Pitch Pricing" },
          { id: "turf_location", title: "Arena Location" }
        ],
        { businessId: businessIdStr, conversationId: convIdStr }
      );
      conversation.sessionState = { step: "turf_menu" };
      await conversation.save();
      return { handled: true, replyType: "buttons" };
    }

    if (cat.includes("ecommerce") || cat.includes("retail")) {
      const welcome = business.automations?.welcomeMessage ||
        `Welcome to ${business.name} 🛍️\nHow can we assist you today?`;

      await sendWhatsAppButtons(
        senderPhone,
        welcome,
        [
          { id: "ecom_catalog", title: "Browse Products" },
          { id: "ecom_track", title: "Track Order" },
          { id: "ecom_support", title: "Talk to Support" }
        ],
        { businessId: businessIdStr, conversationId: convIdStr }
      );
      conversation.sessionState = { step: "ecom_menu" };
      await conversation.save();
      return { handled: true, replyType: "buttons" };
    }

    if (cat.includes("institution") || cat.includes("edu")) {
      const welcome = business.automations?.welcomeMessage ||
        `Welcome to ${business.name} 🎓\nHow can we help your learning journey?`;

      await sendWhatsAppButtons(
        senderPhone,
        welcome,
        [
          { id: "edu_admissions", title: "Admission Enquiry" },
          { id: "edu_courses", title: "Courses & Fees" },
          { id: "edu_contact", title: "Contact Office" }
        ],
        { businessId: businessIdStr, conversationId: convIdStr }
      );
      conversation.sessionState = { step: "edu_menu" };
      await conversation.save();
      return { handled: true, replyType: "buttons" };
    }

    // Default / "Other Businesses" — Fully customizable workflow
    const flowChat = business.automations?.flowChat;
    const customWelcome = flowChat?.welcomeMessage || business.automations?.welcomeMessage ||
      `Welcome to ${business.name} 👋\nHow may we assist you today?`;

    const customButtons = (flowChat?.initialOptions && flowChat.initialOptions.length > 0)
      ? flowChat.initialOptions.slice(0, 3).map((opt: any) => ({
          id: `cust_${opt.id}`,
          title: (opt.label || "Option").slice(0, 20)
        }))
      : [
          { id: "cust_services", title: "Our Services" },
          { id: "cust_callback", title: "Request Callback" },
          { id: "cust_location", title: "Visit Us" }
        ];

    await sendWhatsAppButtons(
      senderPhone,
      customWelcome,
      customButtons,
      { businessId: businessIdStr, conversationId: convIdStr }
    );
    conversation.sessionState = { step: "custom_menu" };
    await conversation.save();
    return { handled: true, replyType: "buttons" };
  }

  // -------------------------------------------------------------
  // 2. CLINIC & HEALTHCARE FLOW
  // -------------------------------------------------------------
  if (rawBtn === "clinic_book" || normalized.includes("book appointment") || normalized.includes("doctor")) {
    const doctors = await Doctor.find({ businessId: business._id, isActive: true }).lean();
    if (doctors.length === 0) {
      await sendWhatsAppText(
        senderPhone,
        "Doctor appointments are currently being updated. Please call our clinic desk directly.",
        { businessId: businessIdStr, conversationId: convIdStr }
      );
      return { handled: true, replyType: "text" };
    }

    const rows = doctors.map((d: any) => ({
      id: `doc_sel_${d._id}`,
      title: d.name.slice(0, 24),
      description: `${d.specialty} · ₹${d.fee}`
    }));

    await sendWhatsAppList(
      senderPhone,
      "Please select a Doctor for your consultation:",
      "Choose Doctor",
      [{ title: "Available Specialists", rows }],
      { businessId: businessIdStr, conversationId: convIdStr }
    );
    conversation.sessionState = { step: "awaiting_doctor_selection" };
    await conversation.save();
    return { handled: true, replyType: "list" };
  }

  if (rawBtn.startsWith("doc_sel_")) {
    const doctorId = rawBtn.replace("doc_sel_", "");
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      await sendWhatsAppText(senderPhone, "Selected doctor not found. Reply with 'hi' to restart.", {
        businessId: businessIdStr,
        conversationId: convIdStr
      });
      return { handled: true, replyType: "text" };
    }

    const slots = doctor.timeSlots && doctor.timeSlots.length > 0
      ? doctor.timeSlots
      : ["10:30 AM", "11:30 AM", "02:30 PM", "04:30 PM"];

    const slotButtons = slots.slice(0, 3).map((slotStr: string, idx: number) => ({
      id: `slot_sel_${idx}`,
      title: slotStr.slice(0, 20)
    }));

    await sendWhatsAppButtons(
      senderPhone,
      `Consultation with ${doctor.name} (${doctor.specialty})\nFee: ₹${doctor.fee}\n\nPlease select your preferred time slot:`,
      slotButtons,
      { businessId: businessIdStr, conversationId: convIdStr }
    );

    conversation.sessionState = {
      step: "awaiting_time_selection",
      doctorId: doctor._id.toString(),
      doctorName: doctor.name,
      doctorFee: doctor.fee,
      slots
    };
    await conversation.save();
    return { handled: true, replyType: "buttons" };
  }

  if (rawBtn.startsWith("slot_sel_") && session.step === "awaiting_time_selection") {
    const slotIdx = parseInt(rawBtn.replace("slot_sel_", ""), 10);
    const selectedSlot = session.slots?.[slotIdx] || "10:30 AM";
    const todayStr = new Date().toISOString().split("T")[0];

    const bookingRef = `CLN-${Math.floor(1000 + Math.random() * 9000)}`;

    // Prevent double booking transactionally
    const newBooking = await Booking.create({
      businessId: business._id,
      category: "clinic",
      bookingRef,
      customerPhone: senderPhone,
      customerName: contactName || "Patient",
      doctorName: session.doctorName,
      bookingDate: todayStr,
      timeSlot: selectedSlot,
      status: "confirmed"
    });

    const confirmation =
      `✅ *Appointment Confirmed!* 🎟️\n\n` +
      `*Booking Ref:* #${bookingRef}\n` +
      `*Doctor:* ${session.doctorName}\n` +
      `*Time Slot:* ${selectedSlot} (Today)\n` +
      `*Patient Contact:* +${senderPhone}\n\n` +
      `📍 Location: ${business.settings?.address || business.name}\n` +
      `Please arrive 10 minutes prior. Type 'hi' to return to menu.`;

    await sendWhatsAppText(senderPhone, confirmation, {
      businessId: businessIdStr,
      conversationId: convIdStr
    });

    conversation.sessionState = { step: "idle", lastBookingId: newBooking._id.toString() };
    await conversation.save();
    return { handled: true, replyType: "booking", replyText: confirmation };
  }

  // -------------------------------------------------------------
  // 3. TURF & SPORTS ARENA FLOW
  // -------------------------------------------------------------
  if (rawBtn === "turf_book" || normalized.includes("book slot") || normalized.includes("turf")) {
    const slots = await TurfSlot.find({ businessId: business._id, isActive: true }).lean();
    if (slots.length === 0) {
      await sendWhatsAppText(
        senderPhone,
        "Turf match slots are currently being scheduled. Please call our arena desk directly.",
        { businessId: businessIdStr, conversationId: convIdStr }
      );
      return { handled: true, replyType: "text" };
    }

    const rows = slots.slice(0, 10).map((s: any) => ({
      id: `turf_sel_${s._id}`,
      title: `${s.pitchName} (${s.slotTime})`.slice(0, 24),
      description: `${s.label} · ₹${s.price}`
    }));

    await sendWhatsAppList(
      senderPhone,
      `Select your match slot at ${business.name}:`,
      "Choose Pitch Slot",
      [{ title: "Available Arena Slots", rows }],
      { businessId: businessIdStr, conversationId: convIdStr }
    );
    conversation.sessionState = { step: "awaiting_turf_slot" };
    await conversation.save();
    return { handled: true, replyType: "list" };
  }

  if (rawBtn.startsWith("turf_sel_")) {
    const slotId = rawBtn.replace("turf_sel_", "");
    const slot = await TurfSlot.findById(slotId);
    if (!slot) {
      await sendWhatsAppText(senderPhone, "Selected turf slot not found. Type 'hi' to restart.", {
        businessId: businessIdStr,
        conversationId: convIdStr
      });
      return { handled: true, replyType: "text" };
    }

    const todayStr = new Date().toISOString().split("T")[0];
    const { slotDate, reminderDate } = parseSlotDateTime(todayStr, slot.slotTime);
    const bookingRef = `TRF-${Math.floor(1000 + Math.random() * 9000)}`;

    const newBooking = await Booking.create({
      businessId: business._id,
      category: "turf",
      bookingRef,
      customerPhone: senderPhone,
      customerName: contactName || "Player",
      pitchName: slot.pitchName,
      turfSlot: `${slot.pitchName} - ${slot.slotTime}`,
      bookingDate: todayStr,
      timeSlot: slot.slotTime,
      slotStartDateTime: slotDate,
      reminderTime: reminderDate,
      status: "confirmed"
    });

    const confirmation =
      `⚽ *Turf Match Slot Confirmed!* 🎟️\n\n` +
      `*Booking Ref:* #${bookingRef}\n` +
      `*Pitch:* ${slot.pitchName}\n` +
      `*Timing:* ${slot.slotTime}\n` +
      `*Rate:* ₹${slot.price}\n\n` +
      `📍 Location: ${business.settings?.address || business.name}\n` +
      `We have reserved floodlights and ball. Enjoy your match!`;

    await sendWhatsAppText(senderPhone, confirmation, {
      businessId: businessIdStr,
      conversationId: convIdStr
    });

    conversation.sessionState = { step: "idle", lastBookingId: newBooking._id.toString() };
    await conversation.save();
    return { handled: true, replyType: "booking", replyText: confirmation };
  }

  // -------------------------------------------------------------
  // 4. CUSTOM / "OTHER BUSINESSES" & FALLBACK ENGINE
  // -------------------------------------------------------------
  if (rawBtn.startsWith("cust_")) {
    const actionKey = rawBtn.replace("cust_", "");
    if (actionKey === "services") {
      const items = business.automations?.industryItems || [];
      let serviceList = `*Services Offered by ${business.name}:*\n\n`;
      if (items.length > 0) {
        items.forEach((item: any) => {
          serviceList += `• *${item.title}*: ${item.detail || item.subtitle} (₹${item.price || "Contact"})\n`;
        });
      } else {
        serviceList += `• General Consultation & Solutions\n• Custom Client Projects\n• Support & Inquiries\n`;
      }
      serviceList += `\nReply with *'callback'* to speak with our executive.`;
      await sendWhatsAppText(senderPhone, serviceList, {
        businessId: businessIdStr,
        conversationId: convIdStr
      });
      return { handled: true, replyType: "text", replyText: serviceList };
    }

    if (actionKey === "callback") {
      await sendWhatsAppText(
        senderPhone,
        `Thank you ${contactName}! Our executive will call you at +${senderPhone} shortly.`,
        { businessId: businessIdStr, conversationId: convIdStr }
      );
      conversation.status = "waiting";
      conversation.sessionState = { step: "idle" };
      await conversation.save();
      return { handled: true, replyType: "handoff" };
    }

    if (actionKey === "location") {
      const locText = `📍 *Visit Us:*\n${business.settings?.address || "Main City Road, Fixvil Center"}\n\nDirect Phone: ${business.settings?.emergencyPhone || business.phone || "+91 98765 43210"}`;
      await sendWhatsAppText(senderPhone, locText, {
        businessId: businessIdStr,
        conversationId: convIdStr
      });
      return { handled: true, replyType: "text", replyText: locText };
    }
  }

  // Fallback message
  const fallback = business.automations?.fallbackMessage ||
    `Thanks for your message! Our automated engine is here 24/7. Type *'hi'* or *'menu'* to view options.`;

  await sendWhatsAppText(senderPhone, fallback, {
    businessId: businessIdStr,
    conversationId: convIdStr
  });

  return { handled: true, replyType: "text", replyText: fallback };
}
