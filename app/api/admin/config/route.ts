import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

export interface PricingPlanConfig {
  id: string;
  name: string;
  description: string;
  priceMonthly: string;
  priceYearly: string;
  features: string[];
  buttonText: string;
  popular: boolean;
}

export interface TutorialConfig {
  number: number;
  title: string;
  duration: string;
  videoUrl: string;
  description: string;
  highlights: string[];
}

export interface SiteConfigData {
  pricingPlans: PricingPlanConfig[];
  tutorials: TutorialConfig[];
}

const DEFAULT_PLANS: PricingPlanConfig[] = [
  {
    id: "starter",
    name: "Starter",
    description: "Perfect for small businesses just getting started.",
    priceMonthly: "499",
    priceYearly: "719",
    features: [
      "One WhatsApp or Instagram",
      "2500+ free messages",
      "Basic Chatbots",
      "Dedicated Customer Dashboard",
      "Full Analytics & Insights",
      "Client's Own WhatsApp Number",
      "24/7 Customer Support",
    ],
    buttonText: "Start Free Trial",
    popular: false,
  },
  {
    id: "plus",
    name: "Plus",
    description: "For businesses needing multi-channel automation, billing & AI power.",
    priceMonthly: "1,899",
    priceYearly: "1,519",
    features: [
      "Both WhatsApp & Instagram",
      "Unlimited Messages (3,499+ Free Messages)",
      "Access to Chatbots",
      "Access to Dashboard & Analytics",
      "AI Customer Support",
      "Billing System",
      "Client's Own WhatsApp Number",
      "24/7 Customer Support",
    ],
    buttonText: "Start Free Trial",
    popular: true,
  },
  {
    id: "pro",
    name: "Pro",
    description: "For businesses looking to scale with complete AI automation & inventory intelligence.",
    priceMonthly: "4,999",
    priceYearly: "3,999",
    features: [
      "Unlimited Messages (5,499+ Free Messages)",
      "Complete Access to Chatbots",
      "Customer Support Calling (Multiple Languages)",
      "AI Customer Support",
      "Complete AI Automation",
      "Billing, Stock, Low Stock Warning & Dead Stock Alerts",
      "Lead Conversion System",
    ],
    buttonText: "Start Free Trial",
    popular: false,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "For large businesses with custom needs.",
    priceMonthly: "Custom",
    priceYearly: "Custom",
    features: [
      "Unlimited Contacts",
      "Unlimited WhatsApp Numbers",
      "Custom Automations",
      "Advanced Integrations",
      "Dedicated Account Manager",
      "24/7 Premium Support",
    ],
    buttonText: "Contact Sales",
    popular: false,
  },
];

const DEFAULT_TUTORIALS: TutorialConfig[] = [
  {
    number: 1,
    title: "How to Access & Navigate Dashboard",
    duration: "3 min",
    videoUrl: "https://www.youtube.com/embed/rjnkfhKQFIo",
    description:
      "Learn how to log in, view Today's Orders first, check real-time notifications from the bell icon, and access your profile & settings.",
    highlights: [
      "Log in with Google from the Fixvil login popup",
      "Monitor Today's Orders and live revenue cards",
      "Use the sidebar to switch between Inbox, Automation, and Settings",
    ],
  },
  {
    number: 2,
    title: "Onboarding & Connect WhatsApp with Meta",
    duration: "4 min",
    videoUrl: "https://www.youtube.com/embed/rjnkfhKQFIo",
    description:
      "Select your plan, enter your business category and details, and connect your WhatsApp Business number using Meta.",
    highlights: [
      "Choose your business category (Clinic, Turf, Institution, etc.)",
      "Click Connect WhatsApp with Meta in Step 2",
      "Verify your number is active in the dashboard",
    ],
  },
  {
    number: 3,
    title: "Setting Up Offerings & Product Catalog",
    duration: "5 min",
    videoUrl: "https://www.youtube.com/embed/rjnkfhKQFIo",
    description:
      "Add your doctors, turf time slots, courses, or products in Dashboard -> Automation so your bot automatically syncs with them.",
    highlights: [
      "Open Dashboard -> Automation -> Offerings tab",
      "Add items with pricing, timings, and descriptions",
      "Changes sync automatically with your WhatsApp bot",
    ],
  },
  {
    number: 4,
    title: "Building Reply Messages & Bot Flow",
    duration: "6 min",
    videoUrl: "https://www.youtube.com/embed/rjnkfhKQFIo",
    description:
      "Set trigger keywords, customize your auto-greeting, add numbered menu buttons, and configure Quick Text Reply or Guided Questions & Receipt.",
    highlights: [
      "Set comma-separated trigger words (e.g. hi, hello)",
      "Customize your greeting message and menu options",
      "Preview every interaction in the Live Preview phone",
    ],
  },
  {
    number: 5,
    title: "Live Bot Test & Managing Team Inbox",
    duration: "4 min",
    videoUrl: "https://www.youtube.com/embed/rjnkfhKQFIo",
    description:
      "Test your complete WhatsApp bot in the Live Bot Test tab and manage real customer conversations in the Team Inbox.",
    highlights: [
      "Simulate incoming customer messages in Live Bot Test",
      "Review real-time customer chats in Team Inbox",
      "Take over from the bot anytime for manual replies",
    ],
  },
];

const CONFIG_PATH = path.join(process.cwd(), "data", "site-config.json");

async function readConfig(): Promise<SiteConfigData> {
  try {
    const raw = await fs.readFile(CONFIG_PATH, "utf-8");
    const parsed = JSON.parse(raw);
    return {
      pricingPlans: Array.isArray(parsed.pricingPlans) && parsed.pricingPlans.length > 0 ? parsed.pricingPlans : DEFAULT_PLANS,
      tutorials: Array.isArray(parsed.tutorials) && parsed.tutorials.length > 0 ? parsed.tutorials : DEFAULT_TUTORIALS,
    };
  } catch {
    return { pricingPlans: DEFAULT_PLANS, tutorials: DEFAULT_TUTORIALS };
  }
}

export async function GET() {
  const config = await readConfig();
  return NextResponse.json({ success: true, data: config });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const current = await readConfig();
    const updated: SiteConfigData = {
      pricingPlans: Array.isArray(body.pricingPlans) ? body.pricingPlans : current.pricingPlans,
      tutorials: Array.isArray(body.tutorials) ? body.tutorials : current.tutorials,
    };

    await fs.mkdir(path.dirname(CONFIG_PATH), { recursive: true });
    await fs.writeFile(CONFIG_PATH, JSON.stringify(updated, null, 2), "utf-8");

    return NextResponse.json({ success: true, data: updated });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to save config" },
      { status: 500 }
    );
  }
}
