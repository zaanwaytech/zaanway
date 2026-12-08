import mongoose, { Schema, Document } from "mongoose";

export interface ISubscription extends Document {
  businessId: mongoose.Types.ObjectId;
  planId: "starter" | "plus" | "pro";
  status: "active" | "past_due" | "canceled" | "trialing";
  price: number;
  currency: string;
  maxPhoneConnections: number;
  monthlyMessageLimit: number;
  messagesUsed: number;
  maxProducts: number;
  maxCategories: number;
  maxImagesPerProduct: number;
  maxTotalImages: number;
  maxStorageBytes: number;
  billingCycleStart: Date;
  billingCycleEnd: Date;
  razorpaySubscriptionId?: string;
  razorpayPaymentId?: string;
  lastPaymentDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const SubscriptionSchema: Schema = new Schema(
  {
    businessId: { type: Schema.Types.ObjectId, ref: "Business", required: true, unique: true },
    planId: { type: String, enum: ["starter", "plus", "pro"], default: "starter" },
    status: { type: String, enum: ["active", "past_due", "canceled", "trialing"], default: "active" },
    price: { type: Number, default: 899 },
    currency: { type: String, default: "INR" },
    maxPhoneConnections: { type: Number, default: 1 },
    monthlyMessageLimit: { type: Number, default: 2500 },
    messagesUsed: { type: Number, default: 0 },
    maxProducts: { type: Number, default: 50 },
    maxCategories: { type: Number, default: 20 },
    maxImagesPerProduct: { type: Number, default: 5 },
    maxTotalImages: { type: Number, default: 150 },
    maxStorageBytes: { type: Number, default: 50 * 1024 * 1024 },
    billingCycleStart: { type: Date, default: Date.now },
    billingCycleEnd: {
      type: Date,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    },
    razorpaySubscriptionId: { type: String },
    razorpayPaymentId: { type: String },
    lastPaymentDate: { type: Date }
  },
  { timestamps: true }
);

SubscriptionSchema.index({ businessId: 1 }, { unique: true });
SubscriptionSchema.index({ status: 1 });
SubscriptionSchema.index({ billingCycleEnd: 1 });

export const Subscription =
  mongoose.models.Subscription || mongoose.model<ISubscription>("Subscription", SubscriptionSchema);
export default Subscription;
