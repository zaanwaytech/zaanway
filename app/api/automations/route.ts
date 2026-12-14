import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Business } from "@/models/Business";
import { getAuthenticatedTenant } from "@/lib/tenant";
import { encryptToken } from "@/lib/encryption";
import { syncAutomationsToPublishedFlow } from "@/lib/flow-migration";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const tenant = await getAuthenticatedTenant(req);
    if (!tenant) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const business = tenant.business;

    return NextResponse.json({
      success: true,
      data: {
        businessName: business.name || "Fixvil Client",
        category: business.category || "turf",
        welcomeMessage: business.automations?.welcomeMessage || "👋 Welcome to Fixvil! How can we assist you today?",
        fallbackMessage: business.automations?.fallbackMessage || "Thanks for your message! Type 'hi' for options.",
        rules: business.automations?.rules || [],
        industryItems: business.automations?.industryItems || [],
        customSections: business.automations?.customSections || [],
        flowChat: business.automations?.flowChat || null,
        automationActive: business.automationActive ?? true,
        whatsapp: {
          phone: business.phone || "",
          phoneNumberId: business.phoneNumberId || "",
          wabaId: business.wabaId || "",
          hasToken: Boolean(business.accessToken || business.encryptedAccessToken)
        }
      }
    });
  } catch (error: any) {
    console.error("Automations GET error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const tenant = await getAuthenticatedTenant(req);
    if (!tenant) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const business = await Business.findById(tenant.businessId);
    if (!business) {
      return NextResponse.json({ success: false, error: "Business not found" }, { status: 404 });
    }

    if (!business.automations) {
      business.automations = {
        welcomeMessage: "",
        fallbackMessage: "",
        rules: []
      };
    }

    if (body.businessName !== undefined) {
      business.name = body.businessName.trim();
    }
    if (body.category !== undefined) {
      business.category = body.category;
    }
    if (body.welcomeMessage !== undefined) {
      business.automations.welcomeMessage = body.welcomeMessage;
    }
    if (body.fallbackMessage !== undefined) {
      business.automations.fallbackMessage = body.fallbackMessage;
    }
    if (body.rules !== undefined) {
      business.automations.rules = body.rules;
    }
    if (body.industryItems !== undefined) {
      business.automations.industryItems = body.industryItems;
      business.markModified("automations");
    }
    if (body.customSections !== undefined) {
      business.automations.customSections = body.customSections;
    }
    if (body.flowChat !== undefined) {
      business.automations.flowChat = body.flowChat;
    }
    if (body.automationActive !== undefined) {
      business.automationActive = Boolean(body.automationActive);
    }

    const incomingToken = body.accessToken || body.metaAccessToken;
    if (incomingToken) {
      const tokenStr = String(incomingToken).trim();
      business.accessToken = tokenStr;
      business.encryptedAccessToken = encryptToken(tokenStr);
    }
    if (body.phoneNumberId) {
      business.phoneNumberId = String(body.phoneNumberId).trim();
    }
    if (body.phoneNumber) {
      business.phone = String(body.phoneNumber).replace(/\s+/g, "");
    }

    business.markModified("automations");
    await business.save();
    await syncAutomationsToPublishedFlow(business, tenant.userEmail || "dashboard");

    return NextResponse.json({
      success: true,
      message: "Automation settings saved successfully",
      data: {
        businessName: business.name,
        category: business.category,
        rulesCount: business.automations.rules?.length || 0,
        automationActive: business.automationActive
      }
    });
  } catch (error: any) {
    console.error("Automations POST error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export { POST as PUT };
