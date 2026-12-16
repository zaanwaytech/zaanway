"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { FiBriefcase, FiUser, FiCheckCircle, FiArrowRight, FiArrowLeft, FiLock, FiSmartphone, FiKey } from "react-icons/fi";
import Link from "next/link";

const categories = [
  {
    id: "turf",
    icon: "⚽",
    label: "Turf & Sports",
    desc: "Pitch slot bookings, sports arena scheduling & 30-min game reminders"
  },
  {
    id: "clinic",
    icon: "🏥",
    label: "Clinic & Healthcare",
    desc: "Doctor appointments, patient scheduling & prescription enquiries"
  },
  {
    id: "ecommerce",
    icon: "🛍️",
    label: "E-Commerce & Retail",
    desc: "Product catalogs, order tracking, cart recovery & customer support"
  },
  {
    id: "institutions",
    icon: "🎓",
    label: "Institutions & Education",
    desc: "Admission inquiries, student schedules, fee reminders & campus updates"
  },
  {
    id: "other",
    icon: "✨",
    label: "Other Businesses",
    desc: "Custom 24/7 AI WhatsApp auto-replies, lead capture & general enquiries"
  }
];

export default function OnboardingForm() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [categoryOptions, setCategoryOptions] = useState(categories);
  const [formData, setFormData] = useState({
    businessName: "",
    clientName: "",
    businessCategory: "turf",
    customCategory: "",
    phoneNumber: "",
    phoneNumberId: "",
    wabaId: "",
    accessToken: "",
    pin: "123456"
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [connectMethod, setConnectMethod] = useState<"embedded" | "direct">("embedded");
  const [connectionType, setConnectionType] = useState<"STANDARD_CLOUD_API" | "WHATSAPP_BUSINESS_APP_COEXISTENCE">("WHATSAPP_BUSINESS_APP_COEXISTENCE");
  const connectionTypeRef = useRef(connectionType);
  useEffect(() => {
    connectionTypeRef.current = connectionType;
  }, [connectionType]);
  const [statusMessage, setStatusMessage] = useState("");
  const [isHttps, setIsHttps] = useState(true);

  // Fetch dynamic categories including any custom categories added by users
  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await fetch("/api/categories");
        if (res.ok) {
          const json = await res.json();
          if (json.data && Array.isArray(json.data) && json.data.length > 0) {
            setCategoryOptions(
              json.data.map((c: any) => ({
                id: c.slug || c.id,
                icon: c.icon || "✨",
                label: c.label,
                desc: c.desc || ""
              }))
            );
          }
        }
      } catch (e) {
        console.error("Failed to load categories:", e);
      }
    }
    loadCategories();
  }, []);

  // Handle Meta OAuth redirect callback on mobile (?code=...)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    if (!code || completingRef.current) return;

    let restoredConnectionType = connectionTypeRef.current;
    try {
      const saved = sessionStorage.getItem("fixvil_pending_onboarding");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.formData) {
          setFormData((prev) => ({ ...prev, ...parsed.formData }));
        }
        if (parsed.connectionType) {
          restoredConnectionType = parsed.connectionType;
          setConnectionType(parsed.connectionType);
          connectionTypeRef.current = parsed.connectionType;
        }
        sessionStorage.removeItem("fixvil_pending_onboarding");
      }
    } catch {}

    setStep(2);
    const redirectUri = `${window.location.origin}${window.location.pathname}`;
    window.history.replaceState({}, "", window.location.pathname);
    completeOnboarding({
      metaCode: code,
      connectionType: restoredConnectionType,
      redirectUri
    });
  }, []);

  const META_APP_ID = process.env.NEXT_PUBLIC_META_APP_ID || "1020860290572585";
  const META_CONFIG_ID = process.env.NEXT_PUBLIC_META_CONFIG_ID || "1180550357661172";
  const META_COEXISTENCE_CONFIG_ID = process.env.NEXT_PUBLIC_META_COEXISTENCE_CONFIG_ID || META_CONFIG_ID;

  const metaSessionDataRef = useRef<{ phoneNumberId?: string; wabaId?: string; phoneNumber?: string }>({});
  const completingRef = useRef(false);
  const metaSignupStateRef = useRef<{
    correlationId: string;
    finishEventReceived: boolean;
    cancelEventReceived: boolean;
    errorEventReceived: boolean;
    authCodeReceived: boolean;
    fbLoginCallbackFired: boolean;
    metaCode?: string;
    accessToken?: string;
    graceTimer: ReturnType<typeof setTimeout> | null;
  }>({
    correlationId: "",
    finishEventReceived: false,
    cancelEventReceived: false,
    errorEventReceived: false,
    authCodeReceived: false,
    fbLoginCallbackFired: false,
    graceTimer: null
  });

  // Check if running on HTTPS and init FB SDK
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

      // Listen for Meta Embedded Signup message events to capture phone_number_id & waba_id
      const handleMetaMessage = (event: MessageEvent) => {
        const origin = event.origin || "";
        if (!origin.includes("facebook.com") && !origin.includes("meta.com")) {
          return;
        }

        try {
          const raw = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
          if (!raw) return;

          console.log("📡 [Meta Message Event]", raw);

          if (raw.event === "CANCEL") {
            metaSignupStateRef.current.cancelEventReceived = true;
            if (metaSignupStateRef.current.graceTimer) {
              clearTimeout(metaSignupStateRef.current.graceTimer);
              metaSignupStateRef.current.graceTimer = null;
            }
            console.info("📡 [Meta Onboarding]", {
              correlationId: metaSignupStateRef.current.correlationId,
              event: "CANCEL",
              originAccepted: true
            });
            setIsSubmitting(false);
            setStatusMessage("WhatsApp connection was cancelled.");
            return;
          }

          if (raw.event === "ERROR") {
            metaSignupStateRef.current.errorEventReceived = true;
            if (metaSignupStateRef.current.graceTimer) {
              clearTimeout(metaSignupStateRef.current.graceTimer);
              metaSignupStateRef.current.graceTimer = null;
            }
            console.info("📡 [Meta Onboarding]", {
              correlationId: metaSignupStateRef.current.correlationId,
              event: "ERROR",
              originAccepted: true
            });
            setIsSubmitting(false);
            setStatusMessage(
              raw.data?.error_message ||
                "Meta reported an error during WhatsApp onboarding. Please try again."
            );
            return;
          }

          const isEmbeddedSignup =
            raw.type === "WA_EMBEDDED_SIGNUP" ||
            raw.event === "FINISH" ||
            raw.event === "FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING" ||
            raw.event === "SUBMIT" ||
            raw.type === "wa_embedded_signup" ||
            (raw.data && (raw.data.phone_number_id || raw.data.waba_id));

          if (isEmbeddedSignup) {
            const signupData = raw.data || raw;
            const phoneId = signupData.phone_number_id || signupData.phoneNumberId || signupData.phone_number_id_str;
            const wabaId = signupData.waba_id || signupData.wabaId || signupData.waba_id_str;
            const phone = signupData.phone_number || signupData.phoneNumber || signupData.display_phone_number;

            if (phoneId) {
              metaSessionDataRef.current.phoneNumberId = String(phoneId);
            }
            if (wabaId) {
              metaSessionDataRef.current.wabaId = String(wabaId);
            }
            if (phone) {
              metaSessionDataRef.current.phoneNumber = String(phone);
            }

            metaSignupStateRef.current.finishEventReceived = true;
            console.info("📡 [Meta Onboarding]", {
              correlationId: metaSignupStateRef.current.correlationId,
              event: raw.event || raw.type || "WA_EMBEDDED_SIGNUP",
              originAccepted: true,
              hasPhoneNumberId: Boolean(phoneId),
              hasWabaId: Boolean(wabaId),
              authCodeAlreadyReceived: metaSignupStateRef.current.authCodeReceived
            });

            if (
              metaSignupStateRef.current.authCodeReceived &&
              !completingRef.current
            ) {
              if (metaSignupStateRef.current.graceTimer) {
                clearTimeout(metaSignupStateRef.current.graceTimer);
                metaSignupStateRef.current.graceTimer = null;
              }
              completeOnboarding({
                metaCode: metaSignupStateRef.current.metaCode,
                accessToken: metaSignupStateRef.current.accessToken,
                connectionType: connectionTypeRef.current
              });
            }

            setFormData((prev) => ({
              ...prev,
              phoneNumberId: String(phoneId || prev.phoneNumberId || ""),
              wabaId: String(wabaId || prev.wabaId || ""),
              phoneNumber: String(phone || prev.phoneNumber || "")
            }));
          }
        } catch (e) {}
      };

      window.addEventListener("message", handleMetaMessage);
      return () => window.removeEventListener("message", handleMetaMessage);
    }
  }, [META_APP_ID, META_CONFIG_ID]);

  // Launch Meta Embedded Signup or Direct fallback
  const launchMetaEmbeddedSignup = () => {
    setIsSubmitting(true);
    setStatusMessage("Opening Meta WhatsApp Connect window...");

    const isCurrentHttps = typeof window !== "undefined" && window.location.protocol === "https:";

    const correlationId = `onb_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    if (metaSignupStateRef.current.graceTimer) {
      clearTimeout(metaSignupStateRef.current.graceTimer);
    }
    metaSignupStateRef.current = {
      correlationId,
      finishEventReceived: false,
      cancelEventReceived: false,
      errorEventReceived: false,
      authCodeReceived: false,
      fbLoginCallbackFired: false,
      graceTimer: null
    };

    // Case 1: Running on HTTPS (Production)
    if (isCurrentHttps && typeof window !== "undefined") {
      const isCoexistence = connectionType === "WHATSAPP_BUSINESS_APP_COEXISTENCE";
      const activeConfigId = isCoexistence ? META_COEXISTENCE_CONFIG_ID : META_CONFIG_ID;
      const extras = isCoexistence
        ? {
            setup: {},
            featureType: "whatsapp_business_app_onboarding",
            sessionInfoVersion: "3"
          }
        : {
            setup: {},
            featureType: "",
            sessionInfoVersion: "2"
          };

      const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
      if (isMobile) {
        try {
          sessionStorage.setItem(
            "fixvil_pending_onboarding",
            JSON.stringify({ formData, connectionType })
          );
        } catch {}
        const redirectUri = `${window.location.origin}/onboarding`;
        const oauthUrl =
          `https://www.facebook.com/v23.0/dialog/oauth` +
          `?client_id=${encodeURIComponent(META_APP_ID)}` +
          `&redirect_uri=${encodeURIComponent(redirectUri)}` +
          `&config_id=${encodeURIComponent(activeConfigId)}` +
          `&response_type=code` +
          `&override_default_response_type=true` +
          `&extras=${encodeURIComponent(JSON.stringify(extras))}`;
        window.location.href = oauthUrl;
        return;
      }
    }

    if (isCurrentHttps && typeof window !== "undefined" && (window as any).FB) {
      const isCoexistence = connectionType === "WHATSAPP_BUSINESS_APP_COEXISTENCE";
      const activeConfigId = isCoexistence ? META_COEXISTENCE_CONFIG_ID : META_CONFIG_ID;
      try {
        (window as any).FB.login(
          function (response: any) {
            metaSignupStateRef.current.fbLoginCallbackFired = true;
            const hasCode = Boolean(response?.authResponse?.code);
            const hasToken = Boolean(response?.authResponse?.accessToken);
            console.info("📡 [FB.login callback]", {
              correlationId,
              hasCode,
              hasToken,
              finishEventReceived: metaSignupStateRef.current.finishEventReceived,
              cancelEventReceived: metaSignupStateRef.current.cancelEventReceived
            });

            if (hasCode || hasToken) {
              metaSignupStateRef.current.authCodeReceived = true;
              metaSignupStateRef.current.metaCode = response.authResponse.code;
              metaSignupStateRef.current.accessToken = response.authResponse.accessToken;
              if (metaSignupStateRef.current.graceTimer) {
                clearTimeout(metaSignupStateRef.current.graceTimer);
                metaSignupStateRef.current.graceTimer = null;
              }
              completeOnboarding({
                metaCode: response.authResponse.code,
                accessToken: response.authResponse.accessToken,
                connectionType
              });
            } else {
              // Popup closed without authResponse.code: do not immediately declare cancellation.
              // Allow a bounded grace period for pending FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING / FINISH events.
              if (
                metaSignupStateRef.current.cancelEventReceived ||
                metaSignupStateRef.current.errorEventReceived
              ) {
                return;
              }

              metaSignupStateRef.current.graceTimer = setTimeout(() => {
                if (completingRef.current) return;
                setIsSubmitting(false);
                if (metaSignupStateRef.current.finishEventReceived) {
                  setStatusMessage(
                    "Meta onboarding completed, but the authorization code was not received. Please click 'Connect WhatsApp with Meta' to retry."
                  );
                } else if (!metaSignupStateRef.current.cancelEventReceived) {
                  setStatusMessage(
                    "Meta signup window closed before completion could be confirmed. Please try again."
                  );
                }
              }, 2500);
            }
          },
          {
            config_id: activeConfigId,
            response_type: "code",
            override_default_response_type: true,
            extras: isCoexistence
              ? {
                  setup: {},
                  featureType: "whatsapp_business_app_onboarding",
                  sessionInfoVersion: "3"
                }
              : {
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

    setIsSubmitting(false);
    setStatusMessage(
      "Meta WhatsApp Connect requires HTTPS and the Facebook SDK to load. Please open Fixvil over HTTPS and allow Facebook scripts."
    );
  };

  const completeOnboarding = async (metaPayload: any = {}) => {
    if (completingRef.current) return;
    completingRef.current = true;
    setIsSubmitting(true);
    setStatusMessage("Registering WhatsApp on Meta Cloud API & Initializing Starter Plan (₹899)...");

    try {
      const selectedCategory =
        formData.businessCategory === "other" && formData.customCategory?.trim()
          ? formData.customCategory.trim()
          : formData.businessCategory;

      if (formData.businessCategory === "other" && formData.customCategory?.trim()) {
        fetch("/api/categories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ label: formData.customCategory.trim() })
        }).catch(() => {});
      }

      const payload = {
        businessName: formData.businessName || formData.clientName || "Fixvil Workspace",
        clientName: formData.clientName || "Business Admin",
        category: selectedCategory,
        connectionType: metaPayload.connectionType || connectionType,
        phoneNumber: metaSessionDataRef.current.phoneNumber || formData.phoneNumber || "",
        phoneNumberId: metaSessionDataRef.current.phoneNumberId || formData.phoneNumberId || "",
        wabaId: metaSessionDataRef.current.wabaId || formData.wabaId || "",
        accessToken: metaPayload.accessToken || formData.accessToken || "",
        metaCode: metaPayload.metaCode,
        redirectUri: metaPayload.redirectUri,
        pin: formData.pin || "123456",
        plan: "Starter (₹899)",
        maxContacts: 2000,
        maxFreeMessages: 2500
      };

      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const resJson = await res.json().catch(() => ({}));
      if (!res.ok || !resJson.success) {
        completingRef.current = false;
        setIsSubmitting(false);
        setStatusMessage(
          resJson.error || "Failed to save your WhatsApp connection. Please try again."
        );
        return;
      }

      if (typeof window !== "undefined") {
        if (resJson.businessId) {
          localStorage.setItem("fixvil_business_id", resJson.businessId);
          document.cookie = `fixvil_business_id=${resJson.businessId}; path=/; max-age=31536000; SameSite=Lax`;
        }
        localStorage.setItem("fixvil_business_registered", "true");
        localStorage.setItem("fixvil_business_name", payload.businessName);
        localStorage.setItem("fixvil_business_category", selectedCategory);
        localStorage.setItem("fixvil_business_phone", payload.phoneNumber);
        sessionStorage.setItem("fixvil_show_welcome_intro", "true");
        document.cookie = "fixvil_registered=true; path=/; max-age=31536000; SameSite=Lax";
        document.cookie = `fixvil_phone=${encodeURIComponent(payload.phoneNumber)}; path=/; max-age=31536000; SameSite=Lax`;
        document.cookie = `fixvil_category=${encodeURIComponent(selectedCategory)}; path=/; max-age=31536000; SameSite=Lax`;
        document.cookie = `fixvil_name=${encodeURIComponent(payload.businessName)}; path=/; max-age=31536000; SameSite=Lax`;
      }

      setStatusMessage("");
      completingRef.current = false;
      setStep(3);
      setIsSubmitting(false);
    } catch (err: any) {
      console.error("Onboarding error:", err);
      completingRef.current = false;
      setIsSubmitting(false);
      setStatusMessage(
        err?.message || "Network error while saving onboarding. Please try again."
      );
    }
  };

  const handleNext = () => {
    if (step === 1 && formData.businessName.trim()) {
      setStep(2);
    }
  };

  const handleBack = () => {
    if (step === 2) setStep(1);
  };

  return (
    <div className="min-h-screen bg-[#f3faeb] flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.1),0_10px_20px_rgba(5,150,105,0.08)] border border-emerald-100 ring-1 ring-emerald-500/10 overflow-hidden transition-all duration-300">
        
        {/* Progress Bar */}
        <div className="bg-slate-50 border-b border-slate-100 px-8 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-white font-black text-sm">
                FV
              </div>
              <span className="font-extrabold text-slate-800 text-lg tracking-tight">Fixvil Onboarding</span>
            </div>

            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full transition-all ${step >= 1 ? "bg-emerald-600 ring-4 ring-emerald-100" : "bg-slate-200"}`}></div>
              <div className={`w-8 h-1 rounded-full transition-all ${step >= 2 ? "bg-emerald-600" : "bg-slate-200"}`}></div>
              <div className={`w-3 h-3 rounded-full transition-all ${step >= 2 ? "bg-emerald-600 ring-4 ring-emerald-100" : "bg-slate-200"}`}></div>
              <div className={`w-8 h-1 rounded-full transition-all ${step >= 3 ? "bg-emerald-600" : "bg-slate-200"}`}></div>
              <div className={`w-3 h-3 rounded-full transition-all ${step >= 3 ? "bg-emerald-600 ring-4 ring-emerald-100" : "bg-slate-200"}`}></div>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-8 sm:p-10">
          <AnimatePresence mode="wait">
            
            {/* STEP 1: BUSINESS NAME & OWNER */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-5 max-w-md mx-auto w-full"
              >
                <div>
                  <span className="bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                    Step 1 of 2: Business Profile
                  </span>
                  <h2 className="text-2xl font-extrabold text-slate-900 mt-2 mb-1">Enter Your Business Name</h2>
                  <p className="text-slate-500 text-xs">Enter your business name to personalize customer bookings and reminders.</p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Your Business Name <span className="text-rose-500">*</span>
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
                      placeholder="e.g. ABC Tuition Academy, Playo Toys, City Clinic..."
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
                      placeholder="e.g. Alexander"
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
                    <span>Next: Connect WhatsApp</span>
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
                  <span className="bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                    Step 2 of 2: Connect Number
                  </span>
                  <h2 className="text-2xl font-extrabold text-slate-900 mt-2 mb-1">Select Category &amp; Connect</h2>
                  <p className="text-slate-500 text-xs">Choose automation flow and connect your WhatsApp Business number.</p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Business Category <span className="text-rose-500">*</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[340px] overflow-y-auto pr-1 [scrollbar-width:thin] [scrollbar-color:#cbd5e1_transparent]">
                    {categoryOptions.map((c) => (
                      <div
                        key={c.id}
                        onClick={() => setFormData({ ...formData, businessCategory: c.id })}
                        className={`cursor-pointer p-3.5 rounded-2xl border-2 transition-all flex flex-col justify-between ${
                          formData.businessCategory === c.id
                            ? "border-emerald-500 bg-emerald-50/70 shadow-sm ring-1 ring-emerald-500"
                            : "border-slate-200 hover:border-emerald-200 hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
                            <span className="text-base">{c.icon}</span>
                            <span>{c.label}</span>
                          </span>
                          <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                            formData.businessCategory === c.id ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-300"
                          }`}>
                            {formData.businessCategory === c.id && <FiCheckCircle className="w-3.5 h-3.5" />}
                          </div>
                        </div>
                        <p className="text-[11px] text-slate-600 leading-relaxed">{c.desc}</p>
                      </div>
                    ))}
                  </div>

                  {formData.businessCategory === "other" && (
                    <div className="mt-3 animate-[fadeIn_0.2s_ease-out]">
                      <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Specify Your Business Type
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Salon & Spa, Gym & Fitness, Travel Agency, Consulting..."
                        value={formData.customCategory || ""}
                        onChange={(e) => setFormData({ ...formData, customCategory: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  {connectMethod === "direct" && (
                    <div className="space-y-3 pt-2 text-xs">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">WhatsApp Phone Number</label>
                        <input
                          type="tel"
                          value={formData.phoneNumber}
                          onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                          placeholder="e.g. 8943139694 or +91 8943139694"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Meta Phone Number ID <span className="text-rose-500">*</span></label>
                        <input
                          type="text"
                          value={formData.phoneNumberId}
                          onChange={(e) => setFormData({ ...formData, phoneNumberId: e.target.value })}
                          placeholder="e.g. 104928374829102"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono"
                        />
                        <p className="text-[10px] text-slate-500 mt-0.5">Found under Meta WhatsApp &gt; API Setup in your dashboard.</p>
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">WhatsApp Business Account ID (WABA ID) (Optional)</label>
                        <input
                          type="text"
                          value={formData.wabaId}
                          onChange={(e) => setFormData({ ...formData, wabaId: e.target.value })}
                          placeholder="e.g. 109283748291029"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Meta Access Token (Optional)</label>
                        <input
                          type="password"
                          value={formData.accessToken}
                          onChange={(e) => setFormData({ ...formData, accessToken: e.target.value })}
                          placeholder="Bearer EAABwz..."
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Two-Step PIN (For Double Ticks Registration)</label>
                        <input
                          type="text"
                          maxLength={6}
                          value={formData.pin}
                          onChange={(e) => setFormData({ ...formData, pin: e.target.value })}
                          placeholder="123456"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono"
                        />
                      </div>
                    </div>
                  )}

                  {connectMethod === "embedded" && (
                    <div className="mb-4 grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
                      <button
                        type="button"
                        onClick={() => setConnectionType("WHATSAPP_BUSINESS_APP_COEXISTENCE")}
                        className={`p-3 rounded-xl border text-xs transition-all ${
                          connectionType === "WHATSAPP_BUSINESS_APP_COEXISTENCE"
                            ? "border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold"
                            : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                        }`}
                      >
                        <div className="font-bold">Existing WhatsApp Business App</div>
                        <div className="text-[11px] opacity-80 mt-0.5">Keep using your phone app + Fixvil (Coexistence)</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => setConnectionType("STANDARD_CLOUD_API")}
                        className={`p-3 rounded-xl border text-xs transition-all ${
                          connectionType === "STANDARD_CLOUD_API"
                            ? "border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold"
                            : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                        }`}
                      >
                        <div className="font-bold">New Dedicated API Number</div>
                        <div className="text-[11px] opacity-80 mt-0.5">Standard WhatsApp Cloud API</div>
                      </button>
                    </div>
                  )}

                  {!isSubmitting && statusMessage && (
                    <div className="mb-3 p-3 rounded-xl border border-amber-200 bg-amber-50 text-amber-900 text-xs font-medium">
                      {statusMessage}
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
                    Your WhatsApp number <strong className="text-emerald-700">{formData.phoneNumber ? (formData.phoneNumber.startsWith("+") ? formData.phoneNumber : `+${formData.phoneNumber}`) : "your line"}</strong> is connected on your <strong>Starter Plan (₹899)</strong>.
                  </p>
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs text-slate-700 max-w-sm w-full space-y-2.5 text-left">
                  <div className="flex justify-between font-semibold">
                    <span>Connected Number:</span>
                    <span className="text-emerald-700 font-bold">{formData.phoneNumber ? (formData.phoneNumber.startsWith("+") ? formData.phoneNumber : `+${formData.phoneNumber}`) : "Pending Setup"}</span>
                  </div>
                  {formData.phoneNumberId && (
                    <div className="flex justify-between font-semibold">
                      <span>Phone Number ID:</span>
                      <span className="text-slate-900 font-mono text-[11px]">{formData.phoneNumberId}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-semibold">
                    <span>Active Plan:</span>
                    <span className="text-slate-900">Starter (₹899 / month)</span>
                  </div>
                  <div className="flex justify-between font-semibold">
                    <span>Contact &amp; Message Limits:</span>
                    <span className="text-slate-900">2,000 Contacts • 2,500 Msgs</span>
                  </div>
                  <div className="flex justify-between font-semibold">
                    <span>Automation Flow:</span>
                    <span className="text-emerald-700 font-bold capitalize">
                      {formData.businessCategory === "other" && formData.customCategory?.trim()
                        ? formData.customCategory.trim()
                        : formData.businessCategory}{" "}
                      Bot Flow
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (typeof window !== "undefined") {
                      sessionStorage.setItem("fixvil_show_welcome_intro", "true");
                    }
                    router.push("/dashboard?welcome=true");
                  }}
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
