import mongoose, { Schema, Document } from "mongoose";
import { IAutomationRule, CategoryItem, BUILT_IN_CATEGORIES } from "@/lib/categories-data";

export { BUILT_IN_CATEGORIES };
export type { IAutomationRule, CategoryItem };

export interface ICategory extends Document, CategoryItem {
  createdAt: Date;
  updatedAt: Date;
}

const CategorySchema: Schema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    label: { type: String, required: true },
    icon: { type: String, default: "✨" },
    desc: { type: String, default: "" },
    isCustom: { type: Boolean, default: false },
    defaultTemplate: {
      welcomeMessage: { type: String, default: "" },
      fallbackMessage: { type: String, default: "" },
      rules: { type: Array, default: [] }
    }
  },
  { timestamps: true }
);

CategorySchema.index({ slug: 1 });

export const Category =
  mongoose.models.Category || mongoose.model<ICategory>("Category", CategorySchema);

export default Category;
