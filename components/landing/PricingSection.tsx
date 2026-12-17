
"use client";

import React, { useState, useEffect } from "react";
import { FiCheck } from "react-icons/fi";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

const PricingSection = () => {
  const [isYearly, setIsYearly] = useState(false);
  const { data: session } = useSession();
  const router = useRouter();

  const [plans, setPlans] = useState([
    {
      name: "Starter",
      description: "Perfect for small businesses just getting started.",
      priceMonthly: "499",
      priceYearly: "719",
      features: [
        "One WhatsApp or Instagram",
        "2500+ free messages",
        "Basic Chatbots",
        "Dedicated Customer Dashboard",
        "Full Analytics & Insights",
        "Client's Own WhatsApp Number",
        "24/7 Customer Support",
      ],
      buttonText: "Start Free Trial",
      popular: false,
    },
    {
      name: "Plus",
      description:
        "For businesses needing multi-channel automation, billing & AI power.",
      priceMonthly: "1,899",
      priceYearly: "1,519",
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
      buttonText: "Start Free Trial",
      popular: true,
    },
    {
      name: "Pro",
      description:
        "For businesses looking to scale with complete AI automation & inventory intelligence.",
      priceMonthly: "4,999",
      priceYearly: "3,999",
      features: [
        "Unlimited Messages (5,499+ Free Messages)",
        "Complete Access to Chatbots",
        "Customer Support Calling (Multiple Languages)",
        "AI Customer Support",
        "Complete AI Automation",
        "Billing, Stock, Low Stock Warning & Dead Stock Alerts",
        "Lead Conversion System",
      ],
      buttonText: "Start Free Trial",
      popular: false,
    },
    {
      name: "Enterprise",
      description: "For large businesses with custom needs.",
      priceMonthly: "Custom",
      priceYearly: "Custom",
      features: [
        "Unlimited Contacts",
        "Unlimited WhatsApp Numbers",
        "Custom Automations",
        "Advanced Integrations",
        "Dedicated Account Manager",
        "24/7 Premium Support",
      ],
      buttonText: "Contact Sales",
      popular: false,
    },
  ]);

  useEffect(() => {
    fetch("/api/admin/config")
      .then((res) => res.json())
      .then((json) => {
        if (json?.data?.pricingPlans?.length) {
          setPlans(json.data.pricingPlans);
        }
      })
      .catch(() => { });
  }, []);

  return (
    <section
      id="pricing"
      className="py-24 bg-[#FAFAFA] relative overflow-hidden font-sans"
    >

      {/* BACKGROUND GLOW */}
      <div className="absolute inset-x-0 top-0 h-[500px] bg-gradient-to-b from-emerald-50/70 via-white/50 to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        {/* PRICING HEADER */}
        <div className="text-center max-w-3xl mx-auto mb-20">

          <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6 tracking-tight">
            Plans that scale with you
          </h2>

          <p className="text-lg text-gray-500 mb-10">
            Simple, transparent pricing. No hidden fees. Cancel anytime.
          </p>

          {/* MONTHLY / YEARLY TOGGLE */}
          <div className="inline-flex items-center p-1 bg-gray-100 rounded-full border border-gray-200">

            <button
              onClick={() => setIsYearly(false)}
              className={`px-8 py-2.5 rounded-full text-sm font-semibold transition-all ${!isYearly
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
                }`}
            >
              Monthly
            </button>

            <button
              onClick={() => setIsYearly(true)}
              className={`px-8 py-2.5 rounded-full text-sm font-semibold flex items-center gap-2 transition-all ${isYearly
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
                }`}
            >
              Annually

              <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full text-[10px] uppercase tracking-wider font-bold">
                Save 20%
              </span>
            </button>

          </div>
        </div>

        {/* PRICING CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 items-stretch">

          {plans.map((plan, index) => (

            <div
              key={plan.name || index}
              className={`relative rounded-3xl p-8 pt-12 transition-all duration-300 flex flex-col bg-white h-full overflow-visible ${plan.popular
                  ? "lg:-translate-y-2 shadow-[0_20px_50px_-15px_rgba(16,185,129,0.3)] ring-2 ring-emerald-500 z-10"
                  : "shadow-md border border-gray-200 hover:shadow-xl"
                }`}
            >

              {/* Santa Hat on Top-Left Corner */}
              <div aria-hidden="true" className="absolute -top-8 -left-5 -rotate-12 pointer-events-none z-30 drop-shadow-md">
                <svg width="72" height="64" viewBox="0 0 64 58" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M18 35C18 18 28 7 42 8C37 15 39 24 46 31L18 35Z" fill="#DC2626" />
                  <path d="M22 16C14 19 9 27 8 36L16 36C17 28 20 22 25 18L22 16Z" fill="#B91C1C" />
                  <circle cx="9" cy="39" r="6" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
                  <rect x="15" y="30" width="35" height="10" rx="5" transform="rotate(-8 15 30)" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
                </svg>
              </div>
              {/* Snowy Top Edge with Icicles */}
              <div aria-hidden="true" className="absolute -top-2.5 inset-x-0 pointer-events-none z-10 overflow-hidden rounded-t-3xl">
                <svg viewBox="0 0 320 28" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-7 drop-shadow-[0_3px_4px_rgba(148,163,184,0.22)]" preserveAspectRatio="none">
                  <path d="M0 10 C28 3, 52 14, 84 8 C108 4, 124 20, 132 20 C140 20, 146 9, 166 10 C186 11, 193 24, 200 24 C207 24, 214 10, 242 9 C270 8, 292 16, 320 10 L320 0 L0 0 Z" fill="#F0F9FF" />
                </svg>
              </div>
              {plan.popular && (
                <div className="absolute -top-4 left-0 right-0 flex justify-center z-40">
                  <div className="bg-emerald-500 text-white px-5 py-1.5 rounded-full text-[11px] font-bold tracking-widest uppercase shadow-lg">
                    ❄ Most Popular
                  </div>
                </div>
              )}

              {/* CARD CONTENT */}
              <div className="relative z-10 flex flex-col flex-1">

                {/* PLAN DETAILS */}
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    {plan.name}
                  </h3>

                  <p className="text-sm text-gray-500 leading-relaxed min-h-[3rem]">
                    {plan.description}
                  </p>
                </div>

                {/* PRICE */}
                <div className="mb-6">
                  {plan.priceMonthly === "Custom" ? (
                    <div className="text-4xl font-bold tracking-tight text-gray-900">
                      Custom
                    </div>
                  ) : (
                    <div className="flex items-end gap-1">
                      <span className="text-4xl font-bold tracking-tight text-gray-900">
                        ₹{isYearly ? plan.priceYearly : plan.priceMonthly}
                      </span>

                      <span className="font-medium mb-1 text-sm text-gray-500">
                        /mo
                      </span>
                    </div>
                  )}
                </div>

                {/* CTA BUTTON */}
                <button
                  onClick={() => {
                    if (plan.name === "Enterprise") {
                      // Keep your existing sales contact flow here if available.
                      if (!session) {
                        router.push("/login");
                      } else {
                        router.push("/auth/redirect");
                      }
                      return;
                    }

                    if (!session) {
                      router.push("/login");
                    } else {
                      router.push("/auth/redirect");
                    }
                  }}
                  className={`w-full py-3.5 rounded-xl font-bold text-sm transition-all duration-200 shadow-sm ${plan.popular
                      ? "bg-emerald-600 text-white hover:bg-emerald-500 hover:shadow-md"
                      : "bg-white text-gray-900 border border-gray-200 hover:bg-gray-50 hover:border-gray-300"
                    }`}
                >
                  {plan.buttonText}
                  {plan.popular && " →"}
                </button>

                <hr className="my-8 border-gray-100" />

                {/* FEATURES HEADING */}
                <p className="text-xs font-semibold tracking-wider text-gray-900 uppercase mb-4">
                  What's included
                </p>

                {/* FEATURES */}
                <ul className="space-y-4 flex-1">
                  {plan.features?.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <FiCheck className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />

                      <span className="text-sm text-gray-600 font-medium">
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>

              </div>

              {/* BOTTOM SNOW */}
              <div className="absolute bottom-0 left-0 right-0 pointer-events-none z-10 overflow-hidden rounded-b-3xl">
                <svg
                  viewBox="0 0 320 55"
                  preserveAspectRatio="none"
                  className="w-full h-14"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    <linearGradient
                      id={`bottomSnow-${index}`}
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="55"
                    >
                      <stop offset="0%" stopColor="#FFFFFF" />
                      <stop offset="100%" stopColor="#E0F2FE" />
                    </linearGradient>
                  </defs>

                  <path
                    d="M0 30C35 10 50 38 85 24C115 10 135 40 165 25C200 8 225 38 255 22C285 12 300 28 320 18L320 55H0Z"
                    fill={`url(#bottomSnow-${index})`}
                  />

                  <path
                    d="M0 30C35 10 50 38 85 24S135 40 165 25S225 38 255 22S300 28 320 18"
                    stroke="white"
                    strokeWidth="3"
                    fill="none"
                  />
                </svg>
              </div>

            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
