import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import mongoose from "mongoose";

// Ensure schemas exist
const ContactSchema = new mongoose.Schema({
  phone: String,
  name: String,
  category: String,
  tags: [String],
  totalBookings: { type: Number, default: 0 },
  lastActive: { type: Date, default: Date.now }
}, { timestamps: true });

const ConversationSchema = new mongoose.Schema({
  customerPhone: String,
  customerName: String,
  category: String,
  lastMessage: String,
  lastMessageTime: { type: Date, default: Date.now },
  unreadCount: { type: Number, default: 0 },
  status: String,
  messages: Array
}, { timestamps: true });

const BookingSchema = new mongoose.Schema({
  category: String,
  bookingRef: String,
  customerPhone: String,
  customerName: String,
  doctorName: String,
  turfSlot: String,
  bookingDate: String,
  timeSlot: String,
  status: String,
  reminderSent: Boolean
}, { timestamps: true });

const BusinessSchema = new mongoose.Schema({
  name: String,
  category: String,
  phone: String,
  plan: String,
  maxContacts: Number,
  maxFreeMessages: Number,
  messagesSentCount: Number,
  automationActive: Boolean
}, { timestamps: true });

const Contact = mongoose.models.Contact || mongoose.model("Contact", ContactSchema);
const Conversation = mongoose.models.Conversation || mongoose.model("Conversation", ConversationSchema);
const Booking = mongoose.models.Booking || mongoose.model("Booking", BookingSchema);
const Business = mongoose.models.Business || mongoose.model("Business", BusinessSchema);

export async function GET() {
  try {
    await connectDB();

    let business = await Business.findOne({ status: "active" });
    if (!business) {
      business = await Business.findOne() || {
        name: "Sol Clinic & Turf Arena",
        category: "clinic",
        plan: "Starter (₹899)",
        maxContacts: 2000,
        maxFreeMessages: 2500,
        messagesSentCount: 0
      };
    }

    const totalCustomers = await Contact.countDocuments();
    const totalConversations = await Conversation.countDocuments();

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const conversationsToday = await Conversation.find({
      lastMessageTime: { $gte: startOfToday }
    }).lean();

    let messagesToday = 0;
    conversationsToday.forEach((c: any) => {
      messagesToday += (c.messages || []).filter((m: any) => new Date(m.timestamp) >= startOfToday).length;
    });

    const unreadMessages = await Conversation.countDocuments({ unreadCount: { $gt: 0 } });
    const totalBookings = await Booking.countDocuments();
    const bookingsToday = await Booking.countDocuments({ createdAt: { $gte: startOfToday } });

    const recentBookings = await Booking.find().sort({ createdAt: -1 }).limit(5).lean();

    const recentAutomations = recentBookings.map((b: any) => ({
      id: b._id,
      title: b.category === "clinic" ? `Appointment: ${b.doctorName}` : `Turf Booked: ${b.turfSlot}`,
      detail: `Patient/Player ${b.customerPhone} reserved ${b.timeSlot} (${b.bookingDate})`,
      time: b.createdAt ? new Date(b.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "Today",
      status: b.status || "confirmed",
      ref: b.bookingRef || "BK-0000"
    }));

    return NextResponse.json({
      success: true,
      data: {
        businessName: business.name || "Sol Clinic & Turf",
        businessCategory: business.category || "clinic",
        totalCustomers,
        totalConversations,
        messagesToday: Math.max(messagesToday, business.messagesSentCount || 0),
        unreadMessages,
        totalBookings,
        bookingsToday,
        automationExecutions: totalBookings + (business.messagesSentCount || 0),
        plan: {
          name: "Starter Plan",
          price: 899,
          billing: "Monthly",
          maxContacts: 2000,
          maxFreeMessages: 2500,
          contactsUsed: totalCustomers,
          messagesUsed: business.messagesSentCount || messagesToday,
          whatsappConnected: Boolean(business.phoneNumberId || business.phone)
        },
        connectedWhatsApp: {
          phone: business.phone || "",
          phoneNumberId: business.phoneNumberId || "",
          wabaId: business.wabaId || "",
          isConnected: Boolean(business.phoneNumberId || business.phone)
        },
        recentAutomations
      }
    });
  } catch (error: any) {
    console.error("Dashboard stats error:", error);
    return NextResponse.json({
      success: true,
      data: {
        businessName: "Sol Clinic & Turf",
        businessCategory: "clinic",
        totalCustomers: 0,
        totalConversations: 0,
        messagesToday: 0,
        unreadMessages: 0,
        totalBookings: 0,
        bookingsToday: 0,
        automationExecutions: 0,
        plan: {
          name: "Starter Plan",
          price: 899,
          billing: "Monthly",
          maxContacts: 2000,
          maxFreeMessages: 2500,
          contactsUsed: 0,
          messagesUsed: 0,
          whatsappConnected: false
        },
        recentAutomations: []
      }
    });
  }
}
