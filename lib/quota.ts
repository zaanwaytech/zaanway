import { connectDB } from "@/lib/mongodb";
import { Business } from "@/models/Business";
import { Subscription } from "@/models/Subscription";
import mongoose from "mongoose";

export const STARTER_MONTHLY_LIMIT = 2500;

export interface QuotaCheckResult {
  allowed: boolean;
  messagesUsed: number;
  monthlyLimit: number;
  remaining: number;
  billingCycleEnd?: Date;
  reason?: "QUOTA_EXCEEDED" | "INACTIVE_SUBSCRIPTION" | "BUSINESS_NOT_FOUND";
}

/**
 * Concurrency-safe, atomic database-backed message quota reservation.
 * Enforces the ₹899 Starter package limit of exactly 2,500 messages per billing cycle.
 */
export async function checkAndReserveMessageQuota(
  businessId: string | mongoose.Types.ObjectId
): Promise<QuotaCheckResult> {
  await connectDB();

  const bId = typeof businessId === "string" ? new mongoose.Types.ObjectId(businessId) : businessId;

  // 1. Fetch current business & billing cycle
  const business = await Business.findById(bId);
  if (!business) {
    return {
      allowed: false,
      messagesUsed: 0,
      monthlyLimit: STARTER_MONTHLY_LIMIT,
      remaining: 0,
      reason: "BUSINESS_NOT_FOUND"
    };
  }

  // Check if billing cycle has expired, auto-reset if so
  const now = new Date();
  if (business.billingCycleEnd && now > new Date(business.billingCycleEnd)) {
    const newCycleStart = now;
    const newCycleEnd = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    business.messagesSentCount = 0;
    business.billingCycleStart = newCycleStart;
    business.billingCycleEnd = newCycleEnd;
    await business.save();

    await Subscription.findOneAndUpdate(
      { businessId: bId },
      {
        $set: {
          messagesUsed: 0,
          billingCycleStart: newCycleStart,
          billingCycleEnd: newCycleEnd
        }
      }
    );
  }

  const limit = business.maxFreeMessages || STARTER_MONTHLY_LIMIT;

  // 2. Atomic check and increment ($lt prevents concurrent race conditions)
  const updatedBusiness = await Business.findOneAndUpdate(
    {
      _id: bId,
      messagesSentCount: { $lt: limit }
    },
    {
      $inc: { messagesSentCount: 1 }
    },
    { new: true }
  );

  if (!updatedBusiness) {
    // Quota exhausted!
    const currentCount = business.messagesSentCount;
    return {
      allowed: false,
      messagesUsed: currentCount,
      monthlyLimit: limit,
      remaining: 0,
      billingCycleEnd: business.billingCycleEnd,
      reason: "QUOTA_EXCEEDED"
    };
  }

  // Also update Subscription record if exists
  await Subscription.findOneAndUpdate(
    { businessId: bId },
    { $inc: { messagesUsed: 1 } }
  );

  const used = updatedBusiness.messagesSentCount;
  return {
    allowed: true,
    messagesUsed: used,
    monthlyLimit: limit,
    remaining: Math.max(0, limit - used),
    billingCycleEnd: updatedBusiness.billingCycleEnd
  };
}

/**
 * Releases a reserved message quota if an outbound Meta Cloud API dispatch
 * definitively fails with a permanent error.
 */
export async function releaseReservedMessageQuota(
  businessId: string | mongoose.Types.ObjectId
): Promise<void> {
  try {
    await connectDB();
    const bId = typeof businessId === "string" ? new mongoose.Types.ObjectId(businessId) : businessId;
    await Business.findOneAndUpdate(
      { _id: bId, messagesSentCount: { $gt: 0 } },
      { $inc: { messagesSentCount: -1 } }
    );
    await Subscription.findOneAndUpdate(
      { businessId: bId, messagesUsed: { $gt: 0 } },
      { $inc: { messagesUsed: -1 } }
    );
  } catch (err) {
    console.warn("Failed to release reserved quota:", err);
  }
}
