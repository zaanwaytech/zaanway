"use client";

import React from "react";
import Link from "next/link";
import {
  FiCheckCircle,
  FiArrowRight,
  FiCreditCard,
  FiBriefcase,
  FiLayout,
  FiMessageSquare,
  FiUsers,
  FiCpu,
  FiTrendingUp,
  FiSettings,
  FiClock,
  FiBell,
  FiCheck,
  FiShield,
  FiSmartphone,
  FiPackage
} from "react-icons/fi";

export default function GuidelinesContent() {
  const steps = [
    {
      step: 1,
      id: "select-plan",
      title: "Select a Plan on Fixvil",
      icon: <FiCreditCard className="w-5 h-5 text-emerald-700" />,
      badge: "Getting Started",
      link: "/#pricing",
      linkText: "View Pricing Plans",
      summary: "Choose the plan that suits your business messaging and automation volume.",
      details: [
        "Go to the Fixvil homepage and scroll to the Pricing section.",
        "Select the Starter Plan (₹899/month), which includes 2,500 monthly WhatsApp messages, 2,000 active customer contacts, and all automation engines.",
        "Click 'Get Started' to enter the quick onboarding setup wizard."
      ]
    },
    {
      step: 2,
      id: "onboarding",
      title: "Complete Onboarding (Profile & WhatsApp)",
      icon: <FiBriefcase className="w-5 h-5 text-emerald-700" />,
      badge: "Onboarding Wizard",
      link: "/onboarding",
      linkText: "Open Onboarding",
      summary: "Set up your business identity and connect your WhatsApp Business number.",
      details: [
        "Step 1: Enter Your Business Name (e.g. ABC Tuition Academy, Playo Toys, City Clinic, Greenfield Turf) and Account Owner Name.",
        "Step 2: Choose your Business Category (Turf & Sports, Clinic & Healthcare, E-Commerce & Retail, Institutions & Education, Restaurant, or Custom Business).",
        "Connect WhatsApp: Link your WhatsApp Business number via Meta Embedded Signup popup or direct credentials.",
        "Once verified, your workspace is created instantly and you are redirected to the Dashboard."
      ]
    },
    {
      step: 3,
      id: "dashboard",
      title: "Dashboard Overview & Live Stats",
      icon: <FiLayout className="w-5 h-5 text-emerald-700" />,
      badge: "/dashboard",
      link: "/dashboard",
      linkText: "Go to Dashboard",
      summary: "Your primary command center tracking real-time orders, bookings, and plan quotas.",
      details: [
        "Today's Orders / Bookings (Card 1): Always shows first at the top of your metrics grid with real-time confirmed bookings count.",
        "Industry Resource Card: Displays active turf pitches, doctor roster, or WhatsApp catalog products based on your category.",
        "Revenue & Volume Metrics: Tracks hourly pitch rates, doctor consultation fees, average order value, and total leads captured.",
        "Plan Balance: Visual meters displaying remaining WhatsApp messages and customer contacts in your ₹899 plan.",
        "Notification Bell: Top-right bell icon shows live alerts (new bookings, reminders sent). Click 'Mark all read' anytime to clear notifications.",
        "Profile Avatar Menu: Top-right circular avatar with dropdown arrow gives quick access to business info and direct link to Settings."
      ]
    },
    {
      step: 4,
      id: "inbox",
      title: "WhatsApp Live Inbox",
      icon: <FiMessageSquare className="w-5 h-5 text-emerald-700" />,
      badge: "/dashboard/inbox",
      link: "/dashboard/inbox",
      linkText: "Open Live Inbox",
      summary: "Real-time two-way WhatsApp chat with customers and automated AI assistance.",
      details: [
        "Conversation Threads: All incoming customer chats appear instantly in your conversation sidebar with unread counters.",
        "Automated AI Replies: Routine customer inquiries (pricing, timings, location, booking steps) are answered automatically 24/7.",
        "Human Takeover: Reply directly in the chat window anytime a customer needs personalized human assistance.",
        "Message Delivery Status: Live delivery status indicators verify when customers receive and read your messages."
      ]
    },
    {
      step: 5,
      id: "contacts",
      title: "Customer Contacts CRM",
      icon: <FiUsers className="w-5 h-5 text-emerald-700" />,
      badge: "/dashboard/contacts",
      link: "/dashboard/contacts",
      linkText: "View Contacts",
      summary: "Centralized contact book that logs every customer who reaches out.",
      details: [
        "Auto-Capture Phone Numbers: Every customer who messages your WhatsApp number is automatically saved to your CRM.",
        "Industry Segmentation: Contacts are tagged by role (e.g., 'Turf Player', 'Patient', 'Customer Lead', 'Admissions').",
        "Direct Actions: Initiate direct WhatsApp chats, search by name/phone, or export contact lists for promotions."
      ]
    },
    {
      step: 6,
      id: "automation",
      title: "Automation Engine & 30-Min Reminders",
      icon: <FiCpu className="w-5 h-5 text-emerald-700" />,
      badge: "/dashboard/automation",
      link: "/dashboard/automation",
      linkText: "Configure Automation",
      summary: "Tailor the booking rules, doctor rosters, pitch hours, and reminder dispatches.",
      details: [
        "Turf & Sports Engine: Set 7v7 and 5v5 arena names, hourly rates (e.g. ₹1,200/hr), and enable automated 30-minute pre-match kickoff WhatsApp reminders.",
        "Clinic & Doctor Engine: Add doctors with specialization (Cardiology, Pediatrics, General Medicine), consultation fee, and available hours.",
        "E-Commerce Engine: Enable WhatsApp catalog browsing, payment instructions (UPI, COD), and automated 10% coupon cart recovery.",
        "Instant Auto-Replies: Configure custom keyword triggers (e.g., 'PRICE', 'TIMINGS', 'BOOK', 'LOCATION') for immediate answers."
      ]
    },
    {
      step: 7,
      id: "analytics",
      title: "Conversion Funnel & Analytics",
      icon: <FiTrendingUp className="w-5 h-5 text-emerald-700" />,
      badge: "/dashboard/analytics",
      link: "/dashboard/analytics",
      linkText: "View Analytics",
      summary: "Track visitor inquiries, conversion rates, and revenue generated on WhatsApp.",
      details: [
        "WhatsApp Conversion Funnel: Visualizes customer drop-off from initial inquiry → lead captured → confirmed booking/order.",
        "Conversion Rate: See the exact percentage of chat inquiries that turned into paid bookings.",
        "Revenue Estimator: Calculates total business revenue generated directly through automated WhatsApp flows."
      ]
    },
    {
      step: 8,
      id: "settings",
      title: "Plan Info & Business Settings",
      icon: <FiSettings className="w-5 h-5 text-emerald-700" />,
      badge: "/dashboard/settings",
      link: "/dashboard/settings",
      linkText: "Open Settings",
      summary: "Manage your business profile, WhatsApp number credentials, and plan tier.",
      details: [
        "Plan Info (/dashboard/plan-info): View your Starter Plan (₹899/mo), renewal date, and upgrade options.",
        "Settings (/dashboard/settings): Update your business name, owner name, active WhatsApp number, and Meta credentials.",
        "Disconnect Option: Safely pause automations or switch WhatsApp numbers whenever needed."
      ]
    }
  ];

  return (
    <div className="space-y-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-emerald-50 via-teal-50/50 to-white rounded-3xl p-6 sm:p-8 lg:p-10 border border-emerald-100 shadow-sm relative overflow-hidden">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100/80 border border-emerald-200 text-emerald-800 text-xs font-bold tracking-wide uppercase">
            <FiCheckCircle className="w-3.5 h-3.5" />
            <span>Complete User Journey Guide</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            Fixvil Platform Guidelines &amp; Walkthrough
          </h1>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
            Step-by-step walkthrough covering every stage of the Fixvil platform: selecting a plan, completing onboarding, using your main dashboard, handling live WhatsApp chats, managing contacts, and configuring automated reminders.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href="#step-1"
              className="px-4 py-2 rounded-xl bg-[#009b5a] text-white text-xs font-bold shadow-sm hover:bg-[#00854d] transition-all"
            >
              Start Walkthrough &rarr;
            </a>
            <Link
              href="/onboarding"
              className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-all"
            >
              Open Onboarding
            </Link>
            <Link
              href="/dashboard"
              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-all ml-auto inline-flex items-center gap-1.5"
            >
              <span>Go to Dashboard</span>
              <FiArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Roadmap Bar */}
      <div className="p-6 bg-white rounded-3xl border border-slate-200/90 shadow-xs space-y-4">
        <h3 className="font-extrabold text-sm text-slate-900 uppercase tracking-wider">
          Platform Journey Overview (8 Steps)
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          {steps.map((s) => (
            <a
              key={s.step}
              href={`#step-${s.step}`}
              className="p-3 rounded-2xl bg-slate-50 hover:bg-emerald-50 hover:border-emerald-200 border border-slate-200/80 transition-all flex flex-col justify-between group"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-[11px] text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-full">
                  Step {s.step}
                </span>
                <FiArrowRight className="w-3 h-3 text-slate-400 group-hover:text-emerald-700 group-hover:translate-x-0.5 transition-all" />
              </div>
              <p className="font-bold text-slate-900 truncate">{s.title}</p>
            </a>
          ))}
        </div>
      </div>

      {/* Detailed Steps Container */}
      <div className="space-y-8">
        {steps.map((item) => (
          <section
            key={item.step}
            id={`step-${item.step}`}
            className="p-6 sm:p-8 bg-white rounded-3xl border border-slate-200/90 shadow-xs space-y-5 hover:border-slate-300 transition-all"
          >
            {/* Step Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-5">
              <div className="flex items-start sm:items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-center shrink-0 shadow-2xs">
                  {item.icon}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[11px] font-extrabold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                      Step {item.step} of 8
                    </span>
                    <span className="text-xs font-semibold text-slate-400 font-mono">
                      {item.badge}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                    {item.title}
                  </h2>
                </div>
              </div>

              {item.link && (
                <Link
                  href={item.link}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 hover:bg-[#009b5a] hover:text-white hover:border-[#009b5a] text-xs font-bold text-slate-700 transition-all self-start sm:self-center shadow-2xs"
                >
                  <span>{item.linkText}</span>
                  <FiArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>

            {/* Step Summary */}
            <p className="text-sm text-slate-700 font-medium leading-relaxed">
              {item.summary}
            </p>

            {/* Step Details Bullet List */}
            <div className="space-y-2.5 bg-slate-50/70 p-4 sm:p-5 rounded-2xl border border-slate-200/70">
              {item.details.map((point, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <FiCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{point}</span>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* Need Help Footer Card */}
      <div className="p-6 sm:p-8 bg-gradient-to-r from-emerald-600 to-teal-700 rounded-3xl text-white space-y-4 shadow-md">
        <h3 className="text-xl font-extrabold">Ready to automate your WhatsApp customer operations?</h3>
        <p className="text-sm text-emerald-100 max-w-2xl leading-relaxed">
          From turf pitch scheduling to clinic appointments and retail catalogs, Fixvil runs your WhatsApp communication 24/7 with zero double-booking conflicts.
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Link
            href="/onboarding"
            className="px-5 py-2.5 bg-white text-emerald-800 text-xs font-bold rounded-xl hover:bg-emerald-50 transition-all shadow-sm"
          >
            Start Setup Wizard
          </Link>
          <Link
            href="/dashboard"
            className="px-5 py-2.5 bg-emerald-800/60 border border-emerald-400/40 text-white text-xs font-bold rounded-xl hover:bg-emerald-800 transition-all"
          >
            Go to Your Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
