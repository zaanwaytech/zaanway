import React from "react";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";
import Link from "next/link";
import { Metadata } from "next";
import { FiCheckCircle, FiFileText, FiBookOpen } from "react-icons/fi";

export const metadata: Metadata = {
  title: "Documentation & Setup Guidelines - Fixvil",
  description: "Step-by-step documentation for connecting WhatsApp Cloud API and configuring automations.",
};

export default function GuidelinesPage() {
  return (
    <div className="min-h-screen bg-white font-sans text-gray-900 selection:bg-emerald-100 selection:text-emerald-900 overflow-x-hidden">
      <Navbar />

      <main className="pt-28 pb-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="border-b border-slate-200 pb-6">
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full uppercase tracking-wider">
              Documentation
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-3">
              Platform Guidelines &amp; Setup Tutorial
            </h1>
            <p className="text-sm text-slate-500 mt-2">
              Everything you need to set up Meta Cloud API, verify your phone number, and activate live automations.
            </p>
          </div>

          <div className="space-y-8 text-sm text-slate-700 leading-relaxed">
            <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <FiCheckCircle className="text-emerald-600" /> 1. Meta Developer Portal Configuration
              </h2>
              <p className="text-xs text-slate-600">
                Log in to <a href="https://developers.facebook.com" target="_blank" rel="noreferrer" className="text-emerald-700 underline font-bold">developers.facebook.com</a>, open your WhatsApp App, and navigate to <strong>WhatsApp &gt; Configuration</strong>.
              </p>
              <div className="bg-white p-3 rounded-xl border border-slate-200 text-xs font-mono space-y-1">
                <div><strong>Callback URL:</strong> https://fixvil.com/api/webhook</div>
                <div><strong>Verify Token:</strong> fixvil123</div>
                <div><strong>Fields Subscribed:</strong> messages</div>
              </div>
            </div>

            <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <FiCheckCircle className="text-emerald-600" /> 2. Activating Double Ticks
              </h2>
              <p className="text-xs text-slate-600">
                When you register a phone number on Meta Cloud API using your 6-digit two-step verification PIN, your number transitions to LIVE mode. Fixvil automatically calls Meta&apos;s <code>/messages</code> read endpoint whenever an incoming message arrives, turning gray ticks into double blue ticks immediately.
              </p>
            </div>

            <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <FiCheckCircle className="text-emerald-600" /> 3. Turf Reminders &amp; Doctor Catalog
              </h2>
              <p className="text-xs text-slate-600">
                From your dashboard at <Link href="/dashboard/automation" className="text-emerald-700 font-bold underline">Dashboard &gt; Automation</Link>, configure your doctor consultation hours and turf pitch prices. Fixvil will automatically manage bookings and send 30-minute automated reminders before match kickoff.
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
