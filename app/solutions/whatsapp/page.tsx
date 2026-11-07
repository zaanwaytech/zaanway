import React from "react";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";
import SolutionsHero from "../../../components/solutions/SolutionsHero";
import WhatsAppSolution from "../../../components/solutions/whatsapp";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "WhatsApp Cloud API Solutions - Fixvil",
  description:
    "Official Meta WhatsApp Cloud API integration. Instant auto-replies, broadcasts, interactive bot buttons, and automated customer workflows.",
};

export default function WhatsAppSolutionsPage() {
  return (
    <div className="min-h-screen bg-white font-sans text-gray-900 selection:bg-emerald-100 selection:text-emerald-900 overflow-x-hidden">
      <Navbar />
      <main>
        <SolutionsHero />
        <WhatsAppSolution />
      </main>
      <Footer />
    </div>
  );
}
