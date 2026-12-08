import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import crypto from "crypto";
import { connectDB } from "@/lib/mongodb";
import { getAuthenticatedTenant } from "@/lib/tenant";
import { getEcommerceLimits, getEcommerceUsage } from "@/lib/ecommerce-limits";

const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp"
};
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const tenant = await getAuthenticatedTenant(req);
    if (!tenant) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ success: false, error: "No image file provided" }, { status: 400 });
    }

    const ext = ALLOWED_MIME_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        { success: false, error: "Invalid image format. Allowed: JPG, PNG, WEBP." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { success: false, error: "Image exceeds 5 MB maximum size limit." },
        { status: 400 }
      );
    }

    const [limits, usage] = await Promise.all([
      getEcommerceLimits(tenant.businessId),
      getEcommerceUsage(tenant.businessId)
    ]);

    if (usage.totalImages >= limits.maxTotalImages) {
      return NextResponse.json(
        {
          success: false,
          error: `Image limit reached (${limits.maxTotalImages} images max on your plan). Delete unused images first.`
        },
        { status: 403 }
      );
    }

    if (usage.totalStorageBytes + file.size > limits.maxStorageBytes) {
      return NextResponse.json(
        {
          success: false,
          error: "Storage quota exceeded for your current plan. Delete unused images or upgrade."
        },
        { status: 403 }
      );
    }

    const businessIdStr = tenant.businessId.toString();
    const uploadDir = path.join(process.cwd(), "public", "uploads", "ecommerce", businessIdStr);
    await fs.mkdir(uploadDir, { recursive: true });

    const filename = `${crypto.randomUUID()}.${ext}`;
    const filePath = path.join(uploadDir, filename);
    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(filePath, buffer);

    const publicPath = `/uploads/ecommerce/${businessIdStr}/${filename}`;
    const baseUrl = (process.env.NEXTAUTH_URL || req.nextUrl.origin).replace(/\/+$/, "");
    const url = `${baseUrl}${publicPath}`;

    return NextResponse.json({
      success: true,
      image: {
        url,
        publicPath,
        sizeBytes: file.size,
        mimeType: file.type
      }
    });
  } catch (error: any) {
    console.error("Image upload error:", error);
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
    const publicPath = searchParams.get("publicPath") || "";
    const businessIdStr = tenant.businessId.toString();
    const expectedPrefix = `/uploads/ecommerce/${businessIdStr}/`;

    if (!publicPath.startsWith(expectedPrefix) || publicPath.includes("..")) {
      return NextResponse.json({ success: false, error: "Forbidden image path" }, { status: 403 });
    }

    const fullPath = path.join(process.cwd(), "public", publicPath.replace(/^\/+/, ""));
    await fs.unlink(fullPath).catch(() => null);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
