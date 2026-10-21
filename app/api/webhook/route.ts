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
    const from = String(message.from || "919876543210");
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
      business = await Business.findOne({ phoneNumberId: incomingPhoneId });
    }
    if (!business && incomingWabaId) {
      business = await Business.findOne({ wabaId: incomingWabaId });
    }
    if (!business) {
      business = await Business.findOne({ status: "active" });
    }
    if (!business) {
      business = await Business.create({
        name: "Sol Clinic & Turf Arena",
        category: "clinic",
        phoneNumberId: incomingPhoneId || "",
        wabaId: incomingWabaId || "",
        status: "active",
        plan: "Starter (₹899)",
        maxContacts: 2000,
        maxFreeMessages: 2500,
        automationActive: true
      });
    }

    await ensureCatalog(business._id);

    const token = business?.accessToken || process.env.WHATSAPP_ACCESS_TOKEN;
    const phoneId = business?.phoneNumberId || incomingPhoneId || process.env.WHATSAPP_PHONE_NUMBER_ID;

    // Immediately Mark Message as Read (Turns gray double ticks to BLUE TICKS / SEEN on customer's phone!)
    if (token && phoneId && message?.id) {
      try {
        fetch(`https://graph.facebook.com/${API_VERSION}/${phoneId}/messages`, {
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
        }).catch((e) => console.warn("Mark read error:", e.message));
      } catch (markErr) {}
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
          { id: "btn_clinic_appt", title: "🩺 Dr Appointment" },
          { id: "btn_menu", title: "🏠 Main Menu" }
        ];
      } else {
        buttonsToSend = [
          { id: "btn_turf_rates", title: "⚽ Turf Slots" },
          { id: "btn_menu", title: "🏠 Main Menu" }
        ];
      }
    } else if (isGreeting || buttonId === "btn_menu") {
      conv.sessionState = { step: "idle" };

      // Use user's customized welcome message from the Automation section if configured
      const customGreeting = business.automations?.welcomeMessage;

      if (customGreeting && customGreeting.trim()) {
        replyText = customGreeting;
        if (business.category === "clinic") {
          buttonsToSend = [
            { id: "btn_clinic_appt", title: "🩺 Dr Appointment" },
            { id: "btn_clinic_timing", title: "📍 Timings & Info" }
          ];
        } else {
          buttonsToSend = [
            { id: "btn_turf_rates", title: "⚽ Turf Slots" },
            { id: "btn_clinic_timing", title: "📍 Timings & Info" }
          ];
        }
      } else if (business.category === "clinic") {
        replyText = `👋 Welcome to *${business.name}*!\n\nWe provide expert medical care and seamless doctor appointments. How can we assist you today?`;
        buttonsToSend = [
          { id: "btn_clinic_appt", title: "🩺 Dr Appointment" },
          { id: "btn_clinic_enquiry", title: "ℹ️ Enquiries" },
          { id: "btn_clinic_timing", title: "📍 Timings & Info" }
        ];
      } else {
        // Turf business greeting
        const booked = await Booking.find({
          category: "turf",
          bookingDate: todayStr,
          status: "confirmed"
        }).lean();
        const bookedSlots = booked.map((b: any) => b.turfSlot);

        let turfSlots = await TurfSlot.find({ isActive: true }).lean();
        const openSlots = turfSlots.filter((s: any) => !bookedSlots.includes(s.slotTime));

        if (openSlots.length === 0) {
          replyText = `⚽ Welcome to *${business.name}*!\n\nAll turf slots are fully booked for today!`;
          buttonsToSend = [{ id: "btn_turf_rates", title: "💵 Pricing" }];
        } else {
          replyText = `⚽ *Welcome to ${business.name}! Open Turf Slots Today (${todayStr}):*\nSelect a slot below to confirm your booking:`;
          buttonsToSend = openSlots.slice(0, 3).map((s: any) => ({
            id: `turf_slot_${s._id}`,
            title: s.slotTime.split(" - ")[0]
          }));
          conv.sessionState = { step: "selecting_turf_slot" };
        }
      }
    }
    // 2. CLINIC: USER CLICKS "Dr Appointment"
    else if (
      buttonId === "btn_clinic_appt" ||
      normalized.includes("appointment") ||
      normalized.includes("doctor") ||
      normalized.includes("dr appoinment")
    ) {
      const doctors = await Doctor.find({ isActive: true }).lean();

      replyText =
        `🩺 *Available Doctors & Working Hours Today:*\n\n` +
        doctors.map((d: any, i: number) => `*${i + 1}. ${d.name}*\n• Specialty: ${d.specialty}\n• Hours: ${d.timings}\n• Fee: ₹${d.fee}`).join("\n\n") +
        `\n\n👇 Please select a doctor to see open consultation time slots:`;

      buttonsToSend = doctors.slice(0, 3).map((d: any) => ({
        id: `doc_${d._id}`,
        title: d.name.slice(0, 20)
      }));

      conv.sessionState = { step: "selecting_doctor", selectedDate: todayStr };
    }
    // 3. CLINIC: USER SELECTS DOCTOR
    else if (buttonId.startsWith("doc_") || currentStep === "selecting_doctor") {
      let doctor = null;
      if (buttonId.startsWith("doc_")) {
        doctor = await Doctor.findById(buttonId.replace("doc_", ""));
      } else {
        doctor = await Doctor.findOne({
          name: { $regex: new RegExp(incomingText.replace(/[^a-zA-Z]/g, ""), "i") }
        });
      }
      if (!doctor) doctor = await Doctor.findOne({ isActive: true });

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
          replyText = `⚠️ All consultation slots for *${doctor.name}* are booked for today!`;
          buttonsToSend = [{ id: "btn_clinic_appt", title: "🔄 Other Doctors" }];
          conv.sessionState = { step: "idle" };
        } else {
          replyText = `✅ *${doctor.name}*\nWorking Hours: ${doctor.timings}\n\n👇 *Available Time Slots Today:*\nSelect your preferred time slot:`;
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
      const chosenSlot = buttonTitle || incomingText;

      // Check if slot was booked by someone else
      const alreadyBooked = await Booking.findOne({
        category: "clinic",
        doctorName: selectedDoctor,
        bookingDate: todayStr,
        timeSlot: chosenSlot,
        status: "confirmed"
      });

      if (alreadyBooked) {
        replyText = `⚠️ Slot *${chosenSlot}* was just booked by another patient! Please pick another slot:`;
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
          `🎉 *Appointment Confirmed!*\n\n` +
          `📋 *Booking Ref:* #${bookingRef}\n` +
          `🩺 *Doctor:* ${selectedDoctor}\n` +
          `📅 *Date:* Today (${todayStr})\n` +
          `⏰ *Time Slot:* ${chosenSlot}\n\n` +
          `Please arrive 10 minutes prior to your time. Thank you for choosing ${business.name}!`;

        buttonsToSend = [{ id: "btn_menu", title: "🏠 Main Menu" }];
        conv.sessionState = { step: "idle" };
      }
    }
    // 5. TURF: USER PICKS A TURF SLOT
    else if (buttonId.startsWith("turf_slot_") || currentStep === "selecting_turf_slot") {
      let chosenSlot: any = null;
      if (buttonId.startsWith("turf_slot_")) {
        chosenSlot = await TurfSlot.findById(buttonId.replace("turf_slot_", ""));
      }
      if (!chosenSlot) {
        chosenSlot = await TurfSlot.findOne({
          slotTime: { $regex: new RegExp(incomingText.replace(/[^a-zA-Z0-9]/g, ".*"), "i") }
        });
      }

      if (chosenSlot) {
        // Concurrency conflict check
        const alreadyBooked = await Booking.findOne({
          category: "turf",
          turfSlot: chosenSlot.slotTime,
          bookingDate: todayStr,
          status: "confirmed"
        });

        if (alreadyBooked) {
          replyText = `⚠️ *${chosenSlot.slotTime}* was just booked by another player! Please select another open slot:`;
          buttonsToSend = [{ id: "btn_menu", title: "🔄 View Open Slots" }];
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
            `🔖 *Booking Ref:* #${bookingRef}\n\n` +
            `🔔 *We will remind you 30 minutes before your time.* See you on the pitch! ⚽`;

          buttonsToSend = [{ id: "btn_menu", title: "🏠 Main Menu" }];
          conv.sessionState = { step: "idle" };
        }
      }
    }
    // 6. CLINIC ENQUIRIES / TIMINGS
    else if (buttonId === "btn_clinic_timing" || normalized.includes("timing") || normalized.includes("hour")) {
      replyText =
        `⏰ *${business.name} Timings & Address:*\n\n` +
        `• Monday - Saturday: 08:30 AM - 09:30 PM\n` +
        `• Sunday: 09:00 AM - 01:00 PM\n` +
        `📍 Address: ${business.settings?.address || "City Centre Clinic Arena"}\n` +
        `📞 Contact: ${business.phone || "+91 9876543210"}`;
      buttonsToSend = [
        { id: "btn_clinic_appt", title: "🩺 Dr Appointment" },
        { id: "btn_menu", title: "🏠 Main Menu" }
      ];
    } else if (buttonId === "btn_clinic_enquiry" || normalized.includes("enquir")) {
      replyText = `🏥 *${business.name} Medical Inquiries:*\n\nOur medical desk is available for lab reports, doctor consultations, and health inquiries. Click below or send your query:`;
      buttonsToSend = [
        { id: "btn_clinic_appt", title: "🩺 Dr Appointment" },
        { id: "btn_clinic_timing", title: "📍 Timings & Info" }
      ];
    } else {
      replyText = business.automations?.fallbackMessage || `Thanks for messaging *${business.name}*! Type *"hi"* to book an appointment or view available slots.`;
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
    const token = business?.accessToken || process.env.WHATSAPP_ACCESS_TOKEN;
    const phoneId = business?.phoneNumberId || incomingPhoneId || process.env.WHATSAPP_PHONE_NUMBER_ID;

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
          const txtRes = await fetch(`https://graph.facebook.com/${API_VERSION}/${phoneId}/messages`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
            body: JSON.stringify({
              messaging_product: "whatsapp",
              to: from,
              type: "text",
              text: { body: replyText }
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
