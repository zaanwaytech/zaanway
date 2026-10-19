const Booking = require('../models/Booking');
const Business = require('../models/Business');
const Conversation = require('../models/Conversation');
const whatsappService = require('./whatsappService');

let intervalId = null;

async function checkAndSendReminders() {
  try {
    const now = new Date();
    // Look for turf bookings where reminderTime <= now + 2 mins AND reminderSent is false
    const dueTime = new Date(now.getTime() + 2 * 60 * 1000);

    const pendingReminders = await Booking.find({
      category: 'turf',
      status: 'confirmed',
      reminderSent: false,
      reminderTime: { $lte: dueTime }
    }).limit(20);

    if (pendingReminders.length === 0) return;

    console.log(`⏰ [Reminder Scheduler] Found ${pendingReminders.length} turf booking(s) due for 30-minute reminder`);

    for (const booking of pendingReminders) {
      try {
        const business = await Business.findById(booking.businessId) || await Business.findOne();
        const credentials = {
          phoneNumberId: business?.phoneNumberId || process.env.WHATSAPP_PHONE_NUMBER_ID,
          accessToken: business?.accessToken || process.env.WHATSAPP_ACCESS_TOKEN
        };

        const reminderText = `⏰ *Friendly Reminder: Your Turf Match is in 30 Minutes!*\n\n` +
          `🏟️ *Pitch:* ${booking.pitchName || 'Main Pitch'}\n` +
          `⏰ *Slot Time:* ${booking.turfSlot || booking.timeSlot}\n` +
          `🔖 *Booking Ref:* #${booking.bookingRef}\n` +
          `📍 *Venue:* ${business?.settings?.address || 'Fixvil Sports Arena'}\n\n` +
          `Please arrive 10-15 minutes before your slot to warm up. Have a great game! ⚽🔥`;

        // Send via WhatsApp
        await whatsappService.sendTextMessage(booking.customerPhone, reminderText, credentials);

        // Mark as sent
        booking.reminderSent = true;
        await booking.save();

        // Also record in Conversation history
        const conv = await Conversation.findOne({ customerPhone: booking.customerPhone });
        if (conv) {
          conv.messages.push({
            sender: 'bot',
            text: reminderText,
            type: 'text',
            timestamp: new Date()
          });
          conv.lastMessage = `[30-min Reminder Sent] Slot: ${booking.turfSlot}`;
          conv.lastMessageTime = new Date();
          await conv.save();
        }

        console.log(`✅ [Reminder Sent] to ${booking.customerPhone} for slot ${booking.turfSlot}`);
      } catch (itemErr) {
        console.error(`Failed to send reminder for booking ${booking._id}:`, itemErr.message);
        booking.reminderError = itemErr.message;
        await booking.save();
      }
    }
  } catch (err) {
    console.error('Error running reminder scheduler:', err);
  }
}

function startReminderScheduler() {
  if (intervalId) clearInterval(intervalId);
  // Check every 60 seconds
  intervalId = setInterval(checkAndSendReminders, 60000);
  console.log('⏰ [Reminder Scheduler] Started. Checking for 30-min booking reminders every 60s.');
  // Run once immediately on startup
  checkAndSendReminders();
}

function stopReminderScheduler() {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
}

module.exports = {
  startReminderScheduler,
  stopReminderScheduler,
  checkAndSendReminders
};
