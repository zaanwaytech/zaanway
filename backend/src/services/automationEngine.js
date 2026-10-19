const Business = require('../models/Business');
const Doctor = require('../models/Doctor');
const TurfSlot = require('../models/TurfSlot');
const Booking = require('../models/Booking');
const Contact = require('../models/Contact');
const Conversation = require('../models/Conversation');
const AutomationRule = require('../models/AutomationRule');
const whatsappService = require('./whatsappService');

// In-memory quick cache for active businesses to eliminate DB read latency
let cachedBusiness = null;
let lastCacheTime = 0;

async function getActiveBusiness() {
  const now = Date.now();
  if (cachedBusiness && now - lastCacheTime < 30000) {
    return cachedBusiness;
  }
  let business = await Business.findOne({ status: 'active' });
  if (!business) {
    business = await Business.findOne();
  }
  if (!business) {
    // Seed default business if none exists
    business = await Business.create({
      name: 'Sol Clinic & Turf Arena',
      category: 'clinic',
      status: 'active',
      plan: 'Starter (₹899)',
      maxContacts: 2000,
      maxFreeMessages: 2500,
      automationActive: true
    });
  }
  cachedBusiness = business;
  lastCacheTime = now;
  return business;
}

// Ensure default Clinic doctors and Turf slots exist in DB
async function ensureDefaultCatalog(businessId) {
  const docCount = await Doctor.countDocuments({ businessId });
  if (docCount === 0) {
    await Doctor.create([
      {
        businessId,
        name: 'Dr. Sarah (Physician)',
        specialty: 'General Medicine',
        timings: '09:00 AM - 01:00 PM',
        timeSlots: ['09:30 AM', '10:30 AM', '11:30 AM', '12:30 PM'],
        fee: 500,
        isActive: true
      },
      {
        businessId,
        name: 'Dr. Ahmed (Pediatrician)',
        specialty: 'Child Specialist',
        timings: '02:00 PM - 06:00 PM',
        timeSlots: ['02:30 PM', '03:30 PM', '04:30 PM', '05:30 PM'],
        fee: 600,
        isActive: true
      },
      {
        businessId,
        name: 'Dr. Priya (Cardiologist)',
        specialty: 'Heart & General',
        timings: '06:00 PM - 09:00 PM',
        timeSlots: ['06:30 PM', '07:30 PM', '08:30 PM'],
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
        pitchName: 'Pitch 1 (7v7)',
        slotTime: '06:00 PM - 07:00 PM',
        label: 'Evening Match',
        price: 1200,
        isActive: true
      },
      {
        businessId,
        pitchName: 'Pitch 1 (7v7)',
        slotTime: '07:00 PM - 08:00 PM',
        label: 'Night Floodlight',
        price: 1400,
        isActive: true
      },
      {
        businessId,
        pitchName: 'Pitch 2 (5v5)',
        slotTime: '08:00 PM - 09:00 PM',
        label: 'Prime Slot',
        price: 1000,
        isActive: true
      },
      {
        businessId,
        pitchName: 'Pitch 2 (5v5)',
        slotTime: '09:00 PM - 10:00 PM',
        label: 'Late Night',
        price: 1000,
        isActive: true
      }
    ]);
  }
}

/**
 * Main incoming message dispatcher.
 * Process incoming WhatsApp messages ultra-fast with zero delay.
 */
async function processIncomingMessage(rawMessage, businessContext = null) {
  const startTime = Date.now();

  const from = rawMessage.from;
  const messageType = rawMessage.type;
  const isInteractive = messageType === 'interactive';
  const buttonReply = rawMessage.interactive?.button_reply;
  const listReply = rawMessage.interactive?.list_reply;
  const textBody = rawMessage.text?.body?.trim() || '';

  const buttonId = buttonReply?.id || listReply?.id || '';
  const buttonTitle = buttonReply?.title || listReply?.title || '';
  const incomingText = (buttonTitle || textBody).trim();
  const normalized = incomingText.toLowerCase();

  console.log(`⚡ [Fast Automation] From: ${from} | Input: "${incomingText}" | BtnID: "${buttonId}"`);

  // 1. Get or find business using client's own connected WhatsApp IDs
  let business = businessContext;
  if (!business && rawMessage.metadata?.phoneNumberId) {
    business = await Business.findOne({ phoneNumberId: rawMessage.metadata.phoneNumberId });
  }
  if (!business && rawMessage.metadata?.wabaId) {
    business = await Business.findOne({ wabaId: rawMessage.metadata.wabaId });
  }
  if (!business) {
    business = await getActiveBusiness();
  }
  await ensureDefaultCatalog(business._id);

  // Client's own WhatsApp credentials (never platform owner's number)
  const credentials = {
    phoneNumberId: business.phoneNumberId || rawMessage.metadata?.phoneNumberId || process.env.WHATSAPP_PHONE_NUMBER_ID,
    accessToken: business.accessToken || process.env.WHATSAPP_ACCESS_TOKEN
  };

  // 2. Fetch or initialize conversation & session
  let conversation = await Conversation.findOne({ customerPhone: from, businessId: business._id });
  if (!conversation) {
    conversation = new Conversation({
      businessId: business._id,
      customerPhone: from,
      customerName: rawMessage.profile?.name || `Customer +${from.slice(-4)}`,
      category: business.category,
      messages: [],
      sessionState: { step: 'idle' }
    });
  }

  // Record incoming user message
  conversation.messages.push({
    sender: 'user',
    text: incomingText,
    type: isInteractive ? 'interactive_button' : 'text',
    timestamp: new Date()
  });
  conversation.lastMessage = incomingText;
  conversation.lastMessageTime = new Date();
  conversation.status = 'auto-replied';

  // 3. Update Contact record
  await Contact.findOneAndUpdate(
    { phone: from, businessId: business._id },
    {
      $set: {
        name: conversation.customerName,
        category: business.category,
        lastMessageText: incomingText,
        lastActive: new Date()
      },
      $setOnInsert: {
        tags: [business.category === 'turf' ? 'Turf Player' : 'Clinic Patient'],
        totalBookings: 0
      }
    },
    { upsert: true }
  );

  const todayStr = new Date().toISOString().split('T')[0];
  let botReplyText = '';
  let interactiveButtonsToSend = null;
  let interactiveListToSend = null;

  const currentStep = conversation.sessionState?.step || 'idle';

  // -------------------------------------------------------------
  // BRANCH 1: GREETING OR RESET ("hi", "hello", "menu", "start", or idle)
  // -------------------------------------------------------------
  const isGreeting = ['hi', 'hello', 'hey', 'start', 'menu', 'help', 'namaste', 'hola'].includes(normalized);

  if (isGreeting || buttonId === 'btn_menu' || buttonId === 'btn_reset') {
    conversation.sessionState = { step: 'idle' };

    if (business.category === 'clinic') {
      // Clinic Greeting
      botReplyText = `👋 Welcome to *${business.name}*!\n\nWe provide expert medical care and seamless doctor appointments. How can we assist you today?`;
      interactiveButtonsToSend = [
        { id: 'btn_clinic_appt', title: '🩺 Dr Appointment' },
        { id: 'btn_clinic_enquiry', title: 'ℹ️ Enquiries' },
        { id: 'btn_clinic_timing', title: '📍 Timings & Info' }
      ];
    } else if (business.category === 'turf') {
      // Turf Greeting
      botReplyText = `⚽ Welcome to *${business.name}*!\n\nReady for game time? View today's open slots and book your pitch instantly:`;
      
      // Fetch available turf slots for today (exclude booked)
      const bookedTurf = await Booking.find({
        category: 'turf',
        bookingDate: todayStr,
        status: 'confirmed'
      }).lean();
      const bookedSlotNames = bookedTurf.map(b => b.turfSlot);

      const allTurfSlots = await TurfSlot.find({ businessId: business._id, isActive: true }).lean();
      const availableTurf = allTurfSlots.filter(s => !bookedSlotNames.includes(s.slotTime));

      if (availableTurf.length === 0) {
        botReplyText = `⚽ Welcome to *${business.name}*!\n\nAll turf slots are completely booked for today! Would you like to check tomorrow's schedule?`;
        interactiveButtonsToSend = [
          { id: 'btn_turf_tomorrow', title: '📅 Check Tomorrow' },
          { id: 'btn_turf_rates', title: '💵 View Pricing' },
          { id: 'btn_turf_location', title: '📍 Location' }
        ];
      } else {
        botReplyText = `⚽ *Available Turf Slots for Today (${todayStr}):*\nSelect a slot below to confirm your booking:`;
        interactiveButtonsToSend = availableTurf.slice(0, 3).map((s, idx) => ({
          id: `turf_slot_${s._id}`,
          title: s.slotTime.split(' - ')[0] // e.g. "06:00 PM"
        }));
        conversation.sessionState = { step: 'selecting_turf_slot' };
      }
    } else {
      // Both / General
      botReplyText = `Welcome to *${business.name}*! Please select a service:`;
      interactiveButtonsToSend = [
        { id: 'btn_clinic_appt', title: '🩺 Dr Appointment' },
        { id: 'btn_turf_book', title: '⚽ Turf Booking' },
        { id: 'btn_support', title: '💬 Support' }
      ];
    }
  }

  // -------------------------------------------------------------
  // BRANCH 2: CLINIC FLOW
  // -------------------------------------------------------------
  else if (
    buttonId === 'btn_clinic_appt' || 
    normalized.includes('dr appoinment') || 
    normalized.includes('doctor appointment') || 
    normalized.includes('appointment')
  ) {
    // Show available doctors and their working hours
    const doctors = await Doctor.find({ businessId: business._id, isActive: true }).lean();

    if (doctors.length === 0) {
      botReplyText = "Currently no doctors are scheduled today. Please contact our front desk at +91 9876543210.";
    } else {
      botReplyText = `🩺 *Available Doctors & Working Hours Today:*\n\n` +
        doctors.map((d, i) => `*${i + 1}. ${d.name}*\n• Specialty: ${d.specialty}\n• Hours: ${d.timings}\n• Fee: ₹${d.fee}`).join('\n\n') +
        `\n\n👇 Please select a doctor to see open consultation time slots:`;

      interactiveButtonsToSend = doctors.slice(0, 3).map(d => ({
        id: `doc_${d._id}`,
        title: d.name.slice(0, 20)
      }));

      conversation.sessionState = {
        step: 'selecting_doctor',
        selectedDate: todayStr
      };
    }
  }

  // User clicked a Doctor (e.g. "doc_..." or typed doctor's name)
  else if (buttonId.startsWith('doc_') || currentStep === 'selecting_doctor') {
    let doctor = null;
    if (buttonId.startsWith('doc_')) {
      const docId = buttonId.replace('doc_', '');
      doctor = await Doctor.findById(docId);
    } else {
      doctor = await Doctor.findOne({
        businessId: business._id,
        name: { $regex: new RegExp(incomingText.replace(/[^a-zA-Z]/g, ''), 'i') }
      });
    }

    if (!doctor) {
      // Fallback: pick first doctor
      doctor = await Doctor.findOne({ businessId: business._id, isActive: true });
    }

    if (doctor) {
      // Find booked slots for this doctor on today's date!
      const booked = await Booking.find({
        category: 'clinic',
        doctorName: doctor.name,
        bookingDate: todayStr,
        status: 'confirmed'
      }).lean();

      const bookedSlots = booked.map(b => b.timeSlot);
      console.log(`🩺 Doctor ${doctor.name} booked slots for ${todayStr}:`, bookedSlots);

      // FILTER OUT BOOKED SLOTS - NEVER SHOW BOOKED SLOTS!
      const availableSlots = (doctor.timeSlots || []).filter(s => !bookedSlots.includes(s));

      if (availableSlots.length === 0) {
        botReplyText = `⚠️ All consultation slots for *${doctor.name}* are fully booked today!\n\nWould you like to check another doctor or contact our clinic?`;
        interactiveButtonsToSend = [
          { id: 'btn_clinic_appt', title: '🔄 Other Doctors' },
          { id: 'btn_clinic_enquiry', title: '📞 Call Reception' }
        ];
        conversation.sessionState = { step: 'idle' };
      } else {
        botReplyText = `✅ *${doctor.name}* (${doctor.specialty})\nWorking Hours: ${doctor.timings}\n\n👇 *Available Time Slots Today:*\nChoose your preferred consultation time:`;

        interactiveButtonsToSend = availableSlots.slice(0, 3).map(s => ({
          id: `slot_${s.replace(/[^a-zA-Z0-9]/g, '_')}`,
          title: s.slice(0, 20)
        }));

        conversation.sessionState = {
          step: 'selecting_clinic_slot',
          selectedDoctor: doctor.name,
          doctorId: doctor._id.toString(),
          selectedDate: todayStr
        };
      }
    } else {
      botReplyText = "Please select a valid doctor from the menu.";
      interactiveButtonsToSend = [{ id: 'btn_clinic_appt', title: '🩺 Select Doctor' }];
    }
  }

  // User selected a time slot for Clinic
  else if (
    buttonId.startsWith('slot_') || 
    currentStep === 'selecting_clinic_slot' || 
    /\b(\d{1,2}:\d{2}\s*(am|pm))\b/i.test(normalized)
  ) {
    const selectedDoctor = conversation.sessionState?.selectedDoctor || 'Dr. Sarah (Physician)';
    const chosenSlot = buttonTitle || incomingText;

    // Concurrency / conflict check: ensure slot has not just been booked
    const alreadyBooked = await Booking.findOne({
      category: 'clinic',
      doctorName: selectedDoctor,
      bookingDate: todayStr,
      timeSlot: chosenSlot,
      status: 'confirmed'
    });

    if (alreadyBooked) {
      botReplyText = `⚠️ Slot *${chosenSlot}* was just booked by another patient! Please select another available time:`;
      const doc = await Doctor.findOne({ name: selectedDoctor });
      const booked = await Booking.find({ doctorName: selectedDoctor, bookingDate: todayStr, status: 'confirmed' }).lean();
      const bookedSlots = booked.map(b => b.timeSlot);
      const remaining = (doc?.timeSlots || []).filter(s => !bookedSlots.includes(s));

      interactiveButtonsToSend = remaining.slice(0, 3).map(s => ({
        id: `slot_${s.replace(/[^a-zA-Z0-9]/g, '_')}`,
        title: s.slice(0, 20)
      }));
    } else {
      // BOOK THE SLOT NOW
      const bookingRef = `CLN-${Math.floor(1000 + Math.random() * 9000)}`;
      const booking = await Booking.create({
        businessId: business._id,
        category: 'clinic',
        bookingRef,
        customerPhone: from,
        customerName: conversation.customerName,
        doctorName: selectedDoctor,
        bookingDate: todayStr,
        timeSlot: chosenSlot,
        status: 'confirmed'
      });

      await Contact.findOneAndUpdate(
        { phone: from, businessId: business._id },
        { $inc: { totalBookings: 1 }, $addToSet: { tags: 'Booked Patient' } }
      );

      botReplyText = `🎉 *Appointment Confirmed!*\n\n` +
        `📋 *Booking Ref:* #${bookingRef}\n` +
        `🩺 *Doctor:* ${selectedDoctor}\n` +
        `📅 *Date:* Today (${todayStr})\n` +
        `⏰ *Time Slot:* ${chosenSlot}\n` +
        `📍 *Location:* ${business.settings?.address || 'Main Clinic Centre'}\n\n` +
        `Please arrive 10 minutes prior to your time. Thank you for choosing ${business.name}!`;

      interactiveButtonsToSend = [
        { id: 'btn_menu', title: '🏠 Main Menu' },
        { id: 'btn_clinic_enquiry', title: '📍 Directions' }
      ];

      conversation.sessionState = { step: 'idle' };
    }
  }

  // Clinic enquiries & timings
  else if (buttonId === 'btn_clinic_timing' || normalized.includes('timing') || normalized.includes('hour')) {
    botReplyText = `⏰ *${business.name} Operating Hours:*\n\n` +
      `• Monday - Saturday: 08:30 AM - 09:30 PM\n` +
      `• Sunday: 09:00 AM - 01:00 PM (Emergency only)\n` +
      `📍 *Address:* ${business.settings?.address || 'Main Health Avenue, City Centre'}\n📞 *Emergency Line:* +91 9876543210`;

    interactiveButtonsToSend = [
      { id: 'btn_clinic_appt', title: '🩺 Book Appointment' },
      { id: 'btn_menu', title: '🏠 Main Menu' }
    ];
  } else if (buttonId === 'btn_clinic_enquiry' || normalized.includes('enquir')) {
    botReplyText = `🏥 *Sol Clinic Inquiries*\n\nOur medical coordinators are available for lab tests, blood reports, and general consultations. Reply to this message with your inquiry, or click below:`;
    interactiveButtonsToSend = [
      { id: 'btn_clinic_appt', title: '🩺 Book Appointment' },
      { id: 'btn_clinic_timing', title: '⏰ Working Hours' }
    ];
  }

  // -------------------------------------------------------------
  // BRANCH 3: TURF FLOW
  // -------------------------------------------------------------
  else if (
    buttonId.startsWith('turf_slot_') || 
    buttonId === 'btn_turf_book' || 
    currentStep === 'selecting_turf_slot' ||
    normalized.includes('turf') ||
    normalized.includes('slot') ||
    normalized.includes('pitch')
  ) {
    let chosenTurfSlot = null;

    if (buttonId.startsWith('turf_slot_')) {
      const slotId = buttonId.replace('turf_slot_', '');
      const slotDoc = await TurfSlot.findById(slotId);
      if (slotDoc) {
        chosenTurfSlot = slotDoc;
      }
    }

    if (!chosenTurfSlot && currentStep === 'selecting_turf_slot') {
      chosenTurfSlot = await TurfSlot.findOne({
        businessId: business._id,
        slotTime: { $regex: new RegExp(incomingText.replace(/[^a-zA-Z0-9]/g, '.*'), 'i') }
      });
    }

    if (chosenTurfSlot) {
      // Check if slot was already booked!
      const alreadyBooked = await Booking.findOne({
        category: 'turf',
        turfSlot: chosenTurfSlot.slotTime,
        bookingDate: todayStr,
        status: 'confirmed'
      });

      if (alreadyBooked) {
        botReplyText = `⚠️ *${chosenTurfSlot.slotTime}* was just booked! Please select from our other open slots:`;
        const booked = await Booking.find({ category: 'turf', bookingDate: todayStr, status: 'confirmed' }).lean();
        const bookedNames = booked.map(b => b.turfSlot);
        const remaining = await TurfSlot.find({
          businessId: business._id,
          isActive: true,
          slotTime: { $nin: bookedNames }
        }).lean();

        interactiveButtonsToSend = remaining.slice(0, 3).map(s => ({
          id: `turf_slot_${s._id}`,
          title: s.slotTime.split(' - ')[0]
        }));
      } else {
        // BOOK TURF SLOT & SCHEDULE 30-MINUTE REMINDER!
        const bookingRef = `TRF-${Math.floor(1000 + Math.random() * 9000)}`;

        // Calculate reminder time (30 minutes before start time)
        // Parse time like "06:00 PM"
        const startTimeStr = chosenTurfSlot.slotTime.split(' - ')[0].trim();
        let slotDateTime = new Date(`${todayStr} ${startTimeStr}`);
        if (isNaN(slotDateTime.getTime())) {
          slotDateTime = new Date(Date.now() + 2 * 60 * 60 * 1000); // 2 hours from now as fallback
        }
        const reminderTime = new Date(slotDateTime.getTime() - 30 * 60 * 1000);

        const booking = await Booking.create({
          businessId: business._id,
          category: 'turf',
          bookingRef,
          customerPhone: from,
          customerName: conversation.customerName,
          pitchName: chosenTurfSlot.pitchName,
          turfSlot: chosenTurfSlot.slotTime,
          bookingDate: todayStr,
          timeSlot: chosenTurfSlot.slotTime,
          slotStartDateTime: slotDateTime,
          reminderTime: reminderTime,
          reminderSent: false,
          status: 'confirmed'
        });

        await Contact.findOneAndUpdate(
          { phone: from, businessId: business._id },
          { $inc: { totalBookings: 1 }, $addToSet: { tags: 'Turf Player' } }
        );

        botReplyText = `🎉 *Thanks for booking!*\n\n` +
          `🏟️ *Pitch:* ${chosenTurfSlot.pitchName}\n` +
          `⏰ *Time Slot:* ${chosenTurfSlot.slotTime}\n` +
          `📅 *Date:* Today (${todayStr})\n` +
          `💵 *Fee:* ₹${chosenTurfSlot.price}\n` +
          `🔖 *Booking Ref:* #${bookingRef}\n\n` +
          `🔔 *We will remind you 30 minutes before your time.* See you on the pitch! ⚽`;

        interactiveButtonsToSend = [
          { id: 'btn_menu', title: '🏠 Main Menu' },
          { id: 'btn_turf_location', title: '📍 Arena Location' }
        ];

        conversation.sessionState = { step: 'idle' };
      }
    } else {
      // Show open slots
      const booked = await Booking.find({ category: 'turf', bookingDate: todayStr, status: 'confirmed' }).lean();
      const bookedNames = booked.map(b => b.turfSlot);
      const openSlots = await TurfSlot.find({ businessId: business._id, isActive: true, slotTime: { $nin: bookedNames } }).lean();

      if (openSlots.length === 0) {
        botReplyText = `⚽ All turf slots are booked for today! Reply to request an off-peak opening.`;
      } else {
        botReplyText = `⚽ *Open Turf Slots Today (${todayStr}):*\nSelect your preferred match hour:`;
        interactiveButtonsToSend = openSlots.slice(0, 3).map(s => ({
          id: `turf_slot_${s._id}`,
          title: s.slotTime.split(' - ')[0]
        }));
        conversation.sessionState = { step: 'selecting_turf_slot' };
      }
    }
  }

  // Turf location / rates
  else if (buttonId === 'btn_turf_location' || normalized.includes('location')) {
    botReplyText = `📍 *Soccer Point Arena Location:*\nNational Sports Arena, Sector 5.\nGoogle Maps: https://maps.google.com\n\nFeatures: FIFA-grade turf, floodlights, changing rooms, free parking.`;
    interactiveButtonsToSend = [
      { id: 'btn_turf_book', title: '⚽ Book Turf Slot' },
      { id: 'btn_menu', title: '🏠 Main Menu' }
    ];
  } else if (buttonId === 'btn_turf_rates' || normalized.includes('rate') || normalized.includes('price')) {
    botReplyText = `💵 *Turf Slot Pricing:*\n• 7-A-Side Pitch: ₹1,200/hr (Morning/Evening) | ₹1,400/hr (Floodlight Night)\n• 5-A-Side Pitch: ₹1,000/hr all day`;
    interactiveButtonsToSend = [
      { id: 'btn_turf_book', title: '⚽ Book Slot Now' },
      { id: 'btn_menu', title: '🏠 Main Menu' }
    ];
  }

  // -------------------------------------------------------------
  // BRANCH 4: CUSTOM AUTOMATION RULES MATCHING
  // -------------------------------------------------------------
  else {
    const customRule = await AutomationRule.findOne({
      businessId: business._id,
      status: 'Active',
      $or: [
        { triggerType: 'keyword', matchingMode: 'exact', keyword: normalized },
        { triggerType: 'keyword', matchingMode: 'contains', keyword: { $in: [normalized] } }
      ]
    });

    if (customRule) {
      botReplyText = customRule.replyMessage;
      if (customRule.buttons?.length > 0) {
        interactiveButtonsToSend = customRule.buttons.slice(0, 3).map(b => ({
          id: b.id,
          title: b.title
        }));
      }
    } else {
      // Default fallback
      if (business.category === 'clinic') {
        botReplyText = `Thanks for reaching out to *${business.name}*! Type *"hi"* to book a doctor appointment or view clinic hours.`;
        interactiveButtonsToSend = [
          { id: 'btn_clinic_appt', title: '🩺 Dr Appointment' },
          { id: 'btn_clinic_timing', title: '📍 Timings & Info' }
        ];
      } else {
        botReplyText = `Thanks for messaging *${business.name}*! Type *"hi"* to see open turf slots and reserve your match.`;
        interactiveButtonsToSend = [
          { id: 'btn_turf_book', title: '⚽ Turf Slots' },
          { id: 'btn_turf_rates', title: '💵 View Pricing' }
        ];
      }
    }
  }

  // 4. Save Bot Message & Update Conversation
  conversation.messages.push({
    sender: 'bot',
    text: botReplyText,
    type: interactiveButtonsToSend ? 'interactive_button' : 'text',
    buttons: interactiveButtonsToSend || [],
    timestamp: new Date()
  });
  conversation.lastMessage = botReplyText.slice(0, 80);
  conversation.lastMessageTime = new Date();
  await conversation.save();

  // Increment messages count
  await Business.findByIdAndUpdate(business._id, { $inc: { messagesSentCount: 1 } });

  // 5. Fire WhatsApp API Call (Asynchronously or immediate)
  try {
    if (interactiveButtonsToSend && interactiveButtonsToSend.length > 0) {
      await whatsappService.sendInteractiveButtons(from, botReplyText, interactiveButtonsToSend, credentials);
    } else {
      await whatsappService.sendTextMessage(from, botReplyText, credentials);
    }
  } catch (err) {
    console.error(`WhatsApp send error to ${from}:`, err.message);
  }

  const duration = Date.now() - startTime;
  console.log(`✅ [Fast Automation Finished] in ${duration}ms for ${from}`);

  return { success: true, duration, reply: botReplyText };
}

module.exports = {
  processIncomingMessage,
  getActiveBusiness,
  ensureDefaultCatalog
};
