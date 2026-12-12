import mongoose, { Schema, Document } from "mongoose";

export interface IDoctor extends Document {
  businessId?: mongoose.Types.ObjectId;
  name: string;
  specialty: string;
  timings: string;
  timeSlots: string[];
  availableDays?: string[];
  fee: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const DoctorSchema: Schema = new Schema(
  {
    businessId: { type: Schema.Types.ObjectId, ref: "Business" },
    name: { type: String, required: true },
    specialty: { type: String, default: "General Medicine" },
    timings: { type: String, default: "09:00 AM - 01:00 PM" },
    timeSlots: {
      type: [String],
      default: ["09:30 AM", "10:30 AM", "11:30 AM", "12:30 PM"]
    },
    availableDays: { type: [String], default: [] },
    fee: { type: Number, default: 500 },
    isActive: { type: Boolean, default: true, index: true }
  },
  { timestamps: true }
);

DoctorSchema.index({ businessId: 1, isActive: 1 });

export const Doctor =
  mongoose.models.Doctor || mongoose.model<IDoctor>("Doctor", DoctorSchema);

export default Doctor;
