import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Doctor } from "@/models/Doctor";
import { Business } from "@/models/Business";

export async function GET() {
  try {
    await connectDB();
    const business = (await Business.findOne({ status: "active" })) || (await Business.findOne());
    let doctors = await Doctor.find().sort({ createdAt: -1 }).lean();
    if (doctors.length === 0) {
      doctors = await Doctor.create([
        {
          businessId: business?._id,
          name: "Dr. Sarah (Physician)",
          specialty: "General Medicine",
          timings: "09:00 AM - 01:00 PM",
          timeSlots: ["09:30 AM", "10:30 AM", "11:30 AM", "12:30 PM"],
          fee: 500,
          isActive: true
        },
        {
          businessId: business?._id,
          name: "Dr. Ahmed (Pediatrician)",
          specialty: "Child Specialist",
          timings: "02:00 PM - 06:00 PM",
          timeSlots: ["02:30 PM", "03:30 PM", "04:30 PM", "05:30 PM"],
          fee: 600,
          isActive: true
        },
        {
          businessId: business?._id,
          name: "Dr. Priya (Cardiologist)",
          specialty: "Heart & General",
          timings: "06:00 PM - 09:00 PM",
          timeSlots: ["06:30 PM", "07:30 PM", "08:30 PM"],
          fee: 800,
          isActive: true
        }
      ]);
    }
    return NextResponse.json({ success: true, data: doctors });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const { name, specialty, timings, timeSlots, fee } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ success: false, error: "Doctor name is required (e.g. Dr. Sarah)" }, { status: 400 });
    }

    const business = (await Business.findOne({ status: "active" })) || (await Business.findOne());

    let parsedSlots: string[] = [];
    if (Array.isArray(timeSlots)) {
      parsedSlots = timeSlots.map((s) => String(s).trim()).filter(Boolean);
    } else if (typeof timeSlots === "string") {
      parsedSlots = timeSlots.split(",").map((s) => s.trim()).filter(Boolean);
    }
    if (parsedSlots.length === 0) {
      parsedSlots = ["10:00 AM", "11:00 AM", "12:00 PM", "02:00 PM"];
    }

    const doctor = await Doctor.create({
      businessId: business?._id,
      name: name.trim(),
      specialty: specialty?.trim() || "General Medicine",
      timings: timings?.trim() || "11:00 AM - 03:00 PM",
      timeSlots: parsedSlots,
      availableDays: Array.isArray(body.availableDays) ? body.availableDays : [],
      fee: Number(fee) || 500,
      isActive: true
    });

    return NextResponse.json({ success: true, data: doctor });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const { id, _id, name, specialty, timings, timeSlots, fee } = body;
    const targetId = id || _id;

    if (!targetId) {
      return NextResponse.json({ success: false, error: "Doctor ID is required" }, { status: 400 });
    }

    let parsedSlots: string[] | undefined;
    if (Array.isArray(timeSlots)) {
      parsedSlots = timeSlots.map((s) => String(s).trim()).filter(Boolean);
    } else if (typeof timeSlots === "string") {
      parsedSlots = timeSlots.split(",").map((s) => s.trim()).filter(Boolean);
    }

    const updated = await Doctor.findByIdAndUpdate(
      targetId,
      {
        ...(name && { name: name.trim() }),
        ...(specialty && { specialty: specialty.trim() }),
        ...(timings && { timings: timings.trim() }),
        ...(parsedSlots && { timeSlots: parsedSlots }),
        ...(Array.isArray(body.availableDays) && { availableDays: body.availableDays }),
        ...(fee !== undefined && { fee: Number(fee) || 500 }),
      },
      { new: true }
    );

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ success: false, error: "ID required" }, { status: 400 });

    await Doctor.findByIdAndDelete(id);
    return NextResponse.json({ success: true, message: "Doctor deleted successfully" });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
