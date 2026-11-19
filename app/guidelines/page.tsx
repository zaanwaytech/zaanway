import React from "react";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";
import { Metadata } from "next";
import GuidelinesContent from "@/components/guidelines/GuidelinesContent";

export const metadata: Metadata = {
  title: "Platform Guidelines & User Walkthrough - Fixvil",
  description: "Step-by-step user guide for Fixvil: choosing a plan, completing onboarding, using your dashboard, live WhatsApp inbox, contacts CRM, and automations.",
};

export default function GuidelinesPage() {
  return (
    <div className="min-h-screen bg-white font-sans text-gray-900 selection:bg-emerald-100 selection:text-emerald-900 overflow-x-hidden flex flex-col justify-between">
      <Navbar />

      <main className="pt-24 sm:pt-28 pb-20 flex-1">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <GuidelinesContent />
        </div>
      </main>

      <Footer />
    </div>
  );
}
