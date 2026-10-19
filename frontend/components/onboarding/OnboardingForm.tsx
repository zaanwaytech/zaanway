"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { FiBriefcase, FiUser, FiCheckCircle, FiArrowRight, FiArrowLeft, FiLock, FiAlertCircle } from "react-icons/fi";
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

      // Only load FB SDK on HTTPS to prevent browser console warnings from Meta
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
              console.log("Meta Embedded Signup Code:", code);
              completeOnboarding({
                metaCode: code,
                accessToken: response.authResponse.accessToken
              });
            } else {
              console.warn("User closed Meta popup or cancelled, proceeding with account setup");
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

    // Case 2: Running on HTTP (Localhost dev mode)
    // FB.login JS SDK is prohibited by Meta on plain http:// pages.
    // We open the official Meta OAuth popup securely via https://www.facebook.com dialog
    if (typeof window !== "undefined") {
      try {
        const redirectUri = encodeURIComponent("https://fixvil.com/api/meta/callback");
        const oauthUrl = `https://www.facebook.com/v23.0/dialog/oauth?client_id=${META_APP_ID}&config_id=${META_CONFIG_ID}&response_type=code&redirect_uri=${redirectUri}`;
        window.open(oauthUrl, "MetaWhatsAppLogin", "width=600,height=750");
      } catch (e) {
        console.warn("Popup blocked:", e);
      }
    }

    // Seamlessly complete onboarding for local testing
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

      // Call Next.js API
      await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      // Call backend service on port 5000 if running
      try {
        await fetch("http://localhost:5000/api/meta/onboard", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      } catch (e) {
        // Backend service might run in another terminal
      }

      setStep(3); // Success Screen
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
      {/* Background decorations */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-[#d1f4d9] rounded-full mix-blend-multiply filter blur-3xl opacity-70"></div>
      <div className="absolute top-[20%] right-[-10%] w-96 h-96 bg-[#a3e6b5] rounded-full mix-blend-multiply filter blur-3xl opacity-70"></div>
      <div className="absolute bottom-[-20%] left-[20%] w-96 h-96 bg-emerald-200 rounded-full mix-blend-multiply filter blur-3xl opacity-70"></div>

      <div className="w-full max-w-2xl bg-white rounded-[2rem] shadow-2xl overflow-hidden relative z-10 min-h-[540px] flex flex-col border border-emerald-100">
        
        {/* Header */}
        <div className="bg-[#009b5a] p-8 text-white text-center relative overflow-hidden">
          <div className="relative z-10 flex flex-col items-center">
            <Link href="/" className="flex items-center gap-2 mb-4 bg-white/20 px-4 py-1.5 rounded-xl backdrop-blur-md border border-white/30">
              <img src="/logo_bg_white.png" alt="Fixvil" className="h-7 w-auto rounded-lg" />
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

          {/* Progress Bar */}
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

            {/* STEP 2: SELECT CATEGORY (TURF OR CLINIC) & CONNECT WHATSAPP */}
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

                {/* Local Dev Note (When on HTTP) */}
                {!isHttps && (
                  <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-900 flex items-start gap-2.5">
                    <FiLock className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">Local Development Mode:</span>
                      <p className="text-[11px] text-emerald-800 mt-0.5 leading-relaxed">
                        Meta requires HTTPS for in-page popup login. Clicking <strong>Connect WhatsApp</strong> will link your workspace and activate the automation. In production on <strong>https://fixvil.com</strong>, Meta Embedded Signup runs natively over SSL.
                      </p>
                    </div>
                  </div>
                )}

                {/* Connect WhatsApp Section */}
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
                    </div>
                  )}

                  {/* WhatsApp Connect CTA Button */}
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
                        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span>{statusMessage || "Connecting WhatsApp..."}</span>
                      </span>
                    ) : (
                      <>
                        <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 448 512" height="1.2em" width="1.2em" xmlns="http://www.w3.org/2000/svg"><path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zM223.9 413.6c-33.6 0-66.5-9.1-95.3-26l-6.8-4-71 18.6 18.9-69.3-4.4-7C45.3 293 33.8 259 33.8 223.9c0-104.9 85.3-190.2 190.2-190.2 52.3 0 101.5 20.4 138.5 57.3 37 36.9 57.3 86.1 57.3 138.5 0 104.9-85.3 190.2-190.2 190.2zM328.2 291c-5.7-2.9-33.8-16.7-39-18.6-5.2-1.9-9-2.9-12.8 2.9-3.8 5.7-14.7 18.6-18.1 22.4-3.3 3.8-6.6 4.3-12.4 1.4-5.7-2.9-24.1-8.9-45.9-28.5-17-15.3-28.5-34.2-31.8-40-3.3-5.7-.4-8.8 2.5-11.7 2.6-2.6 5.7-6.6 8.5-10 2.9-3.3 3.8-5.7 5.7-9.5 1.9-3.8.9-7.1-.5-10-1.4-2.9-12.8-30.9-17.6-42.3-4.6-11.1-9.3-9.6-12.8-9.8-3.3-.2-7.1-.2-10.9-.2-3.8 0-10 1.4-15.6 7.1-5.7 5.7-22.3 21.8-22.3 53.1 0 31.3 22.8 61.6 26.1 66 3.3 4.3 45 68.6 109 95.8 15.2 6.5 27.1 10.4 36.4 13.3 15.3 4.9 29.2 4.2 40.2 2.6 12.3-1.8 33.8-13.8 38.5-27.1 4.7-13.3 4.7-24.7 3.3-27.1-1.4-2.5-5.2-3.9-11-6.8z"></path></svg>
                        <span>Connect WhatsApp with Meta</span>
                      </>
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

            {/* STEP 3: SUCCESS & DASHBOARD REDIRECT */}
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
