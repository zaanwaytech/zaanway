import mongoose, { Schema, Document } from "mongoose";

export interface ISafetyAuditLog extends Document {
  businessId: mongoose.Types.ObjectId;
  recipient: string;
  messageCategory: string;
  automationSource: string;
  consentDecision: "allowed" | "blocked" | "not_applicable";
  windowDecision: "within_24h" | "template_required" | "template_ok" | "not_checked";
  safetyGateDecision: "allowed" | "blocked";
  reason?: string;
  idempotencyKey?: string;
  metaStatus?: string;
  createdAt: Date;
}

const SafetyAuditLogSchema: Schema = new Schema(
  {
    businessId: { type: Schema.Types.ObjectId, ref: "Business", required: true, index: true },
    recipient: { type: String, required: true, index: true },
    messageCategory: { type: String, default: "service" },
    automationSource: { type: String, default: "api" },
    consentDecision: {
      type: String,
      enum: ["allowed", "blocked", "not_applicable"],
      default: "not_applicable"
    },
    windowDecision: {
      type: String,
      enum: ["within_24h", "template_required", "template_ok", "not_checked"],
      default: "not_checked"
    },
    safetyGateDecision: {
      type: String,
      enum: ["allowed", "blocked"],
      required: true
    },
    reason: { type: String, default: "" },
    idempotencyKey: { type: String, index: true },
    metaStatus: { type: String, default: "" }
  },
  { timestamps: true }
);

SafetyAuditLogSchema.index({ businessId: 1, createdAt: -1 });

export const SafetyAuditLog =
  mongoose.models.SafetyAuditLog ||
  mongoose.model<ISafetyAuditLog>("SafetyAuditLog", SafetyAuditLogSchema);

export default SafetyAuditLog;
