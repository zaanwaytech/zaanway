"use client";

import React, { useState, useEffect, useRef } from "react";
import { X, Send, RotateCw, Smartphone, CheckCheck } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";

interface FlowButton {
  id: string;
  label: string;
  nextStepId?: string;
  description?: string;
}

interface FlowStep {
  id: string;
  name: string;
  enabled: boolean;
  messageType: "text" | "buttons" | "list" | "image" | "document" | "collection_list";
  messageText: string;
  buttons?: FlowButton[];
  collectVariable?: string;
  defaultNextStepId?: string;
  fallbackMessage?: string;
}

interface PreviewMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
  time: string;
  buttons?: FlowButton[];
}

interface MobileLivePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  businessName: string;
  welcomeMessage: string;
  fallbackMessage?: string;
  rules?: Array<{ id: string; trigger: string; replyText: string; enabled: boolean }>;
}

function getCurrentTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function interpolateText(text: string, vars: Record<string, string>) {
  return text.replace(/\{\{(\w+)\}\}/g, (_, key) => vars[key] ?? `{{${key}}}`);
}

export default function MobileLivePreviewModal({
  isOpen,
  onClose,
  businessName,
  welcomeMessage,
  fallbackMessage = "Thanks for reaching out! Our team will get back to you shortly.",
  rules = [],
}: MobileLivePreviewModalProps) {
  const [messages, setMessages] = useState<PreviewMessage[]>([]);
  const [input, setInput] = useState("");
  const [flowSteps, setFlowSteps] = useState<FlowStep[]>([]);
  const [entryStepId, setEntryStepId] = useState<string>("");
  const [currentStepId, setCurrentStepId] = useState<string | null>(null);
  const [variables, setVariables] = useState<Record<string, string>>({});
  const [loadingFlow, setLoadingFlow] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const startPreview = (steps: FlowStep[], entryId: string) => {
    const enabledSteps = steps.filter((s) => s.enabled !== false);
    const firstStep =
      enabledSteps.find((s) => s.id === entryId) || enabledSteps[0] || null;

    setVariables({});
    if (firstStep) {
      setCurrentStepId(firstStep.id);
      setMessages([
        {
          id: "user-init",
          sender: "user",
          text: "Hi",
          time: getCurrentTime(),
        },
        {
          id: `bot-${firstStep.id}`,
          sender: "bot",
          text: firstStep.messageText || welcomeMessage,
          time: getCurrentTime(),
          buttons: firstStep.buttons?.filter((b) => b.label?.trim()),
        },
      ]);
    } else {
      setCurrentStepId(null);
      setMessages([
        {
          id: "user-init",
          sender: "user",
          text: "Hi",
          time: getCurrentTime(),
        },
        {
          id: "bot-init",
          sender: "bot",
          text:
            welcomeMessage?.trim() ||
            `Hello! 👋 Welcome to ${businessName || "our business"}. How can we help you today?`,
          time: getCurrentTime(),
        },
      ]);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setLoadingFlow(true);
    fetch("/api/flows")
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        const steps: FlowStep[] = data?.flow?.draftSteps || [];
        const entryId: string = data?.flow?.entryStepId || steps[0]?.id || "";
        setFlowSteps(steps);
        setEntryStepId(entryId);
        startPreview(steps, entryId);
      })
      .catch(() => {
        if (!cancelled) startPreview([], "");
      })
      .finally(() => {
        if (!cancelled) setLoadingFlow(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  if (!isOpen) return null;

  const handleSend = (textToSend?: string, clickedButton?: FlowButton) => {
    const query = (textToSend ?? input).trim();
    if (!query) return;

    const userMsg: PreviewMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: query,
      time: getCurrentTime(),
    };

    const nextVars = { ...variables };
    const currentStep = flowSteps.find((s) => s.id === currentStepId);

    let nextStep: FlowStep | undefined;

    if (currentStep) {
      if (clickedButton?.nextStepId) {
        nextStep = flowSteps.find((s) => s.id === clickedButton.nextStepId && s.enabled !== false);
      } else {
        const matchedBtn = currentStep.buttons?.find(
          (b) => b.label.trim().toLowerCase() === query.toLowerCase()
        );
        if (matchedBtn?.nextStepId) {
          nextStep = flowSteps.find((s) => s.id === matchedBtn.nextStepId && s.enabled !== false);
        } else {
          if (currentStep.collectVariable) {
            nextVars[currentStep.collectVariable] = query;
            setVariables(nextVars);
          }
          if (currentStep.defaultNextStepId) {
            nextStep = flowSteps.find(
              (s) => s.id === currentStep.defaultNextStepId && s.enabled !== false
            );
          }
        }
      }
    }

    if (nextStep) {
      setCurrentStepId(nextStep.id);
      const botMsg: PreviewMessage = {
        id: `bot-${Date.now() + 1}`,
        sender: "bot",
        text: interpolateText(nextStep.messageText || "", nextVars),
        time: getCurrentTime(),
        buttons: nextStep.buttons?.filter((b) => b.label?.trim()),
      };
      setMessages((prev) => [...prev, userMsg, botMsg]);
    } else {
      const lower = query.toLowerCase();
      const matchedRule = rules.find(
        (r) =>
          r.enabled &&
          r.trigger
            .split(",")
            .map((t) => t.trim().toLowerCase())
            .some((t) => t && lower.includes(t))
      );

      let botReply = currentStep?.fallbackMessage || fallbackMessage;
      if (matchedRule) {
        botReply = matchedRule.replyText;
      } else if (["hi", "hello", "hey", "start", "menu"].includes(lower)) {
        startPreview(flowSteps, entryStepId);
        if (!textToSend) setInput("");
        return;
      }

      const botMsg: PreviewMessage = {
        id: `bot-${Date.now() + 1}`,
        sender: "bot",
        text: interpolateText(botReply, nextVars),
        time: getCurrentTime(),
      };
      setMessages((prev) => [...prev, userMsg, botMsg]);
    }

    if (!textToSend) setInput("");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="relative flex flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar above phone */}
        <div className="mb-3 flex items-center justify-between w-full max-w-[360px] text-white">
          <div className="flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-emerald-400" />
            <span className="text-sm font-bold">Mobile Live Preview</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => startPreview(flowSteps, entryStepId)}
              title="Restart Preview"
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <RotateCw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              title="Close Preview"
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Phone Frame */}
        <div className="w-[340px] sm:w-[360px] h-[640px] bg-slate-900 rounded-[44px] p-3 shadow-2xl border-4 border-slate-800 flex flex-col relative">
          {/* Notch */}
          <div className="absolute top-3 left-1/2 -translate-x-1/2 w-28 h-5 bg-slate-900 rounded-b-2xl z-20 flex items-center justify-center">
            <div className="w-10 h-1 bg-slate-700 rounded-full" />
          </div>

          {/* Screen */}
          <div className="flex-1 bg-[#efeae2] rounded-[34px] overflow-hidden flex flex-col">
            {/* WhatsApp Header */}
            <div className="bg-[#075e54] text-white pt-7 pb-3 px-4 flex items-center gap-3 shadow-sm">
              <div className="w-9 h-9 rounded-full bg-emerald-500 flex items-center justify-center shrink-0">
                <FaWhatsapp className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold truncate">{businessName || "Your Business"}</p>
                <p className="text-[11px] text-emerald-200">
                  {loadingFlow ? "Syncing flow..." : "Online · Flow Synced"}
                </p>
              </div>
            </div>

            {/* Chat Messages */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-3 space-y-2.5"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.sender === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[82%] rounded-2xl px-3 py-2 text-xs shadow-xs whitespace-pre-wrap ${
                      msg.sender === "user"
                        ? "bg-[#d9fdd3] text-slate-900 rounded-tr-xs"
                        : "bg-white text-slate-800 rounded-tl-xs"
                    }`}
                  >
                    <p>{msg.text}</p>
                    <div className="flex items-center justify-end gap-1 mt-1 text-[10px] text-slate-400">
                      <span>{msg.time}</span>
                      {msg.sender === "user" && (
                        <CheckCheck className="w-3 h-3 text-sky-500" />
                      )}
                    </div>
                  </div>

                  {msg.buttons && msg.buttons.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1.5 max-w-[85%]">
                      {msg.buttons.map((btn) => (
                        <button
                          key={btn.id}
                          type="button"
                          onClick={() => handleSend(btn.label, btn)}
                          className="px-2.5 py-1.5 bg-white hover:bg-emerald-50 text-[#00a884] border border-emerald-200 rounded-xl text-[11px] font-semibold shadow-2xs transition-colors text-left"
                        >
                          {btn.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="bg-[#f0f2f5] p-2.5 flex items-center gap-2 border-t border-slate-200"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 bg-white rounded-full px-3.5 py-2 text-xs text-slate-800 border border-slate-200 focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                className="w-8 h-8 rounded-full bg-[#00a884] hover:bg-[#008f6f] text-white flex items-center justify-center shrink-0 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
