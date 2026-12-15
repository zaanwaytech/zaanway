"use client";

import React from "react";
import Link from "next/link";
import {
  PlayCircle,
  CheckCircle2,
  ArrowRight,
  MessageSquare,
  Bot,
  ShoppingBag,
  Smartphone,
  Sparkles,
} from "lucide-react";

const HOW_TO_STEPS = [
  {
    step: 1,
    icon: Sparkles,
    title: "Choose Your Plan & Complete Onboarding",
    description:
      "Select a plan, enter your business category (Clinic, Turf, Institution, E-Commerce, etc.) and business details, then connect your WhatsApp Business number using the Connect WhatsApp with Meta button.",
  },
  {
    step: 2,
    icon: ShoppingBag,
    title: "Set Up Your Offerings & Catalog",
    description:
      "Go to Dashboard → Automation and open your Offerings tab (Product Catalog, Clinic Doctors, Turf Time Slots, or Courses). Add your items, timings, and prices—your WhatsApp bot automatically syncs with them.",
  },
  {
    step: 3,
    icon: Bot,
    title: "Configure Reply Messages & Bot Flow",
    description:
      "Switch to the Reply Messages tab. Set trigger keywords (e.g. hi, hello), customize your auto-greeting message, add numbered menu buttons, and choose Quick Text Reply or Guided Questions & Receipt for each option.",
  },
  {
    step: 4,
    icon: Smartphone,
    title: "Test Your Bot in Live Preview",
    description:
      "Use the interactive Live Preview phone on the right side of Reply Messages—or open the Live Bot Test tab—to tap menu buttons, answer guided questions, and verify your confirmation receipt before going live.",
  },
  {
    step: 5,
    icon: MessageSquare,
    title: "Manage Live Inbox & Today's Orders",
    description:
      "Once live, monitor Today's Orders on your Dashboard, track real-time notifications from the bell icon, and jump into the Team Inbox anytime to reply to customers manually.",
  },
];

export default function TutorialPage() {
  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-8 pb-16">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#009b5a] flex items-center justify-center shrink-0">
          <PlayCircle className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Fixvil Video Tutorial &amp; Guide
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Watch the walkthrough video below and follow the complete step-by-step setup guide.
          </p>
        </div>
      </div>

      {/* Responsive Video Frame */}
      <div className="w-full rounded-2xl overflow-hidden border border-slate-200 shadow-md bg-slate-950">
        <div className="relative w-full aspect-video">
          <iframe
            className="absolute inset-0 w-full h-full"
            src="https://www.youtube.com/embed/rjnkfhKQFIo"
            title="Fixvil Platform Tutorial"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      </div>

      {/* Complete How-To Information Below */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Complete Step-by-Step Guide
            </h2>
            <p className="text-xs text-slate-500">
              Everything you need to launch and manage your Fixvil WhatsApp automation.
            </p>
          </div>
          <Link
            href="/dashboard/automation"
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 bg-[#009b5a] hover:bg-[#00854d] text-white text-xs font-bold rounded-xl transition-colors shadow-xs"
          >
            <span>Open Automation</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="space-y-3">
          {HOW_TO_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs flex items-start gap-4"
              >
                <div className="w-9 h-9 rounded-xl bg-[#eafaf1] text-[#009b5a] flex items-center justify-center font-black text-sm shrink-0">
                  {item.step}
                </div>
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4 text-[#009b5a] shrink-0" />
                    <h3 className="text-sm font-bold text-slate-900">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 hidden sm:block mt-1" />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
