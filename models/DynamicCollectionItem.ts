import mongoose, { Schema, Document } from "mongoose";

export interface IDynamicCollectionItem extends Document {
  businessId: mongoose.Types.ObjectId;
  collectionId: mongoose.Types.ObjectId;
  data: Record<string, any>;
  imageUrl?: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const DynamicCollectionItemSchema: Schema = new Schema(
  {
    businessId: { type: Schema.Types.ObjectId, ref: "Business", required: true, index: true },
    collectionId: { type: Schema.Types.ObjectId, ref: "DynamicCollection", required: true, index: true },
    data: { type: Schema.Types.Mixed, default: {} },
    imageUrl: { type: String },
    isActive: { type: Boolean, default: true, index: true },
    sortOrder: { type: Number, default: 0 }
  },
  { timestamps: true }
);

DynamicCollectionItemSchema.index({ businessId: 1, collectionId: 1, isActive: 1 });

export const DynamicCollectionItem =
  mongoose.models.DynamicCollectionItem ||
  mongoose.model<IDynamicCollectionItem>("DynamicCollectionItem", DynamicCollectionItemSchema);

export default DynamicCollectionItem;
