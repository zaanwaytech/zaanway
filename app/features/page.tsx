import React from "react";
import Navbar from "@/components/common/Navbar";
import FeaturesSection from "@/components/landing/FeaturesSection";
import Footer from "@/components/common/Footer";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Features - Fixvil WhatsApp Automation",
  description:
    "Explore Fixvil's WhatsApp automation features for Clinics and Turf Arenas. Instant slot booking, dynamic conflict prevention, and 30-minute match reminders.",
};

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-white font-sans text-gray-900 selection:bg-emerald-100 selection:text-emerald-900 overflow-x-hidden">
      <Navbar />
      <main className="pt-8">
        <FeaturesSection />
      </main>
      <Footer />
    </div>
  );
}
