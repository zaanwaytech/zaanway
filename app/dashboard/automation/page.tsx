"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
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
  X
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { BUILT_IN_CATEGORIES } from "@/lib/categories-data";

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
  const [businessCategory, setBusinessCategory] = useState<string>("turf");
  const [businessName, setBusinessName] = useState("Fixvil Client");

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

  // Clinic Doctors State
  const [doctors, setDoctors] = useState<DoctorItem[]>(DEFAULT_DOCTORS);
  const [newDocName, setNewDocName] = useState("Dr. Sarah");
  const [newDocSpecialty, setNewDocSpecialty] = useState("General Physician");
  const [newDocTimings, setNewDocTimings] = useState("11:00 AM - 03:00 PM");
  const [newDocSlots, setNewDocSlots] = useState("11:30 AM, 12:30 PM, 01:30 PM, 02:30 PM");
  const [newDocFee, setNewDocFee] = useState("500");
  const [addingDoctor, setAddingDoctor] = useState(false);

  // Token state
  const [accessTokenInput, setAccessTokenInput] = useState("");
  const [showTokenInput, setShowTokenInput] = useState(false);

  // Live Test State
  const [testPhone, setTestPhone] = useState("8943139694");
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
      setIndustryItems((prev) => (prev.length === 0 ? getDefaultIndustryItems(localCategory) : prev));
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
          setIndustryItems((prev) => (prev.length === 0 ? getDefaultIndustryItems(effectiveCat) : prev));
          setCustomFields(loadCustomFieldsForCategory(effectiveCat));

          if (json.data?.whatsapp) {
            setWhatsappInfo(json.data.whatsapp);
            if (json.data.whatsapp.phone) {
              setTestPhone(json.data.whatsapp.phone.replace(/\D/g, ""));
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

  // Save All Changes
  const handleSaveAll = async () => {
    setSaving(true);
    try {
      const payload: any = {
        category: businessCategory,
        welcomeMessage,
        fallbackMessage,
        rules,
        automationActive,
        workflows,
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

  // Add Turf Slot
  const handleAddTurfSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSlotTime.trim()) {
      showToast("error", "Please provide match time slot");
      return;
    }

    setAddingSlot(true);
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
    setTurfSlots(turfSlots.filter((s) => s._id !== id));
    showToast("success", `Slot "${time}" removed.`);
    try {
      await fetch(`/api/turf/slots?id=${id}`, { method: "DELETE" });
    } catch (e) {
      console.error(e);
    }
  };

  // Add Doctor
  const handleAddDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocName.trim()) {
      showToast("error", "Please enter doctor's name");
      return;
    }

    setAddingDoctor(true);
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
    setDoctors(doctors.filter((d) => d._id !== id));
    showToast("success", `${name} removed from clinic.`);
    try {
      await fetch(`/api/clinic/doctors?id=${id}`, { method: "DELETE" });
    } catch (e) {
      console.error(e);
    }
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
          phone: testPhone.replace(/\D/g, "") || "8943139694",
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
    <div className="max-w-6xl mx-auto space-y-6 font-sans pb-24">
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

          {/* 1. TOP TAB BAR (Strictly Category-Relevant + Reply Messages + Live Bot Test) */}
          <div className="bg-[#f1f5f9] p-1.5 rounded-2xl flex items-center justify-between overflow-x-auto [scrollbar-width:none]">
            <div className="flex items-center gap-1.5 w-full">
              {/* Tab 1: Selected Business Category Engine */}
              <button
                type="button"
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
              {/* Green Notice Banner */}
              <div className="bg-[#eafaf1] border border-[#a6e7c7] p-5 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="font-bold text-[#0c4a2b] text-base flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-[#009b5a]" />
                    Turf Slot Booking Engine &amp; 30-Minute Reminder
                  </h3>
                  <p className="text-xs text-[#1e6b45] leading-relaxed">
                    Add your turf match hours below. When a customer books a slot (e.g. <strong>06:00 PM - 07:00 PM</strong>), Fixvil automatically <strong>hides that slot for other players today</strong> so no double-booking can happen! The bot immediately sends: <em>&quot;Thanks for booking! We will remind you 30 minutes before your match! ⚽🔥&quot;</em>
                  </p>
                </div>

                <div className="px-3.5 py-1.5 bg-white border border-blue-200 rounded-full text-xs font-bold text-blue-700 shadow-2xs flex items-center gap-1.5 shrink-0">
                  <ShieldCheck className="w-4 h-4 text-blue-600" />
                  <span>Concurrency Protected</span>
                </div>
              </div>

              {/* Two-Column Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Column: + Add New Turf Time Slot */}
                <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base leading-tight">
                      + Add New Turf Time Slot
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Set pitch, start &amp; end time, and price.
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

                    {/* Green Action Button */}
                    <button
                      type="submit"
                      disabled={addingSlot}
                      className="w-full py-3 bg-[#009b5a] hover:bg-[#00854d] text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 active:scale-[0.99] disabled:opacity-50"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{addingSlot ? "Adding..." : "+ Add Turf Time Slot"}</span>
                    </button>
                  </form>
                </div>

                {/* Right Column: Current Turf Time Slots (13) */}
                <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-slate-900 text-base leading-tight">
                        Current Turf Time Slots ({turfSlots.length})
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">
                        These are the slots your customers see when they message &quot;hi&quot; or click &quot;⚽ Book Turf Slot&quot;.
                      </p>
                    </div>

                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#e6f4ea] text-[#00a884] border border-[#a6e7c7] shrink-0">
                      Auto-Hides When Booked
                    </span>
                  </div>

                  {/* 2-Column Grid of Slot Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {turfSlots.map((slot) => (
                      <div
                        key={slot._id}
                        className="p-3.5 bg-white border border-slate-200 rounded-xl shadow-2xs space-y-2 hover:border-[#009b5a]/60 transition-colors"
                      >
                        {/* Top Row: Pitch name & Delete Trash */}
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-slate-600 tracking-wider uppercase">
                            {slot.pitchName || "PITCH 1 (7v7)"}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteTurfSlot(slot._id, slot.slotTime)}
                            className="text-slate-400 hover:text-rose-600 p-1 rounded transition-colors"
                            title="Delete slot"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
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
              <div className="bg-blue-50 border border-blue-200 p-5 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="font-bold text-blue-950 text-base flex items-center gap-2">
                    <Stethoscope className="w-5 h-5 text-blue-600" />
                    Clinic Doctor Consultation &amp; Auto-Reminder Engine
                  </h3>
                  <p className="text-xs text-blue-800 leading-relaxed">
                    Patients selecting &quot;Dr Booking&quot; on WhatsApp will browse doctors, choose a time slot, and receive automated booking confirmations with location details.
                  </p>
                </div>
                <div className="px-3.5 py-1.5 bg-white border border-blue-200 rounded-full text-xs font-bold text-blue-700 shadow-2xs">
                  🛡️ Concurrency Protected
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left: Add Doctor Form */}
                <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                  <h3 className="font-bold text-slate-900 text-base">+ Add New Doctor</h3>
                  <form onSubmit={handleAddDoctor} className="space-y-3">
                    <div>
                      <label className="text-xs font-bold text-slate-700">Doctor Name</label>
                      <input
                        type="text"
                        value={newDocName}
                        onChange={(e) => setNewDocName(e.target.value)}
                        placeholder="Dr. Sarah"
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700">Specialty</label>
                      <input
                        type="text"
                        value={newDocSpecialty}
                        onChange={(e) => setNewDocSpecialty(e.target.value)}
                        placeholder="General Physician"
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700">Consultation Timings</label>
                      <input
                        type="text"
                        value={newDocTimings}
                        onChange={(e) => setNewDocTimings(e.target.value)}
                        placeholder="11:00 AM - 03:00 PM"
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700">Consultation Fee (₹)</label>
                      <input
                        type="number"
                        value={newDocFee}
                        onChange={(e) => setNewDocFee(e.target.value)}
                        placeholder="500"
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={addingDoctor}
                      className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs"
                    >
                      {addingDoctor ? "Adding..." : "+ Add Doctor to Clinic"}
                    </button>
                  </form>
                </div>

                {/* Right: Current Doctors List */}
                <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                  <h3 className="font-bold text-slate-900 text-base">Current Clinic Doctors ({doctors.length})</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {doctors.map((doc) => (
                      <div
                        key={doc._id}
                        className="p-3.5 bg-white border border-slate-200 rounded-xl shadow-2xs space-y-2 hover:border-blue-300 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold text-slate-900">{doc.name}</span>
                          <button
                            type="button"
                            onClick={() => handleDeleteDoctor(doc._id, doc.name)}
                            className="text-slate-400 hover:text-rose-600 p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-xs font-semibold text-blue-700">{doc.specialty}</p>
                        <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-100">
                          <span>{doc.timings}</span>
                          <span className="font-bold text-slate-900">₹{doc.fee}</span>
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
          {activeConfigTab === "industry" && !isTurf && !isClinic && (
            <div className="space-y-6 animate-in fade-in">
              <div className="bg-[#eafaf1] border border-[#a6e7c7] p-5 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="font-bold text-[#0c4a2b] text-base flex items-center gap-2">
                    {isInstitution && <GraduationCap className="w-5 h-5 text-indigo-600" />}
                    {isEcommerce && <ShoppingBag className="w-5 h-5 text-violet-600" />}
                    {isRestaurant && <UtensilsCrossed className="w-5 h-5 text-orange-600" />}
                    {isRealestate && <Building2 className="w-5 h-5 text-cyan-600" />}
                    {isOther && <Sparkles className="w-5 h-5 text-[#009b5a]" />}
                    <span>
                      {isInstitution
                        ? "Course Inquiry & Admission Counseling Engine"
                        : isEcommerce
                        ? "Product Catalog & Order Inquiry Engine"
                        : isRestaurant
                        ? "Menu Showcase & Table Reservation Engine"
                        : isRealestate
                        ? "Property Listing & Site Visit Engine"
                        : `${catLabel} WhatsApp Automation Engine`}
                    </span>
                  </h3>
                  <p className="text-xs text-[#1e6b45] leading-relaxed">
                    {isInstitution
                      ? "Students messaging your WhatsApp can browse courses, check batch schedules, and book counseling sessions automatically."
                      : isEcommerce
                      ? "Shoppers messaging your WhatsApp can browse products, check pricing, and place inquiries or COD orders automatically."
                      : isRestaurant
                      ? "Guests messaging your WhatsApp can view your menu specials, check timings, and reserve a table automatically."
                      : isRealestate
                      ? "Buyers messaging your WhatsApp can view available properties, pricing, and schedule guided site visits automatically."
                      : `Customers messaging your WhatsApp can browse your ${catLabel} services, pricing, and book appointments automatically.`}
                  </p>
                </div>
                <div className="px-3.5 py-1.5 bg-white border border-blue-200 rounded-full text-xs font-bold text-blue-700 shadow-2xs flex items-center gap-1.5 shrink-0">
                  <ShieldCheck className="w-4 h-4 text-blue-600" />
                  <span>{catLabel} Active</span>
                </div>
              </div>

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
          {/* TAB CONTENT C: VISUAL WATERFALL CONVERSATION FLOW (EASY FOR EVERYONE)     */}
          {/* ========================================================================= */}
          {activeConfigTab === "messages" && (
            <div className="space-y-5 animate-in fade-in">
              {/* Simple Intro Banner */}
              <div className="bg-[#eafaf1] border border-[#a6e7c7] p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <h3 className="font-bold text-[#0c4a2b] text-sm flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-[#009b5a]" />
                    Simple WhatsApp Reply Flow
                  </h3>
                  <p className="text-xs text-[#1e6b45]">
                    Set up what happens step by step when a customer messages <strong>&quot;hi&quot;</strong> and selects an option. Click any option in the phone preview on the right to test!
                  </p>
                </div>
                <span className="px-3 py-1 bg-white border border-emerald-200 rounded-full text-[11px] font-bold text-[#009b5a] shrink-0 w-fit">
                  Step-by-Step Flow
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* LEFT COLUMN: Step-by-Step Waterfall Flow */}
                <div className="lg:col-span-7 space-y-2">
                  {/* STEP 1: User says Hi */}
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                        <span className="w-5 h-5 rounded-full bg-slate-900 text-white flex items-center justify-center text-[10px]">
                          1
                        </span>
                        Customer Starts Chat
                      </span>
                      <span className="text-[11px] font-semibold text-slate-400">Trigger</span>
                    </div>
                    <div className="flex items-center gap-2.5 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5">
                      <User className="w-4 h-4 text-slate-500 shrink-0" />
                      <span className="text-xs font-semibold text-slate-700">
                        User sends: <span className="px-2 py-0.5 bg-white border border-slate-300 rounded-md font-mono text-slate-900">&quot;hi&quot;</span> or <span className="px-2 py-0.5 bg-white border border-slate-300 rounded-md font-mono text-slate-900">&quot;hello&quot;</span>
                      </span>
                    </div>
                  </div>

                  {/* Connector Arrow */}
                  <div className="flex justify-center py-0.5">
                    <div className="w-7 h-7 rounded-full bg-emerald-100 text-[#009b5a] flex items-center justify-center">
                      <ArrowDown className="w-4 h-4" />
                    </div>
                  </div>

                  {/* STEP 2: Fixvil Bot Greeting + Available Options */}
                  <div className="bg-white p-5 rounded-2xl border-2 border-[#009b5a]/30 shadow-xs space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#009b5a]">
                        <span className="w-5 h-5 rounded-full bg-[#009b5a] text-white flex items-center justify-center text-[10px]">
                          2
                        </span>
                        Fixvil Bot Sends Greeting &amp; Options
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-[#eafaf1] text-[#009b5a] text-[10px] font-bold">
                        Auto-Reply
                      </span>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Greeting Message (shown first):
                      </label>
                      <textarea
                        rows={4}
                        value={welcomeMessage}
                        onChange={(e) => setWelcomeMessage(e.target.value)}
                        placeholder="Write your friendly greeting message..."
                        className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#009b5a]"
                      />
                    </div>

                    <div className="pt-1">
                      <p className="text-[11px] font-bold text-slate-600 mb-1.5">
                        Available Options Customer Can Choose ({rules.length}):
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {rules.map((r, idx) => (
                          <span
                            key={r.id}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#eafaf1] border border-[#a6e7c7] text-[#0c4a2b] text-[11px] font-bold"
                          >
                            <span className="text-[#009b5a]">{idx + 1}.</span>
                            <span>{r.trigger}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Connector Arrow */}
                  <div className="flex justify-center py-0.5">
                    <div className="w-7 h-7 rounded-full bg-emerald-100 text-[#009b5a] flex items-center justify-center">
                      <ArrowDown className="w-4 h-4" />
                    </div>
                  </div>

                  {/* STEP 3: User Selects Option -> Bot Reply */}
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-indigo-600">
                        <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px]">
                          3
                        </span>
                        When User Selects an Option
                      </span>
                      <span className="text-[11px] text-slate-400 font-semibold">
                        {rules.length} {rules.length === 1 ? "Option" : "Options"}
                      </span>
                    </div>

                    <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
                      {rules.map((r, idx) => (
                        <div
                          key={r.id}
                          className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 flex-wrap flex-1">
                              <span className="text-[11px] font-bold text-slate-500">Option {idx + 1}:</span>
                              <span className="text-[11px] font-semibold text-slate-600">If User types</span>
                              <input
                                type="text"
                                value={r.trigger}
                                onChange={(e) =>
                                  setRules((prev) =>
                                    prev.map((item) =>
                                      item.id === r.id ? { ...item, trigger: e.target.value } : item
                                    )
                                  )
                                }
                                className="px-2.5 py-1 bg-white border border-slate-300 rounded-lg text-xs font-bold text-[#009b5a] w-40 focus:outline-none focus:ring-2 focus:ring-[#009b5a]"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                if (previewSelectedRuleId === r.id) setPreviewSelectedRuleId(null);
                                handleDeleteRule(r.id);
                              }}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                              title="Delete option"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="flex items-start gap-2 pl-2 border-l-2 border-[#009b5a]/40">
                            <Bot className="w-4 h-4 text-[#009b5a] shrink-0 mt-1.5" />
                            <textarea
                              rows={2}
                              value={r.replyText}
                              onChange={(e) =>
                                setRules((prev) =>
                                  prev.map((item) =>
                                    item.id === r.id ? { ...item, replyText: e.target.value } : item
                                  )
                                )
                              }
                              className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#009b5a]"
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Add New Option Flow */}
                    <div className="p-4 bg-emerald-50/50 border border-emerald-200 rounded-xl space-y-2.5">
                      <p className="text-xs font-bold text-[#0c4a2b] flex items-center gap-1.5">
                        <Plus className="w-3.5 h-3.5" />
                        Add New Option to Flow
                      </p>
                      <div className="grid grid-cols-1 gap-2">
                        <input
                          type="text"
                          placeholder="When user types / selects (e.g. price, location, timing)"
                          value={newTrigger}
                          onChange={(e) => setNewTrigger(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#009b5a]"
                        />
                        <textarea
                          rows={2}
                          placeholder="Fixvil Bot replies with..."
                          value={newReply}
                          onChange={(e) => setNewReply(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#009b5a]"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleAddRule}
                        className="px-4 py-2 bg-[#009b5a] text-white font-bold text-xs rounded-lg hover:bg-[#00854d] flex items-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Option</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* RIGHT COLUMN: Live Interactive WhatsApp Flow Preview */}
                <div className="lg:col-span-5 lg:sticky lg:top-6">
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                    <div className="bg-[#075e54] text-white px-4 py-3 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-emerald-400/20 border border-emerald-300/40 flex items-center justify-center">
                          <Bot className="w-4 h-4 text-white" />
                        </div>
                        <div>
                          <p className="text-xs font-bold leading-tight">Fixvil Bot Preview</p>
                          <p className="text-[10px] text-emerald-200">Tap an option below to test flow</p>
                        </div>
                      </div>
                      {previewSelectedRuleId && (
                        <button
                          type="button"
                          onClick={() => setPreviewSelectedRuleId(null)}
                          className="text-[10px] font-bold px-2 py-1 rounded-md bg-white/15 hover:bg-white/25 transition-colors"
                        >
                          Reset
                        </button>
                      )}
                    </div>

                    {/* WhatsApp Chat Canvas */}
                    <div className="p-4 bg-[#efeae2] space-y-3 min-h-[420px] max-h-[540px] overflow-y-auto">
                      {/* 1. User: hi */}
                      <div className="flex justify-end">
                        <div className="bg-[#d9fdd3] text-slate-900 px-3 py-2 rounded-2xl rounded-tr-xs shadow-2xs max-w-[80%] text-xs">
                          <p className="font-medium">hi</p>
                          <p className="text-[9px] text-slate-500 text-right mt-0.5">10:00 AM ✓✓</p>
                        </div>
                      </div>

                      {/* 2. Fixvil Bot: Greeting + Available Options */}
                      <div className="flex justify-start">
                        <div className="bg-white text-slate-800 p-3 rounded-2xl rounded-tl-xs shadow-2xs max-w-[88%] text-xs space-y-2.5">
                          <p className="whitespace-pre-wrap leading-relaxed">{welcomeMessage}</p>

                          {rules.length > 0 && (
                            <div className="pt-2 border-t border-slate-100 space-y-1.5">
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                                Tap an option:
                              </p>
                              <div className="flex flex-wrap gap-1.5">
                                {rules.map((r) => (
                                  <button
                                    key={r.id}
                                    type="button"
                                    onClick={() => setPreviewSelectedRuleId(r.id)}
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all ${
                                      previewSelectedRuleId === r.id
                                        ? "bg-[#009b5a] text-white border-[#009b5a]"
                                        : "bg-[#eafaf1] text-[#009b5a] border-[#a6e7c7] hover:bg-emerald-100"
                                    }`}
                                  >
                                    {r.trigger}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                          <p className="text-[9px] text-slate-400 text-right">10:00 AM</p>
                        </div>
                      </div>

                      {/* 3. User selected option & Bot reply */}
                      {(() => {
                        const selected = rules.find((r) => r.id === previewSelectedRuleId);
                        if (!selected) return null;
                        return (
                          <>
                            <div className="flex justify-end animate-in fade-in">
                              <div className="bg-[#d9fdd3] text-slate-900 px-3 py-2 rounded-2xl rounded-tr-xs shadow-2xs max-w-[80%] text-xs">
                                <p className="font-medium">{selected.trigger}</p>
                                <p className="text-[9px] text-slate-500 text-right mt-0.5">10:01 AM ✓✓</p>
                              </div>
                            </div>
                            <div className="flex justify-start animate-in fade-in">
                              <div className="bg-white text-slate-800 p-3 rounded-2xl rounded-tl-xs shadow-2xs max-w-[88%] text-xs">
                                <p className="whitespace-pre-wrap leading-relaxed">{selected.replyText}</p>
                                <p className="text-[9px] text-slate-400 text-right mt-1">10:01 AM</p>
                              </div>
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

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
                    placeholder="Phone: 8943139694"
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
    </div>
  );
}
