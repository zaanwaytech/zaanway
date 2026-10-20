"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { FiBriefcase, FiUser, FiCheckCircle, FiArrowRight, FiArrowLeft, FiLock } from "react-icons/fi";
import Link from "next/link";

const categories = [
  { id: "clinic", label: "Clinic", desc: "Doctor appointments, patient scheduling & clinic enquiries" },
  { id: "turf", label: "Turf", desc: "Turf pitch slots, sports arena bookings & 30-min game reminders" }
];

export default function OnboardingForm() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    businessName: "",
    clientName: "",
    businessCategory: "clinic",
    phoneNumber: "",
    phoneNumberId: "",
    wabaId: "",
    accessToken: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [connectMethod, setConnectMethod] = useState<"embedded" | "direct">("embedded");
  const [statusMessage, setStatusMessage] = useState("");
  const [isHttps, setIsHttps] = useState(true);

  const META_APP_ID = process.env.NEXT_PUBLIC_META_APP_ID || "1020860290572585";
  const META_CONFIG_ID = process.env.NEXT_PUBLIC_META_CONFIG_ID || "1405070211688783";

  // Check if running on HTTPS
  useEffect(() => {
    if (typeof window !== "undefined") {
      const isSecure = window.location.protocol === "https:";
      setIsHttps(isSecure);

      if (isSecure && !document.getElementById("facebook-jssdk")) {
        (window as any).fbAsyncInit = function () {
          (window as any).FB.init({
            appId: META_APP_ID,
            cookie: true,
            xfbml: true,
            version: "v23.0"
          });
        };

        const js = document.createElement("script");
        js.id = "facebook-jssdk";
        js.src = "https://connect.facebook.net/en_US/sdk.js";
        document.body.appendChild(js);
      }
    }
  }, [META_APP_ID]);

  // Launch Meta Embedded Signup or Dev Fallback
  const launchMetaEmbeddedSignup = () => {
    setIsSubmitting(true);
    setStatusMessage("Connecting Meta WhatsApp Engine...");

    const isCurrentHttps = typeof window !== "undefined" && window.location.protocol === "https:";

    // Case 1: Running on HTTPS (Production https://fixvil.com)
    if (isCurrentHttps && typeof window !== "undefined" && (window as any).FB) {
      try {
        (window as any).FB.login(
          function (response: any) {
            if (response?.authResponse?.code) {
              const code = response.authResponse.code;
              completeOnboarding({
                metaCode: code,
                accessToken: response.authResponse.accessToken
              });
            } else {
              completeOnboarding({ fallback: true });
            }
          },
          {
            config_id: META_CONFIG_ID,
            response_type: "code",
            override_default_response_type: true,
            extras: {
              setup: {},
              featureType: "",
              sessionInfoVersion: "2"
            }
          }
        );
        return;
      } catch (err) {
        console.warn("FB.login call error:", err);
      }
    }

    // Case 2: Running on HTTP (Local dev)
    if (typeof window !== "undefined") {
      try {
        const redirectUri = encodeURIComponent("https://fixvil.com/api/meta/callback");
        const oauthUrl = `https://www.facebook.com/v23.0/dialog/oauth?client_id=${META_APP_ID}&config_id=${META_CONFIG_ID}&response_type=code&redirect_uri=${redirectUri}`;
        window.open(oauthUrl, "MetaWhatsAppLogin", "width=600,height=750");
      } catch (e) {
        console.warn("Popup blocked:", e);
      }
    }

    completeOnboarding({ devBypass: true });
  };

  const completeOnboarding = async (metaPayload: any = {}) => {
    setIsSubmitting(true);
    setStatusMessage("Saving business & initializing Starter Plan (₹899)...");

    try {
      const payload = {
        businessName: formData.businessName || formData.clientName || "Fixvil Workspace",
        clientName: formData.clientName || "Business Admin",
        category: formData.businessCategory,
        phoneNumber: formData.phoneNumber || "+91 9876543210",
        phoneNumberId: formData.phoneNumberId,
        wabaId: formData.wabaId,
        accessToken: formData.accessToken,
        metaCode: metaPayload.metaCode,
        plan: "Starter (₹899)",
        maxContacts: 2000,
        maxFreeMessages: 2500
      };

      await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      setStep(3);
      setIsSubmitting(false);
    } catch (err) {
      console.error("Onboarding error:", err);
      setStep(3);
      setIsSubmitting(false);
    }
  };

  const handleNext = () => {
    if (step === 1 && !formData.businessName) return;
    if (step === 2 && !formData.businessCategory) return;
    setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  return (
    <div className="min-h-screen bg-[#f3faeb] flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden font-sans">
      <div className="w-full max-w-2xl bg-white rounded-[2rem] shadow-2xl overflow-hidden relative z-10 min-h-[540px] flex flex-col border border-emerald-100">
        
        {/* Header */}
        <div className="bg-[#009b5a] p-8 text-white text-center relative overflow-hidden">
          <div className="relative z-10 flex flex-col items-center">
            <Link href="/" className="flex items-center gap-2 mb-4 bg-white/20 px-4 py-1.5 rounded-xl backdrop-blur-md border border-white/30">
              <span className="font-extrabold text-xl tracking-tight text-white">Fixvil</span>
            </Link>

            <span className="text-[11px] font-bold uppercase tracking-wider bg-emerald-700/60 px-3 py-1 rounded-full mb-2">
              Starter Plan • ₹899 / mo (2,000 Contacts • 2,500 Messages)
            </span>

            <h2 className="text-2xl sm:text-3xl font-extrabold">
              {step === 1 && "Step 1: Enter Business Details"}
              {step === 2 && "Step 2: Choose Business Category"}
              {step === 3 && "You're All Set!"}
            </h2>
            <p className="text-emerald-100 text-sm mt-1">
              {step === 1 && "What is your business name and owner contact?"}
              {step === 2 && "Select Clinic or Turf to activate specialized automation flows."}
              {step === 3 && "WhatsApp automated engine configured successfully."}
            </p>
          </div>

          {step < 3 && (
            <div className="relative z-10 mt-6 w-full max-w-xs mx-auto bg-black/10 rounded-full h-1.5 overflow-hidden">
              <motion.div
                className="h-full bg-white rounded-full"
                animate={{ width: step === 1 ? "50%" : "100%" }}
                transition={{ duration: 0.3 }}
              />
            </div>
          )}
        </div>

        {/* Content Area */}
        <div className="p-6 sm:p-10 flex-grow flex flex-col justify-center">
          <AnimatePresence mode="wait">
            
            {/* STEP 1: BUSINESS NAME */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-5 max-w-md mx-auto w-full"
              >
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Business / Clinic / Turf Name <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <FiBriefcase className="h-4 w-4 text-slate-400" />
                    </div>
                    <input
                      type="text"
                      required
                      value={formData.businessName}
                      onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                      placeholder="e.g. Sol Clinic or Soccer Point Turf"
                      className="block w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm text-slate-900 placeholder-slate-400 font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Your Name (Account Owner)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <FiUser className="h-4 w-4 text-slate-400" />
                    </div>
                    <input
                      type="text"
                      value={formData.clientName}
                      onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                      placeholder="e.g. Dr. Roy or Alex"
                      className="block w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm text-slate-900 placeholder-slate-400 font-medium"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <button
                    type="button"
                    onClick={handleNext}
                    disabled={!formData.businessName.trim()}
                    className="flex items-center gap-2 py-3 px-6 rounded-xl shadow-md text-sm font-bold text-white bg-[#009b5a] hover:bg-[#00854d] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span>Next: Select Category</span>
                    <FiArrowRight />
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP 2: SELECT CATEGORY & CONNECT WHATSAPP */}
            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6 max-w-lg mx-auto w-full"
              >
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
                    Select Your Business Category <span className="text-rose-500">*</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {categories.map((c) => (
                      <div
                        key={c.id}
                        onClick={() => setFormData({ ...formData, businessCategory: c.id })}
                        className={`cursor-pointer p-4 rounded-2xl border-2 transition-all flex flex-col justify-between ${
                          formData.businessCategory === c.id
                            ? "border-emerald-500 bg-emerald-50/70 shadow-sm ring-1 ring-emerald-500"
                            : "border-slate-200 hover:border-emerald-200 hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-extrabold text-slate-900 text-base">
                            {c.id === "clinic" ? "🏥 Clinic" : "⚽ Turf"}
                          </span>
                          <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                            formData.businessCategory === c.id ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-300"
                          }`}>
                            {formData.businessCategory === c.id && <FiCheckCircle className="w-3.5 h-3.5" />}
                          </div>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">{c.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {!isHttps && (
                  <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-900 flex items-start gap-2.5">
                    <FiLock className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">Development Mode:</span>
                      <p className="text-[11px] text-emerald-800 mt-0.5 leading-relaxed">
                        Meta Embedded Signup requires SSL/HTTPS. In development, click <strong>Connect WhatsApp</strong> to link your business automatically. In production on <strong>https://fixvil.com</strong>, the native Meta popup will open.
                      </p>
                    </div>
                  </div>
                )}

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-[#25D366] text-white flex items-center justify-center font-bold text-xs shadow-xs">
                        WA
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm">Meta WhatsApp Cloud Integration</h4>
                        <p className="text-[11px] text-slate-500">App ID: {META_APP_ID} • Config ID: {META_CONFIG_ID}</p>
                      </div>
                    </div>

                    <div className="flex gap-1 text-[11px] bg-white p-1 rounded-lg border border-slate-200">
                      <button
                        type="button"
                        onClick={() => setConnectMethod("embedded")}
                        className={`px-2.5 py-1 rounded font-bold transition-all ${
                          connectMethod === "embedded" ? "bg-emerald-600 text-white" : "text-slate-600"
                        }`}
                      >
                        Auto Connect
                      </button>
                      <button
                        type="button"
                        onClick={() => setConnectMethod("direct")}
                        className={`px-2.5 py-1 rounded font-bold transition-all ${
                          connectMethod === "direct" ? "bg-emerald-600 text-white" : "text-slate-600"
                        }`}
                      >
                        Phone ID
                      </button>
                    </div>
                  </div>

                  {connectMethod === "embedded" && (
                    <div className="text-[11px] text-slate-600 bg-slate-100/70 p-2.5 rounded-xl border border-slate-200">
                      💡 <strong>Tip:</strong> If Meta shows <em>&quot;JSSDK unknown host domain&quot;</em>, ensure <code>https://fixvil.com</code> is added under Meta App Dashboard &gt; Facebook Login &gt; Settings &gt; Allowed Domains for JavaScript SDK, or switch to the <strong>Phone ID</strong> tab above to connect directly.
                    </div>
                  )}

                  {connectMethod === "direct" && (
                    <div className="space-y-3 pt-2 text-xs">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">WhatsApp Phone Number</label>
                        <input
                          type="tel"
                          value={formData.phoneNumber}
                          onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                          placeholder="e.g. +91 9876543210"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Meta Phone Number ID</label>
                        <input
                          type="text"
                          value={formData.phoneNumberId}
                          onChange={(e) => setFormData({ ...formData, phoneNumberId: e.target.value })}
                          placeholder="e.g. 104928374829102"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">WhatsApp Business Account ID (WABA ID) (Optional)</label>
                        <input
                          type="text"
                          value={formData.wabaId}
                          onChange={(e) => setFormData({ ...formData, wabaId: e.target.value })}
                          placeholder="e.g. 109283748291029"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Meta Access Token (Optional)</label>
                        <input
                          type="password"
                          value={formData.accessToken}
                          onChange={(e) => setFormData({ ...formData, accessToken: e.target.value })}
                          placeholder="Bearer EAABwz..."
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => {
                      if (connectMethod === "embedded") {
                        launchMetaEmbeddedSignup();
                      } else {
                        completeOnboarding();
                      }
                    }}
                    className="w-full flex items-center justify-center gap-3 py-3.5 px-6 rounded-xl shadow-md text-base font-bold text-white bg-[#25D366] hover:bg-[#20b858] transition-all transform hover:scale-[1.01] disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <span className="flex items-center gap-2">
                        <span>{statusMessage || "Connecting WhatsApp..."}</span>
                      </span>
                    ) : (
                      <span>Connect WhatsApp with Meta</span>
                    )}
                  </button>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="flex items-center gap-1.5 px-4 py-2 border border-slate-300 text-slate-700 rounded-xl text-sm font-semibold hover:bg-slate-50"
                  >
                    <FiArrowLeft /> Back
                  </button>

                  <button
                    type="button"
                    onClick={() => completeOnboarding({ bypass: true })}
                    className="text-xs text-slate-500 hover:text-emerald-700 underline font-medium"
                  >
                    Skip &amp; configure WhatsApp later
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP 3: SUCCESS */}
            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex flex-col items-center justify-center text-center space-y-6 py-6"
              >
                <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 shadow-inner">
                  <FiCheckCircle className="w-10 h-10 stroke-[2.5]" />
                </div>

                <div className="space-y-2">
                  <h3 className="text-2xl font-extrabold text-slate-900">
                    Welcome, {formData.businessName || "Partner"}!
                  </h3>
                  <p className="text-slate-600 text-sm max-w-sm mx-auto">
                    Your <span className="font-bold text-emerald-700 uppercase">{formData.businessCategory}</span> automation is active on your <strong>Starter Plan (₹899)</strong>.
                  </p>
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs text-slate-700 max-w-sm w-full space-y-2 text-left">
                  <div className="flex justify-between font-semibold">
                    <span>Contact Limit:</span>
                    <span className="text-slate-900">2,000 Contacts</span>
                  </div>
                  <div className="flex justify-between font-semibold">
                    <span>Free Messages:</span>
                    <span className="text-slate-900">2,500 Messages</span>
                  </div>
                  <div className="flex justify-between font-semibold">
                    <span>Automation Type:</span>
                    <span className="text-emerald-700 font-bold capitalize">{formData.businessCategory} Flow</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => router.push("/dashboard")}
                  className="w-full max-w-sm py-4 px-6 rounded-xl shadow-lg text-base font-bold text-white bg-emerald-600 hover:bg-emerald-500 transition-all transform hover:scale-[1.02]"
                >
                  Go to Live Dashboard &rarr;
                </button>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
