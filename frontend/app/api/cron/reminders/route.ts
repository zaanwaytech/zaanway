import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import mongoose from "mongoose";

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
  reminderError: String,
  status: { type: String, default: "confirmed" }
}, { timestamps: true });

const BusinessSchema = new mongoose.Schema({
  name: String,
  category: String,
  phone: String,
  phoneNumberId: String,
  accessToken: String,
  settings: Object
}, { timestamps: true });

const ConversationSchema = new mongoose.Schema({
  customerPhone: String,
  messages: Array,
  lastMessage: String,
  lastMessageTime: Date
}, { timestamps: true });

const Booking = mongoose.models.Booking || mongoose.model("Booking", BookingSchema);
const Business = mongoose.models.Business || mongoose.model("Business", BusinessSchema);
const Conversation = mongoose.models.Conversation || mongoose.model("Conversation", ConversationSchema);

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const now = new Date();
    // Look for bookings due for reminder (within next 5 minutes or already due)
    const dueTime = new Date(now.getTime() + 5 * 60 * 1000);

    const pendingReminders = await Booking.find({
      category: "turf",
      status: "confirmed",
      reminderSent: false,
      reminderTime: { $lte: dueTime }
    }).limit(20);

    if (pendingReminders.length === 0) {
      return NextResponse.json({ success: true, message: "No pending reminders found", count: 0 });
    }

    const business = await Business.findOne({ status: "active" }) || await Business.findOne();
    const token = process.env.WHATSAPP_ACCESS_TOKEN || business?.accessToken;
    const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID || business?.phoneNumberId;
    const apiVersion = process.env.META_GRAPH_API_VERSION || "v23.0";

    let sentCount = 0;

    for (const booking of pendingReminders) {
      const reminderText = `⏰ *Friendly Reminder: Your Turf Match is in 30 Minutes!*\n\n` +
        `🏟️ *Pitch:* ${booking.pitchName || "Main Pitch"}\n` +
        `⏰ *Slot Time:* ${booking.turfSlot || booking.timeSlot}\n` +
        `🔖 *Booking Ref:* #${booking.bookingRef}\n` +
        `📍 *Venue:* ${business?.settings?.address || "Fixvil Sports Arena"}\n\n` +
        `Please arrive 10-15 minutes before your slot to warm up. Have a great game! ⚽🔥`;

      if (token && phoneId) {
        try {
          await fetch(`https://graph.facebook.com/${apiVersion}/${phoneId}/messages`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
            body: JSON.stringify({
              messaging_product: "whatsapp",
              recipient_type: "individual",
              to: booking.customerPhone,
              type: "text",
              text: { body: reminderText }
            })
          });
        } catch (apiErr: any) {
          console.error("Cron WhatsApp API Error:", apiErr.message);
        }
      }

      booking.reminderSent = true;
      await booking.save();
      sentCount++;

      // Log in conversation
      const conv = await Conversation.findOne({ customerPhone: booking.customerPhone });
      if (conv) {
        conv.messages.push({
          sender: "bot",
          text: reminderText,
          type: "text",
          timestamp: new Date()
        });
        conv.lastMessage = `[30-min Reminder Sent] Slot: ${booking.turfSlot}`;
        conv.lastMessageTime = new Date();
        await conv.save();
      }
    }

    return NextResponse.json({
      success: true,
      message: `Successfully processed ${sentCount} reminder(s)`,
      count: sentCount
    });
  } catch (error: any) {
    console.error("Cron reminders error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
