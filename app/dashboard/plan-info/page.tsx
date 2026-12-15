"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CreditCard,
  CheckCircle2,
  ShieldCheck,
  Zap,
  Users,
  MessageSquare,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";

const PLANS = [
  {
    id: "starter",
    name: "Starter",
    tagline: "Perfect for small businesses & individual sellers getting started.",
    priceMonthly: "499",
    priceYearly: "719",
    contactsLimit: "1 WhatsApp or Instagram",
    repliesLimit: "2,499+ Service + Utility Messages",
    numbersLimit: "Client's Own WhatsApp Number",
    features: [
      "One WhatsApp or Instagram",
      "2499+ Service + Utility Messages",
      "Basic Chatbots",
      "Dedicated Customer Dashboard",
      "Full Analytics & Insights",
      "Client's Own WhatsApp Number",
      "24/7 Customer Support",
    ],
  },
  {
    id: "plus",
    name: "Plus",
    tagline: "For growing brands that need WhatsApp + Instagram, AI support & billing.",
    priceMonthly: "1,899",
    priceYearly: "1,519",
    popular: true,
    contactsLimit: "Both WhatsApp & Instagram",
    repliesLimit: "Unlimited (3,499+ Free Messages)",
    numbersLimit: "Client's Own WhatsApp Number",
    features: [
      "Both WhatsApp & Instagram",
      "Unlimited Messages (3,499+ Free Messages)",
      "Access to Chatbots",
      "Access to Dashboard & Analytics",
      "AI Customer Support",
      "Billing System",
      "Client's Own WhatsApp Number",
      "24/7 Customer Support",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "For scaling companies requiring complete AI automation & stock intelligence.",
    priceMonthly: "4,999",
    priceYearly: "3,999",
    contactsLimit: "Unlimited Channels",
    repliesLimit: "Unlimited (5,499+ Free Messages)",
    numbersLimit: "Calling + 24/7 Support",
    features: [
      "Unlimited Messages (5,499+ Free Messages)",
      "Complete Access to Chatbots",
      "Customer Support Calling (Multiple Languages)",
      "AI Customer Support",
      "Complete AI Automation",
      "Billing, Stock, Low Stock Warning & Dead Stock Alerts",
      "Lead Conversion System",
    ],
  },
];

export default function PlanInfoPage() {
  const [isYearly, setIsYearly] = useState(true);
  const [currentPlanName, setCurrentPlanName] = useState("Starter");
  const [currentPlanPrice, setCurrentPlanPrice] = useState<string | number>(899);
  const [businessName, setBusinessName] = useState("My Business");
  const [businessCategory, setBusinessCategory] = useState("Business");
  const [totalContacts, setTotalContacts] = useState(0);
  const [maxContacts, setMaxContacts] = useState(2000);
  const [messagesUsed, setMessagesUsed] = useState(0);
  const [maxMessages, setMaxMessages] = useState<number | null>(2500);

  useEffect(() => {
    async function loadPlanInfo() {
      const localName = typeof window !== "undefined" ? localStorage.getItem("fixvil_business_name") : null;
      const localCat = typeof window !== "undefined" ? localStorage.getItem("fixvil_business_category") : null;
      if (localName) setBusinessName(localName);
      if (localCat) setBusinessCategory(localCat);

      try {
        const res = await fetch("/api/dashboard/stats");
        if (res.ok) {
          const json = await res.json();
          if (json.data) {
            if (json.data.businessName) setBusinessName(json.data.businessName);
            if (json.data.businessCategory) setBusinessCategory(json.data.businessCategory);
            if (json.data.plan?.name) setCurrentPlanName(json.data.plan.name.replace(/\s*Plan$/i, ""));
            if (json.data.plan?.price) setCurrentPlanPrice(json.data.plan.price);
            if (typeof json.data.plan?.contactsUsed === "number") {
              setTotalContacts(json.data.plan.contactsUsed);
            } else if (typeof json.data.totalCustomers === "number") {
              setTotalContacts(json.data.totalCustomers);
            }
            if (typeof json.data.plan?.maxContacts === "number") {
              setMaxContacts(json.data.plan.maxContacts);
            }
            if (typeof json.data.plan?.messagesUsed === "number") {
              setMessagesUsed(json.data.plan.messagesUsed);
            } else if (typeof json.data.messagesToday === "number") {
              setMessagesUsed(json.data.messagesToday);
            }
            if (typeof json.data.plan?.maxFreeMessages === "number") {
              setMaxMessages(json.data.plan.maxFreeMessages);
            }
          }
        }
      } catch (err) {
        console.error("Failed to fetch plan info:", err);
      }
    }
    loadPlanInfo();
  }, []);

  const activePlan =
    PLANS.find((p) => p.name.toLowerCase() === currentPlanName.toLowerCase()) || PLANS[0];

  const isUnlimitedMessages = activePlan.id === "growth" || activePlan.id === "business" || maxMessages === null;
  const effectiveMaxMessages = maxMessages ?? 2500;
  const messagesLeft = isUnlimitedMessages ? null : Math.max(0, effectiveMaxMessages - messagesUsed);
  const messagesUsedPct = isUnlimitedMessages
    ? 0
    : Math.min(100, Math.round((messagesUsed / effectiveMaxMessages) * 100));

  const effectiveMaxContacts = activePlan.id === "growth" ? 15000 : activePlan.id === "business" ? 100000 : maxContacts;
  const contactsLeft = Math.max(0, effectiveMaxContacts - totalContacts);
  const contactsUsedPct = Math.min(100, Math.round((totalContacts / effectiveMaxContacts) * 100));

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-in fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Plan Info</h1>
          <p className="text-xs text-slate-500 mt-1">
            View your active subscription, usage quotas, and available Fixvil plans.
          </p>
        </div>

        <Link
          href="/contact"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors w-fit"
        >
          <span>Manage Billing / Upgrade</span>
          <ArrowUpRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Active Plan Summary Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#eafaf1] border border-[#a6e7c7] flex items-center justify-center shrink-0">
              <CreditCard className="w-6 h-6 text-[#009b5a]" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-extrabold text-slate-900">
                  {activePlan.name} Plan
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#eafaf1] text-[#009b5a] border border-[#a6e7c7]">
                  Active
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Workspace: <strong className="text-slate-700">{businessName}</strong> · Category:{" "}
                <strong className="text-slate-700 capitalize">{businessCategory}</strong>
              </p>
            </div>
          </div>

          <div className="text-left md:text-right">
            <p className="text-2xl font-extrabold text-slate-900">
              ₹{currentPlanPrice}
              <span className="text-xs font-medium text-slate-500"> / month</span>
            </p>
            <p className="text-[11px] text-emerald-700 font-semibold mt-0.5 flex items-center md:justify-end gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              Official Meta Cloud API Included
            </p>
          </div>
        </div>

        {/* Usage & Allowance Tiles */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-600">
              <span className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#009b5a]" />
                Messages Left
              </span>
              {!isUnlimitedMessages && (
                <span className="text-[11px] font-semibold text-slate-500">
                  {messagesUsed.toLocaleString()} / {effectiveMaxMessages.toLocaleString()} used
                </span>
              )}
            </div>
            <p className="text-lg font-extrabold text-slate-900">
              {isUnlimitedMessages ? "Unlimited" : `${messagesLeft?.toLocaleString()} left`}
            </p>
            {!isUnlimitedMessages && (
              <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#009b5a] rounded-full transition-all duration-500"
                  style={{ width: `${messagesUsedPct}%` }}
                />
              </div>
            )}
            <p className="text-[11px] text-slate-500">
              Package Allowance: {isUnlimitedMessages ? "Unlimited / mo" : `${effectiveMaxMessages.toLocaleString()} messages`}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-600">
              <span className="flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-600" />
                Contacts Left
              </span>
              <span className="text-[11px] font-semibold text-slate-500">
                {totalContacts.toLocaleString()} / {effectiveMaxContacts.toLocaleString()} used
              </span>
            </div>
            <p className="text-lg font-extrabold text-slate-900">
              {contactsLeft.toLocaleString()} left
            </p>
            <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full transition-all duration-500"
                style={{ width: `${contactsUsedPct}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500">
              Package Limit: {effectiveMaxContacts.toLocaleString()} contacts
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
              <Zap className="w-4 h-4 text-amber-500" />
              <span>Connected Channels</span>
            </div>
            <p className="text-lg font-extrabold text-slate-900">{activePlan.numbersLimit}</p>
            <p className="text-[11px] text-slate-500">24/7 Automated Webhook Active</p>
          </div>
        </div>
      </div>

      {/* Available Plans Comparison */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">Available Fixvil Plans</h3>
            <p className="text-xs text-slate-500">Upgrade anytime as your customer conversations grow.</p>
          </div>

          <div className="inline-flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 w-fit">
            <button
              type="button"
              onClick={() => setIsYearly(false)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                !isYearly ? "bg-white text-slate-900 shadow-2xs" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setIsYearly(true)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                isYearly ? "bg-white text-slate-900 shadow-2xs" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <span>Yearly</span>
              <span className="px-1.5 py-0.5 rounded-md bg-emerald-100 text-[#009b5a] text-[10px]">
                Save 20%
              </span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {PLANS.map((plan) => {
            const isCurrent = plan.id === activePlan.id;
            const price = isYearly ? plan.priceYearly : plan.priceMonthly;

            return (
              <div
                key={plan.id}
                className={`rounded-2xl p-6 bg-white border transition-all flex flex-col justify-between space-y-5 ${
                  isCurrent
                    ? "border-[#009b5a] ring-2 ring-[#009b5a]/20 shadow-sm"
                    : plan.popular
                    ? "border-emerald-200 shadow-xs"
                    : "border-slate-200 shadow-xs"
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-base font-extrabold text-slate-900">{plan.name}</h4>
                    {isCurrent ? (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#eafaf1] text-[#009b5a] border border-[#a6e7c7]">
                        Current Plan
                      </span>
                    ) : plan.popular ? (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" /> Popular
                      </span>
                    ) : null}
                  </div>

                  <p className="text-xs text-slate-500 leading-relaxed">{plan.tagline}</p>

                  <div className="pt-1">
                    <span className="text-2xl font-extrabold text-slate-900">₹{price}</span>
                    <span className="text-xs text-slate-500 font-medium"> / month</span>
                  </div>

                  <ul className="space-y-2 pt-2 border-t border-slate-100">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2 text-xs text-slate-700">
                        <CheckCircle2 className="w-4 h-4 text-[#009b5a] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {isCurrent ? (
                  <button
                    type="button"
                    disabled
                    className="w-full py-2.5 rounded-xl bg-slate-100 text-slate-500 text-xs font-bold cursor-default"
                  >
                    Active Plan
                  </button>
                ) : (
                  <Link
                    href="/contact"
                    className="w-full py-2.5 rounded-xl bg-[#009b5a] hover:bg-[#00854d] text-white text-xs font-bold text-center transition-colors block"
                  >
                    Upgrade to {plan.name}
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

