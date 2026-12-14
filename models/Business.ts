import mongoose, { Schema, Document } from "mongoose";

export interface IAutomationRule {
  id: string;
  trigger: string;
  replyText: string;
  enabled: boolean;
}

export interface IBusiness extends Document {
  ownerId?: mongoose.Types.ObjectId;
  name: string;
  category: string;
  phone?: string;
  phoneNumberId?: string;
  wabaId?: string;
  accessToken?: string;
  encryptedAccessToken?: string;
  status: "active" | "inactive";
  plan: string;
  maxContacts: number;
  maxFreeMessages: number;
  messagesSentCount: number;
  contactsCount: number;
  billingCycleStart?: Date;
  billingCycleEnd?: Date;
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

const defaultWelcome = "";

const defaultFallback = "";

const defaultRules: IAutomationRule[] = [];

const BusinessSchema: Schema = new Schema(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    name: { type: String, required: true, default: "Fixvil Client" },
    category: { type: String, default: "clinic" },
    phone: { type: String, default: "" },
    phoneNumberId: { type: String, default: "", index: true },
    wabaId: { type: String, default: "", index: true },
    accessToken: { type: String, default: "" },
    encryptedAccessToken: { type: String, default: "" },
    status: { type: String, default: "active", index: true },
    plan: { type: String, default: "Starter (₹899)" },
    maxContacts: { type: Number, default: 2000 },
    maxFreeMessages: { type: Number, default: 2500 },
    messagesSentCount: { type: Number, default: 0 },
    contactsCount: { type: Number, default: 0 },
    billingCycleStart: { type: Date, default: Date.now },
    billingCycleEnd: {
      type: Date,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    },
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

BusinessSchema.index({ ownerId: 1 });
BusinessSchema.index(
  { phoneNumberId: 1 },
  { unique: true, partialFilterExpression: { phoneNumberId: { $type: "string", $gt: "" } } }
);
BusinessSchema.index({ wabaId: 1 });
BusinessSchema.index({ status: 1 });

export const Business =
  mongoose.models.Business || mongoose.model<IBusiness>("Business", BusinessSchema);

export default Business;
