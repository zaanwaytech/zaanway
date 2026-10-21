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
  ExternalLink
} from "lucide-react";

interface AutomationRule {
  id: string;
  trigger: string;
  replyText: string;
  enabled: boolean;
}

export default function AutomationPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [linkingWaba, setLinkingWaba] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Automation state
  const [welcomeMessage, setWelcomeMessage] = useState("");
  const [fallbackMessage, setFallbackMessage] = useState("");
  const [rules, setRules] = useState<AutomationRule[]>([]);
  const [automationActive, setAutomationActive] = useState(true);
  const [whatsappInfo, setWhatsappInfo] = useState<any>(null);

  // Token update state
  const [accessTokenInput, setAccessTokenInput] = useState("");
  const [showTokenInput, setShowTokenInput] = useState(false);

  // Live Test State
  const [testPhone, setTestPhone] = useState("8943139694");
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [simulateResult, setSimulateResult] = useState<{ success: boolean; message: string } | null>(null);

  // New Rule Form State
  const [showAddRule, setShowAddRule] = useState(false);
  const [newTrigger, setNewTrigger] = useState("");
  const [newReply, setNewReply] = useState("");

  const showToast = (type: "success" | "error", text: string) => {
    setToastMessage({ type, text });
    setTimeout(() => setToastMessage(null), 4000);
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

  useEffect(() => {
    fetchAutomations();
  }, []);

  const handleSaveAll = async () => {
    setSaving(true);
    try {
      const payload: any = {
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
        showToast("success", "✅ Automation rules & messages saved successfully!");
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
    showToast("success", "New rule added! Click 'Save Changes' to apply.");
  };

  const handleDeleteRule = (id: string) => {
    setRules(rules.filter((r) => r.id !== id));
    showToast("success", "Rule removed. Click 'Save Changes' to apply.");
  };

  const handleToggleRule = (id: string) => {
    setRules(
      rules.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
    );
  };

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

  const handleSimulateWebhook = async () => {
    setSimulating(true);
    setSimulateResult(null);

    try {
      const res = await fetch("/api/diagnostic/simulate-webhook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderPhone: testPhone || "918943139694",
          text: "hi"
        })
      });

      const json = await res.json();
      if (json.success) {
        setSimulateResult({
          success: true,
          message: `✅ Webhook executed perfectly! Incoming 'hi' was processed and saved into your Inbox.`
        });
      } else {
        setSimulateResult({
          success: false,
          message: `❌ Webhook error: ${json.error}`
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
        showToast("success", "✅ Meta WABA successfully linked to Webhook! Incoming messages will now arrive.");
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
    <div className="max-w-6xl mx-auto space-y-6 font-sans pb-16">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div
          className={`fixed top-6 right-6 z-50 px-5 py-3.5 rounded-2xl shadow-xl flex items-center gap-3 border text-xs font-bold animate-in fade-in ${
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

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-black text-slate-900">WhatsApp Automation Engine</h1>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
              Starter Plan (₹899)
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Set your automated welcome reply for &quot;hi&quot;, customize keyword conditions, and test message delivery.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl text-xs font-bold">
            <span className="text-slate-600">Engine:</span>
            <button
              type="button"
              onClick={() => setAutomationActive(!automationActive)}
              className="flex items-center gap-1.5 text-xs font-bold"
            >
              {automationActive ? (
                <span className="text-emerald-600 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  Active (Auto-Replying)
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

      {/* WhatsApp Cloud API Status & Token Verification */}
      <div className="bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-slate-50 p-5 rounded-2xl border border-emerald-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#25D366] text-white flex items-center justify-center font-bold shadow-sm">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-900">
                Connected Number: {whatsappInfo?.phone || "8943139694"}
              </span>
              <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                Phone ID: {whatsappInfo?.phoneNumberId || "104928374829102"}
              </span>
            </div>
            <p className="text-[11px] text-slate-600 mt-0.5">
              {whatsappInfo?.hasToken ? (
                <span className="text-emerald-700 font-semibold">● Meta Access Token is active &amp; ready to dispatch replies.</span>
              ) : (
                <span className="text-amber-700 font-semibold">⚠️ Meta Access Token missing. Paste token below so your bot can reply to customers.</span>
              )}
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
            title="Subscribes your WABA so Meta sends incoming messages to Fixvil"
            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 disabled:opacity-50"
          >
            <Link2 className="w-3.5 h-3.5" />
            <span>{linkingWaba ? "Linking..." : "Link WABA to Webhook"}</span>
          </button>
        </div>
      </div>

      {/* Meta Token Input Drawer */}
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
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs disabled:opacity-50"
            >
              Save Token
            </button>
          </div>
        </div>
      )}

      {/* Main Automation Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Greeting Message & Conditions List */}
        <div className="lg:col-span-2 space-y-6">

          {/* CARD 1: Automated Greeting Message ("hi") */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                  💬
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-sm">
                    Automated Welcome Message (When Customer Sends &quot;hi&quot;)
                  </h3>
                  <p className="text-[11px] text-slate-500">Triggered on: &quot;hi&quot;, &quot;hello&quot;, &quot;hey&quot;, &quot;start&quot;, &quot;menu&quot;</p>
                </div>
              </div>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                Primary Bot Reply
              </span>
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
                Tip: Use WhatsApp markdown formatting like *bold* text and bullet points to keep replies clean.
              </p>
            </div>
          </div>

          {/* CARD 2: Keyword Automation Conditions */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                  ⚡
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-sm">
                    Automation Conditions (Keyword Triggers)
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    When incoming message contains specific keywords, bot replies instantly with these messages.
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

            {/* Add New Rule Form */}
            {showAddRule && (
              <form onSubmit={handleAddRule} className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-extrabold text-emerald-900">Create New Keyword Condition</h4>
                  <button type="button" onClick={() => setShowAddRule(false)} className="text-slate-400 text-xs font-bold">Cancel</button>
                </div>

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
                    placeholder="e.g. Our starter package is ₹899/month with 2,500 messages included."
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold shadow-xs hover:bg-emerald-700"
                  >
                    Add Condition Rule
                  </button>
                </div>
              </form>
            )}

            {/* Conditions List */}
            <div className="space-y-3">
              {rules.map((rule, idx) => (
                <div
                  key={rule.id || idx}
                  className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-start justify-between gap-3 ${
                    rule.enabled
                      ? "bg-slate-50 border-slate-200/90"
                      : "bg-slate-100/50 border-slate-200 opacity-60"
                  }`}
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                        When customer sends:
                      </span>
                      {rule.trigger.split(",").map((tag, tIdx) => (
                        <span
                          key={tIdx}
                          className="px-2 py-0.5 bg-white border border-slate-200 rounded-md text-[11px] font-mono font-bold text-slate-800"
                        >
                          &quot;{tag.trim()}&quot;
                        </span>
                      ))}
                    </div>

                    <div className="pt-1">
                      <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block mb-0.5">
                        Bot Replies:
                      </span>
                      <p className="text-xs text-slate-800 font-medium whitespace-pre-line leading-relaxed">
                        {rule.replyText}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 sm:pt-0 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleRule(rule.id)}
                      className="text-xs font-bold px-2 py-1 rounded-lg border bg-white hover:bg-slate-50 text-slate-600"
                    >
                      {rule.enabled ? "Enabled" : "Disabled"}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteRule(rule.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      title="Delete rule"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Fallback Message Setting */}
            <div className="pt-4 border-t border-slate-100">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Fallback Message (When no keyword matches):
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
        </div>

        {/* Right 1 Col: Live Test & Verification Console */}
        <div className="space-y-6">

          {/* Test WhatsApp Bot on Phone Card */}
          <div className="bg-slate-900 rounded-3xl p-6 text-white shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider block mb-1">
                  Step 1: Test Outgoing Reply
                </span>
                <h4 className="text-lg font-extrabold text-white flex items-center gap-2">
                  <Zap className="w-5 h-5 text-emerald-400" /> Send WhatsApp Test
                </h4>
              </div>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Dispatches your automated welcome message directly to your phone via Meta Cloud API.
            </p>

            <div className="space-y-2 pt-1">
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
              <span>{testing ? "Dispatching via Meta API..." : "Send Test Message to WhatsApp"}</span>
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

          {/* Simulate Inbound Webhook Test Card */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider block mb-1">
                  Step 2: Test Inbound Webhook
                </span>
                <h4 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <Activity className="w-4.5 h-4.5 text-indigo-600" /> Simulate &quot;Hi&quot; Message
                </h4>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Simulates receiving an incoming message from a customer. This verifies that Fixvil creates the conversation in your Inbox and replies automatically.
            </p>

            <button
              type="button"
              disabled={simulating}
              onClick={handleSimulateWebhook}
              className="w-full py-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span>{simulating ? "Processing Webhook..." : "Simulate Customer 'Hi' Message"}</span>
            </button>

            {simulateResult && (
              <div className="space-y-2">
                <div
                  className={`p-3 rounded-xl text-xs font-medium border ${
                    simulateResult.success
                      ? "bg-emerald-50 border-emerald-200 text-emerald-800"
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
                    <span>View in Live Inbox</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            )}
          </div>

          {/* Quick Setup Checklist */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3.5">
            <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" /> Webhook Setup Checklist
            </h4>

            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Phone: <strong>{whatsappInfo?.phone || "8943139694"}</strong> (Double Ticks Active)</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Webhook URL: <code>https://fixvil.com/api/webhook</code></span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Verify Token: <code>fixvil123</code></span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Subscribed field: <strong>messages</strong> in Meta</span>
              </div>
            </div>

            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-900 leading-relaxed">
              👉 <strong>Critical:</strong> In Meta Developer Dashboard under <strong>WhatsApp &gt; Configuration</strong>, make sure you clicked <strong>Manage</strong> next to Webhook fields and checked <strong>messages</strong>!
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
