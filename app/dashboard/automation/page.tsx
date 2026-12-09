"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import FlowBuilderPanel from "@/components/FlowBuilderPanel";
import {
  Bot,
  Zap,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Save,
  Send,
  MessageSquare,
  Smartphone,
  ShieldCheck,
  Link2,
  Activity,
  ArrowRight,
  ArrowLeft,
  ArrowDown,
  Clock,
  User,
  Stethoscope,
  Trophy,
  Calendar,
  DollarSign,
  Layers,
  Sparkles,
  Info,
  ShoppingBag,
  GraduationCap,
  Building2,
  UtensilsCrossed,
  Dumbbell,
  Tag,
  Check,
  RotateCw,
  FolderPlus,
  Pencil,
  MoreHorizontal,
  Gift,
  Star,
  ChevronDown,
  X
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { BUILT_IN_CATEGORIES } from "@/lib/categories-data";
import InstitutionFlowChat, { FlowChatData } from "@/components/automation/InstitutionFlowChat";
import EcommerceCatalogManager from "@/components/automation/EcommerceCatalogManager";
import DashboardTour, { TourStep } from "@/components/dashboard/DashboardTour";

const AUTOMATION_TOUR_STEPS: TourStep[] = [
  {
    id: "auto-welcome",
    badge: "Automation Walkthrough",
    title: "Build Your WhatsApp Bot",
    description:
      "Configure your business offerings, automated greeting menus, and guided booking flows—all without writing any code.",
  },
  {
    id: "auto-offerings",
    targetSelector: '[data-tour="auto-tab-offerings"]',
    badge: "Step 2 of 5 · Offerings",
    title: "1. Manage Offerings & Catalog",
    description:
      "Start in the Offerings tab to add your doctors, turf slots, courses, or services. Your bot automatically syncs with these items.",
  },
  {
    id: "auto-reply-messages",
    targetSelector: '[data-tour="auto-tab-messages"]',
    badge: "Step 3 of 5 · Reply Messages",
    title: "2. Reply Messages & Flow Builder",
    description:
      "Switch to the Reply Messages tab to set trigger keywords (e.g. hi, hello), customize your greeting message, and configure what happens for each menu button.",
  },
  {
    id: "auto-live-preview",
    targetSelector: '[data-tour="auto-tab-test"]',
    badge: "Step 4 of 5 · Live Bot Test",
    title: "3. Live Bot Test & Simulator",
    description:
      "Use the Live Bot Test tab (or the Live Preview phone inside Reply Messages) to test your greeting, tap menu buttons, and verify guided questions in real time.",
  },
  {
    id: "auto-save",
    badge: "Step 5 of 5 · Publish",
    title: "4. Save & Go Live",
    description:
      "Click 'Save Automation Flow' whenever you make changes so your live WhatsApp bot updates immediately.",
  },
];

interface AutomationRule {
  id: string;
  trigger: string;
  replyText: string;
  enabled: boolean;
}

interface TurfSlotItem {
  _id: string;
  pitchName: string;
  slotTime: string;
  label: string;
  price: number;
  isActive: boolean;
}

interface DoctorItem {
  _id: string;
  name: string;
  specialty: string;
  timings: string;
  timeSlots: string[];
  fee: number;
  isActive: boolean;
}

interface WorkflowItem {
  id: string;
  key: "welcome" | "reminder" | "autoreply" | "offers" | "feedback" | "industry" | "custom";
  name: string;
  description: string;
  iconType: "whatsapp" | "calendar" | "zap" | "gift" | "star" | "industry";
  iconBg: string;
  iconColor: string;
  enabled: boolean;
  status: "active" | "paused" | "draft";
}

export interface CustomSectionField {
  id: string;
  label: string;
  placeholder: string;
  isDefault?: boolean;
}

export interface CustomSectionItem {
  id: string;
  title: string;
  subtitle: string;
  detail: string;
  price: string;
  extraFields?: { label: string; value: string }[];
}

export interface CustomSectionBlock {
  id: string;
  title: string;
  subtitle?: string;
  fields: CustomSectionField[];
  items: CustomSectionItem[];
}

const SECTION_TEMPLATES = [
  {
    key: "location",
    icon: "📍",
    title: "Office Locations",
    subtitle: "Addresses, Google Maps & Directions",
    fields: [
      { id: "title", label: "Office / Branch Name", placeholder: "e.g. Main Campus / City Center", isDefault: true },
      { id: "subtitle", label: "City / Location Area", placeholder: "e.g. Calicut / Mavoor Road", isDefault: true },
      { id: "detail", label: "Full Address & Google Maps Link", placeholder: "e.g. 2nd Floor, City Center. https://maps.app.goo.gl/fixvil", isDefault: true },
      { id: "price", label: "Contact & Operating Hours", placeholder: "e.g. Mon-Sat 9AM-7PM · +91 98765 43210", isDefault: true },
    ],
  },
  {
    key: "rules",
    icon: "📜",
    title: "Rules & Guidelines",
    subtitle: "Policies, Guidelines & Restrictions",
    fields: [
      { id: "title", label: "Rule / Policy Title", placeholder: "e.g. Footwear & Shoes Mandatory", isDefault: true },
      { id: "subtitle", label: "Category / Priority", placeholder: "e.g. Mandatory / Safety Notice", isDefault: true },
      { id: "detail", label: "Full Policy Details", placeholder: "e.g. Non-marking shoes required. Cancellations require 4 hrs notice.", isDefault: true },
      { id: "price", label: "Notice Tag / Badge", placeholder: "e.g. Strict Policy / Important", isDefault: true },
    ],
  },
  {
    key: "payment",
    icon: "💳",
    title: "Bank & UPI Details",
    subtitle: "UPI ID, Account Details & Instructions",
    fields: [
      { id: "title", label: "Payment Method Name", placeholder: "e.g. Google Pay / PhonePe UPI", isDefault: true },
      { id: "subtitle", label: "Instant Payment Tag", placeholder: "e.g. Instant Transfer / Scan & Pay", isDefault: true },
      { id: "detail", label: "Account / UPI Details", placeholder: "e.g. UPI ID: fixvil@okaxis\nA/C: 9876543210\nIFSC: UTIB0000123", isDefault: true },
      { id: "price", label: "Deposit / Verification Fee", placeholder: "e.g. Advance ₹500 or Full Pay", isDefault: true },
    ],
  },
  {
    key: "timings",
    icon: "⏰",
    title: "Working Hours & Shifts",
    subtitle: "Daily Hours, Shifts & Timings",
    fields: [
      { id: "title", label: "Shift / Day Name", placeholder: "e.g. Weekend Matches (Sat - Sun)", isDefault: true },
      { id: "subtitle", label: "Shift Type", placeholder: "e.g. Peak / Prime Hours", isDefault: true },
      { id: "detail", label: "Operating Timings & Facilities", placeholder: "e.g. 05:00 AM - 12:00 AM Midnight. Floodlights active.", isDefault: true },
      { id: "price", label: "Status Badge", placeholder: "e.g. Open 7 Days", isDefault: true },
    ],
  },
  {
    key: "emergency",
    icon: "🚨",
    title: "Emergency & Helplines",
    subtitle: "Support Numbers & Urgent Assistance",
    fields: [
      { id: "title", label: "Helpline Department", placeholder: "e.g. Urgent Booking & Support Helpline", isDefault: true },
      { id: "subtitle", label: "Support Type", placeholder: "e.g. 24/7 Dedicated Assistance", isDefault: true },
      { id: "detail", label: "Direct Phone Numbers & Instructions", placeholder: "e.g. Call or WhatsApp +91 98765 43210 for immediate support.", isDefault: true },
      { id: "price", label: "Availability Badge", placeholder: "e.g. 24/7 Active", isDefault: true },
    ],
  },
  {
    key: "custom",
    icon: "✨",
    title: "Custom Section",
    subtitle: "Build with your own title and labels",
    fields: [
      { id: "title", label: "Item / Entry Name", placeholder: "e.g. Name of item", isDefault: true },
      { id: "subtitle", label: "Subtitle / Tag", placeholder: "e.g. Category or summary", isDefault: true },
      { id: "detail", label: "Details & Information", placeholder: "e.g. Full description sent on WhatsApp", isDefault: true },
      { id: "price", label: "Badge / Price / Highlight", placeholder: "e.g. Active / ₹999", isDefault: true },
    ],
  },
];

// 13 Initial Turf match slots matching user screenshot
const DEFAULT_TURF_SLOTS: TurfSlotItem[] = [
  { _id: "ts_1", pitchName: "PITCH 1 (7v7)", slotTime: "06:00 PM - 07:00 AM", label: "Standard Match", price: 1200, isActive: true },
  { _id: "ts_2", pitchName: "PITCH 1 (7v7)", slotTime: "06:00 PM - 07:00 PM", label: "Evening Match", price: 1200, isActive: true },
  { _id: "ts_3", pitchName: "PITCH 1 (7v7)", slotTime: "06:00 PM - 07:00 PM", label: "Standard Match", price: 1200, isActive: true },
  { _id: "ts_4", pitchName: "PITCH 1 (7v7)", slotTime: "06:00 PM - 07:00 PM", label: "Standard Match", price: 1200, isActive: true },
  { _id: "ts_5", pitchName: "MAIN PITCH (7v7)", slotTime: "06:00 PM - 07:00 PM", label: "Evening Match", price: 1200, isActive: true },
  { _id: "ts_6", pitchName: "MAIN PITCH (7v7)", slotTime: "06:00 PM - 07:00 PM", label: "Evening Match", price: 1200, isActive: true },
  { _id: "ts_7", pitchName: "MAIN PITCH (7v7)", slotTime: "07:00 PM - 08:00 PM", label: "Floodlight Prime", price: 1500, isActive: true },
  { _id: "ts_8", pitchName: "MAIN PITCH (7v7)", slotTime: "08:00 PM - 09:00 PM", label: "Floodlight Prime", price: 1500, isActive: true },
  { _id: "ts_9", pitchName: "ARENA 2 (5v5)", slotTime: "05:00 PM - 06:00 PM", label: "Early Match", price: 900, isActive: true },
  { _id: "ts_10", pitchName: "ARENA 2 (5v5)", slotTime: "06:00 PM - 07:00 PM", label: "Prime Match", price: 1000, isActive: true },
  { _id: "ts_11", pitchName: "ARENA 2 (5v5)", slotTime: "07:00 PM - 08:00 PM", label: "Prime Match", price: 1000, isActive: true },
  { _id: "ts_12", pitchName: "ARENA 2 (5v5)", slotTime: "08:00 PM - 09:00 PM", label: "Night Match", price: 1100, isActive: true },
  { _id: "ts_13", pitchName: "ARENA 2 (5v5)", slotTime: "09:00 PM - 10:00 PM", label: "Night Match", price: 1100, isActive: true },
];

// 7 Initial Clinic Doctors matching user screenshot
const DEFAULT_DOCTORS: DoctorItem[] = [
  { _id: "doc_1", name: "Dr. Faouzan", specialty: "Cardiology", timings: "10:00 AM - 01:00 PM", timeSlots: ["10:30 AM", "11:30 AM", "12:30 PM"], fee: 600, isActive: true },
  { _id: "doc_2", name: "Dr. Sarah", specialty: "General Physician", timings: "11:00 AM - 03:00 PM", timeSlots: ["11:30 AM", "12:30 PM", "01:30 PM"], fee: 500, isActive: true },
  { _id: "doc_3", name: "Dr. Midlaj", specialty: "Orthopedics", timings: "02:00 PM - 06:00 PM", timeSlots: ["02:30 PM", "03:30 PM", "04:30 PM"], fee: 700, isActive: true },
  { _id: "doc_4", name: "Dr. Ayesha", specialty: "Pediatrics", timings: "09:00 AM - 01:00 PM", timeSlots: ["09:30 AM", "10:30 AM", "11:30 AM"], fee: 500, isActive: true },
  { _id: "doc_5", name: "Dr. Rahul", specialty: "Dermatology", timings: "04:00 PM - 08:00 PM", timeSlots: ["04:30 PM", "05:30 PM", "06:30 PM"], fee: 650, isActive: true },
  { _id: "doc_6", name: "Dr. Sneha", specialty: "ENT Specialist", timings: "10:30 AM - 02:30 PM", timeSlots: ["11:00 AM", "12:00 PM", "01:00 PM"], fee: 550, isActive: true },
  { _id: "doc_7", name: "Dr. Thomas", specialty: "Neurology", timings: "03:00 PM - 07:00 PM", timeSlots: ["03:30 PM", "04:30 PM", "05:30 PM"], fee: 800, isActive: true },
];

export default function AutomationPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // View state: defaults to "config" (dedicated category automation interface)
  const [viewMode, setViewMode] = useState<"workflows" | "config">("config");

  // Dedicated config tabs: "industry" | "messages" | "test"
  const [activeConfigTab, setActiveConfigTab] = useState<"industry" | "messages" | "test">("industry");
  const [mobileTabDropdownOpen, setMobileTabDropdownOpen] = useState(false);

  // Generic Industry Items State (for Institutions, E-Commerce, Restaurants, Real Estate, Other/Custom)
  const [industryItems, setIndustryItems] = useState<
    { id: string; title: string; subtitle: string; detail: string; price: string; extraFields?: { label: string; value: string }[] }[]
  >([]);
  const [newIndTitle, setNewIndTitle] = useState("");
  const [newIndSubtitle, setNewIndSubtitle] = useState("");
  const [newIndDetail, setNewIndDetail] = useState("");
  const [newIndPrice, setNewIndPrice] = useState("");
  const [extraFieldValues, setExtraFieldValues] = useState<Record<string, string>>({});
  const [editingLabels, setEditingLabels] = useState(false);
  const [editingIndustryItemId, setEditingIndustryItemId] = useState<string | null>(null);
  const [previewSelectedRuleId, setPreviewSelectedRuleId] = useState<string | null>(null);
  const [newFieldLabel, setNewFieldLabel] = useState("");
  const [newFieldPlaceholder, setNewFieldPlaceholder] = useState("");
  const [customFields, setCustomFields] = useState<
    { id: string; label: string; placeholder: string; isDefault?: boolean }[]
  >([]);

  // Workflow filter state matching user screenshot: "All (6)", "Active", "Paused", "Draft"
  const [workflowFilter, setWorkflowFilter] = useState<"all" | "active" | "paused" | "draft">("all");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  // Business Category & Mode
  const [businessCategory, setBusinessCategory] = useState<string>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("fixvil_business_category") || "";
    }
    return "";
  });
  const [businessName, setBusinessName] = useState("Fixvil Client");
  const [flowChatData, setFlowChatData] = useState<FlowChatData | null>(null);

  // Core Automation state
  const [welcomeMessage, setWelcomeMessage] = useState(
    "👋 Welcome to Fixvil!\n\nWe provide seamless automated bookings and inquiries.\n• Type *'doctor'* for Clinic appointments.\n• Type *'turf'* for Turf match slots.\n• Type *'timing'* for working hours."
  );
  const [fallbackMessage, setFallbackMessage] = useState(
    "Thanks for contacting us! Our team has received your message and will get back to you shortly."
  );
  const [rules, setRules] = useState<AutomationRule[]>([
    { id: "r_1", trigger: "turf", replyText: "⚽ Welcome to Turf Booking! Here are today's available slots:\n• 06:00 PM - 07:00 PM (Evening Prime)\n• 07:00 PM - 08:00 PM (Floodlight Prime)\nReply with your preferred slot to book instantly!", enabled: true },
    { id: "r_2", trigger: "doctor", replyText: "🏥 Welcome to Clinic Appointment! Available doctors today:\n• Dr. Faouzan (Cardiology) - 10:30 AM\n• Dr. Sarah (General) - 11:30 AM\nReply with Doctor name to confirm.", enabled: true },
    { id: "r_3", trigger: "pricing", replyText: "Starter Plan begins at ₹899/month with unlimited automation, WhatsApp double-ticks, and automated booking concurrency lock.", enabled: true },
    { id: "r_4", trigger: "timing", replyText: "Operating hours: Mon - Sat: 8:00 AM - 11:00 PM, Sunday: 9:00 AM - 10:00 PM.", enabled: true }
  ]);

  const [automationActive, setAutomationActive] = useState(true);
  const [whatsappInfo, setWhatsappInfo] = useState<any>(null);

  // Turf Slots State
  const [turfSlots, setTurfSlots] = useState<TurfSlotItem[]>(DEFAULT_TURF_SLOTS);
  const [newPitchName, setNewPitchName] = useState("Main Pitch (7v7)");
  const [newSlotTime, setNewSlotTime] = useState("06:00 PM - 07:00 PM");
  const [newSlotLabel, setNewSlotLabel] = useState("Evening Match");
  const [newSlotPrice, setNewSlotPrice] = useState("1200");
  const [addingSlot, setAddingSlot] = useState(false);
  const [editingTurfSlotId, setEditingTurfSlotId] = useState<string | null>(null);

  // Clinic Doctors State
  const [doctors, setDoctors] = useState<DoctorItem[]>(DEFAULT_DOCTORS);
  const [newDocName, setNewDocName] = useState("Dr. Sarah");
  const [newDocSpecialty, setNewDocSpecialty] = useState("General Physician");
  const [newDocTimings, setNewDocTimings] = useState("11:00 AM - 03:00 PM");
  const [newDocSlots, setNewDocSlots] = useState("11:30 AM, 12:30 PM, 01:30 PM, 02:30 PM");
  const [newDocFee, setNewDocFee] = useState("500");
  const [addingDoctor, setAddingDoctor] = useState(false);
  const [editingDoctorId, setEditingDoctorId] = useState<string | null>(null);

  // Custom Section / Information Card Modal state (Available for ALL business categories)
  const [showCustomSectionModal, setShowCustomSectionModal] = useState(false);
  const [editingCustomSectionId, setEditingCustomSectionId] = useState<string | null>(null);
  const [customSectionTitle, setCustomSectionTitle] = useState("");
  const [customSectionSubtitle, setCustomSectionSubtitle] = useState("");
  const [customSectionDetail, setCustomSectionDetail] = useState("");
  const [customSectionPrice, setCustomSectionPrice] = useState("");

  // Multiple Custom Sections State (Sections like the one in screenshot, with their own title and custom labels)
  const [customSections, setCustomSections] = useState<CustomSectionBlock[]>([]);
  const [showAddSectionModal, setShowAddSectionModal] = useState(false);
  const [newSectionModalTitle, setNewSectionModalTitle] = useState("");
  const [newSectionModalTemplate, setNewSectionModalTemplate] = useState("location");

  // State maps for individual custom sections
  const [sectionEditingLabels, setSectionEditingLabels] = useState<Record<string, boolean>>({});
  const [sectionEditingItemId, setSectionEditingItemId] = useState<Record<string, string | null>>({});
  const [sectionFormValues, setSectionFormValues] = useState<Record<string, Record<string, string>>>({});
  const [sectionNewFieldLabel, setSectionNewFieldLabel] = useState<Record<string, string>>({});
  const [sectionNewFieldPlaceholder, setSectionNewFieldPlaceholder] = useState<Record<string, string>>({});

  // Token state
  const [accessTokenInput, setAccessTokenInput] = useState("");
  const [showTokenInput, setShowTokenInput] = useState(false);

  // Live Test State
  const [testPhone, setTestPhone] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("fixvil_business_phone") || "";
    }
    return "";
  });
  const [testing, setTesting] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [simulateResult, setSimulateResult] = useState<{ success: boolean; message: string } | null>(null);

  // New Rule Form State
  const [newTrigger, setNewTrigger] = useState("");
  const [newReply, setNewReply] = useState("");

  // New Custom Workflow form state
  const [customFlowName, setCustomFlowName] = useState("");
  const [customFlowDesc, setCustomFlowDesc] = useState("");

  // 5 Standard Workflows matching user's exact specification
  const [workflows, setWorkflows] = useState<WorkflowItem[]>([
    {
      id: "wf_welcome",
      key: "welcome",
      name: "Welcome Flow",
      description: "Send welcome message to new customers",
      iconType: "whatsapp",
      iconBg: "bg-emerald-100",
      iconColor: "text-[#00a884]",
      enabled: true,
      status: "active",
    },
    {
      id: "wf_reminder",
      key: "reminder",
      name: "Booking Reminder",
      description: "Remind users about their bookings",
      iconType: "calendar",
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
      enabled: true,
      status: "active",
    },
    {
      id: "wf_autoreply",
      key: "autoreply",
      name: "Auto Reply",
      description: "Reply to common queries instantly",
      iconType: "zap",
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
      enabled: true,
      status: "active",
    },
    {
      id: "wf_offers",
      key: "offers",
      name: "Offers & Deals",
      description: "Send latest offers to customers",
      iconType: "gift",
      iconBg: "bg-amber-100",
      iconColor: "text-amber-500",
      enabled: false,
      status: "paused",
    },
    {
      id: "wf_feedback",
      key: "feedback",
      name: "Feedback Request",
      description: "Ask for feedback after service",
      iconType: "star",
      iconBg: "bg-amber-100",
      iconColor: "text-amber-500",
      enabled: true,
      status: "active",
    },
  ]);

  const showToast = (type: "success" | "error", text: string) => {
    setToastMessage({ type, text });
    setTimeout(() => setToastMessage(null), 4500);
  };

  // Toggle single workflow state with instant animation
  const handleToggleWorkflow = (id: string) => {
    setWorkflows((prev) =>
      prev.map((wf) => {
        if (wf.id === id) {
          const newEnabled = !wf.enabled;
          showToast("success", `${wf.name} is now ${newEnabled ? "Active & Replying" : "Paused"}`);
          return {
            ...wf,
            enabled: newEnabled,
            status: newEnabled ? "active" : "paused",
          };
        }
        return wf;
      })
    );
  };

  // Category flags derived from businessCategory
  const catLower = businessCategory.toLowerCase();
  const isTurf = catLower.includes("turf") || catLower.includes("sport") || catLower.includes("arena");
  const isClinic = catLower.includes("clinic") || catLower.includes("health") || catLower.includes("doctor") || catLower.includes("hospital");
  const isInstitution = catLower.includes("instit") || catLower.includes("edu") || catLower.includes("school") || catLower.includes("college") || catLower.includes("academy") || catLower.includes("coaching");
  const isEcommerce = catLower.includes("ecom") || catLower.includes("shop") || catLower.includes("store") || catLower.includes("retail");
  const isRestaurant = catLower.includes("restaur") || catLower.includes("cafe") || catLower.includes("food") || catLower.includes("bakery");
  const isRealestate = catLower.includes("real") || catLower.includes("prop") || catLower.includes("estate");
  const isOther = !isTurf && !isClinic && !isInstitution && !isEcommerce && !isRestaurant && !isRealestate;
  const catLabel = isTurf
    ? "Turf & Sports"
    : isClinic
    ? "Clinic & Healthcare"
    : isInstitution
    ? "Institutions & Education"
    : isEcommerce
    ? "E-Commerce & Retail"
    : isRestaurant
    ? "Restaurant & Cafe"
    : isRealestate
    ? "Real Estate"
    : businessCategory || "Business";

  const getDefaultIndustryItems = (cat: string) => {
    const lower = cat.toLowerCase();
    if (lower.includes("instit") || lower.includes("edu") || lower.includes("school") || lower.includes("college") || lower.includes("academy") || lower.includes("coaching")) {
      return [
        { id: "ind_1", title: "Full-Stack Web Development", subtitle: "6 Months · Online & Offline", detail: "Next.js, Node.js, MongoDB + Placement Support", price: "₹24,999" },
        { id: "ind_2", title: "Data Science & AI Bootcamp", subtitle: "4 Months · Weekend Batch", detail: "Python, ML, GenAI Projects & Certification", price: "₹29,999" },
        { id: "ind_3", title: "1-on-1 Admission Counseling", subtitle: "30 Mins · Free Demo Session", detail: "Scholarship assessment & batch selection", price: "Free" },
      ];
    }
    if (lower.includes("ecom") || lower.includes("shop") || lower.includes("store") || lower.includes("retail")) {
      return [
        { id: "ind_1", title: "Signature Starter Bundle", subtitle: "In Stock · Ships in 24h", detail: "Free express delivery + 7-day easy returns", price: "₹1,499" },
        { id: "ind_2", title: "Premium Gift Box", subtitle: "Bestseller · COD Available", detail: "Curated collection with gift wrapping", price: "₹2,299" },
        { id: "ind_3", title: "Bulk / Wholesale Order", subtitle: "Min 10 Units · Custom Quote", detail: "Priority dispatch & GST invoice included", price: "₹9,999" },
      ];
    }
    if (lower.includes("restaur") || lower.includes("cafe") || lower.includes("food") || lower.includes("bakery")) {
      return [
        { id: "ind_1", title: "Chef's Special Platter", subtitle: "Dine-in & Delivery · Serves 2", detail: "Freshly prepared with house signature dips", price: "₹649" },
        { id: "ind_2", title: "Family Dinner Table (4-6 Pax)", subtitle: "Reservation · 7:00 PM - 10:30 PM", detail: "Priority seating with complimentary welcome drink", price: "₹500" },
        { id: "ind_3", title: "Weekend Brunch Combo", subtitle: "Sat & Sun · 11:00 AM - 3:00 PM", detail: "Includes main course, dessert & artisan coffee", price: "₹499" },
      ];
    }
    if (lower.includes("real") || lower.includes("prop") || lower.includes("estate")) {
      return [
        { id: "ind_1", title: "3 BHK Luxury Apartment", subtitle: "1,650 sq.ft · Ready to Move", detail: "Gated community, clubhouse & covered parking", price: "₹85 Lakhs" },
        { id: "ind_2", title: "Commercial Office Space", subtitle: "1,200 sq.ft · Prime Main Road", detail: "Furnished workstations, power backup & lift", price: "₹55,000/mo" },
        { id: "ind_3", title: "Guided Site Visit", subtitle: "Daily · 10:00 AM - 6:00 PM", detail: "Complimentary pickup & floor plan walkthrough", price: "Free" },
      ];
    }
    return [
      { id: "ind_1", title: `${cat || "Standard"} Consultation`, subtitle: "30 Mins · In-Person / Call", detail: "Personalized assessment & requirement review", price: "₹499" },
      { id: "ind_2", title: `${cat || "Premium"} Monthly Package`, subtitle: "30 Days · Priority Support", detail: "Full access with dedicated WhatsApp assistance", price: "₹1,999" },
      { id: "ind_3", title: "Trial / Demo Session", subtitle: "New Customers · Limited Slots", detail: "Experience our service before committing", price: "Free" },
    ];
  };

  // Switch to dedicated configuration page
  const openConfigView = (tab: "industry" | "messages" | "test") => {
    setActiveConfigTab(tab);
    setViewMode("config");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const getDefaultFormFields = (cat: string) => {
    const lower = cat.toLowerCase();
    const isInst = lower.includes("instit") || lower.includes("edu") || lower.includes("school") || lower.includes("college") || lower.includes("academy") || lower.includes("coaching");
    const isEcom = lower.includes("ecom") || lower.includes("shop") || lower.includes("store") || lower.includes("retail");
    const isRest = lower.includes("restaur") || lower.includes("cafe") || lower.includes("food") || lower.includes("bakery");
    const isReal = lower.includes("real") || lower.includes("prop") || lower.includes("estate");

    // For "Other" / custom categories, start with no default fields so the user adds their own label & placeholder
    if (!isInst && !isEcom && !isRest && !isReal) {
      return [];
    }

    return [
      {
        id: "title",
        label: isInst ? "Course / Program Name" : isEcom ? "Product Name" : isRest ? "Dish / Table Name" : isReal ? "Property Title" : "Service / Offering Name",
        placeholder: isInst ? "e.g. Full-Stack Bootcamp" : isEcom ? "e.g. Classic Cotton Tee" : isRest ? "e.g. Family Table (4 Pax)" : isReal ? "e.g. 2 BHK Sea View Flat" : `e.g. ${cat || "Business"} Starter Plan`,
        isDefault: true,
      },
      {
        id: "subtitle",
        label: isInst ? "Duration / Batch" : isEcom ? "Stock / Delivery" : isRest ? "Timing / Availability" : isReal ? "Area / Status" : "Duration / Availability",
        placeholder: isInst ? "6 Months · Weekday Batch" : isEcom ? "In Stock · Ships in 24h" : "Daily · 10:00 AM - 8:00 PM",
        isDefault: true,
      },
      {
        id: "detail",
        label: "Highlights / Details",
        placeholder: "Key benefits or what is included...",
        isDefault: true,
      },
      {
        id: "price",
        label: "Fee / Price",
        placeholder: "e.g. ₹1,999 or Free",
        isDefault: true,
      },
    ];
  };

  const loadCustomFieldsForCategory = (cat: string) => {
    if (typeof window === "undefined") return getDefaultFormFields(cat);
    try {
      const saved = localStorage.getItem(`fixvil_form_fields_${cat.toLowerCase()}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return getDefaultFormFields(cat);
  };

  const saveCustomFieldsForCategory = (cat: string, fields: { id: string; label: string; placeholder: string; isDefault?: boolean }[]) => {
    setCustomFields(fields);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(`fixvil_form_fields_${cat.toLowerCase()}`, JSON.stringify(fields));
      } catch {
        // ignore storage errors
      }
    }
  };

  const handleUpdateFieldLabel = (id: string, newLabel: string) => {
    const updated = customFields.map((f) => (f.id === id ? { ...f, label: newLabel } : f));
    saveCustomFieldsForCategory(businessCategory, updated);
  };

  const handleAddCustomField = () => {
    if (!newFieldLabel.trim()) return;
    const newField = {
      id: `custom_${Date.now()}`,
      label: newFieldLabel.trim(),
      placeholder: newFieldPlaceholder.trim() || `Enter ${newFieldLabel.trim().toLowerCase()}...`,
      isDefault: false,
    };
    saveCustomFieldsForCategory(businessCategory, [...customFields, newField]);
    setNewFieldLabel("");
    setNewFieldPlaceholder("");
  };

  const handleDeleteCustomField = (id: string) => {
    const updated = customFields.filter((f) => f.id !== id);
    saveCustomFieldsForCategory(businessCategory, updated);
  };

  const handleResetDefaultFields = () => {
    saveCustomFieldsForCategory(businessCategory, getDefaultFormFields(businessCategory));
  };

  const fetchAutomations = async () => {
    const localCategory = typeof window !== "undefined" ? localStorage.getItem("fixvil_business_category") : null;
    if (localCategory) {
      setBusinessCategory(localCategory);
      setIndustryItems((prev) => prev);
      setCustomFields(loadCustomFieldsForCategory(localCategory));
    } else {
      setCustomFields((prev) => (prev.length === 0 ? loadCustomFieldsForCategory("turf") : prev));
    }
    try {
      const res = await fetch("/api/automations");
      if (res.ok) {
        const json = await res.json();
        if (json.data) {
          if (json.data.welcomeMessage) setWelcomeMessage(json.data.welcomeMessage);
          if (json.data.fallbackMessage) setFallbackMessage(json.data.fallbackMessage);
          if (json.data.rules && json.data.rules.length > 0) setRules(json.data.rules);
          const effectiveCat = localCategory || json.data?.category || "turf";
          setBusinessCategory(effectiveCat);
          setIndustryItems((prev) => prev);
          setCustomFields(loadCustomFieldsForCategory(effectiveCat));

          if (json.data?.whatsapp) {
            setWhatsappInfo(json.data.whatsapp);
            if (json.data.whatsapp.phone) {
              setTestPhone(json.data.whatsapp.phone.replace(/\D/g, ""));
            }
          }

          if (json.data?.customSections && Array.isArray(json.data.customSections)) {
            setCustomSections(json.data.customSections);
          }

          if (json.data?.flowChat) {
            setFlowChatData(json.data.flowChat);
          } else if (typeof window !== "undefined") {
            const cached = localStorage.getItem(`fixvil_flowchat_${effectiveCat.toLowerCase()}`);
            if (cached) {
              try {
                setFlowChatData(JSON.parse(cached));
              } catch {}
            }
          }
        }
      }
    } catch (e: any) {
      console.error("Fetch automations error:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleAddIndustryItem = (e: React.FormEvent) => {
    e.preventDefault();
    const hasDefaultTitle = customFields.some((f) => f.id === "title");
    const filledExtras = customFields
      .filter((f) => !f.isDefault && (extraFieldValues[f.id] || "").trim() !== "")
      .map((f) => ({ label: f.label, value: extraFieldValues[f.id].trim() }));

    const resolvedTitle = hasDefaultTitle ? newIndTitle.trim() : filledExtras[0]?.value || "";
    if (!resolvedTitle) return;

    const extraFields = hasDefaultTitle ? filledExtras : filledExtras.slice(1);

    if (editingIndustryItemId) {
      setIndustryItems((prev) =>
        prev.map((item) =>
          item.id === editingIndustryItemId
            ? {
                ...item,
                title: resolvedTitle,
                subtitle: newIndSubtitle.trim() || (hasDefaultTitle ? "Available Now" : catLabel),
                detail: newIndDetail.trim() || "Instant WhatsApp inquiry & booking",
                price: newIndPrice.trim() || "Contact for Price",
                extraFields,
              }
            : item
        )
      );
      setEditingIndustryItemId(null);
      setToastMessage({ type: "success", text: "Item updated!" });
    } else {
      setIndustryItems((prev) => [
        ...prev,
        {
          id: `ind_${Date.now()}`,
          title: resolvedTitle,
          subtitle: newIndSubtitle.trim() || (hasDefaultTitle ? "Available Now" : catLabel),
          detail: newIndDetail.trim() || "Instant WhatsApp inquiry & booking",
          price: newIndPrice.trim() || "Contact for Price",
          extraFields,
        },
      ]);
      setToastMessage({ type: "success", text: "Item added to your automation catalog!" });
    }

    setNewIndTitle("");
    setNewIndSubtitle("");
    setNewIndDetail("");
    setNewIndPrice("");
    setExtraFieldValues({});
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleStartEditIndustryItem = (item: {
    id: string;
    title: string;
    subtitle: string;
    detail: string;
    price: string;
    extraFields?: { label: string; value: string }[];
  }) => {
    setEditingLabels(false);
    setEditingIndustryItemId(item.id);
    setNewIndTitle(item.title);
    setNewIndSubtitle(item.subtitle);
    setNewIndDetail(item.detail);
    setNewIndPrice(item.price);

    const mappedExtras: Record<string, string> = {};
    if (item.extraFields) {
      customFields.forEach((f) => {
        if (!f.isDefault) {
          const match = item.extraFields?.find((ef) => ef.label === f.label);
          if (match) mappedExtras[f.id] = match.value;
        }
      });
    }
    setExtraFieldValues(mappedExtras);
  };

  const handleCancelEditIndustryItem = () => {
    setEditingIndustryItemId(null);
    setNewIndTitle("");
    setNewIndSubtitle("");
    setNewIndDetail("");
    setNewIndPrice("");
    setExtraFieldValues({});
  };

  const handleDeleteIndustryItem = (id: string) => {
    if (editingIndustryItemId === id) {
      handleCancelEditIndustryItem();
    }
    setIndustryItems((prev) => prev.filter((item) => item.id !== id));
  };

  const fetchTurfSlots = async () => {
    try {
      const res = await fetch("/api/turf/slots");
      if (res.ok) {
        const json = await res.json();
        if (json.data && json.data.length > 0) {
          setTurfSlots(json.data);
        }
      }
    } catch (e: any) {
      console.error("Fetch turf slots error:", e);
    }
  };

  const fetchDoctors = async () => {
    try {
      const res = await fetch("/api/clinic/doctors");
      if (res.ok) {
        const json = await res.json();
        if (json.data && json.data.length > 0) {
          setDoctors(json.data);
        }
      }
    } catch (e: any) {
      console.error("Fetch doctors error:", e);
    }
  };

  useEffect(() => {
    fetchAutomations();
    fetchTurfSlots();
    fetchDoctors();
  }, []);

  // Save Flow Chat (3-Section WhatsApp Flow)
  const handleSaveFlowChat = async (updatedData: FlowChatData) => {
    setFlowChatData(updatedData);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(`fixvil_flowchat_${businessCategory.toLowerCase()}`, JSON.stringify(updatedData));
      } catch {}
    }
    setSaving(true);
    try {
      const res = await fetch("/api/automations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ flowChat: updatedData }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        showToast("success", "✅ 3-Section Chatbot Flow saved successfully!");
      } else {
        showToast("error", json.error || "Failed to save chatbot flow.");
      }
    } catch (err: any) {
      showToast("error", err.message || "Error saving chatbot flow.");
    } finally {
      setSaving(false);
    }
  };

  // Save All Changes
  const handleSaveAll = async () => {
    setSaving(true);
    try {
      const payload: any = {
        category: businessCategory,
        welcomeMessage,
        fallbackMessage,
        rules,
        industryItems,
        customSections,
        automationActive,
        workflows,
        flowChat: flowChatData,
      };

      if (accessTokenInput.trim()) {
        payload.metaAccessToken = accessTokenInput.trim();
      }

      const res = await fetch("/api/automations", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (json.success) {
        showToast("success", "✅ Automated workflows and slot rules saved!");
        if (accessTokenInput.trim()) {
          setAccessTokenInput("");
          setShowTokenInput(false);
        }
      } else {
        showToast("error", json.error || "Failed to save automations");
      }
    } catch (e: any) {
      showToast("error", e.message || "Failed to save automations");
    } finally {
      setSaving(false);
    }
  };

  // =========================================================================
  // TURF SLOTS HANDLERS (Add, Edit, Delete)
  // =========================================================================
  const handleStartEditTurfSlot = (slot: TurfSlotItem) => {
    setEditingTurfSlotId(slot._id);
    setNewPitchName(slot.pitchName || "Main Pitch (7v7)");
    setNewSlotTime(slot.slotTime || "");
    setNewSlotLabel(slot.label || "Standard Match");
    setNewSlotPrice(String(slot.price || 1200));
  };

  const handleCancelEditTurfSlot = () => {
    setEditingTurfSlotId(null);
    setNewPitchName("Main Pitch (7v7)");
    setNewSlotTime("06:00 PM - 07:00 PM");
    setNewSlotLabel("Evening Match");
    setNewSlotPrice("1200");
  };

  const handleAddTurfSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSlotTime.trim()) {
      showToast("error", "Please provide match time slot");
      return;
    }

    setAddingSlot(true);

    if (editingTurfSlotId) {
      // Update existing turf slot
      const updatedSlotItem: TurfSlotItem = {
        _id: editingTurfSlotId,
        pitchName: newPitchName.trim() || "Main Pitch (7v7)",
        slotTime: newSlotTime.trim(),
        label: newSlotLabel.trim() || "Evening Match",
        price: Number(newSlotPrice) || 1200,
        isActive: true,
      };

      setTurfSlots((prev) =>
        prev.map((s) => (s._id === editingTurfSlotId ? updatedSlotItem : s))
      );
      showToast("success", `⚽ Updated slot "${newSlotTime}" for ${newPitchName}!`);

      try {
        await fetch("/api/turf/slots", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updatedSlotItem),
        });
      } catch (e: any) {
        console.error(e);
      } finally {
        setAddingSlot(false);
        handleCancelEditTurfSlot();
      }
      return;
    }

    const newSlotItem: TurfSlotItem = {
      _id: `ts_${Date.now()}`,
      pitchName: newPitchName.trim() || "Main Pitch (7v7)",
      slotTime: newSlotTime.trim(),
      label: newSlotLabel.trim() || "Evening Match",
      price: Number(newSlotPrice) || 1200,
      isActive: true,
    };

    try {
      const res = await fetch("/api/turf/slots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newSlotItem),
      });

      const json = await res.json();
      if (json.success) {
        showToast("success", `⚽ Added "${newSlotTime}" to ${newPitchName}!`);
        fetchTurfSlots();
      } else {
        // Local fallback update
        setTurfSlots([newSlotItem, ...turfSlots]);
        showToast("success", `⚽ Added "${newSlotTime}" to ${newPitchName}!`);
      }
    } catch (e: any) {
      setTurfSlots([newSlotItem, ...turfSlots]);
      showToast("success", `⚽ Added "${newSlotTime}" to ${newPitchName}!`);
    } finally {
      setAddingSlot(false);
    }
  };

  const handleDeleteTurfSlot = async (id: string, time: string) => {
    if (editingTurfSlotId === id) {
      handleCancelEditTurfSlot();
    }
    setTurfSlots(turfSlots.filter((s) => s._id !== id));
    showToast("success", `Slot "${time}" removed.`);
    try {
      await fetch(`/api/turf/slots?id=${id}`, { method: "DELETE" });
    } catch (e) {
      console.error(e);
    }
  };

  // =========================================================================
  // CLINIC DOCTOR HANDLERS (Add, Edit, Delete)
  // =========================================================================
  const handleStartEditDoctor = (doc: DoctorItem) => {
    setEditingDoctorId(doc._id);
    setNewDocName(doc.name || "");
    setNewDocSpecialty(doc.specialty || "General Physician");
    setNewDocTimings(doc.timings || "11:00 AM - 03:00 PM");
    setNewDocSlots(doc.timeSlots?.join(", ") || "11:30 AM, 12:30 PM, 01:30 PM");
    setNewDocFee(String(doc.fee || 500));
  };

  const handleCancelEditDoctor = () => {
    setEditingDoctorId(null);
    setNewDocName("Dr. Sarah");
    setNewDocSpecialty("General Physician");
    setNewDocTimings("11:00 AM - 03:00 PM");
    setNewDocSlots("11:30 AM, 12:30 PM, 01:30 PM, 02:30 PM");
    setNewDocFee("500");
  };

  const handleAddDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocName.trim()) {
      showToast("error", "Please enter doctor's name");
      return;
    }

    setAddingDoctor(true);

    if (editingDoctorId) {
      const updatedDoc: DoctorItem = {
        _id: editingDoctorId,
        name: newDocName.trim(),
        specialty: newDocSpecialty.trim() || "General Physician",
        timings: newDocTimings.trim() || "11:00 AM - 03:00 PM",
        timeSlots: newDocSlots.split(",").map((s) => s.trim()).filter(Boolean),
        fee: Number(newDocFee) || 500,
        isActive: true,
      };

      setDoctors((prev) =>
        prev.map((d) => (d._id === editingDoctorId ? updatedDoc : d))
      );
      showToast("success", `🩺 Updated Dr. ${newDocName}!`);

      try {
        await fetch("/api/clinic/doctors", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updatedDoc),
        });
      } catch (e: any) {
        console.error(e);
      } finally {
        setAddingDoctor(false);
        handleCancelEditDoctor();
      }
      return;
    }

    const newDoc: DoctorItem = {
      _id: `doc_${Date.now()}`,
      name: newDocName.trim(),
      specialty: newDocSpecialty.trim() || "General Physician",
      timings: newDocTimings.trim() || "11:00 AM - 03:00 PM",
      timeSlots: newDocSlots.split(",").map((s) => s.trim()).filter(Boolean),
      fee: Number(newDocFee) || 500,
      isActive: true,
    };

    try {
      const res = await fetch("/api/clinic/doctors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newDoc),
      });

      const json = await res.json();
      if (json.success) {
        showToast("success", `🩺 Added ${newDocName} to Clinic!`);
        fetchDoctors();
      } else {
        setDoctors([newDoc, ...doctors]);
        showToast("success", `🩺 Added ${newDocName} to Clinic!`);
      }
    } catch (e: any) {
      setDoctors([newDoc, ...doctors]);
      showToast("success", `🩺 Added ${newDocName} to Clinic!`);
    } finally {
      setAddingDoctor(false);
    }
  };

  const handleDeleteDoctor = async (id: string, name: string) => {
    if (editingDoctorId === id) {
      handleCancelEditDoctor();
    }
    setDoctors(doctors.filter((d) => d._id !== id));
    showToast("success", `${name} removed from clinic.`);
    try {
      await fetch(`/api/clinic/doctors?id=${id}`, { method: "DELETE" });
    } catch (e) {
      console.error(e);
    }
  };

  // =========================================================================
  // CUSTOM SECTION / INFORMATION CARD HANDLERS (For ALL Categories)
  // =========================================================================
  const handleOpenNewCustomSection = () => {
    setEditingCustomSectionId(null);
    setCustomSectionTitle("");
    setCustomSectionSubtitle("");
    setCustomSectionDetail("");
    setCustomSectionPrice("");
    setShowCustomSectionModal(true);
  };

  const handleStartEditCustomSection = (item: {
    id: string;
    title: string;
    subtitle: string;
    detail: string;
    price: string;
  }) => {
    setEditingCustomSectionId(item.id);
    setCustomSectionTitle(item.title);
    setCustomSectionSubtitle(item.subtitle);
    setCustomSectionDetail(item.detail);
    setCustomSectionPrice(item.price);
    setShowCustomSectionModal(true);
  };

  const handleSaveCustomSection = async () => {
    if (!customSectionTitle.trim()) {
      showToast("error", "Please provide a section or card title");
      return;
    }

    let updatedItems;
    if (editingCustomSectionId) {
      updatedItems = industryItems.map((item) =>
        item.id === editingCustomSectionId
          ? {
              ...item,
              title: customSectionTitle.trim(),
              subtitle: customSectionSubtitle.trim() || "Custom Info",
              detail: customSectionDetail.trim() || "",
              price: customSectionPrice.trim() || "Info",
            }
          : item
      );
      setIndustryItems(updatedItems);
      showToast("success", `Card "${customSectionTitle}" updated!`);
    } else {
      const newItem = {
        id: `custom_${Date.now()}`,
        title: customSectionTitle.trim(),
        subtitle: customSectionSubtitle.trim() || "Custom Info",
        detail: customSectionDetail.trim() || "",
        price: customSectionPrice.trim() || "Info",
      };
      updatedItems = [...industryItems, newItem];
      setIndustryItems(updatedItems);
      showToast("success", `✨ Created new section "${customSectionTitle}"!`);
    }

    try {
      await fetch("/api/automations", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ industryItems: updatedItems }),
      });
    } catch (e) {
      console.error(e);
    }

    setShowCustomSectionModal(false);
  };

  const handleDeleteCustomSection = async (id: string, title?: string) => {
    const updatedItems = industryItems.filter((item) => item.id !== id);
    setIndustryItems(updatedItems);
    showToast("success", `Removed "${title || "Custom Section"}".`);
    try {
      await fetch("/api/automations", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ industryItems: updatedItems }),
      });
    } catch (e) {
      console.error(e);
    }
  };

  // =========================================================================
  // MULTIPLE CUSTOM SECTIONS HANDLERS (Sections with custom titles & labels)
  // =========================================================================
  const handleCreateSectionFromTemplate = (templateKey: string, customTitle?: string) => {
    const tmpl = SECTION_TEMPLATES.find((t) => t.key === templateKey) || SECTION_TEMPLATES[0];
    const resolvedTitle = (customTitle || newSectionModalTitle).trim() || tmpl.title;

    const newSection: CustomSectionBlock = {
      id: `sec_${Date.now()}`,
      title: resolvedTitle,
      subtitle: tmpl.subtitle,
      fields: tmpl.fields.map((f) => ({ ...f })),
      items: [],
    };

    const updated = [...customSections, newSection];
    setCustomSections(updated);
    setShowAddSectionModal(false);
    setNewSectionModalTitle("");
    showToast("success", `✨ Created new section: "${resolvedTitle}"!`);

    fetch("/api/automations", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customSections: updated }),
    }).catch(console.error);
  };

  const handleDeleteSectionBlock = (sectionId: string, title: string) => {
    const updated = customSections.filter((s) => s.id !== sectionId);
    setCustomSections(updated);
    showToast("success", `Removed section "${title}".`);
    fetch("/api/automations", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customSections: updated }),
    }).catch(console.error);
  };

  const handleToggleSectionLabels = (sectionId: string) => {
    setSectionEditingLabels((prev) => ({
      ...prev,
      [sectionId]: !prev[sectionId],
    }));
  };

  const handleUpdateSectionFieldLabel = (sectionId: string, fieldId: string, newLabel: string) => {
    setCustomSections((prev) =>
      prev.map((sec) =>
        sec.id === sectionId
          ? {
              ...sec,
              fields: sec.fields.map((f) => (f.id === fieldId ? { ...f, label: newLabel } : f)),
            }
          : sec
      )
    );
  };

  const handleAddSectionField = (sectionId: string) => {
    const label = (sectionNewFieldLabel[sectionId] || "").trim();
    if (!label) return;
    const placeholder = (sectionNewFieldPlaceholder[sectionId] || "").trim();

    const newField: CustomSectionField = {
      id: `f_${Date.now()}`,
      label,
      placeholder: placeholder || `Enter ${label}...`,
      isDefault: false,
    };

    setCustomSections((prev) =>
      prev.map((sec) =>
        sec.id === sectionId ? { ...sec, fields: [...sec.fields, newField] } : sec
      )
    );

    setSectionNewFieldLabel((prev) => ({ ...prev, [sectionId]: "" }));
    setSectionNewFieldPlaceholder((prev) => ({ ...prev, [sectionId]: "" }));
    showToast("success", `Added label "${label}" to section!`);
  };

  const handleDeleteSectionField = (sectionId: string, fieldId: string) => {
    setCustomSections((prev) =>
      prev.map((sec) =>
        sec.id === sectionId
          ? { ...sec, fields: sec.fields.filter((f) => f.id !== fieldId) }
          : sec
      )
    );
  };

  const handleSaveSectionItem = (sectionId: string, e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const section = customSections.find((s) => s.id === sectionId);
    if (!section) return;

    const values = sectionFormValues[sectionId] || {};
    const titleField = section.fields[0];
    const resolvedTitle = values[titleField?.id || "title"]?.trim();

    if (!resolvedTitle) {
      showToast("error", `Please provide ${titleField?.label || "a title"}`);
      return;
    }

    const editingId = sectionEditingItemId[sectionId];
    let updatedSections: CustomSectionBlock[];

    if (editingId) {
      updatedSections = customSections.map((sec) => {
        if (sec.id !== sectionId) return sec;
        const updatedItems = sec.items.map((item) => {
          if (item.id !== editingId) return item;
          const extraFields = sec.fields.slice(4).map((f) => ({
            label: f.label,
            value: values[f.id] || "",
          }));
          return {
            ...item,
            title: resolvedTitle,
            subtitle: values[sec.fields[1]?.id || "subtitle"] || "",
            detail: values[sec.fields[2]?.id || "detail"] || "",
            price: values[sec.fields[3]?.id || "price"] || "Active",
            extraFields,
          };
        });
        return { ...sec, items: updatedItems };
      });
      showToast("success", `Updated card in ${section.title}!`);
    } else {
      const extraFields = section.fields.slice(4).map((f) => ({
        label: f.label,
        value: values[f.id] || "",
      }));
      const newItem: CustomSectionItem = {
        id: `item_${Date.now()}`,
        title: resolvedTitle,
        subtitle: values[section.fields[1]?.id || "subtitle"] || "",
        detail: values[section.fields[2]?.id || "detail"] || "",
        price: values[section.fields[3]?.id || "price"] || "Active",
        extraFields,
      };

      updatedSections = customSections.map((sec) =>
        sec.id === sectionId ? { ...sec, items: [...sec.items, newItem] } : sec
      );
      showToast("success", `Added to ${section.title}!`);
    }

    setCustomSections(updatedSections);
    setSectionEditingItemId((prev) => ({ ...prev, [sectionId]: null }));
    setSectionFormValues((prev) => ({ ...prev, [sectionId]: {} }));

    fetch("/api/automations", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customSections: updatedSections }),
    }).catch(console.error);
  };

  const handleStartEditSectionItem = (sectionId: string, item: CustomSectionItem) => {
    const section = customSections.find((s) => s.id === sectionId);
    if (!section) return;

    setSectionEditingItemId((prev) => ({ ...prev, [sectionId]: item.id }));
    setSectionEditingLabels((prev) => ({ ...prev, [sectionId]: false }));

    const values: Record<string, string> = {
      [section.fields[0]?.id || "title"]: item.title,
      [section.fields[1]?.id || "subtitle"]: item.subtitle,
      [section.fields[2]?.id || "detail"]: item.detail,
      [section.fields[3]?.id || "price"]: item.price,
    };

    if (item.extraFields) {
      item.extraFields.forEach((ef) => {
        const matchingField = section.fields.find((f) => f.label === ef.label);
        if (matchingField) {
          values[matchingField.id] = ef.value;
        }
      });
    }

    setSectionFormValues((prev) => ({ ...prev, [sectionId]: values }));
  };

  const handleCancelEditSectionItem = (sectionId: string) => {
    setSectionEditingItemId((prev) => ({ ...prev, [sectionId]: null }));
    setSectionFormValues((prev) => ({ ...prev, [sectionId]: {} }));
  };

  const handleDeleteSectionItem = (sectionId: string, itemId: string, title: string) => {
    const updatedSections = customSections.map((sec) =>
      sec.id === sectionId
        ? { ...sec, items: sec.items.filter((item) => item.id !== itemId) }
        : sec
    );
    setCustomSections(updatedSections);
    showToast("success", `Removed "${title}".`);
    fetch("/api/automations", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customSections: updatedSections }),
    }).catch(console.error);
  };

  // Keyword rules handlers
  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTrigger.trim() || !newReply.trim()) return;

    const newRule: AutomationRule = {
      id: `rule_${Date.now()}`,
      trigger: newTrigger.trim(),
      replyText: newReply.trim(),
      enabled: true,
    };

    setRules([...rules, newRule]);
    setNewTrigger("");
    setNewReply("");
    showToast("success", `Keyword trigger "${newRule.trigger}" created!`);
  };

  const handleDeleteRule = (id: string) => {
    setRules(rules.filter((r) => r.id !== id));
  };

  // Add Custom Workflow
  const handleCreateCustomWorkflow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customFlowName.trim()) {
      showToast("error", "Please provide a workflow name");
      return;
    }

    const newFlow: WorkflowItem = {
      id: `wf_${Date.now()}`,
      key: "custom",
      name: customFlowName.trim(),
      description: customFlowDesc.trim() || "Automated custom workflow",
      iconType: "zap",
      iconBg: "bg-emerald-100",
      iconColor: "text-emerald-700",
      enabled: true,
      status: "active",
    };

    setWorkflows([...workflows, newFlow]);
    setCustomFlowName("");
    setCustomFlowDesc("");
    setShowCreateModal(false);
    showToast("success", `Created "${newFlow.name}"!`);
  };

  // Live bot test
  const handleSendTest = async () => {
    if (!testPhone.trim()) {
      showToast("error", "Please enter a test phone number");
      return;
    }

    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/automations/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: testPhone.replace(/\D/g, ""),
          type: "welcome",
        }),
      });

      const json = await res.json();
      if (json.success) {
        setTestResult({
          success: true,
          message: `✅ Test WhatsApp message dispatched to +${testPhone}!`,
        });
      } else {
        setTestResult({
          success: false,
          message: `❌ Failed: ${json.error || "Meta API error"}`,
        });
      }
    } catch (e: any) {
      setTestResult({ success: false, message: `❌ Error: ${e.message}` });
    } finally {
      setTesting(false);
    }
  };

  // Webhook simulator
  const handleSimulateWebhook = async (actionText: string) => {
    setSimulating(true);
    setSimulateResult(null);
    try {
      const res = await fetch("/api/diagnostic/simulate-webhook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: testPhone.replace(/\D/g, "") || (whatsappInfo?.phone || "").replace(/\D/g, ""),
          text: actionText,
        }),
      });

      const json = await res.json();
      if (json.success) {
        const reply = json.webhookResult?.reply || "Webhook response received";
        setSimulateResult({
          success: true,
          message: `✅ Bot successfully replied to "${actionText}":\n\n${reply}`,
        });
      } else {
        setSimulateResult({
          success: false,
          message: `❌ Webhook simulation error: ${json.error}`,
        });
      }
    } catch (e: any) {
      setSimulateResult({
        success: false,
        message: `❌ Network error: ${e.message}`,
      });
    } finally {
      setSimulating(false);
    }
  };

  // Filter workflows list based on the 4 pills: All (6), Active, Paused, Draft
  const filteredWorkflows = workflows.filter((wf) => {
    if (workflowFilter === "active") return wf.enabled === true;
    if (workflowFilter === "paused") return wf.enabled === false;
    if (workflowFilter === "draft") return wf.status === "draft";
    return true;
  });

  return (
    <div className="w-full space-y-6 font-sans pb-24">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          className={`fixed top-6 right-6 z-50 px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 border text-xs font-bold animate-in fade-in slide-in-from-top-2 ${
            toastMessage.type === "success"
              ? "bg-slate-900 text-emerald-400 border-slate-700"
              : "bg-rose-950 text-rose-300 border-rose-800"
          }`}
        >
          {toastMessage.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-400" />
          )}
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE 1: WORKFLOWS LIST VIEW (From User Request & Previous Screenshot)     */}
      {/* ========================================================================= */}
      {viewMode === "workflows" && (
        <div className="space-y-6 animate-in fade-in">
          {/* Top Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Automation</h1>
              <p className="text-sm text-gray-500 mt-0.5">Create and manage automated workflows</p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowCreateModal(true)}
                className="px-4 py-2 bg-[#00a884] hover:bg-[#008f6f] text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>Create Workflow</span>
              </button>

              <button
                type="button"
                onClick={handleSaveAll}
                disabled={saving}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? "Saving..." : "Save Changes"}</span>
              </button>
            </div>
          </div>

          {/* Filter Pills (All (6), Active, Paused, Draft) */}
          <div className="flex items-center gap-2 overflow-x-auto [scrollbar-width:none]">
            <button
              type="button"
              onClick={() => setWorkflowFilter("all")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                workflowFilter === "all"
                  ? "bg-emerald-100 text-emerald-800 shadow-2xs font-bold"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              All ({workflows.length})
            </button>

            <button
              type="button"
              onClick={() => setWorkflowFilter("active")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                workflowFilter === "active"
                  ? "bg-emerald-100 text-emerald-800 shadow-2xs font-bold"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Active
            </button>

            <button
              type="button"
              onClick={() => setWorkflowFilter("paused")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                workflowFilter === "paused"
                  ? "bg-emerald-100 text-emerald-800 shadow-2xs font-bold"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Paused
            </button>

            <button
              type="button"
              onClick={() => setWorkflowFilter("draft")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                workflowFilter === "draft"
                  ? "bg-emerald-100 text-emerald-800 shadow-2xs font-bold"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Draft
            </button>
          </div>

          {/* Workflow Cards List */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-xs divide-y divide-gray-100 overflow-hidden">
            {filteredWorkflows.map((wf) => {
              return (
                <div
                  key={wf.id}
                  className="p-4 sm:p-5 flex items-center justify-between gap-4 transition-colors hover:bg-slate-50/60"
                >
                  {/* Left Column: Icon + Title + Description */}
                  <div
                    onClick={() => {
                      if (wf.key === "autoreply") openConfigView("industry");
                      else openConfigView("messages");
                    }}
                    className="flex items-center gap-4 min-w-0 cursor-pointer flex-1"
                  >
                    <div
                      className={`w-12 h-12 rounded-full ${wf.iconBg} ${wf.iconColor} flex items-center justify-center shrink-0 shadow-2xs`}
                    >
                      {wf.iconType === "whatsapp" && <FaWhatsapp className="w-6 h-6 text-[#00a884]" />}
                      {wf.iconType === "calendar" && <Calendar className="w-5 h-5" />}
                      {wf.iconType === "zap" && <Zap className="w-5 h-5 fill-current" />}
                      {wf.iconType === "gift" && <Gift className="w-5 h-5" />}
                      {wf.iconType === "star" && <Star className="w-5 h-5 fill-current" />}
                    </div>

                    <div className="min-w-0">
                      <h3 className="font-bold text-gray-900 text-base leading-tight truncate">
                        {wf.name}
                      </h3>
                      <p className="text-xs text-gray-500 mt-1 leading-normal truncate">
                        {wf.description}
                      </p>
                    </div>
                  </div>

                  {/* Right Column: Toggle Switch + Edit Pencil + More Options */}
                  <div className="flex items-center gap-3 shrink-0">
                    {/* Toggle Switch */}
                    <button
                      type="button"
                      onClick={() => handleToggleWorkflow(wf.id)}
                      aria-pressed={wf.enabled}
                      className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        wf.enabled ? "bg-[#00a884]" : "bg-slate-200"
                      }`}
                      title={wf.enabled ? "Turn Off" : "Turn On"}
                    >
                      <span
                        className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                          wf.enabled ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>

                    {/* Pencil Edit Icon: Opens dedicated category config page */}
                    <button
                      type="button"
                      onClick={() => {
                        if (wf.key === "autoreply") openConfigView("industry");
                        else openConfigView("messages");
                      }}
                      className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                      title="Configure dedicated page"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>

                    {/* 3-dots Menu Icon */}
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setActiveMenuId(activeMenuId === wf.id ? null : wf.id)}
                        className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </button>

                      {activeMenuId === wf.id && (
                        <div className="absolute right-0 mt-1 w-44 bg-white border border-slate-200 rounded-xl shadow-lg z-30 py-1 text-xs">
                          <button
                            onClick={() => {
                              openConfigView(wf.key === "autoreply" ? "industry" : "messages");
                              setActiveMenuId(null);
                            }}
                            className="w-full text-left px-3 py-2 hover:bg-slate-50 font-semibold text-slate-700 flex items-center gap-2"
                          >
                            <Pencil className="w-3.5 h-3.5 text-slate-500" />
                            Configure Page
                          </button>
                          <button
                            onClick={() => {
                              handleToggleWorkflow(wf.id);
                              setActiveMenuId(null);
                            }}
                            className="w-full text-left px-3 py-2 hover:bg-slate-50 font-semibold text-slate-700 flex items-center gap-2"
                          >
                            <Zap className="w-3.5 h-3.5 text-amber-500" />
                            {wf.enabled ? "Pause Flow" : "Activate Flow"}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE 2: DEDICATED CATEGORY CONFIGURATION PAGE (Exact Matching Screenshot)  */}
      {/* ========================================================================= */}
      {viewMode === "config" && (
        <div className="space-y-6 animate-in fade-in">
          {/* Top Bar with Category Automation Header & Save Button */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                {catLabel} Automation
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Configure your WhatsApp bot offerings, reply messages &amp; live testing
              </p>
            </div>

            <button
              type="button"
              onClick={handleSaveAll}
              disabled={saving}
              className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 disabled:opacity-50 w-fit"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? "Saving..." : "Save All Changes"}</span>
            </button>
          </div>

          {/* 1. TOP TAB BAR (Mobile Dropdown Selector vs Desktop Tab Bar) */}
          {/* Mobile View: Dropdown Button Selector */}
          <div className="sm:hidden relative w-full mb-3">
            <button
              type="button"
              onClick={() => setMobileTabDropdownOpen(!mobileTabDropdownOpen)}
              className="w-full bg-white border border-slate-300 rounded-2xl px-4 py-3 flex items-center justify-between text-xs font-bold text-slate-900 shadow-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 active:scale-[0.99] transition-all"
            >
              <div className="flex items-center gap-2.5">
                {activeConfigTab === "industry" && (
                  <>
                    {isTurf && <Trophy className="w-4 h-4 text-[#00a884]" />}
                    {isClinic && <Stethoscope className="w-4 h-4 text-blue-600" />}
                    {isInstitution && <GraduationCap className="w-4 h-4 text-indigo-600" />}
                    {isEcommerce && <ShoppingBag className="w-4 h-4 text-violet-600" />}
                    {isRestaurant && <UtensilsCrossed className="w-4 h-4 text-orange-600" />}
                    {isRealestate && <Building2 className="w-4 h-4 text-cyan-600" />}
                    {isOther && <Sparkles className="w-4 h-4 text-emerald-600" />}
                    <span>
                      {isTurf
                        ? "Turf Time Slots"
                        : isClinic
                        ? "Clinic Doctors"
                        : isInstitution
                        ? "Courses & Admissions"
                        : isEcommerce
                        ? "Product Catalog"
                        : isRestaurant
                        ? "Menu & Tables"
                        : isRealestate
                        ? "Property Listings"
                        : `${catLabel} Services`}
                    </span>
                    <span className="bg-[#e6f4ea] text-[#00a884] text-[10px] font-bold px-2 py-0.5 rounded-full">
                      {isTurf ? turfSlots.length : isClinic ? doctors.length : industryItems.length}
                    </span>
                  </>
                )}
                {activeConfigTab === "messages" && (
                  <>
                    <MessageSquare className="w-4 h-4 text-indigo-600" />
                    <span>Reply Messages</span>
                  </>
                )}
                {activeConfigTab === "test" && (
                  <>
                    <Zap className="w-4 h-4 text-amber-500" />
                    <span>Live Bot Test</span>
                  </>
                )}
              </div>
              <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${mobileTabDropdownOpen ? "rotate-180" : ""}`} />
            </button>

            {mobileTabDropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-20"
                  onClick={() => setMobileTabDropdownOpen(false)}
                />
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-2xl shadow-xl z-30 p-1.5 space-y-1 animate-in fade-in slide-in-from-top-1">
                  {/* Option 1: Category engine */}
                  <button
                    type="button"
                    onClick={() => {
                      setActiveConfigTab("industry");
                      setMobileTabDropdownOpen(false);
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between transition-colors ${
                      activeConfigTab === "industry"
                        ? "bg-emerald-50 text-emerald-900 border border-emerald-200"
                        : "hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      {isTurf && <Trophy className="w-4 h-4 text-[#00a884]" />}
                      {isClinic && <Stethoscope className="w-4 h-4 text-blue-600" />}
                      {isInstitution && <GraduationCap className="w-4 h-4 text-indigo-600" />}
                      {isEcommerce && <ShoppingBag className="w-4 h-4 text-violet-600" />}
                      {isRestaurant && <UtensilsCrossed className="w-4 h-4 text-orange-600" />}
                      {isRealestate && <Building2 className="w-4 h-4 text-cyan-600" />}
                      {isOther && <Sparkles className="w-4 h-4 text-emerald-600" />}
                      <span>
                        {isTurf
                          ? "Turf Time Slots"
                          : isClinic
                          ? "Clinic Doctors"
                          : isInstitution
                          ? "Courses & Admissions"
                          : isEcommerce
                          ? "Product Catalog"
                          : isRestaurant
                          ? "Menu & Tables"
                          : isRealestate
                          ? "Property Listings"
                          : `${catLabel} Services`}
                      </span>
                    </div>
                    <span className="bg-[#e6f4ea] text-[#00a884] text-[10px] font-bold px-2 py-0.5 rounded-full">
                      {isTurf ? turfSlots.length : isClinic ? doctors.length : industryItems.length}
                    </span>
                  </button>

                  {/* Option 2: Reply Messages */}
                  <button
                    type="button"
                    onClick={() => {
                      setActiveConfigTab("messages");
                      setMobileTabDropdownOpen(false);
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2.5 transition-colors ${
                      activeConfigTab === "messages"
                        ? "bg-emerald-50 text-emerald-900 border border-emerald-200"
                        : "hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <MessageSquare className="w-4 h-4 text-indigo-600" />
                    <span>Reply Messages</span>
                  </button>

                  {/* Option 3: Live Bot Test */}
                  <button
                    type="button"
                    onClick={() => {
                      setActiveConfigTab("test");
                      setMobileTabDropdownOpen(false);
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2.5 transition-colors ${
                      activeConfigTab === "test"
                        ? "bg-emerald-50 text-emerald-900 border border-emerald-200"
                        : "hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <Zap className="w-4 h-4 text-amber-500" />
                    <span>Live Bot Test</span>
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Desktop & Tablet View: Horizontal Tab Bar */}
          <div className="hidden sm:flex bg-[#f1f5f9] p-1.5 rounded-2xl items-center justify-between overflow-x-auto [scrollbar-width:none]">
            <div className="flex items-center gap-1.5 w-full">
              {/* Tab 1: Selected Business Category Engine */}
              <button
                type="button"
                data-tour="auto-tab-offerings"
                onClick={() => setActiveConfigTab("industry")}
                className={`py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
                  activeConfigTab === "industry"
                    ? "bg-white text-slate-900 border border-slate-300 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {isTurf && <Trophy className="w-4 h-4 text-[#00a884]" />}
                {isClinic && <Stethoscope className="w-4 h-4 text-blue-600" />}
                {isInstitution && <GraduationCap className="w-4 h-4 text-indigo-600" />}
                {isEcommerce && <ShoppingBag className="w-4 h-4 text-violet-600" />}
                {isRestaurant && <UtensilsCrossed className="w-4 h-4 text-orange-600" />}
                {isRealestate && <Building2 className="w-4 h-4 text-cyan-600" />}
                {isOther && <Sparkles className="w-4 h-4 text-emerald-600" />}
                <span>
                  {isTurf
                    ? "Turf Time Slots"
                    : isClinic
                    ? "Clinic Doctors"
                    : isInstitution
                    ? "Courses & Admissions"
                    : isEcommerce
                    ? "Product Catalog"
                    : isRestaurant
                    ? "Menu & Tables"
                    : isRealestate
                    ? "Property Listings"
                    : `${catLabel} Services`}
                </span>
                <span className="bg-[#e6f4ea] text-[#00a884] text-[11px] font-bold px-2 py-0.5 rounded-full">
                  {isTurf ? turfSlots.length : isClinic ? doctors.length : industryItems.length}
                </span>
              </button>

              {/* Tab 3: Reply Messages */}
              <button
                type="button"
                data-tour="auto-tab-messages"
                onClick={() => setActiveConfigTab("messages")}
                className={`py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
                  activeConfigTab === "messages"
                    ? "bg-white text-slate-900 border border-slate-300 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <MessageSquare className="w-4 h-4 text-indigo-600" />
                <span>Reply Messages</span>
              </button>

              {/* Tab 4: Live Bot Test */}
              <button
                type="button"
                onClick={() => setActiveConfigTab("test")}
                className={`py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
                  activeConfigTab === "test"
                    ? "bg-white text-slate-900 border border-slate-300 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Zap className="w-4 h-4 text-amber-500" />
                <span>Live Bot Test</span>
              </button>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* TAB CONTENT A: TURF TIME SLOTS (Exact Match to User Screenshot)           */}
          {/* ========================================================================= */}
          {activeConfigTab === "industry" && isTurf && (
            <div className="space-y-6 animate-in fade-in">
              {/* Two-Column Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Column: + Add / Edit Turf Time Slot */}
                <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base leading-tight">
                      {editingTurfSlotId ? "Edit Turf Time Slot" : "+ Add New Turf Time Slot"}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      {editingTurfSlotId
                        ? "Update pitch, start & end time, and price."
                        : "Set pitch, start & end time, and price."}
                    </p>
                  </div>

                  <form onSubmit={handleAddTurfSlot} className="space-y-4">
                    {/* Pitch / Ground Name */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Pitch / Ground Name:
                      </label>
                      <input
                        type="text"
                        value={newPitchName}
                        onChange={(e) => setNewPitchName(e.target.value)}
                        placeholder="Main Pitch (7v7)"
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#009b5a]"
                      />
                    </div>

                    {/* Match Time Slot (Start - End) */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Match Time Slot (Start - End):
                      </label>
                      <input
                        type="text"
                        value={newSlotTime}
                        onChange={(e) => setNewSlotTime(e.target.value)}
                        placeholder="06:00 PM - 07:00 PM"
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#009b5a]"
                      />

                      {/* Quick Chips matching screenshot */}
                      <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                        {["06:00 PM", "07:00 PM", "08:00 PM", "09:00 PM", "10:00 PM"].map((chip) => (
                          <button
                            key={chip}
                            type="button"
                            onClick={() => {
                              const [h, m, period] = chip.split(/[: ]/);
                              let nextH = parseInt(h, 10) + 1;
                              if (nextH > 12) nextH = 1;
                              const endFormatted = `${String(nextH).padStart(2, "0")}:${m} ${period}`;
                              setNewSlotTime(`${chip} - ${endFormatted}`);
                            }}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 text-slate-600 transition-colors"
                          >
                            {chip}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Slot Label & Price (Side by Side) */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Slot Label:
                        </label>
                        <input
                          type="text"
                          value={newSlotLabel}
                          onChange={(e) => setNewSlotLabel(e.target.value)}
                          placeholder="Evening Match"
                          className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#009b5a]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Price (₹ / hr):
                        </label>
                        <input
                          type="number"
                          value={newSlotPrice}
                          onChange={(e) => setNewSlotPrice(e.target.value)}
                          placeholder="1200"
                          className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#009b5a]"
                        />
                      </div>
                    </div>

                    {/* Action Buttons: Add or Save + Cancel */}
                    <div className="flex items-center gap-2 pt-1">
                      {editingTurfSlotId && (
                        <button
                          type="button"
                          onClick={handleCancelEditTurfSlot}
                          className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors"
                        >
                          Cancel
                        </button>
                      )}
                      <button
                        type="submit"
                        disabled={addingSlot}
                        className="flex-1 py-3 bg-[#009b5a] hover:bg-[#00854d] text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 active:scale-[0.99] disabled:opacity-50"
                      >
                        {editingTurfSlotId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                        <span>{addingSlot ? "Saving..." : editingTurfSlotId ? "Save Changes" : "+ Add Turf Time Slot"}</span>
                      </button>
                    </div>
                  </form>
                </div>

                {/* Right Column: Current Turf Time Slots & Custom Sections */}
                <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-slate-900 text-base leading-tight">
                        Current Turf Time Slots ({turfSlots.length + industryItems.length})
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">
                        These are the slots and custom cards your customers see when they message your WhatsApp bot.
                      </p>
                    </div>

                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#e6f4ea] text-[#00a884] border border-[#a6e7c7] shrink-0">
                      Auto-Hides When Booked
                    </span>
                  </div>

                  {/* 2-Column Grid of Slot Cards + Custom Cards + Dashed Add Square */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {/* 1. Base Turf Slot Cards */}
                    {turfSlots.map((slot) => (
                      <div
                        key={slot._id}
                        className={`p-3.5 bg-white border rounded-xl shadow-2xs space-y-2 transition-all ${
                          editingTurfSlotId === slot._id
                            ? "border-[#009b5a] ring-2 ring-[#009b5a]/30 bg-emerald-50/20"
                            : "border-slate-200 hover:border-[#009b5a]/60"
                        }`}
                      >
                        {/* Top Row: Pitch name & Edit/Delete Actions */}
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-slate-600 tracking-wider uppercase">
                            {slot.pitchName || "PITCH 1 (7v7)"}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleStartEditTurfSlot(slot)}
                              className="text-slate-400 hover:text-[#009b5a] p-1 rounded transition-colors"
                              title="Edit slot"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteTurfSlot(slot._id, slot.slotTime)}
                              className="text-slate-400 hover:text-rose-600 p-1 rounded transition-colors"
                              title="Delete slot"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Middle Row: Clock Time */}
                        <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                          <Clock className="w-4 h-4 text-slate-500 shrink-0" />
                          <span>{slot.slotTime}</span>
                        </div>

                        {/* Bottom Row: Label & Price */}
                        <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                          <span className="text-slate-500 font-medium">
                            {slot.label || "Standard Match"}
                          </span>
                          <span className="font-bold text-slate-900">
                            ₹{slot.price} <span className="font-normal text-slate-400 text-[10px]">/hr</span>
                          </span>
                        </div>
                      </div>
                    ))}

                    {/* 2. Custom Section Cards Created by User (e.g. Office Location, Ground Rules) */}
                    {industryItems.map((item) => (
                      <div
                        key={item.id}
                        className="p-3.5 bg-emerald-50/25 border border-emerald-200/80 rounded-xl shadow-2xs space-y-2 hover:border-[#009b5a] transition-all"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-extrabold text-[#009b5a] uppercase tracking-wider bg-emerald-100/70 px-2 py-0.5 rounded-full">
                            {item.subtitle || "Custom Section"}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleStartEditCustomSection(item)}
                              className="text-slate-400 hover:text-[#009b5a] p-1 rounded transition-colors"
                              title="Edit custom card"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCustomSection(item.id, item.title)}
                              className="text-slate-400 hover:text-rose-600 p-1 rounded transition-colors"
                              title="Delete custom card"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="text-sm font-bold text-slate-900 leading-snug">
                          {item.title}
                        </div>

                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {item.detail}
                        </p>

                        <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                          <span className="text-slate-400 text-[11px]">Badge / Detail</span>
                          <span className="font-semibold text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200 text-[11px]">
                            {item.price || "Active"}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB CONTENT B: CLINIC DOCTORS                                             */}
          {/* ========================================================================= */}
          {activeConfigTab === "industry" && isClinic && (
            <div className="space-y-6 animate-in fade-in">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left: Add / Edit Doctor Form */}
                <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base leading-tight">
                      {editingDoctorId ? "Edit Doctor" : "+ Add New Doctor"}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      {editingDoctorId
                        ? "Update doctor details, specialty, and timings."
                        : "Add specialist, consultation timings, and fees."}
                    </p>
                  </div>

                  <form onSubmit={handleAddDoctor} className="space-y-3">
                    <div>
                      <label className="text-xs font-bold text-slate-700">Doctor Name</label>
                      <input
                        type="text"
                        value={newDocName}
                        onChange={(e) => setNewDocName(e.target.value)}
                        placeholder="Dr. Sarah"
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#009b5a]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700">Specialty</label>
                      <input
                        type="text"
                        value={newDocSpecialty}
                        onChange={(e) => setNewDocSpecialty(e.target.value)}
                        placeholder="General Physician"
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#009b5a]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700">Consultation Timings</label>
                      <input
                        type="text"
                        value={newDocTimings}
                        onChange={(e) => setNewDocTimings(e.target.value)}
                        placeholder="11:00 AM - 03:00 PM"
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#009b5a]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700">Consultation Fee (₹)</label>
                      <input
                        type="number"
                        value={newDocFee}
                        onChange={(e) => setNewDocFee(e.target.value)}
                        placeholder="500"
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#009b5a]"
                      />
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      {editingDoctorId && (
                        <button
                          type="button"
                          onClick={handleCancelEditDoctor}
                          className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors"
                        >
                          Cancel
                        </button>
                      )}
                      <button
                        type="submit"
                        disabled={addingDoctor}
                        className="flex-1 py-2.5 bg-[#009b5a] hover:bg-[#00854d] text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5"
                      >
                        {editingDoctorId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                        <span>{addingDoctor ? "Saving..." : editingDoctorId ? "Save Changes" : "+ Add Doctor to Clinic"}</span>
                      </button>
                    </div>
                  </form>
                </div>

                {/* Right: Current Doctors List & Custom Sections */}
                <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                  <h3 className="font-bold text-slate-900 text-base">
                    Current Clinic Doctors ({doctors.length + industryItems.length})
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {/* 1. Base Doctor Cards */}
                    {doctors.map((doc) => (
                      <div
                        key={doc._id}
                        className={`p-3.5 bg-white border rounded-xl shadow-2xs space-y-2 transition-all ${
                          editingDoctorId === doc._id
                            ? "border-[#009b5a] ring-2 ring-[#009b5a]/30 bg-emerald-50/20"
                            : "border-slate-200 hover:border-emerald-300"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold text-slate-900">{doc.name}</span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleStartEditDoctor(doc)}
                              className="text-slate-400 hover:text-[#009b5a] p-1 rounded transition-colors"
                              title="Edit doctor"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteDoctor(doc._id, doc.name)}
                              className="text-slate-400 hover:text-rose-600 p-1 rounded transition-colors"
                              title="Delete doctor"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="text-xs font-semibold text-[#009b5a]">{doc.specialty}</p>
                        <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-100">
                          <span>{doc.timings}</span>
                          <span className="font-bold text-slate-900">₹{doc.fee}</span>
                        </div>
                      </div>
                    ))}

                    {/* 2. Custom Section Cards Created by User */}
                    {industryItems.map((item) => (
                      <div
                        key={item.id}
                        className="p-3.5 bg-emerald-50/25 border border-emerald-200/80 rounded-xl shadow-2xs space-y-2 hover:border-[#009b5a] transition-all"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-extrabold text-[#009b5a] uppercase tracking-wider bg-emerald-100/70 px-2 py-0.5 rounded-full">
                            {item.subtitle || "Custom Section"}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleStartEditCustomSection(item)}
                              className="text-slate-400 hover:text-[#009b5a] p-1 rounded transition-colors"
                              title="Edit custom card"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCustomSection(item.id, item.title)}
                              className="text-slate-400 hover:text-rose-600 p-1 rounded transition-colors"
                              title="Delete custom card"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="text-sm font-bold text-slate-900 leading-snug">
                          {item.title}
                        </div>

                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {item.detail}
                        </p>

                        <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                          <span className="text-slate-400 text-[11px]">Badge / Detail</span>
                          <span className="font-semibold text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200 text-[11px]">
                            {item.price || "Active"}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB CONTENT B2: INSTITUTIONS, E-COMMERCE, RESTAURANT, REAL ESTATE & OTHER */}
          {/* ========================================================================= */}
          {activeConfigTab === "industry" && isEcommerce && <EcommerceCatalogManager />}
          {activeConfigTab === "industry" && !isTurf && !isClinic && !isEcommerce && (
            <div className="space-y-6 animate-in fade-in">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Column: Add New Item + Customizable Labels */}
                <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-slate-900 text-base leading-tight">
                        {editingIndustryItemId ? "Edit" : "+ Add"}{" "}
                        {isInstitution ? "Course / Program" : isEcommerce ? "Product" : isRestaurant ? "Dish / Table" : isRealestate ? "Property" : "Service"}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">
                        {editingIndustryItemId ? "Update details and save changes." : "Customers see these options on WhatsApp."}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditingLabels((prev) => !prev)}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-colors shrink-0 ${
                        editingLabels
                          ? "bg-[#009b5a] text-white"
                          : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                      }`}
                    >
                      <Pencil className="w-3 h-3" />
                      <span>{editingLabels ? "Done" : "Customize Labels"}</span>
                    </button>
                  </div>

                  {editingLabels ? (
                    <div className="space-y-3 pt-1">
                      {customFields.length > 0 && (
                        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wide">
                              Edit Existing Labels
                            </span>
                            <button
                              type="button"
                              onClick={handleResetDefaultFields}
                              className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 underline"
                            >
                              Reset Defaults
                            </button>
                          </div>

                          {customFields.map((field) => (
                            <div key={field.id} className="flex items-center gap-1.5">
                              <input
                                type="text"
                                value={field.label}
                                onChange={(e) => handleUpdateFieldLabel(field.id, e.target.value)}
                                placeholder="Field label..."
                                className="flex-1 px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#009b5a]"
                              />
                              {!field.isDefault && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteCustomField(field.id)}
                                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                  title="Remove custom label"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="p-3 bg-emerald-50/60 border border-emerald-200 rounded-xl space-y-2">
                        <p className="text-[11px] font-bold text-[#0c4a2b] uppercase tracking-wide">
                          + Add New Label
                        </p>
                        <input
                          type="text"
                          value={newFieldLabel}
                          onChange={(e) => setNewFieldLabel(e.target.value)}
                          placeholder="New label name (e.g. Location, Deposit)"
                          className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#009b5a]"
                        />
                        <input
                          type="text"
                          value={newFieldPlaceholder}
                          onChange={(e) => setNewFieldPlaceholder(e.target.value)}
                          placeholder="Placeholder hint (optional)"
                          className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#009b5a]"
                        />
                        <button
                          type="button"
                          onClick={handleAddCustomField}
                          disabled={!newFieldLabel.trim()}
                          className="w-full py-2 bg-[#009b5a] hover:bg-[#00854d] disabled:opacity-50 text-white font-bold text-xs rounded-lg flex items-center justify-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Label</span>
                        </button>
                      </div>
                    </div>
                  ) : customFields.length === 0 ? (
                    <div className="py-10 px-4 border border-dashed border-slate-300 rounded-2xl bg-slate-50/70 flex flex-col items-center justify-center text-center space-y-3">
                      <p className="text-xs text-slate-500 max-w-xs">
                        No input fields added yet for <strong>{catLabel}</strong>. Add your own labels and placeholders to build your form.
                      </p>
                      <button
                        type="button"
                        onClick={() => setEditingLabels(true)}
                        className="px-4 py-2.5 bg-[#009b5a] hover:bg-[#00854d] text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add Input Label &amp; Placeholder</span>
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleAddIndustryItem} className="space-y-3">
                      {customFields.map((field) => {
                        const value =
                          field.id === "title"
                            ? newIndTitle
                            : field.id === "subtitle"
                            ? newIndSubtitle
                            : field.id === "detail"
                            ? newIndDetail
                            : field.id === "price"
                            ? newIndPrice
                            : extraFieldValues[field.id] || "";

                        const handleChange = (val: string) => {
                          if (field.id === "title") setNewIndTitle(val);
                          else if (field.id === "subtitle") setNewIndSubtitle(val);
                          else if (field.id === "detail") setNewIndDetail(val);
                          else if (field.id === "price") setNewIndPrice(val);
                          else setExtraFieldValues((prev) => ({ ...prev, [field.id]: val }));
                        };

                        return (
                          <div key={field.id}>
                            <label className="block text-xs font-bold text-slate-700 mb-1">
                              {field.label}:
                            </label>
                            <input
                              type="text"
                              value={value}
                              onChange={(e) => handleChange(e.target.value)}
                              placeholder={field.placeholder}
                              className={`w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs ${
                                field.id === "title" || field.id === "price" ? "font-semibold" : ""
                              } text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#009b5a]`}
                            />
                          </div>
                        );
                      })}

                      <div className="flex items-center gap-2">
                        {editingIndustryItemId && (
                          <button
                            type="button"
                            onClick={handleCancelEditIndustryItem}
                            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors"
                          >
                            Cancel
                          </button>
                        )}
                        <button
                          type="submit"
                          className="flex-1 py-2.5 bg-[#009b5a] hover:bg-[#00854d] text-white font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-1.5"
                        >
                          {editingIndustryItemId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                          <span>{editingIndustryItemId ? "Save Changes" : `Add to ${catLabel} Bot`}</span>
                        </button>
                      </div>
                    </form>
                  )}
                </div>

                {/* Right Column: Active Catalog Items */}
                <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">
                        Active {isInstitution ? "Courses & Counseling" : isEcommerce ? "Products" : isRestaurant ? "Menu & Tables" : isRealestate ? "Properties" : `${catLabel} Offerings`} ({industryItems.length})
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Shown automatically when customers message your WhatsApp bot.
                      </p>
                    </div>
                    <span className="px-3 py-1 bg-[#eafaf1] text-[#009b5a] text-[11px] font-bold rounded-full border border-[#a6e7c7]">
                      Auto-Synced
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {industryItems.map((item) => (
                      <div
                        key={item.id}
                        className={`p-4 rounded-2xl border transition-all space-y-2.5 ${
                          editingIndustryItemId === item.id
                            ? "border-[#009b5a] bg-emerald-50/30 ring-2 ring-[#009b5a]/20"
                            : "border-slate-200 bg-slate-50/50 hover:bg-white hover:border-emerald-300"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="font-bold text-slate-900 text-sm">{item.title}</h4>
                            <p className="text-[11px] font-semibold text-[#009b5a] mt-0.5">{item.subtitle}</p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleStartEditIndustryItem(item)}
                              className="p-1.5 text-slate-400 hover:text-[#009b5a] hover:bg-emerald-50 rounded-lg transition-colors"
                              title="Edit item"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteIndustryItem(item.id)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                              title="Remove item"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">{item.detail}</p>
                        {item.extraFields && item.extraFields.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {item.extraFields.map((ef, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 bg-white border border-slate-200 rounded-md text-[11px] text-slate-700"
                              >
                                <strong className="font-semibold text-slate-900">{ef.label}:</strong> {ef.value}
                              </span>
                            ))}
                          </div>
                        )}
                        <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between text-xs">
                          <span className="text-slate-500 font-medium">WhatsApp Quote</span>
                          <span className="font-bold text-slate-900">{item.price}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* ADDITIONAL CUSTOM SECTIONS (WITH CUSTOM TITLES & CUSTOMIZABLE LABELS)      */}
          {/* ========================================================================= */}
          {activeConfigTab === "industry" && customSections.length > 0 && (
            <div className="space-y-8 pt-4">
              {customSections.map((sec) => (
                <div key={sec.id} className="space-y-4 pt-6 border-t border-slate-200 animate-in fade-in">
                  {/* Section Top Header Bar */}
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#009b5a]" />
                      <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">
                        {sec.title}
                      </h3>
                      <span className="px-2.5 py-0.5 bg-[#eafaf1] text-[#009b5a] border border-[#a6e7c7] rounded-full text-[10px] font-bold">
                        {sec.items.length} {sec.items.length === 1 ? "item" : "items"}
                      </span>
                      {sec.subtitle && (
                        <span className="text-xs text-slate-400 hidden sm:inline">
                          · {sec.subtitle}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleDeleteSectionBlock(sec.id, sec.title)}
                        className="px-2.5 py-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors"
                        title="Delete this entire section"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Delete Section</span>
                      </button>
                    </div>
                  </div>

                  {/* Two-Column Layout (Form on Left + Cards Grid on Right) */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Left Column: + Add / Edit Form + Customize Labels Button */}
                    <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-bold text-slate-900 text-base leading-tight">
                            {sectionEditingItemId[sec.id] ? "Edit" : "+ Add"} {sec.title}
                          </h3>
                          <p className="text-xs text-slate-500 mt-1">
                            {sectionEditingItemId[sec.id]
                              ? "Update details and save changes."
                              : "Customers see these options on WhatsApp."}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleToggleSectionLabels(sec.id)}
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-colors shrink-0 ${
                            sectionEditingLabels[sec.id]
                              ? "bg-[#009b5a] text-white"
                              : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                          }`}
                        >
                          <Pencil className="w-3 h-3" />
                          <span>{sectionEditingLabels[sec.id] ? "Done" : "Customize Labels"}</span>
                        </button>
                      </div>

                      {sectionEditingLabels[sec.id] ? (
                        <div className="space-y-3 pt-1">
                          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
                            <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wide block">
                              Edit Existing Labels
                            </span>
                            {sec.fields.map((field) => (
                              <div key={field.id} className="flex items-center gap-1.5">
                                <input
                                  type="text"
                                  value={field.label}
                                  onChange={(e) => handleUpdateSectionFieldLabel(sec.id, field.id, e.target.value)}
                                  placeholder="Field label..."
                                  className="flex-1 px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#009b5a]"
                                />
                                {!field.isDefault && (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteSectionField(sec.id, field.id)}
                                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                    title="Remove custom label"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>

                          <div className="p-3 bg-emerald-50/60 border border-emerald-200 rounded-xl space-y-2">
                            <p className="text-[11px] font-bold text-[#0c4a2b] uppercase tracking-wide">
                              + Add New Label
                            </p>
                            <input
                              type="text"
                              value={sectionNewFieldLabel[sec.id] || ""}
                              onChange={(e) => setSectionNewFieldLabel((prev) => ({ ...prev, [sec.id]: e.target.value }))}
                              placeholder="New label name (e.g. Landmark, Direct Contact)"
                              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#009b5a]"
                            />
                            <input
                              type="text"
                              value={sectionNewFieldPlaceholder[sec.id] || ""}
                              onChange={(e) => setSectionNewFieldPlaceholder((prev) => ({ ...prev, [sec.id]: e.target.value }))}
                              placeholder="Placeholder hint (optional)"
                              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#009b5a]"
                            />
                            <button
                              type="button"
                              onClick={() => handleAddSectionField(sec.id)}
                              disabled={!(sectionNewFieldLabel[sec.id] || "").trim()}
                              className="w-full py-2 bg-[#009b5a] hover:bg-[#00854d] disabled:opacity-50 text-white font-bold text-xs rounded-lg flex items-center justify-center gap-1"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Add Label</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <form onSubmit={(e) => handleSaveSectionItem(sec.id, e)} className="space-y-3">
                          {sec.fields.map((field) => {
                            const values = sectionFormValues[sec.id] || {};
                            const val = values[field.id] || "";
                            return (
                              <div key={field.id}>
                                <label className="block text-xs font-bold text-slate-700 mb-1">
                                  {field.label}:
                                </label>
                                <input
                                  type="text"
                                  value={val}
                                  onChange={(e) => {
                                    const current = sectionFormValues[sec.id] || {};
                                    setSectionFormValues((prev) => ({
                                      ...prev,
                                      [sec.id]: { ...current, [field.id]: e.target.value },
                                    }));
                                  }}
                                  placeholder={field.placeholder}
                                  className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#009b5a]"
                                />
                              </div>
                            );
                          })}

                          <div className="flex items-center gap-2 pt-1">
                            {sectionEditingItemId[sec.id] && (
                              <button
                                type="button"
                                onClick={() => handleCancelEditSectionItem(sec.id)}
                                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors"
                              >
                                Cancel
                              </button>
                            )}
                            <button
                              type="submit"
                              className="flex-1 py-2.5 bg-[#009b5a] hover:bg-[#00854d] text-white font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-1.5"
                            >
                              {sectionEditingItemId[sec.id] ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                              <span>
                                {sectionEditingItemId[sec.id]
                                  ? "Save Changes"
                                  : `+ Add to ${sec.title} Bot`}
                              </span>
                            </button>
                          </div>
                        </form>
                      )}
                    </div>

                    {/* Right Column: Active Cards in this Section */}
                    <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-bold text-slate-900 text-base">
                            Active {sec.title} ({sec.items.length})
                          </h3>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Shown automatically when customers message your WhatsApp bot.
                          </p>
                        </div>
                        <span className="px-3 py-1 bg-[#eafaf1] text-[#009b5a] text-[11px] font-bold rounded-full border border-[#a6e7c7]">
                          Auto-Synced
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        {sec.items.map((item) => (
                          <div
                            key={item.id}
                            className={`p-4 rounded-2xl border transition-all space-y-2.5 ${
                              sectionEditingItemId[sec.id] === item.id
                                ? "border-[#009b5a] bg-emerald-50/30 ring-2 ring-[#009b5a]/20"
                                : "border-slate-200 bg-slate-50/50 hover:bg-white hover:border-emerald-300"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <h4 className="font-bold text-slate-900 text-sm">{item.title}</h4>
                                <p className="text-[11px] font-semibold text-[#009b5a] mt-0.5">{item.subtitle}</p>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleStartEditSectionItem(sec.id, item)}
                                  className="p-1.5 text-slate-400 hover:text-[#009b5a] hover:bg-emerald-50 rounded-lg transition-colors"
                                  title="Edit item"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteSectionItem(sec.id, item.id, item.title)}
                                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                  title="Remove item"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                            <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">{item.detail}</p>
                            {item.extraFields && item.extraFields.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 pt-1">
                                {item.extraFields.map((ef, idx) => (
                                  <span
                                    key={idx}
                                    className="px-2 py-0.5 bg-white border border-slate-200 rounded-md text-[11px] text-slate-700"
                                  >
                                    <strong className="font-semibold text-slate-900">{ef.label}:</strong> {ef.value}
                                  </span>
                                ))}
                              </div>
                            )}
                            <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between text-xs">
                              <span className="text-slate-500 font-medium">WhatsApp Quote / Info</span>
                              <span className="font-bold text-slate-900">{item.price}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ========================================================================= */}
          {/* + ADD ANOTHER SECTION BANNER (ALWAYS VISIBLE IN INDUSTRY TAB)             */}
          {/* ========================================================================= */}
          {activeConfigTab === "industry" && (
            <div className="bg-gradient-to-r from-emerald-50/60 via-white to-emerald-50/40 p-5 rounded-2xl border-2 border-dashed border-[#009b5a]/40 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xs animate-in fade-in">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#009b5a]/10 text-[#009b5a] flex items-center justify-center shrink-0">
                  <FolderPlus className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-slate-900 text-sm">
                    Want to add another section with custom labels?
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Create sections like Office Locations, Ground Rules, Bank Details, Campus Branches, or Helplines with your own title and labels.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddSectionModal(true)}
                className="px-4 py-2.5 bg-[#009b5a] hover:bg-[#00854d] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 shrink-0"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>+ Add New Section</span>
              </button>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB CONTENT C: 3-SECTION CHATBOT FLOW (INITIAL / FLOW / CONFIRMATION)     */}
          {/* ========================================================================= */}
          {activeConfigTab === "messages" && (() => {
            const firstTabLabel = isTurf
              ? "Turf Match Slots"
              : isClinic
              ? "Clinic Doctors"
              : isInstitution
              ? "Courses & Programs"
              : isEcommerce
              ? "Product Catalog"
              : isRestaurant
              ? "Menu & Tables"
              : isRealestate
              ? "Property Listings"
              : `${catLabel} Services`;

            const customSectionItems = customSections.flatMap((sec) =>
              sec.items.map((it) => ({
                id: it.id,
                title: `${it.title} (${sec.title})`,
                subtitle: it.subtitle,
                detail: `${sec.title} · ${it.detail}`,
                price: it.price,
                extraFields: it.extraFields,
              }))
            );

            const firstTabItems = isTurf
              ? [
                  ...turfSlots.map((s) => ({
                    id: s._id,
                    title: `${s.pitchName} (${s.slotTime})`,
                    subtitle: s.label,
                    detail: `Turf Match Slot · ${s.slotTime}`,
                    price: s.price ? `₹${s.price}` : "₹1,200",
                  })),
                  ...industryItems.map((item) => ({
                    id: item.id,
                    title: item.title,
                    subtitle: item.subtitle,
                    detail: item.detail,
                    price: item.price,
                    extraFields: item.extraFields,
                  })),
                  ...customSectionItems,
                ]
              : isClinic
              ? [
                  ...doctors.map((d) => ({
                    id: d._id,
                    title: `${d.name} (${d.specialty})`,
                    subtitle: d.timings,
                    detail: `${d.specialty} · Available ${d.timings}`,
                    price: d.fee ? `₹${d.fee}` : "₹500",
                  })),
                  ...industryItems.map((item) => ({
                    id: item.id,
                    title: item.title,
                    subtitle: item.subtitle,
                    detail: item.detail,
                    price: item.price,
                    extraFields: item.extraFields,
                  })),
                  ...customSectionItems,
                ]
              : [
                  ...industryItems.map((item) => ({
                    id: item.id,
                    title: item.title,
                    subtitle: item.subtitle,
                    detail: item.detail,
                    price: item.price,
                    extraFields: item.extraFields,
                  })),
                  ...customSectionItems,
                ];

            return (
              <>
                <InstitutionFlowChat
                key={businessCategory}
                businessCategory={businessCategory}
                businessName={businessName}
                initialData={flowChatData}
                onSave={handleSaveFlowChat}
                onChange={setFlowChatData}
                saving={saving}
                firstTabItems={firstTabItems}
                firstTabLabel={firstTabLabel}
                customSections={customSections}
              />
              </>
            );
          })()}

          {/* ========================================================================= */}
          {/* TAB CONTENT D: LIVE BOT TEST & SIMULATOR                                  */}
          {/* ========================================================================= */}
          {activeConfigTab === "test" && (
            <div className="space-y-6 animate-in fade-in">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                <h3 className="font-bold text-slate-900 text-base">Live WhatsApp Bot Simulator</h3>
                <p className="text-xs text-slate-500">
                  Simulate incoming customer messages and preview your automated bot response in real time.
                </p>

                <div className="flex flex-col sm:flex-row items-center gap-2 pt-2">
                  <input
                    type="text"
                    value={testPhone}
                    onChange={(e) => setTestPhone(e.target.value)}
                    placeholder="Phone: e.g. 919876543210"
                    className="w-full sm:w-64 px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => handleSimulateWebhook("hi")}
                    disabled={simulating}
                    className="w-full sm:w-auto px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl"
                  >
                    Simulate &quot;hi&quot;
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleSimulateWebhook(
                        isTurf
                          ? "turf"
                          : isClinic
                          ? "doctor"
                          : isInstitution
                          ? "courses"
                          : isEcommerce
                          ? "products"
                          : isRestaurant
                          ? "menu"
                          : isRealestate
                          ? "property"
                          : "services"
                      )
                    }
                    disabled={simulating}
                    className="w-full sm:w-auto px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl"
                  >
                    Simulate &quot;
                    {isTurf
                      ? "turf"
                      : isClinic
                      ? "doctor"
                      : isInstitution
                      ? "courses"
                      : isEcommerce
                      ? "products"
                      : isRestaurant
                      ? "menu"
                      : isRealestate
                      ? "property"
                      : "services"}
                    &quot;
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSimulateWebhook("timing")}
                    disabled={simulating}
                    className="w-full sm:w-auto px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl"
                  >
                    Simulate &quot;timing&quot;
                  </button>
                </div>

                {simulateResult && (
                  <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-mono text-emerald-900 whitespace-pre-wrap">
       
                   {simulateResult.message}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: CREATE WORKFLOW                                    */}
      {/* ========================================================= */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-gray-900 text-base">Create New Workflow</h3>
                <p className="text-xs text-gray-500">Add custom WhatsApp automated sequence</p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCustomWorkflow} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Workflow Name</label>
                <input
                  type="text"
                  placeholder="e.g. VIP Member Flow, Weekend Promo..."
                  value={customFlowName}
                  onChange={(e) => setCustomFlowName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                <input
                  type="text"
                  placeholder="e.g. Auto reply for members on weekend matches"
                  value={customFlowDesc}
                  onChange={(e) => setCustomFlowDesc(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!customFlowName.trim()}
                  className="px-5 py-2 bg-[#00a884] hover:bg-[#008f6f] text-white text-xs font-bold rounded-xl shadow-xs disabled:opacity-50"
                >
                  Create Workflow
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* CUSTOM SECTION / INFORMATION CARD MODAL (FOR ALL BUSINESS CATEGORIES)     */}
      {/* ========================================================================= */}
      {showCustomSectionModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-[#009b5a] flex items-center justify-center">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-base leading-tight">
                    {editingCustomSectionId ? "Edit Custom Section / Card" : "+ Add Custom Section / Card"}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Add office location, ground rules, bank info, or any custom details.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCustomSectionModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Suggestion Chips (UX Psychology: One-Click Starters) */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Quick Starters (Click to Auto-fill)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  {
                    chip: "📍 Office Location",
                    title: "📍 Office & Ground Location",
                    sub: "Visit Us",
                    detail: "Main Arena / Office, 2nd Floor, Calicut. Google Maps: https://maps.app.goo.gl/fixvil",
                    price: "Open Mon-Sun",
                  },
                  {
                    chip: "📜 Ground / Clinic Rules",
                    title: "📜 Booking Rules & Guidelines",
                    sub: "Notice",
                    detail: "1. Please arrive 10 mins before your slot.\n2. Non-marking shoes mandatory.\n3. Cancellations must be made 4 hrs in advance.",
                    price: "Important",
                  },
                  {
                    chip: "💳 UPI & Bank Payment",
                    title: "💳 UPI & Bank Transfer Details",
                    sub: "Payment",
                    detail: "UPI ID: fixvil@okaxis\nA/C: 987654321000\nIFSC: UTIB0000123\nShare payment screenshot on WhatsApp after paying.",
                    price: "Instant Pay",
                  },
                  {
                    chip: "⏰ Working Hours",
                    title: "⏰ Operational Timings & Hours",
                    sub: "Timings",
                    detail: "Monday - Friday: 06:00 AM - 11:00 PM\nSaturday - Sunday: 05:00 AM - 12:00 AM midnight.",
                    price: "Daily Active",
                  },
                  {
                    chip: "🚨 Emergency Contact",
                    title: "🚨 Support & Emergency Helpline",
                    sub: "Direct Help",
                    detail: "For urgent inquiries, booking rescheduling, or immediate support, call or WhatsApp our helpline at +91 98765 43210.",
                    price: "24/7 Helpline",
                  },
                  {
                    chip: "🚗 Parking & Amenities",
                    title: "🚗 Parking & Venue Amenities",
                    sub: "Facilities",
                    detail: "Free parking available for two-wheelers and four-wheelers. Changing rooms, shower facilities, and mineral water provided.",
                    price: "Free Access",
                  },
                ].map((s) => (
                  <button
                    key={s.chip}
                    type="button"
                    onClick={() => {
                      setCustomSectionTitle(s.title);
                      setCustomSectionSubtitle(s.sub);
                      setCustomSectionDetail(s.detail);
                      setCustomSectionPrice(s.price);
                    }}
                    className="px-2.5 py-1 bg-slate-50 hover:bg-emerald-50 hover:text-[#009b5a] hover:border-[#009b5a]/40 border border-slate-200 rounded-lg text-[11px] font-semibold text-slate-700 transition-colors"
                  >
                    {s.chip}
                  </button>
                ))}
              </div>
            </div>

            {/* Modal Form */}
            <div className="space-y-3.5 pt-1">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Card / Section Title: <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={customSectionTitle}
                  onChange={(e) => setCustomSectionTitle(e.target.value)}
                  placeholder="e.g. 📍 Office Location, 📜 Ground Rules, 💳 UPI Payment"
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#009b5a]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Category Tag / Subtitle:
                  </label>
                  <input
                    type="text"
                    value={customSectionSubtitle}
                    onChange={(e) => setCustomSectionSubtitle(e.target.value)}
                    placeholder="e.g. Visit Us, Policy, Payment"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#009b5a]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Badge / Highlight Info:
                  </label>
                  <input
                    type="text"
                    value={customSectionPrice}
                    onChange={(e) => setCustomSectionPrice(e.target.value)}
                    placeholder="e.g. Open 24/7, Advance ₹500"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#009b5a]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Details &amp; Description (Sent to customer on WhatsApp):
                </label>
                <textarea
                  rows={4}
                  value={customSectionDetail}
                  onChange={(e) => setCustomSectionDetail(e.target.value)}
                  placeholder="Provide address, directions, bank account info, booking policy, or instructions..."
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#009b5a] leading-relaxed resize-none"
                />
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowCustomSectionModal(false)}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveCustomSection}
                className="px-5 py-2.5 bg-[#009b5a] hover:bg-[#00854d] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>{editingCustomSectionId ? "Save Changes" : "Add Section to Bot"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: CREATE NEW SECTION WITH CUSTOM TITLES & CUSTOM LABELS              */}
      {/* ========================================================================= */}
      {showAddSectionModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-100 space-y-5 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#009b5a]/10 text-[#009b5a] flex items-center justify-center shrink-0">
                  <FolderPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-base leading-tight">
                    + Add New Business Section
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Create sections like Office Location, Ground Rules, Bank Details with custom labels.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddSectionModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Template Selector */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Choose a Starter Template (or create Blank):
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {SECTION_TEMPLATES.map((tmpl) => (
                  <button
                    key={tmpl.key}
                    type="button"
                    onClick={() => {
                      setNewSectionModalTemplate(tmpl.key);
                      setNewSectionModalTitle(tmpl.title);
                    }}
                    className={`p-3 rounded-xl border text-left transition-all flex flex-col gap-1 ${
                      newSectionModalTemplate === tmpl.key
                        ? "border-[#009b5a] bg-emerald-50/50 ring-2 ring-[#009b5a]/20"
                        : "border-slate-200 hover:border-emerald-300 hover:bg-slate-50"
                    }`}
                  >
                    <span className="text-base">{tmpl.icon}</span>
                    <span className="text-xs font-bold text-slate-900 leading-tight">
                      {tmpl.title}
                    </span>
                    <span className="text-[10px] text-slate-500 line-clamp-1">
                      {tmpl.subtitle}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Section Title Input */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Section Title: <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={newSectionModalTitle}
                onChange={(e) => setNewSectionModalTitle(e.target.value)}
                placeholder="e.g. Office Locations, Ground Rules, Branches"
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#009b5a]"
              />
            </div>

            {/* Fields Included Preview */}
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
              <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wide block">
                Labels included in this section (You can customize anytime with &quot;Customize Labels&quot;):
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(SECTION_TEMPLATES.find((t) => t.key === newSectionModalTemplate)?.fields || []).map((f) => (
                  <span
                    key={f.id}
                    className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-800"
                  >
                    {f.label}
                  </span>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAddSectionModal(false)}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleCreateSectionFromTemplate(newSectionModalTemplate, newSectionModalTitle)}
                disabled={!newSectionModalTitle.trim()}
                className="px-5 py-2.5 bg-[#009b5a] hover:bg-[#00854d] disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Create Section</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <DashboardTour
        tourKey="automation"
        steps={[
          {
            id: "auto-offerings",
            targetSelector: '[data-tour="auto-tab-offerings"]',
            badge: "Tab 1 · Offerings & Catalog",
            title: "Product Catalog & Services",
            description:
              "Add and manage your products, doctors, turf slots, or courses here. Your WhatsApp bot automatically syncs with these items.",
            onEnter: () => setActiveConfigTab("industry"),
          },
          {
            id: "auto-reply-messages",
            targetSelector: '[data-tour="auto-tab-messages"]',
            badge: "Tab 2 · Reply Messages",
            title: "Reply Messages & Flow Builder",
            description:
              "Now let's explore everything inside Reply Messages: triggers, greeting menu, option actions, and live preview.",
            onEnter: () => setActiveConfigTab("messages"),
          },
          {
            id: "auto-flow-step-1",
            targetSelector: '[data-tour="flow-step-1"]',
            badge: "Reply Messages · Step 1",
            title: "1. Customer Starts Chat",
            description:
              "Set comma-separated trigger words (e.g. hi, hello, doctor). Fixvil Bot automatically starts whenever a customer sends any of these.",
            onEnter: () => setActiveConfigTab("messages"),
          },
          {
            id: "auto-flow-step-2",
            targetSelector: '[data-tour="flow-step-2"]',
            badge: "Reply Messages · Step 2",
            title: "2. Greeting & Options Menu",
            description:
              "Customize the first greeting message and add numbered menu buttons that customers can tap.",
            onEnter: () => setActiveConfigTab("messages"),
          },
          {
            id: "auto-flow-step-3",
            targetSelector: '[data-tour="flow-step-3"]',
            badge: "Reply Messages · Step 3",
            title: "3. Option Actions & Questions",
            description:
              "For each menu button, choose Quick Text Reply or Guided Questions & Receipt to collect customer details.",
            onEnter: () => setActiveConfigTab("messages"),
          },
          {
            id: "auto-flow-preview",
            targetSelector: '[data-tour="flow-live-preview"]',
            badge: "Reply Messages · Preview",
            title: "Interactive Live Preview",
            description:
              "Test your greeting, tap menu buttons, and preview the exact WhatsApp conversation in real time.",
            onEnter: () => setActiveConfigTab("messages"),
          },
          {
            id: "auto-live-preview",
            targetSelector: '[data-tour="auto-tab-test"]',
            badge: "Tab 3 · Live Bot Test",
            title: "Live Bot Test & Simulator",
            description:
              "Test your complete WhatsApp bot conversation flow here before going live with customers.",
            onEnter: () => setActiveConfigTab("test"),
          },
        ]}
      />
      <div className="mt-6">
        <FlowBuilderPanel />
      </div>
    </div>
  );
}
