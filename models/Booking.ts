import mongoose, { Schema, Document } from "mongoose";

export interface IBooking extends Document {
  businessId?: mongoose.Types.ObjectId;
  category: "clinic" | "turf";
  bookingRef: string;
  customerPhone: string;
  customerName: string;
  doctorName?: string;
  pitchName?: string;
  turfSlot?: string;
  bookingDate: string;
  timeSlot: string;
  slotStartDateTime?: Date;
  reminderTime?: Date;
  reminderSent: boolean;
  status: "confirmed" | "cancelled" | "completed";
  createdAt: Date;
  updatedAt: Date;
}

const BookingSchema: Schema = new Schema(
  {
    businessId: { type: Schema.Types.ObjectId, ref: "Business" },
    category: { type: String, enum: ["clinic", "turf"], required: true },
    bookingRef: { type: String, required: true },
    customerPhone: { type: String, required: true },
    customerName: { type: String, default: "Customer" },
    doctorName: { type: String },
    pitchName: { type: String },
    turfSlot: { type: String },
    bookingDate: { type: String, required: true },
    timeSlot: { type: String, required: true },
    slotStartDateTime: { type: Date },
    reminderTime: { type: Date },
    reminderSent: { type: Boolean, default: false },
    status: { type: String, default: "confirmed" }
  },
  { timestamps: true }
);

export const Booking =
  mongoose.models.Booking || mongoose.model<IBooking>("Booking", BookingSchema);

export default Booking;
