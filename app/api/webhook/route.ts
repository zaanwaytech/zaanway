import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Business } from "@/models/Business";
import { Doctor } from "@/models/Doctor";
import { TurfSlot } from "@/models/TurfSlot";
import { Booking } from "@/models/Booking";
import { Contact } from "@/models/Contact";
import { Conversation } from "@/models/Conversation";

const VERIFY_TOKEN =
  process.env.META_WEBHOOK_VERIFY_TOKEN ||
  process.env.VERIFY_TOKEN ||
  "fixvil123";
const API_VERSION = process.env.META_GRAPH_API_VERSION || "v23.0";

// Ensure default doctors & turf slots exist
async function ensureCatalog(businessId: any) {
  const docCount = await Doctor.countDocuments();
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

  const turfCount = await TurfSlot.countDocuments();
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

// Meta Webhook Verification (GET)
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  console.log(`📡 [Webhook GET Verification] Token: "${token}" | Expected: "${VERIFY_TOKEN}"`);

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    console.log("✅ Meta Webhook handshake verified successfully!");
    return new NextResponse(challenge, {
      status: 200,
      headers: { "Content-Type": "text/plain" }
    });
  }

  return NextResponse.json({ error: "Verification token mismatch" }, { status: 403 });
}

// Receive incoming WhatsApp messages (POST)
export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();

    const entry = body?.entry?.[0];
    const changes = entry?.changes?.[0]?.value;
    const message = changes?.messages?.[0];
    const contactProfile = changes?.contacts?.[0];
    const metadata = changes?.metadata;
    const incomingPhoneId = metadata?.phone_number_id;
    const incomingWabaId = entry?.id;

    if (!message) {
      // Event delivery status ping or acknowledgment
      return NextResponse.json({ success: true, status: "EVENT_RECEIVED" });
    }

    // Properly extract from and message content with zero undefined variables
    const from = String(message.from || "919876543210").replace(/\D/g, "");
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

    // Look up client's business by their own connected WhatsApp Phone Number ID or WABA ID
    let business = null;
    if (incomingPhoneId) {
      business = await Business.findOne({ phoneNumberId: String(incomingPhoneId) });
    }
    if (!business && incomingWabaId) {
      business = await Business.findOne({ wabaId: String(incomingWabaId) });
    }
    if (!business) {
      business = await Business.findOne({ accessToken: { $exists: true, $ne: "" } });
    }
    if (!business) {
      business = (await Business.findOne({ status: "active" })) || (await Business.findOne());
    }
    if (!business) {
      business = await Business.create({
        name: "Babu Turf & Healthcare Clinic",
        category: "turf",
        phone: "8943139694",
        phoneNumberId: incomingPhoneId || "1390548524140017",
        wabaId: incomingWabaId || "4474921252776291",
        status: "active",
        plan: "Starter (₹899)",
        maxContacts: 2000,
        maxFreeMessages: 2500,
        automationActive: true
      });
    }

    // Auto-heal real credentials if missing on matched business document
    if (business && incomingPhoneId && (!business.phoneNumberId || business.phoneNumberId !== incomingPhoneId)) {
      business.phoneNumberId = incomingPhoneId;
      await business.save();
    }
    if (business && incomingWabaId && (!business.wabaId || business.wabaId !== incomingWabaId)) {
      business.wabaId = incomingWabaId;
      await business.save();
    }

    await ensureCatalog(business._id);

    // Guaranteed token and phoneId resolution across business documents
    const token =
      business?.accessToken ||
      (await Business.findOne({ accessToken: { $exists: true, $ne: "" } }))?.accessToken ||
      process.env.WHATSAPP_ACCESS_TOKEN;
    const phoneId =
      incomingPhoneId ||
      business?.phoneNumberId ||
      (await Business.findOne({ phoneNumberId: { $exists: true, $ne: "" } }))?.phoneNumberId ||
      process.env.WHATSAPP_PHONE_NUMBER_ID ||
      "1390548524140017";

    // Immediately Mark Message as Read (AWAIT so Vercel doesn't kill the request - turns grey ticks to BLUE TICKS / SEEN!)
    if (token && phoneId && message?.id) {
      try {
        const markRes = await fetch(`https://graph.facebook.com/${API_VERSION}/${phoneId}/messages`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            status: "read",
            message_id: message.id
          })
        });
        const markJson = await markRes.json();
        console.log(`📡 [Meta Mark Read Status for ${message.id}]:`, markJson);
      } catch (markErr: any) {
        console.warn("Mark read error:", markErr.message);
      }
    }

    // Load or create conversation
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
    const currentStep = conv.sessionState?.step || "idle";

    // Check custom rules saved by the user in the Automation section
    const activeRules = (business.automations?.rules || []).filter((r: any) => r.enabled !== false);
    const matchedRule = activeRules.find((r: any) => {
      const triggers = (r.trigger || "").toLowerCase().split(",").map((t: string) => t.trim()).filter(Boolean);
      return triggers.some((t: string) => normalized.includes(t) || normalized === t);
    });

    // 1. GREETING ("hi", "hello", "start", "menu") or Matched Custom Rule
    const isGreeting = ["hi", "hello", "hey", "start", "menu", "help"].includes(normalized);

    if (matchedRule && !isGreeting && buttonId !== "btn_menu") {
      replyText = matchedRule.replyText;
      if (business.category === "clinic") {
        buttonsToSend = [
          { id: "btn_clinic_appt", title: "🩺 Book Doctor" },
          { id: "btn_clinic_enquiry", title: "ℹ️ Clinic Enquiry" },
          { id: "btn_menu", title: "🏠 Main Menu" }
        ];
      } else {
        buttonsToSend = [
          { id: "btn_turf_book", title: "⚽ Book Turf Slot" },
          { id: "btn_turf_rates", title: "💵 Turf Rates" },
          { id: "btn_menu", title: "🏠 Main Menu" }
        ];
      }
    } else if (isGreeting || buttonId === "btn_menu") {
      conv.sessionState = { step: "idle" };

      // Use user's customized welcome message from the Automation section if configured
      const customGreeting = business.automations?.welcomeMessage;

      if (customGreeting && customGreeting.trim()) {
        replyText = customGreeting;
      } else if (business.category === "clinic") {
        replyText = `👋 Welcome to *${business.name}*!\n\nWe provide expert medical care and seamless doctor appointments. How can we assist you today?`;
      } else if (business.category === "turf") {
        replyText = `⚽ Welcome to *${business.name}*!\n\nReserve your turf pitch, view available time slots, and get automated match reminders. How can we assist you today?`;
      } else {
        replyText = `👋 Welcome to *${business.name}*!\n\nWe provide seamless automated bookings for clinic appointments and turf match slots. Choose an option below:`;
      }

      if (business.category === "clinic") {
        buttonsToSend = [
          { id: "btn_clinic_appt", title: "🩺 Book Doctor" },
          { id: "btn_clinic_enquiry", title: "ℹ️ Clinic Enquiry" },
          { id: "btn_clinic_timing", title: "📍 Timings & Info" }
        ];
      } else if (business.category === "turf") {
        const booked = await Booking.find({
          category: "turf",
          bookingDate: todayStr,
          status: "confirmed"
        }).lean();
        const bookedSlots = booked.map((b: any) => b.turfSlot);

        let turfSlots = await TurfSlot.find({ isActive: true }).lean();
        const openSlots = turfSlots.filter((s: any) => !bookedSlots.includes(s.slotTime));

        if (openSlots.length === 0) {
          replyText = `⚽ Welcome to *${business.name}*!\n\nAll turf slots are fully booked for today (${todayStr})! Check back tomorrow or contact us.`;
          buttonsToSend = [{ id: "btn_turf_rates", title: "💵 Turf Rates" }];
        } else {
          replyText = `⚽ *Welcome to ${business.name}! Open Turf Slots Today (${todayStr}):*\nSelect an available match slot below:`;
          buttonsToSend = openSlots.slice(0, 3).map((s: any) => ({
            id: `turf_slot_${s._id}`,
            title: s.slotTime.slice(0, 20)
          }));
          conv.sessionState = { step: "selecting_turf_slot", selectedDate: todayStr };
        }
      } else {
        buttonsToSend = [
          { id: "btn_turf_book", title: "⚽ Book Turf Slot" },
          { id: "btn_clinic_appt", title: "🩺 Book Doctor" },
          { id: "btn_clinic_enquiry", title: "ℹ️ Enquiries" }
        ];
      }
    }
    // 2. CLINIC: USER CLICKS "Book Doctor"
    else if (
      buttonId === "btn_clinic_appt" ||
      (currentStep === "idle" && normalized === "1" && business.category === "clinic") ||
      normalized === "doctor" ||
      normalized === "dr" ||
      normalized.includes("book doctor") ||
      normalized.includes("doctor appointment") ||
      normalized.includes("appointment")
    ) {
      const doctors = await Doctor.find({ isActive: true }).lean();

      replyText =
        `🩺 *Our Available Doctors & Consultation Hours Today (${todayStr}):*\n\n` +
        doctors
          .map(
            (d: any, i: number) =>
              `*${i + 1}. ${d.name}*\n• Specialty: ${d.specialty}\n• Available Hours: ${d.timings}\n• Fee: ₹${d.fee}`
          )
          .join("\n\n") +
        `\n\n👇 *Please select a doctor to see open consultation time slots:*`;

      buttonsToSend = doctors.slice(0, 3).map((d: any) => ({
        id: `doc_${d._id}`,
        title: d.name.slice(0, 20)
      }));

      conv.sessionState = { step: "selecting_doctor", selectedDate: todayStr };
    }
    // 3. CLINIC: USER SELECTS DOCTOR
    else if (buttonId.startsWith("doc_") || currentStep === "selecting_doctor") {
      const doctors = await Doctor.find({ isActive: true }).lean();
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
        // Query booked slots for this doctor on today's date!
        const booked = await Booking.find({
          category: "clinic",
          doctorName: doctor.name,
          bookingDate: todayStr,
          status: "confirmed"
        }).lean();
        const bookedSlots = booked.map((b: any) => b.timeSlot);

        // FILTER OUT ALREADY BOOKED SLOTS - NEVER SHOW BOOKED SLOTS!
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
            `⏰ Consultation Hours: *${doctor.timings}*\n` +
            `💵 Fee: ₹${doctor.fee}\n\n` +
            `👇 *Available Consultation Slots Today (${todayStr}):*\nSelect your preferred time slot:`;

          buttonsToSend = availableSlots.slice(0, 3).map((s: string) => ({
            id: `slot_${s.replace(/[^a-zA-Z0-9]/g, "_")}`,
            title: s.slice(0, 20)
          }));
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
        (await Doctor.findOne({ name: selectedDoctor, isActive: true })) || (await Doctor.findOne({ isActive: true }));

      const booked = await Booking.find({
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

      // Check concurrency conflict - verify slot isn't already booked!
      const alreadyBooked = await Booking.findOne({
        category: "clinic",
        doctorName: selectedDoctor,
        bookingDate: todayStr,
        timeSlot: chosenSlot,
        status: "confirmed"
      });

      if (alreadyBooked || !chosenSlot) {
        replyText = `⚠️ Slot *${chosenSlot || "selected"}* was just booked by another patient! Please pick another available slot:`;
        buttonsToSend = [{ id: "btn_clinic_appt", title: "🔄 Choose Slot" }];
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
        category: "turf",
        bookingDate: todayStr,
        status: "confirmed"
      }).lean();
      const bookedSlots = booked.map((b: any) => b.turfSlot);

      let turfSlots = await TurfSlot.find({ isActive: true }).lean();
      // EXCLUDE ALREADY BOOKED SLOTS!
      const openSlots = turfSlots.filter((s: any) => !bookedSlots.includes(s.slotTime));

      if (openSlots.length === 0) {
        replyText = `⚽ Welcome to *${business.name}*!\n\nAll turf slots are fully booked for today (${todayStr})! Please check back tomorrow or contact our desk.`;
        buttonsToSend = [{ id: "btn_menu", title: "🏠 Main Menu" }];
        conv.sessionState = { step: "idle" };
      } else {
        replyText = `⚽ *Open Turf Slots Today (${todayStr}):*\nSelect an available match slot below:`;
        buttonsToSend = openSlots.slice(0, 3).map((s: any) => ({
          id: `turf_slot_${s._id}`,
          title: s.slotTime.slice(0, 20)
        }));
        conv.sessionState = { step: "selecting_turf_slot", selectedDate: todayStr };
      }
    }
    // 6. TURF: USER PICKS A TURF SLOT
    else if (buttonId.startsWith("turf_slot_") || currentStep === "selecting_turf_slot") {
      const booked = await Booking.find({
        category: "turf",
        bookingDate: todayStr,
        status: "confirmed"
      }).lean();
      const bookedSlots = booked.map((b: any) => b.turfSlot);
      let turfSlots = await TurfSlot.find({ isActive: true }).lean();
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
        // Concurrency conflict check: verify slot isn't already booked today
        const alreadyBooked = await Booking.findOne({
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

          // Calculate reminder time: 30 minutes before slot start time!
          const startTimeStr = chosenSlot.slotTime.split(" - ")[0].trim();
          let slotDateTime = new Date(`${todayStr} ${startTimeStr}`);
          if (isNaN(slotDateTime.getTime())) {
            slotDateTime = new Date(Date.now() + 2 * 60 * 60 * 1000);
          }
          const reminderTime = new Date(slotDateTime.getTime() - 30 * 60 * 1000);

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
            slotStartDateTime: slotDateTime,
            reminderTime: reminderTime,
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
      let turfSlots = await TurfSlot.find({ isActive: true }).lean();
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
      type: buttonsToSend ? "interactive_button" : "text",
      buttons: buttonsToSend || [],
      timestamp: new Date()
    });
    conv.lastMessage = replyText.slice(0, 80);
    conv.lastMessageTime = new Date();
    await conv.save();

    await Business.findByIdAndUpdate(business._id, { $inc: { messagesSentCount: 1 } });

    // Send via Meta Cloud API using the client's own connected WhatsApp credentials (not platform owner)
    if (token && phoneId) {
      try {
        let sentSuccessfully = false;

        if (buttonsToSend && buttonsToSend.length > 0) {
          const btnRes = await fetch(`https://graph.facebook.com/${API_VERSION}/${phoneId}/messages`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
            body: JSON.stringify({
              messaging_product: "whatsapp",
              recipient_type: "individual",
              to: from,
              type: "interactive",
              interactive: {
                type: "button",
                body: { text: replyText },
                action: {
                  buttons: buttonsToSend.slice(0, 3).map((b) => ({
                    type: "reply",
                    reply: { id: b.id, title: b.title.slice(0, 20) }
                  }))
                }
              }
            })
          });

          const btnJson = await btnRes.json();
          if (btnJson.messages && btnJson.messages.length > 0) {
            sentSuccessfully = true;
            console.log(`✅ [Meta API] Interactive reply sent to ${from}`);
          } else {
            console.warn(`⚠️ [Meta API] Interactive buttons failed (${JSON.stringify(btnJson?.error || btnJson)}), attempting text fallback...`);
          }
        }

        // Plain text send or fallback
        if (!sentSuccessfully) {
          let textBody = replyText;
          if (buttonsToSend && buttonsToSend.length > 0) {
            textBody +=
              "\n\n👉 *Reply with:*\n" +
              buttonsToSend
                .slice(0, 3)
                .map((b, i) => `• *${i + 1}* for *${b.title}*`)
                .join("\n");
          }

          const txtRes = await fetch(`https://graph.facebook.com/${API_VERSION}/${phoneId}/messages`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
            body: JSON.stringify({
              messaging_product: "whatsapp",
              to: from,
              type: "text",
              text: { body: textBody }
            })
          });
          const txtJson = await txtRes.json();
          if (txtJson.messages && txtJson.messages.length > 0) {
            console.log(`✅ [Meta API] Text reply sent successfully to ${from}`);
          } else {
            console.error(`❌ [Meta API Error] Text reply failed:`, txtJson.error || txtJson);
          }
        }
      } catch (sendErr: any) {
        console.error("Meta API send error:", sendErr.message);
      }
    } else {
      console.warn(`⚠️ [Meta Webhook] Cannot send reply: token or phoneId missing (token=${Boolean(token)}, phoneId=${phoneId})`);
    }

    return NextResponse.json({ success: true, reply: replyText });
  } catch (error: any) {
    console.error("Webhook processing error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
