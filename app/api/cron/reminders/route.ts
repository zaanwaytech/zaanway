import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Booking } from "@/models/Booking";
import { Business } from "@/models/Business";
import { Conversation } from "@/models/Conversation";
import { sendWhatsAppText } from "@/lib/whatsapp";

export async function GET(req: NextRequest) {
  try {
    const cronSecret = process.env.CRON_SECRET?.trim() || "";
    if (process.env.NODE_ENV === "production" && !cronSecret) {
      console.error("[Cron Reminders] CRON_SECRET is not configured in production.");
      return NextResponse.json({ success: false, error: "Server configuration error" }, { status: 500 });
    }
    if (cronSecret && req.headers.get("authorization") !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }
    await connectDB();

    const now = new Date();
    // Look for turf bookings due for reminder (reminderTime <= now + 5 mins, and not yet sent)
    const dueTime = new Date(now.getTime() + 5 * 60 * 1000);

    const pendingReminders = await Booking.find({
      category: "turf",
      status: "confirmed",
      reminderSent: false,
      reminderTime: { $lte: dueTime }
    }).limit(25);

    if (pendingReminders.length === 0) {
      return NextResponse.json({ success: true, message: "No pending reminders found", count: 0 });
    }

    let sentCount = 0;

    for (const booking of pendingReminders) {
      const business = booking.businessId
        ? await Business.findById(booking.businessId).lean() as any
        : null;
      if (!business) continue;

      const reminderText =
        `⏰ *Friendly Reminder: Your Turf Match is in 30 Minutes!*\n\n` +
        `🏟️ *Pitch:* ${booking.pitchName || "Main Pitch"}\n` +
        `⏰ *Slot Time:* ${booking.turfSlot || booking.timeSlot}\n` +
        `🔖 *Booking Ref:* #${booking.bookingRef}\n` +
        `📍 *Venue:* ${business?.settings?.address || "Fixvil Sports Arena"}\n\n` +
        `Please arrive 10-15 minutes before your slot to warm up. Have a great game! ⚽🔥`;

      const conv = await Conversation.findOne({
        businessId: booking.businessId,
        customerPhone: booking.customerPhone
      });

      await sendWhatsAppText(booking.customerPhone, reminderText, {
        businessId: booking.businessId?.toString() || business?._id?.toString(),
        conversationId: conv?._id?.toString()
      });

      booking.reminderSent = true;
      await booking.save();
      sentCount++;

      // Log reminder in Conversation thread
      if (conv) {
        conv.messages.push({
          sender: "bot",
          text: reminderText,
          type: "text",
          timestamp: new Date()
        });
        conv.lastMessage = `[30-Min Reminder Sent] Slot: ${booking.turfSlot || booking.timeSlot}`;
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
