"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  PlayCircle,
  CheckCircle2,
  ArrowRight,
  MessageSquare,
  Bot,
  ShoppingBag,
  Smartphone,
  LayoutDashboard,
} from "lucide-react";

interface VideoTutorial {
  number: number;
  title: string;
  duration: string;
  videoUrl: string;
  icon: React.ElementType;
  description: string;
  highlights: string[];
}

const VIDEO_TUTORIALS: VideoTutorial[] = [
  {
    number: 1,
    title: "How to Access & Navigate Dashboard",
    duration: "3 min",
    videoUrl: "https://www.youtube.com/embed/rjnkfhKQFIo",
    icon: LayoutDashboard,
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
    icon: Smartphone,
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
    icon: ShoppingBag,
    description:
      "Add your doctors, turf time slots, courses, or products in Dashboard → Automation so your bot automatically syncs with them.",
    highlights: [
      "Open Dashboard → Automation → Offerings tab",
      "Add items with pricing, timings, and descriptions",
      "Changes sync automatically with your WhatsApp bot",
    ],
  },
  {
    number: 4,
    title: "Building Reply Messages & Bot Flow",
    duration: "6 min",
    videoUrl: "https://www.youtube.com/embed/rjnkfhKQFIo",
    icon: Bot,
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
    icon: MessageSquare,
    description:
      "Test your complete WhatsApp bot in the Live Bot Test tab and manage real customer conversations in the Team Inbox.",
    highlights: [
      "Verify every menu button and question in Live Bot Test",
      "Click Save Automation Flow to publish changes",
      "Reply to customers manually anytime from Team Inbox",
    ],
  },
];

export default function TutorialPage() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeVideo = VIDEO_TUTORIALS[activeIndex];
  const ActiveIcon = activeVideo.icon;

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#009b5a] flex items-center justify-center shrink-0">
            <PlayCircle className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Fixvil Video Tutorials
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Select a numbered topic below to watch the walkthrough and follow the guide.
            </p>
          </div>
        </div>
        <Link
          href="/dashboard/automation"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#009b5a] hover:bg-[#00854d] text-white text-xs font-bold rounded-xl transition-colors shadow-xs"
        >
          <span>Open Automation</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Main Grid: Responsive Video Player + Numbered Video List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Responsive Video Player + Selected Video Details */}
        <div className="lg:col-span-8 space-y-4">
          <div className="w-full rounded-2xl overflow-hidden border border-slate-200 shadow-md bg-slate-950">
            <div className="relative w-full aspect-video">
              <iframe
                key={activeVideo.number}
                className="absolute inset-0 w-full h-full"
                src={activeVideo.videoUrl}
                title={activeVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          </div>

          {/* Complete Information Below Video */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#eafaf1] text-[#009b5a] flex items-center justify-center font-black text-sm shrink-0">
                {activeVideo.number}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <ActiveIcon className="w-4 h-4 text-[#009b5a]" />
                  <h2 className="text-base font-extrabold text-slate-900">
                    {activeVideo.title}
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {activeVideo.description}
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-2">
              <p className="text-xs font-bold text-slate-800">
                What you&apos;ll learn in this video:
              </p>
              <ul className="space-y-1.5">
                {activeVideo.highlights.map((point, idx) => (
                  <li
                    key={idx}
                    className="flex items-center gap-2 text-xs text-slate-600"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#009b5a] shrink-0" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Right: Numbered Video Playlist */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-2xs p-4 space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm font-extrabold text-slate-900">
              Tutorial Playlist ({VIDEO_TUTORIALS.length})
            </h3>
            <span className="text-[11px] font-semibold text-slate-400">
              Click to play
            </span>
          </div>

          <div className="space-y-2">
            {VIDEO_TUTORIALS.map((vid, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={vid.number}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`w-full text-left p-3 rounded-xl border transition-all flex items-start gap-3 ${
                    isActive
                      ? "bg-[#eafaf1] border-[#009b5a] shadow-2xs"
                      : "bg-white border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full text-xs font-black flex items-center justify-center shrink-0 mt-0.5 ${
                      isActive
                        ? "bg-[#009b5a] text-white"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {vid.number}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-xs font-bold leading-snug ${
                        isActive ? "text-[#0c4a2b]" : "text-slate-900"
                      }`}
                    >
                      {vid.title}
                    </p>
                    <span className="text-[11px] text-slate-500 mt-0.5 block">
                      {vid.duration}
                    </span>
                  </div>
                  <PlayCircle
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      isActive ? "text-[#009b5a]" : "text-slate-400"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
