import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import mongoose from "mongoose";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Business } from "@/models/Business";

export const dynamic = "force-dynamic";

export default async function AuthRedirectPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    redirect("/login");
  }

  await connectDB();
  const user = await User.findOne({ email: session.user.email.toLowerCase().trim() });

  if (user?.businessId) {
    const biz = await Business.findById(user.businessId).select("_id").lean();
    if (biz) {
      redirect("/dashboard");
    }
  }

  if (user?._id) {
    const ownedBiz = await Business.findOne({ ownerId: user._id }).select("_id").lean();
    if (ownedBiz) {
      redirect("/dashboard");
    }
  }

  // Fallback: if fixvil_business_id cookie exists from prior onboarding, link it to this user & go to /dashboard
  const cookieStore = await cookies();
  const bizCookie = cookieStore.get("fixvil_business_id")?.value;
  if (bizCookie && mongoose.isValidObjectId(bizCookie)) {
    const biz = await Business.findById(bizCookie).select("_id ownerId").lean();
    if (biz) {
      if (user && !user.businessId) {
        user.businessId = (biz as any)._id;
        await user.save().catch(() => null);
      }
      redirect("/dashboard");
    }
  }

  redirect("/onboarding?plan=starter");
}
