import React from "react";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";
import Link from "next/link";
import { Metadata } from "next";
import { FiCheck, FiCheckCircle, FiMessageSquare, FiSend, FiCpu, FiShield } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";

export const metadata: Metadata = {
  title: "WhatsApp Cloud API Solutions - Fixvil",
  description:
    "Official Meta WhatsApp Cloud API v23.0 integration for Clinics and Turf Sports Arenas. Interactive bot buttons, instant slot exclusion, and automated match reminders.",
};

export default function WhatsAppSolutionsPage() {
  return (
    <div className="min-h-screen bg-white font-sans text-gray-900 selection:bg-emerald-100 selection:text-emerald-900 overflow-x-hidden">
      <Navbar />

      <main className="pt-28 pb-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
              <FaWhatsapp className="w-4 h-4 text-emerald-600" />
              Meta WhatsApp Cloud API v23.0
            </span>
            <h1 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
              Enterprise WhatsApp Automation for Clinics &amp; Turfs
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-medium">
              Transform your business WhatsApp number into a 24/7 intelligent booking assistant. Zero delay, dynamic slot locking, and automated match reminders.
            </p>
            <div className="pt-2 flex justify-center gap-3">
              <Link
                href="/onboarding?plan=starter"
                className="bg-[#046c4e] hover:bg-[#03543d] text-white font-bold text-sm px-6 py-3.5 rounded-xl shadow-md transition-all"
              >
                Connect Your WhatsApp (₹899) &rarr;
              </Link>
            </div>
          </div>

          {/* Core WhatsApp Workflows */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Clinic Card */}
            <div className="bg-[#f8fafc] rounded-3xl p-8 border border-slate-200 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xl">
                🩺
              </div>
              <h3 className="text-2xl font-extrabold text-slate-900">Healthcare Clinic Bot</h3>
              <p className="text-sm text-slate-600 leading-relaxed font-medium">
                Patients message your WhatsApp number. The automated bot presents available doctors, specialties, and consultation hours. Once booked, that slot is automatically hidden so double bookings never occur.
              </p>
              <ul className="space-y-2.5 text-xs text-slate-700 pt-2">
                <li className="flex items-center gap-2">
                  <FiCheck className="w-4 h-4 text-emerald-600" />
                  <span>Interactive Doctor Selection &amp; Consultation Fees</span>
                </li>
                <li className="flex items-center gap-2">
                  <FiCheck className="w-4 h-4 text-emerald-600" />
                  <span>Dynamic Slot Exclusion on Confirmation</span>
                </li>
                <li className="flex items-center gap-2">
                  <FiCheck className="w-4 h-4 text-emerald-600" />
                  <span>Instant Unique Booking Reference ID (#CLN-XXXX)</span>
                </li>
              </ul>
            </div>

            {/* Turf Card */}
            <div className="bg-[#f8fafc] rounded-3xl p-8 border border-slate-200 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xl">
                ⚽
              </div>
              <h3 className="text-2xl font-extrabold text-slate-900">Turf Arena Booking Bot</h3>
              <p className="text-sm text-slate-600 leading-relaxed font-medium">
                Football and cricket players message your line to view open match slots for today. The bot shows real-time available pitches, confirms the slot, and dispatches an automated reminder 30 minutes before kickoff.
              </p>
              <ul className="space-y-2.5 text-xs text-slate-700 pt-2">
                <li className="flex items-center gap-2">
                  <FiCheck className="w-4 h-4 text-emerald-600" />
                  <span>Real-Time Pitch Slots (Main 7v7 &amp; 5v5)</span>
                </li>
                <li className="flex items-center gap-2">
                  <FiCheck className="w-4 h-4 text-emerald-600" />
                  <span>Automated 30-Minute Match Reminders</span>
                </li>
                <li className="flex items-center gap-2">
                  <FiCheck className="w-4 h-4 text-emerald-600" />
                  <span>Rate Card &amp; Venue Directions on Demand</span>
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
