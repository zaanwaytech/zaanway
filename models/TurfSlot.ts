import mongoose, { Schema, Document } from "mongoose";

export interface ITurfSlot extends Document {
  businessId?: mongoose.Types.ObjectId;
  pitchName: string;
  slotTime: string;
  label: string;
  price: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TurfSlotSchema: Schema = new Schema(
  {
    businessId: { type: Schema.Types.ObjectId, ref: "Business" },
    pitchName: { type: String, default: "Main Pitch (7v7)" },
    slotTime: { type: String, required: true },
    label: { type: String, default: "Standard Match" },
    price: { type: Number, default: 1200 },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export const TurfSlot =
  mongoose.models.TurfSlot || mongoose.model<ITurfSlot>("TurfSlot", TurfSlotSchema);

export default TurfSlot;
