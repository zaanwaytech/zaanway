import React from "react";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";
import Features from "../../components/features";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Features - Fixvil Business Automation",
  description:
    "Automate every conversation. Scale your business on WhatsApp and Instagram with instant AI replies, bulk broadcasts, and unified team inbox.",
};

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-white font-sans text-gray-900 selection:bg-emerald-100 selection:text-emerald-900 overflow-x-hidden">
      <Navbar />
      <main>
        <Features />
      </main>
      <Footer />
    </div>
  );
}
