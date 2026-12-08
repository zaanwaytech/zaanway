import mongoose, { Schema, Document } from "mongoose";

export type OrderStatus = "pending" | "confirmed" | "processing" | "completed" | "cancelled";

export interface IOrder extends Document {
  businessId: mongoose.Types.ObjectId;
  orderId: string;
  customerPhone: string;
  customerName: string;
  productId: mongoose.Types.ObjectId;
  productName: string;
  categoryName?: string;
  quantity: number;
  unitLabel: string;
  unitPrice: number;
  totalAmount: number;
  selectedOptions?: Record<string, string>;
  status: OrderStatus;
  webhookMessageId?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const OrderSchema: Schema = new Schema(
  {
    businessId: { type: Schema.Types.ObjectId, ref: "Business", required: true, index: true },
    orderId: { type: String, required: true },
    customerPhone: { type: String, required: true, index: true },
    customerName: { type: String, default: "Customer" },
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    productName: { type: String, required: true },
    categoryName: { type: String, default: "" },
    quantity: { type: Number, required: true, min: 0.01 },
    unitLabel: { type: String, default: "unit" },
    unitPrice: { type: Number, required: true, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    selectedOptions: { type: Schema.Types.Mixed, default: {} },
    status: {
      type: String,
      enum: ["pending", "confirmed", "processing", "completed", "cancelled"],
      default: "confirmed",
      index: true
    },
    webhookMessageId: { type: String, index: true },
    notes: { type: String, default: "" }
  },
  { timestamps: true }
);

OrderSchema.index({ businessId: 1, orderId: 1 }, { unique: true });
OrderSchema.index({ businessId: 1, createdAt: -1 });
OrderSchema.index({ businessId: 1, webhookMessageId: 1 }, { sparse: true });

export const Order =
  mongoose.models.Order || mongoose.model<IOrder>("Order", OrderSchema);

export default Order;
