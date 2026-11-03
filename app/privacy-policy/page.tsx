import React from "react";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy - Fixvil",
  description: "Fixvil privacy policy regarding customer WhatsApp data and multi-tenant isolation.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-white font-sans text-gray-900 selection:bg-emerald-100 selection:text-emerald-900 overflow-x-hidden">
      <Navbar />

      <main className="pt-28 pb-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="border-b border-slate-200 pb-6">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">Privacy Policy</h1>
            <p className="text-xs text-slate-500 mt-2">Last Updated: October 2026</p>
          </div>

          <div className="prose prose-slate max-w-none text-xs sm:text-sm text-slate-700 leading-relaxed space-y-6">
            <section className="space-y-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900">1. Information We Collect</h2>
              <p>
                Fixvil collects information necessary to provide automated WhatsApp Cloud API messaging and booking services. This includes business profile information, client WhatsApp Phone Number IDs, and customer phone numbers captured during interactive booking sessions.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900">2. How We Use WhatsApp Cloud API Data</h2>
              <p>
                Messages sent and received through your connected WhatsApp Business account are processed solely to execute automated workflows configured in your dashboard (such as doctor appointment confirmations and turf slot reminders). Fixvil does not sell or share customer contact lists with third parties.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900">3. Multi-Tenant Data Isolation</h2>
              <p>
                Each client workspace maintains dedicated database records. Contacts, conversations, doctor schedules, and turf slot allocations are strictly isolated by workspace ID, ensuring full confidentiality and privacy.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900">4. Contact Us</h2>
              <p>
                For privacy inquiries or data deletion requests, contact us at <a href="mailto:support@fixvil.com" className="text-emerald-700 font-bold underline">support@fixvil.com</a>.
              </p>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
