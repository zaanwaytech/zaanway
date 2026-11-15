"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface WelcomeIntroSplashProps {
  businessName?: string;
  businessCategory?: string;
  onComplete?: () => void;
}

export default function WelcomeIntroSplash({
  businessCategory = "institutions",
  onComplete
}: WelcomeIntroSplashProps) {
  const [isVisible, setIsVisible] = useState(true);

  // Format tailored subtitle based on the business category
  const getTailoredSubtitle = () => {
    const cat = (businessCategory || "").toLowerCase();
    if (cat.includes("institution") || cat.includes("school") || cat.includes("college") || cat.includes("education")) {
      return "Admissions & WhatsApp Automation";
    }
    if (cat.includes("turf") || cat.includes("sports") || cat.includes("ground") || cat.includes("arena")) {
      return "Turf Booking & WhatsApp Automation";
    }
    if (cat.includes("clinic") || cat.includes("health") || cat.includes("doctor") || cat.includes("hospital")) {
      return "Doctor Appointments & WhatsApp Automation";
    }
    if (cat.includes("ecommerce") || cat.includes("retail") || cat.includes("shop") || cat.includes("store")) {
      return "Catalog, Orders & WhatsApp Automation";
    }
    if (cat.includes("restaurant") || cat.includes("food") || cat.includes("cafe")) {
      return "Table Reservations & WhatsApp Automation";
    }
    if (cat.includes("realestate") || cat.includes("property")) {
      return "Property Inquiries & WhatsApp Automation";
    }
    return `${businessCategory ? businessCategory.charAt(0).toUpperCase() + businessCategory.slice(1) : "Smart"} & WhatsApp Automation`;
  };

  useEffect(() => {
    // Auto-dismiss after 2.8 seconds
    const dismissTimer = setTimeout(() => {
      handleDismiss();
    }, 2800);

    // Allow escape key or click to skip immediately
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleDismiss();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      clearTimeout(dismissTimer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    setTimeout(() => {
      if (onComplete) onComplete();
    }, 550);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="welcome-intro-splash"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04, filter: "blur(6px)" }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          onClick={handleDismiss}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center cursor-pointer select-none bg-[#050c08] overflow-hidden"
          style={{ willChange: "opacity, transform" }}
          aria-label="Welcome to Fixvil"
        >
          {/* Subtle Ambient Radial Glow */}
          <div 
            className="absolute inset-0 pointer-events-none opacity-40"
            style={{
              background: "radial-gradient(circle 500px at 50% 50%, rgba(0, 200, 112, 0.16), transparent 70%)"
            }}
          />

          {/* Main Visual Content */}
          <div className="relative z-10 flex flex-col items-center justify-center text-center px-4 max-w-xl mx-auto">
            {/* WELCOME TO */}
            <motion.p
              initial={{ opacity: 0, y: -14, letterSpacing: "0.15em" }}
              animate={{ opacity: 1, y: 0, letterSpacing: "0.28em" }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="text-xs sm:text-sm font-bold uppercase text-slate-300 mb-2 drop-shadow-sm"
            >
              WELCOME TO
            </motion.p>

            {/* Fixvil Brand Logo (All White Text) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.88, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              className="relative my-1"
            >
              <h1 className="text-6xl sm:text-8xl font-black tracking-tight text-white drop-shadow-[0_0_40px_rgba(255,255,255,0.18)]">
                Fixvil
              </h1>
            </motion.div>

            {/* Glowing Emerald Horizontal Accent Line */}
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ delay: 0.35, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="w-48 sm:w-64 h-[3.5px] bg-[#00c870] rounded-full shadow-[0_0_18px_#00c870] my-4"
              style={{ transformOrigin: "center" }}
            />

            {/* Tailored Subtitle (e.g. "Admissions & WhatsApp Automation") */}
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55, duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="text-base sm:text-xl font-medium text-slate-300 tracking-wide mt-1"
            >
              {getTailoredSubtitle()}
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
