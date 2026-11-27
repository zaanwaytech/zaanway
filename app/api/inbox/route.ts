import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Conversation } from "@/models/Conversation";
import { sendWhatsAppText } from "@/lib/whatsapp";
import { getAuthenticatedTenant } from "@/lib/tenant";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const tenant = await getAuthenticatedTenant(req);
    if (!tenant) {
      return NextResponse.json({ success: true, connectedNumber: "", data: [] });
    }

    const business = tenant.business;
    const connectedNumber = business.phone || "";

    const conversations = await Conversation.find({ businessId: tenant.businessId })
      .sort({ lastMessageTime: -1 })
      .lean();

    const formatted = conversations.map((c: any) => {
      const lastMsg = c.messages?.length > 0 ? c.messages[c.messages.length - 1] : null;
      return {
        id: c._id.toString(),
        phone: c.customerPhone,
        connectedNumber: connectedNumber,
        name: c.customerName || `Customer +${c.customerPhone?.slice(-4) || "0000"}`,
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(c.customerName || "Customer")}&background=d1fae5&color=065f46`,
        lastMessage: lastMsg?.text || c.lastMessage || "Hello!",
        time: c.lastMessageTime ? new Date(c.lastMessageTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "Today",
        unread: c.unreadCount || 0,
        status: c.status || "auto-replied",
        category: c.category || business.category || "clinic",
        messages: (c.messages || []).map((m: any, idx: number) => ({
          id: m._id ? m._id.toString() : idx,
          sender: m.sender,
          text: m.text,
          time: new Date(m.timestamp || Date.now()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          type: m.type,
          isAutoReplied: m.sender === "agent" || m.sender === "bot"
        }))
      };
    });

    return NextResponse.json({ success: true, connectedNumber, data: formatted });
  } catch (error: any) {
    console.error("Inbox GET error:", error);
    return NextResponse.json({ success: true, connectedNumber: "", data: [] });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const tenant = await getAuthenticatedTenant(req);
    if (!tenant) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { conversationId, phone, text } = await req.json();

    if (!text || (!conversationId && !phone)) {
      return NextResponse.json({ success: false, error: "Text and recipient required" }, { status: 400 });
    }

    let conv = null;
    if (conversationId) {
      conv = await Conversation.findOne({ _id: conversationId, businessId: tenant.businessId });
    } else {
      conv = await Conversation.findOne({ customerPhone: phone, businessId: tenant.businessId });
    }

    if (conv) {
      conv.messages.push({
        sender: "agent",
        text,
        type: "text",
        timestamp: new Date()
      });
      conv.lastMessage = text;
      conv.lastMessageTime = new Date();
      conv.status = "human-handled";
      await conv.save();
    }

    const targetPhone = phone || conv?.customerPhone;
    if (targetPhone) {
      const sendRes = await sendWhatsAppText(targetPhone, text, {
        businessId: tenant.businessId.toString(),
        conversationId: conv?._id?.toString()
      });

      if (!sendRes.success && sendRes.quotaBlocked) {
        return NextResponse.json(
          {
            success: false,
            error: "Starter package message quota (2,500 messages) exhausted. Please upgrade to Plus.",
            quotaBlocked: true
          },
          { status: 429 }
        );
      }
    }

    return NextResponse.json({ success: true, message: "Message sent" });
  } catch (error: any) {
    console.error("Inbox POST error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
