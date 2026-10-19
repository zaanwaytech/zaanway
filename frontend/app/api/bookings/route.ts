import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import mongoose from "mongoose";

const BookingSchema = new mongoose.Schema({
  category: String,
  bookingRef: String,
  customerPhone: String,
  customerName: String,
  doctorName: String,
  pitchName: String,
  turfSlot: String,
  bookingDate: String,
  timeSlot: String,
  reminderSent: Boolean,
  status: String
}, { timestamps: true });

const Booking = mongoose.models.Booking || mongoose.model("Booking", BookingSchema);

export async function GET() {
  try {
    await connectDB();
    const bookings = await Booking.find().sort({ createdAt: -1 }).limit(50).lean();
    return NextResponse.json({ success: true, data: bookings });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
