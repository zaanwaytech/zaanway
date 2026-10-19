import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import mongoose from "mongoose";

const DoctorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  specialty: { type: String, default: "General Medicine" },
  timings: { type: String, default: "09:00 AM - 01:00 PM" },
  timeSlots: { type: [String], default: ["09:30 AM", "10:30 AM", "11:30 AM", "12:30 PM"] },
  fee: { type: Number, default: 500 },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

const Doctor = mongoose.models.Doctor || mongoose.model("Doctor", DoctorSchema);

export async function GET() {
  try {
    await connectDB();
    let doctors = await Doctor.find().lean();
    if (doctors.length === 0) {
      doctors = await Doctor.create([
        {
          name: "Dr. Sarah (Physician)",
          specialty: "General Medicine",
          timings: "09:00 AM - 01:00 PM",
          timeSlots: ["09:30 AM", "10:30 AM", "11:30 AM", "12:30 PM"],
          fee: 500,
          isActive: true
        },
        {
          name: "Dr. Ahmed (Pediatrician)",
          specialty: "Child Specialist",
          timings: "02:00 PM - 06:00 PM",
          timeSlots: ["02:30 PM", "03:30 PM", "04:30 PM", "05:30 PM"],
          fee: 600,
          isActive: true
        },
        {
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

    const doctor = await Doctor.create({
      name,
      specialty: specialty || "General Physician",
      timings: timings || "09:00 AM - 01:00 PM",
      timeSlots: Array.isArray(timeSlots) && timeSlots.length > 0 ? timeSlots : ["09:30 AM", "10:30 AM", "11:30 AM", "12:30 PM"],
      fee: fee || 500,
      isActive: true
    });

    return NextResponse.json({ success: true, data: doctor });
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
    return NextResponse.json({ success: true, message: "Doctor deleted" });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
