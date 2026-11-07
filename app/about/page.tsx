import React from "react";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";
import AboutUs from "../../components/AboutUs";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us - Fixvil",
  description:
    "Learn about Fixvil and our mission to help businesses automate everyday conversations across WhatsApp and Instagram.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white font-sans text-gray-900 selection:bg-emerald-100 selection:text-emerald-900 overflow-x-hidden">
      <Navbar />
      <main className="pt-20">
        <AboutUs />
      </main>
      <Footer />
    </div>
  );
}
