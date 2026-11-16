"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import {
  FiArrowRight,
  FiArrowLeft,
  FiArrowUpRight,
  FiCheckCircle,
  FiCpu,
  FiUsers,
  FiBarChart2,
  FiShoppingBag,
  FiZap,
  FiChevronDown,
  FiHeart,
  FiSliders,
  FiCalendar,
  FiPackage,
  FiGrid,
} from "react-icons/fi";
import { FaWhatsapp, FaInstagram } from "react-icons/fa";

export default function Features() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [viewMode, setViewMode] = useState<"slider" | "grid">("grid");
  const sliderRef = useRef<HTMLDivElement>(null);

  const showcaseFeatures = [
    {
      id: "whatsapp-broadcasts",
      title: "WhatsApp Broadcasts",
      tagline: "Targeted WhatsApp Broadcasts",
      description: "Send personalized high-converting promotional broadcasts, order updates, and newsletters with interactive CTA buttons directly on WhatsApp.",
      stat: "98% Open Rate",
      icon: <FaWhatsapp className="w-5 h-5 text-emerald-600" />,
      image: "https://images.unsplash.com/photo-1614680376408-81e91ffe3db7?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "instagram-auto-dm",
      title: "Instagram Auto DM",
      tagline: "Comment-to-DM Triggers",
      description: "Turn post & reel engagement into instant revenue. Auto-send discount codes, direct product links, and booking pages the moment users comment.",
      stat: "100% Instant DM",
      icon: <FaInstagram className="w-5 h-5 text-pink-600" />,
      image: "https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "story-mentions",
      title: "Story Mention Bot",
      tagline: "Story Mention & Reaction Bot",
      description: "Automatically reply and send exclusive perks to users who mention your brand in their Instagram Stories, turning engagement into high-value conversations.",
      stat: "Instant Gratification",
      icon: <FiHeart className="w-5 h-5 text-pink-600" />,
      image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "ai-sales-bot",
      title: "AI Sales & Support Bot",
      tagline: "Smart Conversational AI",
      description: "Deploy 24/7 intelligent chatbots trained on your business FAQs, product catalog, and booking flows to answer questions and close leads instantly.",
      stat: "94% Auto-Resolution",
      icon: <FiCpu className="w-5 h-5 text-indigo-600" />,
      image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "booking-automation",
      title: "Appointments & Bookings",
      tagline: "All Business Categories",
      description: "Automated slot and appointment booking for Turfs, Clinics, Salons, Gyms, Academies, and Any Service Business with instant concurrency locks, reminders, and QR passes.",
      stat: "Zero Double-Booking",
      icon: <FiCalendar className="w-5 h-5 text-emerald-600" />,
      image: "https://images.unsplash.com/photo-1506784365847-bbad939e9335?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "stock-billing",
      title: "Billing & Stock Alerts",
      tagline: "Inventory & Invoicing",
      description: "Generate instant invoices in chat while tracking inventory in real time with low-stock warnings, stockout alerts, and dead stock reports.",
      stat: "Real-Time Stock Sync",
      icon: <FiPackage className="w-5 h-5 text-blue-600" />,
      image: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "team-inbox",
      title: "Unified Team Inbox",
      tagline: "Shared Multi-Agent Team Inbox",
      description: "Allow your entire team to manage both WhatsApp and Instagram conversations simultaneously with collision alerts, tags, and private notes.",
      stat: "Unlimited Agents",
      icon: <FiUsers className="w-5 h-5 text-emerald-600" />,
      image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "flow-builder",
      title: "No-Code Bot Builder",
      tagline: "Visual No-Code Bot Builder",
      description: "Design branching conversational journeys, lead capture funnels, and customer support menus with intuitive drag-and-drop nodes.",
      stat: "Zero Coding Required",
      icon: <FiSliders className="w-5 h-5 text-teal-600" />,
      image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "green-tick",
      title: "Meta Green Tick",
      tagline: "Official Meta Green Tick",
      description: "Establish supreme brand credibility with an official Green Tick badge beside your business name and full Meta Cloud API compliance.",
      stat: "Meta Verified Partner",
      icon: <FiCheckCircle className="w-5 h-5 text-emerald-600" />,
      image: "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "commerce-catalogs",
      title: "In-Chat Catalogs",
      tagline: "Catalogs & Cart Recovery",
      description: "Sync your product catalog into chat. Send abandoned cart reminders, collect orders, and share automated shipping tracking.",
      stat: "+38% Recovered Carts",
      icon: <FiShoppingBag className="w-5 h-5 text-emerald-600" />,
      image: "https://images.unsplash.com/photo-1472851294608-062f824d29cc?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "analytics-roi",
      title: "Real-Time Analytics",
      tagline: "Cross-Channel Analytics & ROI",
      description: "Track message delivery rates, read rates, response times, agent resolution metrics, and sales revenue generated per campaign.",
      stat: "Real-Time Metrics",
      icon: <FiBarChart2 className="w-5 h-5 text-emerald-600" />,
      image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80"
    }
  ];

  const scrollLeft = () => {
    if (sliderRef.current) {
      const scrollAmount = sliderRef.current.clientWidth;
      sliderRef.current.scrollBy({ left: -scrollAmount, behavior: "smooth" });
    }
  };

  const scrollRight = () => {
    if (sliderRef.current) {
      const scrollAmount = sliderRef.current.clientWidth;
      sliderRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  const faqs = [
    {
      question: "Can I manage both WhatsApp and Instagram from one Fixvil dashboard?",
      answer:
        "Yes! Fixvil provides a unified omnichannel inbox. Your team members can view, assign, and respond to incoming WhatsApp messages and Instagram direct messages from one single interface without switching apps."
    },
    {
      question: "How does Instagram Comment-to-DM automation work?",
      answer:
        "You can specify trigger keywords (e.g. 'PRICE', 'LINK', 'DISCOUNT') on specific Posts, Reels, or all posts. When a follower comments with that word, Fixvil instantly sends them an automated DM with the relevant link, discount code, or catalog, while optionally replying publicly to their comment."
    },
    {
      question: "Can multiple team members use our single WhatsApp number and Instagram account?",
      answer:
        "Yes. Fixvil allows you to invite your entire team with custom role permissions. Multiple agents can log in concurrently from different laptops or phones, assign chats to specific agents, and leave internal private notes."
    },
    {
      question: "Is there any risk of our WhatsApp number or Instagram account getting banned?",
      answer:
        "No. Fixvil is built directly on official Meta Cloud APIs (both WhatsApp Business API and Instagram Messaging API). We adhere 100% to Meta's security, opt-out, and rate policies, ensuring your business accounts remain secure and verified."
    },
    {
      question: "Can I connect Fixvil to Shopify, WooCommerce, or my CRM?",
      answer:
        "Yes! We provide plug-and-play integrations and webhooks for Shopify, WooCommerce, Zoho, HubSpot, and Google Sheets to automatically trigger messages on order confirmation, delivery status, and abandoned carts."
    }
  ];

  return (
    <div className="bg-white text-gray-900 font-sans min-h-screen selection:bg-emerald-100 selection:text-emerald-900 overflow-x-hidden">
      
      {/* ─────────────────────────────────────────────────────────────
          1. HERO SECTION (Clean Common Project Sans Typography + Responsive Frame)
      ───────────────────────────────────────────────────────────── */}
      <section className="pt-24 sm:pt-28 pb-10 sm:pb-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        
        {/* Editorial Heading & Subtitle */}
        <div className="text-center max-w-5xl mx-auto mb-8 sm:mb-10">
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-[44px] font-extrabold tracking-tight text-gray-900 leading-tight mb-4 sm:mb-5">
            Automate Every Conversation. Scale Your Business on WhatsApp & Instagram.
          </h1>

          <p className="text-gray-600 text-sm sm:text-base md:text-lg max-w-2xl mx-auto leading-relaxed font-normal mb-6 px-2 sm:px-0">
            Centralize your <strong className="font-semibold text-gray-900">WhatsApp</strong> and <strong className="font-semibold text-gray-900">Instagram</strong> automations on one official Meta-connected platform. 
            Deliver instant AI replies, launch bulk broadcasts, and manage customer chats with your entire team.
          </p>

          {/* Primary CTA Button */}
          <div className="flex items-center justify-center">
            <Link
              href="/signup"
              className="inline-flex items-center justify-center gap-2 bg-[#046c4e] hover:bg-[#03543d] text-white font-semibold text-sm sm:text-base px-7 py-3 rounded-xl shadow-sm hover:shadow-md transition-all group"
            >
              Get Started
              <FiArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>

        {/* Hero Visual Container with Responsive Floating Glass Cards */}
        <div className="relative max-w-5xl mx-auto mt-4 sm:mt-6">
          
          {/* Main Visual Frame (Team Collaboration in Modern Tech Office) */}
          <div className="relative rounded-2xl sm:rounded-3xl lg:rounded-[2.5rem] overflow-hidden border border-gray-200/80 shadow-2xl bg-gray-900 min-h-[480px] sm:min-h-[420px] md:min-h-0 md:aspect-[16/10] lg:aspect-[16/9] w-full group flex flex-col justify-between sm:block">
            
            {/* Background High-Def Collaboration Image */}
            <img
              src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1600&q=80"
              alt="Fixvil Team Collaboration"
              className="absolute inset-0 w-full h-full object-cover opacity-85 sm:opacity-90 transition-transform duration-700 group-hover:scale-105"
            />

            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/30 sm:to-transparent pointer-events-none"></div>

            {/* In-Frame Channel Indicator (Desktop/Tablet) */}
            <div className="absolute bottom-6 left-6 hidden lg:flex items-center gap-3 bg-black/60 backdrop-blur-md px-4 py-2 rounded-xl text-white text-xs font-medium border border-white/10 z-10">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <FaWhatsapp className="w-3.5 h-3.5" /> WhatsApp API
              </span>
              <span className="text-gray-500">•</span>
              <span className="flex items-center gap-1.5 text-pink-400">
                <FaInstagram className="w-3.5 h-3.5" /> Instagram API
              </span>
            </div>

            {/* ── TOP-LEFT / MOBILE TOP FLOATING CARD ── */}
            <div className="relative sm:absolute sm:top-6 md:top-8 sm:left-6 md:left-8 m-3 sm:m-0 bg-white/95 backdrop-blur-md rounded-xl sm:rounded-2xl p-3.5 sm:p-5 shadow-xl border border-white/80 w-auto sm:w-72 md:w-80 transition-all z-20">
              <div className="flex items-center justify-between mb-1.5 sm:mb-2">
                <span className="text-[10px] sm:text-xs font-semibold text-gray-500 tracking-wide uppercase">Active Flow</span>
                <span className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                  🎯 Live
                </span>
              </div>

              <h4 className="text-xs sm:text-sm md:text-base font-bold text-gray-900 mb-0.5 leading-snug">
                WhatsApp & IG Automation
              </h4>
              <p className="text-[10px] sm:text-[11px] text-gray-500 mb-2 sm:mb-3">Broadcasts & Comment Triggers</p>

              <div className="flex items-center justify-between pt-2 border-t border-gray-100 mb-2 sm:mb-3">
                <div className="flex items-center -space-x-1.5 sm:-space-x-2">
                  <img
                    className="w-6 h-6 sm:w-7 sm:h-7 rounded-full border-2 border-white object-cover"
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80"
                    alt="Agent 1"
                  />
                  <img
                    className="w-6 h-6 sm:w-7 sm:h-7 rounded-full border-2 border-white object-cover"
                    src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80"
                    alt="Agent 2"
                  />
                  <img
                    className="w-6 h-6 sm:w-7 sm:h-7 rounded-full border-2 border-white object-cover"
                    src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80"
                    alt="Agent 3"
                  />
                  <div className="w-7 h-7 rounded-full bg-emerald-50 border-2 border-white flex items-center justify-center text-[9px] sm:text-[10px] font-bold text-emerald-700">
                    +4
                  </div>
                </div>
                <span className="text-[10px] sm:text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                  98% Delivery
                </span>
              </div>

              <button className="w-full bg-[#046c4e] hover:bg-[#03543d] text-white text-[11px] sm:text-xs font-semibold py-1.5 sm:py-2 rounded-lg shadow-sm transition-colors flex items-center justify-center gap-1.5">
                <FiZap className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                Launch Campaign
              </button>
            </div>

            {/* ── BOTTOM-RIGHT / MOBILE BOTTOM FLOATING CARD ── */}
            <div className="relative sm:absolute sm:bottom-6 md:bottom-8 sm:right-6 md:right-8 m-3 sm:m-0 bg-white/95 backdrop-blur-md rounded-xl sm:rounded-2xl p-3.5 sm:p-5 shadow-xl border border-white/80 w-auto sm:w-72 md:w-80 transition-all z-20">
              <div className="flex items-center justify-between mb-2 sm:mb-3">
                <h4 className="text-xs sm:text-sm font-bold text-gray-900">Automation Progress</h4>
                <span className="text-[10px] sm:text-[11px] text-gray-500 font-medium">Real-time</span>
              </div>

              <div className="space-y-2 sm:space-y-3">
                {/* Metric 1: WhatsApp */}
                <div>
                  <div className="flex justify-between text-[11px] sm:text-xs font-medium text-gray-700 mb-1">
                    <span className="flex items-center gap-1">
                      <FaWhatsapp className="text-emerald-600" /> WhatsApp Open Rate
                    </span>
                    <span className="font-bold text-emerald-700">98% (2,450/2,500)</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-1.5 sm:h-2 overflow-hidden">
                    <div className="bg-emerald-600 h-1.5 sm:h-2 rounded-full transition-all duration-1000" style={{ width: "98%" }}></div>
                  </div>
                </div>

                {/* Metric 2: Instagram */}
                <div>
                  <div className="flex justify-between text-[11px] sm:text-xs font-medium text-gray-700 mb-1">
                    <span className="flex items-center gap-1">
                      <FaInstagram className="text-pink-600" /> IG Comment-to-DM
                    </span>
                    <span className="font-bold text-pink-700">95% (1,330/1,400)</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-1.5 sm:h-2 overflow-hidden">
                    <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-1.5 sm:h-2 rounded-full transition-all duration-1000" style={{ width: "95%" }}></div>
                  </div>
                </div>

                {/* Metric 3: AI Bot Resolution */}
                <div>
                  <div className="flex justify-between text-[11px] sm:text-xs font-medium text-gray-700 mb-1">
                    <span className="flex items-center gap-1">
                      <FiCpu className="text-indigo-600" /> AI Bot Auto-Resolution
                    </span>
                    <span className="font-bold text-indigo-700">92% (460/500)</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-1.5 sm:h-2 overflow-hidden">
                    <div className="bg-indigo-600 h-1.5 sm:h-2 rounded-full transition-all duration-1000" style={{ width: "92%" }}></div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Key Trust Stats Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 max-w-5xl mx-auto mt-12 sm:mt-16 pt-8 sm:pt-10 border-t border-gray-100">
          <div className="text-center p-2">
            <div className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-900 mb-1 tracking-tight">98.2%</div>
            <div className="text-[11px] sm:text-xs md:text-sm text-gray-500 font-medium">WhatsApp Read Rate</div>
          </div>
          <div className="text-center p-2">
            <div className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-900 mb-1 tracking-tight">3.8x</div>
            <div className="text-[11px] sm:text-xs md:text-sm text-gray-500 font-medium">IG Comment Conversion</div>
          </div>
          <div className="text-center p-2">
            <div className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-900 mb-1 tracking-tight">&lt; 15s</div>
            <div className="text-[11px] sm:text-xs md:text-sm text-gray-500 font-medium">Avg First Response Time</div>
          </div>
          <div className="text-center p-2">
            <div className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-900 mb-1 tracking-tight">10M+</div>
            <div className="text-[11px] sm:text-xs md:text-sm text-gray-500 font-medium">Messages Delivered</div>
          </div>
        </div>

      </section>

      {/* ─────────────────────────────────────────────────────────────
          2. HORIZONTAL INTERACTIVE FEATURE SHOWCASE CAROUSEL
             (Inspired by user's reference image style)
      ───────────────────────────────────────────────────────────── */}
      <section className="py-16 sm:py-20 relative bg-gradient-to-b from-gray-50/80 via-emerald-50/30 to-gray-50/80 border-t border-gray-200/70 overflow-hidden">
        {/* Ambient Frosted Background Orbs for Glassmorphism Depth */}
        <div className="absolute top-1/3 -left-20 w-80 h-80 bg-emerald-200/35 rounded-full blur-3xl pointer-events-none -z-0"></div>
        <div className="absolute bottom-1/3 -right-20 w-80 h-80 bg-teal-200/35 rounded-full blur-3xl pointer-events-none -z-0"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          {/* Section Header with Left Title & Right View Controls */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 sm:mb-10 gap-4">
            <div className="max-w-2xl">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-950 tracking-tight leading-[1.15]">
                Everything you need, from one platform, to scale conversations
              </h2>
            </div>

            {/* View Toggle & Slider Controls */}
            <div className="flex items-center gap-3 self-end sm:self-auto shrink-0">
              {/* Slider / Grid Toggle for Desktop */}
              <div className="hidden sm:inline-flex items-center p-1 bg-white/80 backdrop-blur-md rounded-full border border-gray-200/80 shadow-xs">
                <button
                  onClick={() => setViewMode("slider")}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-200 flex items-center gap-1.5 cursor-pointer ${
                    viewMode === "slider"
                      ? "bg-[#046c4e] text-white shadow-xs"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  <FiSliders className="w-3.5 h-3.5" />
                  Slider
                </button>
                <button
                  onClick={() => setViewMode("grid")}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-200 flex items-center gap-1.5 cursor-pointer ${
                    viewMode === "grid"
                      ? "bg-[#046c4e] text-white shadow-xs"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  <FiGrid className="w-3.5 h-3.5" />
                  Grid View
                </button>
              </div>

              {/* Slider Navigation Buttons (Active in slider mode) */}
              {viewMode === "slider" && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={scrollLeft}
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 backdrop-blur-md border border-white shadow-sm flex items-center justify-center text-gray-700 hover:bg-white hover:text-emerald-700 hover:border-emerald-300 transition-all cursor-pointer"
                    aria-label="Scroll left"
                  >
                    <FiArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={scrollRight}
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 backdrop-blur-md border border-white shadow-sm flex items-center justify-center text-gray-700 hover:bg-white hover:text-emerald-700 hover:border-emerald-300 transition-all cursor-pointer"
                    aria-label="Scroll right"
                  >
                    <FiArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Cards Display: Responsive Edge-to-Edge Slider OR Full Grid View */}
          <div
            ref={sliderRef}
            className={
              viewMode === "grid"
                ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-8 pt-3"
                : "flex items-stretch gap-4 sm:gap-6 overflow-x-auto pb-8 pt-3 snap-x snap-mandatory scroll-smooth no-scrollbar"
            }
            style={viewMode === "slider" ? { scrollbarWidth: "none", msOverflowStyle: "none" } : undefined}
          >
            {showcaseFeatures.map((feature) => {
              return (
                <div
                  key={feature.id}
                  className={`group h-[420px] sm:h-[440px] rounded-[30px] sm:rounded-[34px] bg-gradient-to-b from-white/95 via-white/85 to-emerald-50/70 hover:from-white/95 hover:via-emerald-50/50 hover:to-emerald-100/60 backdrop-blur-2xl border-2 border-white/95 hover:border-emerald-200/90 shadow-[0_14px_34px_-6px_rgba(4,108,78,0.10),0_4px_12px_rgba(0,0,0,0.03)] hover:shadow-[0_22px_45px_-8px_rgba(4,108,78,0.18),0_8px_20px_rgba(0,0,0,0.04)] transition-all duration-400 cursor-pointer snap-start overflow-hidden flex flex-col justify-between p-4 sm:p-5 hover:-translate-y-2 relative ring-1 ring-emerald-500/10 hover:ring-emerald-400/25 ${
                    viewMode === "grid"
                      ? "w-full"
                      : "w-[85vw] sm:w-[320px] md:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-2*1.5rem)/3)] xl:w-[calc((100%-3*1.5rem)/4)] shrink-0"
                  }`}
                >
                  {/* Top Image Preview Window with Floating Badges */}
                  <div>
                    <div className="relative aspect-[16/10] w-full rounded-[22px] overflow-hidden mb-3.5 border border-white/80 group-hover:border-emerald-200/60 bg-white/40 shadow-[inset_0_1px_2px_rgba(255,255,255,0.6)] transition-colors duration-300">
                      <img
                        src={feature.image}
                        alt={feature.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-106"
                      />
                      
                      {/* Subtle Frost & Vignette Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/25 via-transparent to-transparent pointer-events-none"></div>

                      {/* Top-Left Frosted Glass Icon Badge */}
                      <div className="absolute top-2.5 left-2.5 w-8 h-8 rounded-full bg-white/90 backdrop-blur-xl border border-white/95 flex items-center justify-center text-[#046c4e] shadow-sm group-hover:scale-110 group-hover:bg-emerald-50 transition-all duration-300">
                        {feature.icon}
                      </div>

                      {/* Top-Right Frosted Glass Stat Badge */}
                      <span className="absolute top-2.5 right-2.5 text-[10px] font-bold text-emerald-950 bg-white/90 backdrop-blur-xl px-2.5 py-1 rounded-full border border-white/95 shadow-sm group-hover:bg-emerald-50 group-hover:border-emerald-200/80 transition-all duration-300">
                        {feature.stat}
                      </span>
                    </div>

                    {/* Tagline Badge */}
                    <div className="mb-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-white/85 backdrop-blur-md border border-white/90 px-2.5 py-0.5 rounded-full inline-block shadow-2xs group-hover:bg-emerald-100/70 group-hover:text-emerald-950 group-hover:border-emerald-200/80 transition-all duration-300">
                        {feature.tagline}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="text-base sm:text-[17px] font-extrabold text-slate-900 group-hover:text-[#046c4e] mb-1.5 tracking-tight transition-colors duration-300 line-clamp-1">
                      {feature.title}
                    </h3>

                    {/* Description */}
                    <p className="text-xs text-slate-600 group-hover:text-slate-700 leading-relaxed font-normal line-clamp-3 transition-colors duration-300">
                      {feature.description}
                    </p>
                  </div>

                  {/* Bottom Glassmorphic Action Bar (Directly like user reference image) */}
                  <div className="pt-3 mt-auto flex items-center gap-2">
                    <button className="flex-1 py-2.5 px-4 rounded-full bg-white/90 hover:bg-[#046c4e] text-slate-900 hover:text-white font-bold text-xs border border-white shadow-[0_4px_14px_rgba(4,108,78,0.06)] hover:shadow-[0_6px_20px_rgba(4,108,78,0.16)] backdrop-blur-md transition-all duration-300 flex items-center justify-center gap-1.5 group/btn cursor-pointer">
                      <span>Explore</span>
                      <FiArrowRight className="w-3.5 h-3.5 text-[#046c4e] group-hover:text-white group-hover/btn:translate-x-1 transition-all" />
                    </button>
                    <button 
                      className="w-10 h-10 rounded-full bg-white/90 hover:bg-[#046c4e] text-[#046c4e] hover:text-white border border-white shadow-[0_4px_14px_rgba(4,108,78,0.06)] backdrop-blur-md flex items-center justify-center transition-all duration-300 cursor-pointer shrink-0"
                      aria-label="View details"
                    >
                      <FiArrowUpRight className="w-4 h-4 transition-transform group-hover:rotate-45" />
                    </button>
                  </div>

                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          3. FAQ ACCORDION SECTION
      ───────────────────────────────────────────────────────────── */}
      <section className="py-16 sm:py-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center mb-10 sm:mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-2 block">
            Got Questions?
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = openFaq === index;
            return (
              <div
                key={index}
                className="border border-gray-200 rounded-xl sm:rounded-2xl overflow-hidden transition-all bg-white shadow-sm"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                  className="w-full text-left px-4 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between text-sm sm:text-base font-bold text-gray-900 hover:bg-gray-50/80 transition-colors"
                >
                  <span>{faq.question}</span>
                  <FiChevronDown
                    className={`w-4 h-4 sm:w-5 sm:h-5 text-gray-400 transition-transform duration-200 shrink-0 ml-3 ${
                      isOpen ? "rotate-180 text-emerald-600" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 sm:px-6 pb-4 sm:pb-5 pt-1 text-xs sm:text-sm text-gray-600 leading-relaxed border-t border-gray-100 bg-gray-50/40">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </section>

      {/* ─────────────────────────────────────────────────────────────
          4. BOTTOM CTA BUTTONS (Clean & Professional Minimalist)
      ───────────────────────────────────────────────────────────── */}
      <section className="pt-2 pb-4 sm:pb-6 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4">
          <Link
            href="/signup"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#046c4e] hover:bg-[#03543d] text-white font-semibold text-sm sm:text-base px-8 py-3.5 rounded-xl shadow-sm hover:shadow-md transition-all group"
          >
            Start Free Trial
            <FiArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>

          <Link
            href="/contact"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-gray-800 font-semibold text-sm sm:text-base px-8 py-3.5 rounded-xl border border-gray-200/90 shadow-sm hover:shadow-md transition-all"
          >
            Schedule Demo
          </Link>
        </div>
      </section>

    </div>
  );
}
