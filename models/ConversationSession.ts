import mongoose, { Schema, Document } from "mongoose";

export interface IConversationSession extends Document {
  businessId: mongoose.Types.ObjectId;
  conversationId: mongoose.Types.ObjectId;
  customerPhone: string;
  flowVersionId?: mongoose.Types.ObjectId;
  currentStepId: string;
  variables: Record<string, any>;
  awaitingInput: boolean;
  lastMessageType?: string;
  expiresAt: Date;
  lastActivityAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ConversationSessionSchema: Schema = new Schema(
  {
    businessId: { type: Schema.Types.ObjectId, ref: "Business", required: true, index: true },
    conversationId: { type: Schema.Types.ObjectId, ref: "Conversation", required: true, index: true },
    customerPhone: { type: String, required: true },
    flowVersionId: { type: Schema.Types.ObjectId, ref: "FlowVersion" },
    currentStepId: { type: String, default: "idle" },
    variables: { type: Schema.Types.Mixed, default: {} },
    awaitingInput: { type: Boolean, default: false },
    lastMessageType: { type: String },
    expiresAt: { type: Date, required: true },
    lastActivityAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

ConversationSessionSchema.index({ businessId: 1, customerPhone: 1 }, { unique: true });
ConversationSessionSchema.index({ expiresAt: 1 });

export const ConversationSession =
  mongoose.models.ConversationSession ||
  mongoose.model<IConversationSession>("ConversationSession", ConversationSessionSchema);

export default ConversationSession;
