import React from "react";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";
import { Metadata } from "next";
import { FiMail, FiPhone, FiMapPin, FiMessageSquare } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";

export const metadata: Metadata = {
  title: "Contact & Support - Fixvil",
  description:
    "Get in touch with Fixvil. Contact our support team for WhatsApp Cloud API integration assistance, setup queries, or technical inquiries.",
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-white font-sans text-gray-900 selection:bg-emerald-100 selection:text-emerald-900 overflow-x-hidden">
      <Navbar />

      <main className="pt-28 pb-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Header */}
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
              Contact &amp; Support
            </span>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight leading-tight">
              We&apos;re Here to Help
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-medium">
              Have questions about connecting your WhatsApp Business account or setting up Clinic and Turf automations? Reach out to our team.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto font-bold">
                <FaWhatsapp className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">WhatsApp Support</h3>
              <p className="text-xs text-slate-500">Fastest replies directly on WhatsApp</p>
              <a
                href="https://wa.me/918943139694"
                target="_blank"
                rel="noreferrer"
                className="inline-block text-xs font-bold text-emerald-700 hover:underline"
              >
                +91 89431 39694 &rarr;
              </a>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center mx-auto font-bold">
                <FiMail className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">Email Support</h3>
              <p className="text-xs text-slate-500">For account and billing inquiries</p>
              <a
                href="mailto:support@fixvil.com"
                className="inline-block text-xs font-bold text-blue-700 hover:underline"
              >
                support@fixvil.com &rarr;
              </a>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center mx-auto font-bold">
                <FiMapPin className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">Office</h3>
              <p className="text-xs text-slate-500">Fixvil Technologies</p>
              <span className="inline-block text-xs font-bold text-purple-700">
                https://fixvil.com
              </span>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
