import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Category, BUILT_IN_CATEGORIES } from "@/models/Category";
import { getAuthenticatedTenant } from "@/lib/tenant";

export async function GET() {
  try {
    await connectDB();

    // Fetch custom categories from database
    const dbCategories = await Category.find().sort({ createdAt: 1 }).lean();

    // Map existing slugs in DB
    const dbSlugMap = new Map(dbCategories.map((c: any) => [c.slug, c]));

    // Merge built-in categories with any custom ones saved by users
    const allCategories: any[] = [];

    // First add built-ins (updating from DB if customized)
    for (const builtIn of BUILT_IN_CATEGORIES) {
      if (builtIn.slug === "other") continue; // keep "other" at the very end
      const existing = dbSlugMap.get(builtIn.slug);
      allCategories.push(existing || builtIn);
      dbSlugMap.delete(builtIn.slug);
    }

    // Next add custom user-created categories (e.g., Gym, Salon, Car Wash, etc.)
    for (const [slug, customCat] of dbSlugMap.entries()) {
      if (slug !== "other") {
        allCategories.push(customCat);
      }
    }

    // Finally append the "other" category
    const otherCat = dbSlugMap.get("other") || BUILT_IN_CATEGORIES.find((c) => c.slug === "other");
    if (otherCat) {
      allCategories.push(otherCat);
    }

    return NextResponse.json({
      success: true,
      data: allCategories
    });
  } catch (error: any) {
    console.error("Categories GET error:", error);
    return NextResponse.json({
      success: true,
      data: BUILT_IN_CATEGORIES
    });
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

    const { label, desc, icon } = body;
    if (!label || !label.trim()) {
      return NextResponse.json({ success: false, error: "Category label is required" }, { status: 400 });
    }

    const cleanLabel = label.trim();
    const slug = cleanLabel
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    // Check if category already exists
    let existing = await Category.findOne({ slug });
    if (existing) {
      return NextResponse.json({
        success: true,
        message: "Category already exists",
        data: existing
      });
    }

    // Auto-pick suitable icon if not provided
    const chosenIcon = icon || (cleanLabel.toLowerCase().includes("gym") ? "🏋️" :
      cleanLabel.toLowerCase().includes("salon") ? "💇" :
      cleanLabel.toLowerCase().includes("auto") ? "🚗" :
      cleanLabel.toLowerCase().includes("law") ? "⚖️" :
      cleanLabel.toLowerCase().includes("tech") ? "💻" :
      cleanLabel.toLowerCase().includes("real") ? "🏢" :
      cleanLabel.toLowerCase().includes("food") ? "🍽️" : "✨");

    const defaultTemplate = {
      welcomeMessage: `👋 Welcome to our ${cleanLabel} portal!\n\nWe provide 24/7 automated assistance.\n• Type *'services'* for our offerings.\n• Type *'timings'* for operational hours.\n• Type *'contact'* to reach an executive.`,
      fallbackMessage: `Thanks for contacting our ${cleanLabel} team! Our automated assistant is here 24/7. Type *'menu'* for options.`,
      rules: [
        {
          id: `${slug}_r1`,
          trigger: "services, menu, offerings, what do you do",
          replyText: `💼 ${cleanLabel} Services:\nWe offer premium customized services tailored to you. Reply with your query to get instant details!`,
          enabled: true
        },
        {
          id: `${slug}_r2`,
          trigger: "timings, hours, open, timing",
          replyText: `⏰ Working Hours:\n• Mon - Sat: 08:30 AM - 09:30 PM\n• Sunday: 09:00 AM - 02:00 PM\nOur WhatsApp automated portal is active 24/7.`,
          enabled: true
        },
        {
          id: `${slug}_r3`,
          trigger: "pricing, rates, cost, fee",
          replyText: `💳 Pricing & Rates:\nAffordable packages available. Reply *'quote'* to receive our complete pricing catalog directly on WhatsApp.`,
          enabled: true
        }
      ]
    };

    const newCategory = await Category.create({
      slug,
      label: cleanLabel,
      icon: chosenIcon,
      desc: desc?.trim() || `${cleanLabel} appointments, inquiries & automated client updates`,
      isCustom: true,
      defaultTemplate
    });

    return NextResponse.json({
      success: true,
      message: `Category '${cleanLabel}' created successfully!`,
      data: newCategory
    });
  } catch (error: any) {
    console.error("Categories POST error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

