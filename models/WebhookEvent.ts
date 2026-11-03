import mongoose, { Schema, Document } from "mongoose";

export interface IWebhookEvent extends Document {
  eventId: string;
  metaMessageId?: string;
  eventType: "message" | "status" | "other";
  processed: boolean;
  status?: string;
  recipientPhone?: string;
  error?: string;
  createdAt: Date;
  updatedAt: Date;
}

const WebhookEventSchema: Schema = new Schema(
  {
    eventId: { type: String, required: true, unique: true, index: true },
    metaMessageId: { type: String, index: true, sparse: true },
    eventType: { type: String, enum: ["message", "status", "other"], default: "message" },
    processed: { type: Boolean, default: true },
    status: { type: String },
    recipientPhone: { type: String },
    error: { type: String }
  },
  { timestamps: true }
);

// TTL index to automatically expire processed event idempotency logs after 7 days
WebhookEventSchema.index({ createdAt: 1 }, { expireAfterSeconds: 604800 });

export const WebhookEvent =
  mongoose.models.WebhookEvent ||
  mongoose.model<IWebhookEvent>("WebhookEvent", WebhookEventSchema);

export default WebhookEvent;
