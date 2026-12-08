import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { connectDB } from "@/lib/mongodb";
import { getAuthenticatedTenant } from "@/lib/tenant";
import { getEcommerceLimits, getEcommerceUsage } from "@/lib/ecommerce-limits";

const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

function getCloudinaryConfig() {
  return {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || "h6qajmxe",
    apiKey: process.env.CLOUDINARY_API_KEY || "563672477599887",
    apiSecret: process.env.CLOUDINARY_API_SECRET || "vXS36dQWlTLcn2tLcGVEf2knfhs"
  };
}

function signCloudinaryParams(params: Record<string, string | number>, apiSecret: string): string {
  const sorted = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return crypto.createHash("sha1").update(sorted + apiSecret).digest("hex");
}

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

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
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

    const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
    const businessIdStr = tenant.businessId.toString();
    const folder = `fixvil/ecommerce/${businessIdStr}`;
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = signCloudinaryParams({ folder, timestamp }, apiSecret);

    const cloudForm = new FormData();
    cloudForm.append("file", file);
    cloudForm.append("api_key", apiKey);
    cloudForm.append("timestamp", String(timestamp));
    cloudForm.append("folder", folder);
    cloudForm.append("signature", signature);

    const cloudRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: "POST",
      body: cloudForm
    });

    const cloudJson = await cloudRes.json();
    if (!cloudRes.ok || !cloudJson.secure_url) {
      return NextResponse.json(
        { success: false, error: cloudJson.error?.message || "Cloudinary upload failed" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      image: {
        url: cloudJson.secure_url,
        publicPath: cloudJson.public_id,
        sizeBytes: cloudJson.bytes || file.size,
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
    const expectedPrefix = `fixvil/ecommerce/${businessIdStr}/`;

    if (!publicPath.startsWith(expectedPrefix)) {
      return NextResponse.json({ success: false, error: "Forbidden image path" }, { status: 403 });
    }

    const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = signCloudinaryParams({ public_id: publicPath, timestamp }, apiSecret);

    const cloudForm = new FormData();
    cloudForm.append("public_id", publicPath);
    cloudForm.append("api_key", apiKey);
    cloudForm.append("timestamp", String(timestamp));
    cloudForm.append("signature", signature);

    await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`, {
      method: "POST",
      body: cloudForm
    }).catch(() => null);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
