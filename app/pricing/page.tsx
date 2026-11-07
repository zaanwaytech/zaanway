import React from "react";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";
import PricingComponent from "../../components/pricing";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pricing Plans - Fixvil",
  description:
    "Simple, transparent pricing for WhatsApp and Instagram automation. Plans starting at ₹899/month.",
};

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-white font-sans text-gray-900 selection:bg-emerald-100 selection:text-emerald-900 overflow-x-hidden">
      <Navbar />
      <main>
        <PricingComponent />
      </main>
      <Footer />
    </div>
  );
}
