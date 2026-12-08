import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getAuthenticatedTenant } from "@/lib/tenant";
import { ProductCategory } from "@/models/ProductCategory";
import { getEcommerceLimits, getEcommerceUsage } from "@/lib/ecommerce-limits";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || `cat-${Date.now()}`;
}

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const tenant = await getAuthenticatedTenant(req);
    if (!tenant) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const categories = await ProductCategory.find({ businessId: tenant.businessId })
      .sort({ sortOrder: 1, createdAt: 1 })
      .lean();

    return NextResponse.json({ success: true, categories });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const tenant = await getAuthenticatedTenant(req);
    if (!tenant) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const name = String(body.name || "").trim();
    if (!name) {
      return NextResponse.json({ success: false, error: "Category name is required" }, { status: 400 });
    }

    const [limits, usage] = await Promise.all([
      getEcommerceLimits(tenant.businessId),
      getEcommerceUsage(tenant.businessId)
    ]);

    if (usage.categoriesCount >= limits.maxCategories) {
      return NextResponse.json(
        {
          success: false,
          error: `Category limit reached (${limits.maxCategories} max on your current plan). Delete unused categories or upgrade.`
        },
        { status: 403 }
      );
    }

    let slug = slugify(name);
    const existing = await ProductCategory.findOne({ businessId: tenant.businessId, slug });
    if (existing) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const category = await ProductCategory.create({
      businessId: tenant.businessId,
      name,
      slug,
      description: String(body.description || "").trim(),
      sortOrder: Number(body.sortOrder ?? usage.categoriesCount),
      isActive: body.isActive !== false
    });

    return NextResponse.json({ success: true, category }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    await connectDB();
    const tenant = await getAuthenticatedTenant(req);
    if (!tenant) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const id = body._id || body.id;
    if (!id) {
      return NextResponse.json({ success: false, error: "Category ID is required" }, { status: 400 });
    }

    const update: Record<string, any> = {};
    if (body.name !== undefined) update.name = String(body.name).trim();
    if (body.description !== undefined) update.description = String(body.description).trim();
    if (body.sortOrder !== undefined) update.sortOrder = Number(body.sortOrder);
    if (body.isActive !== undefined) update.isActive = Boolean(body.isActive);

    const category = await ProductCategory.findOneAndUpdate(
      { _id: id, businessId: tenant.businessId },
      { $set: update },
      { new: true }
    );

    if (!category) {
      return NextResponse.json({ success: false, error: "Category not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, category });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await connectDB();
    const tenant = await getAuthenticatedTenant(req);
    if (!tenant) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, error: "Category ID is required" }, { status: 400 });
    }

    const deleted = await ProductCategory.findOneAndDelete({
      _id: id,
      businessId: tenant.businessId
    });

    if (!deleted) {
      return NextResponse.json({ success: false, error: "Category not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
