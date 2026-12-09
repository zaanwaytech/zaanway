import mongoose, { Schema, Document } from "mongoose";

export interface IFlowExecutionLog extends Document {
  businessId: mongoose.Types.ObjectId;
  flowId?: mongoose.Types.ObjectId;
  flowVersionId?: mongoose.Types.ObjectId;
  sessionId?: mongoose.Types.ObjectId;
  customerPhone: string;
  stepId: string;
  incomingInput: string;
  actionExecuted?: string;
  nextStepId?: string;
  status: "success" | "validation_failed" | "fallback" | "error";
  error?: string;
  createdAt: Date;
}

const FlowExecutionLogSchema: Schema = new Schema(
  {
    businessId: { type: Schema.Types.ObjectId, ref: "Business", required: true, index: true },
    flowId: { type: Schema.Types.ObjectId, ref: "FlowDefinition" },
    flowVersionId: { type: Schema.Types.ObjectId, ref: "FlowVersion" },
    sessionId: { type: Schema.Types.ObjectId, ref: "ConversationSession" },
    customerPhone: { type: String, required: true },
    stepId: { type: String, required: true },
    incomingInput: { type: String, default: "" },
    actionExecuted: { type: String },
    nextStepId: { type: String },
    status: {
      type: String,
      enum: ["success", "validation_failed", "fallback", "error"],
      default: "success"
    },
    error: { type: String }
  },
  { timestamps: true }
);

FlowExecutionLogSchema.index({ businessId: 1, createdAt: -1 });

export const FlowExecutionLog =
  mongoose.models.FlowExecutionLog ||
  mongoose.model<IFlowExecutionLog>("FlowExecutionLog", FlowExecutionLogSchema);

export default FlowExecutionLog;
