import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Contact } from "@/models/Contact";
import { Conversation } from "@/models/Conversation";
import { Booking } from "@/models/Booking";
import { Business } from "@/models/Business";
import { getAuthenticatedTenant } from "@/lib/tenant";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const tenant = await getAuthenticatedTenant(req);

    if (!tenant || !tenant.business) {
      return NextResponse.json({
        success: true,
        registered: false,
        message: "No registered business found. Please complete onboarding first.",
        data: null
      });
    }

    const business = tenant.business;
    const businessId = business._id;

    const businessName = business.name || "Fixvil Client";
    const businessCategory = business.category || "turf";

    // Dynamic database aggregations strictly isolated to this businessId
    const totalCustomers = await Contact.countDocuments({ businessId });
    const totalConversations = await Conversation.countDocuments({ businessId });

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const conversationsToday = await Conversation.find({
      businessId,
      lastMessageTime: { $gte: startOfToday }
    }).lean();

    let messagesToday = 0;
    conversationsToday.forEach((c: any) => {
      messagesToday += (c.messages || []).filter((m: any) => new Date(m.timestamp) >= startOfToday).length;
    });

    const unreadMessages = await Conversation.countDocuments({ businessId, unreadCount: { $gt: 0 } });
    const totalBookings = await Booking.countDocuments({ businessId });
    const bookingsToday = await Booking.countDocuments({ businessId, createdAt: { $gte: startOfToday } });

    const recentBookings = await Booking.find({ businessId })
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    const recentAutomations = recentBookings.map((b: any) => ({
      id: b._id,
      title: b.category === "clinic" ? `Appointment: ${b.doctorName || "General"}` : `Turf Booked: ${b.turfSlot || "Match Slot"}`,
      detail: `Customer +${b.customerPhone} reserved ${b.timeSlot} (${b.bookingDate})`,
      time: b.createdAt ? new Date(b.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "Today",
      status: b.status || "confirmed",
      ref: b.bookingRef || "BK-0000"
    }));

    // Free message allowance enforcement under ₹899 Starter package
    const maxFreeMessages = business.maxFreeMessages || 2500;
    const messagesUsed = business.messagesSentCount || 0;
    const remainingMessages = Math.max(0, maxFreeMessages - messagesUsed);

    const isConnected = Boolean(business.accessToken && business.phoneNumberId);

    const statsPayload = {
      businessName,
      businessCategory,
      totalCustomers,
      totalConversations,
      messagesToday,
      unreadMessages,
      totalBookings,
      bookingsToday,
      automationExecutions: totalBookings + messagesToday,
      plan: {
        name: business.plan || "Starter Plan",
        price: 899,
        maxContacts: business.maxContacts || 2000,
        maxFreeMessages,
        contactsUsed: totalCustomers,
        messagesUsed,
        remainingMessages,
        whatsappConnected: isConnected,
        billingCycleEnd: business.billingCycleEnd
      },
      connectedWhatsApp: {
        connected: isConnected,
        phoneNumberId: business.phoneNumberId || "",
        phone: business.phone || "",
        wabaId: business.wabaId || "",
        displayName: business.name,
        verifiedName: business.name,
        qualityRating: business.qualityRating || "UNKNOWN",
        accountHealthStatus: business.accountHealthStatus || "UNKNOWN",
        sendingPaused: Boolean(business.sendingPaused),
        sendingPauseReason: business.sendingPauseReason || "",
        blockedMessagesCount: business.blockedMessagesCount || 0,
        codeVerificationStatus: isConnected ? "VERIFIED" : "NOT_VERIFIED",
        status: isConnected ? "CONNECTED" : "DISCONNECTED"
      },
      recentAutomations
    };

    return NextResponse.json({
      success: true,
      registered: true,
      data: statsPayload
    });
  } catch (err: any) {
    console.error("Dashboard stats error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
