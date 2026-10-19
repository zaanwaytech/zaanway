import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import mongoose from "mongoose";

const VERIFY_TOKEN = process.env.META_WEBHOOK_VERIFY_TOKEN || process.env.VERIFY_TOKEN || "fixvil123";
const API_VERSION = process.env.META_GRAPH_API_VERSION || "v23.0";

// Ensure schemas exist
const BusinessSchema = new mongoose.Schema({
  name: String,
  category: String,
  phone: String,
  phoneNumberId: String,
  accessToken: String,
  messagesSentCount: { type: Number, default: 0 },
  settings: Object
}, { timestamps: true });

const DoctorSchema = new mongoose.Schema({
  name: String,
  specialty: String,
  timings: String,
  timeSlots: [String],
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

const TurfSlotSchema = new mongoose.Schema({
  pitchName: String,
  slotTime: String,
  price: Number,
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

const BookingSchema = new mongoose.Schema({
  category: String,
  bookingRef: String,
  customerPhone: String,
  customerName: String,
  doctorName: String,
  pitchName: String,
  turfSlot: String,
  bookingDate: String,
  timeSlot: String,
  slotStartDateTime: Date,
  reminderTime: Date,
  reminderSent: { type: Boolean, default: false },
  status: { type: String, default: "confirmed" }
}, { timestamps: true });

const ConversationSchema = new mongoose.Schema({
  customerPhone: String,
  customerName: String,
  category: String,
  lastMessage: String,
  lastMessageTime: { type: Date, default: Date.now },
  unreadCount: { type: Number, default: 0 },
  status: { type: String, default: "auto-replied" },
  sessionState: Object,
  messages: Array
}, { timestamps: true });

const ContactSchema = new mongoose.Schema({
  phone: String,
  name: String,
  category: String,
  tags: [String],
  totalBookings: { type: Number, default: 0 },
  lastActive: { type: Date, default: Date.now }
}, { timestamps: true });

const Business = mongoose.models.Business || mongoose.model("Business", BusinessSchema);
const Doctor = mongoose.models.Doctor || mongoose.model("Doctor", DoctorSchema);
const TurfSlot = mongoose.models.TurfSlot || mongoose.model("TurfSlot", TurfSlotSchema);
const Booking = mongoose.models.Booking || mongoose.model("Booking", BookingSchema);
const Conversation = mongoose.models.Conversation || mongoose.model("Conversation", ConversationSchema);
const Contact = mongoose.models.Contact || mongoose.model("Contact", ContactSchema);

// Meta Webhook Verification (GET)
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  console.log(`📡 [Next.js Webhook GET] Token: "${token}" | Expected: "${VERIFY_TOKEN}"`);

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    console.log("✅ Next.js Webhook Verified with Meta!");
    return new NextResponse(challenge, {
      status: 200,
      headers: { "Content-Type": "text/plain" }
    });
  }

  return NextResponse.json({ error: "Verification failed" }, { status: 403 });
}

// Receive incoming WhatsApp messages (POST)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    console.log("Incoming Webhook POST:", JSON.stringify(body, null, 2));

    const entry = body?.entry?.[0];
    const changes = entry?.changes?.[0]?.value;
    const message = changes?.messages?.[0];
    const contactProfile = changes?.contacts?.[0];
    const metadata = changes?.metadata;
    const incomingPhoneId = metadata?.phone_number_id;
    const incomingWabaId = entry?.id;

    if (!message) {
      return NextResponse.json({ success: true });
    }

    // Connect to DB and process message
    await connectDB();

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
        status: "active"
      });
    }

    // Load or create conversation
    let conv = await Conversation.findOne({ customerPhone: from });
    if (!conv) {
      conv = new Conversation({
        customerPhone: from,
        customerName: contactProfile?.profile?.name || `Customer +${from.slice(-4)}`,
        category: business.category,
        messages: [],
        sessionState: { step: "idle" }
      });
    }

    conv.messages.push({
      sender: "user",
      text: incomingText,
      type: isInteractive ? "interactive_button" : "text",
      timestamp: new Date()
    });
    conv.lastMessage = incomingText;
    conv.lastMessageTime = new Date();

    // Update Contact
    await Contact.findOneAndUpdate(
      { phone: from },
      {
        $set: {
          name: conv.customerName,
          category: business.category,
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

    // 1. GREETING ("hi", "hello")
    const isGreeting = ["hi", "hello", "hey", "start", "menu"].includes(normalized);

    if (isGreeting || buttonId === "btn_menu") {
      conv.sessionState = { step: "idle" };

      if (business.category === "clinic") {
        replyText = `👋 Welcome to *${business.name}*!\n\nWe provide professional medical care. How can we assist you today?`;
        buttonsToSend = [
          { id: "btn_clinic_appt", title: "🩺 Dr Appointment" },
          { id: "btn_clinic_enquiry", title: "ℹ️ Enquiries" },
          { id: "btn_clinic_timing", title: "📍 Timings & Info" }
        ];
      } else {
        // Turf
        const booked = await Booking.find({ category: "turf", bookingDate: todayStr, status: "confirmed" }).lean();
        const bookedSlots = booked.map((b: any) => b.turfSlot);

        let turfSlots = await TurfSlot.find({ isActive: true }).lean();
        if (turfSlots.length === 0) {
          turfSlots = await TurfSlot.create([
            { pitchName: "Pitch 1 (7v7)", slotTime: "06:00 PM - 07:00 PM", price: 1200 },
            { pitchName: "Pitch 1 (7v7)", slotTime: "07:00 PM - 08:00 PM", price: 1400 },
            { pitchName: "Pitch 2 (5v5)", slotTime: "08:00 PM - 09:00 PM", price: 1000 }
          ]);
        }

        const openSlots = turfSlots.filter((s: any) => !bookedSlots.includes(s.slotTime));

        if (openSlots.length === 0) {
          replyText = `⚽ Welcome to *${business.name}*!\nAll turf slots are fully booked today!`;
          buttonsToSend = [{ id: "btn_turf_rates", title: "💵 Pricing" }];
        } else {
          replyText = `⚽ *Welcome to ${business.name}! Open Slots Today (${todayStr}):*\nSelect a slot to confirm your reservation:`;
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
      normalized.includes("doctor")
    ) {
      let doctors = await Doctor.find({ isActive: true }).lean();
      if (doctors.length === 0) {
        doctors = await Doctor.create([
          { name: "Dr. Sarah (Physician)", specialty: "General Medicine", timings: "09:00 AM - 01:00 PM", timeSlots: ["09:30 AM", "10:30 AM", "11:30 AM", "12:30 PM"] },
          { name: "Dr. Ahmed (Pediatric)", specialty: "Child Specialist", timings: "02:00 PM - 06:00 PM", timeSlots: ["02:30 PM", "03:30 PM", "04:30 PM", "05:30 PM"] },
          { name: "Dr. Priya (Cardio)", specialty: "Cardiologist", timings: "06:00 PM - 09:00 PM", timeSlots: ["06:30 PM", "07:30 PM", "08:30 PM"] }
        ]);
      }

      replyText = `🩺 *Available Doctors & Working Hours Today:*\n\n` +
        doctors.map((d: any, i: number) => `*${i + 1}. ${d.name}*\n• Hours: ${d.timings}`).join("\n\n") +
        `\n\n👇 Select a doctor to see open consultation time slots:`;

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
        doctor = await Doctor.findOne({ name: { $regex: new RegExp(incomingText.replace(/[^a-zA-Z]/g, ""), "i") } });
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

        // FILTER OUT ALREADY BOOKED SLOTS!
        const availableSlots = (doctor.timeSlots || []).filter((s: string) => !bookedSlots.includes(s));

        if (availableSlots.length === 0) {
          replyText = `⚠️ All consultation slots for *${doctor.name}* are booked for today!`;
          buttonsToSend = [{ id: "btn_clinic_appt", title: "🔄 Other Doctors" }];
          conv.sessionState = { step: "idle" };
        } else {
          replyText = `✅ *${doctor.name}*\nWorking Hours: ${doctor.timings}\n\n👇 *Available Time Slots Today:*\nSelect a slot to book:`;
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
          { phone: from },
          { $inc: { totalBookings: 1 }, $addToSet: { tags: "Booked Patient" } }
        );

        replyText = `🎉 *Appointment Confirmed!*\n\n` +
          `📋 *Booking Ref:* #${bookingRef}\n` +
          `🩺 *Doctor:* ${selectedDoctor}\n` +
          `📅 *Date:* Today (${todayStr})\n` +
          `⏰ *Time Slot:* ${chosenSlot}\n\n` +
          `Please arrive 10 minutes prior to your time. Thank you!`;

        buttonsToSend = [{ id: "btn_menu", title: "🏠 Main Menu" }];
        conv.sessionState = { step: "idle" };
      }
    }
    // 5. TURF: USER PICKS A TURF SLOT
    else if (buttonId.startsWith("turf_slot_") || currentStep === "selecting_turf_slot") {
      let chosenSlot = null;
      if (buttonId.startsWith("turf_slot_")) {
        chosenSlot = await TurfSlot.findById(buttonId.replace("turf_slot_", ""));
      }
      if (!chosenSlot) {
        chosenSlot = await TurfSlot.findOne({ slotTime: { $regex: new RegExp(incomingText.replace(/[^a-zA-Z0-9]/g, ".*"), "i") } });
      }

      if (chosenSlot) {
        const alreadyBooked = await Booking.findOne({
          category: "turf",
          turfSlot: chosenSlot.slotTime,
          bookingDate: todayStr,
          status: "confirmed"
        });

        if (alreadyBooked) {
          replyText = `⚠️ *${chosenSlot.slotTime}* was just booked! Please select another open slot:`;
          buttonsToSend = [{ id: "btn_menu", title: "🔄 View Open Slots" }];
        } else {
          const bookingRef = `TRF-${Math.floor(1000 + Math.random() * 9000)}`;

          await Booking.create({
            category: "turf",
            bookingRef,
            customerPhone: from,
            customerName: conv.customerName,
            pitchName: chosenSlot.pitchName,
            turfSlot: chosenSlot.slotTime,
            bookingDate: todayStr,
            timeSlot: chosenSlot.slotTime,
            reminderSent: false,
            status: "confirmed"
          });

          await Contact.findOneAndUpdate(
            { phone: from },
            { $inc: { totalBookings: 1 }, $addToSet: { tags: "Turf Player" } }
          );

          replyText = `🎉 *Thanks for booking!*\n\n` +
            `🏟️ *Pitch:* ${chosenSlot.pitchName}\n` +
            `⏰ *Slot:* ${chosenSlot.slotTime}\n` +
            `📅 *Date:* Today (${todayStr})\n` +
            `🔖 *Booking Ref:* #${bookingRef}\n\n` +
            `🔔 *We will remind you 30 minutes before your time.* See you on the pitch! ⚽`;

          buttonsToSend = [{ id: "btn_menu", title: "🏠 Main Menu" }];
          conv.sessionState = { step: "idle" };
        }
      }
    } else {
      replyText = `Thanks for messaging *${business.name}*! Type *"hi"* to book an appointment or view available slots.`;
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
        if (buttonsToSend && buttonsToSend.length > 0) {
          await fetch(`https://graph.facebook.com/${API_VERSION}/${phoneId}/messages`, {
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
                  buttons: buttonsToSend.slice(0, 3).map((b, i) => ({
                    type: "reply",
                    reply: { id: b.id, title: b.title.slice(0, 20) }
                  }))
                }
              }
            })
          });
        } else {
          await fetch(`https://graph.facebook.com/${API_VERSION}/${phoneId}/messages`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
            body: JSON.stringify({
              messaging_product: "whatsapp",
              to: from,
              type: "text",
              text: { body: replyText }
            })
          });
        }
      } catch (sendErr) {
        console.error("Meta send error:", sendErr);
      }
    }

    return NextResponse.json({ success: true, reply: replyText });
  } catch (error: any) {
    console.error("Webhook processing error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}