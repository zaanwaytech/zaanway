"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FiInstagram,
  FiMessageSquare,
  FiZap,
  FiGift,
  FiUserCheck,
  FiHelpCircle,
  FiUsers,
  FiArrowRight,
  FiCheckCircle,
  FiPlay,
  FiTrendingUp,
  FiSend,
  FiMessageCircle,
  FiCheck,
  FiStar,
} from "react-icons/fi";
import { FaInstagram, FaCheck, FaHeart, FaComment, FaPaperPlane } from "react-icons/fa";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function InstagramSolution() {
  const [filterType, setFilterType] = useState<"all" | "story">("all");
  const { data: session } = useSession();
  const router = useRouter();

  const useCases = [
    {
      title: "Product Launches",
      category: "E-Commerce & Fashion",
      desc: "Auto-send purchase links and exclusive discount codes when followers comment 'DROP' or 'WANT' on your new collection posts.",
      stat: "3.8x Sales Boost",
      imageUrl: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80",
    },
    {
      title: "Lead Generation",
      category: "Agencies & Consultants",
      desc: "Collect qualified email addresses, phone numbers, and business details seamlessly inside Instagram DMs with interactive buttons.",
      stat: "+240% Qualified Leads",
      imageUrl: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80",
    },
    {
      title: "Promotions & Giveaways",
      category: "Creators & Brands",
      desc: "Automate giveaway entries, verify follower participation, and send instant winner coupon codes directly to DMs without manual tracking.",
      stat: "95% Time Saved",
      imageUrl: "https://images.unsplash.com/photo-1511556532299-8f662fc26c06?auto=format&fit=crop&w=800&q=80",
    },
    {
      title: "Events & Venues",
      category: "Entertainment & Hospitality",
      desc: "Deliver instant ticket booking links, VIP passes, and event schedules whenever users ask questions in post comments.",
      stat: "+180% Ticket Conversions",
      imageUrl: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&q=80",
    },
    {
      title: "Courses & Digital Products",
      category: "EdTech & Coaches",
      desc: "Send free ebook guides, webinar access links, and enrollment details directly through automated DM responses.",
      stat: "98% DM Open Rate",
      imageUrl: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=800&q=80",
    },
  ];

  return (
    <div className="bg-white pt-24 pb-16 overflow-hidden">
      {/* FEATURES GRID SECTION */}
      <section className="bg-gray-50/60 py-20 border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100/70 text-[#046c4e] text-xs font-bold uppercase tracking-wider mb-3">
              Instagram DM & Comment Features
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
              Automate the conversations that matter.
            </h2>
            <p className="text-gray-600 text-base sm:text-lg mt-4 leading-relaxed">
              Turn high-intent comments, Story mentions, and DMs into active sales conversations on autopilot.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-white p-8 rounded-2xl border border-gray-200/80 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
              <div className="w-12 h-12 rounded-xl bg-emerald-100/70 text-[#046c4e] flex items-center justify-center mb-6 group-hover:bg-[#046c4e] group-hover:text-white transition-colors">
                <FiMessageSquare className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">DM Auto-Replies</h3>
              <p className="text-gray-600 text-sm leading-relaxed mb-4">
                Instantly respond to direct messages 24/7 with customized multi-step flows, links, and product catalogs.
              </p>
              <Link href="/contact" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#046c4e] hover:text-[#03543d]">
                Explore DM automation <FiArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Feature 2 */}
            <div className="bg-white p-8 rounded-2xl border border-gray-200/80 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
              <div className="w-12 h-12 rounded-xl bg-emerald-100/70 text-[#046c4e] flex items-center justify-center mb-6 group-hover:bg-[#046c4e] group-hover:text-white transition-colors">
                <FiMessageCircle className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Comment-to-DM Triggers</h3>
              <p className="text-gray-600 text-sm leading-relaxed mb-4">
                Automatically send private DMs and public comment replies whenever users comment specific keywords like 'PRICE' or 'LINK'.
              </p>
              <Link href="/contact" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#046c4e] hover:text-[#03543d]">
                Learn comment triggers <FiArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Feature 3 */}
            <div className="bg-white p-8 rounded-2xl border border-gray-200/80 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
              <div className="w-12 h-12 rounded-xl bg-emerald-100/70 text-[#046c4e] flex items-center justify-center mb-6 group-hover:bg-[#046c4e] group-hover:text-white transition-colors">
                <FiGift className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Story Mention Rewards</h3>
              <p className="text-gray-600 text-sm leading-relaxed mb-4">
                Reward users who tag your brand in Instagram Stories with instant thank-you DMs and special discount coupons.
              </p>
              <Link href="/contact" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#046c4e] hover:text-[#03543d]">
                Story automation <FiArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Feature 4 */}
            <div className="bg-white p-8 rounded-2xl border border-gray-200/80 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
              <div className="w-12 h-12 rounded-xl bg-emerald-100/70 text-[#046c4e] flex items-center justify-center mb-6 group-hover:bg-[#046c4e] group-hover:text-white transition-colors">
                <FiUserCheck className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Lead Capture Forms</h3>
              <p className="text-gray-600 text-sm leading-relaxed mb-4">
                Collect emails, phone numbers, and customer preferences directly inside Instagram DMs with interactive buttons.
              </p>
              <Link href="/contact" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#046c4e] hover:text-[#03543d]">
                Lead capture details <FiArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Feature 5 */}
            <div className="bg-white p-8 rounded-2xl border border-gray-200/80 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
              <div className="w-12 h-12 rounded-xl bg-emerald-100/70 text-[#046c4e] flex items-center justify-center mb-6 group-hover:bg-[#046c4e] group-hover:text-white transition-colors">
                <FiHelpCircle className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Instant FAQ Answers</h3>
              <p className="text-gray-600 text-sm leading-relaxed mb-4">
                Resolve questions about shipping times, product availability, and sizing automatically before leads lose interest.
              </p>
              <Link href="/contact" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#046c4e] hover:text-[#03543d]">
                FAQ bots <FiArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Feature 6 */}
            <div className="bg-white p-8 rounded-2xl border border-gray-200/80 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
              <div className="w-12 h-12 rounded-xl bg-emerald-100/70 text-[#046c4e] flex items-center justify-center mb-6 group-hover:bg-[#046c4e] group-hover:text-white transition-colors">
                <FiUsers className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Shared Team Inbox</h3>
              <p className="text-gray-600 text-sm leading-relaxed mb-4">
                Manage high-volume Instagram DMs across multiple team members with smart assignment and status tracking.
              </p>
              <Link href="/contact" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#046c4e] hover:text-[#03543d]">
                Team inbox <FiArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS STEPS SECTION */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-center text-center mb-12 gap-8">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100/70 text-[#046c4e] text-xs font-bold uppercase tracking-wider mb-3">
                Automation Flow
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
                From comment to conversation.
              </h2>
              <p className="text-gray-600 text-base mt-2 max-w-2xl mx-auto">
                A seamless 6-step Instagram conversion engine that turns casual scrollers into paying customers.
              </p>
            </div>

            {/* Filter Toggle Buttons */}
            <div className="flex items-center justify-center gap-2 bg-gray-100 p-1 rounded-xl">
              <button
                onClick={() => setFilterType("all")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  filterType === "all" ? "bg-white text-gray-900 shadow-2xs" : "text-gray-600 hover:text-gray-900"
                }`}
              >
                All Comments & DMs
              </button>
              <button
                onClick={() => setFilterType("story")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  filterType === "story" ? "bg-white text-gray-900 shadow-2xs" : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Story Mentions
              </button>
            </div>
          </div>

          {/* 6 Step Cards Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
            {(filterType === "all" ? [
              { step: "01", title: "User Comment", desc: "Follower comments keyword 'PRICE' on your post." },
              { step: "02", title: "Trigger Match", desc: "Fixvil AI identifies keyword match instantly." },
              { step: "03", title: "Public Reply", desc: "Bot posts comment reply: 'Sent you a DM! 📩'" },
              { step: "04", title: "Private DM Sent", desc: "Rich DM delivered with direct catalog link." },
              { step: "05", title: "Interactive CTA", desc: "User clicks link or submits email in chat." },
              { step: "06", title: "Sale Completed", desc: "Transaction completed and lead saved to CRM." },
            ] : [
              { step: "01", title: "User Mentions You", desc: "Follower tags your business account in their story." },
              { step: "02", title: "Trigger Match", desc: "Fixvil instantly detects the @mention in stories." },
              { step: "03", title: "Send DM", desc: "Bot sends a personalized DM to say thank you." },
              { step: "04", title: "Provide Value", desc: "A special discount coupon or link is delivered." },
              { step: "05", title: "User Engages", desc: "Follower clicks the link to claim their reward." },
              { step: "06", title: "Loyalty Boosted", desc: "Purchase made and brand loyalty significantly increases." },
            ]).map((item, idx) => (
              <div key={idx} className="bg-emerald-50/50 p-5 rounded-2xl border border-emerald-100 hover:border-emerald-300 transition-colors flex flex-col justify-between h-full">
                <div>
                  <div className="text-2xl font-black text-[#046c4e]/30 mb-2">{item.step}</div>
                  <h4 className="font-bold text-gray-900 text-sm mb-1.5">{item.title}</h4>
                  <p className="text-gray-600 text-xs leading-relaxed">{item.desc}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-emerald-200/50 flex items-center justify-between text-[11px] text-[#046c4e] font-semibold">
                  <span>Step {item.step}</span>
                  <FiCheckCircle className="w-3.5 h-3.5" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* USE CASES WITH VISUAL CARDS SECTION */}
      <section className="py-20 bg-gray-50 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100/70 text-[#046c4e] text-xs font-bold uppercase tracking-wider mb-3">
              Real Instagram Use Cases
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
              More conversations. Less manual work.
            </h2>
            <p className="text-gray-600 text-base sm:text-lg mt-4 leading-relaxed">
              See how Instagram creators, e-commerce stores, agencies, and venues automate engagement.
            </p>
          </div>

          {/* 5 Cards Layout (3 top, 2 bottom) */}
          <div className="space-y-8">
            {/* Top 3 Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {useCases.slice(0, 3).map((uc, idx) => (
                <div key={idx} className="bg-white rounded-2xl overflow-hidden border border-gray-200/80 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
                  <div>
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={uc.imageUrl}
                        alt={uc.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute top-3 left-3 bg-white/95 backdrop-blur text-[#046c4e] font-extrabold text-[11px] px-3 py-1 rounded-full shadow-2xs">
                        {uc.category}
                      </span>
                    </div>
                    <div className="p-6">
                      <h3 className="text-xl font-bold text-gray-900 mb-2">{uc.title}</h3>
                      <p className="text-gray-600 text-sm leading-relaxed mb-4">{uc.desc}</p>
                    </div>
                  </div>
                  <div className="px-6 pb-6 pt-0 flex items-center justify-between border-t border-gray-100 pt-4">
                    <span className="text-xs font-bold text-gray-500">Proven Metric</span>
                    <span className="text-xs font-extrabold text-[#046c4e] bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-100">
                      {uc.stat}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom 2 Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {useCases.slice(3, 5).map((uc, idx) => (
                <div key={idx} className="bg-white rounded-2xl overflow-hidden border border-gray-200/80 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col md:flex-row justify-between group">
                  <div className="relative md:w-5/12 h-52 md:h-auto overflow-hidden">
                    <img
                      src={uc.imageUrl}
                      alt={uc.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 bg-white/95 backdrop-blur text-[#046c4e] font-extrabold text-[11px] px-3 py-1 rounded-full shadow-2xs">
                      {uc.category}
                    </span>
                  </div>
                  <div className="p-6 md:w-7/12 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 mb-2">{uc.title}</h3>
                      <p className="text-gray-600 text-sm leading-relaxed mb-4">{uc.desc}</p>
                    </div>
                    <div className="flex items-center justify-between border-t border-gray-100 pt-4 mt-2">
                      <span className="text-xs font-bold text-gray-500">Proven Metric</span>
                      <span className="text-xs font-extrabold text-[#046c4e] bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-100">
                        {uc.stat}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CALL TO ACTION BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="relative rounded-3xl bg-gradient-to-br from-emerald-50 via-teal-50 to-emerald-100/80 text-gray-900 p-8 sm:p-14 border border-emerald-200 shadow-xl overflow-hidden">
          {/* Subtle Glow Accents */}
          <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-emerald-300/20 rounded-full blur-3xl"></div>

          <div className="relative z-10 text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white text-[#046c4e] text-xs font-bold uppercase tracking-wider shadow-2xs">
              <FaInstagram className="w-4 h-4 text-pink-600" />
              Fixvil Instagram Automation
            </div>

            <h2 className="text-3xl sm:text-5xl font-black text-gray-900 tracking-tight leading-tight">
              Turn your Instagram engagement into opportunities
            </h2>

            <p className="text-gray-600 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto">
              Empower your brand with instant DM automation, comment triggers, and story rewards. Connect your Instagram Business account in under 2 minutes.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <button
                onClick={() => {
                  if (!session) {
                    router.push('/login');
                  } else {
                    router.push('/dashboard');
                  }
                }}
                className="w-full sm:w-auto bg-[#046c4e] hover:bg-[#03543d] text-white font-bold text-base px-8 py-3.5 rounded-xl shadow-md transition-all text-center"
              >
                Start Free Trial
              </button>
              <Link
                href="/contact"
                className="w-full sm:w-auto border border-gray-300 bg-white hover:bg-gray-100 text-gray-800 font-semibold text-base px-8 py-3.5 rounded-xl transition-all text-center"
              >
                Book a Demo
              </Link>
            </div>

            {/* Checkmark Bullets */}
            <div className="flex flex-wrap items-center justify-center gap-6 text-xs sm:text-sm text-gray-700 font-medium pt-4">
              <span className="flex items-center gap-1.5">
                <FaCheck className="text-[#046c4e] w-3.5 h-3.5" /> Official Meta Instagram API
              </span>
              <span className="flex items-center gap-1.5">
                <FaCheck className="text-[#046c4e] w-3.5 h-3.5" /> No credit card required
              </span>
              <span className="flex items-center gap-1.5">
                <FaCheck className="text-[#046c4e] w-3.5 h-3.5" /> Setup in 2 minutes
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
