"use client";

import React, { useState, useEffect } from "react";
import { 
  Settings, 
  Smartphone, 
  ShieldCheck, 
  CheckCircle2, 
  Key, 
  Package, 
  RotateCw, 
  Save,
  Building,
  Info
} from "lucide-react";

export default function SettingsPage() {
  const [businessData, setBusinessData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form fields
  const [businessName, setBusinessName] = useState("");
  const [category, setCategory] = useState("clinic");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [phoneNumberId, setPhoneNumberId] = useState("");
  const [wabaId, setWabaId] = useState("");

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/dashboard/stats");
      if (res.ok) {
        const json = await res.json();
        if (json.data) {
          setBusinessData(json.data);
          setBusinessName(json.data.businessName || "");
          setCategory(json.data.businessCategory || "clinic");
          setPhoneNumber(json.data.connectedWhatsApp?.phone || "");
          setPhoneNumberId(json.data.connectedWhatsApp?.phoneNumberId || "");
          setWabaId(json.data.connectedWhatsApp?.wabaId || "");
        }
      }
    } catch (e) {
      console.error("Error fetching settings:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessName,
          category,
          phoneNumber,
          phoneNumberId,
          wabaId
        })
      });

      if (res.ok) {
        showToast("WhatsApp connection and business settings updated successfully!");
        fetchSettings();
      }
    } catch (err) {
      console.error("Save settings error:", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 font-sans pb-16">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-slate-700 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span className="text-xs font-bold">{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Workspace &amp; WhatsApp Settings</h1>
        <p className="text-xs text-slate-500 mt-1">
          Manage your business identity, connected Meta WhatsApp IDs, and subscription plan limits.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Business & WhatsApp Credentials Form */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSave} className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-6">
            
            {/* Section 1: Business Identity */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Building className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-slate-900 text-sm">Business Identity</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Business / Brand Name
                  </label>
                  <input
                    type="text"
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="e.g. Sol Clinic or Soccer Point"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Category (Automation Flow)
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  >
                    <option value="clinic">🏥 Clinic (Doctor Appointments &amp; Consultations)</option>
                    <option value="turf">⚽ Turf (Pitch Slots &amp; 30-min Reminders)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Section 2: Connected WhatsApp Number & Meta IDs */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-5 h-5 text-emerald-600" />
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">Client WhatsApp Connection</h3>
                    <p className="text-[11px] text-slate-500">Your customers interact directly with these specific IDs.</p>
                  </div>
                </div>

                <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                  businessData?.connectedWhatsApp?.isConnected 
                    ? "bg-emerald-100 text-emerald-800 border border-emerald-300" 
                    : "bg-amber-100 text-amber-800 border border-amber-300"
                }`}>
                  {businessData?.connectedWhatsApp?.isConnected ? "🟢 Connected" : "🟡 Setup Pending"}
                </span>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Your WhatsApp Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="e.g. +91 98765 43210"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-mono"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">The public phone number your customers message.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Meta Phone Number ID
                    </label>
                    <input
                      type="text"
                      value={phoneNumberId}
                      onChange={(e) => setPhoneNumberId(e.target.value)}
                      placeholder="e.g. 104928374829102"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-mono"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">Unique ID assigned by Meta for your phone number.</p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      WhatsApp Business Account (WABA) ID
                    </label>
                    <input
                      type="text"
                      value={wabaId}
                      onChange={(e) => setWabaId(e.target.value)}
                      placeholder="e.g. 293847291039482"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-mono"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">Your Meta Business Account ID.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-3">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-500/20 transition-all disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? "Saving Changes..." : "Save Settings"}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right 1 Col: Active Plan & Privacy Isolation Card */}
        <div className="space-y-6">
          
          {/* Starter Plan Badge */}
          <div className="bg-slate-900 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1">Your Package</p>
                <h4 className="text-lg font-extrabold text-white flex items-center gap-2">
                  <Package className="w-4 h-4 text-emerald-400" /> Starter Plan
                </h4>
              </div>
              <span className="bg-emerald-500/20 text-emerald-400 text-xs font-bold px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                ₹899 / mo
              </span>
            </div>

            <div className="space-y-2.5 text-xs text-slate-300 pt-2 border-t border-slate-800">
              <div className="flex justify-between">
                <span>Contact Limit:</span>
                <strong className="text-white">2,000 Contacts</strong>
              </div>
              <div className="flex justify-between">
                <span>Free Messages:</span>
                <strong className="text-white">2,500 Messages</strong>
              </div>
              <div className="flex justify-between">
                <span>WhatsApp Numbers:</span>
                <strong className="text-white">1 Dedicated Number</strong>
              </div>
              <div className="flex justify-between">
                <span>Automations:</span>
                <strong className="text-emerald-400 font-bold capitalize">{category} Engine Active</strong>
              </div>
            </div>
          </div>

          {/* Privacy & ID Isolation Notice */}
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-3xl p-6 space-y-3">
            <div className="flex items-center gap-2 text-emerald-900 font-bold text-xs">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              <span>Multi-Tenant ID Isolation</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Fixvil uses your specific <strong>Phone Number ID</strong> to route incoming customer chats and dispatch automated replies.
            </p>
            <ul className="text-[11px] text-slate-600 space-y-1.5 list-disc pl-4">
              <li>Your customers receive messages from <strong>your number</strong>.</li>
              <li>Your contacts and bookings stay completely private to your workspace.</li>
              <li>The platform owner's number is never exposed to your customers.</li>
            </ul>
          </div>

        </div>

      </div>
    </div>
  );
}
