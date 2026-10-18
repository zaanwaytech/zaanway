"use client";

import React, { useState, useEffect } from "react";
import {
  Plus,
  Edit3,
  Trash2,
  Bot,
  X,
  Zap,
  MessageSquare,
  CheckCircle2,
  Send,
  Sparkles,
  Smartphone,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Check,
  CornerDownRight,
  HelpCircle
} from "lucide-react";

export interface InteractiveButton {
  id: string;
  title: string;
  response: string; // Dynamic response sent when this specific button is clicked!
}

export interface AutomationRule {
  id: string;
  name: string;
  status: "Active" | "Paused";
  created: string;
  triggerType: "keyword" | "button_click";
  matchingMode: "exact" | "contains" | "starts_with";
  keyword: string;
  actionType: "interactive_buttons" | "text_reply";
  replyMessage: string;
  buttons: InteractiveButton[];
}

const DEFAULT_RULES: AutomationRule[] = [
  {
    id: "rule_1",
    name: "Customer Welcome & Interactive Buttons",
    status: "Active",
    created: "Today",
    triggerType: "keyword",
    matchingMode: "exact",
    keyword: "hi",
    actionType: "interactive_buttons",
    replyMessage: "Welcome to Soccer Point! ⚽ Please select one of these options to get started:",
    buttons: [
      {
        id: "btn_turf_book",
        title: "Turf Book",
        response: "Great! 🏟️ To book your turf slot, please reply with your preferred date, hour, and turf type (5-a-side or 7-a-side). Our booking manager will confirm immediately!"
      },
      {
        id: "btn_available_slots",
        title: "Available Slots",
        response: "📅 Today's available slots:\n• 06:00 AM - 09:00 AM (Morning)\n• 04:00 PM - 07:00 PM (Evening)\n• 09:00 PM - 12:00 AM (Night Floodlight)\n\nReply with your slot time to reserve now!"
      },
      {
        id: "btn_timings",
        title: "Start & End Time",
        response: "⏰ Soccer Point Working Hours:\nOpen every day from 06:00 AM to 12:00 Midnight.\n📍 Location: Soccer Point Sports Arena."
      }
    ]
  }
];

export default function AutomationPage() {
  const [rules, setRules] = useState<AutomationRule[]>(DEFAULT_RULES);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSimulatorOpen, setIsSimulatorOpen] = useState(false);
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [expandedRuleId, setExpandedRuleId] = useState<string | null>("rule_1");

  // Form state for creating / editing
  const [formName, setFormName] = useState("");
  const [formTriggerType, setFormTriggerType] = useState<"keyword" | "button_click">("keyword");
  const [formMatchingMode, setFormMatchingMode] = useState<"exact" | "contains" | "starts_with">("exact");
  const [formKeyword, setFormKeyword] = useState("");
  const [formActionType, setFormActionType] = useState<"interactive_buttons" | "text_reply">("interactive_buttons");
  const [formReplyMessage, setFormReplyMessage] = useState("");
  const [formButtons, setFormButtons] = useState<InteractiveButton[]>([
    {
      id: "btn_1",
      title: "Turf Book",
      response: "Great! 🏟️ To book your turf slot, please reply with your date and time."
    },
    {
      id: "btn_2",
      title: "Available Slots",
      response: "📅 Available slots today: 6 AM - 9 AM, 4 PM - 7 PM, 9 PM - 12 AM."
    },
    {
      id: "btn_3",
      title: "Start & End Time",
      response: "⏰ Open every day from 6:00 AM to 12:00 Midnight."
    }
  ]);

  // Simulator chat state
  const [chatMessages, setChatMessages] = useState<Array<{ sender: "user" | "bot"; text: string; buttons?: InteractiveButton[]; time: string }>>([
    {
      sender: "bot",
      text: "👋 Welcome to Fixvil WhatsApp Engine! Type 'hi' or click quick buttons to test your customized workflow.",
      time: "Just now"
    }
  ]);
  const [simulatorInput, setSimulatorInput] = useState("");

  // Load from API / localStorage
  useEffect(() => {
    async function loadAutomations() {
      try {
        const res = await fetch("/api/automations");
        if (res.ok) {
          const json = await res.json();
          if (json.data && Array.isArray(json.data) && json.data.length > 0) {
            setRules(json.data);
            return;
          }
        }
      } catch (e) {
        console.warn("Failed fetching from /api/automations, falling back to local storage");
      }

      const stored = localStorage.getItem("fixvil_automations");
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setRules(parsed);
          }
        } catch {}
      }
    }
    loadAutomations();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const persistRules = async (newRules: AutomationRule[]) => {
    setRules(newRules);
    localStorage.setItem("fixvil_automations", JSON.stringify(newRules));
    try {
      await fetch("/api/automations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bulk: true, automations: newRules })
      });
    } catch (e) {
      console.error("Failed to sync automations to server:", e);
    }
  };

  // Toggle Active/Paused
  const handleToggleStatus = (id: string) => {
    const updated = rules.map((r) => {
      if (r.id === id) {
        const newStatus: "Active" | "Paused" = r.status === "Active" ? "Paused" : "Active";
        return { ...r, status: newStatus };
      }
      return r;
    });
    persistRules(updated);
    showToast("Rule status updated");
  };

  // Delete Rule
  const handleDeleteRule = async (id: string) => {
    if (confirm("Are you sure you want to delete this automation rule?")) {
      const updated = rules.filter((r) => r.id !== id);
      persistRules(updated);
      showToast("Automation deleted");
    }
  };

  // Open Create Modal
  const openCreateModal = () => {
    setEditingRuleId(null);
    setFormName("New Interactive Buttons Flow");
    setFormTriggerType("keyword");
    setFormMatchingMode("exact");
    setFormKeyword("hi");
    setFormActionType("interactive_buttons");
    setFormReplyMessage("Welcome! Please select one of these options to get started:");
    setFormButtons([
      {
        id: `btn_${Date.now()}_1`,
        title: "Turf Book",
        response: "Great! 🏟️ To book your slot, reply with your preferred date and time."
      },
      {
        id: `btn_${Date.now()}_2`,
        title: "Available Slots",
        response: "📅 Available slots today: 6 AM - 9 AM, 4 PM - 7 PM, 9 PM - 12 AM."
      },
      {
        id: `btn_${Date.now()}_3`,
        title: "Start & End Time",
        response: "⏰ Working hours: Open every day from 6:00 AM to 12:00 Midnight."
      }
    ]);
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (rule: AutomationRule) => {
    setEditingRuleId(rule.id);
    setFormName(rule.name);
    setFormTriggerType(rule.triggerType);
    setFormMatchingMode(rule.matchingMode);
    setFormKeyword(rule.keyword);
    setFormActionType(rule.actionType);
    setFormReplyMessage(rule.replyMessage);
    setFormButtons(
      rule.buttons && rule.buttons.length > 0
        ? rule.buttons.map((b) => ({
            id: b.id || `btn_${Date.now()}_${Math.random()}`,
            title: b.title || "Button",
            response: b.response || "Thanks for selecting this option!"
          }))
        : [
            {
              id: `btn_${Date.now()}`,
              title: "Turf Book",
              response: "Great! To book your slot, please reply with your preferred date and time."
            }
          ]
    );
    setIsModalOpen(true);
  };

  // Button management inside modal
  const handleAddButton = () => {
    if (formButtons.length >= 3) return;
    const newId = `btn_${Date.now()}`;
    const nextTitle =
      formButtons.length === 0 ? "Turf Book" : formButtons.length === 1 ? "Available Slots" : "Start & End Time";
    const nextResponse =
      formButtons.length === 0
        ? "To book your slot, please reply with your date and time."
        : formButtons.length === 1
        ? "Our available slots today are 6-9 AM, 4-7 PM, and 9-12 AM."
        : "Working hours are 6:00 AM to 12:00 Midnight daily.";

    setFormButtons([...formButtons, { id: newId, title: nextTitle, response: nextResponse }]);
  };

  const handleUpdateButton = (index: number, field: "title" | "response", val: string) => {
    const updated = [...formButtons];
    if (field === "title") {
      // WhatsApp interactive quick replies max 20 chars
      updated[index] = { ...updated[index], title: val.slice(0, 20) };
    } else {
      updated[index] = { ...updated[index], response: val };
    }
    setFormButtons(updated);
  };

  const handleRemoveButton = (index: number) => {
    setFormButtons(formButtons.filter((_, i) => i !== index));
  };

  // Save Modal Form
  const handleSaveAutomation = async () => {
    if (!formKeyword.trim()) {
      alert("Please enter a trigger keyword (e.g. 'hi').");
      return;
    }
    if (!formReplyMessage.trim()) {
      alert("Please enter a welcome reply message.");
      return;
    }
    if (formActionType === "interactive_buttons" && formButtons.length === 0) {
      alert("Please add at least one interactive button.");
      return;
    }

    const savedRule: AutomationRule = {
      id: editingRuleId || `rule_${Date.now()}`,
      name: formName.trim() || "Untitled Automation",
      status: "Active",
      created: editingRuleId ? (rules.find((r) => r.id === editingRuleId)?.created || "Today") : "Today",
      triggerType: formTriggerType,
      matchingMode: formMatchingMode,
      keyword: formKeyword.trim(),
      actionType: formActionType,
      replyMessage: formReplyMessage.trim(),
      buttons:
        formActionType === "interactive_buttons"
          ? formButtons.slice(0, 3).map((b, i) => ({
              id: b.id || `btn_${i}`,
              title: b.title.trim() || `Option ${i + 1}`,
              response: b.response.trim() || `You selected ${b.title}`
            }))
          : []
    };

    let updatedRules: AutomationRule[];
    if (editingRuleId) {
      updatedRules = rules.map((r) => (r.id === editingRuleId ? savedRule : r));
    } else {
      updatedRules = [savedRule, ...rules];
    }

    await persistRules(updatedRules);
    setIsModalOpen(false);
    showToast(editingRuleId ? "Automation & buttons updated successfully!" : "New automation created successfully!");
  };

  // Preset Template Loader
  const applyPreset = (type: "turf" | "clinic") => {
    if (type === "turf") {
      setFormName("Soccer Point Turf Auto-Menu");
      setFormTriggerType("keyword");
      setFormMatchingMode("exact");
      setFormKeyword("hi");
      setFormActionType("interactive_buttons");
      setFormReplyMessage("Welcome to Soccer Point! ⚽ Please select one of these options to get started:");
      setFormButtons([
        {
          id: "btn_turf_book",
          title: "Turf Book",
          response: "Great! 🏟️ To book your turf slot, reply with your preferred date, hour, and turf type (5-a-side or 7-a-side)."
        },
        {
          id: "btn_available_slots",
          title: "Available Slots",
          response: "📅 Today's available slots:\n• 06:00 AM - 09:00 AM (Morning)\n• 04:00 PM - 07:00 PM (Evening)\n• 09:00 PM - 12:00 AM (Night Floodlight)"
        },
        {
          id: "btn_timings",
          title: "Start & End Time",
          response: "⏰ Working Hours: Open 7 days a week from 06:00 AM to 12:00 Midnight. Location: Soccer Point Arena."
        }
      ]);
    } else if (type === "clinic") {
      setFormName("Medical Clinic Welcome Flow");
      setFormTriggerType("keyword");
      setFormMatchingMode("exact");
      setFormKeyword("hi");
      setFormActionType("interactive_buttons");
      setFormReplyMessage("Welcome to City Care Clinic! 🏥 How can we assist you today? Please choose an option:");
      setFormButtons([
        {
          id: "btn_apt",
          title: "Book Appointment",
          response: "🩺 To book an appointment, please send: Patient Name, Age, Preferred Doctor, and Date."
        },
        {
          id: "btn_doc",
          title: "Doctor Timings",
          response: "👨‍⚕️ Doctors Schedule:\n• General Physician: 9 AM - 2 PM\n• Pediatrician: 3 PM - 7 PM\n• Orthopedic: 5 PM - 9 PM"
        },
        {
          id: "btn_loc",
          title: "Clinic Location",
          response: "📍 City Care Clinic is located at Main Street, Block 4. Google Maps: https://maps.google.com"
        }
      ]);
    }
  };

  // WhatsApp Simulator Engine
  const sendSimulatorMessage = (textToSend?: string) => {
    const raw = textToSend || simulatorInput;
    if (!raw.trim()) return;

    const userText = raw.trim();
    const timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    // Append user message
    const updatedChat = [
      ...chatMessages,
      { sender: "user" as const, text: userText, time: timeStr }
    ];
    setChatMessages(updatedChat);
    if (!textToSend) setSimulatorInput("");

    // Simulate Bot response based on active rules
    setTimeout(() => {
      const normalized = userText.toLowerCase();

      // 1. Check if user clicked or typed any button's title in any active rule
      let matchedButtonResponse: string | null = null;
      for (const rule of rules) {
        if (rule.status !== "Active") continue;
        if (Array.isArray(rule.buttons)) {
          for (const btn of rule.buttons) {
            if (btn.title.toLowerCase() === normalized || btn.id.toLowerCase() === normalized) {
              matchedButtonResponse = btn.response || `You selected ${btn.title}`;
              break;
            }
          }
        }
        if (matchedButtonResponse) break;
      }

      const botTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

      if (matchedButtonResponse) {
        setChatMessages((prev) => [
          ...prev,
          {
            sender: "bot",
            text: matchedButtonResponse!,
            time: botTime
          }
        ]);
        return;
      }

      // 2. Check if user message matches any trigger keyword
      const matchedRule = rules.find((r) => {
        if (r.status !== "Active") return false;
        const k = r.keyword.toLowerCase();
        if (r.matchingMode === "exact") return k === normalized;
        if (r.matchingMode === "contains") return normalized.includes(k);
        if (r.matchingMode === "starts_with") return normalized.startsWith(k);
        return k === normalized;
      });

      if (matchedRule) {
        setChatMessages((prev) => [
          ...prev,
          {
            sender: "bot",
            text: matchedRule.replyMessage,
            buttons: matchedRule.actionType === "interactive_buttons" ? matchedRule.buttons : undefined,
            time: botTime
          }
        ]);
      } else {
        // Fallback message
        setChatMessages((prev) => [
          ...prev,
          {
            sender: "bot",
            text: "Thanks for your message! Type 'hi' to see your configured interactive buttons.",
            time: botTime
          }
        ]);
      }
    }, 500);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 relative pb-20">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-slate-700 animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span className="text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Hero / Header Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950 via-[#064e2e] to-slate-950 text-white p-8 md:p-10 shadow-xl border border-emerald-800/40">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-teal-400/10 rounded-full blur-2xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-semibold backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5" />
              <span>100% Fully Editable Buttons & Automated Responses</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              WhatsApp Interactive Automation
            </h1>
            <p className="text-emerald-100/80 text-base leading-relaxed">
              When a customer types <strong className="text-white underline decoration-emerald-400 font-semibold">&ldquo;hi&rdquo;</strong>, instantly reply with interactive buttons. You and your customers can customize the button titles and the exact automated reply for every button.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3.5 pt-2">
            <button
              onClick={() => setIsSimulatorOpen(true)}
              className="flex items-center gap-2.5 px-5 py-3 bg-white/10 hover:bg-white/20 text-white rounded-2xl border border-white/20 backdrop-blur-md transition-all font-semibold text-sm hover:scale-[1.02] shadow-sm"
            >
              <Smartphone className="w-4 h-4 text-emerald-300" />
              <span>Test in WhatsApp Simulator</span>
            </button>
            <button
              onClick={openCreateModal}
              className="flex items-center gap-2.5 px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-2xl transition-all shadow-lg shadow-emerald-500/25 hover:scale-[1.02] text-sm"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>Create Automation</span>
            </button>
          </div>
        </div>
      </div>

      {/* Preset Quick Setup Helper */}
      <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-sm sm:text-base">
              Customer says &ldquo;hi&rdquo; &rarr; Interactive Buttons Menu
            </h3>
            <p className="text-slate-600 text-xs sm:text-sm mt-0.5">
              Click <strong>&ldquo;Edit Flow & Buttons&rdquo;</strong> on any rule below to customize the button names and each button&apos;s automated reply!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => {
              applyPreset("turf");
              setIsModalOpen(true);
            }}
            className="px-3.5 py-2 bg-white hover:bg-emerald-50 border border-emerald-300 text-emerald-800 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5"
          >
            <span>⚽ Load Soccer/Turf Template</span>
          </button>
          <button
            onClick={() => {
              applyPreset("clinic");
              setIsModalOpen(true);
            }}
            className="px-3.5 py-2 bg-white hover:bg-emerald-50 border border-emerald-300 text-emerald-800 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5"
          >
            <span>🏥 Load Clinic Template</span>
          </button>
        </div>
      </div>

      {/* Rules Table / Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-2">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <span>Configured Automations</span>
            <span className="px-2 py-0.5 text-xs rounded-full bg-emerald-100 text-emerald-800 font-bold">
              {rules.length}
            </span>
          </h2>
          <span className="text-xs text-slate-500 font-medium">
            Click any rule to view attached buttons and responses
          </span>
        </div>

        {rules.map((rule) => {
          const isExpanded = expandedRuleId === rule.id;
          return (
            <div
              key={rule.id}
              className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden transition-all hover:shadow-md"
            >
              {/* Card Main Row */}
              <div className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-slate-100">
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-extrabold text-slate-900 text-base">{rule.name}</h3>
                    {rule.actionType === "interactive_buttons" ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                        🔘 {rule.buttons.length} Interactive Buttons
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200">
                        💬 Text Reply
                      </span>
                    )}

                    <button
                      onClick={() => handleToggleStatus(rule.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-semibold transition-all ${
                        rule.status === "Active"
                          ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                          : "bg-slate-100 text-slate-600 border border-slate-300"
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          rule.status === "Active" ? "bg-emerald-500 animate-pulse" : "bg-slate-400"
                        }`}
                      ></span>
                      {rule.status}
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 font-medium text-slate-700">
                      <Zap className="w-3.5 h-3.5 text-amber-500" />
                      Trigger when customer sends: <strong className="text-slate-900 font-bold">&quot;{rule.keyword}&quot;</strong>
                    </span>
                    <span className="text-slate-400">•</span>
                    <span>Created {rule.created}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2.5 shrink-0 self-end lg:self-center">
                  <button
                    onClick={() => setExpandedRuleId(isExpanded ? null : rule.id)}
                    className="flex items-center gap-1 px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                  >
                    <span>{isExpanded ? "Hide Details" : "View Buttons & Responses"}</span>
                    {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>

                  <button
                    onClick={() => openEditModal(rule)}
                    className="flex items-center gap-1.5 px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-xl text-xs font-bold transition-all shadow-xs"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit Flow &amp; Buttons</span>
                  </button>

                  <button
                    onClick={() => handleDeleteRule(rule.id)}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                    title="Delete Automation"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Expandable Details Drawer */}
              {isExpanded && (
                <div className="bg-slate-50/70 p-6 space-y-5 animate-in fade-in">
                  {/* Step 1: Welcome message */}
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                      1. Customer receives this message when typing &quot;{rule.keyword}&quot;:
                    </span>
                    <div className="bg-white p-3.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 whitespace-pre-wrap">
                      {rule.replyMessage}
                    </div>
                  </div>

                  {/* Step 2: Buttons & their responses */}
                  {rule.actionType === "interactive_buttons" && rule.buttons.length > 0 && (
                    <div className="space-y-3">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                        2. Interactive Buttons attached &amp; their automated replies:
                      </span>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {rule.buttons.map((btn, bIdx) => (
                          <div
                            key={btn.id || bIdx}
                            className="bg-white rounded-2xl border border-emerald-200/80 p-4 shadow-xs space-y-2.5 flex flex-col justify-between"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">
                                  <span>🔘 Button {bIdx + 1}:</span>
                                  <span>{btn.title}</span>
                                </span>
                              </div>

                              <div className="mt-3 space-y-1">
                                <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
                                  <CornerDownRight className="w-3 h-3 text-emerald-600" />
                                  When tapped, bot automatically replies:
                                </span>
                                <p className="text-xs text-slate-700 bg-slate-50/80 p-2.5 rounded-xl border border-slate-200/70 whitespace-pre-wrap leading-relaxed">
                                  {btn.response || "No reply configured yet."}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {rules.length === 0 && (
          <div className="bg-white rounded-3xl p-12 text-center space-y-3 border border-slate-200">
            <Bot className="w-12 h-12 text-slate-300 mx-auto" />
            <p className="text-slate-600 font-medium">No automation rules created yet.</p>
            <button
              onClick={openCreateModal}
              className="px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors shadow-sm"
            >
              Create your first automation
            </button>
          </div>
        )}
      </div>

      {/* Create / Edit Automation Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] border border-slate-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-8 py-5 border-b border-slate-100 bg-slate-50/70">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {editingRuleId ? "Edit Flow, Buttons & Automated Replies" : "Create New Interactive Automation"}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Configure trigger keywords, welcome message, interactive buttons, and each button&apos;s custom reply
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-xl transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-8">
              {/* Presets shortcut */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-emerald-50/60 p-4 rounded-2xl border border-emerald-200/80">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  <span className="text-xs font-bold text-emerald-900">Load Editable Template:</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => applyPreset("turf")}
                    className="px-3 py-1.5 bg-white hover:bg-emerald-100/50 border border-emerald-300 text-emerald-800 rounded-lg text-xs font-bold transition-all shadow-xs"
                  >
                    ⚽ Soccer/Turf (Turf Book, Slots, Timings)
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset("clinic")}
                    className="px-3 py-1.5 bg-white hover:bg-emerald-100/50 border border-emerald-300 text-emerald-800 rounded-lg text-xs font-bold transition-all shadow-xs"
                  >
                    🏥 Clinic (Appointment, Timings, Location)
                  </button>
                </div>
              </div>

              {/* Flow Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Flow Name / Identifier
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Soccer Point Customer Menu"
                  className="w-full px-4 py-3 bg-slate-50/80 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium text-slate-900"
                />
              </div>

              {/* Trigger Section */}
              <div className="bg-slate-50/70 border border-slate-200 rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                    <Zap className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">Step 1: When Customer Sends Message</h3>
                    <p className="text-xs text-slate-500">Condition that activates this automated flow</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase">Trigger Keyword</label>
                    <input
                      type="text"
                      value={formKeyword}
                      onChange={(e) => setFormKeyword(e.target.value)}
                      placeholder="e.g. hi, hello, turf"
                      className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">Example: When user types &quot;hi&quot;</p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase">Matching Mode</label>
                    <select
                      value={formMatchingMode}
                      onChange={(e) => setFormMatchingMode(e.target.value as any)}
                      className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 cursor-pointer text-slate-800"
                    >
                      <option value="exact">Exact Match (&ldquo;hi&rdquo; only)</option>
                      <option value="contains">Contains Word (&ldquo;hi, I want info&rdquo;)</option>
                      <option value="starts_with">Starts With</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase">Action Type</label>
                    <select
                      value={formActionType}
                      onChange={(e) => setFormActionType(e.target.value as any)}
                      className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 cursor-pointer text-slate-800 font-semibold"
                    >
                      <option value="interactive_buttons">Send Interactive Buttons (Up to 3)</option>
                      <option value="text_reply">Send Text Only</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Action Section */}
              <div className="bg-slate-50/70 border border-slate-200 rounded-2xl p-6 space-y-6">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">Step 2: Welcome / Intro Reply Message</h3>
                    <p className="text-xs text-slate-500">Sent to the customer above the interactive buttons</p>
                  </div>
                </div>

                {/* Reply Message Content */}
                <div>
                  <textarea
                    rows={3}
                    value={formReplyMessage}
                    onChange={(e) => setFormReplyMessage(e.target.value)}
                    placeholder="Welcome to Soccer Point! ⚽ Please select one of these options to get started:"
                    className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all resize-none text-slate-900 font-medium"
                  />
                </div>

                {/* Interactive Buttons Builder with Per-Button Response */}
                {formActionType === "interactive_buttons" && (
                  <div className="bg-white border border-emerald-200 rounded-2xl p-6 space-y-5 shadow-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                          <span>Configure Interactive Buttons &amp; Each Button&apos;s Response</span>
                          <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold">
                            {formButtons.length}/3 buttons
                          </span>
                        </h4>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Customers can tap any button. Set the button title and the automatic message sent in return.
                        </p>
                      </div>

                      {formButtons.length < 3 && (
                        <button
                          type="button"
                          onClick={handleAddButton}
                          className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 self-start sm:self-auto"
                        >
                          <Plus className="w-3.5 h-3.5 stroke-[3]" />
                          <span>Add Button</span>
                        </button>
                      )}
                    </div>

                    {/* Button inputs list */}
                    <div className="space-y-4 pt-1">
                      {formButtons.map((btn, index) => (
                        <div
                          key={btn.id || index}
                          className="p-4 bg-slate-50/80 border border-slate-200 rounded-2xl space-y-3 relative group"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2 flex-1">
                              <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 font-extrabold text-xs flex items-center justify-center shrink-0">
                                {index + 1}
                              </span>
                              <div className="flex-1 relative">
                                <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">
                                  Button Label (max 20 characters for WhatsApp)
                                </label>
                                <input
                                  type="text"
                                  maxLength={20}
                                  value={btn.title}
                                  onChange={(e) => handleUpdateButton(index, "title", e.target.value)}
                                  placeholder={`e.g. Turf Book, Available Slots, Timings...`}
                                  className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 pr-14"
                                />
                                <span className="absolute right-3 bottom-2.5 text-[10px] text-slate-400 font-medium">
                                  {btn.title.length}/20
                                </span>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleRemoveButton(index)}
                              disabled={formButtons.length <= 1}
                              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors disabled:opacity-30 disabled:hover:bg-transparent mt-4"
                              title="Delete Button"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          {/* Editable Automated Response for this specific button */}
                          <div className="pl-8 pt-1">
                            <label className="block text-[11px] font-bold text-emerald-900 mb-1 flex items-center gap-1.5">
                              <CornerDownRight className="w-3.5 h-3.5 text-emerald-600" />
                              Automated Bot Response when customer taps &quot;{btn.title || `Button ${index + 1}`}&quot;:
                            </label>
                            <textarea
                              rows={2}
                              value={btn.response}
                              onChange={(e) => handleUpdateButton(index, "response", e.target.value)}
                              placeholder={`Type the automated reply for '${btn.title}'...`}
                              className="w-full px-3.5 py-2.5 bg-white border border-emerald-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all resize-none"
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Live WhatsApp Preview Box */}
                    <div className="mt-4 pt-4 border-t border-slate-100">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                        WhatsApp Live Bubble Preview
                      </span>
                      <div className="bg-[#e5ddd5] p-4 rounded-2xl max-w-sm border border-slate-200 shadow-inner">
                        {/* Bot Bubble */}
                        <div className="bg-white rounded-2xl rounded-tl-none p-3 shadow-xs space-y-2 text-slate-800 text-xs">
                          <p className="whitespace-pre-wrap leading-relaxed font-normal">
                            {formReplyMessage || "Welcome! Please select one of these options:"}
                          </p>
                          <span className="block text-[9px] text-slate-400 text-right">10:42 AM</span>
                        </div>

                        {/* Interactive Buttons Below Bubble */}
                        {formButtons.length > 0 && (
                          <div className="mt-1 space-y-1">
                            {formButtons.map((btn, idx) => (
                              <div
                                key={idx}
                                className="w-full py-2 bg-white/95 rounded-xl text-center text-xs font-bold text-[#00a884] shadow-xs border border-white flex items-center justify-center gap-1.5"
                              >
                                <span>🔘</span>
                                <span>{btn.title || `Button ${idx + 1}`}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-8 py-4 border-t border-slate-100 bg-white flex items-center justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-5 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 transition-colors font-medium text-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveAutomation}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-colors font-bold text-sm shadow-sm shadow-emerald-200 flex items-center gap-2"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                <span>Save Automation</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* WhatsApp Interactive Simulator Drawer / Modal */}
      {isSimulatorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col h-[700px] max-h-[92vh] border border-slate-200">
            {/* Phone Top Bar */}
            <div className="bg-[#075e54] text-white px-5 py-4 flex items-center justify-between shrink-0 shadow-md">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-400 text-emerald-950 font-black flex items-center justify-center shadow-xs">
                  ⚽
                </div>
                <div>
                  <h3 className="font-bold text-sm leading-tight flex items-center gap-1.5">
                    Fixvil WhatsApp Assistant
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 fill-emerald-300 text-white" />
                  </h3>
                  <p className="text-[11px] text-emerald-100/80 font-normal">Online • Verified Business</p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() =>
                    setChatMessages([
                      {
                        sender: "bot",
                        text: "👋 Welcome to Fixvil WhatsApp Engine! Type 'hi' or click quick buttons to test your customized workflow.",
                        time: "Just now"
                      }
                    ])
                  }
                  title="Reset Simulator"
                  className="p-2 text-emerald-100 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setIsSimulatorOpen(false)}
                  className="p-2 text-emerald-100 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Chat Messages Area */}
            <div
              className="flex-1 overflow-y-auto p-4 space-y-3"
              style={{
                backgroundColor: "#e5ddd5",
                backgroundImage:
                  "radial-gradient(#d4cbbf 1px, transparent 1px), radial-gradient(#d4cbbf 1px, #e5ddd5 1px)",
                backgroundSize: "20px 20px"
              }}
            >
              {chatMessages.map((msg, index) => (
                <div
                  key={index}
                  className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl p-3 text-xs shadow-xs space-y-1.5 ${
                      msg.sender === "user"
                        ? "bg-[#dcf8c6] text-slate-800 rounded-tr-none"
                        : "bg-white text-slate-800 rounded-tl-none"
                    }`}
                  >
                    <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                    <div className="flex items-center justify-end gap-1 text-[9px] text-slate-400">
                      <span>{msg.time}</span>
                      {msg.sender === "user" && <span className="text-blue-500 font-bold">✓✓</span>}
                    </div>
                  </div>

                  {/* Interactive Buttons Below Bot Message */}
                  {msg.buttons && msg.buttons.length > 0 && (
                    <div className="w-[85%] mt-1.5 space-y-1">
                      {msg.buttons.map((btn, bIdx) => (
                        <button
                          key={btn.id || bIdx}
                          onClick={() => sendSimulatorMessage(btn.title)}
                          className="w-full py-2.5 px-3 bg-white hover:bg-emerald-50 active:bg-emerald-100 text-[#00a884] font-bold text-xs rounded-xl shadow-xs border border-emerald-100 transition-all flex items-center justify-center gap-1.5 hover:scale-[1.01]"
                        >
                          <span>🔘</span>
                          <span>{btn.title}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Simulator Input Bar */}
            <div className="p-3 bg-slate-100 border-t border-slate-200 flex items-center gap-2 shrink-0">
              <input
                type="text"
                value={simulatorInput}
                onChange={(e) => setSimulatorInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendSimulatorMessage()}
                placeholder="Type 'hi' or click quick buttons..."
                className="flex-1 px-4 py-2.5 bg-white border border-slate-200 rounded-full text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 font-medium"
              />
              <button
                onClick={() => sendSimulatorMessage()}
                className="w-9 h-9 rounded-full bg-[#00a884] text-white flex items-center justify-center hover:bg-[#008f6f] transition-all shadow-sm shrink-0"
              >
                <Send className="w-4 h-4 ml-0.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
