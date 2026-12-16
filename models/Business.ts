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
  connectionType?: "STANDARD_CLOUD_API" | "WHATSAPP_BUSINESS_APP_COEXISTENCE";
  onboardingStatus?: "pending" | "completed" | "failed";
  coexistenceStatus?: "not_applicable" | "pending" | "active" | "ineligible" | "disconnected";
  webhookSubscriptionStatus?: "pending" | "subscribed" | "failed";
  syncStatus?: {
    history: "not_started" | "pending" | "in_progress" | "completed" | "failed" | "unavailable";
    contacts: "not_started" | "pending" | "in_progress" | "completed" | "failed" | "unavailable";
    historyProgress?: number;
  };
  connectedAt?: Date;
  lastVerifiedAt?: Date;
  accountHealthStatus?: "HEALTHY" | "WARNING" | "RESTRICTED" | "PAUSED" | "DISCONNECTED" | "UNKNOWN";
  sendingPaused?: boolean;
  sendingPauseReason?: string;
  qualityRating?: string;
  blockedMessagesCount?: number;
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
    connectionType: {
      type: String,
      enum: ["STANDARD_CLOUD_API", "WHATSAPP_BUSINESS_APP_COEXISTENCE"],
      default: "STANDARD_CLOUD_API"
    },
    onboardingStatus: {
      type: String,
      enum: ["pending", "completed", "failed"],
      default: "pending"
    },
    coexistenceStatus: {
      type: String,
      enum: ["not_applicable", "pending", "active", "ineligible", "disconnected"],
      default: "not_applicable"
    },
    webhookSubscriptionStatus: {
      type: String,
      enum: ["pending", "subscribed", "failed"],
      default: "pending"
    },
    syncStatus: {
      history: {
        type: String,
        enum: ["not_started", "pending", "in_progress", "completed", "failed", "unavailable"],
        default: "not_started"
      },
      contacts: {
        type: String,
        enum: ["not_started", "pending", "in_progress", "completed", "failed", "unavailable"],
        default: "not_started"
      },
      historyProgress: { type: Number, default: 0 }
    },
    connectedAt: { type: Date },
    lastVerifiedAt: { type: Date },
    accountHealthStatus: {
      type: String,
      enum: ["HEALTHY", "WARNING", "RESTRICTED", "PAUSED", "DISCONNECTED", "UNKNOWN"],
      default: "UNKNOWN"
    },
    sendingPaused: { type: Boolean, default: false },
    sendingPauseReason: { type: String, default: "" },
    qualityRating: { type: String, default: "UNKNOWN" },
    blockedMessagesCount: { type: Number, default: 0 },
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
