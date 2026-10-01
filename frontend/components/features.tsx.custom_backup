"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FiArrowRight,
  FiCheckCircle,
  FiMessageSquare,
  FiSend,
  FiCpu,
  FiUsers,
  FiBarChart2,
  FiShoppingBag,
  FiZap,
  FiShield,
  FiLayers,
  FiRepeat,
  FiCheck,
  FiChevronDown,
  FiHeart,
  FiMessageCircle,
  FiInstagram,
  FiTrendingUp,
  FiSliders,
  FiTag
} from "react-icons/fi";
import { FaWhatsapp, FaInstagram, FaShopify } from "react-icons/fa";

export default function Features() {
  const [platformTab, setPlatformTab] = useState<"all" | "whatsapp" | "instagram">("all");
  const [activeCategory, setActiveCategory] = useState<"all" | "whatsapp" | "instagram" | "inbox" | "automation">("all");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [activeDeepDiveTab, setActiveDeepDiveTab] = useState<number>(0);

  // Platform Tabbed Deep Dive Data
  const deepDiveTabs = [
    {
      id: "whatsapp-broadcasts",
      platform: "whatsapp",
      label: "WhatsApp Broadcasts",
      badge: "WhatsApp Marketing",
      icon: <FaWhatsapp className="w-5 h-5 text-emerald-600" />,
      title: "Targeted WhatsApp Broadcasts with 98% Open Rates",
      description:
        "Send personalized, rich-media WhatsApp campaigns to thousands of opted-in customers in seconds. Attach images, videos, PDF catalogs, and quick-reply action buttons with zero risk of number ban.",
      highlights: [
        "Personalized variables (First name, order item, dynamic voucher codes)",
        "Official Meta template management with lightning-fast approval",
        "Targeted customer segmentation based on purchase history and tags",
        "Automated opt-out compliance to keep your phone number rating green"
      ],
      stat: "98.2%",
      statLabel: "Average Open Rate vs 21% on Email",
      previewData: {
        channel: "WhatsApp Cloud API",
        campaignName: "VIP Festive Flash Sale Broadcast",
        audience: "Loyal Customers (3,200 contacts)",
        metric1: { label: "Delivered", value: "99.7%" },
        metric2: { label: "Read Rate", value: "98.2%" },
        metric3: { label: "Click Rate", value: "46.5%" },
        messagePreview: "Hey Priya! 🌟 Exclusive 25% OFF for you today. Tap below to claim your discount before stock runs out!",
        buttonText: "Claim 25% Off 🎁"
      }
    },
    {
      id: "instagram-comments",
      platform: "instagram",
      label: "Instagram Auto DM",
      badge: "Instagram Growth",
      icon: <FaInstagram className="w-5 h-5 text-pink-600" />,
      title: "Convert Instagram Comments & Story Mentions into Sales in DMs",
      description:
        "When followers comment keywords like 'PRICE', 'LINK', or 'BUY' on your Posts, Reels, or Ads, Fixvil instantly sends a personalized DM with product links, discount codes, and checkout buttons.",
      highlights: [
        "Auto-reply to Post & Reel comments with direct product DM links",
        "Story mention automation: reply instantly when customers tag your brand",
        "Lead capture within Instagram DMs (collect email & phone automatically)",
        "Automated giveaway & contest entry tracking without manual work"
      ],
      stat: "3.8x",
      statLabel: "Increase in Comment-to-Sale Conversion",
      previewData: {
        channel: "Instagram Messaging API",
        campaignName: "Reel Comment-to-DM Automation",
        audience: "Post: Summer Collection 2026",
        metric1: { label: "Comments Traced", value: "1,420" },
        metric2: { label: "DMs Delivered", value: "100%" },
        metric3: { label: "Link Clicks", value: "68.4%" },
        messagePreview: "Thanks for commenting on our Reel! ✨ Here is the direct link to the Summer Floral Dress with free shipping:",
        buttonText: "Shop the Look 👗"
      }
    },
    {
      id: "unified-inbox",
      platform: "all",
      label: "Unified Team Inbox",
      badge: "Omnichannel Support",
      icon: <FiUsers className="w-5 h-5 text-emerald-600" />,
      title: "Manage WhatsApp & Instagram Messages in One Shared Dashboard",
      description:
        "Consolidate your customer conversations across WhatsApp and Instagram into a single collaborative workspace. Assign conversations, collaborate with private notes, and eliminate response delays.",
      highlights: [
        "One unified dashboard for WhatsApp and Instagram direct messages",
        "Collision detection: see in real-time when another agent is typing",
        "Private internal team notes & @mentions inside customer chat threads",
        "Custom agent permission roles, tags, and round-robin auto-assignment"
      ],
      stat: "< 20s",
      statLabel: "Average First Response Time Across Channels",
      previewData: {
        channel: "WhatsApp + Instagram Unified",
        campaignName: "Central Support & Sales Desk",
        audience: "15 Active Team Agents",
        metric1: { label: "Active Chats", value: "482" },
        metric2: { label: "Avg Resolution", value: "3.4 min" },
        metric3: { label: "CSAT Score", value: "4.9 / 5" },
        messagePreview: "Agent Rahul assigned to conversation. Tag: [High Value Customer].",
        buttonText: "Resolve Conversation ✓"
      }
    },
    {
      id: "ai-bots",
      platform: "all",
      label: "AI Flow & Bots",
      badge: "24/7 Automation",
      icon: <FiCpu className="w-5 h-5 text-indigo-600" />,
      title: "No-Code Visual Bot Builder for WhatsApp & Instagram",
      description:
        "Build intelligent, multi-step conversational flows in minutes. Qualify leads, answer FAQs, book appointments, share catalogs, and smoothly transfer complex chats to human agents.",
      highlights: [
        "Visual drag-and-drop conversational node builder",
        "Dynamic question branching, buttons, and carousel menus",
        "Seamless webhook connection to Google Sheets, CRMs, and Zapier",
        "Smart human handover when the user requests an agent"
      ],
      stat: "82%",
      statLabel: "Repetitive Customer Inquiries Auto-Resolved",
      previewData: {
        channel: "AI Flow Engine",
        campaignName: "Lead Qualification & Booking Bot",
        audience: "Inbound Leads & Shoppers",
        metric1: { label: "Bots Active", value: "8 Flows" },
        metric2: { label: "Auto-Resolved", value: "82.4%" },
        metric3: { label: "Escalated", value: "17.6%" },
        messagePreview: "Welcome to Fixvil! Would you like to book a demo or speak with our sales representative?",
        buttonText: "Book 15-min Demo 📅"
      }
    },
    {
      id: "catalogs",
      platform: "whatsapp",
      label: "Catalogs & Commerce",
      badge: "In-Chat Storefront",
      icon: <FiShoppingBag className="w-5 h-5 text-emerald-600" />,
      title: "Interactive E-Commerce Catalogs with 1-Click Order Sync",
      description:
        "Sync your Shopify, WooCommerce, or custom inventory directly into WhatsApp. Allow shoppers to browse products, select sizes, and complete transactions with automated order updates.",
      highlights: [
        "Multi-product catalog collections and single-item cards in chat",
        "Automated abandoned cart recovery reminders with special discounts",
        "Instant order confirmation and live shipping status alerts",
        "Direct checkout integration with native payment gateways"
      ],
      stat: "+34%",
      statLabel: "Increase in E-Commerce Cart Recovery",
      previewData: {
        channel: "Shopify / WhatsApp Commerce",
        campaignName: "Abandoned Cart Recovery Flow",
        audience: "Cart Abandoners (Past 24h)",
        metric1: { label: "Recovered", value: "34.2%" },
        metric2: { label: "Delivered", value: "99.4%" },
        metric3: { label: "Revenue Lift", value: "+$12.4k" },
        messagePreview: "You left items in your cart! Complete your checkout now and get an extra 10% off with code SAVE10.",
        buttonText: "Complete Order Now 🛒"
      }
    }
  ];

  // All Bento Features (WhatsApp + Instagram + Omnichannel)
  const bentoFeatures = [
    {
      category: "whatsapp",
      platform: "WhatsApp",
      platformIcon: <FaWhatsapp className="w-4 h-4 text-emerald-600" />,
      title: "Targeted WhatsApp Broadcasts",
      description: "Send high-converting promotional broadcasts, order updates, and newsletters with interactive CTA buttons directly on WhatsApp.",
      icon: <FiSend className="w-6 h-6 text-emerald-600" />,
      badge: "WhatsApp Marketing",
      stat: "98% Open Rate",
      color: "emerald"
    },
    {
      category: "instagram",
      platform: "Instagram",
      platformIcon: <FaInstagram className="w-4 h-4 text-pink-600" />,
      title: "Instagram Comment-to-DM Triggers",
      description: "Auto-send discount codes, direct product links, and booking pages whenever users comment on your Instagram Posts or Reels.",
      icon: <FiMessageCircle className="w-6 h-6 text-pink-600" />,
      badge: "Instagram Growth",
      stat: "100% Instant DM",
      color: "pink"
    },
    {
      category: "instagram",
      platform: "Instagram",
      platformIcon: <FaInstagram className="w-4 h-4 text-pink-600" />,
      title: "Story Mention & Reaction Bot",
      description: "Automatically reply and thank users who mention your brand in their Instagram Stories, turning engagement into high-value conversations.",
      icon: <FiHeart className="w-6 h-6 text-pink-600" />,
      badge: "Brand Loyalty",
      stat: "Instant Gratification",
      color: "pink"
    },
    {
      category: "inbox",
      platform: "Unified",
      platformIcon: <FiLayers className="w-4 h-4 text-emerald-600" />,
      title: "Shared Multi-Agent Team Inbox",
      description: "Allow your entire team to manage both WhatsApp and Instagram conversations simultaneously with collision alerts and private notes.",
      icon: <FiUsers className="w-6 h-6 text-emerald-600" />,
      badge: "Team Operations",
      stat: "Unlimited Agents",
      color: "emerald"
    },
    {
      category: "automation",
      platform: "WhatsApp & IG",
      platformIcon: <FiZap className="w-4 h-4 text-indigo-600" />,
      title: "Visual No-Code Bot Builder",
      description: "Design branching conversational journeys, lead capture funnels, and customer support menus with intuitive drag-and-drop nodes.",
      icon: <FiCpu className="w-6 h-6 text-indigo-600" />,
      badge: "AI Automation",
      stat: "Zero Coding Required",
      color: "indigo"
    },
    {
      category: "whatsapp",
      platform: "WhatsApp",
      platformIcon: <FaWhatsapp className="w-4 h-4 text-emerald-600" />,
      title: "Official Meta Green Tick Verification",
      description: "Establish supreme brand credibility with an official Green Tick badge beside your business name and full Cloud API compliance.",
      icon: <FiCheckCircle className="w-6 h-6 text-emerald-600" />,
      badge: "Trust & Safety",
      stat: "Meta Verified Partner",
      color: "emerald"
    },
    {
      category: "automation",
      platform: "E-Commerce",
      platformIcon: <FaShopify className="w-4 h-4 text-emerald-700" />,
      title: "In-Chat Catalogs & Cart Recovery",
      description: "Sync your product catalog into chat. Send abandoned cart reminders, collect orders, and share automated shipping tracking.",
      icon: <FiShoppingBag className="w-6 h-6 text-emerald-600" />,
      badge: "Commerce",
      stat: "+34% Recovered Carts",
      color: "emerald"
    },
    {
      category: "automation",
      platform: "Omnichannel",
      platformIcon: <FiBarChart2 className="w-4 h-4 text-emerald-600" />,
      title: "Cross-Channel Analytics & ROI",
      description: "Track message delivery rates, read rates, response times, agent resolution metrics, and sales revenue generated per campaign.",
      icon: <FiBarChart2 className="w-6 h-6 text-emerald-600" />,
      badge: "Deep Insights",
      stat: "Real-time Metrics",
      color: "emerald"
    },
    {
      category: "inbox",
      platform: "Integrations",
      platformIcon: <FiSliders className="w-4 h-4 text-emerald-600" />,
      title: "50+ CRM & Webhook Integrations",
      description: "Connect Fixvil with Shopify, WooCommerce, Zoho, HubSpot, Google Sheets, and Zapier to trigger automated messages anywhere.",
      icon: <FiLayers className="w-6 h-6 text-emerald-600" />,
      badge: "Connectivity",
      stat: "Instant Sync",
      color: "emerald"
    }
  ];

  const filteredFeatures =
    activeCategory === "all"
      ? bentoFeatures
      : bentoFeatures.filter((f) => f.category === activeCategory);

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
    <div className="bg-white text-gray-900 font-sans min-h-screen selection:bg-emerald-100 selection:text-emerald-900">
      
      {/* ─────────────────────────────────────────────────────────────
          1. HERO SECTION (Clean Editorial + Floating Dual Platform Badges)
      ───────────────────────────────────────────────────────────── */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        
        {/* Editorial Heading & Subtitle */}
        <div className="text-center max-w-4xl mx-auto mb-10 sm:mb-12">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif tracking-tight text-gray-950 leading-[1.15] mb-6">
            Organize Your Conversations so You <br className="hidden md:inline" />
            Can Convert More Leads
          </h1>

          <p className="text-gray-600 text-base sm:text-lg md:text-xl max-w-3xl mx-auto leading-relaxed font-normal mb-8">
            Centralize your <strong>WhatsApp</strong> and <strong>Instagram</strong> automations on one official Meta-connected platform. 
            Deliver instant AI replies, launch bulk broadcasts, auto-convert Instagram comments to DMs, 
            and manage all customer chats with your entire team.
          </p>

          {/* Primary CTA Button */}
          <div className="flex items-center justify-center gap-4">
            <Link
              href="/signup"
              className="inline-flex items-center justify-center gap-2.5 bg-[#046c4e] hover:bg-[#03543d] text-white font-medium text-base px-8 py-3.5 rounded-xl shadow-sm hover:shadow-md transition-all group"
            >
              Get Started
              <FiArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>

        {/* Hero Visual Container with Floating Realistic Glass Cards */}
        <div className="relative max-w-5xl mx-auto mt-6">
          
          {/* Main Visual Frame (Team Collaboration in Modern Tech Office) */}
          <div className="relative rounded-3xl sm:rounded-[2.5rem] overflow-hidden border border-gray-200/80 shadow-2xl bg-gray-900 aspect-[16/10] sm:aspect-[16/9] w-full group">
            
            {/* Background High-Def Collaboration Image */}
            <img
              src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1600&q=80"
              alt="Fixvil Team Collaboration"
              className="w-full h-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-105"
            />

            {/* Subtle Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent pointer-events-none"></div>

            {/* In-Frame Channel Indicator */}
            <div className="absolute bottom-6 left-6 hidden sm:flex items-center gap-3 bg-black/60 backdrop-blur-md px-4 py-2 rounded-xl text-white text-xs font-medium border border-white/10">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <FaWhatsapp className="w-3.5 h-3.5" /> WhatsApp API
              </span>
              <span className="text-gray-500">•</span>
              <span className="flex items-center gap-1.5 text-pink-400">
                <FaInstagram className="w-3.5 h-3.5" /> Instagram API
              </span>
            </div>

            {/* ── TOP-LEFT FLOATING CARD (Campaign & Comment Automation Priority) ── */}
            <div className="absolute top-4 sm:top-8 left-4 sm:left-8 bg-white/95 backdrop-blur-md rounded-2xl p-4 sm:p-5 shadow-2xl border border-white/80 w-64 sm:w-72 transition-all hover:scale-[1.02] z-20">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-gray-500 tracking-wide uppercase">Active Flow</span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                  🎯 Live
                </span>
              </div>

              <h4 className="text-sm sm:text-base font-bold text-gray-900 mb-1 leading-snug">
                WhatsApp & IG Automation
              </h4>
              <p className="text-[11px] text-gray-500 mb-3">Broadcasts & Comment Triggers</p>

              <div className="flex items-center justify-between pt-2 border-t border-gray-100 mb-3">
                <div className="flex items-center -space-x-2">
                  <img
                    className="w-7 h-7 rounded-full border-2 border-white object-cover"
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80"
                    alt="Agent 1"
                  />
                  <img
                    className="w-7 h-7 rounded-full border-2 border-white object-cover"
                    src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80"
                    alt="Agent 2"
                  />
                  <img
                    className="w-7 h-7 rounded-full border-2 border-white object-cover"
                    src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80"
                    alt="Agent 3"
                  />
                  <div className="w-7 h-7 rounded-full bg-emerald-50 border-2 border-white flex items-center justify-center text-[10px] font-bold text-emerald-700">
                    +4
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                  98% Delivery
                </span>
              </div>

              <button className="w-full bg-[#046c4e] hover:bg-[#03543d] text-white text-xs font-medium py-2 rounded-lg shadow-sm transition-colors flex items-center justify-center gap-1.5">
                <FiZap className="w-3.5 h-3.5" />
                Launch Campaign
              </button>
            </div>

            {/* ── BOTTOM-RIGHT FLOATING CARD (Dual Channel Progress Metrics) ── */}
            <div className="absolute bottom-4 sm:bottom-8 right-4 sm:right-8 bg-white/95 backdrop-blur-md rounded-2xl p-4 sm:p-5 shadow-2xl border border-white/80 w-64 sm:w-80 transition-all hover:scale-[1.02] z-20">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-xs sm:text-sm font-bold text-gray-900">Automation Progress</h4>
                <span className="text-[11px] text-gray-500 font-medium">Real-time</span>
              </div>

              <div className="space-y-3">
                {/* Metric 1: WhatsApp */}
                <div>
                  <div className="flex justify-between text-xs font-medium text-gray-700 mb-1">
                    <span className="flex items-center gap-1">
                      <FaWhatsapp className="text-emerald-600" /> WhatsApp Open Rate
                    </span>
                    <span className="font-bold text-emerald-700">98% (2,450/2,500)</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                    <div className="bg-emerald-600 h-2 rounded-full transition-all duration-1000" style={{ width: "98%" }}></div>
                  </div>
                </div>

                {/* Metric 2: Instagram */}
                <div>
                  <div className="flex justify-between text-xs font-medium text-gray-700 mb-1">
                    <span className="flex items-center gap-1">
                      <FaInstagram className="text-pink-600" /> IG Comment-to-DM
                    </span>
                    <span className="font-bold text-pink-700">88% (1,240/1,400)</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                    <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all duration-1000" style={{ width: "88%" }}></div>
                  </div>
                </div>

                {/* Metric 3: AI Bot Resolution */}
                <div>
                  <div className="flex justify-between text-xs font-medium text-gray-700 mb-1">
                    <span className="flex items-center gap-1">
                      <FiCpu className="text-indigo-600" /> AI Bot Auto-Resolution
                    </span>
                    <span className="font-bold text-indigo-700">82% (410/500)</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                    <div className="bg-indigo-600 h-2 rounded-full transition-all duration-1000" style={{ width: "82%" }}></div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Key Trust Stats Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-5xl mx-auto mt-16 pt-10 border-t border-gray-100">
          <div className="text-center">
            <div className="text-3xl sm:text-4xl font-extrabold text-gray-950 mb-1">98.2%</div>
            <div className="text-xs sm:text-sm text-gray-500 font-medium">WhatsApp Read Rate</div>
          </div>
          <div className="text-center">
            <div className="text-3xl sm:text-4xl font-extrabold text-pink-600 mb-1">3.8x</div>
            <div className="text-xs sm:text-sm text-gray-500 font-medium">IG Comment Conversion</div>
          </div>
          <div className="text-center">
            <div className="text-3xl sm:text-4xl font-extrabold text-emerald-700 mb-1">&lt; 15s</div>
            <div className="text-xs sm:text-sm text-gray-500 font-medium">Avg First Response Time</div>
          </div>
          <div className="text-center">
            <div className="text-3xl sm:text-4xl font-extrabold text-gray-950 mb-1">10M+</div>
            <div className="text-xs sm:text-sm text-gray-500 font-medium">Messages Delivered</div>
          </div>
        </div>

      </section>

      {/* ─────────────────────────────────────────────────────────────
          2. INTERACTIVE DEEP DIVE TABS (WhatsApp & Instagram Deep Dive)
      ───────────────────────────────────────────────────────────── */}
      <section className="py-20 bg-gray-50/70 border-y border-gray-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-xs font-bold uppercase tracking-widest text-emerald-700 mb-3">
              Comprehensive Platform Capabilities
            </h2>
            <h3 className="text-3xl sm:text-4xl font-serif text-gray-950 tracking-tight">
              Two Powerhouse Channels. One Unified Growth Engine.
            </h3>
          </div>

          {/* Tab Selector Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-12">
            {deepDiveTabs.map((tab, idx) => (
              <button
                key={tab.id}
                onClick={() => setActiveDeepDiveTab(idx)}
                className={`flex items-center gap-2.5 px-5 py-3 rounded-xl text-sm font-medium transition-all ${
                  activeDeepDiveTab === idx
                    ? "bg-[#046c4e] text-white shadow-md shadow-emerald-900/10 scale-[1.02]"
                    : "bg-white text-gray-700 border border-gray-200 hover:border-gray-300 hover:bg-gray-100/50"
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Active Tab Showcase Card */}
          <div className="bg-white rounded-3xl border border-gray-200/80 shadow-xl p-6 sm:p-10 lg:p-12 transition-all">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              
              {/* Left Details */}
              <div className="lg:col-span-6">
                <span className={`inline-block text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-md mb-4 ${
                  deepDiveTabs[activeDeepDiveTab].platform === 'instagram' 
                    ? 'text-pink-700 bg-pink-50' 
                    : 'text-emerald-700 bg-emerald-50'
                }`}>
                  {deepDiveTabs[activeDeepDiveTab].badge}
                </span>

                <h3 className="text-2xl sm:text-3xl font-serif text-gray-950 leading-snug mb-4">
                  {deepDiveTabs[activeDeepDiveTab].title}
                </h3>

                <p className="text-gray-600 text-base leading-relaxed mb-6">
                  {deepDiveTabs[activeDeepDiveTab].description}
                </p>

                {/* Highlights List */}
                <div className="space-y-3 mb-8">
                  {deepDiveTabs[activeDeepDiveTab].highlights.map((item, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                        deepDiveTabs[activeDeepDiveTab].platform === 'instagram'
                          ? 'bg-pink-100 text-pink-700'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}>
                        <FiCheck className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-sm text-gray-700 font-medium">{item}</span>
                    </div>
                  ))}
                </div>

                {/* Bottom Metric Pill */}
                <div className="flex items-center gap-4 pt-6 border-t border-gray-100">
                  <div className={`text-3xl font-extrabold ${
                    deepDiveTabs[activeDeepDiveTab].platform === 'instagram'
                      ? 'text-pink-600'
                      : 'text-[#046c4e]'
                  }`}>
                    {deepDiveTabs[activeDeepDiveTab].stat}
                  </div>
                  <div className="text-xs text-gray-500 font-medium leading-tight">
                    {deepDiveTabs[activeDeepDiveTab].statLabel}
                  </div>
                </div>
              </div>

              {/* Right Visual Dashboard Mockup */}
              <div className="lg:col-span-6 bg-gray-900 rounded-2xl p-5 sm:p-7 text-white shadow-2xl border border-gray-800">
                
                {/* Window Controls */}
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-gray-800">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-red-500/80"></span>
                    <span className="w-3 h-3 rounded-full bg-yellow-500/80"></span>
                    <span className="w-3 h-3 rounded-full bg-green-500/80"></span>
                    <span className="text-xs text-gray-400 font-mono ml-2">fixvil-console/v2.4</span>
                  </div>
                  <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                    deepDiveTabs[activeDeepDiveTab].platform === 'instagram'
                      ? 'text-pink-400 bg-pink-950/60 border border-pink-800'
                      : 'text-emerald-400 bg-emerald-950/60 border border-emerald-800'
                  }`}>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                    {deepDiveTabs[activeDeepDiveTab].previewData.channel}
                  </span>
                </div>

                {/* Live Data Mockup */}
                <div className="space-y-4">
                  <div className="bg-gray-800/80 rounded-xl p-4 border border-gray-700/50">
                    <div className="text-xs text-gray-400 uppercase tracking-wider mb-1">Active Workflow</div>
                    <div className="text-base font-semibold text-white">{deepDiveTabs[activeDeepDiveTab].previewData.campaignName}</div>
                    <div className="text-xs text-emerald-400 mt-1">Target: {deepDiveTabs[activeDeepDiveTab].previewData.audience}</div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-gray-800/50 rounded-lg p-3 border border-gray-700/40 text-center">
                      <div className="text-xs text-gray-400">{deepDiveTabs[activeDeepDiveTab].previewData.metric1.label}</div>
                      <div className="text-lg font-bold text-white mt-0.5">{deepDiveTabs[activeDeepDiveTab].previewData.metric1.value}</div>
                    </div>
                    <div className="bg-gray-800/50 rounded-lg p-3 border border-gray-700/40 text-center">
                      <div className="text-xs text-gray-400">{deepDiveTabs[activeDeepDiveTab].previewData.metric2.label}</div>
                      <div className="text-lg font-bold text-emerald-400 mt-0.5">{deepDiveTabs[activeDeepDiveTab].previewData.metric2.value}</div>
                    </div>
                    <div className="bg-gray-800/50 rounded-lg p-3 border border-gray-700/40 text-center">
                      <div className="text-xs text-gray-400">{deepDiveTabs[activeDeepDiveTab].previewData.metric3.label}</div>
                      <div className="text-lg font-bold text-pink-400 mt-0.5">{deepDiveTabs[activeDeepDiveTab].previewData.metric3.value}</div>
                    </div>
                  </div>

                  {/* Simulated Chat Bubble in Dashboard */}
                  <div className="bg-[#0b141a] rounded-xl p-3.5 border border-emerald-900/40 flex items-start gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-white font-bold text-xs ${
                      deepDiveTabs[activeDeepDiveTab].platform === 'instagram' ? 'bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600' : 'bg-emerald-600'
                    }`}>
                      {deepDiveTabs[activeDeepDiveTab].platform === 'instagram' ? <FaInstagram className="w-4 h-4" /> : "FV"}
                    </div>
                    <div className="flex-1 text-xs">
                      <div className="flex justify-between items-center text-gray-400 mb-1">
                        <span className="font-semibold text-white">
                          {deepDiveTabs[activeDeepDiveTab].platform === 'instagram' ? "Fixvil Instagram Bot" : "Fixvil WhatsApp Bot"}
                        </span>
                        <span>Just now</span>
                      </div>
                      <p className="text-gray-300 leading-relaxed">
                        &quot;{deepDiveTabs[activeDeepDiveTab].previewData.messagePreview}&quot;
                      </p>
                      <div className={`mt-2.5 inline-block text-white font-medium px-3 py-1 rounded text-[11px] ${
                        deepDiveTabs[activeDeepDiveTab].platform === 'instagram' ? 'bg-pink-600' : 'bg-emerald-600'
                      }`}>
                        {deepDiveTabs[activeDeepDiveTab].previewData.buttonText}
                      </div>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          </div>

        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          3. BENTO GRID FEATURES (WhatsApp + Instagram Combined)
      ───────────────────────────────────────────────────────────── */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-2 block">
              Complete Feature Ecosystem
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif text-gray-950 tracking-tight">
              Powerful Tools for WhatsApp & Instagram
            </h2>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2 mt-6 md:mt-0">
            {[
              { id: "all", label: "All Capabilities" },
              { id: "whatsapp", label: "WhatsApp Suite" },
              { id: "instagram", label: "Instagram Suite" },
              { id: "inbox", label: "Unified Inbox" },
              { id: "automation", label: "AI & Automations" }
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id as any)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                  activeCategory === cat.id
                    ? "bg-gray-900 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {cat.id === "whatsapp" && <FaWhatsapp className="text-emerald-500" />}
                {cat.id === "instagram" && <FaInstagram className="text-pink-500" />}
                <span>{cat.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredFeatures.map((feature, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl p-7 border border-gray-200/80 shadow-sm hover:shadow-xl hover:border-emerald-200 transition-all group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className={`w-12 h-12 rounded-xl border flex items-center justify-center group-hover:scale-110 transition-transform ${
                    feature.color === 'pink' ? 'bg-pink-50 border-pink-100' : feature.color === 'indigo' ? 'bg-indigo-50 border-indigo-100' : 'bg-emerald-50 border-emerald-100'
                  }`}>
                    {feature.icon}
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-gray-600 uppercase tracking-wider bg-gray-50 px-2.5 py-1 rounded-md border border-gray-100">
                    {feature.platformIcon}
                    {feature.platform}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-gray-900 mb-2.5 group-hover:text-emerald-700 transition-colors">
                  {feature.title}
                </h3>

                <p className="text-sm text-gray-600 leading-relaxed font-normal">
                  {feature.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between text-xs font-semibold text-gray-500">
                <span className={feature.color === 'pink' ? 'text-pink-600' : 'text-emerald-700'}>{feature.stat}</span>
                <span className="flex items-center gap-1 group-hover:text-emerald-700 transition-colors">
                  Explore <FiArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </div>
          ))}
        </div>

      </section>

      {/* ─────────────────────────────────────────────────────────────
          4. COMPARISON / VALUE PROPOSITION SECTION
      ───────────────────────────────────────────────────────────── */}
      <section className="py-20 bg-[#f4f7f6] border-y border-gray-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-2">
              Why Forward-Thinking Brands Choose Fixvil
            </h2>
            <h3 className="text-3xl font-serif text-gray-950">
              Manual Handling vs. Fixvil Omnichannel Automation
            </h3>
          </div>

          <div className="bg-white rounded-2xl shadow-lg border border-gray-200/80 overflow-hidden">
            <div className="grid grid-cols-12 bg-gray-50 border-b border-gray-200 p-4 text-xs font-bold text-gray-700 uppercase tracking-wider">
              <div className="col-span-5 sm:col-span-4">Channel & Capability</div>
              <div className="col-span-3 sm:col-span-4 text-center text-gray-400">Manual Direct Messages / SMS</div>
              <div className="col-span-4 text-center text-emerald-700 font-extrabold">Fixvil Automated Suite</div>
            </div>

            <div className="divide-y divide-gray-100 text-sm">
              <div className="grid grid-cols-12 p-4 items-center">
                <div className="col-span-5 sm:col-span-4 font-semibold text-gray-800">WhatsApp Open & Read Rate</div>
                <div className="col-span-3 sm:col-span-4 text-center text-gray-500">18% – 22% (SMS/Email)</div>
                <div className="col-span-4 text-center font-bold text-emerald-700">98.2% Direct WhatsApp</div>
              </div>

              <div className="grid grid-cols-12 p-4 items-center bg-gray-50/40">
                <div className="col-span-5 sm:col-span-4 font-semibold text-gray-800">Instagram Comment Response</div>
                <div className="col-span-3 sm:col-span-4 text-center text-gray-500">Hours later (Manual)</div>
                <div className="col-span-4 text-center font-bold text-pink-600">Instant Automated DM (&lt; 2s)</div>
              </div>

              <div className="grid grid-cols-12 p-4 items-center">
                <div className="col-span-5 sm:col-span-4 font-semibold text-gray-800">Multi-Agent Team Login</div>
                <div className="col-span-3 sm:col-span-4 text-center text-gray-500">Only 1 phone / 4 web sessions</div>
                <div className="col-span-4 text-center font-bold text-emerald-700">Unlimited Agents + Roles</div>
              </div>

              <div className="grid grid-cols-12 p-4 items-center bg-gray-50/40">
                <div className="col-span-5 sm:col-span-4 font-semibold text-gray-800">Meta Account Ban Protection</div>
                <div className="col-span-3 sm:col-span-4 text-center text-red-500">High Risk with bots/scrapers</div>
                <div className="col-span-4 text-center font-bold text-emerald-700">100% Safe (Official Cloud API)</div>
              </div>

              <div className="grid grid-cols-12 p-4 items-center">
                <div className="col-span-5 sm:col-span-4 font-semibold text-gray-800">In-Chat Checkout & Catalogs</div>
                <div className="col-span-3 sm:col-span-4 text-center text-gray-400">Manual copy-pasting links</div>
                <div className="col-span-4 text-center font-bold text-emerald-700">Native 1-Click Order Sync</div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          5. FAQ ACCORDION SECTION
      ───────────────────────────────────────────────────────────── */}
      <section className="py-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-2 block">
            Got Questions?
          </span>
          <h2 className="text-3xl font-serif text-gray-950">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = openFaq === index;
            return (
              <div
                key={index}
                className="border border-gray-200 rounded-2xl overflow-hidden transition-all bg-white shadow-sm"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                  className="w-full text-left px-6 py-4 flex items-center justify-between text-base font-bold text-gray-900 hover:bg-gray-50/80 transition-colors"
                >
                  <span>{faq.question}</span>
                  <FiChevronDown
                    className={`w-5 h-5 text-gray-400 transition-transform duration-200 shrink-0 ml-4 ${
                      isOpen ? "rotate-180 text-emerald-600" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 pt-1 text-sm text-gray-600 leading-relaxed border-t border-gray-100 bg-gray-50/40">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </section>

      {/* ─────────────────────────────────────────────────────────────
          6. BOTTOM CALL TO ACTION
      ───────────────────────────────────────────────────────────── */}
      <section className="pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="bg-gradient-to-br from-gray-950 via-[#0a1a14] to-[#046c4e] rounded-3xl p-8 sm:p-14 text-white text-center shadow-2xl relative overflow-hidden">
          
          {/* Subtle glow background */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-500/10 blur-[100px] rounded-full pointer-events-none"></div>

          <div className="relative z-10 max-w-2xl mx-auto">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-emerald-400 bg-emerald-950/60 border border-emerald-800/80 px-3.5 py-1 rounded-full mb-6">
              Start in less than 3 minutes
            </span>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif tracking-tight text-white mb-6 leading-tight">
              Ready to Automate WhatsApp & Instagram with Fixvil?
            </h2>

            <p className="text-gray-300 text-base sm:text-lg mb-8 leading-relaxed font-normal">
              Join hundreds of businesses accelerating sales. Connect your official WhatsApp number and Instagram business account today.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/signup"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-bold text-base px-8 py-3.5 rounded-xl shadow-lg transition-all"
              >
                Start Free Trial
                <FiArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/contact"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white font-semibold text-base px-8 py-3.5 rounded-xl border border-white/10 transition-all"
              >
                Schedule Demo
              </Link>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-6 mt-8 text-xs text-gray-400">
              <span className="flex items-center gap-1.5">
                <FiCheck className="text-emerald-400" /> No credit card required
              </span>
              <span className="flex items-center gap-1.5">
                <FiCheck className="text-emerald-400" /> Official Meta Cloud API
              </span>
              <span className="flex items-center gap-1.5">
                <FiCheck className="text-emerald-400" /> Free 14-day trial
              </span>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
