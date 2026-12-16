"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import LogoLink from "@/components/common/LogoLink";
import {
  Save,
  Plus,
  Trash2,
  CreditCard,
  PlayCircle,
  CheckCircle2,
  ArrowLeft,
  Sparkles,
} from "lucide-react";
import type { PricingPlanConfig } from "@/app/api/admin/config/route";

export default function AdminPricingPage() {
  const [plans, setPlans] = useState<PricingPlanConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/config")
      .then((res) => res.json())
      .then((json) => {
        if (json?.data?.pricingPlans) {
          setPlans(json.data.pricingPlans);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/admin/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pricingPlans: plans }),
      });
      const json = await res.json();
      setStatusMsg(
        json?.success
          ? "Pricing plans saved and live!"
          : "Failed to save pricing plans."
      );
    } catch {
      setStatusMsg("Error saving pricing plans.");
    } finally {
      setSaving(false);
    }
  };

  const addPlan = () => {
    setPlans((prev) => [
      ...prev,
      {
        id: `plan_${Date.now()}`,
        name: "New Plan",
        description: "Describe this package...",
        priceMonthly: "999",
        priceYearly: "799",
        features: ["Feature 1", "Feature 2"],
        buttonText: "Start Free Trial",
        popular: false,
      },
    ]);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 font-sans flex items-center justify-center">
        <div className="animate-pulse">
          <LogoLink className="w-40 pointer-events-none" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <LogoLink className="w-28" />
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">
              Admin · Pricing
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/admin/tutorials"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <PlayCircle className="w-3.5 h-3.5 text-emerald-600" />
              Tutorials
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Admin Home
            </Link>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              <CreditCard className="w-6 h-6 text-emerald-600" />
              Pricing Plan Packages
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Edit plan names, monthly/yearly pricing, button labels, and features.
            </p>
          </div>
          <button
            type="button"
            onClick={addPlan}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs self-start"
          >
            <Plus className="w-4 h-4" />
            Add Plan
          </button>
        </div>

        {statusMsg && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {plans.map((plan, pIdx) => (
            <div
              key={plan.id}
              className={`bg-white rounded-2xl border p-5 space-y-4 shadow-2xs ${
                plan.popular ? "border-emerald-500 ring-1 ring-emerald-500/20" : "border-slate-200"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-400">#{pIdx + 1}</span>
                  {plan.popular && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700">
                      <Sparkles className="w-3 h-3" /> Popular
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={plan.popular}
                      onChange={(e) => {
                        const next = [...plans];
                        next[pIdx] = { ...plan, popular: e.target.checked };
                        setPlans(next);
                      }}
                      className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    Popular
                  </label>
                  <button
                    type="button"
                    onClick={() => setPlans(plans.filter((_, i) => i !== pIdx))}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Plan Name
                  </label>
                  <input
                    type="text"
                    value={plan.name}
                    onChange={(e) => {
                      const next = [...plans];
                      next[pIdx] = { ...plan, name: e.target.value };
                      setPlans(next);
                    }}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Button Label
                  </label>
                  <input
                    type="text"
                    value={plan.buttonText}
                    onChange={(e) => {
                      const next = [...plans];
                      next[pIdx] = { ...plan, buttonText: e.target.value };
                      setPlans(next);
                    }}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Monthly Price (₹)
                  </label>
                  <input
                    type="text"
                    value={plan.priceMonthly}
                    onChange={(e) => {
                      const next = [...plans];
                      next[pIdx] = { ...plan, priceMonthly: e.target.value };
                      setPlans(next);
                    }}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Yearly Price (₹)
                  </label>
                  <input
                    type="text"
                    value={plan.priceYearly}
                    onChange={(e) => {
                      const next = [...plans];
                      next[pIdx] = { ...plan, priceYearly: e.target.value };
                      setPlans(next);
                    }}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={plan.description}
                  onChange={(e) => {
                    const next = [...plans];
                    next[pIdx] = { ...plan, description: e.target.value };
                    setPlans(next);
                  }}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Features (one per line)
                </label>
                <textarea
                  rows={4}
                  value={plan.features.join("\n")}
                  onChange={(e) => {
                    const next = [...plans];
                    next[pIdx] = { ...plan, features: e.target.value.split("\n") };
                    setPlans(next);
                  }}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
