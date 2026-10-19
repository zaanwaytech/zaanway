import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Business } from "@/models/Business";
import { Doctor } from "@/models/Doctor";
import { TurfSlot } from "@/models/TurfSlot";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();

    const {
      businessName,
      clientName,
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

    // Auto-seed doctors if clinic and none exist
    if (category === "clinic" || category === "both") {
      const docCount = await Doctor.countDocuments();
      if (docCount === 0) {
        await Doctor.create([
          {
            businessId: business._id,
            name: "Dr. Sarah (Physician)",
            specialty: "General Medicine",
            timings: "09:00 AM - 01:00 PM",
            timeSlots: ["09:30 AM", "10:30 AM", "11:30 AM", "12:30 PM"],
            fee: 500,
            isActive: true
          },
          {
            businessId: business._id,
            name: "Dr. Ahmed (Pediatrician)",
            specialty: "Child Specialist",
            timings: "02:00 PM - 06:00 PM",
            timeSlots: ["02:30 PM", "03:30 PM", "04:30 PM", "05:30 PM"],
            fee: 600,
            isActive: true
          },
          {
            businessId: business._id,
            name: "Dr. Priya (Cardiologist)",
            specialty: "Heart & General",
            timings: "06:00 PM - 09:00 PM",
            timeSlots: ["06:30 PM", "07:30 PM", "08:30 PM"],
            fee: 800,
            isActive: true
          }
        ]);
      }
    }

    // Auto-seed turf slots if turf and none exist
    if (category === "turf" || category === "both") {
      const turfCount = await TurfSlot.countDocuments();
      if (turfCount === 0) {
        await TurfSlot.create([
          {
            businessId: business._id,
            pitchName: "Pitch 1 (7v7)",
            slotTime: "06:00 PM - 07:00 PM",
            label: "Evening Match",
            price: 1200,
            isActive: true
          },
          {
            businessId: business._id,
            pitchName: "Pitch 1 (7v7)",
            slotTime: "07:00 PM - 08:00 PM",
            label: "Night Floodlight",
            price: 1400,
            isActive: true
          },
          {
            businessId: business._id,
            pitchName: "Pitch 2 (5v5)",
            slotTime: "08:00 PM - 09:00 PM",
            label: "Prime Slot",
            price: 1000,
            isActive: true
          },
          {
            businessId: business._id,
            pitchName: "Pitch 2 (5v5)",
            slotTime: "09:00 PM - 10:00 PM",
            label: "Late Night Match",
            price: 1000,
            isActive: true
          }
        ]);
      }
    }

    return NextResponse.json({
      success: true,
      message: "Onboarding completed successfully with Starter Plan (₹899)",
      businessId: business._id
    });
  } catch (error: any) {
    console.error("Onboarding API error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
