import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import mongoose from "mongoose";

const ContactSchema = new mongoose.Schema({
  phone: String,
  name: String,
  category: String,
  tags: [String],
  totalBookings: { type: Number, default: 0 },
  lastActive: { type: Date, default: Date.now }
}, { timestamps: true });

const Contact = mongoose.models.Contact || mongoose.model("Contact", ContactSchema);

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const tag = searchParams.get("tag") || "";

    const query: any = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } }
      ];
    }
    if (tag) {
      query.tags = tag;
    }

    const contacts = await Contact.find(query).sort({ lastActive: -1 }).lean();

    const formatted = contacts.map((c: any) => ({
      id: c._id,
      name: c.name || `User +${c.phone?.slice(-4) || "0000"}`,
      email: `${c.phone}@whatsapp.user`,
      phone: `+${c.phone}`,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(c.name || "User")}&background=e0e7ff&color=4338ca`,
      tags: c.tags || ["WhatsApp Lead"],
      category: c.category || "clinic",
      totalBookings: c.totalBookings || 0,
      status: "Active",
      lastActive: c.lastActive ? new Date(c.lastActive).toLocaleDateString() : "Today"
    }));

    return NextResponse.json({ success: true, data: formatted, total: formatted.length });
  } catch (error: any) {
    console.error("Contacts GET error:", error);
    return NextResponse.json({ success: true, data: [], total: 0 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const { name, phone, tags = [] } = body;

    if (!phone) {
      return NextResponse.json({ success: false, error: "Phone number is required" }, { status: 400 });
    }

    const cleanPhone = String(phone).replace(/[^0-9]/g, "");

    const contact = await Contact.findOneAndUpdate(
      { phone: cleanPhone },
      {
        $set: {
          name: name || `Contact +${cleanPhone.slice(-4)}`,
          lastActive: new Date()
        },
        $addToSet: { tags: { $each: Array.isArray(tags) ? tags : [tags] } }
      },
      { upsert: true, new: true }
    );

    return NextResponse.json({ success: true, data: contact });
  } catch (error: any) {
    console.error("Contacts POST error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
