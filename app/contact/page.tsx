import React from "react";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";
import ContactUs from "../../components/contactus";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact & Support - Fixvil",
  description:
    "Get in touch with Fixvil. Consult with our conversational AI specialists or get a tailored demo engineered around your unique business workflows.",
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans text-gray-900 selection:bg-emerald-100 selection:text-emerald-900 overflow-x-hidden">
      <Navbar />
      <main>
        <ContactUs />
      </main>
      <Footer />
    </div>
  );
}
