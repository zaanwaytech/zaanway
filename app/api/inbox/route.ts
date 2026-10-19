import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Conversation } from "@/models/Conversation";
import { Business } from "@/models/Business";

export async function GET() {
  try {
    await connectDB();
    const conversations = await Conversation.find().sort({ lastMessageTime: -1 }).lean();

    const formatted = conversations.map((c: any) => {
      const lastMsg = c.messages?.length > 0 ? c.messages[c.messages.length - 1] : null;
      return {
        id: c._id,
        phone: c.customerPhone,
        name: c.customerName || `Customer +${c.customerPhone?.slice(-4) || "0000"}`,
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(c.customerName || "Customer")}&background=d1fae5&color=065f46`,
        lastMessage: lastMsg?.text || c.lastMessage || "Hello!",
        time: c.lastMessageTime ? new Date(c.lastMessageTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "Today",
        unread: c.unreadCount || 0,
        status: c.status || "auto-replied",
        category: c.category || "clinic",
        messages: (c.messages || []).map((m: any, idx: number) => ({
          id: m._id || idx,
          sender: m.sender,
          text: m.text,
          time: new Date(m.timestamp || Date.now()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          type: m.type
        }))
      };
    });

    return NextResponse.json({ success: true, data: formatted });
  } catch (error: any) {
    console.error("Inbox GET error:", error);
    return NextResponse.json({ success: true, data: [] });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const { conversationId, phone, text } = await req.json();

    if (!text || (!conversationId && !phone)) {
      return NextResponse.json({ success: false, error: "Text and recipient required" }, { status: 400 });
    }

    let conv = null;
    if (conversationId) {
      conv = await Conversation.findById(conversationId);
    } else {
      conv = await Conversation.findOne({ customerPhone: phone });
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

    // Direct WhatsApp sending via Meta Cloud API using client's connected number
    const targetPhone = phone || conv?.customerPhone;
    const business = await Business.findOne({ status: "active" }) || await Business.findOne();
    const token = business?.accessToken || process.env.WHATSAPP_ACCESS_TOKEN;
    const phoneId = business?.phoneNumberId || process.env.WHATSAPP_PHONE_NUMBER_ID;
    const apiVersion = process.env.META_GRAPH_API_VERSION || "v23.0";

    if (token && phoneId && targetPhone) {
      try {
        await fetch(`https://graph.facebook.com/${apiVersion}/${phoneId}/messages`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: targetPhone,
            type: "text",
            text: { body: text }
          })
        });
      } catch (err: any) {
        console.error("Direct WhatsApp send error:", err.message);
      }
    }

    return NextResponse.json({ success: true, message: "Message sent" });
  } catch (error: any) {
    console.error("Inbox POST error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
