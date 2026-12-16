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
  optedOut?: boolean;
  optedOutAt?: Date;
  consentStatus?: "unknown" | "opted_in" | "opted_out";
  consentCategories?: {
    transactional: boolean;
    reminders: boolean;
    orders: boolean;
    marketing: boolean;
  };
  consentSource?: string;
  consentTimestamp?: Date;
  consentWordingVersion?: string;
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
    lastActive: { type: Date, default: Date.now, index: true },
    optedOut: { type: Boolean, default: false, index: true },
    optedOutAt: { type: Date },
    consentStatus: {
      type: String,
      enum: ["unknown", "opted_in", "opted_out"],
      default: "unknown"
    },
    consentCategories: {
      transactional: { type: Boolean, default: false },
      reminders: { type: Boolean, default: false },
      orders: { type: Boolean, default: false },
      marketing: { type: Boolean, default: false }
    },
    consentSource: { type: String, default: "" },
    consentTimestamp: { type: Date },
    consentWordingVersion: { type: String, default: "" }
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
