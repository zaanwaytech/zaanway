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
  Info,
  Trash2
} from "lucide-react";

export default function SettingsPage() {
  const [businessData, setBusinessData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form fields
  const [businessName, setBusinessName] = useState("");
  const [category, setCategory] = useState("clinic");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [phoneNumberId, setPhoneNumberId] = useState("");
  const [wabaId, setWabaId] = useState("");
  const [accessToken, setAccessToken] = useState("");

  // Categories list matching onboarding
  const DEFAULT_CATEGORIES = [
    { id: "turf", icon: "⚽", label: "Turf & Sports" },
    { id: "clinic", icon: "🏥", label: "Clinic & Healthcare" },
    { id: "ecommerce", icon: "🛍️", label: "E-Commerce & Retail" },
    { id: "institutions", icon: "🎓", label: "Institutions & Education" },
    { id: "restaurant", icon: "🍽️", label: "Restaurant & Food" },
    { id: "realestate", icon: "🏢", label: "Real Estate & Property" },
    { id: "both", icon: "🔄", label: "Both (Clinic & Turf)" },
    { id: "other", icon: "✨", label: "Other Businesses" }
  ];
  const [categoriesList, setCategoriesList] = useState(DEFAULT_CATEGORIES);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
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

    // Fetch dynamic and custom categories
    async function loadCategories() {
      try {
        const res = await fetch("/api/categories");
        if (res.ok) {
          const json = await res.json();
          if (json.data && Array.isArray(json.data) && json.data.length > 0) {
            const fetched = json.data.map((c: any) => ({
              id: c.slug || c.id,
              icon: c.icon || "✨",
              label: c.label
            }));
            const fetchedIds = new Set(fetched.map((c: any) => c.id));
            const merged = [...fetched];
            DEFAULT_CATEGORIES.forEach((def) => {
              if (!fetchedIds.has(def.id)) {
                merged.push(def);
              }
            });
            setCategoriesList(merged);
          }
        }
      } catch (err) {
        console.error("Failed to load categories:", err);
      }
    }
    loadCategories();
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
          wabaId,
          accessToken,
          pin: "123456"
        })
      });

      if (res.ok) {
        try {
          localStorage.setItem("fixvil_business_category", category);
          if (businessName) localStorage.setItem("fixvil_business_name", businessName);
          document.cookie = `fixvil_category=${encodeURIComponent(category)}; path=/; max-age=31536000`;
          window.dispatchEvent(new Event("storage"));
        } catch (_) {}
        showToast("WhatsApp connection and business settings updated successfully!");
        fetchSettings();
      }
    } catch (err) {
      console.error("Save settings error:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleDisconnect = async () => {
    if (!confirm("Are you sure you want to disconnect this WhatsApp number? Automations will be paused.")) return;
    setDisconnecting(true);
    try {
      const res = await fetch("/api/dashboard/whatsapp/disconnect", { method: "POST" });
      if (res.ok) {
        showToast("WhatsApp disconnected successfully.");
        setPhoneNumber("");
        setPhoneNumberId("");
        setWabaId("");
        fetchSettings();
      }
    } catch (e) {
      console.error("Disconnect error:", e);
    } finally {
      setDisconnecting(false);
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
                    Business Name
                  </label>
                  <input
                    type="text"
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="e.g. City Health Clinic or Turf Arena"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Industry Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800"
                  >
                    {categoriesList.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.icon} {cat.label}
                      </option>
                    ))}
                  </select>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Select your category matching your business type or onboarding setup.
                  </p>
                </div>
              </div>
            </div>

            {/* Section 2: Connected WhatsApp Account (Client Credentials) */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-5 h-5 text-emerald-600" />
                  <h3 className="font-bold text-slate-900 text-sm">Client WhatsApp Account Credentials</h3>
                </div>
                <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full border border-emerald-100">
                  Starter Plan (₹899)
                </span>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Connected WhatsApp Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="e.g. +91 8943139694"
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

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Meta Access Token
                  </label>
                  <input
                    type="password"
                    value={accessToken}
                    onChange={(e) => setAccessToken(e.target.value)}
                    placeholder="Paste permanent Meta System User token (starts with EAA...)"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-mono"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Required for sending automated replies, bookings, and reminders.</p>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              {(phoneNumberId || phoneNumber || wabaId) ? (
                <button
                  type="button"
                  onClick={handleDisconnect}
                  disabled={disconnecting}
                  className="text-xs font-bold text-rose-600 hover:text-rose-700 hover:underline flex items-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{disconnecting ? "Disconnecting..." : "Disconnect WhatsApp Number"}</span>
                </button>
              ) : (
                <div />
              )}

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
          <div className="bg-emerald-50/80 border border-emerald-200/90 rounded-3xl p-6 text-slate-900 shadow-sm relative overflow-hidden space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-emerald-800 text-[10px] font-bold uppercase tracking-wider mb-1">Your Package</p>
                <h4 className="text-lg font-extrabold text-slate-950 flex items-center gap-2">
                  <Package className="w-4 h-4 text-emerald-700" /> Starter Plan
                </h4>
              </div>
              <span className="bg-emerald-100 text-emerald-900 text-xs font-bold px-2.5 py-0.5 rounded-full border border-emerald-300">
                ₹899 / mo
              </span>
            </div>

            <div className="space-y-2.5 text-xs text-slate-700 pt-2 border-t border-emerald-200/70">
              <div className="flex justify-between">
                <span className="font-medium text-slate-700">Contact Limit:</span>
                <strong className="text-slate-950 font-bold">2,000 Contacts</strong>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-slate-700">Free Messages:</span>
                <strong className="text-slate-950 font-bold">2,500 Messages</strong>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-slate-700">WhatsApp Numbers:</span>
                <strong className="text-slate-950 font-bold">1 Dedicated Number</strong>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-slate-700">Automations:</span>
                <strong className="text-emerald-800 font-bold capitalize">{category} Engine Active</strong>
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
