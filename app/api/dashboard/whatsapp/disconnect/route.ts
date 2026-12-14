import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Business } from "@/models/Business";
import { getAuthenticatedTenant } from "@/lib/tenant";

export async function POST(req: NextRequest) {
  try {
    const tenant = await getAuthenticatedTenant(req);
    if (!tenant) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }
    await connectDB();

    const business = await Business.findById(tenant.businessId);

    if (!business) {
      return NextResponse.json({ success: false, error: "No active business found" }, { status: 404 });
    }

    const previousNumber = business.phone;

    business.phone = "";
    business.phoneNumberId = "";
    business.wabaId = "";
    business.accessToken = "";
    business.automationActive = false;

    await business.save();

    console.log(`🔌 Disconnected WhatsApp number: ${previousNumber}`);

    return NextResponse.json({
      success: true,
      message: `WhatsApp number ${previousNumber || ""} disconnected successfully`,
      data: {
        isConnected: false,
        phone: "",
        phoneNumberId: ""
      }
    });
  } catch (error: any) {
    console.error("WhatsApp disconnect error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
