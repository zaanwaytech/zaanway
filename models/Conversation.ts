import mongoose, { Schema, Document } from "mongoose";

export interface IConversation extends Document {
  businessId?: mongoose.Types.ObjectId;
  customerPhone: string;
  customerName: string;
  category: "clinic" | "turf" | "both";
  lastMessage: string;
  lastMessageTime: Date;
  unreadCount: number;
  status: "auto-replied" | "human-handled" | "waiting";
  sessionState: Record<string, any>;
  messages: Array<{
    sender: "user" | "bot" | "agent";
    text: string;
    type?: string;
    buttons?: Array<{ id: string; title: string }>;
    timestamp: Date;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const ConversationSchema: Schema = new Schema(
  {
    businessId: { type: Schema.Types.ObjectId, ref: "Business" },
    customerPhone: { type: String, required: true },
    customerName: { type: String, default: "Customer" },
    category: { type: String, default: "clinic" },
    lastMessage: { type: String, default: "" },
    lastMessageTime: { type: Date, default: Date.now },
    unreadCount: { type: Number, default: 0 },
    status: { type: String, default: "auto-replied" },
    sessionState: { type: Object, default: () => ({ step: "idle" }) },
    messages: {
      type: [
        {
          sender: { type: String, enum: ["user", "bot", "agent"], required: true },
          text: { type: String, required: true },
          type: { type: String, default: "text" },
          buttons: { type: Array, default: [] },
          timestamp: { type: Date, default: Date.now }
        }
      ],
      default: []
    }
  },
  { timestamps: true }
);

export const Conversation =
  mongoose.models.Conversation ||
  mongoose.model<IConversation>("Conversation", ConversationSchema);

export default Conversation;
