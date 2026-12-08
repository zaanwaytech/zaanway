import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getAuthenticatedTenant } from "@/lib/tenant";
import { Product } from "@/models/Product";
import { getEcommerceLimits, getEcommerceUsage } from "@/lib/ecommerce-limits";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const tenant = await getAuthenticatedTenant(req);
    if (!tenant) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const categoryId = searchParams.get("categoryId");

    const filter: Record<string, any> = { businessId: tenant.businessId };
    if (categoryId) filter.categoryId = categoryId;

    const [products, limits, usage] = await Promise.all([
      Product.find(filter).sort({ sortOrder: 1, createdAt: 1 }).lean(),
      getEcommerceLimits(tenant.businessId),
      getEcommerceUsage(tenant.businessId)
    ]);

    return NextResponse.json({ success: true, products, limits, usage });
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
    const price = Number(body.price);

    if (!name) {
      return NextResponse.json({ success: false, error: "Product name is required" }, { status: 400 });
    }
    if (Number.isNaN(price) || price < 0) {
      return NextResponse.json({ success: false, error: "Valid product price is required" }, { status: 400 });
    }

    const [limits, usage] = await Promise.all([
      getEcommerceLimits(tenant.businessId),
      getEcommerceUsage(tenant.businessId)
    ]);

    if (usage.productsCount >= limits.maxProducts) {
      return NextResponse.json(
        {
          success: false,
          error: `Product limit reached (${limits.maxProducts} max on your current plan). Delete unused products or upgrade.`
        },
        { status: 403 }
      );
    }

    const images = Array.isArray(body.images) ? body.images.slice(0, limits.maxImagesPerProduct) : [];

    const product = await Product.create({
      businessId: tenant.businessId,
      categoryId: body.categoryId || undefined,
      name,
      description: String(body.description || "").trim(),
      price,
      pricingType: body.pricingType || "fixed",
      customPricingLabel: String(body.customPricingLabel || "").trim(),
      quantityPrompt: String(body.quantityPrompt || "").trim(),
      images,
      options: Array.isArray(body.options) ? body.options : [],
      inStock: body.inStock !== false,
      isActive: body.isActive !== false,
      sortOrder: Number(body.sortOrder ?? usage.productsCount),
      metaRetailerId: String(body.metaRetailerId || "").trim()
    });

    return NextResponse.json({ success: true, product }, { status: 201 });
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
      return NextResponse.json({ success: false, error: "Product ID is required" }, { status: 400 });
    }

    const limits = await getEcommerceLimits(tenant.businessId);
    const update: Record<string, any> = {};

    if (body.name !== undefined) update.name = String(body.name).trim();
    if (body.categoryId !== undefined) update.categoryId = body.categoryId || undefined;
    if (body.description !== undefined) update.description = String(body.description).trim();
    if (body.price !== undefined) {
      const price = Number(body.price);
      if (Number.isNaN(price) || price < 0) {
        return NextResponse.json({ success: false, error: "Valid price is required" }, { status: 400 });
      }
      update.price = price;
    }
    if (body.pricingType !== undefined) update.pricingType = body.pricingType;
    if (body.customPricingLabel !== undefined) update.customPricingLabel = String(body.customPricingLabel).trim();
    if (body.quantityPrompt !== undefined) update.quantityPrompt = String(body.quantityPrompt).trim();
    if (body.images !== undefined) {
      update.images = Array.isArray(body.images) ? body.images.slice(0, limits.maxImagesPerProduct) : [];
    }
    if (body.options !== undefined) update.options = Array.isArray(body.options) ? body.options : [];
    if (body.inStock !== undefined) update.inStock = Boolean(body.inStock);
    if (body.isActive !== undefined) update.isActive = Boolean(body.isActive);
    if (body.sortOrder !== undefined) update.sortOrder = Number(body.sortOrder);
    if (body.metaRetailerId !== undefined) update.metaRetailerId = String(body.metaRetailerId).trim();

    const product = await Product.findOneAndUpdate(
      { _id: id, businessId: tenant.businessId },
      { $set: update },
      { new: true }
    );

    if (!product) {
      return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, product });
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
      return NextResponse.json({ success: false, error: "Product ID is required" }, { status: 400 });
    }

    const deleted = await Product.findOneAndDelete({
      _id: id,
      businessId: tenant.businessId
    });

    if (!deleted) {
      return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
