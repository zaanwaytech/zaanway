import { NextRequest } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Business, IBusiness } from "@/models/Business";
import mongoose from "mongoose";

export interface TenantContext {
  userId: string;
  userEmail: string;
  role: string;
  business: IBusiness;
  businessId: mongoose.Types.ObjectId;
}

/**
 * Resolves the authenticated business tenant for any incoming API request.
 * Enforces strict multi-tenant boundary:
 * 1. Checks NextAuth session JWT/cookie.
 * 2. Matches User -> Business relationship.
 * 3. Falls back to businessId in cookie or token if specifically validated.
 * 4. Ensures Client A can never access Client B's tenant records.
 */
export async function getAuthenticatedTenant(
  req?: NextRequest
): Promise<TenantContext | null> {
  await connectDB();

  let sessionUser: any = null;

  try {
    const session = await getServerSession(authOptions);
    if (session?.user) {
      sessionUser = session.user;
    }
  } catch (err) {
    console.warn("getServerSession warning:", err);
  }

  // 1. Look up by authenticated session
  if (sessionUser?.email) {
    const user = await User.findOne({ email: sessionUser.email.toLowerCase() });
    if (user && user.businessId) {
      const business = await Business.findById(user.businessId);
      if (business) {
        return {
          userId: user._id.toString(),
          userEmail: user.email,
          role: user.role || "client",
          business,
          businessId: business._id as mongoose.Types.ObjectId
        };
      }
    }

    // If user has no businessId yet, look for business owned by user
    if (user) {
      const business = await Business.findOne({ ownerId: user._id });
      if (business) {
        user.businessId = business._id as mongoose.Types.ObjectId;
        await user.save();
        return {
          userId: user._id.toString(),
          userEmail: user.email,
          role: user.role || "client",
          business,
          businessId: business._id as mongoose.Types.ObjectId
        };
      }
    }
  }

  // 2. Do NOT fall back to unauthenticated browser cookies (fixvil_business_id / fixvil_phone)
  // as they can be forged or leak across user sessions.
  void req;

  return null;
}
