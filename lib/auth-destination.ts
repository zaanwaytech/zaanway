import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Business } from "@/models/Business";

export async function resolveAuthenticatedUserDestination(): Promise<"/login" | "/dashboard" | "/onboarding?plan=starter"> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return "/login";
  }

  await connectDB();
  const user = await User.findOne({ email: session.user.email.toLowerCase().trim() });

  if (user?.businessId) {
    const biz = await Business.findById(user.businessId).select("_id").lean();
    if (biz) {
      return "/dashboard";
    }
  }

  if (user?._id) {
    const ownedBiz = await Business.findOne({ ownerId: user._id }).select("_id").lean();
    if (ownedBiz) {
      if (!user.businessId) {
        user.businessId = (ownedBiz as { _id: any })._id;
        await user.save().catch(() => null);
      }
      return "/dashboard";
    }
  }

  return "/onboarding?plan=starter";
}
