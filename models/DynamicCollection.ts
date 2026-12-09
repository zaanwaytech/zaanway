import mongoose, { Schema, Document } from "mongoose";

export interface ICollectionField {
  key: string;
  label: string;
  type: "text" | "number" | "boolean" | "image" | "date" | "time";
  required?: boolean;
}

export interface IDynamicCollection extends Document {
  businessId: mongoose.Types.ObjectId;
  slug: string;
  name: string;
  description?: string;
  fields: ICollectionField[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const DynamicCollectionSchema: Schema = new Schema(
  {
    businessId: { type: Schema.Types.ObjectId, ref: "Business", required: true, index: true },
    slug: { type: String, required: true },
    name: { type: String, required: true },
    description: { type: String, default: "" },
    fields: { type: [Schema.Types.Mixed], default: [] },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

DynamicCollectionSchema.index({ businessId: 1, slug: 1 }, { unique: true });

export const DynamicCollection =
  mongoose.models.DynamicCollection ||
  mongoose.model<IDynamicCollection>("DynamicCollection", DynamicCollectionSchema);

export default DynamicCollection;
