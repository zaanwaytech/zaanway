import mongoose, { Schema, Document } from "mongoose";

export type StepMessageType = "text" | "buttons" | "list" | "image" | "document" | "collection_list";

export interface IFlowButton {
  id: string;
  label: string;
  nextStepId?: string;
  description?: string;
}

export interface IFlowCondition {
  variable: string;
  operator: "eq" | "neq" | "gt" | "lt" | "gte" | "lte" | "contains" | "not_contains" | "exists" | "is_empty" | "is_not_empty";
  value: string;
}

export interface IFlowBranch {
  id: string;
  logic: "AND" | "OR";
  conditions: IFlowCondition[];
  nextStepId: string;
}

export interface IFlowActionConfig {
  type:
    | "save_variable"
    | "create_booking"
    | "check_availability"
    | "cancel_booking"
    | "create_order"
    | "add_to_order"
    | "calculate_total"
    | "send_notification"
    | "handoff_human";
  config: Record<string, any>;
}

export interface IFlowValidation {
  required?: boolean;
  type?: "text" | "number" | "email" | "phone" | "date" | "time";
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  retryMessage?: string;
}

export interface IFlowStep {
  id: string;
  name: string;
  enabled: boolean;
  messageType: StepMessageType;
  messageText: string;
  mediaUrl?: string;
  mediaCaption?: string;
  buttons?: IFlowButton[];
  listButtonText?: string;
  listSectionTitle?: string;
  // Dynamic collection binding
  collectionSlug?: string;
  collectionFilterField?: string;
  collectionFilterVariable?: string;
  collectionTitleField?: string;
  collectionDescField?: string;
  // Input collection
  collectVariable?: string;
  validation?: IFlowValidation;
  // Actions & branching
  actions?: IFlowActionConfig[];
  branches?: IFlowBranch[];
  defaultNextStepId?: string;
  fallbackMessage?: string;
}

export interface IFlowSettings {
  entryStepId: string;
  triggerKeywords: string[];
  fallbackMessage: string;
  sessionTimeoutMinutes: number;
}

export interface IFlowDefinition extends Document {
  businessId: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  isActive: boolean;
  draftSteps: IFlowStep[];
  draftSettings: IFlowSettings;
  publishedVersionId?: mongoose.Types.ObjectId;
  publishedVersionNumber: number;
  createdAt: Date;
  updatedAt: Date;
}

const FlowDefinitionSchema: Schema = new Schema(
  {
    businessId: { type: Schema.Types.ObjectId, ref: "Business", required: true, index: true },
    name: { type: String, required: true, default: "Main WhatsApp Flow" },
    description: { type: String, default: "" },
    isActive: { type: Boolean, default: true, index: true },
    draftSteps: { type: [Schema.Types.Mixed], default: [] },
    draftSettings: {
      type: Schema.Types.Mixed,
      default: {
        entryStepId: "step_greeting",
        triggerKeywords: ["hi", "hello", "hey", "start", "menu", "restart", "help"],
        fallbackMessage: "Sorry, I didn't understand that. Type 'hi' to restart.",
        sessionTimeoutMinutes: 60
      }
    },
    publishedVersionId: { type: Schema.Types.ObjectId, ref: "FlowVersion" },
    publishedVersionNumber: { type: Number, default: 0 }
  },
  { timestamps: true }
);

FlowDefinitionSchema.index({ businessId: 1, isActive: 1 });

export const FlowDefinition =
  mongoose.models.FlowDefinition ||
  mongoose.model<IFlowDefinition>("FlowDefinition", FlowDefinitionSchema);

export default FlowDefinition;
