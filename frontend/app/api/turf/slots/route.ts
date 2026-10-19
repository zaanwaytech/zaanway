import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import mongoose from "mongoose";

const TurfSlotSchema = new mongoose.Schema({
  pitchName: { type: String, default: "Main Pitch (7v7)" },
  slotTime: { type: String, required: true },
  label: { type: String, default: "Evening Prime" },
  price: { type: Number, default: 1200 },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

const TurfSlot = mongoose.models.TurfSlot || mongoose.model("TurfSlot", TurfSlotSchema);

export async function GET() {
  try {
    await connectDB();
    let slots = await TurfSlot.find().lean();
    if (slots.length === 0) {
      slots = await TurfSlot.create([
        { pitchName: "Pitch 1 (7v7)", slotTime: "06:00 PM - 07:00 PM", label: "Evening Match", price: 1200, isActive: true },
        { pitchName: "Pitch 1 (7v7)", slotTime: "07:00 PM - 08:00 PM", label: "Night Floodlight", price: 1400, isActive: true },
        { pitchName: "Pitch 2 (5v5)", slotTime: "08:00 PM - 09:00 PM", label: "Prime Slot", price: 1000, isActive: true },
        { pitchName: "Pitch 2 (5v5)", slotTime: "09:00 PM - 10:00 PM", label: "Late Night", price: 1000, isActive: true }
      ]);
    }
    return NextResponse.json({ success: true, data: slots });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const { pitchName, slotTime, price, label } = body;

    const slot = await TurfSlot.create({
      pitchName: pitchName || "Main Pitch (7v7)",
      slotTime,
      label: label || "Standard Match",
      price: price || 1200,
      isActive: true
    });

    return NextResponse.json({ success: true, data: slot });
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

    await TurfSlot.findByIdAndDelete(id);
    return NextResponse.json({ success: true, message: "Turf slot deleted" });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
