"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Sparkles,
  X,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  Compass,
  MousePointer2,
} from "lucide-react";

export interface TourStep {
  id: string;
  targetSelector?: string;
  title: string;
  description: string;
  badge?: string;
  onEnter?: () => void;
}

interface DashboardTourProps {
  tourKey: "dashboard" | "automation";
  steps: TourStep[];
  autoStart?: boolean;
}

export default function DashboardTour({
  tourKey,
  steps,
  autoStart = true,
}: DashboardTourProps) {
  const storageKey = `fixvil_tour_v2_completed_${tourKey}`;
  const [isOpen, setIsOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [highlightRect, setHighlightRect] = useState<DOMRect | null>(null);

  useEffect(() => {
    if (!autoStart) return;
    const timer = setTimeout(() => setIsOpen(true), 700);
    return () => clearTimeout(timer);
  }, [autoStart]);

  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => {
      if (currentIndex < steps.length - 1) {
        setCurrentIndex((prev) => prev + 1);
      } else {
        handleClose(true);
      }
    }, 3800);
    return () => clearTimeout(timer);
  }, [isOpen, currentIndex, steps.length]);

  const updateHighlight = useCallback(() => {
    if (!isOpen) {
      setHighlightRect(null);
      return;
    }
    const step = steps[currentIndex];
    if (!step?.targetSelector) {
      setHighlightRect(null);
      return;
    }
    const el = document.querySelector(step.targetSelector);
    if (el) {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        const updatedRect = el.getBoundingClientRect();
        setHighlightRect(updatedRect);
      } else {
        setHighlightRect(null);
      }
    } else {
      setHighlightRect(null);
    }
  }, [isOpen, currentIndex, steps]);

  useEffect(() => {
    if (isOpen && steps[currentIndex]?.onEnter) {
      steps[currentIndex].onEnter?.();
    }
    const t = setTimeout(updateHighlight, 80);
    window.addEventListener("resize", updateHighlight);
    window.addEventListener("scroll", updateHighlight, true);
    return () => {
      clearTimeout(t);
      window.removeEventListener("resize", updateHighlight);
      window.removeEventListener("scroll", updateHighlight, true);
    };
  }, [isOpen, currentIndex, steps, updateHighlight]);

  const handleClose = (markDone = true) => {
    setIsOpen(false);
    setHighlightRect(null);
    if (markDone) {
      try {
        localStorage.setItem(storageKey, "true");
      } catch {
        // ignore
      }
    }
  };

  const handleNext = () => {
    if (currentIndex < steps.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      handleClose(true);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleStartTour = () => {
    setCurrentIndex(0);
    setIsOpen(true);
  };

  const step = steps[currentIndex];
  const progress = ((currentIndex + 1) / steps.length) * 100;

  return (
    <>
      {/* Active Tour Overlay */}
      {isOpen && step && (
        <>
          {/* Spotlight Ring if target element is visible */}
          {highlightRect && (
            <div
              className="fixed pointer-events-none z-50 rounded-2xl ring-4 ring-[#009b5a] shadow-[0_0_0_9999px_rgba(2,6,23,0.35)] transition-all duration-500 ease-out"
              style={{
                top: Math.max(4, highlightRect.top - 6),
                left: Math.max(4, highlightRect.left - 6),
                width: highlightRect.width + 12,
                height: highlightRect.height + 12,
              }}
            />
          )}

          {/* Virtual Mouse Cursor + Brief Dialogue Box */}
          {(() => {
            const targetTop = highlightRect
              ? Math.max(8, Math.min(window.innerHeight - 36, highlightRect.top + highlightRect.height * 0.5))
              : window.innerHeight * 0.45;
            const targetLeft = highlightRect
              ? Math.max(8, Math.min(window.innerWidth - 36, highlightRect.left + highlightRect.width * 0.5))
              : window.innerWidth * 0.35;
            const showBelow = targetTop < 160;

            return (
              <div
                className="fixed z-[60] transition-all duration-700 ease-in-out pointer-events-none"
                style={{ top: targetTop, left: targetLeft }}
              >
                {/* Brief Dialogue Box Above or Below the Mouse Pointer */}
                <div
                  className={`pointer-events-auto absolute left-1/2 -translate-x-1/2 w-64 sm:w-72 bg-slate-900 text-white rounded-xl shadow-2xl border border-slate-700 p-3 animate-in fade-in zoom-in-95 ${
                    showBelow ? "top-full mt-3" : "bottom-full mb-3"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#009b5a]">
                        {step.badge || `Step ${currentIndex + 1} of ${steps.length}`}
                      </span>
                      <h4 className="text-xs font-extrabold text-white leading-snug">
                        {step.title}
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleClose(true)}
                      className="p-0.5 text-slate-400 hover:text-white rounded transition-colors shrink-0"
                      aria-label="Close tour"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed mt-1">
                    {step.description}
                  </p>
                  {/* Arrow pointing to the mouse */}
                  {showBelow ? (
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-b-[6px] border-b-slate-900" />
                  ) : (
                    <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-slate-900" />
                  )}
                </div>

                {/* Virtual Mouse Pointer (tip at top-left 0,0) */}
                <div className="relative">
                  <span className="absolute -inset-2 rounded-full bg-[#009b5a]/35 animate-ping" />
                  <MousePointer2 className="w-7 h-7 text-slate-900 fill-white drop-shadow-lg" />
                </div>
              </div>
            );
          })()}
        </>
      )}
    </>
  );
}
