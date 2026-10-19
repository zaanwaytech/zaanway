const express = require('express');
const router = express.Router();
const Business = require('../models/Business');
const Contact = require('../models/Contact');
const Conversation = require('../models/Conversation');
const Booking = require('../models/Booking');
const Doctor = require('../models/Doctor');
const TurfSlot = require('../models/TurfSlot');
const AutomationRule = require('../models/AutomationRule');
const whatsappService = require('../services/whatsappService');
const { getActiveBusiness, ensureDefaultCatalog } = require('../services/automationEngine');

// -------------------------------------------------------------
// 1. DASHBOARD OVERVIEW & STATS
// -------------------------------------------------------------
router.get('/dashboard/stats', async (req, res) => {
  try {
    const business = await getActiveBusiness();
    await ensureDefaultCatalog(business._id);

    // Calculate real counts from DB
    const totalCustomers = await Contact.countDocuments({ businessId: business._id });
    const totalConversations = await Conversation.countDocuments({ businessId: business._id });
    
    // Messages today
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const conversationsToday = await Conversation.find({
      businessId: business._id,
      lastMessageTime: { $gte: startOfToday }
    }).lean();

    let messagesToday = 0;
    conversationsToday.forEach(c => {
      messagesToday += (c.messages || []).filter(m => new Date(m.timestamp) >= startOfToday).length;
    });

    const unreadMessages = await Conversation.countDocuments({
      businessId: business._id,
      unreadCount: { $gt: 0 }
    });

    const totalBookings = await Booking.countDocuments({ businessId: business._id });
    const bookingsToday = await Booking.countDocuments({
      businessId: business._id,
      createdAt: { $gte: startOfToday }
    });

    const automationsCount = await AutomationRule.countDocuments({ businessId: business._id, status: 'Active' });

    // Recent automated activities
    const recentBookings = await Booking.find({ businessId: business._id })
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    const recentAutomations = recentBookings.map(b => ({
      id: b._id,
      title: b.category === 'clinic' ? `Appointment with ${b.doctorName}` : `Turf Booked: ${b.turfSlot}`,
      detail: `Customer ${b.customerPhone} booked slot ${b.timeSlot} (${b.bookingDate})`,
      time: b.createdAt ? new Date(b.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recently',
      status: b.status,
      ref: b.bookingRef
    }));

    return res.json({
      success: true,
      data: {
        businessName: business.name,
        businessCategory: business.category,
        totalCustomers,
        totalConversations,
        messagesToday: Math.max(messagesToday, business.messagesSentCount || 0),
        unreadMessages,
        totalBookings,
        bookingsToday,
        automationExecutions: totalBookings + (business.messagesSentCount || 0),
        plan: {
          name: 'Starter Plan',
          price: 899,
          billing: 'Monthly',
          maxContacts: 2000,
          maxFreeMessages: 2500,
          contactsUsed: totalCustomers,
          messagesUsed: business.messagesSentCount || messagesToday,
          whatsappConnected: Boolean(business.phoneNumberId || business.phone)
        },
        recentAutomations
      }
    });
  } catch (err) {
    console.error('Stats error:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// -------------------------------------------------------------
// 2. INBOX & MESSAGES
// -------------------------------------------------------------
router.get('/inbox/conversations', async (req, res) => {
  try {
    const business = await getActiveBusiness();
    const conversations = await Conversation.find({ businessId: business._id })
      .sort({ lastMessageTime: -1 })
      .lean();

    const formatted = conversations.map(c => {
      const lastMsg = c.messages?.length > 0 ? c.messages[c.messages.length - 1] : null;
      return {
        id: c._id,
        phone: c.customerPhone,
        name: c.customerName || `Customer +${c.customerPhone.slice(-4)}`,
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(c.customerName || 'User')}&background=d1fae5&color=065f46`,
        lastMessage: lastMsg?.text || c.lastMessage || 'Conversation started',
        time: c.lastMessageTime ? new Date(c.lastMessageTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Today',
        unread: c.unreadCount || 0,
        status: c.status || 'auto-replied',
        category: c.category || business.category,
        messages: (c.messages || []).map((m, idx) => ({
          id: m._id || idx,
          sender: m.sender,
          text: m.text,
          time: new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: m.type
        }))
      };
    });

    return res.json({ success: true, data: formatted });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/inbox/send', async (req, res) => {
  try {
    const { conversationId, phone, text } = req.body;
    if (!text || (!conversationId && !phone)) {
      return res.status(400).json({ success: false, error: 'Text and recipient required' });
    }

    const business = await getActiveBusiness();
    let conv = null;
    if (conversationId) {
      conv = await Conversation.findById(conversationId);
    } else {
      conv = await Conversation.findOne({ customerPhone: phone, businessId: business._id });
    }

    const recipientPhone = phone || conv?.customerPhone;
    if (!recipientPhone) {
      return res.status(400).json({ success: false, error: 'Recipient phone missing' });
    }

    // Send WhatsApp API message
    const credentials = {
      phoneNumberId: business.phoneNumberId || process.env.WHATSAPP_PHONE_NUMBER_ID,
      accessToken: business.accessToken || process.env.WHATSAPP_ACCESS_TOKEN
    };

    await whatsappService.sendTextMessage(recipientPhone, text, credentials);

    // Save message to conversation
    if (conv) {
      conv.messages.push({
        sender: 'agent',
        text,
        type: 'text',
        timestamp: new Date()
      });
      conv.lastMessage = text;
      conv.lastMessageTime = new Date();
      conv.status = 'human-handled';
      await conv.save();
    }

    await Business.findByIdAndUpdate(business._id, { $inc: { messagesSentCount: 1 } });

    return res.json({ success: true, message: 'Message sent successfully' });
  } catch (err) {
    console.error('Send message error:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// -------------------------------------------------------------
// 3. CONTACTS
// -------------------------------------------------------------
router.get('/contacts', async (req, res) => {
  try {
    const business = await getActiveBusiness();
    const { search = '', tag = '' } = req.query;

    const query = { businessId: business._id };
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }
    if (tag) {
      query.tags = tag;
    }

    const contacts = await Contact.find(query).sort({ lastActive: -1 }).lean();

    const formatted = contacts.map(c => ({
      id: c._id,
      name: c.name || `User +${c.phone.slice(-4)}`,
      email: `${c.phone}@whatsapp.user`,
      phone: `+${c.phone}`,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(c.name || 'User')}&background=e0e7ff&color=4338ca`,
      tags: c.tags || ['WhatsApp Lead'],
      category: c.category,
      totalBookings: c.totalBookings || 0,
      status: 'Active',
      lastActive: c.lastActive ? new Date(c.lastActive).toLocaleDateString() : 'Recently'
    }));

    return res.json({ success: true, data: formatted, total: formatted.length });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/contacts', async (req, res) => {
  try {
    const { name, phone, tags = [] } = req.body;
    if (!phone) {
      return res.status(400).json({ success: false, error: 'Phone number is required' });
    }

    const business = await getActiveBusiness();
    const cleanPhone = String(phone).replace(/[^0-9]/g, '');

    const contact = await Contact.findOneAndUpdate(
      { phone: cleanPhone, businessId: business._id },
      {
        $set: {
          name: name || `Contact +${cleanPhone.slice(-4)}`,
          lastActive: new Date()
        },
        $addToSet: { tags: { $each: Array.isArray(tags) ? tags : [tags] } }
      },
      { upsert: true, new: true }
    );

    return res.json({ success: true, data: contact });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// -------------------------------------------------------------
// 4. ANALYTICS
// -------------------------------------------------------------
router.get('/analytics', async (req, res) => {
  try {
    const business = await getActiveBusiness();
    const totalLeads = await Contact.countDocuments({ businessId: business._id });
    const totalBookings = await Booking.countDocuments({ businessId: business._id, status: 'confirmed' });
    const totalConversations = await Conversation.countDocuments({ businessId: business._id });

    const conversionRate = totalLeads > 0 ? Math.round((totalBookings / totalLeads) * 100) : 0;
    const revenueGenerated = totalBookings * (business.category === 'turf' ? 1200 : 500);

    return res.json({
      success: true,
      data: {
        totalLeads,
        totalBookings,
        totalConversations,
        conversionRate: `${conversionRate}%`,
        revenueGenerated: `₹${revenueGenerated.toLocaleString()}`,
        funnel: [
          { label: 'Inquiries (Traffic)', value: totalConversations, percentage: 100 },
          { label: 'Captured Leads', value: totalLeads, percentage: totalConversations ? Math.min(100, Math.round((totalLeads / totalConversations) * 100)) : 80 },
          { label: 'Confirmed Bookings', value: totalBookings, percentage: totalLeads ? Math.min(100, Math.round((totalBookings / totalLeads) * 100)) : 25 }
        ],
        sourceBreakdown: [
          { name: 'WhatsApp Auto-Reply', percentage: 70 },
          { name: 'Direct Inquiry', percentage: 20 },
          { name: 'Website Chat', percentage: 10 }
        ]
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// -------------------------------------------------------------
// 5. LIVE BOOKINGS (Clinic Appointments & Turf Slots)
// -------------------------------------------------------------
router.get('/bookings', async (req, res) => {
  try {
    const business = await getActiveBusiness();
    const bookings = await Booking.find({ businessId: business._id })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    return res.json({ success: true, data: bookings });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// -------------------------------------------------------------
// 6. CLINIC DOCTORS & SLOTS MANAGEMENT
// -------------------------------------------------------------
router.get('/clinic/doctors', async (req, res) => {
  try {
    const business = await getActiveBusiness();
    await ensureDefaultCatalog(business._id);
    const doctors = await Doctor.find({ businessId: business._id }).lean();
    return res.json({ success: true, data: doctors });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/clinic/doctors', async (req, res) => {
  try {
    const business = await getActiveBusiness();
    const { name, specialty, timings, timeSlots, fee } = req.body;

    const doctor = await Doctor.create({
      businessId: business._id,
      name,
      specialty: specialty || 'General Physician',
      timings: timings || '09:00 AM - 01:00 PM',
      timeSlots: Array.isArray(timeSlots) && timeSlots.length > 0 ? timeSlots : ['09:30 AM', '10:30 AM', '11:30 AM', '12:30 PM'],
      fee: fee || 500,
      isActive: true
    });

    return res.json({ success: true, data: doctor });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.delete('/clinic/doctors/:id', async (req, res) => {
  try {
    await Doctor.findByIdAndDelete(req.params.id);
    return res.json({ success: true, message: 'Doctor deleted' });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// -------------------------------------------------------------
// 7. TURF SLOTS MANAGEMENT
// -------------------------------------------------------------
router.get('/turf/slots', async (req, res) => {
  try {
    const business = await getActiveBusiness();
    await ensureDefaultCatalog(business._id);
    const slots = await TurfSlot.find({ businessId: business._id }).lean();
    return res.json({ success: true, data: slots });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/turf/slots', async (req, res) => {
  try {
    const business = await getActiveBusiness();
    const { pitchName, slotTime, price } = req.body;

    const slot = await TurfSlot.create({
      businessId: business._id,
      pitchName: pitchName || 'Main Pitch (7v7)',
      slotTime,
      price: price || 1200,
      isActive: true
    });

    return res.json({ success: true, data: slot });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.delete('/turf/slots/:id', async (req, res) => {
  try {
    await TurfSlot.findByIdAndDelete(req.params.id);
    return res.json({ success: true, message: 'Turf slot deleted' });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// -------------------------------------------------------------
// 8. META ONBOARDING & WHATSAPP CONNECTION
// -------------------------------------------------------------
router.post('/meta/onboard', async (req, res) => {
  try {
    const { businessName, category, phoneNumber, phoneNumberId, wabaId, accessToken } = req.body;

    let business = await Business.findOne({ status: 'active' });
    if (!business) {
      business = new Business();
    }

    if (businessName) business.name = businessName;
    if (category) business.category = category;
    if (phoneNumber) business.phone = phoneNumber;
    if (phoneNumberId) business.phoneNumberId = phoneNumberId;
    if (wabaId) business.wabaId = wabaId;
    if (accessToken) business.accessToken = whatsappService.encryptToken(accessToken);

    business.status = 'active';
    business.automationActive = true;
    business.plan = 'Starter (₹899)';
    business.maxContacts = 2000;
    business.maxFreeMessages = 2500;

    await business.save();
    await ensureDefaultCatalog(business._id);

    return res.json({
      success: true,
      message: 'Business & WhatsApp connected successfully!',
      data: {
        id: business._id,
        name: business.name,
        category: business.category,
        phoneNumberId: business.phoneNumberId,
        wabaId: business.wabaId
      }
    });
  } catch (err) {
    console.error('Meta onboard error:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
