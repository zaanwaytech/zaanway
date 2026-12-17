"use client";

import React, { useState, useEffect } from "react";
import LogoLink from "./LogoLink";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiChevronDown, FiMenu, FiX, FiUser } from "react-icons/fi";
import { FaWhatsapp, FaInstagram } from "react-icons/fa";
import { useSession, signOut } from "next-auth/react";

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [solutionsOpen, setSolutionsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const { data: session } = useSession();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header className="fixed top-3.5 sm:top-5 left-0 right-0 z-50 flex justify-center px-3 sm:px-6 pointer-events-none">
      <div
        className={`relative pointer-events-auto bg-white/95 backdrop-blur-xl border border-sky-100 rounded-full shadow-[0_12px_36px_rgba(4,108,78,0.12)] transition-all duration-300 px-3 sm:px-5 md:px-6 py-1.5 flex items-center justify-between gap-3 sm:gap-6 md:gap-8 w-full max-w-4xl lg:max-w-5xl mx-auto ${
          scrolled ? "ring-2 ring-emerald-500/20 shadow-[0_16px_40px_rgba(4,108,78,0.16)] scale-[0.99]" : ""
        }`}
      >
        {/* Snow & Icicles Hanging Along Navbar Bottom Edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[17px] inset-x-6 z-10 overflow-hidden"
        >
          <svg
            viewBox="0 0 600 22"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-[18px] drop-shadow-[0_3px_4px_rgba(148,163,184,0.22)]"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="navSnowBlend" x1="0" y1="0" x2="0" y2="22" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="65%" stopColor="#F0F9FF" />
                <stop offset="100%" stopColor="#E0F2FE" />
              </linearGradient>
            </defs>
            <path
              d="M0 4 C25 4, 34 16, 42 16 C50 16, 56 5, 85 5 C114 5, 121 19, 128 19 C135 19, 141 5, 175 5 C209 5, 217 15, 224 15 C231 15, 237 4, 270 4 C304 4, 311 20, 318 20 C325 20, 331 5, 365 5 C399 5, 407 16, 414 16 C421 16, 429 4, 460 4 C494 4, 501 18, 508 18 C515 18, 523 5, 555 5 C578 5, 588 10, 600 4 L600 0 L0 0 Z"
              fill="url(#navSnowBlend)"
            />
          </svg>
        </div>
        <LogoLink className="ml-1" />

        <nav className="hidden lg:flex items-center space-x-1 lg:space-x-2">
          <Link
            href="/"
            className={`text-xs sm:text-sm font-medium px-3.5 py-1.5 rounded-full transition-all ${
              pathname === "/"
                ? "text-[#046c4e] bg-emerald-50 font-bold shadow-2xs"
                : "text-gray-700 hover:text-[#046c4e] hover:bg-emerald-50/70"
            }`}
          >
            Home
          </Link>

          <Link
            href="/features"
            className={`text-xs sm:text-sm font-medium px-3.5 py-1.5 rounded-full transition-all ${
              pathname === "/features"
                ? "text-[#046c4e] bg-emerald-50 font-bold shadow-2xs"
                : "text-gray-700 hover:text-[#046c4e] hover:bg-emerald-50/70"
            }`}
          >
            Features
          </Link>

          <div
            className="relative"
            onMouseEnter={() => setSolutionsOpen(true)}
            onMouseLeave={() => setSolutionsOpen(false)}
          >
            <button
              className={`flex items-center gap-1 text-xs sm:text-sm font-medium px-3.5 py-1.5 rounded-full transition-all ${
                pathname?.startsWith("/solutions") || pathname === "/whatsapp" || pathname === "/instagram"
                  ? "text-[#046c4e] bg-emerald-50 font-bold shadow-2xs"
                  : "text-gray-700 hover:text-[#046c4e] hover:bg-emerald-50/70"
              }`}
            >
              Solutions
              <FiChevronDown
                className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-200 ${
                  solutionsOpen ? "rotate-180 text-[#046c4e]" : ""
                }`}
              />
            </button>

            {solutionsOpen && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 pt-3 w-64 z-50">
                <div className="bg-white border border-emerald-100 rounded-2xl p-2 shadow-2xl space-y-1 backdrop-blur-2xl">
                  <Link
                    href="/solutions/whatsapp"
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs text-gray-700 hover:bg-emerald-50 hover:text-[#046c4e] transition-all group"
                  >
                    <div className="w-7 h-7 flex items-center justify-center group-hover:scale-105 transition-transform">
                      <FaWhatsapp aria-hidden="true" className="size-4 text-[#128C7E]" />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">WhatsApp API</div>
                      <div className="text-[10px] text-gray-500">Broadcasts & Chatbots</div>
                    </div>
                  </Link>

                  <Link
                    href="/solutions/instagram"
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs text-gray-700 hover:bg-pink-50 hover:text-pink-600 transition-all group"
                  >
                    <div className="w-7 h-7 flex items-center justify-center group-hover:scale-105 transition-transform">
                      <FaInstagram aria-hidden="true" className="size-4 text-[#E1306C]" />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">Instagram Automation</div>
                      <div className="text-[10px] text-gray-500">Comment-to-DM & Stories</div>
                    </div>
                  </Link>
                </div>
              </div>
            )}
          </div>

          <Link
            href="/pricing"
            className={`text-xs sm:text-sm font-medium px-3.5 py-1.5 rounded-full transition-all ${
              pathname === "/pricing"
                ? "text-[#046c4e] bg-emerald-50 font-bold shadow-2xs"
                : "text-gray-700 hover:text-[#046c4e] hover:bg-emerald-50/70"
            }`}
          >
            Pricing
          </Link>

          <Link
            href="/about"
            className={`text-xs sm:text-sm font-medium px-3.5 py-1.5 rounded-full transition-all ${
              pathname === "/about"
                ? "text-[#046c4e] bg-emerald-50 font-bold shadow-2xs"
                : "text-gray-700 hover:text-[#046c4e] hover:bg-emerald-50/70"
            }`}
          >
            About
          </Link>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          {session && (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => {
                  if (typeof window !== "undefined") {
                    localStorage.removeItem("fixvil_business_id");
                    localStorage.removeItem("fixvil_category");
                    localStorage.removeItem("fixvil_name");
                    localStorage.removeItem("fixvil_phone");
                    localStorage.removeItem("fixvil_registered");
                  }
                  signOut();
                }}
                className="text-xs text-gray-500 hover:text-red-600 font-medium px-1.5 py-1 transition-colors"
                title="Log out"
              >
                Logout
              </button>
            </div>
          )}

          <Link
            href={session ? "/dashboard" : "/onboarding?plan=starter"}
            className="bg-[#046c4e] hover:bg-[#03543d] text-white font-semibold text-xs sm:text-sm px-4 sm:px-5 py-2 sm:py-2.5 rounded-full transition-all shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-[0.98] shrink-0"
          >
            {session ? "Dashboard" : "Get Started"}
          </Link>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden w-8 h-8 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#046c4e] hover:bg-emerald-100 transition-colors shrink-0"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <FiX className="w-4 h-4" /> : <FiMenu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="pointer-events-auto lg:hidden fixed top-20 left-4 right-4 max-h-[calc(100dvh-6rem)] overflow-y-auto bg-white/98 backdrop-blur-2xl border border-emerald-100 rounded-3xl p-5 shadow-2xl z-50 space-y-2.5">
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-gray-800 hover:text-[#046c4e] font-medium text-sm py-2 px-3.5 rounded-xl hover:bg-emerald-50"
          >
            Home
          </Link>
          <Link
            href="/features"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-gray-800 hover:text-[#046c4e] font-medium text-sm py-2 px-3.5 rounded-xl hover:bg-emerald-50"
          >
            Features
          </Link>
          <details className="group/solutions">
            <summary className="flex cursor-pointer list-none items-center justify-between rounded-xl px-3.5 py-2 text-sm font-medium text-gray-800 hover:bg-emerald-50 group-open/solutions:text-[#046c4e] [&::-webkit-details-marker]:hidden">
              Solutions
              <FiChevronDown aria-hidden="true" className="size-4 transition-transform group-open/solutions:rotate-180" />
            </summary>
            <div className="mt-1 space-y-1 pl-4">
              <Link
                href="/solutions/whatsapp"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-gray-800 hover:text-[#046c4e] font-medium text-sm py-2 px-3.5 rounded-xl hover:bg-emerald-50"
              >
                <FaWhatsapp aria-hidden="true" className="mr-2 inline-block size-4 text-[#128C7E]" />
                WhatsApp
              </Link>
              <Link
                href="/solutions/instagram"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-gray-800 hover:text-[#046c4e] font-medium text-sm py-2 px-3.5 rounded-xl hover:bg-emerald-50"
              >
                <FaInstagram aria-hidden="true" className="mr-2 inline-block size-4 text-[#E1306C]" />
                Instagram
              </Link>
            </div>
          </details>
          <Link
            href="/pricing"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-gray-800 hover:text-[#046c4e] font-medium text-sm py-2 px-3.5 rounded-xl hover:bg-emerald-50"
          >
            Pricing
          </Link>
          <Link
            href="/about"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-gray-800 hover:text-[#046c4e] font-medium text-sm py-2 px-3.5 rounded-xl hover:bg-emerald-50"
          >
            About Us
          </Link>
          <div className="pt-3 border-t border-gray-100 flex flex-col gap-2">
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center text-gray-700 font-semibold py-2 rounded-xl border border-gray-200 text-xs flex items-center justify-center gap-1.5"
            >
              <FiUser className="w-3.5 h-3.5 text-[#046c4e]" /> Log in
            </Link>
            <Link
              href="/onboarding?plan=starter"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center bg-[#046c4e] text-white font-bold py-2.5 rounded-xl shadow-sm text-xs"
            >
              Get Started (₹899)
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
