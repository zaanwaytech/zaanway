import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Business } from "@/models/Business";
import { Conversation } from "@/models/Conversation";
import { Contact } from "@/models/Contact";
import { getAuthenticatedTenant } from "@/lib/tenant";

const META_API_VERSION = process.env.META_GRAPH_API_VERSION || "v23.0";

export async function GET(req: NextRequest) {
  const tenant = await getAuthenticatedTenant(req);
  if (!tenant) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }
  if (tenant.role !== "admin") {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  const diagnostics: Record<string, any> = {
    timestamp: new Date().toISOString(),
    environment: {
      siteUrl: process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "https://fixvil.com",
      metaAppId: process.env.META_APP_ID || "1020860290572585",
      webhookVerifyToken: process.env.META_WEBHOOK_VERIFY_TOKEN || "fixvil123",
      apiVersion: META_API_VERSION,
      hasEnvAccessToken: Boolean(process.env.WHATSAPP_ACCESS_TOKEN),
      envPhoneId: process.env.WHATSAPP_PHONE_NUMBER_ID || ""
    }
  };

  // 1. Test Database Connection
  try {
    await connectDB();
    diagnostics.database = { status: "connected", host: "MongoDB Atlas" };
  } catch (dbErr: any) {
    diagnostics.database = { status: "error", error: dbErr.message };
    return NextResponse.json({ success: false, diagnostics });
  }

  // 2. Query Business Details
  try {
    const businesses = await Business.find().lean();
    diagnostics.businessCount = businesses.length;
    diagnostics.businesses = businesses.map((b: any) => ({
      id: b._id,
      name: b.name,
      category: b.category,
      phone: b.phone,
      phoneNumberId: b.phoneNumberId,
      wabaId: b.wabaId,
      hasAccessToken: Boolean(b.accessToken),
      tokenPrefix: b.accessToken ? b.accessToken.slice(0, 10) + "..." : "NONE",
      status: b.status,
      automationActive: b.automationActive
    }));
  } catch (err: any) {
    diagnostics.businesses = { error: err.message };
  }

  // 3. Query Latest Conversations
  try {
    const totalConversations = await Conversation.countDocuments();
    const recentConversations = await Conversation.find()
      .sort({ lastMessageTime: -1 })
      .limit(5)
      .lean();

    diagnostics.conversations = {
      total: totalConversations,
      recent: recentConversations.map((c: any) => ({
        id: c._id,
        phone: c.customerPhone,
        name: c.customerName,
        lastMessage: c.lastMessage,
        lastMessageTime: c.lastMessageTime,
        messageCount: c.messages?.length || 0
      }))
    };
  } catch (err: any) {
    diagnostics.conversations = { error: err.message };
  }

  // 4. Test Meta Cloud API Status (if credentials exist)
  try {
    const activeBusiness = (await Business.findOne({ status: "active" })) || (await Business.findOne());
    const phoneId = activeBusiness?.phoneNumberId || process.env.WHATSAPP_PHONE_NUMBER_ID;
    const token = activeBusiness?.accessToken || process.env.WHATSAPP_ACCESS_TOKEN;
    const wabaId = activeBusiness?.wabaId;

    if (phoneId && token) {
      // Check phone number on Meta
      const phoneRes = await fetch(`https://graph.facebook.com/${META_API_VERSION}/${phoneId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const phoneJson = await phoneRes.json();
      diagnostics.metaPhoneStatus = phoneJson;

      // Check WABA subscribed apps
      if (wabaId) {
        const subRes = await fetch(
          `https://graph.facebook.com/${META_API_VERSION}/${wabaId}/subscribed_apps`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );
        const subJson = await subRes.json();
        diagnostics.metaWabaSubscriptions = subJson;
      }
    } else {
      diagnostics.metaCheck = {
        status: "skipped",
        reason: `Missing credentials in DB: phoneId=${Boolean(phoneId)}, token=${Boolean(token)}`
      };
    }
  } catch (metaErr: any) {
    diagnostics.metaCheck = { error: metaErr.message };
  }

  return NextResponse.json({ success: true, diagnostics });
}
