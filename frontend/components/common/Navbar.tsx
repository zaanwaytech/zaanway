"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiChevronDown, FiMenu, FiX, FiMessageSquare, FiInstagram, FiUser, FiArrowRight } from "react-icons/fi";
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
      
      {/* ─────────────────────────────────────────────────────────────
          WIDER FLOATING GREEN & WHITE CAPSULE NAVBAR CONTAINER
      ───────────────────────────────────────────────────────────── */}
      <div
        className={`pointer-events-auto bg-white/95 backdrop-blur-xl border border-emerald-100/90 rounded-full shadow-[0_12px_36px_rgba(4,108,78,0.12)] transition-all duration-300 px-3 sm:px-5 md:px-6 py-2 sm:py-2.5 flex items-center justify-between gap-3 sm:gap-6 md:gap-8 w-full max-w-4xl lg:max-w-5xl mx-auto ${
          scrolled ? "ring-2 ring-emerald-500/20 shadow-[0_16px_40px_rgba(4,108,78,0.16)] scale-[0.99]" : ""
        }`}
      >
        
        {/* Left Circular Brand Logo */}
        <Link
          href="/"
          className="flex items-center gap-2.5 group shrink-0"
          aria-label="Fixvil Home"
        >
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-emerald-50 border border-emerald-200/80 flex items-center justify-center p-1.5 shadow-xs group-hover:scale-105 transition-transform">
            <img
              src="/fixvil_logo.png"
              alt="Fixvil"
              className="w-full h-full object-contain"
            />
          </div>
          <span className="font-extrabold text-lg sm:text-xl text-gray-900 tracking-tight hidden xs:inline-block">
            Fix<span className="text-[#046c4e]">vil</span>
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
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

          {/* Solutions Dropdown */}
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

            {/* Dropdown Card */}
            {solutionsOpen && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 pt-3 w-64 z-50">
                <div className="bg-white border border-emerald-100 rounded-2xl p-2 shadow-2xl space-y-1 backdrop-blur-2xl">
                  <Link
                    href="/solutions/whatsapp"
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs text-gray-700 hover:bg-emerald-50 hover:text-[#046c4e] transition-all group"
                  >
                    <div className="w-7 h-7 rounded-lg bg-emerald-100 text-[#046c4e] flex items-center justify-center group-hover:scale-105 transition-transform">
                      <FiMessageSquare className="w-3.5 h-3.5" />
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
                    <div className="w-7 h-7 rounded-lg bg-pink-100 text-pink-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                      <FiInstagram className="w-3.5 h-3.5" />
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

        {/* Right CTA + Profile Icon Section */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Profile / Login Icon Button */}
          {session ? (
            <div className="flex items-center gap-1.5">
              <Link
                href="/dashboard"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#046c4e] hover:bg-emerald-100 hover:scale-105 transition-all shadow-xs shrink-0 overflow-hidden"
                title="Dashboard"
              >
                {session.user?.image ? (
                  <img src={session.user.image} alt="User profile" className="w-full h-full object-cover" />
                ) : (
                  <FiUser className="w-4 h-4" />
                )}
              </Link>
              <button
                onClick={() => signOut()}
                className="text-xs text-gray-500 hover:text-red-600 font-medium px-1.5 py-1 transition-colors"
                title="Log out"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 flex items-center justify-center text-[#046c4e] hover:scale-105 transition-all shadow-xs shrink-0"
              title="Login to Fixvil"
              aria-label="Login"
            >
              <FiUser className="w-4 h-4" />
            </Link>
          )}

          {/* Primary CTA Green Button */}
          <Link
            href={session ? "/dashboard" : "/signup"}
            className="bg-[#046c4e] hover:bg-[#03543d] text-white font-semibold text-xs sm:text-sm px-4 sm:px-5 py-2 sm:py-2.5 rounded-full transition-all shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-[0.98] shrink-0"
          >
            {session ? "Dashboard" : "Start Free Trial"}
          </Link>

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden w-8 h-8 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#046c4e] hover:bg-emerald-100 transition-colors shrink-0"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <FiX className="w-4 h-4" /> : <FiMenu className="w-4 h-4" />}
          </button>
        </div>

      </div>

      {/* ─────────────────────────────────────────────────────────────
          MOBILE FLYOUT MENU (Green & White Theme)
      ───────────────────────────────────────────────────────────── */}
      {mobileMenuOpen && (
        <div className="pointer-events-auto md:hidden fixed top-20 left-4 right-4 bg-white/98 backdrop-blur-2xl border border-emerald-100 rounded-3xl p-5 shadow-2xl z-50 space-y-2.5">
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
          <Link
            href="/solutions/whatsapp"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-gray-800 hover:text-[#046c4e] font-medium text-sm py-2 px-3.5 rounded-xl hover:bg-emerald-50"
          >
            WhatsApp API
          </Link>
          <Link
            href="/solutions/instagram"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-gray-800 hover:text-[#046c4e] font-medium text-sm py-2 px-3.5 rounded-xl hover:bg-emerald-50"
          >
            Instagram Automation
          </Link>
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
              href="/signup"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center bg-[#046c4e] text-white font-bold py-2.5 rounded-xl shadow-sm text-xs"
            >
              Start Free Trial
            </Link>
          </div>
        </div>
      )}

    </header>
  );
};

export default Navbar;
