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
    reminderTime: { type: Date, index: true },
    reminderSent: { type: Boolean, default: false, index: true },
    status: {
      type: String,
      enum: ["confirmed", "cancelled", "completed"],
      default: "confirmed",
      index: true
    }
  },
  { timestamps: true }
);

// Indexes for conflict prevention & querying
BookingSchema.index({ businessId: 1, bookingDate: 1, status: 1 });
BookingSchema.index({ businessId: 1, doctorName: 1, bookingDate: 1, timeSlot: 1 });
BookingSchema.index({ businessId: 1, turfSlot: 1, bookingDate: 1 });
BookingSchema.index({ reminderSent: 1, reminderTime: 1, status: 1 });
BookingSchema.index({ customerPhone: 1, createdAt: -1 });

export const Booking =
  mongoose.models.Booking || mongoose.model<IBooking>("Booking", BookingSchema);

export default Booking;
