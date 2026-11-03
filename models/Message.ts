import mongoose, { Schema, Document } from "mongoose";

export interface IMessage extends Document {
  businessId?: mongoose.Types.ObjectId;
  workspaceId?: mongoose.Types.ObjectId;
  conversationId?: mongoose.Types.ObjectId;
  direction: "incoming" | "outgoing";
  type: "text" | "interactive" | "button" | "template" | "image" | "document" | "audio" | "video" | "location";
  text?: string;
  whatsappMessageId?: string;
  senderPhone?: string;
  recipientPhone?: string;
  status: "accepted" | "sent" | "delivered" | "read" | "failed";
  failureCode?: number | string;
  failureReason?: string;
  rawPayload?: any;
  timestamp: Date;
  createdAt: Date;
  updatedAt: Date;
}

const MessageSchema: Schema = new Schema(
  {
    businessId: { type: Schema.Types.ObjectId, ref: "Business", index: true },
    workspaceId: { type: Schema.Types.ObjectId, index: true },
    conversationId: { type: Schema.Types.ObjectId, ref: "Conversation", index: true },
    direction: { type: String, enum: ["incoming", "outgoing"], required: true, index: true },
    type: { type: String, default: "text" },
    text: { type: String, default: "" },
    whatsappMessageId: { type: String, index: true, sparse: true },
    senderPhone: { type: String, index: true },
    recipientPhone: { type: String, index: true },
    status: {
      type: String,
      enum: ["accepted", "sent", "delivered", "read", "failed"],
      default: "sent",
      index: true
    },
    failureCode: { type: Schema.Types.Mixed },
    failureReason: { type: String },
    rawPayload: { type: Schema.Types.Mixed },
    timestamp: { type: Date, default: Date.now, index: true }
  },
  { timestamps: true }
);

// Compound indexes for quick thread queries & delivery tracking
MessageSchema.index({ conversationId: 1, timestamp: -1 });
MessageSchema.index({ whatsappMessageId: 1, status: 1 });
MessageSchema.index({ businessId: 1, direction: 1, createdAt: -1 });

export const Message =
  mongoose.models.Message || mongoose.model<IMessage>("Message", MessageSchema);

export default Message;
