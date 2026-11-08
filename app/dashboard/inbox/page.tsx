"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Search,
  Send,
  CheckCheck,
  CheckCircle2,
  Smile,
  Paperclip,
  MoreVertical,
  Video,
  Mic,
  RotateCw,
  Phone,
  MessageSquare,
  ArrowLeft,
  Bot,
  Zap,
  ExternalLink,
  ChevronDown
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";

// Conversations structured and styled matching the Hero Section's WhatsApp UI/UX
const INITIAL_CONVERSATIONS = [
  {
    id: "conv_clinic_booking",
    name: "Customer +4959",
    phone: "447974904959",
    avatarInitials: "C+",
    avatarBg: "#059669",
    status: "auto-replied",
    lastMessage: "Your Dr. Schedule for Monday is confirmed. We will send you a reminder...",
    time: "10:01 AM",
    unread: 0,
    isAutomated: true,
    messages: [
      {
        id: "msg_1",
        sender: "user",
        text: "Hi",
        time: "10:00 AM",
        type: "text",
      },
      {
        id: "msg_2",
        sender: "bot",
        text: "Welcome to Fixvil 🏥 Please choose an option:",
        time: "10:00 AM",
        type: "options",
        options: ["Dr Booking", "Dr Schedules"],
      },
      {
        id: "msg_3",
        sender: "user",
        text: "Dr Schedules",
        time: "10:00 AM",
        type: "text",
      },
      {
        id: "msg_4",
        sender: "bot",
        text: "Here are the available schedules for this week. Select a day:",
        time: "10:00 AM",
        type: "options",
        options: ["Monday", "Tuesday", "Wednesday"],
      },
      {
        id: "msg_5",
        sender: "user",
        text: "Monday",
        time: "10:01 AM",
        type: "text",
      },
      {
        id: "msg_6",
        sender: "bot",
        isConfirmed: true,
        confirmTitle: "Confirmed!",
        text: "Your Dr. Schedule for Monday is confirmed. We will send you a reminder on WhatsApp shortly. ✅",
        time: "10:01 AM",
        type: "confirmed",
      },
    ],
  },
  {
    id: "conv_midlaj_turf",
    name: "Muhammed Midlaj",
    phone: "919633863256",
    avatarInitials: "MM",
    avatarBg: "#047857",
    status: "auto-replied",
    lastMessage: "👍 Welcome to Jalal Turf! Slot 7:00 PM is reserved.",
    time: "04:09 PM",
    unread: 0,
    isAutomated: true,
    messages: [
      {
        id: "turf_1",
        sender: "user",
        text: "Hi, is the 7 PM turf slot available tonight?",
        time: "04:08 PM",
        type: "text",
      },
      {
        id: "turf_2",
        sender: "bot",
        text: "👍 Welcome to Jalal Turf! Slot 7:00 PM is currently available. Would you like to reserve?",
        time: "04:09 PM",
        type: "options",
        options: ["Confirm 7 PM Slot", "Check Other Slots"],
      },
      {
        id: "turf_3",
        sender: "user",
        text: "Confirm 7 PM Slot",
        time: "04:09 PM",
        type: "text",
      },
      {
        id: "turf_4",
        sender: "bot",
        isConfirmed: true,
        confirmTitle: "Booking Reserved! ⚽",
        text: "Your slot for 7:00 PM tonight at Jalal Turf is locked in. Enjoy your match!",
        time: "04:09 PM",
        type: "confirmed",
      },
    ],
  },
  {
    id: "conv_jalal_cardio",
    name: "Jalal",
    phone: "917907343387",
    avatarInitials: "JA",
    avatarBg: "#0d9488",
    status: "auto-replied",
    lastMessage: "🎉 *Booking Confirmed!* 🎟️ *Booking ID:* #CL-8491",
    time: "08:55 AM",
    unread: 0,
    isAutomated: true,
    messages: [
      {
        id: "j_1",
        sender: "user",
        text: "Need doctor appointment for Dr. Faouzan",
        time: "08:54 AM",
        type: "text",
      },
      {
        id: "j_2",
        sender: "bot",
        isConfirmed: true,
        confirmTitle: "Booking Confirmed! 🎟️",
        text: "Booking ID: #CL-8491\nDr. Faouzan (Cardiology) - Tomorrow 10:30 AM.\nLocation: Sol Clinic Central.",
        time: "08:55 AM",
        type: "confirmed",
      },
    ],
  },
  {
    id: "conv_suhaib",
    name: "Suhaib",
    phone: "919048262661",
    avatarInitials: "SU",
    avatarBg: "#15803d",
    status: "auto-replied",
    lastMessage: "Thanks for your message! Our automated engine is here 24/7...",
    time: "01:43 PM",
    unread: 0,
    isAutomated: true,
    messages: [
      {
        id: "suh_1",
        sender: "user",
        text: "What are your business operating hours?",
        time: "01:42 PM",
        type: "text",
      },
      {
        id: "suh_2",
        sender: "bot",
        text: "Thanks for your message! Our automated engine is here 24/7.\n\nOperating hours:\n• Mon - Sat: 8:00 AM - 10:00 PM\n• Sunday: 9:00 AM - 6:00 PM",
        time: "01:43 PM",
        type: "text",
      },
    ],
  },
  {
    id: "conv_cust_4903",
    name: "Customer +4903",
    phone: "919288234903",
    avatarInitials: "C+",
    avatarBg: "#059669",
    status: "auto-replied",
    lastMessage: "Thanks for your message! Our automated engine is here 24/7...",
    time: "07:43 AM",
    unread: 1,
    isAutomated: true,
    messages: [
      {
        id: "c4903_1",
        sender: "user",
        text: "Hi, sending inquiry for pricing packages.",
        time: "07:42 AM",
        type: "text",
      },
      {
        id: "c4903_2",
        sender: "bot",
        text: "Thanks for your message! Our automated engine is here 24/7. Starter plan starts at ₹899/month with unlimited automation.",
        time: "07:43 AM",
        type: "text",
      },
    ],
  },
  {
    id: "conv_cust_2058",
    name: "Customer +2058",
    phone: "919833392058",
    avatarInitials: "C+",
    avatarBg: "#16a34a",
    status: "auto-replied",
    lastMessage: "Thanks for your message! Our automated engine is here 24/7...",
    time: "11:35 AM",
    unread: 0,
    isAutomated: true,
    messages: [
      {
        id: "c2058_1",
        sender: "user",
        text: "Can I connect my WhatsApp number with Fixvil?",
        time: "11:34 AM",
        type: "text",
      },
      {
        id: "c2058_2",
        sender: "bot",
        text: "Thanks for your message! Our automated engine is here 24/7. Yes, Fixvil connects your official Meta WhatsApp Cloud API in under 2 minutes.",
        time: "11:35 AM",
        type: "text",
      },
    ],
  },
];

export default function InboxPage() {
  const [conversations, setConversations] = useState<any[]>(INITIAL_CONVERSATIONS);
  const [activeChat, setActiveChat] = useState<any>(INITIAL_CONVERSATIONS[0]);
  const [connectedNumber, setConnectedNumber] = useState("+447974904959");
  const [filter, setFilter] = useState<"all" | "unread" | "auto">("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [inputText, setInputText] = useState("");
  const [sending, setSending] = useState(false);
  const [mobileView, setMobileView] = useState<"list" | "chat">("list");
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Sync API conversations & connected WhatsApp line
  const fetchConversations = async () => {
    try {
      const res = await fetch("/api/inbox");
      if (res.ok) {
        const json = await res.json();
        if (json.connectedNumber) {
          setConnectedNumber(json.connectedNumber);
        }
        if (json.data && Array.isArray(json.data) && json.data.length > 0) {
          const apiChats = json.data.map((c: any) => ({
            ...c,
            avatarInitials: c.name?.slice(0, 2).toUpperCase() || "C+",
            avatarBg: "#059669",
            isAutomated: c.status === "auto-replied",
            messages: c.messages && c.messages.length > 0 ? c.messages.map((m: any) => ({
              ...m,
              sender: m.sender === "user" ? "user" : "bot",
            })) : [
              {
                id: "init_1",
                sender: "bot",
                text: c.lastMessage || "Welcome to Fixvil! How can we assist you today?",
                time: c.time || "10:00 AM",
                type: "text",
              }
            ]
          }));

          setConversations((prev) => {
            const combined = [...prev];
            apiChats.forEach((apiChat: any) => {
              const idx = combined.findIndex(c => c.id === apiChat.id || c.phone === apiChat.phone);
              if (idx >= 0) {
                combined[idx] = { ...combined[idx], ...apiChat };
              } else {
                combined.unshift(apiChat);
              }
            });
            return combined;
          });
        }
      }
    } catch (e) {
      console.error("Error fetching inbox:", e);
    }
  };

  useEffect(() => {
    fetchConversations();
    const interval = setInterval(fetchConversations, 8000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [activeChat?.messages?.length]);

  // Handle clicking on an interactive button inside the automated message
  const handleOptionClick = (optionText: string) => {
    if (!activeChat) return;

    const currentTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const userMsg = {
      id: `usr_${Date.now()}`,
      sender: "user",
      text: optionText,
      time: currentTime,
      type: "text",
    };

    // Automated engine follow-up response
    const botResponse = {
      id: `bot_${Date.now() + 1}`,
      sender: "bot",
      isConfirmed: true,
      confirmTitle: "Choice Received!",
      text: `You selected "${optionText}". Our automated engine has logged your request and sent confirmation details via WhatsApp. ✅`,
      time: currentTime,
      type: "confirmed",
    };

    setActiveChat((prev: any) => ({
      ...prev,
      messages: [...(prev?.messages || []), userMsg, botResponse],
      lastMessage: `You selected: ${optionText}`,
      time: currentTime,
    }));

    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeChat.id
          ? {
              ...c,
              lastMessage: `You selected: ${optionText}`,
              time: currentTime,
              messages: [...(c.messages || []), userMsg, botResponse],
            }
          : c
      )
    );
  };

  // Send a manual reply as business agent
  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || !activeChat || sending) return;

    const messageText = inputText.trim();
    setInputText("");
    setSending(true);

    const currentTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const newMsg = {
      id: `msg_${Date.now()}`,
      sender: "bot",
      text: messageText,
      time: currentTime,
      type: "text",
    };

    // Update active chat locally
    setActiveChat((prev: any) => ({
      ...prev,
      messages: [...(prev?.messages || []), newMsg],
      lastMessage: messageText,
      time: currentTime,
    }));

    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeChat.id
          ? {
              ...c,
              lastMessage: messageText,
              time: currentTime,
              messages: [...(c.messages || []), newMsg],
            }
          : c
      )
    );

    try {
      if (activeChat.phone) {
        await fetch("/api/inbox", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            conversationId: activeChat.id,
            phone: activeChat.phone,
            text: messageText,
          }),
        });
      }
    } catch (err) {
      console.error("Error sending message:", err);
    } finally {
      setSending(false);
    }
  };

  const filteredConversations = conversations.filter((c) => {
    const matchesSearch =
      (c.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.phone || "").includes(searchTerm) ||
      (c.lastMessage || "").toLowerCase().includes(searchTerm.toLowerCase());
    if (!matchesSearch) return false;
    if (filter === "unread") return (c.unread || 0) > 0;
    if (filter === "auto") return c.status === "auto-replied" || c.isAutomated;
    return true;
  });

  return (
    <div className="h-full w-full flex bg-white overflow-hidden font-sans border-t border-gray-100">
      
      {/* ========================================================= */}
      {/* 1. LEFT CONVERSATION LIST (Clean WhatsApp Business Sidebar) */}
      {/* ========================================================= */}
      <div
        className={`${
          mobileView === "chat" ? "hidden md:flex" : "flex"
        } w-full md:w-[360px] lg:w-[400px] shrink-0 border-r border-gray-200 flex-col bg-white`}
      >
        {/* Header with Title & Active Line Status */}
        <div className="p-4 border-b border-gray-100 flex items-center justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-gray-900 tracking-tight">Inbox</h1>
              <span className="bg-emerald-100 text-emerald-800 text-xs px-2 py-0.5 rounded-full font-bold">
                {conversations.length}
              </span>
            </div>
            {/* Connected Number Pill */}
            <div className="flex items-center gap-1.5 mt-1 text-xs text-gray-500">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Active Line:</span>
              <strong className="text-gray-800 font-mono">{connectedNumber}</strong>
            </div>
          </div>

          <button
            onClick={fetchConversations}
            className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            title="Refresh conversations"
          >
            <RotateCw className="w-4 h-4" />
          </button>
        </div>

        {/* Search Input */}
        <div className="p-3 border-b border-gray-100 bg-gray-50/50">
          <div className="bg-white border border-gray-200 rounded-lg px-3 py-2 flex items-center gap-2.5 shadow-2xs focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all">
            <Search className="w-4 h-4 text-gray-400 shrink-0" />
            <input
              type="text"
              placeholder="Search phone or name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent text-sm text-gray-800 placeholder-gray-400 focus:outline-none w-full"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 mt-2.5 overflow-x-auto [scrollbar-width:none]">
            <button
              onClick={() => setFilter("all")}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                filter === "all"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              All ({conversations.length})
            </button>
            <button
              onClick={() => setFilter("unread")}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                filter === "unread"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              Unread
            </button>
            <button
              onClick={() => setFilter("auto")}
              className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 transition-all ${
                filter === "auto"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              <Zap className="w-3 h-3" />
              <span>Auto-replied</span>
            </button>
          </div>
        </div>

        {/* Conversation Items */}
        <div className="flex-1 overflow-y-auto divide-y divide-gray-100">
          {filteredConversations.map((chat) => {
            const isSelected = activeChat?.id === chat.id;
            return (
              <div
                key={chat.id}
                onClick={() => {
                  setActiveChat(chat);
                  setMobileView("chat");
                }}
                className={`p-3.5 cursor-pointer transition-colors flex items-start gap-3 border-l-4 ${
                  isSelected
                    ? "bg-emerald-50/60 border-emerald-600"
                    : "bg-white hover:bg-gray-50/80 border-transparent"
                }`}
              >
                {/* Avatar with Initials */}
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm text-white shrink-0 mt-0.5 shadow-2xs"
                  style={{ backgroundColor: chat.avatarBg || "#059669" }}
                >
                  {chat.avatarInitials || "C+"}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <h4 className="font-semibold text-gray-900 text-sm truncate">
                      {chat.name}
                    </h4>
                    <span className="text-[11px] text-gray-400 whitespace-nowrap">
                      {chat.time}
                    </span>
                  </div>

                  {/* Badges: Auto-replied & Connected Number */}
                  <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                    {chat.status === "auto-replied" && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded text-[10px] font-bold bg-emerald-100/70 text-emerald-800">
                        <Bot className="w-2.5 h-2.5" />
                        Auto-Replied
                      </span>
                    )}
                    <span className="text-[11px] text-gray-500 font-mono">
                      +{chat.phone}
                    </span>
                  </div>

                  {/* Message Snippet */}
                  <p className="text-xs text-gray-500 truncate flex items-center gap-1">
                    <span className="truncate">{chat.lastMessage}</span>
                  </p>
                </div>

                {chat.unread > 0 && (
                  <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                    {chat.unread}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2. RIGHT CHAT CANVAS (Referenced from Hero Section UI/UX) */}
      {/* ========================================================= */}
      <div
        className={`${
          mobileView === "list" ? "hidden md:flex" : "flex"
        } flex-1 flex-col bg-[#efeae2] relative overflow-hidden`}
      >
        {activeChat ? (
          <>
            {/* WhatsApp Top Header Bar */}
            <div className="h-16 px-5 bg-white border-b border-gray-200 flex items-center justify-between shrink-0 z-20 shadow-xs">
              <div className="flex items-center gap-3">
                {/* Mobile Back Button */}
                <button
                  onClick={() => setMobileView("list")}
                  className="md:hidden p-1.5 -ml-1 text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>

                {/* Avatar with Fixvil/Contact branding */}
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm text-white shadow-xs"
                  style={{ backgroundColor: activeChat.avatarBg || "#059669" }}
                >
                  {activeChat.avatarInitials || "FV"}
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-bold text-gray-900 text-base leading-tight">
                      {activeChat.name}
                    </h2>
                    {activeChat.isAutomated && (
                      <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <Bot className="w-3 h-3 text-emerald-600" />
                        AI Agent Active
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 flex items-center gap-1.5 mt-0.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span className="font-medium text-emerald-700">WhatsApp Active</span>
                    <span>•</span>
                    <strong className="text-gray-700 font-mono">+{activeChat.phone}</strong>
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3">
                <a
                  href={`https://wa.me/${activeChat.phone.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#20ba5a] text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs"
                  title="Open customer thread directly in WhatsApp"
                >
                  <FaWhatsapp className="w-4 h-4" />
                  <span className="hidden sm:inline">Open in WhatsApp</span>
                </a>

                <div className="hidden sm:flex items-center gap-1 text-gray-400">
                  <button className="p-2 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
                    <Search className="w-4 h-4" />
                  </button>
                  <button className="p-2 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Chat Messages Canvas (Hero Section Light Dot Wallpaper) */}
            <div
              className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 relative [scrollbar-width:thin] [scrollbar-color:#cbd5e1_transparent]"
              style={{
                backgroundImage: "radial-gradient(#d4cec3 1.2px, transparent 1.2px)",
                backgroundSize: "20px 20px",
              }}
            >
              {/* Date Pill (From Hero Section) */}
              <div className="text-center my-2 shrink-0">
                <span className="bg-[#e1f5fe] text-gray-600 text-xs px-3 py-1 rounded-lg shadow-2xs font-medium">
                  Today
                </span>
              </div>

              {/* Thread Banner */}
              <div className="flex justify-center mb-2">
                <span className="bg-white/90 backdrop-blur-xs text-gray-500 text-[11px] font-semibold tracking-wider uppercase px-3 py-1 rounded-full shadow-2xs border border-gray-200/60 flex items-center gap-1.5">
                  <Bot className="w-3 h-3 text-emerald-600" />
                  REAL-TIME WHATSAPP THREAD
                </span>
              </div>

              {/* Messages Stream */}
              {(activeChat.messages || []).map((msg: any, idx: number) => {
                const isUser = msg.sender === "user";

                if (isUser) {
                  // Outgoing / User Message (Light Green Bubble exactly from Hero Section: #dcf8c6)
                  return (
                    <div key={msg.id || idx} className="flex justify-end animate-[fadeIn_0.3s_ease-out]">
                      <div className="bg-[#dcf8c6] text-[#111b21] px-3.5 py-2 rounded-xl rounded-tr-none shadow-xs max-w-[85%] sm:max-w-[70%] text-[14.5px] leading-relaxed">
                        <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                        <span className="text-[10px] text-gray-500 ml-2 float-right mt-1.5 flex items-center gap-1">
                          {msg.time}
                          <CheckCheck size={14} className="inline text-blue-500" />
                        </span>
                      </div>
                    </div>
                  );
                }

                // Incoming Bot / Automated Engine Message (White Card exactly from Hero Section)
                return (
                  <div key={msg.id || idx} className="flex justify-start animate-[fadeIn_0.3s_ease-out]">
                    <div className="bg-white text-[#111b21] p-3.5 rounded-xl rounded-tl-none shadow-xs max-w-[85%] sm:max-w-[75%] text-[14.5px] border border-gray-100">
                      
                      {/* Automated Header Tag */}
                      <div className="flex items-center justify-between text-xs font-semibold text-[#059669] mb-2 pb-1 border-b border-gray-100">
                        <span className="flex items-center gap-1">
                          <Bot size={13} className="text-[#059669]" />
                          Automated Engine
                        </span>
                        <span className="text-[10px] text-gray-400 font-normal">
                          {msg.time}
                        </span>
                      </div>

                      {/* Confirmed badge if confirmed step */}
                      {msg.isConfirmed && (
                        <div className="flex items-center gap-2 text-[#00a884] mb-2 font-bold text-sm">
                          <CheckCircle2 size={18} />
                          <span>{msg.confirmTitle || "Confirmed!"}</span>
                        </div>
                      )}

                      {/* Message Content */}
                      <p className="mb-2 whitespace-pre-wrap leading-relaxed">{msg.text}</p>

                      {/* Interactive Buttons (Exactly from HeroSection.tsx) */}
                      {msg.options && msg.options.length > 0 && (
                        <div className="flex flex-col gap-1.5 border-t border-gray-100 pt-2 mt-2">
                          {msg.options.map((opt: string, optIdx: number) => (
                            <button
                              key={optIdx}
                              onClick={() => handleOptionClick(opt)}
                              className="text-[#00a884] font-medium text-center py-1.5 bg-gray-50 hover:bg-emerald-50 border border-gray-100 hover:border-emerald-200 rounded-lg transition-all text-sm active:scale-[0.99]"
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
              <div ref={chatBottomRef} />
            </div>

            {/* Bottom Reply Bar (Clean Light WhatsApp Bar) */}
            <form
              onSubmit={handleSendMessage}
              className="h-16 px-4 bg-[#f0f2f5] border-t border-gray-200 flex items-center gap-3 shrink-0 z-20"
            >
              <button
                type="button"
                className="text-gray-500 hover:text-gray-700 p-1.5 transition-colors"
                title="Attach"
              >
                <Paperclip className="w-5 h-5" />
              </button>

              <button
                type="button"
                className="text-gray-500 hover:text-gray-700 p-1.5 transition-colors"
                title="Emoji"
              >
                <Smile className="w-5 h-5" />
              </button>

              <div className="flex-1 bg-white border border-gray-300 rounded-full px-4 py-2 shadow-2xs focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all flex items-center">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Type reply to customer's WhatsApp..."
                  className="w-full bg-transparent border-none text-sm text-gray-800 placeholder-gray-400 focus:outline-none"
                />
              </div>

              {inputText.trim() ? (
                <button
                  type="submit"
                  disabled={sending}
                  className="w-10 h-10 rounded-full bg-[#00a884] hover:bg-[#007b5e] text-white flex items-center justify-center transition-all shadow-xs active:scale-95"
                  title="Send message"
                >
                  <Send className="w-4 h-4 ml-0.5" />
                </button>
              ) : (
                <button
                  type="button"
                  className="w-10 h-10 rounded-full text-gray-500 hover:bg-gray-200/70 flex items-center justify-center transition-colors"
                  title="Voice note"
                >
                  <Mic className="w-5 h-5" />
                </button>
              )}
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-gray-500">
            <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mb-3 text-[#059669]">
              <FaWhatsapp className="w-8 h-8" />
            </div>
            <h3 className="font-bold text-gray-800 text-lg">Fixvil WhatsApp Inbox</h3>
            <p className="text-sm text-gray-500 max-w-sm mt-1">
              Select a conversation to view real-time customer chats and automated engine replies.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}