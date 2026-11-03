import mongoose, { Schema, Document } from "mongoose";

export interface IContact extends Document {
  businessId?: mongoose.Types.ObjectId;
  phone: string;
  name: string;
  category: "clinic" | "turf" | "both";
  tags: string[];
  totalBookings: number;
  lastMessageText?: string;
  lastActive: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ContactSchema: Schema = new Schema(
  {
    businessId: { type: Schema.Types.ObjectId, ref: "Business" },
    phone: { type: String, required: true },
    name: { type: String, default: "Customer" },
    category: { type: String, enum: ["clinic", "turf", "both"], default: "clinic" },
    tags: { type: [String], default: ["WhatsApp Lead"] },
    totalBookings: { type: Number, default: 0 },
    lastMessageText: { type: String, default: "" },
    lastActive: { type: Date, default: Date.now, index: true }
  },
  { timestamps: true }
);

// Prevent duplicate contacts per business & optimize lookups
ContactSchema.index({ businessId: 1, phone: 1 }, { unique: true });
ContactSchema.index({ phone: 1 });
ContactSchema.index({ businessId: 1, lastActive: -1 });

export const Contact =
  mongoose.models.Contact || mongoose.model<IContact>("Contact", ContactSchema);

export default Contact;
