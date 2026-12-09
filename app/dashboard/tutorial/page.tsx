"use client";

import React, { useState } from "react";
import { BookOpen, Search, ChevronDown, ChevronRight } from "lucide-react";

interface TutorialSection {
  id: string;
  category: string;
  title: string;
  summary: string;
  steps: string[];
}

const TUTORIAL_SECTIONS: TutorialSection[] = [
  {
    id: "getting-started",
    category: "General",
    title: "Build Your First Automation Flow",
    summary: "Learn how steps, buttons, lists, and publishing work in the Dynamic Conversation Flow Builder.",
    steps: [
      "Open the Automation tab in your dashboard and select Reply Messages.",
      "Click + Add Step to create a new step (e.g., Greeting Menu).",
      "Choose a Message Type: Text Message, Reply Buttons (up to 3 buttons), List Message, Dynamic Collection List, or Image Message.",
      "Write your Message Text. You can insert saved customer variables like {{customer.name}}, {{selection.item}}, or {{booking.ref}}.",
      "Under Buttons / Options, click + Add Option, enter the Button Label, and select the Next Step destination.",
      "Click Save Draft to save your work without affecting live customers.",
      "Click Publish Live when ready. You can always use Version History → Rollback to restore a previous version."
    ]
  },
  {
    id: "conditions-validation",
    category: "General",
    title: "Customer Input, Validation & AND/OR Conditions",
    summary: "Collect customer details safely and route them to different steps based on their answers.",
    steps: [
      "Under Customer Input & Validation, enter a variable name (e.g., customer.email or booking.date).",
      "Select the input type (Text, Number, Email, Phone, Date, or Time) and check Required if mandatory.",
      "Add a Retry Message if the customer enters an invalid format.",
      "Under Conditional Branches, click + Add Branch, choose AND (all conditions must match) or OR (any condition matches), and set the target step."
    ]
  },
  {
    id: "backend-actions",
    category: "General",
    title: "All 9 Supported Backend Actions",
    summary: "Attach automated server actions to any step without writing code.",
    steps: [
      "1. save_variable — Saves a static or computed value into the customer's session.",
      "2. check_availability — Checks if a requested date/time/pitch is available in Bookings.",
      "3. create_booking — Creates a confirmed booking (with duplicate-booking protection) and sets {{booking.ref}}.",
      "4. cancel_booking — Cancels an existing booking by {{booking.ref}}.",
      "5. add_to_order — Adds {{selection.item}}, price, and quantity to {{order.items}}.",
      "6. calculate_total — Sums all items in {{order.items}} into {{order.total}}.",
      "7. create_order — Creates a pending order in the database and sets {{order.ref}}.",
      "8. handoff_human — Marks the conversation as waiting so a human agent can reply in Inbox.",
      "9. send_notification — Triggers an internal notification event."
    ]
  },
  {
    id: "turf",
    category: "Business Examples",
    title: "Turf & Sports (Example Workflow)",
    summary: "Greeting → Pitch / Slot Selection → Confirm or Cancel → Booking & 30-Min Reminder.",
    steps: [
      "Step 1 (Greeting Menu): Reply Buttons with 'Book a Match', 'Pitch Pricing', and 'Arena Location'.",
      "Step 2 (Select Slot): Dynamic Collection List with Collection Slug set to turf_slots, routing to Confirm Booking.",
      "Step 3 (Confirm Booking): Reply Buttons 'Confirm Booking' → Booking Confirmed, and 'Cancel' → Booking Cancelled.",
      "Step 4 (Booking Confirmed): Attach the create_booking action and use {{booking.ref}}, {{booking.pitch}}, and {{booking.time}}."
    ]
  },
  {
    id: "clinic",
    category: "Business Examples",
    title: "Clinic & Healthcare (Example Workflow)",
    summary: "New vs Existing Patient → Department / Doctor → Date & Time → Confirmation.",
    steps: [
      "Step 1: Reply Buttons for 'New Patient' and 'Existing Patient' (or 'Book Appointment' / 'Reports').",
      "Step 2: Collect patient name and phone number using Customer Input & Validation (avoid collecting sensitive medical records over WhatsApp).",
      "Step 3: Use Conditional Branches (AND/OR) to route new patients to registration and existing patients to slot selection.",
      "Step 4: Attach create_booking or handoff_human for receptionist follow-up."
    ]
  },
  {
    id: "ecommerce",
    category: "Business Examples",
    title: "E-Commerce & Retail (Example Workflow)",
    summary: "Browse Categories → Select Product → Quantity → Calculate Total → Create Order.",
    steps: [
      "Step 1: Greeting with 'Browse Products' and 'Track Order'.",
      "Step 2: Dynamic Collection List displaying your products with prices and descriptions.",
      "Step 3: Collect quantity (Number validation), attach add_to_order and calculate_total.",
      "Step 4: Attach create_order and display {{order.ref}} and {{order.total}}."
    ]
  },
  {
    id: "education",
    category: "Business Examples",
    title: "Institutions & Education (Example Workflow)",
    summary: "Student / Parent → Course Selection → Fee Enquiry → Counsellor Handoff.",
    steps: [
      "Step 1: Reply Buttons for 'Student' and 'Parent' or 'Courses' and 'Admissions'.",
      "Step 2: Collect email (Email validation) and phone number (Phone validation).",
      "Step 3: Attach handoff_human so an admissions counsellor can follow up directly."
    ]
  },
  {
    id: "other-businesses",
    category: "Business Examples",
    title: "Other Businesses (Photography, Auto, Travel, Salon, Restaurant & More)",
    summary: "Build completely custom flows for any business type without developer help.",
    steps: [
      "Photography Studio: Greeting → Service (Wedding/Portrait) → Package → Date → Customer Details → create_booking.",
      "Automobile Service Centre: Greeting → Vehicle Type → Service Category → Preferred Date → Contact Details → create_booking.",
      "Travel Agency: Greeting → Destination → Travel Dates → Travellers (Number) → Budget → handoff_human.",
      "Real Estate / Salon / Restaurant / Coaching: Combine Reply Buttons, Dynamic Collections, Validation, and Actions in any order."
    ]
  }
];

export default function TutorialPage() {
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string>("getting-started");

  const filtered = TUTORIAL_SECTIONS.filter(
    (s) =>
      s.title.toLowerCase().includes(query.toLowerCase()) ||
      s.summary.toLowerCase().includes(query.toLowerCase()) ||
      s.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Fixvil Automation Tutorial</h1>
            <p className="text-xs text-slate-500">
              Step-by-step guides for building custom WhatsApp workflows without coding.
            </p>
          </div>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tutorials..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
          />
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((sec) => {
          const isOpen = openId === sec.id;
          return (
            <div key={sec.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? "" : sec.id)}
                className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-slate-50"
              >
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600">
                    {sec.category}
                  </span>
                  <h2 className="text-sm font-semibold text-slate-900 mt-0.5">{sec.title}</h2>
                  <p className="text-xs text-slate-500 mt-0.5">{sec.summary}</p>
                </div>
                {isOpen ? (
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                )}
              </button>
              {isOpen && (
                <div className="px-5 pb-4 pt-1 border-t border-slate-100 space-y-2">
                  {sec.steps.map((step, idx) => (
                    <p key={idx} className="text-xs text-slate-700 leading-relaxed">
                      • {step}
                    </p>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
