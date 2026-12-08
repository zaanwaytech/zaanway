import mongoose from "mongoose";
import { Subscription } from "@/models/Subscription";
import { Product } from "@/models/Product";
import { ProductCategory } from "@/models/ProductCategory";

export interface EcommercePlanLimits {
  maxProducts: number;
  maxCategories: number;
  maxImagesPerProduct: number;
  maxTotalImages: number;
  maxStorageBytes: number;
}

export const DEFAULT_STARTER_ECOMMERCE_LIMITS: EcommercePlanLimits = {
  maxProducts: 50,
  maxCategories: 20,
  maxImagesPerProduct: 5,
  maxTotalImages: 150,
  maxStorageBytes: 50 * 1024 * 1024 // 50 MB
};

export async function getEcommerceLimits(
  businessId: string | mongoose.Types.ObjectId
): Promise<EcommercePlanLimits> {
  const bId = typeof businessId === "string" ? new mongoose.Types.ObjectId(businessId) : businessId;
  const sub = await Subscription.findOne({ businessId: bId }).lean();
  if (!sub) return DEFAULT_STARTER_ECOMMERCE_LIMITS;

  return {
    maxProducts: (sub as any).maxProducts || DEFAULT_STARTER_ECOMMERCE_LIMITS.maxProducts,
    maxCategories: (sub as any).maxCategories || DEFAULT_STARTER_ECOMMERCE_LIMITS.maxCategories,
    maxImagesPerProduct: (sub as any).maxImagesPerProduct || DEFAULT_STARTER_ECOMMERCE_LIMITS.maxImagesPerProduct,
    maxTotalImages: (sub as any).maxTotalImages || DEFAULT_STARTER_ECOMMERCE_LIMITS.maxTotalImages,
    maxStorageBytes: (sub as any).maxStorageBytes || DEFAULT_STARTER_ECOMMERCE_LIMITS.maxStorageBytes
  };
}

export async function getEcommerceUsage(
  businessId: string | mongoose.Types.ObjectId
): Promise<{
  productsCount: number;
  categoriesCount: number;
  totalImages: number;
  totalStorageBytes: number;
}> {
  const bId = typeof businessId === "string" ? new mongoose.Types.ObjectId(businessId) : businessId;
  const [productsCount, categoriesCount, products] = await Promise.all([
    Product.countDocuments({ businessId: bId }),
    ProductCategory.countDocuments({ businessId: bId }),
    Product.find({ businessId: bId }).select("images").lean()
  ]);

  let totalImages = 0;
  let totalStorageBytes = 0;
  for (const p of products as any[]) {
    const imgs = p.images || [];
    totalImages += imgs.length;
    for (const img of imgs) {
      totalStorageBytes += Number(img.sizeBytes || 0);
    }
  }

  return { productsCount, categoriesCount, totalImages, totalStorageBytes };
}
