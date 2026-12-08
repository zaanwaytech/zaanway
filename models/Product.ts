import mongoose, { Schema, Document } from "mongoose";

export type PricingType = "fixed" | "per_kg" | "per_unit" | "per_quantity" | "custom";

export interface IProductImage {
  url: string;
  publicPath: string;
  sizeBytes: number;
  mimeType: string;
}

export interface IProductOption {
  name: string;
  values: string[];
  required?: boolean;
}

export interface IProduct extends Document {
  businessId: mongoose.Types.ObjectId;
  categoryId?: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  price: number;
  pricingType: PricingType;
  customPricingLabel?: string;
  quantityPrompt?: string;
  images: IProductImage[];
  options: IProductOption[];
  inStock: boolean;
  isActive: boolean;
  sortOrder: number;
  metaRetailerId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema: Schema = new Schema(
  {
    businessId: { type: Schema.Types.ObjectId, ref: "Business", required: true, index: true },
    categoryId: { type: Schema.Types.ObjectId, ref: "ProductCategory", index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    pricingType: {
      type: String,
      enum: ["fixed", "per_kg", "per_unit", "per_quantity", "custom"],
      default: "fixed"
    },
    customPricingLabel: { type: String, default: "" },
    quantityPrompt: { type: String, default: "" },
    images: {
      type: [
        {
          url: { type: String, required: true },
          publicPath: { type: String, required: true },
          sizeBytes: { type: Number, default: 0 },
          mimeType: { type: String, default: "image/jpeg" }
        }
      ],
      default: []
    },
    options: {
      type: [
        {
          name: { type: String, required: true },
          values: { type: [String], default: [] },
          required: { type: Boolean, default: true }
        }
      ],
      default: []
    },
    inStock: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true, index: true },
    sortOrder: { type: Number, default: 0 },
    metaRetailerId: { type: String, default: "" }
  },
  { timestamps: true }
);

ProductSchema.index({ businessId: 1, categoryId: 1, isActive: 1, sortOrder: 1 });

export const Product =
  mongoose.models.Product || mongoose.model<IProduct>("Product", ProductSchema);

export default Product;
