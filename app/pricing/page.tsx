import React from "react";
import Navbar from "@/components/common/Navbar";
import PricingSection from "@/components/landing/PricingSection";
import TestimonialsSection from "@/components/landing/TestimonialsSection";
import Footer from "@/components/common/Footer";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pricing Plans - Fixvil",
  description:
    "Simple, transparent pricing. Starter Plan at ₹899/month with 2,000 Contacts, 2,500 Free Messages, and dedicated WhatsApp Business API connection.",
};

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-white font-sans text-gray-900 selection:bg-emerald-100 selection:text-emerald-900 overflow-x-hidden">
      <Navbar />
      <main className="pt-12">
        <PricingSection />
        <TestimonialsSection />
      </main>
      <Footer />
    </div>
  );
}
