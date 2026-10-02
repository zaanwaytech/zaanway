"use client";

import React from "react";
import Navbar from "@/components/common/Navbar";
import SolutionsHero from "@/components/solutions/SolutionsHero";
import WhatsAppSolution from "@/components/solutions/whatsapp";
import InstagramSolution from "@/components/solutions/instagram";
import Footer from "@/components/common/Footer";

export default function SolutionsPage() {
  return (
    <main className="min-h-screen bg-white">
      <Navbar />
      <SolutionsHero />
      <div className="pt-0">
        <WhatsAppSolution />
        <div className="border-t border-gray-100 my-12" />
        <InstagramSolution />
      </div>
      <Footer />
    </main>
  );
}
