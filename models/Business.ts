import mongoose, { Schema, Document } from "mongoose";

export interface IBusiness extends Document {
  name: string;
  category: "clinic" | "turf" | "both";
  phone?: string;
  phoneNumberId?: string;
  wabaId?: string;
  accessToken?: string;
  status: "active" | "inactive";
  plan: string;
  maxContacts: number;
  maxFreeMessages: number;
  messagesSentCount: number;
  contactsCount: number;
  automationActive: boolean;
  settings?: {
    address?: string;
    emergencyPhone?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const BusinessSchema: Schema = new Schema(
  {
    name: { type: String, required: true, default: "Fixvil Client" },
    category: { type: String, enum: ["clinic", "turf", "both"], default: "clinic" },
    phone: { type: String, default: "" },
    phoneNumberId: { type: String, default: "" },
    wabaId: { type: String, default: "" },
    accessToken: { type: String, default: "" },
    status: { type: String, default: "active" },
    plan: { type: String, default: "Starter (₹899)" },
    maxContacts: { type: Number, default: 2000 },
    maxFreeMessages: { type: Number, default: 2500 },
    messagesSentCount: { type: Number, default: 0 },
    contactsCount: { type: Number, default: 0 },
    automationActive: { type: Boolean, default: true },
    settings: {
      address: { type: String, default: "City Centre Arena / Healthcare Clinic" },
      emergencyPhone: { type: String, default: "+91 9876543210" }
    }
  },
  { timestamps: true }
);

export const Business =
  mongoose.models.Business || mongoose.model<IBusiness>("Business", BusinessSchema);

export default Business;
