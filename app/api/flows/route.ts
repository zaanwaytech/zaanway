import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedTenant } from "@/lib/tenant";
import { FlowDefinition } from "@/models/FlowDefinition";
import { FlowVersion } from "@/models/FlowVersion";
import { ensureDefaultFlowForBusiness } from "@/lib/flow-migration";

export async function GET(req: NextRequest) {
  try {
    const tenant = await getAuthenticatedTenant(req);
    if (!tenant) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { flow } = await ensureDefaultFlowForBusiness(tenant.business);
    const versions = await FlowVersion.find({
      flowId: flow._id,
      businessId: tenant.businessId
    })
      .sort({ versionNumber: -1 })
      .limit(10)
      .lean();

    return NextResponse.json({
      success: true,
      flow,
      versions
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const tenant = await getAuthenticatedTenant(req);
    if (!tenant) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { name, draftSteps, draftSettings } = body;

    const flow = await FlowDefinition.findOne({
      businessId: tenant.businessId,
      isActive: true
    });

    if (!flow) {
      return NextResponse.json({ success: false, error: "Flow not found" }, { status: 404 });
    }

    if (name !== undefined) flow.name = name;
    if (Array.isArray(draftSteps)) flow.draftSteps = draftSteps;
    if (draftSettings) flow.draftSettings = draftSettings;

    await flow.save();

    return NextResponse.json({ success: true, flow });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
