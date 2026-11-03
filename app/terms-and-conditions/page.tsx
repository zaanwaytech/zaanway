import React from "react";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms and Conditions - Fixvil",
  description: "Fixvil terms and conditions for WhatsApp automation platform usage.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-white font-sans text-gray-900 selection:bg-emerald-100 selection:text-emerald-900 overflow-x-hidden">
      <Navbar />

      <main className="pt-28 pb-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="border-b border-slate-200 pb-6">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">Terms of Service</h1>
            <p className="text-xs text-slate-500 mt-2">Last Updated: October 2026</p>
          </div>

          <div className="prose prose-slate max-w-none text-xs sm:text-sm text-slate-700 leading-relaxed space-y-6">
            <section className="space-y-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900">1. Acceptance of Terms</h2>
              <p>
                By accessing or using the Fixvil platform and connecting your WhatsApp Business account, you agree to be bound by these Terms of Service and Meta&apos;s WhatsApp Business Policy.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900">2. Permitted Use</h2>
              <p>
                Fixvil provides automated messaging, interactive booking flows, and reminder notifications for legitimate commercial operations (including medical clinics, turf sports facilities, and professional service providers). Users must comply with WhatsApp Messaging Guidelines regarding opt-in and unsolicited spam.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900">3. Subscription &amp; Starter Plan (₹899/mo)</h2>
              <p>
                Subscription plans are billed monthly. The Starter Plan provides up to 2,000 saved contacts and 2,500 messages per billing cycle. Additional message tiers are available in account settings.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900">4. Limitation of Liability</h2>
              <p>
                Fixvil is not liable for service interruptions caused by upstream Meta Cloud API platform downtime or third-party telecommunication network failures.
              </p>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
