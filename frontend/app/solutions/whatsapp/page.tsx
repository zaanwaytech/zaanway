import React from "react";
import Navbar from "@/components/common/Navbar";
import SolutionsHero from "@/components/solutions/SolutionsHero";
import WhatsAppSolution from "@/components/solutions/whatsapp";
import Footer from "@/components/common/Footer";

export default function WhatsAppSolutionsPage() {
  return (
    <main className="min-h-screen bg-white">
      <Navbar />
      <SolutionsHero />
      <div className="pt-0">
        <WhatsAppSolution />
      </div>
      <Footer />
    </main>
  );
}
