import React from "react";
import Navbar from "@/components/common/Navbar";
import InstagramHero from "@/components/solutions/InstagramHero";
import InstagramSolution from "@/components/solutions/instagram";
import Footer from "@/components/common/Footer";

export default function InstagramSolutionsPage() {
  return (
    <main className="min-h-screen bg-white">
      <Navbar />
      <InstagramHero />
      <div className="pt-0">
        <InstagramSolution />
      </div>
      <Footer />
    </main>
  );
}
