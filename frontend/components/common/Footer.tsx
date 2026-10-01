"use client";

import React from "react";
import Link from "next/link";
import { FaLinkedin, FaInstagram, FaYoutube, FaGithub } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-white text-gray-600 pt-2 sm:pt-4 pb-0 mt-0 font-sans relative overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Floating Footer Card Frame (Layered on top with subtle shadow) */}
        <div className="relative z-10 bg-white rounded-2xl sm:rounded-3xl border border-gray-200/90 shadow-[0_15px_35px_-10px_rgba(0,0,0,0.07)] p-5 sm:p-8 md:p-9 overflow-hidden">
          
          {/* Top Section: Brand Info + Navigation Columns */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-7 md:gap-8 relative z-10">
            
            {/* Left Column: Brand & Socials */}
            <div className="md:col-span-5 max-w-sm">
              <Link href="/" className="inline-flex items-center gap-2 mb-2.5 group">
                <img
                  src="/fixvil_logo.png"
                  alt="Fixvil Logo"
                  className="w-7 h-7 rounded-lg object-contain shadow-xs group-hover:scale-105 transition-transform"
                />
                <span className="font-extrabold text-xl text-gray-950 tracking-tight">
                  Fixvil
                </span>
              </Link>

              <p className="text-gray-500 text-xs leading-relaxed mb-4 font-normal max-w-xs">
                Fixvil empowers businesses to transform customer conversations into scalable revenue across WhatsApp and Instagram.
              </p>

              {/* Social Links Row */}
              <div className="flex items-center gap-2">
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noreferrer"
                  className="w-7 h-7 rounded-lg bg-gray-50 border border-gray-200/70 flex items-center justify-center text-gray-600 hover:text-gray-950 hover:border-gray-300 hover:bg-gray-100 transition-all cursor-pointer"
                  aria-label="X (Twitter)"
                >
                  <FaXTwitter className="w-3 h-3" />
                </a>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  className="w-7 h-7 rounded-lg bg-gray-50 border border-gray-200/70 flex items-center justify-center text-gray-600 hover:text-gray-950 hover:border-gray-300 hover:bg-gray-100 transition-all cursor-pointer"
                  aria-label="Instagram"
                >
                  <FaInstagram className="w-3 h-3" />
                </a>
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noreferrer"
                  className="w-7 h-7 rounded-lg bg-gray-50 border border-gray-200/70 flex items-center justify-center text-gray-600 hover:text-gray-950 hover:border-gray-300 hover:bg-gray-100 transition-all cursor-pointer"
                  aria-label="LinkedIn"
                >
                  <FaLinkedin className="w-3 h-3" />
                </a>
                <a
                  href="https://youtube.com"
                  target="_blank"
                  rel="noreferrer"
                  className="w-7 h-7 rounded-lg bg-gray-50 border border-gray-200/70 flex items-center justify-center text-gray-600 hover:text-gray-950 hover:border-gray-300 hover:bg-gray-100 transition-all cursor-pointer"
                  aria-label="YouTube"
                >
                  <FaYoutube className="w-3 h-3" />
                </a>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noreferrer"
                  className="w-7 h-7 rounded-lg bg-gray-50 border border-gray-200/70 flex items-center justify-center text-gray-600 hover:text-gray-950 hover:border-gray-300 hover:bg-gray-100 transition-all cursor-pointer"
                  aria-label="GitHub"
                >
                  <FaGithub className="w-3 h-3" />
                </a>
              </div>
            </div>

            {/* Right Columns: Nav Links */}
            <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6">
              
              {/* Product */}
              <div>
                <h4 className="text-gray-950 font-bold text-xs uppercase tracking-wider mb-3">
                  Product
                </h4>
                <ul className="space-y-2 text-xs">
                  <li>
                    <Link href="/features" className="text-gray-500 hover:text-gray-950 transition-colors font-medium">
                      Features
                    </Link>
                  </li>
                  <li>
                    <Link href="/pricing" className="text-gray-500 hover:text-gray-950 transition-colors font-medium">
                      Pricing
                    </Link>
                  </li>
                  <li>
                    <Link href="/solutions/whatsapp" className="text-gray-500 hover:text-gray-950 transition-colors font-medium">
                      WhatsApp API
                    </Link>
                  </li>
                  <li>
                    <Link href="/solutions/instagram" className="text-gray-500 hover:text-gray-950 transition-colors font-medium">
                      Instagram DM
                    </Link>
                  </li>
                  <li>
                    <Link href="/features" className="text-gray-500 hover:text-gray-950 transition-colors font-medium">
                      Integrations
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Resources */}
              <div>
                <h4 className="text-gray-950 font-bold text-xs uppercase tracking-wider mb-3">
                  Resources
                </h4>
                <ul className="space-y-2 text-xs">
                  <li>
                    <Link href="/guidelines" className="text-gray-500 hover:text-gray-950 transition-colors font-medium">
                      Documentation
                    </Link>
                  </li>
                  <li>
                    <Link href="/guidelines" className="text-gray-500 hover:text-gray-950 transition-colors font-medium">
                      Tutorials
                    </Link>
                  </li>
                  <li>
                    <Link href="/about" className="text-gray-500 hover:text-gray-950 transition-colors font-medium">
                      Blog
                    </Link>
                  </li>
                  <li>
                    <Link href="/contact" className="text-gray-500 hover:text-gray-950 transition-colors font-medium">
                      Support
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Company */}
              <div>
                <h4 className="text-gray-950 font-bold text-xs uppercase tracking-wider mb-3">
                  Company
                </h4>
                <ul className="space-y-2 text-xs">
                  <li>
                    <Link href="/about" className="text-gray-500 hover:text-gray-950 transition-colors font-medium">
                      About
                    </Link>
                  </li>
                  <li>
                    <Link href="/about" className="text-gray-500 hover:text-gray-950 transition-colors font-medium">
                      Careers
                    </Link>
                  </li>
                  <li>
                    <Link href="/contact" className="text-gray-500 hover:text-gray-950 transition-colors font-medium">
                      Contact
                    </Link>
                  </li>
                  <li>
                    <Link href="/contact" className="text-gray-500 hover:text-gray-950 transition-colors font-medium">
                      Partners
                    </Link>
                  </li>
                </ul>
              </div>

            </div>

          </div>

          {/* Subtle Horizontal Divider */}
          <div className="border-t border-gray-100 my-5 sm:my-6 relative z-10"></div>

          {/* Bottom Copyright & Legal Links */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] sm:text-xs text-gray-500 relative z-10">
            <p className="font-normal">
              &copy; {currentYear} Fixvil. All rights reserved.
            </p>
            <div className="flex items-center gap-4 sm:gap-5 font-medium">
              <Link href="/privacy-policy" className="hover:text-gray-950 transition-colors">
                Privacy Policy
              </Link>
              <Link href="/terms-and-conditions" className="hover:text-gray-950 transition-colors">
                Terms of Service
              </Link>
              <button onClick={() => {}} className="hover:text-gray-950 transition-colors">
                Cookies Settings
              </button>
            </div>
          </div>

        </div>

        {/* ─────────────────────────────────────────────────────────────
            GIANT 3D LAYERED FADED BRAND WATERMARK TYPOGRAPHY
            (Layered BEHIND the white box card border - z-0)
        ───────────────────────────────────────────────────────────── */}
        <div className="relative z-0 pointer-events-none select-none overflow-hidden -mt-6 sm:-mt-10 md:-mt-14 lg:-mt-16 h-[55px] sm:h-[90px] md:h-[130px] lg:h-[155px] flex items-start justify-center w-full px-2">
          <span className="text-[85px] sm:text-[150px] md:text-[210px] lg:text-[260px] font-black tracking-tight leading-none uppercase text-center bg-gradient-to-b from-gray-900/[0.08] via-gray-900/[0.045] to-transparent bg-clip-text text-transparent drop-shadow-[0_2px_4px_rgba(0,0,0,0.03)]">
            Fixvil
          </span>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
