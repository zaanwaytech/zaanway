import mongoose, { Schema, Document } from "mongoose";
import { IFlowStep, IFlowSettings } from "./FlowDefinition";

export interface IFlowVersion extends Document {
  flowId: mongoose.Types.ObjectId;
  businessId: mongoose.Types.ObjectId;
  versionNumber: number;
  steps: IFlowStep[];
  settings: IFlowSettings;
  publishedBy?: string;
  publishedAt: Date;
}

const FlowVersionSchema: Schema = new Schema(
  {
    flowId: { type: Schema.Types.ObjectId, ref: "FlowDefinition", required: true, index: true },
    businessId: { type: Schema.Types.ObjectId, ref: "Business", required: true, index: true },
    versionNumber: { type: Number, required: true },
    steps: { type: [Schema.Types.Mixed], default: [] },
    settings: { type: Schema.Types.Mixed, required: true },
    publishedBy: { type: String },
    publishedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

FlowVersionSchema.index({ flowId: 1, versionNumber: -1 });
FlowVersionSchema.index({ businessId: 1, flowId: 1 });

export const FlowVersion =
  mongoose.models.FlowVersion ||
  mongoose.model<IFlowVersion>("FlowVersion", FlowVersionSchema);

export default FlowVersion;
