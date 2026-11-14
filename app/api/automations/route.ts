import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Business } from "@/models/Business";

export async function GET() {
  try {
    await connectDB();
    let business = (await Business.findOne({ status: "active" })) || (await Business.findOne());

    if (!business) {
      business = await Business.create({
        name: "Sol Clinic & Turf",
        category: "clinic",
        status: "active"
      });
    }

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
          hasToken: Boolean(business.accessToken)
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
    const body = await req.json();

    let business = (await Business.findOne({ status: "active" })) || (await Business.findOne());
    if (!business) {
      business = new Business();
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
    if (body.accessToken) {
      business.accessToken = String(body.accessToken).trim();
    }
    if (body.phoneNumberId) {
      business.phoneNumberId = String(body.phoneNumberId).trim();
    }
    if (body.phoneNumber) {
      business.phone = String(body.phoneNumber).replace(/\s+/g, "");
    }

    business.markModified("automations");
    await business.save();

    return NextResponse.json({
      success: true,
      message: "Automations saved successfully!",
      data: {
        businessName: business.name,
        category: business.category,
        welcomeMessage: business.automations.welcomeMessage,
        fallbackMessage: business.automations.fallbackMessage,
        rules: business.automations.rules,
        automationActive: business.automationActive,
        hasToken: Boolean(business.accessToken)
      }
    });
  } catch (error: any) {
    console.error("Automations POST error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  return POST(req);
}
