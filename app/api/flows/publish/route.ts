import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedTenant } from "@/lib/tenant";
import { FlowDefinition } from "@/models/FlowDefinition";
import { FlowVersion } from "@/models/FlowVersion";

export async function POST(req: NextRequest) {
  try {
    const tenant = await getAuthenticatedTenant(req);
    if (!tenant) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const { action, rollbackVersionNumber } = body;

    const flow = await FlowDefinition.findOne({
      businessId: tenant.businessId,
      isActive: true
    });

    if (!flow) {
      return NextResponse.json({ success: false, error: "Flow not found" }, { status: 404 });
    }

    if (action === "rollback" && typeof rollbackVersionNumber === "number") {
      const targetVersion = await FlowVersion.findOne({
        flowId: flow._id,
        businessId: tenant.businessId,
        versionNumber: rollbackVersionNumber
      });

      if (!targetVersion) {
        return NextResponse.json({ success: false, error: "Target version not found" }, { status: 404 });
      }

      flow.publishedVersionId = targetVersion._id;
      flow.publishedVersionNumber = targetVersion.versionNumber;
      flow.draftSteps = targetVersion.steps;
      flow.draftSettings = targetVersion.settings;
      await flow.save();

      return NextResponse.json({ success: true, flow, version: targetVersion });
    }

    // Validate before publishing
    const steps = flow.draftSteps || [];
    if (steps.length === 0) {
      return NextResponse.json({ success: false, error: "Cannot publish an empty flow" }, { status: 400 });
    }

    const stepIds = new Set(steps.map((s: any) => s.id));
    const entryId = flow.draftSettings?.entryStepId;
    if (!entryId || !stepIds.has(entryId)) {
      return NextResponse.json(
        { success: false, error: "Entry step ID is missing or invalid" },
        { status: 400 }
      );
    }

    const nextVersionNum = (flow.publishedVersionNumber || 0) + 1;
    const version = await FlowVersion.create({
      flowId: flow._id,
      businessId: tenant.businessId,
      versionNumber: nextVersionNum,
      steps: flow.draftSteps,
      settings: flow.draftSettings,
      publishedBy: tenant.userEmail,
      publishedAt: new Date()
    });

    flow.publishedVersionId = version._id;
    flow.publishedVersionNumber = nextVersionNum;
    await flow.save();

    return NextResponse.json({ success: true, flow, version });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
