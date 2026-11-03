import React from "react";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";
import Link from "next/link";
import { Metadata } from "next";
import { FiCheck, FiInstagram, FiMessageSquare, FiSend, FiHeart } from "react-icons/fi";
import { FaInstagram } from "react-icons/fa";

export const metadata: Metadata = {
  title: "Instagram Automation - Fixvil",
  description:
    "Convert Instagram comments, Stories, and direct messages into customer bookings and leads with Fixvil's automated social engine.",
};

export default function InstagramSolutionsPage() {
  return (
    <div className="min-h-screen bg-white font-sans text-gray-900 selection:bg-pink-100 selection:text-pink-900 overflow-x-hidden">
      <Navbar />

      <main className="pt-28 pb-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-pink-50 text-pink-700 text-xs font-bold border border-pink-200">
              <FaInstagram className="w-4 h-4 text-pink-600" />
              Instagram Direct &amp; Story Automation
            </span>
            <h1 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
              Turn Instagram Followers into Confirmed Bookings
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-medium">
              Automatically reply to Instagram comments, Story mentions, and direct messages. Guide interested customers directly into your clinic appointments or turf reservations.
            </p>
            <div className="pt-2 flex justify-center gap-3">
              <Link
                href="/onboarding?plan=starter"
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold text-sm px-6 py-3.5 rounded-xl shadow-md transition-all"
              >
                Get Started on Starter Plan (₹899) &rarr;
              </Link>
            </div>
          </div>

          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#f8fafc] rounded-3xl p-6 border border-slate-200 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-pink-100 text-pink-600 flex items-center justify-center font-bold">
                <FiMessageSquare className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Comment-to-DM</h3>
              <p className="text-xs text-slate-600 leading-relaxed font-medium">
                When a user comments on your post, instantly send them an automated DM with appointment details or match slot availability.
              </p>
            </div>

            <div className="bg-[#f8fafc] rounded-3xl p-6 border border-slate-200 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-pink-100 text-pink-600 flex items-center justify-center font-bold">
                <FiHeart className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Story Mentions</h3>
              <p className="text-xs text-slate-600 leading-relaxed font-medium">
                Send instant thank-you messages and promo codes whenever a customer mentions your turf or clinic in their Instagram Story.
              </p>
            </div>

            <div className="bg-[#f8fafc] rounded-3xl p-6 border border-slate-200 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-pink-100 text-pink-600 flex items-center justify-center font-bold">
                <FiSend className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">WhatsApp Transition</h3>
              <p className="text-xs text-slate-600 leading-relaxed font-medium">
                Effortlessly direct Instagram DM inquiries directly to your verified WhatsApp Business channel with one click.
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
