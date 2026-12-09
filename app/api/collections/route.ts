import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedTenant } from "@/lib/tenant";
import { DynamicCollection } from "@/models/DynamicCollection";
import { DynamicCollectionItem } from "@/models/DynamicCollectionItem";

export async function GET(req: NextRequest) {
  try {
    const tenant = await getAuthenticatedTenant(req);
    if (!tenant) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const collections = await DynamicCollection.find({ businessId: tenant.businessId }).lean();
    const items = await DynamicCollectionItem.find({ businessId: tenant.businessId })
      .sort({ sortOrder: 1, createdAt: 1 })
      .lean();

    return NextResponse.json({ success: true, collections, items });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const tenant = await getAuthenticatedTenant(req);
    if (!tenant) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { type } = body;

    if (type === "collection") {
      const slug = (body.slug || body.name || "collection")
        .toLowerCase()
        .replace(/[^a-z0-9_]+/g, "_");
      const collection = await DynamicCollection.create({
        businessId: tenant.businessId,
        slug,
        name: body.name,
        description: body.description || "",
        fields: body.fields || [
          { key: "name", label: "Name", type: "text", required: true },
          { key: "price", label: "Price", type: "number" },
          { key: "description", label: "Description", type: "text" }
        ]
      });
      return NextResponse.json({ success: true, collection });
    }

    if (type === "item") {
      const collection = await DynamicCollection.findOne({
        _id: body.collectionId,
        businessId: tenant.businessId
      });
      if (!collection) {
        return NextResponse.json({ success: false, error: "Collection not found" }, { status: 404 });
      }
      const item = await DynamicCollectionItem.create({
        businessId: tenant.businessId,
        collectionId: collection._id,
        data: body.data || {},
        imageUrl: body.imageUrl,
        isActive: body.isActive !== false
      });
      return NextResponse.json({ success: true, item });
    }

    return NextResponse.json({ success: false, error: "Invalid request type" }, { status: 400 });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const tenant = await getAuthenticatedTenant(req);
    if (!tenant) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const kind = searchParams.get("kind") || "item";

    if (!id) {
      return NextResponse.json({ success: false, error: "Missing id" }, { status: 400 });
    }

    if (kind === "collection") {
      await DynamicCollection.deleteOne({ _id: id, businessId: tenant.businessId });
      await DynamicCollectionItem.deleteMany({ collectionId: id, businessId: tenant.businessId });
    } else {
      await DynamicCollectionItem.deleteOne({ _id: id, businessId: tenant.businessId });
    }

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
