import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Contact } from "@/models/Contact";
import { Conversation } from "@/models/Conversation";
import { Booking } from "@/models/Booking";
import { Business } from "@/models/Business";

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
        connectedWhatsApp: {
          phone: "",
          phoneNumberId: "",
          wabaId: "",
          isConnected: false
        },
        recentAutomations: []
      }
    });
  }
}
