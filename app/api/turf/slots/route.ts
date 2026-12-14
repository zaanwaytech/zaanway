import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { TurfSlot } from "@/models/TurfSlot";
import { getAuthenticatedTenant } from "@/lib/tenant";

export async function GET(req: NextRequest) {
  try {
    const tenant = await getAuthenticatedTenant(req);
    if (!tenant) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }
    await connectDB();
    let slots = await TurfSlot.find({ businessId: tenant.businessId }).sort({ slotTime: 1 }).lean();
    if (slots.length === 0) {
      slots = await TurfSlot.create([
        { businessId: tenant.businessId, pitchName: "Pitch 1 (7v7)", slotTime: "06:00 PM - 07:00 PM", label: "Evening Match", price: 1200, isActive: true },
        { businessId: tenant.businessId, pitchName: "Pitch 1 (7v7)", slotTime: "07:00 PM - 08:00 PM", label: "Night Floodlight", price: 1400, isActive: true },
        { businessId: tenant.businessId, pitchName: "Pitch 2 (5v5)", slotTime: "08:00 PM - 09:00 PM", label: "Prime Slot", price: 1000, isActive: true },
        { businessId: tenant.businessId, pitchName: "Pitch 2 (5v5)", slotTime: "09:00 PM - 10:00 PM", label: "Late Night", price: 1000, isActive: true }
      ]);
    }
    return NextResponse.json({ success: true, data: slots });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const tenant = await getAuthenticatedTenant(req);
    if (!tenant) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }
    await connectDB();
    const body = await req.json();
    const { pitchName, slotTime, price, label } = body;

    if (!slotTime || !slotTime.trim()) {
      return NextResponse.json({ success: false, error: "Slot time is required (e.g. 06:00 PM - 07:00 PM)" }, { status: 400 });
    }

    const slot = await TurfSlot.create({
      businessId: tenant.businessId,
      pitchName: pitchName?.trim() || "Main Pitch (7v7)",
      slotTime: slotTime.trim(),
      label: label?.trim() || "Standard Match",
      price: Number(price) || 1200,
      isActive: true
    });

    return NextResponse.json({ success: true, data: slot });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const tenant = await getAuthenticatedTenant(req);
    if (!tenant) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }
    await connectDB();
    const body = await req.json();
    const { id, _id, pitchName, slotTime, price, label } = body;
    const targetId = id || _id;

    if (!targetId) {
      return NextResponse.json({ success: false, error: "Slot ID is required" }, { status: 400 });
    }

    const updated = await TurfSlot.findOneAndUpdate(
      { _id: targetId, businessId: tenant.businessId },
      {
        ...(pitchName && { pitchName: pitchName.trim() }),
        ...(slotTime && { slotTime: slotTime.trim() }),
        ...(label && { label: label.trim() }),
        ...(price !== undefined && { price: Number(price) || 1200 }),
      },
      { new: true }
    );

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const tenant = await getAuthenticatedTenant(req);
    if (!tenant) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }
    await connectDB();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ success: false, error: "ID required" }, { status: 400 });

    await TurfSlot.findOneAndDelete({ _id: id, businessId: tenant.businessId });
    return NextResponse.json({ success: true, message: "Turf slot deleted successfully" });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
