"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  MessageSquare,
  Sparkles,
  Bot,
  User,
  Plus,
  Trash2,
  Pencil,
  ArrowDown,
  CheckCircle2,
  Save,
  RotateCcw,
  Send,
  Check,
  X,
  HelpCircle,
  Hash,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Layers,
  Settings2,
  Tag,
  Info,
  ShieldCheck,
  FileText
} from "lucide-react";

export interface TabItem {
  id: string;
  title: string;
  subtitle?: string;
  detail?: string;
  price?: string;
  extraFields?: { label: string; value: string }[];
}

export interface FlowStep {
  id: string;
  title: string;
  question: string;
  type: "select" | "text" | "number" | "date" | "time";
  variable: string;
  options?: string[];
  syncedSectionId?: string;
  syncedSectionTitle?: string;
}

export interface FlowOption {
  id: string;
  label: string;
  action: "flow" | "reply";
  replyText?: string;
  steps?: FlowStep[];
  confirmationMessage?: string;
  idPrefix?: string;
}

export interface FlowChatData {
  triggers: string;
  welcomeMessage: string;
  initialOptions: FlowOption[];
  chatSteps: FlowStep[];
  idPrefix: string;
  confirmationMessage: string;
  confirmationButtons: string[];
  autoGenerateId: boolean;
  instantReceipt: boolean;
  notifyTeam: boolean;
  sendBrochure: boolean;
}

export interface CustomSectionItem {
  id: string;
  title: string;
  subtitle?: string;
  detail?: string;
  price?: string;
  extraFields?: { label: string; value: string }[];
}

export interface CustomSectionBlock {
  id: string;
  title: string;
  subtitle?: string;
  fields?: any[];
  items: CustomSectionItem[];
}

interface InstitutionFlowChatProps {
  businessCategory: string;
  businessName: string;
  initialData?: FlowChatData | null;
  onSave: (data: FlowChatData) => Promise<void>;
  onChange?: (data: FlowChatData) => void;
  saving: boolean;
  firstTabItems?: TabItem[];
  firstTabLabel?: string;
  customSections?: CustomSectionBlock[];
}

export default function InstitutionFlowChat({
  businessCategory,
  businessName,
  initialData,
  onSave,
  onChange,
  saving,
  firstTabItems = [],
  firstTabLabel = "Offerings & Services",
  customSections = [],
}: InstitutionFlowChatProps) {
  const catLower = (businessCategory || "institutions").toLowerCase();
  const isEdu =
    catLower.includes("instit") ||
    catLower.includes("edu") ||
    catLower.includes("school") ||
    catLower.includes("college") ||
    catLower.includes("academy") ||
    catLower.includes("coaching");
  const isTurf = catLower.includes("turf") || catLower.includes("sport");
  const isClinic = catLower.includes("clinic") || catLower.includes("health") || catLower.includes("doctor");
  const isEcom = catLower.includes("ecom") || catLower.includes("shop") || catLower.includes("store");

  const firstTabTitles =
    firstTabItems && firstTabItems.length > 0 ? firstTabItems.map((item) => item.title.trim()) : null;

  // Default initial configuration based on category & first tab items
  const getDefaultData = (): FlowChatData => {
    if (isEdu) {
      const defaultCourses = firstTabTitles || [
        "Full-Stack Web Development",
        "Data Science & AI Bootcamp",
        "Cloud & DevOps Engineering",
        "Digital Marketing",
      ];

      return {
        triggers: "hi, hello, admission, courses, enroll, counselor",
        welcomeMessage: `👋 Welcome to *${businessName || "Fixvil Institute"}* Admissions & Counseling!\n\nWe provide certified diploma and degree programs with placement support.\n\nPlease choose an option below to get started:`,
        initialOptions: [
          {
            id: "opt_1",
            label: "Apply for Admission",
            action: "flow",
            steps: [
              {
                id: "step_1",
                title: "Course Selection",
                question: "Which program or course are you interested in?",
                type: "select",
                variable: "selectedCourse",
                options: defaultCourses,
              },
              {
                id: "step_2",
                title: "Prior Qualification",
                question: "What is your highest educational qualification?",
                type: "select",
                variable: "qualification",
                options: ["High School (12th)", "Undergraduate Degree", "Postgraduate Masters", "Working Professional"],
              },
              {
                id: "step_3",
                title: "Student Details",
                question: "Please reply with your Full Name and Email Address (e.g., Alex Johnson, alex@gmail.com):",
                type: "text",
                variable: "studentDetails",
              },
              {
                id: "step_4",
                title: "Preferred Batch Timing",
                question: "Which batch schedule fits you best?",
                type: "select",
                variable: "preferredBatch",
                options: ["Weekday Morning (9 AM - 12 PM)", "Weekday Evening (6 PM - 9 PM)", "Weekend Intensive (Sat & Sun)"],
              },
            ],
            idPrefix: "ADM",
            confirmationMessage: `🎉 Congratulations {{studentDetails}}!\n\nYour application for *{{selectedCourse}}* has been registered successfully!\n\n📋 *Application ID:* {{applicationId}}\n💰 *Course Fee:* {{price}}\n🎓 *Qualification:* {{qualification}}\n📅 *Preferred Batch:* {{preferredBatch}}\n\nOur Senior Academic Counselor will review your application and contact you within 24 hours.`,
          },
          {
            id: "opt_2",
            label: "Explore Courses",
            action: "reply",
            replyText: `📚 Available Courses:\n${
              firstTabItems.length > 0
                ? firstTabItems.map((it) => `• ${it.title}${it.price ? ` (${it.price})` : ""}${it.subtitle ? ` · ${it.subtitle}` : ""}`).join("\n")
                : "• Full-Stack Web Dev (6 Mos)\n• Data Science & AI (4 Mos)\n• Cloud & DevOps (3 Mos)"
            }\n\nType 'Apply' or tap 'Apply for Admission' to register!`,
          },
          {
            id: "opt_3",
            label: "Talk to Counselor",
            action: "reply",
            replyText: `📞 Our admissions counseling desk is ready to assist you!\nPhone: +91 98765 43210\nTiming: Mon - Sat 9:00 AM - 7:00 PM.`,
          },
        ],
        chatSteps: [
          {
            id: "step_1",
            title: "Course Selection",
            question: "Which program or course are you interested in?",
            type: "select",
            variable: "selectedCourse",
            options: defaultCourses,
          },
          {
            id: "step_2",
            title: "Prior Qualification",
            question: "What is your highest educational qualification?",
            type: "select",
            variable: "qualification",
            options: ["High School (12th)", "Undergraduate Degree", "Postgraduate Masters"],
          },
          {
            id: "step_3",
            title: "Student Details",
            question: "Please reply with your Full Name and Contact Number:",
            type: "text",
            variable: "studentDetails",
          },
        ],
        idPrefix: "ADM",
        confirmationMessage: `🎉 Application Received!\n\nReference ID: {{applicationId}}\nWe will contact you shortly.`,
        confirmationButtons: ["Download Syllabus", "Talk to Counselor", "Main Menu"],
        autoGenerateId: true,
        instantReceipt: true,
        notifyTeam: true,
        sendBrochure: true,
      };
    }

    if (isTurf) {
      const defaultSlots = firstTabTitles || [
        "Main Pitch (06:00 PM - 07:00 PM)",
        "Main Pitch (07:00 PM - 08:00 PM)",
        "Cage Pitch (08:00 PM - 09:00 PM)",
      ];

      return {
        triggers: "hi, hello, turf, book slot, ground, timing",
        welcomeMessage: `⚽ Welcome to *${businessName || "Fixvil Arena"}*!\n\nBook FIFA-approved turf slots, view live match schedules, and receive instant match reminders.\n\nPlease choose an option below:`,
        initialOptions: [
          {
            id: "opt_1",
            label: "Book Match Slot",
            action: "flow",
            steps: [
              {
                id: "step_1",
                title: isEcom ? "Select Product" : "Select Pitch / Slot",
                question: "Which match slot would you like to reserve?",
                type: "select",
                variable: "selectedSlot",
                options: defaultSlots,
              },
              {
                id: "step_2",
                title: "Match Date",
                question: "When are you planning to play?",
                type: "select",
                variable: "matchDate",
                options: ["Today", "Tomorrow", "This Weekend"],
              },
              {
                id: "step_3",
                title: "Player Details",
                question: "Please reply with Team Captain's Name and Contact Number:",
                type: "text",
                variable: "playerName",
              },
            ],
            idPrefix: "TRF",
            confirmationMessage: `⚽ *Booking Confirmed!*\n\nSlot: *{{selectedSlot}}*\nDate: *{{matchDate}}*\nRate: *{{price}}*\nCaptain: *{{playerName}}*\n\n📌 *Booking Ref:* {{applicationId}}\n\nWe will send you a WhatsApp reminder 30 minutes before kickoff! 🔥`,
          },
          {
            id: "opt_2",
            label: "Check Slot Rates",
            action: "reply",
            replyText: `⚡ Available Turf Rates:\n${
              firstTabItems.length > 0
                ? firstTabItems.map((it) => `• ${it.title} - ${it.price || "₹1,200"}`).join("\n")
                : "• Morning (6 AM - 5 PM): ₹800/hr\n• Evening Prime (5 PM - 8 PM): ₹1,200/hr\n• Floodlight Night (8 PM - 12 AM): ₹1,400/hr"
            }`,
          },
          {
            id: "opt_3",
            label: "Turf Location",
            action: "reply",
            replyText: "📍 Fixvil Sports Arena, Sector 4, Main Stadium Road.\nGoogle Maps: maps.fixvil.com/turf",
          },
        ],
        chatSteps: [
          {
            id: "step_1",
            title: isEcom ? "Select Product" : "Select Pitch / Slot",
            question: "Which match slot would you like to reserve?",
            type: "select",
            variable: "selectedSlot",
            options: defaultSlots,
          },
        ],
        idPrefix: "TRF",
        confirmationMessage: `⚽ *Booking Confirmed!*\nBooking ID: {{applicationId}}`,
        confirmationButtons: ["Get Directions", "Pay Advance", "Main Menu"],
        autoGenerateId: true,
        instantReceipt: true,
        notifyTeam: true,
        sendBrochure: false,
      };
    }

    if (isClinic) {
      const defaultDocs = firstTabTitles || [
        "Dr. Faouzan (Cardiology)",
        "Dr. Sarah (General Physician)",
        "Dr. Rahul (Pediatrics)",
      ];

      return {
        triggers: "hi, hello, doctor, appointment, clinic, consult",
        welcomeMessage: `🏥 Welcome to *${businessName || "Fixvil Healthcare"}*!\n\nBook doctor appointments, view consulting hours, and receive digital tokens.\n\nPlease choose an option below:`,
        initialOptions: [
          {
            id: "opt_1",
            label: "Book Doctor Appointment",
            action: "flow",
            steps: [
              {
                id: "step_1",
                title: "Select Doctor",
                question: "Which doctor would you like to consult with?",
                type: "select",
                variable: "doctorName",
                options: defaultDocs,
              },
              {
                id: "step_2",
                title: "Appointment Day",
                question: "Select your preferred consultation date:",
                type: "select",
                variable: "apptDay",
                options: ["Today", "Tomorrow", "Specific Date"],
              },
              {
                id: "step_3",
                title: "Patient Details",
                question: "Please reply with Patient's Name, Age, and Chief Complaint (e.g. Rahul, 32, Fever & cough):",
                type: "text",
                variable: "patientDetails",
              },
            ],
            idPrefix: "CLN",
            confirmationMessage: `✅ *Appointment Confirmed!*\n\nDoctor: *{{doctorName}}*\nDay: *{{apptDay}}*\nConsultation Fee: *{{price}}*\nPatient: *{{patientDetails}}*\n\n🔖 *Token ID:* {{applicationId}}\n\nPlease arrive 10 minutes prior to your time.`,
          },
          {
            id: "opt_2",
            label: "Clinic Timings",
            action: "reply",
            replyText: `⏰ Doctors on Duty:\n${
              firstTabItems.length > 0
                ? firstTabItems.map((it) => `• ${it.title} - ${it.subtitle || "Regular Hours"}`).join("\n")
                : "• Dr. Sarah: Mon - Sat 10:00 AM - 2:00 PM\n• Dr. Faouzan: Mon - Sat 4:30 PM - 8:30 PM"
            }`,
          },
          {
            id: "opt_3",
            label: "Emergency Contact",
            action: "reply",
            replyText: "🚨 Emergency Desk:\nCall: +91 98765 11223\nAvailable 24/7.",
          },
        ],
        chatSteps: [
          {
            id: "step_1",
            title: "Select Doctor",
            question: "Which doctor would you like to consult?",
            type: "select",
            variable: "doctorName",
            options: defaultDocs,
          },
        ],
        idPrefix: "CLN",
        confirmationMessage: `✅ *Appointment Registered!*\nToken: {{applicationId}}`,
        confirmationButtons: ["Clinic Location", "Reschedule", "Main Menu"],
        autoGenerateId: true,
        instantReceipt: true,
        notifyTeam: true,
        sendBrochure: false,
      };
    }

    if (isEcom) {
      const defaultProducts = firstTabTitles || [
        "Premium Jersey & Kit",
        "Match Football (Size 5)",
        "Grip Socks & Shin Guards",
        "Training Kit Bag",
      ];

      return {
        triggers: "hi, hello, shop, order, buy, store, products, catalog",
        welcomeMessage: `🛍️ Welcome to *${businessName || "Fixvil Store"}*!\n\nBrowse official gear, place quick orders, and get live tracking directly on WhatsApp.\n\nPlease choose an option below:`,
        initialOptions: [
          {
            id: "opt_1",
            label: "Order Products",
            action: "flow",
            steps: [
              {
                id: "step_1",
                title: "Select Item",
                question: "Which product or item would you like to purchase?",
                type: "select",
                variable: "selectedProduct",
                options: defaultProducts,
              },
              {
                id: "step_2",
                title: "Size / Variant",
                question: "Please select your preferred size or variant:",
                type: "select",
                variable: "productVariant",
                options: ["Small (S)", "Medium (M)", "Large (L)", "Extra Large (XL)", "Standard Size"],
              },
              {
                id: "step_3",
                title: "Order Quantity",
                question: "How many items would you like to order? (Reply with a number, e.g. 1, 2, 5):",
                type: "number",
                variable: "quantity",
              },
              {
                id: "step_4",
                title: "Shipping Address",
                question: "Please enter your Full Name, Delivery Address & Pincode:",
                type: "text",
                variable: "shippingAddress",
              },
            ],
            idPrefix: "ORD",
            confirmationMessage: `📦 *Order Placed Successfully!*\n\nItem: *{{selectedProduct}}* ({{productVariant}})\nQty: *{{quantity}}*\nPrice: *{{price}}*\nDelivery To: *{{shippingAddress}}*\n\n🔖 *Order ID:* {{applicationId}}\n\nWe have received your order and will dispatch it within 24 hours. Track anytime via WhatsApp!`,
          },
          {
            id: "opt_2",
            label: "Product Catalog",
            action: "reply",
            replyText: `🛍️ *Store Catalog:*\n${
              firstTabItems.length > 0
                ? firstTabItems.map((it) => `• ${it.title} - ${it.price || "₹999"}`).join("\n")
                : "• Premium Jersey (₹1,299)\n• Match Football (₹799)\n• Grip Socks (₹299)"
            }\n\nTap 'Order Products' or reply 'Order' to place your order!`,
          },
          {
            id: "opt_3",
            label: "Track Delivery",
            action: "reply",
            replyText: "🚚 To track your package, reply with your Order ID (e.g., #ORD-1234) or call +91 98765 43210.",
          },
        ],
        chatSteps: [
          {
            id: "step_1",
            title: "Select Item",
            question: "Which product would you like to order?",
            type: "select",
            variable: "selectedProduct",
            options: defaultProducts,
          },
        ],
        idPrefix: "ORD",
        confirmationMessage: `📦 *Order Placed!*\nOrder ID: {{applicationId}}`,
        confirmationButtons: ["Track Order", "Support", "Main Menu"],
        autoGenerateId: true,
        instantReceipt: true,
        notifyTeam: true,
        sendBrochure: false,
      };
    }

    // Default / Other / Custom category (e.g. Spa, Saloon, Retail, etc.)
    const defaultServices = firstTabTitles || [
      "Standard Service",
      "Premium Package",
      "Custom Consultation",
    ];

    return {
      triggers: "hi, hello, service, inquiry, book, price",
      welcomeMessage: `👋 Welcome to *${businessName || "Our Business"}*!\n\nHow can we help you today? Please choose an option below:`,
      initialOptions: [
        {
          id: "opt_1",
          label: "Book / Request Service",
          action: "flow",
          steps: [
            {
              id: "step_1",
              title: "Select Offering / Service",
              question: "Which service or package would you like to request?",
              type: "select",
              variable: "serviceNeeded",
              options: defaultServices,
            },
            {
              id: "step_2",
              title: "Customer Details",
              question: "Please reply with your Full Name and Mobile Number:",
              type: "text",
              variable: "customerName",
            },
            {
              id: "step_3",
              title: "Preferred Timing",
              question: "What date or time works best for you?",
              type: "select",
              variable: "preferredTime",
              options: ["Morning (9 AM - 12 PM)", "Afternoon (1 PM - 5 PM)", "Evening (5 PM - 8 PM)"],
            },
          ],
          idPrefix: "REQ",
          confirmationMessage: `🎉 Thank you *{{customerName}}*!\n\nYour booking request for *{{serviceNeeded}}* has been recorded.\n\n📌 *Reference ID:* {{applicationId}}\n💰 *Estimated Fee:* {{price}}\n🕒 *Preferred Time:* {{preferredTime}}\n\nOur team will connect with you shortly!`,
        },
        {
          id: "opt_2",
          label: "View Pricing & Packages",
          action: "reply",
          replyText: `💎 Our Current Services & Pricing:\n${
            firstTabItems.length > 0
              ? firstTabItems.map((it) => `• ${it.title}${it.price ? ` (${it.price})` : ""}${it.subtitle ? ` · ${it.subtitle}` : ""}`).join("\n")
              : "• Standard Package (₹999)\n• Premium Package (₹1,999)"
          }`,
        },
        {
          id: "opt_3",
          label: "Contact Support",
          action: "reply",
          replyText: "📞 Need quick assistance? Message us or call +91 98765 43210.",
        },
      ],
      chatSteps: [
        {
          id: "step_1",
          title: "Select Offering / Service",
          question: "Which service or package would you like to inquire about?",
          type: "select",
          variable: "serviceNeeded",
          options: defaultServices,
        },
      ],
      idPrefix: "REQ",
      confirmationMessage: `🎉 Thank you!\nReference ID: {{applicationId}}`,
      confirmationButtons: ["Track Request", "Call Us", "Main Menu"],
      autoGenerateId: true,
      instantReceipt: true,
      notifyTeam: true,
      sendBrochure: false,
    };
  };

  // State
  const [ecomCategories, setEcomCategories] = useState<any[]>([]);
  const [ecomProducts, setEcomProducts] = useState<any[]>([]);

  useEffect(() => {
    if (!isEcom) return;
    Promise.all([
      fetch("/api/ecommerce/categories").then((r) => r.json()).catch(() => null),
      fetch("/api/ecommerce/products").then((r) => r.json()).catch(() => null)
    ]).then(([catData, prodData]) => {
      if (catData?.success) setEcomCategories(catData.categories || []);
      if (prodData?.success) setEcomProducts(prodData.products || []);
    });
  }, [isEcom]);

  const [data, setData] = useState<FlowChatData>(() => initialData || getDefaultData());

  // Sync internal state when initialData is fetched from DB
  useEffect(() => {
    if (initialData) {
      setData(initialData);
    }
  }, [initialData]);

  // Keep parent component synchronized whenever internal flow data changes
  useEffect(() => {
    if (onChange && data) {
      onChange(data);
    }
  }, [data, onChange]);

  // Input states for adding options & questions
  const [newOptionTitle, setNewOptionTitle] = useState("");
  const [expandedOptionId, setExpandedOptionId] = useState<string | null>(null);

  // Available sections for interactive questions sync (Primary offerings + custom sections + standard flows)
  const availableSections = React.useMemo(() => {
    const list: { id: string; title: string; icon?: string; items: string[] }[] = [];

    // 1. Primary business offerings (Courses, Doctors, Turf Slots, Products, Services)
    if (firstTabItems && firstTabItems.length > 0) {
      const titles = firstTabItems
        .map((it) => it.title?.trim())
        .filter(Boolean) as string[];
      if (titles.length > 0) {
        list.push({
          id: "sec_primary_offerings",
          title:
            firstTabLabel ||
            (isEdu
              ? "Courses & Programs"
              : isTurf
              ? "Turf Match Slots"
              : isClinic
              ? "Doctors & Specialists"
              : isEcom
              ? "Products & Items"
              : "Offerings & Services"),
          icon: isEdu ? "🎓" : isTurf ? "⚽" : isClinic ? "🏥" : isEcom ? "🛍️" : "📋",
          items: titles,
        });
      }
    }

    // 2. Custom Sections configured in Automation
    if (customSections && Array.isArray(customSections)) {
      customSections.forEach((sec) => {
        const items = (sec.items || [])
          .map((it) => it.title?.trim())
          .filter(Boolean) as string[];
        if (items.length > 0) {
          list.push({
            id: sec.id,
            title: sec.title,
            icon: "📑",
            items,
          });
        }
      });
    }

    // Ecommerce live database categories & products
    if (isEcom) {
      if (ecomCategories.length > 0) {
        list.push({
          id: "sec_ecom_categories",
          title: "Product Categories",
          icon: "🏷️",
          items: ecomCategories.filter((c: any) => c.isActive !== false).map((c: any) => c.name),
        });
      }
      if (ecomProducts.length > 0) {
        list.push({
          id: "sec_ecom_products",
          title: "All Products",
          icon: "🛍️",
          items: ecomProducts
            .filter((p: any) => p.isActive !== false)
            .map((p: any) => `${p.name} — ₹${p.price}`),
        });
      }
    }

    // 3. Built-in interactive sections
    if (!isEcom) {
      list.push({
        id: "sec_time_slots",
        title: "Preferred Time Slots",
        icon: "⏰",
        items: [
          "Morning (09:00 AM - 12:00 PM)",
          "Afternoon (01:00 PM - 05:00 PM)",
          "Evening (06:00 PM - 09:00 PM)",
          "Night (09:00 PM - 11:00 PM)",
        ],
      });
    }

    list.push({
      id: "sec_days_week",
      title: "Days / Schedule",
      icon: "📅",
      items: [
        "Monday - Friday (Weekdays)",
        "Saturday & Sunday (Weekend)",
        "Today / Immediately",
      ],
    });

    list.push({
      id: "sec_payment_methods",
      title: "Payment Methods",
      icon: "💳",
      items: [
        "Google Pay / PhonePe UPI",
        "Credit / Debit Card",
        "Cash on Arrival",
        "Net Banking",
      ],
    });

    if (isEdu) {
      list.push({
        id: "sec_qualifications",
        title: "Educational Qualifications",
        icon: "🎓",
        items: [
          "High School (10th / 12th)",
          "Undergraduate Degree",
          "Postgraduate Masters",
          "Working Professional / Diploma",
        ],
      });
    }

    list.push({
      id: "sec_confirmation",
      title: "Confirmation Actions",
      icon: "✅",
      items: [
        "Yes, Confirm Booking",
        "Request a Call Back",
        "No, Cancel",
      ],
    });

    return list;
  }, [firstTabItems, firstTabLabel, customSections, isEdu, isTurf, isClinic, isEcom]);

  // Resolve live options for any step synced to a section
  const resolveStepOptions = (step: FlowStep): string[] => {
    if (step.syncedSectionId) {
      const sec = availableSections.find((s) => s.id === step.syncedSectionId);
      if (sec && sec.items.length > 0) {
        return sec.items;
      }
    }
    return step.options || [];
  };

  // Question editing modal/inline state
  const [addingQuestionToOptId, setAddingQuestionToOptId] = useState<string | null>(null);
  const [editingQuestionStepId, setEditingQuestionStepId] = useState<string | null>(null);
  const [newQTitle, setNewQTitle] = useState("");
  const [newQPrompt, setNewQPrompt] = useState("");
  const [newQType, setNewQType] = useState<"select" | "text" | "number" | "date" | "time">("text");
  const [newQOptionsStr, setNewQOptionsStr] = useState("");
  const [newQSyncedSectionId, setNewQSyncedSectionId] = useState<string>("");
  const [newQSyncedSectionTitle, setNewQSyncedSectionTitle] = useState<string>("");

  // Handler to sync options from selected section
  const handleSelectSectionForOptions = (sectionId: string) => {
    setNewQSyncedSectionId(sectionId);
    if (!sectionId) {
      setNewQSyncedSectionTitle("");
      return;
    }
    const found = availableSections.find((s) => s.id === sectionId);
    if (found) {
      setNewQSyncedSectionTitle(found.title);
      setNewQOptionsStr(found.items.join("\n"));
      if (!newQTitle.trim()) {
        setNewQTitle(found.title);
      }
      if (!newQPrompt.trim()) {
        setNewQPrompt(`Which ${found.title.toLowerCase()} would you like to select?`);
      }
    }
  };

  const handleOpenAddQuestion = (optId: string) => {
    setAddingQuestionToOptId(optId);
    setEditingQuestionStepId(null);
    setNewQTitle("");
    setNewQPrompt("");
    setNewQType("text");
    setNewQOptionsStr("");
    setNewQSyncedSectionId("");
    setNewQSyncedSectionTitle("");
  };

  const editQuestionRef = useRef<HTMLDivElement | null>(null);

  const handleOpenEditQuestion = (optId: string, step: FlowStep) => {
    setAddingQuestionToOptId(optId);
    setEditingQuestionStepId(step.id);
    setNewQTitle(step.title);
    setNewQPrompt(step.question);
    setNewQType(step.type);
    const liveOpts = resolveStepOptions(step);
    setNewQOptionsStr(liveOpts.length > 0 ? liveOpts.join("\n") : "");
    setNewQSyncedSectionId(step.syncedSectionId || "");
    setNewQSyncedSectionTitle(step.syncedSectionTitle || "");
    setTimeout(() => {
      editQuestionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 60);
  };

  const handleSaveQuestionToOption = (optId: string) => {
    if (!newQPrompt.trim() || !newQTitle.trim()) return;
    const opt = data.initialOptions.find((o) => o.id === optId);
    if (!opt) return;

    const currentSteps = getStepsForOption(opt);
    const variableName = `q_${Date.now().toString().slice(-4)}`;
    const parsedOptions =
      newQType === "select"
        ? newQOptionsStr
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean)
        : undefined;

    let updatedSteps: FlowStep[];

    if (editingQuestionStepId) {
      updatedSteps = currentSteps.map((st) =>
        st.id === editingQuestionStepId
          ? {
              ...st,
              title: newQTitle.trim(),
              question: newQPrompt.trim(),
              type: newQType,
              options:
                parsedOptions && parsedOptions.length > 0
                  ? parsedOptions
                  : st.options || ["Option A", "Option B"],
              syncedSectionId: newQSyncedSectionId || undefined,
              syncedSectionTitle: newQSyncedSectionTitle || undefined,
            }
          : st
      );
    } else {
      const newStep: FlowStep = {
        id: `step_${Date.now()}`,
        title: newQTitle.trim(),
        question: newQPrompt.trim(),
        type: newQType,
        variable: variableName,
        options: parsedOptions && parsedOptions.length > 0 ? parsedOptions : ["Option A", "Option B"],
        syncedSectionId: newQSyncedSectionId || undefined,
        syncedSectionTitle: newQSyncedSectionTitle || undefined,
      };
      updatedSteps = [...currentSteps, newStep];
    }

    handleUpdateOption(optId, {
      action: "flow",
      steps: updatedSteps,
    });

    setAddingQuestionToOptId(null);
    setEditingQuestionStepId(null);
    setNewQTitle("");
    setNewQPrompt("");
    setNewQType("text");
    setNewQOptionsStr("");
    setNewQSyncedSectionId("");
    setNewQSyncedSectionTitle("");
  };

  // Phone Simulator state
  const [simActiveOpt, setSimActiveOpt] = useState<FlowOption | null>(null);
  const [simStepIdx, setSimStepIdx] = useState<number>(-1);
  const [simAnswers, setSimAnswers] = useState<Record<string, string>>({});
  const [simSelectedDetail, setSimSelectedDetail] = useState<TabItem | null>(null);
  const [simTextValue, setSimTextValue] = useState("");
  const [simReplyBubble, setSimReplyBubble] = useState<string | null>(null);

  // Sync initialData
  useEffect(() => {
    if (initialData) {
      setData(initialData);
    }
  }, [initialData]);

  // Set default expanded option on load
  useEffect(() => {
    if (!expandedOptionId && data.initialOptions.length > 0) {
      setExpandedOptionId(data.initialOptions[0].id);
    }
  }, [data.initialOptions]);

  // Helpers to get active steps for an option
  const getStepsForOption = (opt: FlowOption): FlowStep[] => {
    if (opt.steps && opt.steps.length > 0) return opt.steps;
    return data.chatSteps && data.chatSteps.length > 0 ? data.chatSteps : [];
  };

  const getConfirmationForOption = (opt: FlowOption): string => {
    return opt.confirmationMessage || data.confirmationMessage;
  };

  const getIdPrefixForOption = (opt: FlowOption): string => {
    return opt.idPrefix || data.idPrefix || "REF";
  };

  // Option operations
  const handleAddOption = () => {
    if (!newOptionTitle.trim()) return;
    const newId = `opt_${Date.now()}`;
    const newOpt: FlowOption = {
      id: newId,
      label: newOptionTitle.trim(),
      action: "reply",
      replyText: `Thanks for choosing ${newOptionTitle.trim()}! How can we assist you with this?`,
    };
    setData((prev) => ({
      ...prev,
      initialOptions: [...prev.initialOptions, newOpt],
    }));
    setNewOptionTitle("");
    setExpandedOptionId(newId);
  };

  const handleDeleteOption = (id: string) => {
    setData((prev) => ({
      ...prev,
      initialOptions: prev.initialOptions.filter((o) => o.id !== id),
    }));
    if (expandedOptionId === id) setExpandedOptionId(null);
    resetSimulator();
  };

  const handleUpdateOption = (id: string, updates: Partial<FlowOption>) => {
    setData((prev) => ({
      ...prev,
      initialOptions: prev.initialOptions.map((o) => (o.id === id ? { ...o, ...updates } : o)),
    }));
  };


  const handleDeleteQuestionFromOption = (optId: string, stepId: string) => {
    const opt = data.initialOptions.find((o) => o.id === optId);
    if (!opt) return;
    const currentSteps = getStepsForOption(opt);
    const updated = currentSteps.filter((s) => s.id !== stepId);
    handleUpdateOption(optId, { steps: updated });
  };

  // Reset to default
  const handleResetDefaults = () => {
    if (confirm("Reset automation to the recommended flow for this category?")) {
      const def = getDefaultData();
      setData(def);
      resetSimulator();
    }
  };

  // Simulator controls
  const resetSimulator = () => {
    setSimActiveOpt(null);
    setSimStepIdx(-1);
    setSimAnswers({});
    setSimSelectedDetail(null);
    setSimTextValue("");
    setSimReplyBubble(null);
  };

  const handleSimTapOption = (opt: FlowOption) => {
    setSimActiveOpt(opt);
    if (opt.action === "reply") {
      setSimReplyBubble(opt.replyText || "Thank you for selecting this option!");
      setSimStepIdx(-1);
    } else {
      setSimReplyBubble(null);
      setSimStepIdx(0);
      setSimAnswers({});
    }
  };

  const handleSimAnswer = (val: string) => {
    if (!simActiveOpt) return;
    const steps = getStepsForOption(simActiveOpt);
    const currentStep = steps[simStepIdx];
    if (!currentStep) return;

    // Check if matched an item from first tab
    const matchedItem = firstTabItems.find(
      (it) => it.title.toLowerCase().trim() === val.toLowerCase().trim()
    );

    const nextAnswers: Record<string, string> = {
      ...simAnswers,
      [currentStep.variable]: val,
    };

    if (matchedItem) {
      setSimSelectedDetail(matchedItem);
      if (matchedItem.price) nextAnswers["price"] = matchedItem.price;
      if (matchedItem.subtitle) nextAnswers["duration"] = matchedItem.subtitle;
      if (matchedItem.detail) nextAnswers["details"] = matchedItem.detail;
    }

    setSimAnswers(nextAnswers);
    setSimTextValue("");

    if (simStepIdx + 1 < steps.length) {
      setSimStepIdx(simStepIdx + 1);
    } else {
      // Completed flow
      setSimStepIdx(999);
    }
  };

  const renderSimConfirmationText = () => {
    if (!simActiveOpt) return "";
    let msg = getConfirmationForOption(simActiveOpt);
    const prefix = getIdPrefixForOption(simActiveOpt);
    const appId = `#${prefix}-8429`;
    msg = msg.replace(/\{\{applicationId\}\}/g, appId);
    msg = msg.replace(/\{\{customer\.name\}\}/g, "John Doe");
    msg = msg.replace(/\{\{customerName\}\}/g, simAnswers["customerName"] || simAnswers["playerName"] || "John Doe");

    Object.entries(simAnswers).forEach(([k, v]) => {
      const regex = new RegExp(`\\{\\{${k}\\}\\}`, "g");
      msg = msg.replace(regex, v);
    });

    if (simSelectedDetail) {
      if (simSelectedDetail.price) msg = msg.replace(/\{\{price\}\}/g, simSelectedDetail.price);
      if (simSelectedDetail.subtitle) msg = msg.replace(/\{\{duration\}\}/g, simSelectedDetail.subtitle);
      if (simSelectedDetail.detail) msg = msg.replace(/\{\{details\}\}/g, simSelectedDetail.detail);
    }

    msg = msg.replace(/\{\{[^}]+\}\}/g, "[Recorded]");
    return msg;
  };

  return (
    <div className="space-y-6 animate-in fade-in pb-16">
      {/* Top Header Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#009b5a] animate-pulse" />
            <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">
              WhatsApp Reply &amp; Decision Flow
            </h3>
            <span className="px-2.5 py-0.5 bg-[#eafaf1] text-[#009b5a] border border-[#a6e7c7] rounded-full text-[10px] font-bold">
              {isEdu
                ? "Education & Admissions"
                : isTurf
                ? "Turf Bookings"
                : isClinic
                ? "Clinic Appointments"
                : "Custom Business"}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Set up what your WhatsApp bot says when customers message, and what happens for each menu button.
          </p>
        </div>

        <div className="flex items-center gap-2 self-stretch sm:self-auto shrink-0">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
            title="Reset to default flow"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            <span>Reset Defaults</span>
          </button>
          <button
            type="button"
            onClick={() => onSave(data)}
            disabled={saving}
            className="flex-1 sm:flex-none px-5 py-2 bg-[#009b5a] hover:bg-[#00854d] text-white rounded-xl text-xs font-extrabold shadow-xs transition-all flex items-center justify-center gap-1.5 disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "Saving..." : "Save Automation Flow"}</span>
          </button>
        </div>
      </div>

      {/* Main Flow: Full-Width Steps 1 & 2, then 2-Column Step 3 + Live Preview */}
      <div className="space-y-4">
        {/* ========================================================================= */}
        {/* STEP 1: TRIGGER KEYWORD                                                  */}
        {/* ========================================================================= */}
        <div data-tour="flow-step-1" className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-black">
                1
              </span>
              <span className="font-extrabold text-slate-900 text-sm">
                Customer Starts Chat
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700">
              When customer messages (comma-separated):
            </label>
            <input
              type="text"
              value={data.triggers}
              onChange={(e) => setData({ ...data, triggers: e.target.value })}
              placeholder="hi, hello, start, booking, info"
              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#009b5a]"
            />
            <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>Fixvil Bot will automatically start the conversation whenever a customer says any of these words.</span>
            </p>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* STEP 2: GREETING & MENU BUTTONS                                          */}
        {/* ========================================================================= */}
        <div data-tour="flow-step-2" className="bg-white p-5 rounded-2xl border-2 border-[#009b5a]/30 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-[#009b5a] text-white flex items-center justify-center text-xs font-black">
                  2
                </span>
                <span className="font-extrabold text-[#0c4a2b] text-sm">
                  Fixvil Bot Greeting &amp; Options Menu
                </span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-[#eafaf1] text-[#009b5a] text-[10px] font-bold">
                Auto-Greeting
              </span>
            </div>

            {/* Greeting Textarea */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Greeting Message (sent first to customer):
              </label>
              <textarea
                rows={3}
                value={data.welcomeMessage}
                onChange={(e) => setData({ ...data, welcomeMessage: e.target.value })}
                placeholder="Write your welcoming greeting..."
                className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#009b5a]"
              />
            </div>

            {/* Options List */}
            <div className="pt-1 space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Menu Options Shown to Customer ({data.initialOptions.length}):
              </label>
              <div className="flex flex-wrap gap-2">
                {data.initialOptions.map((opt, idx) => (
                  <div
                    key={opt.id}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                      expandedOptionId === opt.id
                        ? "bg-[#009b5a] text-white border-[#009b5a] shadow-xs"
                        : "bg-[#eafaf1] text-[#0c4a2b] border-[#a6e7c7] hover:bg-emerald-100"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedOptionId(opt.id)}
                      className="inline-flex items-center gap-2"
                    >
                      <span>
                        {idx + 1}. {opt.label || "(Empty)"}
                      </span>
                      <span className="text-[10px] opacity-75">
                        {opt.action === "flow" ? "📋 Form" : "💬 Reply"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setData((prev) => ({
                          ...prev,
                          initialOptions: prev.initialOptions.filter((o) => o.id !== opt.id),
                        }));
                      }}
                      title="Delete option"
                      className="ml-1 px-1 rounded hover:bg-red-500 hover:text-white text-[11px] leading-none opacity-75 hover:opacity-100"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>

              {/* Inline Add Option */}
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="text"
                  value={newOptionTitle}
                  onChange={(e) => setNewOptionTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleAddOption();
                  }}
                  placeholder={
                    isEcom
                      ? "+ Add new menu option (e.g. Order Cakes, View Categories, Contact Us)..."
                      : "+ Add new menu option (e.g. Book Slot, Pricing, Timings)..."
                  }
                  className="flex-1 px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#009b5a]"
                />
                <button
                  type="button"
                  onClick={handleAddOption}
                  disabled={!newOptionTitle.trim()}
                  className="px-3.5 py-2 bg-[#009b5a] hover:bg-[#00854d] text-white text-xs font-bold rounded-xl disabled:opacity-40 transition-colors shrink-0"
                >
                  Add Option
                </button>
              </div>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* 2-COLUMN GRID: STEP 3 (LEFT) + LIVE PREVIEW (RIGHT)                      */}
          {/* ========================================================================= */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-4">
          {/* ========================================================================= */}
          {/* STEP 3: FOR EACH OPTION -> WHAT HAPPENS NEXT?                             */}
          {/* ========================================================================= */}
          <div data-tour="flow-step-3" className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-black">
                  3
                </span>
                <div>
                  <h4 className="font-extrabold text-slate-900 text-sm">
                    When Customer Selects an Option — What Happens Next?
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Define the bot behaviour for each button above.
                  </p>
                </div>
              </div>
            </div>

            {/* Horizontal Option Tabs */}
            {data.initialOptions.length > 0 && (() => {
              const activeOpt =
                data.initialOptions.find((o) => o.id === expandedOptionId) ||
                data.initialOptions[0];
              const steps = getStepsForOption(activeOpt);
              const confMsg = getConfirmationForOption(activeOpt);
              const idPrefix = getIdPrefixForOption(activeOpt);

              return (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
                    {data.initialOptions.map((opt, optIdx) => {
                      const isActive = opt.id === activeOpt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setExpandedOptionId(opt.id)}
                          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                            isActive
                              ? "bg-[#eafaf1] text-[#0c4a2b] border-[#a6e7c7] shadow-2xs"
                              : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          <span
                            className={`w-5 h-5 rounded-full text-[11px] font-black flex items-center justify-center shrink-0 ${
                              isActive
                                ? "bg-[#009b5a] text-white"
                                : "bg-[#eafaf1] text-[#009b5a]"
                            }`}
                          >
                            {optIdx + 1}
                          </span>
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Active Option Configuration */}
                  <div className="space-y-4">
                    {/* Option Button Label Edit */}
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1.5">
                        Option Button Text:
                      </label>
                      <input
                        type="text"
                        value={activeOpt.label}
                        onChange={(e) =>
                          handleUpdateOption(activeOpt.id, { label: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#009b5a]"
                      />
                    </div>

                    {/* Action Choice: Reply Message vs Step-by-Step Questions */}
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-2">
                        What should Fixvil Bot do next?
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateOption(activeOpt.id, { action: "reply" })
                          }
                          className={`p-3.5 rounded-xl border text-left transition-all flex items-start gap-3 ${
                            activeOpt.action === "reply"
                              ? "bg-white border-[#009b5a] ring-1 ring-[#009b5a] shadow-2xs"
                              : "bg-white border-slate-200 hover:border-slate-300"
                          }`}
                        >
                          <span
                            className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                              activeOpt.action === "reply"
                                ? "border-[#009b5a]"
                                : "border-slate-300"
                            }`}
                          >
                            {activeOpt.action === "reply" && (
                              <span className="w-2 h-2 rounded-full bg-[#009b5a]" />
                            )}
                          </span>
                          <div>
                            <div className="flex items-center gap-1.5 font-bold text-xs text-slate-900">
                              <span>⚡</span>
                              <span>Quick Text Reply</span>
                            </div>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              Send an instant reply with message.
                            </p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateOption(activeOpt.id, {
                              action: "flow",
                              steps:
                                steps.length > 0
                                  ? steps
                                  : getDefaultData().chatSteps,
                            })
                          }
                          className={`p-3.5 rounded-xl border text-left transition-all flex items-start gap-3 ${
                            activeOpt.action === "flow"
                              ? "bg-white border-[#009b5a] ring-1 ring-[#009b5a] shadow-2xs"
                              : "bg-white border-slate-200 hover:border-slate-300"
                          }`}
                        >
                          <span
                            className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                              activeOpt.action === "flow"
                                ? "border-[#009b5a]"
                                : "border-slate-300"
                            }`}
                          >
                            {activeOpt.action === "flow" && (
                              <span className="w-2 h-2 rounded-full bg-[#009b5a]" />
                            )}
                          </span>
                          <div>
                            <div className="flex items-center gap-1.5 font-bold text-xs text-slate-900">
                              <FileText className="w-3.5 h-3.5 text-blue-600" />
                              <span>Guided Questions &amp; Receipt</span>
                            </div>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              Ask questions and collect details.
                            </p>
                          </div>
                        </button>
                      </div>
                    </div>

                    {/* ACTION A: QUICK REPLY MESSAGE */}
                    {activeOpt.action === "reply" && (
                      <div className="p-3.5 bg-emerald-50/50 border border-emerald-200 rounded-xl space-y-1.5">
                        <label className="block text-xs font-bold text-[#0c4a2b]">
                          Bot Reply Message:
                        </label>
                        <textarea
                          rows={3}
                          value={activeOpt.replyText || ""}
                          onChange={(e) =>
                            handleUpdateOption(activeOpt.id, {
                              replyText: e.target.value,
                            })
                          }
                          placeholder="Write the message Fixvil Bot sends..."
                          className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-800 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#009b5a]"
                        />
                      </div>
                    )}

                    {/* ACTION B: GUIDED QUESTIONS & CONFIRMATION */}
                    {activeOpt.action === "flow" && (
                      <div className="space-y-3 pt-1">
                        <div className="flex items-center justify-between">
                          <label className="block text-xs font-bold text-slate-800">
                            Questions Asked to Customer ({steps.length}):
                          </label>
                          <button
                            type="button"
                            onClick={() => handleOpenAddQuestion(activeOpt.id)}
                            className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
                          >
                            <span>+ Add Question</span>
                          </button>
                        </div>

                        <div className="space-y-2">
                          {steps.map((st, sIdx) => (
                            <div
                              key={st.id}
                              className="flex items-center gap-2"
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  handleOpenEditQuestion(activeOpt.id, st)
                                }
                                className="flex-1 px-3.5 py-2.5 bg-white border border-slate-200 hover:border-slate-300 rounded-xl flex items-center justify-between gap-3 text-left transition-all"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span className="w-5 h-5 rounded-full bg-[#eafaf1] text-[#009b5a] text-[11px] font-black flex items-center justify-center shrink-0">
                                    {sIdx + 1}
                                  </span>
                                  <MessageSquare className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                                  <span className="font-bold text-xs text-slate-900 truncate">
                                    {st.title}
                                  </span>
                                  <span className="px-2 py-0.5 rounded-full bg-[#eafaf1] text-[#009b5a] text-[10px] font-bold shrink-0">
                                    {st.type === "select"
                                      ? "Tap Choice"
                                      : st.type === "number"
                                      ? "Number"
                                      : st.type === "date"
                                      ? "Date"
                                      : st.type === "time"
                                      ? "Time"
                                      : "Type Text"}
                                  </span>
                                </div>
                                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                              </button>

                              <div className="flex items-center gap-1 px-2 py-2 bg-white border border-slate-200 rounded-xl shrink-0">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleOpenEditQuestion(activeOpt.id, st)
                                  }
                                  className="p-1 text-slate-500 hover:text-blue-600 transition-colors"
                                  title="Edit question"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleDeleteQuestionFromOption(
                                      activeOpt.id,
                                      st.id
                                    )
                                  }
                                  className="p-1 text-slate-500 hover:text-rose-600 transition-colors"
                                  title="Remove question"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Form to add or edit question inline */}
                    {addingQuestionToOptId === activeOpt.id && (
                                <div ref={editQuestionRef} className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-xl space-y-3 animate-in fade-in shadow-xs">
                                  <div className="flex items-center justify-between border-b border-blue-100 pb-2">
                                    <span className="text-xs font-bold text-blue-900 flex items-center gap-1.5">
                                      {editingQuestionStepId ? (
                                        <Pencil className="w-3.5 h-3.5 text-blue-600" />
                                      ) : (
                                        <Plus className="w-3.5 h-3.5 text-blue-600" />
                                      )}
                                      {editingQuestionStepId ? "Edit Question" : "+ Add Next Question"}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setAddingQuestionToOptId(null);
                                        setEditingQuestionStepId(null);
                                      }}
                                      className="text-slate-400 hover:text-slate-600 text-xs font-bold"
                                    >
                                      Cancel
                                    </button>
                                  </div>

                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    <input
                                      type="text"
                                      value={newQTitle}
                                      onChange={(e) => setNewQTitle(e.target.value)}
                                      placeholder="Title (e.g. Preferred Time Slot)"
                                      className="px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                    <select
                                      value={newQType}
                                      onChange={(e) => setNewQType(e.target.value as "select" | "text" | "number" | "date" | "time")}
                                      className="px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                      <option value="text">✍️ Customer Types Text</option>
                                      <option value="select">🔘 Customer Taps an Option</option>
                                      <option value="number">🔢 Number / Quantity Input</option>
                                      <option value="date">📅 Date Selection</option>
                                      <option value="time">⏰ Time / Hour Input</option>
                                    </select>
                                  </div>

                                  <textarea
                                    rows={2}
                                    value={newQPrompt}
                                    onChange={(e) => setNewQPrompt(e.target.value)}
                                    placeholder="Question prompt (e.g. Which time slot suits you best?)..."
                                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                                  />

                                  {newQType === "select" && (
                                    <div className="space-y-2 bg-white/95 p-3 rounded-xl border border-blue-200">
                                      <div className="space-y-1.5">
                                        <div className="flex items-center justify-between">
                                          <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                                            <span>🔄 Sync Options from a Section</span>
                                            <span className="text-[10px] font-normal text-slate-400">
                                              (Auto-fills &amp; syncs choices)
                                            </span>
                                          </label>
                                          {newQSyncedSectionTitle && (
                                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                                              <Check className="w-3 h-3" /> Synced with {newQSyncedSectionTitle}
                                            </span>
                                          )}
                                        </div>

                                        <select
                                          value={newQSyncedSectionId}
                                          onChange={(e) => handleSelectSectionForOptions(e.target.value)}
                                          className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        >
                                          <option value="">
                                            -- Choose a Section to Sync Options (e.g. {firstTabLabel || "Offerings"}) --
                                          </option>
                                          {availableSections.map((sec) => (
                                            <option key={sec.id} value={sec.id}>
                                              {sec.icon ? `${sec.icon} ` : "📋 "}{sec.title} ({sec.items.length} items)
                                            </option>
                                          ))}
                                        </select>
                                      </div>

                                      <div>
                                        <div className="flex items-center justify-between mb-1">
                                          <label className="text-[11px] font-semibold text-slate-600">
                                            Interactive Options (one per line):
                                          </label>
                                          {newQSyncedSectionId && (
                                            <span className="text-[10px] text-emerald-600 font-semibold">
                                              ✓ Live items from section
                                            </span>
                                          )}
                                        </div>
                                        <textarea
                                          rows={3}
                                          value={newQOptionsStr}
                                          onChange={(e) => setNewQOptionsStr(e.target.value)}
                                          placeholder="Options (one per line, e.g. 10:00 AM&#10;02:00 PM&#10;06:00 PM)..."
                                          className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                                        />
                                      </div>
                                    </div>
                                  )}

                                  <div className="flex items-center gap-2 pt-1">
                                    <button
                                      type="button"
                                      onClick={() => handleSaveQuestionToOption(activeOpt.id)}
                                      disabled={!newQTitle.trim() || !newQPrompt.trim()}
                                      className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold disabled:opacity-50 transition-colors shadow-xs"
                                    >
                                      {editingQuestionStepId ? "Update Question" : "Save Question"}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setAddingQuestionToOptId(null);
                                        setEditingQuestionStepId(null);
                                      }}
                                      className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-600 border border-slate-300 rounded-lg text-xs font-semibold"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                              )}

                            {/* Final Confirmation Message */}
                            <div className="p-3 bg-emerald-50/50 border border-emerald-200 rounded-xl space-y-2">
                              <div className="flex items-center justify-between">
                                <label className="block text-[11px] font-bold text-[#0c4a2b]">
                                  Final Confirmation Receipt Message:
                                </label>
                                <div className="flex items-center gap-1 text-[11px] font-bold text-slate-500">
                                  <span>ID Prefix:</span>
                                  <input
                                    type="text"
                                    value={idPrefix}
                                    onChange={(e) =>
                                      handleUpdateOption(activeOpt.id, {
                                        idPrefix: e.target.value.toUpperCase(),
                                      })
                                    }
                                    className="w-16 px-1.5 py-0.5 bg-white border border-slate-300 rounded text-center uppercase font-bold text-slate-800"
                                  />
                                </div>
                              </div>

                              <textarea
                                rows={3}
                                value={confMsg}
                                onChange={(e) =>
                                  handleUpdateOption(activeOpt.id, {
                                    confirmationMessage: e.target.value,
                                  })
                                }
                                placeholder="Receipt message sent when all questions are answered..."
                                className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-800 leading-relaxed font-mono focus:outline-none focus:ring-2 focus:ring-[#009b5a]"
                              />

                              {/* Clickable Variable Inserter Chips */}
                              <div className="pt-1 space-y-1">
                                <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500">
                                  <Sparkles className="w-3 h-3 text-amber-500" />
                                  <span>Insert Dynamic Variable:</span>
                                </div>
                                <div className="flex flex-wrap gap-1">
                                  {[
                                    { label: "Application/Order ID", val: "{{applicationId}}" },
                                    { label: "Customer Name", val: "{{customer.name}}" },
                                    { label: "Price/Fee", val: "{{price}}" },
                                    ...steps.map((st) => ({
                                      label: st.title || st.variable,
                                      val: `{{${st.variable}}}`,
                                    })),
                                  ].map((chip, chipIdx) => (
                                    <button
                                      key={chipIdx}
                                      type="button"
                                      onClick={() => {
                                        const current = confMsg || "";
                                        handleUpdateOption(activeOpt.id, {
                                          confirmationMessage: `${current} ${chip.val}`.trim(),
                                        });
                                      }}
                                      className="px-2 py-0.5 bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 border border-slate-200 hover:border-emerald-300 rounded text-[10px] font-semibold transition-colors flex items-center gap-1"
                                      title={`Click to append ${chip.val}`}
                                    >
                                      <span>+ {chip.label}</span>
                                      <code className="text-[9px] text-slate-400 font-mono">{chip.val}</code>
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>

                        {/* Bottom Ready Banner */}
                        <div className="p-3 bg-[#eafaf1] border border-[#a6e7c7] rounded-xl flex items-center gap-2.5 text-xs font-bold text-[#0c4a2b]">
                          <CheckCircle2 className="w-4 h-4 text-[#009b5a] shrink-0" />
                          <span>You&apos;re all set! Your flow is ready to use.</span>
                        </div>
                      </div>
                  );
                })()}
              </div>
            </div>

        {/* ========================================================================= */}
        {/* RIGHT COLUMN: INTERACTIVE WHATSAPP LIVE PHONE PREVIEW                     */}
        {/* ========================================================================= */}
        <div data-tour="flow-live-preview" className="lg:col-span-5 lg:sticky lg:top-6 space-y-3">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-md overflow-hidden">
            {/* Phone Top Bar */}
            <div className="bg-[#075e54] text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-emerald-400/20 border border-emerald-300/40 flex items-center justify-center shrink-0">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h4 className="font-extrabold text-xs leading-tight">
                    {businessName || "Fixvil Bot"}
                  </h4>
                  <p className="text-[10px] text-emerald-200 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Live WhatsApp Simulation
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={resetSimulator}
                className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 transition-colors flex items-center gap-1"
                title="Restart chat simulation"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            </div>

            {/* Phone Screen Canvas */}
            <div className="p-4 bg-[#efeae2] space-y-3 min-h-[460px] max-h-[580px] overflow-y-auto text-xs">
              {/* Customer Initial "hi" */}
              <div className="flex justify-end">
                <div className="bg-[#d9fdd3] text-slate-900 px-3 py-2 rounded-2xl rounded-tr-xs shadow-2xs max-w-[80%]">
                  <p className="font-medium">hi</p>
                  <p className="text-[9px] text-slate-500 text-right mt-0.5">10:00 AM ✓✓</p>
                </div>
              </div>

              {/* Bot Welcome Greeting + Options */}
              <div className="flex justify-start">
                <div className="bg-white text-slate-800 p-3.5 rounded-2xl rounded-tl-xs shadow-2xs max-w-[90%] space-y-3">
                  <p className="whitespace-pre-wrap leading-relaxed">{data.welcomeMessage}</p>

                  {/* Buttons Customer Can Tap */}
                  {data.initialOptions.length > 0 && (
                    <div className="pt-2 border-t border-slate-100 space-y-1.5">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                        Tap an option to test:
                      </p>
                      <div className="flex flex-col gap-1.5">
                        {data.initialOptions.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleSimTapOption(opt)}
                            className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-all flex items-center justify-between ${
                              simActiveOpt?.id === opt.id
                                ? "bg-[#009b5a] text-white border-[#009b5a]"
                                : "bg-[#eafaf1] text-[#0c4a2b] border-[#a6e7c7] hover:bg-emerald-100"
                            }`}
                          >
                            <span>{opt.label}</span>
                            <ChevronRight
                              className={`w-3.5 h-3.5 ${
                                simActiveOpt?.id === opt.id ? "text-white" : "text-[#009b5a]"
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  <p className="text-[9px] text-slate-400 text-right">10:00 AM</p>
                </div>
              </div>

              {/* If option is Quick Message */}
              {simActiveOpt && simActiveOpt.action === "reply" && simReplyBubble && (
                <div className="space-y-2 animate-in fade-in">
                  <div className="flex justify-end">
                    <div className="bg-[#d9fdd3] text-slate-900 px-3 py-2 rounded-2xl rounded-tr-xs shadow-2xs max-w-[80%]">
                      <p className="font-semibold">{simActiveOpt.label}</p>
                      <p className="text-[9px] text-slate-500 text-right mt-0.5">10:01 AM ✓✓</p>
                    </div>
                  </div>
                  <div className="flex justify-start">
                    <div className="bg-white text-slate-800 p-3.5 rounded-2xl rounded-tl-xs shadow-2xs max-w-[90%]">
                      <p className="whitespace-pre-wrap leading-relaxed">{simReplyBubble}</p>
                      <p className="text-[9px] text-slate-400 text-right mt-1">10:01 AM</p>
                    </div>
                  </div>
                </div>
              )}

              {/* If option is Guided Step-by-Step Questions */}
              {simActiveOpt && simActiveOpt.action === "flow" && (
                <>
                  {/* Customer tap bubble */}
                  <div className="flex justify-end">
                    <div className="bg-[#d9fdd3] text-slate-900 px-3 py-2 rounded-2xl rounded-tr-xs shadow-2xs max-w-[80%]">
                      <p className="font-semibold">{simActiveOpt.label}</p>
                      <p className="text-[9px] text-slate-500 text-right mt-0.5">10:01 AM ✓✓</p>
                    </div>
                  </div>

                  {/* Flow questions */}
                  {simStepIdx >= 0 &&
                    getStepsForOption(simActiveOpt)
                      .slice(0, simStepIdx + 1)
                      .map((step, idx) => {
                        const isCurrent = idx === simStepIdx;
                        const answeredVal = simAnswers[step.variable];

                        return (
                          <React.Fragment key={step.id}>
                            <div className="flex justify-start animate-in fade-in">
                              <div className="bg-white text-slate-800 p-3.5 rounded-2xl rounded-tl-xs shadow-2xs max-w-[90%] space-y-2">
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                                  Question {idx + 1}: {step.title}
                                </span>
                                <p className="whitespace-pre-wrap font-medium">{step.question}</p>

                                {(() => {
                                  const simOpts = resolveStepOptions(step);
                                  return (
                                    isCurrent && step.type === "select" && simOpts && simOpts.length > 0 && (
                                      <div className="pt-2 border-t border-slate-100 space-y-1.5">
                                        {simOpts.map((opt, optIdx) => (
                                          <button
                                            key={optIdx}
                                            type="button"
                                            onClick={() => handleSimAnswer(opt)}
                                            className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold bg-blue-50 text-blue-900 border border-blue-200 hover:bg-blue-100 transition-colors flex items-center justify-between"
                                          >
                                            <span>{opt}</span>
                                            <ChevronRight className="w-3.5 h-3.5 text-blue-500" />
                                          </button>
                                        ))}
                                      </div>
                                    )
                                  );
                                })()}
                                <p className="text-[9px] text-slate-400 text-right">10:0{idx + 1} AM</p>
                              </div>
                            </div>

                            {answeredVal && (
                              <div className="flex justify-end animate-in fade-in">
                                <div className="bg-[#d9fdd3] text-slate-900 px-3 py-2 rounded-2xl rounded-tr-xs shadow-2xs max-w-[80%]">
                                  <p className="font-semibold">{answeredVal}</p>
                                  <p className="text-[9px] text-slate-500 text-right mt-0.5">
                                    10:0{idx + 1} AM ✓✓
                                  </p>
                                </div>
                              </div>
                            )}
                          </React.Fragment>
                        );
                      })}

                  {/* Flow Confirmation Completed */}
                  {simStepIdx === 999 && (
                    <div className="flex justify-start animate-in fade-in">
                      <div className="bg-white text-slate-800 p-4 rounded-2xl rounded-tl-xs shadow-2xs max-w-[95%] space-y-2.5 border-2 border-[#009b5a]/40">
                        <div className="flex items-center gap-1.5 text-[#009b5a] font-bold text-xs">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Confirmation Receipt</span>
                        </div>
                        <p className="whitespace-pre-wrap leading-relaxed text-xs">
                          {renderSimConfirmationText()}
                        </p>
                        <p className="text-[9px] text-slate-400 text-right">10:05 AM</p>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Input Bar at bottom of simulator */}
            <div className="p-3 bg-white border-t border-slate-200 flex items-center gap-2">
              <input
                type="text"
                value={simTextValue}
                onChange={(e) => setSimTextValue(e.target.value)}
                onKeyDown={(e) => {
                  if (
                    e.key === "Enter" &&
                    simTextValue.trim() &&
                    simActiveOpt &&
                    simStepIdx >= 0 &&
                    simStepIdx < getStepsForOption(simActiveOpt).length
                  ) {
                    handleSimAnswer(simTextValue.trim());
                  }
                }}
                disabled={
                  !simActiveOpt ||
                  simActiveOpt.action !== "flow" ||
                  simStepIdx < 0 ||
                  simStepIdx >= getStepsForOption(simActiveOpt).length
                }
                placeholder={
                  simActiveOpt &&
                  simActiveOpt.action === "flow" &&
                  simStepIdx >= 0 &&
                  simStepIdx < getStepsForOption(simActiveOpt).length
                    ? "Type answer & press Enter..."
                    : "Tap options in preview above..."
                }
                className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#009b5a] disabled:opacity-50"
              />
              <button
                type="button"
                onClick={() => {
                  if (
                    simTextValue.trim() &&
                    simActiveOpt &&
                    simStepIdx >= 0 &&
                    simStepIdx < getStepsForOption(simActiveOpt).length
                  ) {
                    handleSimAnswer(simTextValue.trim());
                  }
                }}
                disabled={
                  !simTextValue.trim() ||
                  !simActiveOpt ||
                  simActiveOpt.action !== "flow" ||
                  simStepIdx < 0 ||
                  simStepIdx >= getStepsForOption(simActiveOpt).length
                }
                className="p-2 bg-[#009b5a] hover:bg-[#00854d] text-white rounded-xl disabled:opacity-40 transition-colors shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between text-xs text-slate-600">
            <span className="font-semibold">Test another option?</span>
            <button
              type="button"
              onClick={resetSimulator}
              className="px-2.5 py-1 bg-white border border-slate-300 rounded-lg font-bold text-slate-700 hover:bg-slate-100"
            >
              Restart Simulation
            </button>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
