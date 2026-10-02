"use client";

import React from "react";
import Link from "next/link";
import {
  FiZap,
  FiSend,
  FiClock,
  FiUsers,
  FiCpu,
  FiCheckSquare,
  FiArrowRight,
  FiCheckCircle,
  FiPlay,
  FiMessageSquare,
  FiShield,
  FiTrendingUp,
} from "react-icons/fi";
import { FaWhatsapp, FaRobot, FaCheck } from "react-icons/fa";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function WhatsAppSolution() {
  const { data: session } = useSession();
  const router = useRouter();


  return (
    <div className="bg-white pt-24 pb-16 overflow-hidden">
      {/* FEATURES GRID SECTION */}
      <section className="bg-gray-50/60 py-20 border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100/70 text-[#046c4e] text-xs font-bold uppercase tracking-wider mb-3">
              WhatsApp Features
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
              Everything your WhatsApp conversations need.
            </h2>
            <p className="text-gray-600 text-base sm:text-lg mt-4 leading-relaxed">
              Build customer relationships with automated workflows, smart triggers, and real-time team collaboration.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-white p-8 rounded-2xl border border-gray-200/80 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
              <div className="w-12 h-12 rounded-xl bg-emerald-100/70 text-[#046c4e] flex items-center justify-center mb-6 group-hover:bg-[#046c4e] group-hover:text-white transition-colors">
                <FiZap className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Instant Auto-Replies</h3>
              <p className="text-gray-600 text-sm leading-relaxed mb-4">
                Automate instant answers for FAQs, business operating hours, prices, and catalog inquiries 24/7 without delays.
              </p>
              <Link href="/contact" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#046c4e] hover:text-[#03543d]">
                Learn auto-replies <FiArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Feature 2 */}
            <div className="bg-white p-8 rounded-2xl border border-gray-200/80 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
              <div className="w-12 h-12 rounded-xl bg-emerald-100/70 text-[#046c4e] flex items-center justify-center mb-6 group-hover:bg-[#046c4e] group-hover:text-white transition-colors">
                <FiSend className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Broadcast Campaigns</h3>
              <p className="text-gray-600 text-sm leading-relaxed mb-4">
                Send personalized promos, updates, and news to targeted customer segments with high deliverability and zero spam blocks.
              </p>
              <Link href="/contact" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#046c4e] hover:text-[#03543d]">
                Explore broadcasts <FiArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Feature 3 */}
            <div className="bg-white p-8 rounded-2xl border border-gray-200/80 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
              <div className="w-12 h-12 rounded-xl bg-emerald-100/70 text-[#046c4e] flex items-center justify-center mb-6 group-hover:bg-[#046c4e] group-hover:text-white transition-colors">
                <FiClock className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Automated Follow-ups</h3>
              <p className="text-gray-600 text-sm leading-relaxed mb-4">
                Re-engage inactive leads, recover abandoned checkouts, and automatically send payment or appointment reminders.
              </p>
              <Link href="/contact" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#046c4e] hover:text-[#03543d]">
                How it works <FiArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Feature 4 */}
            <div className="bg-white p-8 rounded-2xl border border-gray-200/80 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
              <div className="w-12 h-12 rounded-xl bg-emerald-100/70 text-[#046c4e] flex items-center justify-center mb-6 group-hover:bg-[#046c4e] group-hover:text-white transition-colors">
                <FiUsers className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Multi-Agent Team Inbox</h3>
              <p className="text-gray-600 text-sm leading-relaxed mb-4">
                Assign incoming chats to different agents, track resolution status, and collaborate seamlessly on 1 WhatsApp number.
              </p>
              <Link href="/contact" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#046c4e] hover:text-[#03543d]">
                Team inbox features <FiArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Feature 5 */}
            <div className="bg-white p-8 rounded-2xl border border-gray-200/80 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
              <div className="w-12 h-12 rounded-xl bg-emerald-100/70 text-[#046c4e] flex items-center justify-center mb-6 group-hover:bg-[#046c4e] group-hover:text-white transition-colors">
                <FiCpu className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Smart Conversational AI</h3>
              <p className="text-gray-600 text-sm leading-relaxed mb-4">
                Deploy AI chatbots that understand natural intent, answer product questions accurately, and qualify incoming prospects.
              </p>
              <Link href="/contact" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#046c4e] hover:text-[#03543d]">
                AI bot details <FiArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Feature 6 */}
            <div className="bg-white p-8 rounded-2xl border border-gray-200/80 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
              <div className="w-12 h-12 rounded-xl bg-emerald-100/70 text-[#046c4e] flex items-center justify-center mb-6 group-hover:bg-[#046c4e] group-hover:text-white transition-colors">
                <FiCheckSquare className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Interactive WhatsApp Buttons</h3>
              <p className="text-gray-600 text-sm leading-relaxed mb-4">
                Collect lead information with interactive CTA buttons, quick reply lists, and automated multi-step survey forms.
              </p>
              <Link href="/contact" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#046c4e] hover:text-[#03543d]">
                Interactive messages <FiArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS / STEPS SECTION */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100/70 text-[#046c4e] text-xs font-bold uppercase tracking-wider mb-3">
              Workflow Steps
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
              From message to conversion.
            </h2>
            <p className="text-gray-600 text-base sm:text-lg mt-4 leading-relaxed">
              A 6-step system designed to automate customer engagement from initial contact all the way to completed transactions.
            </p>
          </div>

          {/* 6 Step Horizontal Process */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
            {[
              { step: "01", title: "Incoming Message", desc: "Customer clicks ad or initiates a chat on WhatsApp." },
              { step: "02", title: "Instant Reply", desc: "AI bot responds instantly within 2 seconds." },
              { step: "03", title: "Qualify Lead", desc: "Collect customer intent, budget, and contact info." },
              { step: "04", title: "Send Catalog", desc: "Show interactive product lists or pricing options." },
              { step: "05", title: "Smart Nurture", desc: "Automated reminders if customer goes silent." },
              { step: "06", title: "Close & Sync", desc: "Convert lead and sync customer data directly to CRM." },
            ].map((item, idx) => (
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

      {/* STATS & PROOF BANNER */}
      <section className="py-16 bg-white border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-6">
              <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
                Constructed for high-volume enterprise scale.
              </h3>
              <p className="text-gray-600 text-sm sm:text-base mt-2">
                Built on Meta's official WhatsApp Business Cloud API with enterprise-grade encryption and 99.9% SLA uptime.
              </p>
            </div>
            <div className="md:col-span-6 grid grid-cols-3 gap-4 text-center">
              <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100">
                <div className="text-2xl sm:text-3xl font-black text-[#046c4e]">14M+</div>
                <div className="text-[11px] text-gray-500 font-semibold uppercase tracking-wider mt-1">Messages</div>
              </div>
              <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100">
                <div className="text-2xl sm:text-3xl font-black text-[#046c4e]">98.4%</div>
                <div className="text-[11px] text-gray-500 font-semibold uppercase tracking-wider mt-1">Delivery</div>
              </div>
              <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100">
                <div className="text-2xl sm:text-3xl font-black text-[#046c4e]">850+</div>
                <div className="text-[11px] text-gray-500 font-semibold uppercase tracking-wider mt-1">Clients</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CALL TO ACTION BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="relative rounded-3xl bg-[#044c36] text-white p-8 sm:p-14 overflow-hidden shadow-2xl">
          {/* Subtle Background Glow Decorative Elements */}
          <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-emerald-400/20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-96 h-96 bg-teal-300/10 rounded-full blur-3xl"></div>

          <div className="relative z-10 text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-900/80 border border-emerald-600/60 text-emerald-300 text-xs font-semibold uppercase tracking-wider">
              <FaWhatsapp className="w-4 h-4 text-emerald-400" />
              Fixvil WhatsApp Automation
            </div>

            <h2 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              Let WhatsApp handle the repetitive work.
            </h2>

            <p className="text-emerald-100 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto">
              Automate customer communications, boost sales conversions, and manage chats effortlessly with Fixvil.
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
                className="w-full sm:w-auto bg-white hover:bg-gray-100 text-[#044c36] font-bold text-base px-8 py-3.5 rounded-xl shadow-lg transition-all text-center"
              >
                Start Free Trial
              </button>
              <Link
                href="/contact"
                className="w-full sm:w-auto border border-emerald-400/40 hover:border-emerald-300 hover:bg-emerald-800/40 text-white font-semibold text-base px-8 py-3.5 rounded-xl transition-all text-center"
              >
                Book a Demo
              </Link>
            </div>

            {/* Checkmark Bullets */}
            <div className="flex flex-wrap items-center justify-center gap-6 text-xs sm:text-sm text-emerald-200 pt-4">
              <span className="flex items-center gap-1.5">
                <FaCheck className="text-emerald-400 w-3.5 h-3.5" /> No credit card required
              </span>
              <span className="flex items-center gap-1.5">
                <FaCheck className="text-emerald-400 w-3.5 h-3.5" /> Official Meta Cloud API
              </span>
              <span className="flex items-center gap-1.5">
                <FaCheck className="text-emerald-400 w-3.5 h-3.5" /> Setup in 5 minutes
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
