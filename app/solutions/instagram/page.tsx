import React from "react";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";
import InstagramHero from "../../../components/solutions/InstagramHero";
import InstagramSolution from "../../../components/solutions/instagram";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Instagram Automation - Fixvil",
  description:
    "Turn Instagram comments, Stories, and direct messages into customer bookings and leads with Fixvil's automated social engine.",
};

export default function InstagramSolutionsPage() {
  return (
    <div className="min-h-screen bg-white font-sans text-gray-900 selection:bg-pink-100 selection:text-pink-900 overflow-x-hidden">
      <Navbar />
      <main>
        <InstagramHero />
        <InstagramSolution />
      </main>
      <Footer />
    </div>
  );
}
