import mongoose, { Schema, Document } from "mongoose";

export interface IAutomationRule {
  id: string;
  trigger: string;
  replyText: string;
  enabled: boolean;
}

export interface IBusiness extends Document {
  name: string;
  category: string;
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
  automations?: {
    welcomeMessage: string;
    fallbackMessage: string;
    rules: IAutomationRule[];
    industryItems?: any[];
    customSections?: any[];
    flowChat?: any;
  };
  settings?: {
    address?: string;
    emergencyPhone?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const defaultWelcome =
  "👋 Welcome to Fixvil!\n\nWe provide seamless automated bookings and inquiries.\n• Type *'doctor'* for Clinic appointments.\n• Type *'turf'* for Turf match slots.\n• Type *'timing'* for working hours.";

const defaultFallback =
  "Thanks for your message! Our automated engine is here 24/7. Type *'hi'* or *'menu'* to see available options.";

const defaultRules: IAutomationRule[] = [
  {
    id: "rule_1",
    trigger: "hi, hello, hey, start",
    replyText: "👋 Hello! Welcome to our automated WhatsApp portal. How can we assist you today?",
    enabled: true
  },
  {
    id: "rule_2",
    trigger: "timing, hours, open, time",
    replyText: "⏰ Working Hours:\n• Mon - Sat: 08:30 AM - 09:30 PM\n• Sun: 09:00 AM - 01:00 PM",
    enabled: true
  },
  {
    id: "rule_3",
    trigger: "address, location, map, where",
    replyText: "📍 Location: Fixvil Arena & Healthcare Center, Main Road.\nGoogle Maps: https://maps.google.com",
    enabled: true
  },
  {
    id: "rule_4",
    trigger: "doctor, appointment, clinic",
    replyText: "🩺 Doctor Consultation:\nTo book an appointment, reply with *'book clinic'* or choose Dr. Sarah (Physician), Dr. Ahmed (Pediatrician), or Dr. Priya (Cardiologist).",
    enabled: true
  },
  {
    id: "rule_5",
    trigger: "turf, slot, match, football",
    replyText: "⚽ Turf Arena Slots:\nPitch 1 (7v7): ₹1200/hr\nPitch 2 (5v5): ₹1000/hr\nReply with *'book turf'* to reserve your match slot!",
    enabled: true
  }
];

const BusinessSchema: Schema = new Schema(
  {
    name: { type: String, required: true, default: "Fixvil Client" },
    category: { type: String, default: "clinic" },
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
    automations: {
      welcomeMessage: { type: String, default: defaultWelcome },
      fallbackMessage: { type: String, default: defaultFallback },
      rules: { type: Array, default: defaultRules },
      industryItems: { type: Array, default: [] },
      customSections: { type: Array, default: [] },
      flowChat: { type: Schema.Types.Mixed, default: null }
    },
    settings: {
      address: { type: String, default: "City Centre Arena / Healthcare Clinic" },
      emergencyPhone: { type: String, default: "+91 9876543210" }
    }
  },
  { timestamps: true }
);

BusinessSchema.index({ phoneNumberId: 1 });
BusinessSchema.index({ wabaId: 1 });
BusinessSchema.index({ status: 1 });

export const Business =
  mongoose.models.Business || mongoose.model<IBusiness>("Business", BusinessSchema);

export default Business;
