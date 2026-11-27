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
  ChevronDown,
  Lock,
  MessageSquarePlus
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";

export default function InboxPage() {
  const [conversations, setConversations] = useState<any[]>([]);
  const [activeChat, setActiveChat] = useState<any>(null);
  const [inputText, setInputText] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState<"all" | "unread" | "auto">("all");
  const [mobileView, setMobileView] = useState<"list" | "chat">("list");
  const [sending, setSending] = useState(false);
  const [connectedNumber, setConnectedNumber] = useState<string>("");
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Poll for real conversations or live WhatsApp webhook messages
  const fetchConversations = async () => {
    try {
      const res = await fetch("/api/inbox");
      if (res.ok) {
        const json = await res.json();
        if (json.data && Array.isArray(json.data)) {
          setConversations(json.data);
          setActiveChat((current: any) => {
            if (!current && json.data.length > 0) return json.data[0];
            if (current) {
              const updated = json.data.find((c: any) => c.id === current.id);
              if (updated) return updated;
            }
            return current;
          });
        }
        if (json.connectedNumber) {
          setConnectedNumber(json.connectedNumber);
        }
      }
    } catch (e) {
      console.error("Error fetching inbox:", e);
    }
  };

  useEffect(() => {
    fetchConversations();
    const interval = setInterval(fetchConversations, 10000);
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
      sender: "agent",
      text: messageText,
      time: currentTime,
      type: "text",
    };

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
      await fetch("/api/inbox", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: activeChat.phone,
          text: messageText,
          conversationId: activeChat.id,
        }),
      });
    } catch (err) {
      console.error("Failed to push manual message:", err);
    } finally {
      setSending(false);
    }
  };

  // Helper for WhatsApp bold (*text*) & italic (_text_) markdown
  const renderFormattedText = (text: string) => {
    if (!text) return "";
    const parts = text.split(/(\*[^*]+\*|_[^_]+_)/g);
    return parts.map((part, i) => {
      if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
        return <strong key={i} className="font-semibold text-[#111b21]">{part.slice(1, -1)}</strong>;
      }
      if (part.startsWith("_") && part.endsWith("_") && part.length > 2) {
        return <em key={i} className="italic text-[#111b21]">{part.slice(1, -1)}</em>;
      }
      return part;
    });
  };

  // Filter conversations
  const filteredConversations = conversations.filter((c) => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      (c.name && c.name.toLowerCase().includes(q)) ||
      (c.phone && c.phone.includes(q)) ||
      (c.lastMessage && c.lastMessage.toLowerCase().includes(q));

    if (!matchesSearch) return false;
    if (filter === "unread") return c.unread > 0;
    if (filter === "auto") return c.isAutomated || c.status === "auto-replied";
    return true;
  });

  return (
    <div className="h-full w-full flex bg-[#f0f2f5] overflow-hidden font-sans select-none border-t border-[#e9edef]">
      
      {/* ========================================================= */}
      {/* 1. LEFT CONVERSATION LIST (Authentic WhatsApp Web Sidebar) */}
      {/* ========================================================= */}
      <div
        className={`${
          mobileView === "chat" ? "hidden md:flex" : "flex"
        } w-full md:w-[380px] lg:w-[420px] shrink-0 border-r border-[#e9edef] flex-col bg-white z-10`}
      >
        {/* Top Header matching WhatsApp Web White theme */}
        <div className="h-[60px] bg-[#f0f2f5] px-4 flex items-center justify-between border-b border-[#e9edef] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#00a884] flex items-center justify-center text-white font-bold text-sm shadow-2xs">
              <FaWhatsapp className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-semibold text-[#111b21] leading-tight">Chats</h1>
              <p className="text-[11px] text-[#667781] leading-tight flex items-center gap-1.5 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-[#25d366] inline-block animate-pulse" />
                <span>{connectedNumber ? (connectedNumber.startsWith("+") ? connectedNumber : `+${connectedNumber}`) : "WhatsApp Active"}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 text-[#54656f]">
            <button
              onClick={fetchConversations}
              className="p-2 hover:bg-[#e9edef] rounded-full transition-colors"
              title="Refresh / Sync messages"
            >
              <RotateCw className="w-4 h-4" />
            </button>
            <button
              className="p-2 hover:bg-[#e9edef] rounded-full transition-colors"
              title="New chat"
            >
              <MessageSquarePlus className="w-4 h-4" />
            </button>
            <button
              className="p-2 hover:bg-[#e9edef] rounded-full transition-colors"
              title="Menu"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Search Input & Filter Pills (WhatsApp Web Layout) */}
        <div className="p-2 bg-white border-b border-[#e9edef] space-y-2 shrink-0">
          <div className="bg-[#f0f2f5] rounded-lg px-3 py-1.5 flex items-center gap-3 focus-within:bg-white focus-within:ring-1 focus-within:ring-[#00a884] transition-all">
            <Search className="w-4 h-4 text-[#54656f] shrink-0" />
            <input
              type="text"
              placeholder="Search or start new chat"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent text-[14px] text-[#111b21] placeholder-[#54656f] focus:outline-none w-full"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 px-1 overflow-x-auto [scrollbar-width:none]">
            <button
              onClick={() => setFilter("all")}
              className={`px-3 py-1 rounded-full text-xs transition-all ${
                filter === "all"
                  ? "bg-[#d9fdd3] text-[#008069] font-semibold border border-[#b8f5b0]"
                  : "bg-[#f0f2f5] text-[#54656f] hover:bg-[#e9edef] font-medium"
              }`}
            >
              All ({conversations.length})
            </button>
            <button
              onClick={() => setFilter("unread")}
              className={`px-3 py-1 rounded-full text-xs transition-all ${
                filter === "unread"
                  ? "bg-[#d9fdd3] text-[#008069] font-semibold border border-[#b8f5b0]"
                  : "bg-[#f0f2f5] text-[#54656f] hover:bg-[#e9edef] font-medium"
              }`}
            >
              Unread
            </button>
            <button
              onClick={() => setFilter("auto")}
              className={`px-3 py-1 rounded-full text-xs flex items-center gap-1 transition-all ${
                filter === "auto"
                  ? "bg-[#d9fdd3] text-[#008069] font-semibold border border-[#b8f5b0]"
                  : "bg-[#f0f2f5] text-[#54656f] hover:bg-[#e9edef] font-medium"
              }`}
            >
              <Bot className="w-3 h-3" />
              <span>Automated</span>
            </button>
          </div>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto bg-white [scrollbar-width:thin] [scrollbar-color:#d1d7db_transparent]">
          {filteredConversations.length > 0 ? (
            filteredConversations.map((chat) => {
              const isSelected = activeChat?.id === chat.id;
              return (
                <div
                  key={chat.id}
                  onClick={() => {
                    setActiveChat(chat);
                    setMobileView("chat");
                  }}
                  className={`h-[72px] px-3.5 flex items-center gap-3 cursor-pointer transition-colors relative border-b border-[#f0f2f5] ${
                    isSelected ? "bg-[#f0f2f5]" : "bg-white hover:bg-[#f5f6f6]"
                  }`}
                >
                  {/* Contact Avatar */}
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center font-semibold text-base text-white shrink-0 shadow-2xs"
                    style={{ backgroundColor: chat.avatarBg || "#00a884" }}
                  >
                    {chat.avatarInitials || "CU"}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0 pr-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-[16px] font-normal text-[#111b21] truncate">
                        {chat.name}
                      </h3>
                      <span className={`text-[12px] whitespace-nowrap ${chat.unread > 0 ? "text-[#00a884] font-semibold" : "text-[#667781]"}`}>
                        {chat.time}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mt-0.5">
                      <p className="text-[13.5px] text-[#667781] truncate flex items-center gap-1 flex-1 min-w-0">
                        {chat.isAutomated && (
                          <CheckCheck size={16} className="text-[#53bdeb] shrink-0" />
                        )}
                        <span className="truncate">{chat.lastMessage}</span>
                      </p>
                      {chat.unread > 0 && (
                        <span className="ml-2 min-w-[20px] h-5 rounded-full bg-[#25d366] text-white text-[11px] font-bold flex items-center justify-center px-1 shrink-0">
                          {chat.unread}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="p-8 text-center flex flex-col items-center justify-center h-full text-slate-400 space-y-3">
              <div className="w-12 h-12 rounded-full bg-[#f0f2f5] flex items-center justify-center text-[#00a884]">
                <MessageSquare className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-slate-700">No customer chats yet</p>
              <p className="text-xs text-slate-500 max-w-[240px] leading-relaxed">
                Incoming messages to your connected WhatsApp line will appear here in real time.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2. RIGHT CHAT CANVAS (Authentic WhatsApp Web White Theme) */}
      {/* ========================================================= */}
      <div
        className={`${
          mobileView === "list" ? "hidden md:flex" : "flex"
        } flex-1 flex-col bg-[#efeae2] relative overflow-hidden`}
      >
        {activeChat ? (
          <>
            {/* Top WhatsApp Conversation Header */}
            <div className="h-[60px] px-4 bg-[#f0f2f5] border-b border-[#e9edef] flex items-center justify-between shrink-0 z-20">
              <div className="flex items-center gap-3 min-w-0">
                {/* Mobile Back Button */}
                <button
                  onClick={() => setMobileView("list")}
                  className="md:hidden p-1.5 -ml-1 text-[#54656f] hover:bg-[#e9edef] rounded-full"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>

                {/* Contact Avatar */}
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm text-white shadow-2xs shrink-0"
                  style={{ backgroundColor: activeChat.avatarBg || "#00a884" }}
                >
                  {activeChat.avatarInitials || "CU"}
                </div>

                <div className="min-w-0">
                  <h2 className="font-medium text-[#111b21] text-[16px] leading-tight truncate">
                    {activeChat.name}
                  </h2>
                  <p className="text-[12px] text-[#667781] leading-tight mt-0.5 truncate flex items-center gap-1.5">
                    <span>+{activeChat.phone}</span>
                    <span>•</span>
                    <span className="text-[#008069] font-medium">online</span>
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                <a
                  href={`https://wa.me/${activeChat.phone?.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-full bg-[#25D366] hover:bg-[#20ba5a] text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-2xs"
                  title="Open direct WhatsApp thread"
                >
                  <FaWhatsapp className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Open in WhatsApp</span>
                </a>

                <div className="flex items-center gap-1 text-[#54656f]">
                  <button className="p-2 hover:bg-[#e9edef] rounded-full transition-colors" title="Search in chat">
                    <Search className="w-4 h-4" />
                  </button>
                  <button className="hidden sm:block p-2 hover:bg-[#e9edef] rounded-full transition-colors" title="Video call">
                    <Video className="w-4 h-4" />
                  </button>
                  <button className="hidden sm:block p-2 hover:bg-[#e9edef] rounded-full transition-colors" title="Voice call">
                    <Phone className="w-4 h-4" />
                  </button>
                  <button className="p-2 hover:bg-[#e9edef] rounded-full transition-colors" title="Menu">
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Chat Messages Canvas (Authentic WhatsApp Doodle Wallpaper) */}
            <div
              className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3 relative [scrollbar-width:thin] [scrollbar-color:#c1c7cd_transparent]"
              style={{
                backgroundColor: "#efeae2",
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='120' height='120' viewBox='0 0 120 120' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23000000' fill-opacity='0.035'%3E%3Cpath d='M30 15h12v12H30zm60 0h12v12H90zm-45 35h12v12H45zm40 40h12v12H85zM15 80h12v12H15zm55 0h12v12H70z'/%3E%3Ccircle cx='60' cy='20' r='5'/%3E%3Ccircle cx='20' cy='55' r='4'/%3E%3Ccircle cx='100' cy='65' r='5'/%3E%3Ccircle cx='40' cy='105' r='4'/%3E%3C/g%3E%3C/svg%3E")`
              }}
            >
              {/* Date Pill */}
              <div className="flex justify-center my-1.5 shrink-0">
                <span className="bg-white text-[#54656f] text-[12px] font-medium px-3 py-1 rounded-md shadow-2xs uppercase tracking-wider">
                  TODAY
                </span>
              </div>

              {/* End-to-End Encryption Banner */}
              <div className="flex justify-center mb-3">
                <div className="bg-[#ffeecd] border border-[#ffdf9e]/80 text-[#54656f] text-[12px] rounded-lg px-3 py-1.5 text-center max-w-sm shadow-2xs flex items-center justify-center gap-1.5">
                  <Lock size={12} className="text-[#54656f] shrink-0" />
                  <span>Messages are end-to-end encrypted. No one outside of this chat can read them.</span>
                </div>
              </div>

              {/* Messages Stream */}
              {(activeChat.messages || []).map((msg: any, idx: number) => {
                const isOutgoing = msg.sender === "bot" || msg.sender === "agent";

                if (isOutgoing) {
                  // OUTGOING MESSAGE (Fixvil Engine / Agent: WhatsApp Green #d9fdd3 on the Right)
                  return (
                    <div key={msg.id || idx} className="flex justify-end my-1">
                      <div className="bg-[#d9fdd3] text-[#111b21] rounded-lg rounded-tr-none px-3.5 py-2 text-[14.2px] shadow-[0_1px_0.5px_rgba(11,20,26,0.13)] max-w-[85%] sm:max-w-[70%] relative">
                        {/* Outgoing Speech Tail */}
                        <svg viewBox="0 0 8 13" height="13" width="8" className="absolute top-0 -right-2 text-[#d9fdd3] fill-current">
                          <path d="M2.812 0H8v11.193l-6.467-8.625C.474 1.156 1.042 0 2.812 0z" />
                        </svg>

                        {/* Confirmed Banner (if applicable) */}
                        {msg.isConfirmed && (
                          <div className="flex items-center gap-1.5 text-[#008069] font-bold text-sm mb-1">
                            <CheckCircle2 size={16} />
                            <span>{msg.confirmTitle || "Booking Confirmed! 🎟️"}</span>
                          </div>
                        )}

                        {/* Content */}
                        <p className="whitespace-pre-wrap leading-relaxed break-words">
                          {renderFormattedText(msg.text)}
                        </p>

                        {/* Interactive Option Buttons (WhatsApp Quick Reply format) */}
                        {msg.options && msg.options.length > 0 && (
                          <div className="mt-2.5 pt-2 border-t border-[#c6e7be] flex flex-col gap-1.5">
                            {msg.options.map((opt: string, optIdx: number) => (
                              <button
                                key={optIdx}
                                onClick={() => handleOptionClick(opt)}
                                className="w-full bg-white/80 hover:bg-white text-[#00a884] font-medium text-[13.5px] py-1.5 px-3 rounded-md border border-emerald-200/60 shadow-2xs transition-all active:scale-[0.99] flex items-center justify-center gap-1.5"
                              >
                                <span>{opt}</span>
                              </button>
                            ))}
                          </div>
                        )}

                        {/* Timestamp & Delivery Ticks */}
                        <div className="text-[11px] text-[#667781] float-right ml-3 mt-1 flex items-center gap-1">
                          <span>{msg.time}</span>
                          <CheckCheck size={16} className="text-[#53bdeb] inline" />
                        </div>
                      </div>
                    </div>
                  );
                }

                // INCOMING MESSAGE (Customer: Crisp White Bubble on the Left)
                return (
                  <div key={msg.id || idx} className="flex justify-start my-1">
                    <div className="bg-white text-[#111b21] rounded-lg rounded-tl-none px-3.5 py-2 text-[14.2px] shadow-[0_1px_0.5px_rgba(11,20,26,0.13)] max-w-[85%] sm:max-w-[70%] relative">
                      {/* Incoming Speech Tail */}
                      <svg viewBox="0 0 8 13" height="13" width="8" className="absolute top-0 -left-2 text-white fill-current">
                        <path d="M5.188 0H0v11.193l6.467-8.625C7.526 1.156 6.958 0 5.188 0z" />
                      </svg>

                      {/* Content */}
                      <p className="whitespace-pre-wrap leading-relaxed break-words">
                        {renderFormattedText(msg.text)}
                      </p>

                      {/* Timestamp */}
                      <div className="text-[11px] text-[#667781] float-right ml-3 mt-1">
                        <span>{msg.time}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={chatBottomRef} />
            </div>

            {/* Bottom Reply Bar */}
            <form
              onSubmit={handleSendMessage}
              className="h-[62px] px-4 bg-[#f0f2f5] border-t border-[#e9edef] flex items-center gap-3 shrink-0 z-20"
            >
              <div className="flex items-center gap-2 text-[#54656f]">
                <button
                  type="button"
                  className="p-1.5 hover:text-[#111b21] transition-colors"
                  title="Emoji"
                >
                  <Smile className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  className="p-1.5 hover:text-[#111b21] transition-colors"
                  title="Attach"
                >
                  <Paperclip className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 bg-white rounded-lg px-4 py-2.5 shadow-2xs flex items-center">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Type a message"
                  className="w-full bg-transparent border-none text-[15px] text-[#111b21] placeholder-[#8696a0] focus:outline-none"
                />
              </div>

              {inputText.trim() ? (
                <button
                  type="submit"
                  disabled={sending}
                  className="w-10 h-10 rounded-full bg-[#00a884] hover:bg-[#008f72] text-white flex items-center justify-center transition-all shadow-xs active:scale-95 shrink-0"
                  title="Send message"
                >
                  <Send className="w-4 h-4 ml-0.5" />
                </button>
              ) : (
                <button
                  type="button"
                  className="w-10 h-10 rounded-full text-[#54656f] hover:text-[#111b21] flex items-center justify-center transition-colors shrink-0"
                  title="Voice message"
                >
                  <Mic className="w-6 h-6" />
                </button>
              )}
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-[#f0f2f5] relative select-none">
            <div className="w-20 h-20 rounded-full bg-[#e9edef] flex items-center justify-center mb-6 text-[#8696a0]">
              <FaWhatsapp className="w-12 h-12 text-[#00a884]" />
            </div>
            <h2 className="text-[#41525d] text-[32px] font-light tracking-tight mb-3">
              WhatsApp Web
            </h2>
            <p className="text-[14px] text-[#667781] max-w-md leading-relaxed mb-8">
              Send and receive customer messages seamlessly without keeping your phone online.
              Synchronized with your Fixvil Automated Customer Flows.
            </p>
            <div className="flex items-center gap-1.5 text-[13px] text-[#8696a0] absolute bottom-8">
              <Lock size={13} />
              <span>End-to-end encrypted</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
