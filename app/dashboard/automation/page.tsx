"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Bot,
  Zap,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Save,
  Send,
  MessageSquare,
  Smartphone,
  ShieldCheck,
  Link2,
  Activity,
  ArrowRight,
  Clock,
  User,
  Stethoscope,
  Trophy,
  Calendar,
  DollarSign,
  Layers,
  Sparkles,
  Info
} from "lucide-react";

interface AutomationRule {
  id: string;
  trigger: string;
  replyText: string;
  enabled: boolean;
}

interface TurfSlotItem {
  _id: string;
  pitchName: string;
  slotTime: string;
  label: string;
  price: number;
  isActive: boolean;
}

interface DoctorItem {
  _id: string;
  name: string;
  specialty: string;
  timings: string;
  timeSlots: string[];
  fee: number;
  isActive: boolean;
}

export default function AutomationPage() {
  const [activeTab, setActiveTab] = useState<"turf" | "clinic" | "messages" | "test">("turf");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Business Category & Mode
  const [businessCategory, setBusinessCategory] = useState<"turf" | "clinic" | "both">("turf");
  const [businessName, setBusinessName] = useState("Fixvil Client");

  // Automation state
  const [welcomeMessage, setWelcomeMessage] = useState("");
  const [fallbackMessage, setFallbackMessage] = useState("");
  const [rules, setRules] = useState<AutomationRule[]>([]);
  const [automationActive, setAutomationActive] = useState(true);
  const [whatsappInfo, setWhatsappInfo] = useState<any>(null);

  // Turf Slots State
  const [turfSlots, setTurfSlots] = useState<TurfSlotItem[]>([]);
  const [loadingTurf, setLoadingTurf] = useState(false);
  const [newPitchName, setNewPitchName] = useState("Main Pitch (7v7)");
  const [newSlotTime, setNewSlotTime] = useState("06:00 PM - 07:00 PM");
  const [newSlotLabel, setNewSlotLabel] = useState("Evening Match");
  const [newSlotPrice, setNewSlotPrice] = useState("1200");
  const [addingSlot, setAddingSlot] = useState(false);

  // Clinic Doctors State
  const [doctors, setDoctors] = useState<DoctorItem[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [newDocName, setNewDocName] = useState("Dr. Sarah");
  const [newDocSpecialty, setNewDocSpecialty] = useState("General Physician");
  const [newDocTimings, setNewDocTimings] = useState("11:00 AM - 03:00 PM");
  const [newDocSlots, setNewDocSlots] = useState("11:30 AM, 12:30 PM, 01:30 PM, 02:30 PM");
  const [newDocFee, setNewDocFee] = useState("500");
  const [addingDoctor, setAddingDoctor] = useState(false);

  // Token update state
  const [accessTokenInput, setAccessTokenInput] = useState("");
  const [showTokenInput, setShowTokenInput] = useState(false);

  // Live Test State
  const [testPhone, setTestPhone] = useState("8943139694");
  const [testing, setTesting] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [linkingWaba, setLinkingWaba] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [simulateResult, setSimulateResult] = useState<{ success: boolean; message: string; details?: any } | null>(null);

  // New Rule Form State
  const [showAddRule, setShowAddRule] = useState(false);
  const [newTrigger, setNewTrigger] = useState("");
  const [newReply, setNewReply] = useState("");

  const showToast = (type: "success" | "error", text: string) => {
    setToastMessage({ type, text });
    setTimeout(() => setToastMessage(null), 4500);
  };

  const fetchAutomations = async () => {
    try {
      const res = await fetch("/api/automations");
      if (res.ok) {
        const json = await res.json();
        if (json.data) {
          setWelcomeMessage(json.data.welcomeMessage || "");
          setFallbackMessage(json.data.fallbackMessage || "");
          setRules(json.data.rules || []);
          setAutomationActive(json.data.automationActive ?? true);
          setBusinessCategory(json.data.category || "turf");
          setBusinessName(json.data.businessName || "Fixvil Client");
          setWhatsappInfo(json.data.whatsapp || {});
          if (json.data.whatsapp?.phone) {
            setTestPhone(json.data.whatsapp.phone.replace(/\D/g, ""));
          }
        }
      }
    } catch (e: any) {
      console.error("Fetch automations error:", e);
    } finally {
      setLoading(false);
    }
  };

  const fetchTurfSlots = async () => {
    setLoadingTurf(true);
    try {
      const res = await fetch("/api/turf/slots");
      if (res.ok) {
        const json = await res.json();
        if (json.data) setTurfSlots(json.data);
      }
    } catch (e: any) {
      console.error("Fetch turf slots error:", e);
    } finally {
      setLoadingTurf(false);
    }
  };

  const fetchDoctors = async () => {
    setLoadingDoctors(true);
    try {
      const res = await fetch("/api/clinic/doctors");
      if (res.ok) {
        const json = await res.json();
        if (json.data) setDoctors(json.data);
      }
    } catch (e: any) {
      console.error("Fetch doctors error:", e);
    } finally {
      setLoadingDoctors(false);
    }
  };

  useEffect(() => {
    fetchAutomations();
    fetchTurfSlots();
    fetchDoctors();
  }, []);

  // Save General Automation Settings
  const handleSaveAll = async () => {
    setSaving(true);
    try {
      const payload: any = {
        category: businessCategory,
        welcomeMessage,
        fallbackMessage,
        rules,
        automationActive
      };

      if (accessTokenInput.trim()) {
        payload.accessToken = accessTokenInput.trim();
      }

      const res = await fetch("/api/automations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const json = await res.json();
      if (json.success) {
        showToast("success", "✅ Automation settings saved successfully!");
        setShowTokenInput(false);
        setAccessTokenInput("");
        fetchAutomations();
      } else {
        showToast("error", json.error || "Failed to save automations");
      }
    } catch (e: any) {
      showToast("error", e.message || "Network error while saving");
    } finally {
      setSaving(false);
    }
  };

  // Add Turf Slot
  const handleAddTurfSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSlotTime.trim()) {
      showToast("error", "Please provide a slot time (e.g. 06:00 PM - 07:00 PM)");
      return;
    }

    setAddingSlot(true);
    try {
      const res = await fetch("/api/turf/slots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pitchName: newPitchName.trim() || "Main Pitch (7v7)",
          slotTime: newSlotTime.trim(),
          label: newSlotLabel.trim() || "Standard Match",
          price: Number(newSlotPrice) || 1200
        })
      });

      const json = await res.json();
      if (json.success) {
        showToast("success", `⚽ Time Slot "${newSlotTime}" added to Turf arena!`);
        fetchTurfSlots();
      } else {
        showToast("error", json.error || "Failed to add turf slot");
      }
    } catch (e: any) {
      showToast("error", e.message || "Network error while adding slot");
    } finally {
      setAddingSlot(false);
    }
  };

  // Delete Turf Slot
  const handleDeleteTurfSlot = async (id: string, time: string) => {
    try {
      const res = await fetch(`/api/turf/slots?id=${id}`, { method: "DELETE" });
      const json = await res.json();
      if (json.success) {
        showToast("success", `Slot "${time}" removed.`);
        setTurfSlots(turfSlots.filter((s) => s._id !== id));
      } else {
        showToast("error", json.error || "Failed to delete slot");
      }
    } catch (e: any) {
      showToast("error", e.message || "Failed to delete slot");
    }
  };

  // Add Doctor
  const handleAddDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocName.trim()) {
      showToast("error", "Please enter doctor's name (e.g. Dr. Sarah)");
      return;
    }

    setAddingDoctor(true);
    try {
      const slotsArray = newDocSlots
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch("/api/clinic/doctors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newDocName.trim(),
          specialty: newDocSpecialty.trim() || "General Physician",
          timings: newDocTimings.trim() || "11:00 AM - 03:00 PM",
          timeSlots: slotsArray.length > 0 ? slotsArray : ["11:30 AM", "12:30 PM", "01:30 PM", "02:30 PM"],
          fee: Number(newDocFee) || 500
        })
      });

      const json = await res.json();
      if (json.success) {
        showToast("success", `🩺 ${newDocName} added to Clinic doctors!`);
        fetchDoctors();
      } else {
        showToast("error", json.error || "Failed to add doctor");
      }
    } catch (e: any) {
      showToast("error", e.message || "Network error while adding doctor");
    } finally {
      setAddingDoctor(false);
    }
  };

  // Delete Doctor
  const handleDeleteDoctor = async (id: string, name: string) => {
    try {
      const res = await fetch(`/api/clinic/doctors?id=${id}`, { method: "DELETE" });
      const json = await res.json();
      if (json.success) {
        showToast("success", `${name} removed from clinic.`);
        setDoctors(doctors.filter((d) => d._id !== id));
      } else {
        showToast("error", json.error || "Failed to delete doctor");
      }
    } catch (e: any) {
      showToast("error", e.message || "Failed to delete doctor");
    }
  };

  // Keyword rules handlers
  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTrigger.trim() || !newReply.trim()) return;

    const newRule: AutomationRule = {
      id: `rule_${Date.now()}`,
      trigger: newTrigger.trim(),
      replyText: newReply.trim(),
      enabled: true
    };

    setRules([...rules, newRule]);
    setNewTrigger("");
    setNewReply("");
    setShowAddRule(false);
    showToast("success", "New keyword condition added! Click 'Save All Changes' to apply.");
  };

  const handleDeleteRule = (id: string) => {
    setRules(rules.filter((r) => r.id !== id));
    showToast("success", "Rule removed. Click 'Save All Changes' to apply.");
  };

  const handleToggleRule = (id: string) => {
    setRules(rules.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)));
  };

  // Send real test message to WhatsApp
  const handleSendTestMessage = async () => {
    setTesting(true);
    setTestResult(null);

    try {
      const res = await fetch("/api/automations/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientPhone: testPhone,
          messageText: welcomeMessage || "👋 Test Message from Fixvil WhatsApp Automation!"
        })
      });

      const json = await res.json();
      if (json.success) {
        setTestResult({
          success: true,
          message: `✅ Message delivered to WhatsApp (${testPhone})! Check your phone right now.`
        });
      } else {
        setTestResult({
          success: false,
          message: `❌ Meta API Error: ${json.error || "Failed to send message. Please verify your Meta Access Token."}`
        });
      }
    } catch (e: any) {
      setTestResult({
        success: false,
        message: `❌ Network error: ${e.message}`
      });
    } finally {
      setTesting(false);
    }
  };

  // Simulate inbound message or button click
  const handleSimulateAction = async (actionText: string, buttonId?: string) => {
    setSimulating(true);
    setSimulateResult(null);

    try {
      const res = await fetch("/api/diagnostic/simulate-webhook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderPhone: testPhone || "918943139694",
          text: actionText,
          buttonId: buttonId || undefined
        })
      });

      const json = await res.json();
      if (json.success) {
        const reply = json.webhookResult?.reply || "Webhook response received";
        setSimulateResult({
          success: true,
          message: `✅ Bot successfully replied to "${actionText}":\n\n${reply}`,
          details: json.webhookResult
        });
      } else {
        setSimulateResult({
          success: false,
          message: `❌ Webhook simulation error: ${json.error}`
        });
      }
    } catch (e: any) {
      setSimulateResult({
        success: false,
        message: `❌ Network error: ${e.message}`
      });
    } finally {
      setSimulating(false);
    }
  };

  const handleLinkWaba = async () => {
    setLinkingWaba(true);
    try {
      const res = await fetch("/api/whatsapp/subscribe-waba", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: "123456" })
      });
      const json = await res.json();
      if (json.success) {
        showToast("success", "✅ Meta WABA successfully linked to Webhook!");
      } else {
        showToast("error", json.error || "Failed to link WABA. Check Access Token.");
      }
    } catch (e: any) {
      showToast("error", e.message || "Failed to call subscribe API");
    } finally {
      setLinkingWaba(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 font-sans pb-20">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          className={`fixed top-6 right-6 z-50 px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 border text-xs font-bold animate-in fade-in slide-in-from-top-2 ${
            toastMessage.type === "success"
              ? "bg-slate-900 text-emerald-400 border-slate-700"
              : "bg-rose-950 text-rose-300 border-rose-800"
          }`}
        >
          {toastMessage.type === "success" ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-400" />
          )}
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Main Top Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-black text-slate-900">WhatsApp Automation &amp; Booking Engine</h1>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
              Starter Plan (₹899)
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Easily manage Turf match slots, Clinic doctors &amp; consultation hours, automated replies, and conflict prevention.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl text-xs font-bold">
            <span className="text-slate-500">Bot Engine:</span>
            <button
              type="button"
              onClick={() => setAutomationActive(!automationActive)}
              className="flex items-center gap-1.5 text-xs font-bold"
            >
              {automationActive ? (
                <span className="text-emerald-600 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  Active &amp; Replying
                </span>
              ) : (
                <span className="text-slate-400">Paused</span>
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={handleSaveAll}
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 bg-[#009b5a] hover:bg-[#00854d] text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-500/20 transition-all disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "Saving..." : "Save All Changes"}</span>
          </button>
        </div>
      </div>

      {/* WhatsApp Connected Phone Strip */}
      <div className="bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-slate-50 p-4 rounded-2xl border border-emerald-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#25D366] text-white flex items-center justify-center font-bold shadow-sm">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-900">
                WhatsApp: {whatsappInfo?.phone || "8943139694"}
              </span>
              <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                Phone ID: {whatsappInfo?.phoneNumberId || "1390548524140017"}
              </span>
              <span className="text-[10px] font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
                Double Ticks Active
              </span>
            </div>
            <p className="text-[11px] text-slate-600 mt-0.5">
              Meta Cloud API is connected. Incoming &quot;hi&quot; replies automatically with booking options.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowTokenInput(!showTokenInput)}
            className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl text-xs font-bold text-slate-700 transition-all"
          >
            {showTokenInput ? "Cancel" : "Update Meta Token"}
          </button>
          <button
            type="button"
            onClick={handleLinkWaba}
            disabled={linkingWaba}
            className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 disabled:opacity-50 shadow-sm"
            title="Registers Phone ID 1390548524140017 with Meta Cloud API and activates double ticks"
          >
            <Zap className="w-3.5 h-3.5 text-yellow-300" />
            <span>{linkingWaba ? "Activating..." : "Activate Double Ticks & Link WABA"}</span>
          </button>
        </div>
      </div>

      {/* Meta Token Drawer */}
      {showTokenInput && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-800">
              Paste Meta Permanent Access Token:
            </label>
            <span className="text-[11px] text-slate-500">
              (From developers.facebook.com &gt; WhatsApp &gt; API Setup)
            </span>
          </div>
          <div className="flex gap-2">
            <input
              type="password"
              value={accessTokenInput}
              onChange={(e) => setAccessTokenInput(e.target.value)}
              placeholder="Bearer EAABwz..."
              className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="button"
              onClick={handleSaveAll}
              disabled={saving || !accessTokenInput.trim()}
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl disabled:opacity-50"
            >
              Save Token
            </button>
          </div>
        </div>
      )}

      {/* 4 Clean Navigation Tabs - Super Simple for Any Age */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 bg-slate-200/60 p-1.5 rounded-2xl border border-slate-200">
        <button
          type="button"
          onClick={() => setActiveTab("turf")}
          className={`py-3 px-4 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 ${
            activeTab === "turf"
              ? "bg-white text-emerald-700 shadow-sm border border-slate-200"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Trophy className="w-4 h-4 text-emerald-600" />
          <span>⚽ Turf Time Slots</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-100 text-emerald-800">
            {turfSlots.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("clinic")}
          className={`py-3 px-4 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 ${
            activeTab === "clinic"
              ? "bg-white text-blue-700 shadow-sm border border-slate-200"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Stethoscope className="w-4 h-4 text-blue-600" />
          <span>🩺 Clinic Doctors</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-blue-100 text-blue-800">
            {doctors.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("messages")}
          className={`py-3 px-4 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 ${
            activeTab === "messages"
              ? "bg-white text-indigo-700 shadow-sm border border-slate-200"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <MessageSquare className="w-4 h-4 text-indigo-600" />
          <span>💬 Reply Messages</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("test")}
          className={`py-3 px-4 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 ${
            activeTab === "test"
              ? "bg-white text-amber-700 shadow-sm border border-slate-200"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Zap className="w-4 h-4 text-amber-500" />
          <span>🧪 Live Bot Test</span>
        </button>
      </div>

      {/* ============================================================ */}
      {/* TAB 1: ⚽ TURF TIME SLOTS MANAGEMENT                        */}
      {/* ============================================================ */}
      {activeTab === "turf" && (
        <div className="space-y-6">
          {/* Explanation Banner */}
          <div className="bg-emerald-50 border border-emerald-200 p-5 rounded-3xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-extrabold text-emerald-950 text-sm flex items-center gap-2">
                <Trophy className="w-4.5 h-4.5 text-emerald-700" />
                Turf Slot Booking Engine &amp; 30-Minute Reminder
              </h3>
              <p className="text-xs text-emerald-800 leading-relaxed">
                Add your turf match hours below. When a customer books a slot (e.g. <strong>06:00 PM - 07:00 PM</strong>),
                Fixvil automatically <strong>hides that slot for other players</strong> today so no double-booking can happen!
                The bot immediately sends: <em>&quot;Thanks for booking! We will remind you 30 minutes before your match! ⚽🔥&quot;</em>
              </p>
            </div>
            <div className="px-3.5 py-1.5 bg-white border border-emerald-200 rounded-xl text-xs font-extrabold text-emerald-800 shrink-0">
              🛡️ Concurrency Protected
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Form to Add New Slot */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                  <Plus className="w-4 h-4 text-emerald-600" /> Add New Turf Time Slot
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Set pitch, start &amp; end time, and price.
                </p>
              </div>

              <form onSubmit={handleAddTurfSlot} className="space-y-3.5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Pitch / Ground Name:
                  </label>
                  <input
                    type="text"
                    required
                    value={newPitchName}
                    onChange={(e) => setNewPitchName(e.target.value)}
                    placeholder="e.g. Main Pitch (7v7) or Pitch 2 (5v5)"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Match Time Slot (Start - End):
                  </label>
                  <input
                    type="text"
                    required
                    value={newSlotTime}
                    onChange={(e) => setNewSlotTime(e.target.value)}
                    placeholder="e.g. 06:00 PM - 07:00 PM"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />

                  {/* Quick-Pick Chips */}
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {[
                      "06:00 PM - 07:00 PM",
                      "07:00 PM - 08:00 PM",
                      "08:00 PM - 09:00 PM",
                      "09:00 PM - 10:00 PM",
                      "10:00 PM - 11:00 PM"
                    ].map((timeChip) => (
                      <button
                        key={timeChip}
                        type="button"
                        onClick={() => setNewSlotTime(timeChip)}
                        className="px-2 py-1 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 rounded-lg text-[10px] font-semibold text-slate-600 transition-colors"
                      >
                        {timeChip.split(" - ")[0]}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Slot Label:
                    </label>
                    <input
                      type="text"
                      value={newSlotLabel}
                      onChange={(e) => setNewSlotLabel(e.target.value)}
                      placeholder="e.g. Evening Match"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Price (₹ / hr):
                    </label>
                    <input
                      type="number"
                      required
                      value={newSlotPrice}
                      onChange={(e) => setNewSlotPrice(e.target.value)}
                      placeholder="1200"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={addingSlot}
                  className="w-full py-3 bg-[#009b5a] hover:bg-[#00854d] text-white font-black text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50 pt-3"
                >
                  <Plus className="w-4 h-4" />
                  <span>{addingSlot ? "Adding Slot..." : "+ Add Turf Time Slot"}</span>
                </button>
              </form>
            </div>

            {/* Existing Slots List */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-sm">
                      Current Turf Time Slots ({turfSlots.length})
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      These are the slots your customers see when they message &quot;hi&quot; or click &quot;⚽ Book Turf Slot&quot;.
                    </p>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                    Auto-Hides When Booked
                  </span>
                </div>

                {loadingTurf ? (
                  <div className="py-10 text-center text-xs text-slate-400 font-semibold">
                    Loading turf slots...
                  </div>
                ) : turfSlots.length === 0 ? (
                  <div className="py-10 text-center text-xs text-slate-400">
                    No turf slots added yet. Add your first slot on the left!
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {turfSlots.map((slot) => (
                      <div
                        key={slot._id}
                        className="p-4 bg-slate-50 border border-slate-200/90 rounded-2xl flex flex-col justify-between hover:border-emerald-300 transition-all space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-[10px] font-extrabold text-emerald-700 uppercase tracking-wider block">
                              {slot.pitchName}
                            </span>
                            <h4 className="text-sm font-black text-slate-900 mt-0.5 flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-slate-500" />
                              {slot.slotTime}
                            </h4>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleDeleteTurfSlot(slot._id, slot.slotTime)}
                            title="Delete this slot"
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 text-xs">
                          <span className="px-2 py-0.5 bg-white border border-slate-200 rounded-md text-[10px] font-bold text-slate-600">
                            {slot.label}
                          </span>
                          <span className="text-xs font-black text-slate-900">
                            ₹{slot.price} <span className="text-[10px] text-slate-400 font-normal">/hr</span>
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Bot Confirmation Message Preview */}
              <div className="bg-slate-900 text-white p-5 rounded-3xl shadow-lg space-y-2 border border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold text-emerald-400 uppercase tracking-wider">
                    🤖 Live Bot Confirmation Message
                  </span>
                  <span className="text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800 px-2 py-0.5 rounded-full">
                    Sent Instantly on WhatsApp
                  </span>
                </div>
                <div className="p-3 bg-slate-800/80 rounded-xl text-xs font-mono text-slate-200 leading-relaxed">
                  🎉 *Thanks for booking!*<br />
                  🏟️ *Pitch:* Main Pitch (7v7)<br />
                  ⏰ *Slot:* 06:00 PM - 07:00 PM<br />
                  📅 *Date:* Today<br />
                  🔖 *Booking ID:* #TRF-4912<br />
                  🔔 *Thanks for booking! We will remind you 30 minutes before your match! ⚽🔥*
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 2: 🩺 CLINIC DOCTORS & CONSULTATION HOURS                */}
      {/* ============================================================ */}
      {activeTab === "clinic" && (
        <div className="space-y-6">
          {/* Explanation Banner */}
          <div className="bg-blue-50 border border-blue-200 p-5 rounded-3xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-extrabold text-blue-950 text-sm flex items-center gap-2">
                <Stethoscope className="w-4.5 h-4.5 text-blue-700" />
                Clinic Appointment Engine &amp; Doctor Hours
              </h3>
              <p className="text-xs text-blue-800 leading-relaxed">
                When a customer sends &quot;hi&quot;, the bot shows <strong>[🩺 Book Doctor]</strong> and <strong>[ℹ️ Clinic Enquiry]</strong>.
                When they select a doctor, the bot shows available consultation slots (e.g. <strong>11:00 AM - 03:00 PM</strong>) and
                <strong>hides slots already booked today</strong> so no two patients get the same slot!
                Bot confirms: <em>&quot;Your booking is confirmed! We will inform you before your appointment.&quot;</em>
              </p>
            </div>
            <div className="px-3.5 py-1.5 bg-white border border-blue-200 rounded-xl text-xs font-extrabold text-blue-800 shrink-0">
              🛡️ Slot Lock Active
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Form to Add Doctor */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                  <Plus className="w-4 h-4 text-blue-600" /> Add Doctor to Clinic
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Set doctor name, specialty, consultation hours, and fee.
                </p>
              </div>

              <form onSubmit={handleAddDoctor} className="space-y-3.5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Doctor Name:
                  </label>
                  <input
                    type="text"
                    required
                    value={newDocName}
                    onChange={(e) => setNewDocName(e.target.value)}
                    placeholder="e.g. Dr. Sarah"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Specialty / Department:
                  </label>
                  <input
                    type="text"
                    required
                    value={newDocSpecialty}
                    onChange={(e) => setNewDocSpecialty(e.target.value)}
                    placeholder="e.g. General Physician, Pediatrician, Cardiologist"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Consultation Hours (Working Timings):
                  </label>
                  <input
                    type="text"
                    required
                    value={newDocTimings}
                    onChange={(e) => setNewDocTimings(e.target.value)}
                    placeholder="e.g. 11:00 AM - 03:00 PM or 09:00 AM - 01:00 PM"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Consultation Fee (₹):
                  </label>
                  <input
                    type="number"
                    required
                    value={newDocFee}
                    onChange={(e) => setNewDocFee(e.target.value)}
                    placeholder="500"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Consultation Slots (comma separated):
                  </label>
                  <input
                    type="text"
                    required
                    value={newDocSlots}
                    onChange={(e) => setNewDocSlots(e.target.value)}
                    placeholder="11:30 AM, 12:30 PM, 01:30 PM, 02:30 PM"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={addingDoctor}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50 pt-3"
                >
                  <Plus className="w-4 h-4" />
                  <span>{addingDoctor ? "Adding Doctor..." : "+ Add Doctor to Clinic"}</span>
                </button>
              </form>
            </div>

            {/* Existing Doctors List */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-sm">
                      Active Clinic Doctors ({doctors.length})
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Available for patient bookings via WhatsApp.
                    </p>
                  </div>
                  <span className="text-[11px] font-bold text-blue-800 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
                    Excluded When Booked
                  </span>
                </div>

                {loadingDoctors ? (
                  <div className="py-10 text-center text-xs text-slate-400 font-semibold">
                    Loading clinic doctors...
                  </div>
                ) : doctors.length === 0 ? (
                  <div className="py-10 text-center text-xs text-slate-400">
                    No doctors added yet. Add a doctor on the left!
                  </div>
                ) : (
                  <div className="space-y-3">
                    {doctors.map((doc) => (
                      <div
                        key={doc._id}
                        className="p-4 bg-slate-50 border border-slate-200/90 rounded-2xl flex flex-col sm:flex-row sm:items-start justify-between gap-3 hover:border-blue-300 transition-all"
                      >
                        <div className="space-y-1.5 flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className="font-black text-slate-900 text-sm">{doc.name}</h4>
                            <span className="px-2 py-0.5 bg-blue-100 text-blue-800 rounded-md text-[10px] font-bold">
                              {doc.specialty}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                            <span className="flex items-center gap-1 font-semibold text-slate-700">
                              <Clock className="w-3.5 h-3.5 text-blue-600" />
                              Available: {doc.timings}
                            </span>
                            <span className="font-bold text-emerald-700">
                              Fee: ₹{doc.fee}
                            </span>
                          </div>

                          <div className="pt-1 flex flex-wrap gap-1.5">
                            {(doc.timeSlots || []).map((slot, sIdx) => (
                              <span
                                key={sIdx}
                                className="px-2 py-0.5 bg-white border border-slate-200 rounded-md text-[11px] font-mono font-semibold text-slate-800"
                              >
                                {slot}
                              </span>
                            ))}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeleteDoctor(doc._id, doc.name)}
                          title="Delete doctor"
                          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors self-start shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Bot Confirmation Preview */}
              <div className="bg-slate-900 text-white p-5 rounded-3xl shadow-lg space-y-2 border border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold text-blue-400 uppercase tracking-wider">
                    🤖 Clinic Booking Confirmation Message
                  </span>
                  <span className="text-[10px] font-bold bg-blue-950 text-blue-300 border border-blue-800 px-2 py-0.5 rounded-full">
                    Sent Instantly on WhatsApp
                  </span>
                </div>
                <div className="p-3 bg-slate-800/80 rounded-xl text-xs font-mono text-slate-200 leading-relaxed">
                  🎉 *Booking Confirmed!*<br />
                  📋 *Booking ID:* #CLN-8392<br />
                  🩺 *Doctor:* Dr. Sarah<br />
                  ⏰ *Time Slot:* 11:30 AM<br />
                  📅 *Date:* Today<br />
                  🔔 *Your booking is confirmed! We will inform you before your appointment.*
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 3: 💬 REPLY MESSAGES & AUTOMATION RULES                 */}
      {/* ============================================================ */}
      {activeTab === "messages" && (
        <div className="space-y-6">
          {/* Active Business Mode Selection */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-slate-900 text-sm">
                  Active WhatsApp Portal Mode
                </h3>
                <p className="text-[11px] text-slate-500">
                  Select which automated buttons appear when a customer sends &quot;hi&quot; or &quot;hello&quot;.
                </p>
              </div>
              <span className="text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1 rounded-xl">
                Current: {businessCategory.toUpperCase()}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <button
                type="button"
                onClick={() => setBusinessCategory("turf")}
                className={`p-4 rounded-2xl border text-left transition-all ${
                  businessCategory === "turf"
                    ? "bg-emerald-50 border-emerald-500 ring-2 ring-emerald-500/20"
                    : "bg-slate-50 border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center gap-2 font-black text-xs text-slate-900">
                  <Trophy className="w-4 h-4 text-emerald-600" />
                  <span>⚽ Turf Arena Mode</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Shows [Book Turf Slot], [Turf Rates], &amp; [Location].
                </p>
              </button>

              <button
                type="button"
                onClick={() => setBusinessCategory("clinic")}
                className={`p-4 rounded-2xl border text-left transition-all ${
                  businessCategory === "clinic"
                    ? "bg-blue-50 border-blue-500 ring-2 ring-blue-500/20"
                    : "bg-slate-50 border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center gap-2 font-black text-xs text-slate-900">
                  <Stethoscope className="w-4 h-4 text-blue-600" />
                  <span>🩺 Healthcare Clinic Mode</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Shows [Book Doctor], [Clinic Enquiry], &amp; [Timings].
                </p>
              </button>

              <button
                type="button"
                onClick={() => setBusinessCategory("both")}
                className={`p-4 rounded-2xl border text-left transition-all ${
                  businessCategory === "both"
                    ? "bg-purple-50 border-purple-500 ring-2 ring-purple-500/20"
                    : "bg-slate-50 border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center gap-2 font-black text-xs text-slate-900">
                  <Layers className="w-4 h-4 text-purple-600" />
                  <span>🌟 Both (Arena &amp; Clinic)</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Combined portal showing both Turf slots and Clinic appointments.
                </p>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Card 1: Welcome Greeting Message */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                    💬
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-sm">
                      Automated Welcome Reply
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Sent when customer messages &quot;hi&quot;, &quot;hello&quot;, &quot;start&quot;, or &quot;menu&quot;.
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <textarea
                  rows={4}
                  value={welcomeMessage}
                  onChange={(e) => setWelcomeMessage(e.target.value)}
                  placeholder="Type your automated welcome message here..."
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-800 leading-relaxed font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Tip: Keep it short and friendly. Interactive buttons are automatically added below your text!
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Fallback Message (When message isn&apos;t understood):
                </label>
                <input
                  type="text"
                  value={fallbackMessage}
                  onChange={(e) => setFallbackMessage(e.target.value)}
                  placeholder="Thanks for your message! Type 'hi' to see options."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>

            {/* Card 2: Keyword Automation Conditions */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                    ⚡
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-sm">
                      Keyword Condition Rules
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Instant replies when message contains specific words.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAddRule(!showAddRule)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-xl text-xs font-bold transition-all border border-emerald-200"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Condition</span>
                </button>
              </div>

              {showAddRule && (
                <form onSubmit={handleAddRule} className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-200 space-y-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Trigger Keywords (comma separated):
                    </label>
                    <input
                      type="text"
                      required
                      value={newTrigger}
                      onChange={(e) => setNewTrigger(e.target.value)}
                      placeholder="e.g. price, cost, rate, fee"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Automated Reply Text:
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={newReply}
                      onChange={(e) => setNewReply(e.target.value)}
                      placeholder="e.g. Turf rates start from ₹1000/hr. Clinic consultations start at ₹500."
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowAddRule(false)}
                      className="px-3 py-1.5 text-slate-500 text-xs font-bold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700"
                    >
                      Save Rule
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                {rules.map((rule, idx) => (
                  <div
                    key={rule.id || idx}
                    className={`p-3 rounded-2xl border transition-all flex items-start justify-between gap-3 ${
                      rule.enabled ? "bg-slate-50 border-slate-200" : "bg-slate-100 opacity-60"
                    }`}
                  >
                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex flex-wrap gap-1">
                        {rule.trigger.split(",").map((tag, tIdx) => (
                          <span
                            key={tIdx}
                            className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[10px] font-mono font-bold text-slate-800"
                          >
                            &quot;{tag.trim()}&quot;
                          </span>
                        ))}
                      </div>
                      <p className="text-xs text-slate-800 font-medium whitespace-pre-line leading-relaxed">
                        {rule.replyText}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleRule(rule.id)}
                        className="text-[10px] font-bold px-2 py-1 rounded-lg border bg-white text-slate-600"
                      >
                        {rule.enabled ? "Active" : "Off"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteRule(rule.id)}
                        className="p-1 text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 4: 🧪 LIVE BOT TEST CONSOLE                             */}
      {/* ============================================================ */}
      {activeTab === "test" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Card 1: Dispatch Test to WhatsApp Phone */}
          <div className="bg-slate-900 rounded-3xl p-6 text-white shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider block mb-1">
                  Test On Real WhatsApp Device
                </span>
                <h4 className="text-base font-extrabold text-white flex items-center gap-2">
                  <Zap className="w-5 h-5 text-emerald-400" /> Send Test Message
                </h4>
              </div>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Dispatches your automated welcome message directly to your phone via Meta Cloud API.
            </p>

            <div className="space-y-1.5 pt-1">
              <label className="block text-[11px] font-bold text-slate-300">
                Recipient WhatsApp Number:
              </label>
              <input
                type="tel"
                value={testPhone}
                onChange={(e) => setTestPhone(e.target.value)}
                placeholder="e.g. 8943139694 or 918943139694"
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-xs font-mono text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>

            <button
              type="button"
              disabled={testing || !testPhone.trim()}
              onClick={handleSendTestMessage}
              className="w-full py-3 bg-[#25D366] hover:bg-[#20b858] text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>{testing ? "Dispatching via Meta API..." : "Send Test to WhatsApp"}</span>
            </button>

            {testResult && (
              <div
                className={`p-3 rounded-xl text-xs font-medium border ${
                  testResult.success
                    ? "bg-emerald-950/80 border-emerald-800 text-emerald-300"
                    : "bg-rose-950/80 border-rose-800 text-rose-300"
                }`}
              >
                {testResult.message}
              </div>
            )}
          </div>

          {/* Card 2: Interactive Inbound Webhook Simulator */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider block mb-0.5">
                  Instant Simulation
                </span>
                <h4 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <Activity className="w-4.5 h-4.5 text-indigo-600" /> Simulate Bot Response
                </h4>
              </div>
              <span className="text-[10px] font-bold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full">
                No SMS Cost
              </span>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Test how the bot replies to different user messages and buttons instantly right here:
            </p>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                disabled={simulating}
                onClick={() => handleSimulateAction("hi")}
                className="p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 text-left transition-all"
              >
                💬 Send &quot;hi&quot;
              </button>

              <button
                type="button"
                disabled={simulating}
                onClick={() => handleSimulateAction("book doctor", "btn_clinic_appt")}
                className="p-3 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl text-xs font-bold text-blue-900 text-left transition-all"
              >
                🩺 Click &quot;Book Doctor&quot;
              </button>

              <button
                type="button"
                disabled={simulating}
                onClick={() => handleSimulateAction("book turf", "btn_turf_book")}
                className="p-3 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-900 text-left transition-all"
              >
                ⚽ Click &quot;Book Turf Slot&quot;
              </button>

              <button
                type="button"
                disabled={simulating}
                onClick={() => handleSimulateAction("rates", "btn_turf_rates")}
                className="p-3 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-xl text-xs font-bold text-amber-900 text-left transition-all"
              >
                💵 Click &quot;Turf Rates&quot;
              </button>
            </div>

            {simulateResult && (
              <div className="space-y-2 pt-2">
                <div
                  className={`p-4 rounded-2xl text-xs font-medium border whitespace-pre-line leading-relaxed ${
                    simulateResult.success
                      ? "bg-slate-900 text-slate-200 border-slate-800 font-mono"
                      : "bg-rose-50 border-rose-200 text-rose-800"
                  }`}
                >
                  {simulateResult.message}
                </div>
                {simulateResult.success && (
                  <Link
                    href="/dashboard/inbox"
                    className="text-xs font-bold text-emerald-700 hover:underline flex items-center gap-1 justify-center pt-1"
                  >
                    <span>View Conversation in Inbox</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
