"use client";

import React from "react";

const GLOBAL_FLAKES = [
  { left: "2%", delay: "0s", dur: "11s", size: "text-xs" },
  { left: "6%", delay: "2.4s", dur: "13s", size: "text-sm" },
  { left: "10%", delay: "1.1s", dur: "10s", size: "text-[10px]" },
  { left: "14%", delay: "4.0s", dur: "14s", size: "text-sm" },
  { left: "18%", delay: "0.6s", dur: "12s", size: "text-xs" },
  { left: "22%", delay: "3.2s", dur: "11.5s", size: "text-sm" },
  { left: "26%", delay: "1.8s", dur: "13.5s", size: "text-[10px]" },
  { left: "30%", delay: "4.8s", dur: "10.5s", size: "text-sm" },
  { left: "34%", delay: "0.9s", dur: "12.5s", size: "text-xs" },
  { left: "38%", delay: "2.9s", dur: "11s", size: "text-sm" },
  { left: "42%", delay: "1.5s", dur: "14.5s", size: "text-[10px]" },
  { left: "46%", delay: "3.7s", dur: "12s", size: "text-sm" },
  { left: "50%", delay: "0.3s", dur: "11.8s", size: "text-xs" },
  { left: "54%", delay: "2.1s", dur: "13.2s", size: "text-sm" },
  { left: "58%", delay: "4.4s", dur: "10.8s", size: "text-[10px]" },
  { left: "62%", delay: "1.3s", dur: "12.8s", size: "text-xs" },
  { left: "66%", delay: "3.5s", dur: "11.2s", size: "text-sm" },
  { left: "70%", delay: "0.7s", dur: "13.8s", size: "text-xs" },
  { left: "74%", delay: "2.6s", dur: "10.2s", size: "text-sm" },
  { left: "78%", delay: "4.1s", dur: "12.2s", size: "text-[10px]" },
  { left: "82%", delay: "1.6s", dur: "14s", size: "text-xs" },
  { left: "86%", delay: "3.0s", dur: "11.5s", size: "text-sm" },
  { left: "90%", delay: "0.4s", dur: "12.6s", size: "text-xs" },
  { left: "94%", delay: "2.2s", dur: "10.9s", size: "text-sm" },
  { left: "97%", delay: "3.9s", dur: "13.4s", size: "text-[10px]" },
];

const BULB_COLORS = [
  "bg-emerald-400 shadow-emerald-400/70",
  "bg-red-400 shadow-red-400/70",
  "bg-amber-300 shadow-amber-300/70",
  "bg-sky-300 shadow-sky-300/70",
];

export default function ChristmasThemeOverlay() {
  return (
    <>
      <style jsx global>{`
        @keyframes fixvil-global-snow {
          0% {
            transform: translateY(-20px) translateX(0px) rotate(0deg);
            opacity: 0;
          }
          12% {
            opacity: 0.55;
          }
          88% {
            opacity: 0.55;
          }
          100% {
            transform: translateY(105vh) translateX(26px) rotate(180deg);
            opacity: 0;
          }
        }
        @keyframes fixvil-bulb-glow {
          0%, 100% {
            opacity: 0.55;
            transform: scale(0.95);
          }
          50% {
            opacity: 1;
            transform: scale(1.1);
          }
        }
        .fixvil-snowflake {
          animation: fixvil-global-snow linear infinite;
        }
        .fixvil-bulb {
          animation: fixvil-bulb-glow 2.6s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .fixvil-snowflake,
          .fixvil-bulb {
            animation: none !important;
          }
        }
      `}</style>

      {/* Global Lightweight Snowfall */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-40 pointer-events-none overflow-hidden"
      >
        {GLOBAL_FLAKES.map((flake, i) => (
          <span
            key={i}
            style={{
              left: flake.left,
              animationDelay: flake.delay,
              animationDuration: flake.dur,
            }}
            className={`fixvil-snowflake absolute -top-5 ${flake.size} text-sky-300/65 select-none`}
          >
            ❄
          </span>
        ))}
      </div>
    </>
  );
}
