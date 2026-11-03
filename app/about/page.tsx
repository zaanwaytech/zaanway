import React from "react";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";
import Link from "next/link";
import { Metadata } from "next";
import { FiCheckCircle, FiUsers, FiCpu, FiMessageSquare } from "react-icons/fi";

export const metadata: Metadata = {
  title: "About Us - Fixvil",
  description:
    "Learn about Fixvil and our mission to empower clinics and sports turfs with real-time WhatsApp Cloud API automations.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white font-sans text-gray-900 selection:bg-emerald-100 selection:text-emerald-900 overflow-x-hidden">
      <Navbar />

      <main className="pt-28 pb-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
              About Fixvil
            </span>
            <h1 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
              Automating Customer Interactions with Zero Delay
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-medium">
              Fixvil was founded with a single mission: to empower local healthcare clinics and sports arena businesses to turn everyday WhatsApp messages into reliable, instant bookings.
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center">
              <div className="text-3xl font-black text-emerald-600 mb-1">&lt; 1 sec</div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Automated Response</p>
            </div>
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center">
              <div className="text-3xl font-black text-slate-900 mb-1">100%</div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Conflict Prevention</p>
            </div>
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center">
              <div className="text-3xl font-black text-emerald-600 mb-1">30 Min</div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Automated Reminder</p>
            </div>
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center">
              <div className="text-3xl font-black text-slate-900 mb-1">₹899</div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Starter Plan / Mo</p>
            </div>
          </div>

          {/* Mission Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
                Built specifically for healthcare clinics and sports facilities
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed font-medium">
                Traditional booking systems require downloading custom apps or visiting complex portals. With Fixvil, your customers simply message your verified WhatsApp line. Our automated engine responds instantly with doctor consultation slots or turf pitch times, confirms the reservation, and excludes booked slots dynamically in real time.
              </p>
              <div className="pt-2">
                <Link
                  href="/onboarding?plan=starter"
                  className="inline-flex items-center gap-2 bg-[#046c4e] hover:bg-[#03543d] text-white font-bold text-sm px-6 py-3 rounded-xl transition-all shadow-sm"
                >
                  Start with Starter Plan (₹899) &rarr;
                </Link>
              </div>
            </div>

            <div className="bg-[#f8fafc] rounded-3xl p-6 sm:p-8 border border-slate-200 space-y-4">
              <h3 className="font-bold text-slate-900 text-lg">Why Clinics &amp; Turfs Choose Fixvil</h3>
              <ul className="space-y-3 text-xs sm:text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <FiCheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Official Meta Cloud API v23.0</strong>: Connected directly with your verified WhatsApp number.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <FiCheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Double Blue Ticks &amp; Speed</strong>: Messages are marked as read instantly, giving customers immediate confidence.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <FiCheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Multi-Tenant Privacy</strong>: Your data, contacts, and WhatsApp credentials belong only to your workspace.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <FiCheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Instant 30-Minute Reminders</strong>: Automated Vercel cron jobs alert players before game kickoff.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
