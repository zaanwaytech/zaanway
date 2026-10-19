import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import mongoose from "mongoose";

// Business Schema in frontend
const BusinessSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    category: { type: String, enum: ["clinic", "turf", "both"], default: "clinic" },
    phone: String,
    phoneNumberId: String,
    wabaId: String,
    accessToken: String,
    status: { type: String, default: "active" },
    plan: { type: String, default: "Starter (₹899)" },
    maxContacts: { type: Number, default: 2000 },
    maxFreeMessages: { type: Number, default: 2500 },
    messagesSentCount: { type: Number, default: 0 },
    contactsCount: { type: Number, default: 0 },
    automationActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

const Business = mongoose.models.Business || mongoose.model("Business", BusinessSchema);

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();

    const {
      businessName,
      category,
      phoneNumber,
      phoneNumberId,
      wabaId,
      accessToken,
      plan,
      maxContacts,
      maxFreeMessages
    } = body;

    let business = await Business.findOne({ status: "active" });
    if (!business) {
      business = new Business();
    }

    business.name = businessName || "Sol Clinic & Turf";
    business.category = category || "clinic";
    if (phoneNumber) business.phone = phoneNumber;
    if (phoneNumberId) business.phoneNumberId = phoneNumberId;
    if (wabaId) business.wabaId = wabaId;
    if (accessToken) business.accessToken = accessToken;

    business.status = "active";
    business.plan = plan || "Starter (₹899)";
    business.maxContacts = maxContacts || 2000;
    business.maxFreeMessages = maxFreeMessages || 2500;
    business.automationActive = true;

    await business.save();

    return NextResponse.json({
      success: true,
      message: "Onboarding completed successfully",
      businessId: business._id
    });
  } catch (error: any) {
    console.error("Onboarding API error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
