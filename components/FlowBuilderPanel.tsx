"use client";

import React, { useEffect, useState, useRef } from "react";
import {
  Plus,
  Trash2,
  Copy,
  Save,
  UploadCloud,
  RotateCcw,
  ChevronUp,
  ChevronDown,
  Search,
  MessageSquare,
  MousePointerClick,
  List,
  Database,
  Image as ImageIcon,
  ArrowRight,
  ChevronRight,
  Smartphone,
  Play,
  RotateCw,
  Send,
  CheckCheck,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";

interface FlowButton {
  id: string;
  label: string;
  nextStepId?: string;
  description?: string;
}

interface FlowCondition {
  variable: string;
  operator: "eq" | "neq" | "gt" | "lt" | "gte" | "lte" | "contains" | "not_contains" | "exists" | "is_empty" | "is_not_empty";
  value: string;
}

interface FlowBranch {
  id: string;
  logic: "AND" | "OR";
  conditions: FlowCondition[];
  nextStepId: string;
}

interface FlowValidation {
  required?: boolean;
  type?: "text" | "number" | "email" | "phone" | "date" | "time";
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  retryMessage?: string;
}

interface FlowStep {
  id: string;
  name: string;
  enabled: boolean;
  messageType: "text" | "buttons" | "list" | "image" | "document" | "collection_list";
  messageText: string;
  mediaUrl?: string;
  buttons?: FlowButton[];
  collectionSlug?: string;
  collectionFilterVariable?: string;
  collectVariable?: string;
  validation?: FlowValidation;
  branches?: FlowBranch[];
  defaultNextStepId?: string;
  fallbackMessage?: string;
  actions?: Array<{ type: string; config: Record<string, any> }>;
}

export default function FlowBuilderPanel() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [steps, setSteps] = useState<FlowStep[]>([]);
  const [entryStepId, setEntryStepId] = useState("step_greeting");
  const [publishedVersion, setPublishedVersion] = useState(0);
  const [versions, setVersions] = useState<any[]>([]);
  const [selectedStepIdx, setSelectedStepIdx] = useState<number>(0);
  const [stepSearch, setStepSearch] = useState("");
  const [showInputSection, setShowInputSection] = useState(false);
  const [showActionsAccordion, setShowActionsAccordion] = useState(false);
  const [showBranchesAccordion, setShowBranchesAccordion] = useState(false);
  const [previewMode, setPreviewMode] = useState<"step" | "full">("step");
  const [simMessages, setSimMessages] = useState<Array<{ id: string; sender: "user" | "bot"; text: string; buttons?: FlowButton[] }>>([]);
  const [simStepId, setSimStepId] = useState<string | null>(null);
  const [simVars, setSimVars] = useState<Record<string, string>>({});
  const [simInput, setSimInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    fetch("/api/flows")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.flow) {
          setSteps(data.flow.draftSteps || []);
          setEntryStepId(data.flow.draftSettings?.entryStepId || "step_greeting");
          setPublishedVersion(data.flow.publishedVersionNumber || 0);
          setVersions(data.versions || []);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const saveDraft = async () => {
    setSaving(true);
    setStatusMsg(null);
    const validEntryId = steps.some((s) => s.id === entryStepId) ? entryStepId : (steps[0]?.id || "");
    if (validEntryId && validEntryId !== entryStepId) {
      setEntryStepId(validEntryId);
    }
    try {
      const res = await fetch("/api/flows", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          draftSteps: steps,
          draftSettings: {
            entryStepId: validEntryId,
            triggerKeywords: ["hi", "hello", "hey", "start", "menu", "restart", "help"],
            fallbackMessage: "Sorry, I didn't understand that. Type 'hi' to restart.",
            sessionTimeoutMinutes: 60
          }
        })
      });
      const data = await res.json();
      setStatusMsg(data.success ? "Draft saved." : data.error || "Failed to save draft.");
    } finally {
      setSaving(false);
    }
  };

  const publishFlow = async () => {
    setPublishing(true);
    setStatusMsg(null);
    try {
      await saveDraft();
      const res = await fetch("/api/flows/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "publish" })
      });
      const data = await res.json();
      if (data.success) {
        setPublishedVersion(data.version.versionNumber);
        setVersions((prev) => [data.version, ...prev]);
        setStatusMsg(`Published v${data.version.versionNumber} live!`);
      } else {
        setStatusMsg(data.error || "Publish failed.");
      }
    } finally {
      setPublishing(false);
    }
  };

  const rollback = async (versionNumber: number) => {
    const res = await fetch("/api/flows/publish", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "rollback", rollbackVersionNumber: versionNumber })
    });
    const data = await res.json();
    if (data.success) {
      setSteps(data.flow.draftSteps || []);
      setPublishedVersion(versionNumber);
      setStatusMsg(`Rolled back to v${versionNumber}.`);
    }
  };

  const addStep = () => {
    const id = `step_${Date.now()}`;
    const newStep: FlowStep = {
      id,
      name: `New Step ${steps.length + 1}`,
      enabled: true,
      messageType: "text",
      messageText: "Enter your message here..."
    };
    setSteps([...steps, newStep]);
    setSelectedStepIdx(steps.length);
  };

  const duplicateStep = (idx: number) => {
    const src = steps[idx];
    const copy: FlowStep = {
      ...JSON.parse(JSON.stringify(src)),
      id: `step_${Date.now()}`,
      name: `${src.name} (Copy)`
    };
    const next = [...steps];
    next.splice(idx + 1, 0, copy);
    setSteps(next);
    setSelectedStepIdx(idx + 1);
  };

  const deleteStep = (idx: number) => {
    const next = steps.filter((_, i) => i !== idx);
    setSteps(next);
    setSelectedStepIdx(Math.max(0, idx - 1));
  };

  const moveStep = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= steps.length) return;
    const next = [...steps];
    [next[idx], next[target]] = [next[target], next[idx]];
    setSteps(next);
    setSelectedStepIdx(target);
  };

  const updateSelected = (patch: Partial<FlowStep>) => {
    setSteps(steps.map((s, i) => (i === selectedStepIdx ? { ...s, ...patch } : s)));
  };

  const current = steps[selectedStepIdx];

  const availableVariables = Array.from(
    new Set([
      "customer.name",
      "selection.item",
      "booking.ref",
      ...steps.map((s) => s.collectVariable).filter((v): v is string => Boolean(v && v.trim())),
    ])
  );

  const insertVariableAtCursor = (variable: string) => {
    if (!current) return;
    const token = `{{${variable}}}`;
    const el = textareaRef.current;
    if (!el) {
      updateSelected({ messageText: (current.messageText || "") + token });
      return;
    }
    const start = el.selectionStart ?? current.messageText.length;
    const end = el.selectionEnd ?? current.messageText.length;
    const nextText =
      current.messageText.slice(0, start) + token + current.messageText.slice(end);
    updateSelected({ messageText: nextText });
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + token.length, start + token.length);
    });
  };

  const startFullFlowSim = () => {
    const enabled = steps.filter((s) => s.enabled !== false);
    const first = enabled.find((s) => s.id === entryStepId) || enabled[0];
    setSimVars({});
    if (!first) {
      setSimStepId(null);
      setSimMessages([
        { id: "sim-empty", sender: "bot", text: "No enabled steps in this flow yet." },
      ]);
      return;
    }
    setSimStepId(first.id);
    setSimMessages([
      { id: "sim-u0", sender: "user", text: "Hi" },
      {
        id: `sim-b0-${first.id}`,
        sender: "bot",
        text: first.messageText || "(Empty message)",
        buttons: first.buttons?.filter((b) => b.label?.trim()),
      },
    ]);
  };

  const handleSimSend = (textToSend?: string, clickedBtn?: FlowButton) => {
    const query = (textToSend ?? simInput).trim();
    if (!query) return;

    const userMsg = { id: `sim-u-${Date.now()}`, sender: "user" as const, text: query };
    const nextVars = { ...simVars };
    const activeStep = steps.find((s) => s.id === simStepId);
    let nextStep: FlowStep | undefined;

    if (activeStep) {
      if (clickedBtn?.nextStepId) {
        nextStep = steps.find((s) => s.id === clickedBtn.nextStepId && s.enabled !== false);
      } else {
        const matchedBtn = activeStep.buttons?.find(
          (b) => b.label.trim().toLowerCase() === query.toLowerCase()
        );
        if (matchedBtn?.nextStepId) {
          nextStep = steps.find((s) => s.id === matchedBtn.nextStepId && s.enabled !== false);
        } else {
          if (activeStep.collectVariable) {
            nextVars[activeStep.collectVariable] = query;
            setSimVars(nextVars);
          }
          if (activeStep.defaultNextStepId) {
            nextStep = steps.find(
              (s) => s.id === activeStep.defaultNextStepId && s.enabled !== false
            );
          }
        }
      }
    }

    if (nextStep) {
      setSimStepId(nextStep.id);
      const interpolated = (nextStep.messageText || "").replace(
        /\{\{(\w+(?:\.\w+)?)\}\}/g,
        (_, k) => nextVars[k] ?? `{{${k}}}`
      );
      setSimMessages((prev) => [
        ...prev,
        userMsg,
        {
          id: `sim-b-${Date.now() + 1}`,
          sender: "bot",
          text: interpolated || "(Empty message)",
          buttons: nextStep?.buttons?.filter((b) => b.label?.trim()),
        },
      ]);
    } else {
      setSimMessages((prev) => [
        ...prev,
        userMsg,
        {
          id: `sim-b-${Date.now() + 1}`,
          sender: "bot",
          text: activeStep?.fallbackMessage || "End of flow reached. Click Restart to test again.",
        },
      ]);
    }

    if (!textToSend) setSimInput("");
  };

  const getStepTypeMeta = (type: FlowStep["messageType"]) => {
    switch (type) {
      case "buttons":
        return { Icon: MousePointerClick, color: "text-indigo-600 bg-indigo-50" };
      case "list":
        return { Icon: List, color: "text-violet-600 bg-violet-50" };
      case "collection_list":
        return { Icon: Database, color: "text-amber-600 bg-amber-50" };
      case "image":
        return { Icon: ImageIcon, color: "text-pink-600 bg-pink-50" };
      default:
        return { Icon: MessageSquare, color: "text-emerald-600 bg-emerald-50" };
    }
  };

  const filteredSteps = steps
    .map((s, idx) => ({ step: s, idx }))
    .filter(
      ({ step }) =>
        !stepSearch.trim() ||
        step.name.toLowerCase().includes(stepSearch.toLowerCase()) ||
        step.id.toLowerCase().includes(stepSearch.toLowerCase())
    );

  if (loading) {
    return <div className="p-6 text-sm text-slate-500">Loading dynamic flow builder...</div>;
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Dynamic Conversation Flow Builder</h3>
          <p className="text-xs text-slate-500">
            Published: v{publishedVersion} · Build unlimited steps, buttons, collections &amp; actions.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={saveDraft}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? "Saving..." : "Save Draft"}
          </button>
          <button
            type="button"
            onClick={publishFlow}
            disabled={publishing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            {publishing ? "Publishing..." : "Publish Live"}
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="text-xs px-3 py-2 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
          {statusMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Pane 1: Step List */}
        <div className="lg:col-span-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Flow Steps ({steps.length})
            </span>
            <button
              type="button"
              onClick={addStep}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" /> Add Step
            </button>
          </div>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={stepSearch}
              onChange={(e) => setStepSearch(e.target.value)}
              placeholder="Search steps..."
              className="w-full pl-8 pr-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div className="space-y-1.5 max-h-[520px] overflow-y-auto pr-1">
            {filteredSteps.map(({ step: s, idx }) => {
              const branchCount = (s.buttons?.length || 0) + (s.branches?.length || 0);
              return (
                <div
                  key={s.id}
                  onClick={() => setSelectedStepIdx(idx)}
                  className={`p-2.5 rounded-xl border cursor-pointer flex items-center justify-between gap-2 text-xs transition-all ${
                    idx === selectedStepIdx
                      ? "border-emerald-500 bg-emerald-50/60 text-slate-900 shadow-2xs"
                      : "border-slate-200 hover:bg-slate-50 text-slate-700"
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[10px] font-bold text-slate-400 w-4 shrink-0">
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="font-semibold truncate">{s.name}</div>
                      <div className="text-[10px] text-slate-400 flex items-center gap-1.5">
                        <span>{s.messageType}</span>
                        {branchCount > 0 && (
                          <span className="px-1.5 py-0.2 bg-slate-100 text-slate-600 rounded-full font-medium">
                            {branchCount} {branchCount === 1 ? "route" : "routes"}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    <button type="button" onClick={(e) => { e.stopPropagation(); moveStep(idx, -1); }} className="p-1 hover:text-slate-900"><ChevronUp className="w-3 h-3" /></button>
                    <button type="button" onClick={(e) => { e.stopPropagation(); moveStep(idx, 1); }} className="p-1 hover:text-slate-900"><ChevronDown className="w-3 h-3" /></button>
                    <button type="button" onClick={(e) => { e.stopPropagation(); duplicateStep(idx); }} className="p-1 hover:text-slate-900"><Copy className="w-3 h-3" /></button>
                    <button type="button" onClick={(e) => { e.stopPropagation(); deleteStep(idx); }} className="p-1 hover:text-red-600"><Trash2 className="w-3 h-3" /></button>
                  </div>
                </div>
              );
            })}
          </div>

          {versions.length > 1 && (
            <div className="pt-3 border-t border-slate-100">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block mb-2">
                Version History
              </span>
              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                {versions.map((v) => {
                  const isLive = v.versionNumber === publishedVersion;
                  return (
                    <div
                      key={v._id}
                      className={`flex items-center justify-between px-3 py-2 rounded-xl border text-xs transition-colors ${
                        isLive
                          ? "bg-emerald-50/70 border-emerald-200 text-emerald-900"
                          : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">v{v.versionNumber}</span>
                        {isLive && (
                          <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-100 text-emerald-700 rounded-full">
                            Live
                          </span>
                        )}
                      </div>
                      {!isLive && (
                        <button
                          type="button"
                          onClick={() => rollback(v.versionNumber)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 transition-colors"
                        >
                          <RotateCcw className="w-3 h-3" /> Rollback
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Pane 2: Step Editor */}
        {current && (
          <div className="lg:col-span-8 space-y-4 border border-slate-200 rounded-xl p-4 bg-slate-50/40">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Step Name</label>
                <input
                  type="text"
                  value={current.name}
                  onChange={(e) => updateSelected({ name: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Message Type</label>
                <select
                  value={current.messageType}
                  onChange={(e) => updateSelected({ messageType: e.target.value as any })}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                >
                  <option value="text">Text Message</option>
                  <option value="buttons">Reply Buttons</option>
                  <option value="list">List Message</option>
                  <option value="collection_list">Dynamic Collection List</option>
                  <option value="image">Image Message</option>
                </select>
              </div>
            </div>

            <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-2">
              <label className="block text-xs font-medium text-slate-700">
                Message Text
              </label>
              <textarea
                ref={textareaRef}
                rows={3}
                value={current.messageText}
                onChange={(e) => updateSelected({ messageText: e.target.value })}
                className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-500"
              />
              <div className="space-y-1.5 pt-0.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-medium text-slate-400">Insert variable:</span>
                  {availableVariables.map((v) => {
                    const desc =
                      v === "customer.name"
                        ? "Customer's WhatsApp name"
                        : v === "selection.item"
                        ? "Selected service / product"
                        : v === "booking.ref"
                        ? "Booking reference ID"
                        : `Saved user input (${v})`;
                    return (
                      <button
                        key={v}
                        type="button"
                        title={desc}
                        onClick={() => insertVariableAtCursor(v)}
                        className="px-2 py-0.5 text-[10px] font-mono font-medium bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded-full transition-colors"
                      >
                        {`{{${v}}}`}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[10px] text-slate-400">
                  <span className="font-mono text-slate-500">{"{{customer.name}}"}</span> = Customer name ·{" "}
                  <span className="font-mono text-slate-500">{"{{selection.item}}"}</span> = Selected item ·{" "}
                  <span className="font-mono text-slate-500">{"{{booking.ref}}"}</span> = Booking ID
                </p>
              </div>
            </div>

            {(current.messageType === "buttons" || current.messageType === "list") && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-slate-600">Buttons / Options</label>
                  <button
                    type="button"
                    onClick={() =>
                      updateSelected({
                        buttons: [
                          ...(current.buttons || []),
                          { id: `btn_${Date.now()}`, label: "New Option", nextStepId: "" }
                        ]
                      })
                    }
                    className="text-xs text-emerald-600 hover:underline"
                  >
                    + Add Option
                  </button>
                </div>
                {(current.buttons || []).map((b, bIdx) => (
                  <div key={b.id} className="grid grid-cols-12 gap-1.5 items-center bg-white p-2 rounded-lg border border-slate-200">
                    <input
                      type="text"
                      value={b.label}
                      placeholder="Button Label"
                      onChange={(e) => {
                        const next = [...(current.buttons || [])];
                        next[bIdx] = { ...next[bIdx], label: e.target.value };
                        updateSelected({ buttons: next });
                      }}
                      className="col-span-4 px-2 py-1 text-xs border border-slate-200 rounded"
                    />
                    <div className="col-span-2 flex items-center justify-center gap-0.5 text-[10px] font-medium text-slate-400">
                      <span>goes to</span>
                      <ArrowRight className="w-3 h-3 text-emerald-500" />
                    </div>
                    <select
                      value={b.nextStepId || ""}
                      onChange={(e) => {
                        const next = [...(current.buttons || [])];
                        next[bIdx] = { ...next[bIdx], nextStepId: e.target.value };
                        updateSelected({ buttons: next });
                      }}
                      className="col-span-5 px-2 py-1 text-xs border border-slate-200 rounded bg-white"
                    >
                      <option value="">-- Next Step --</option>
                      {steps.map((st) => (
                        <option key={st.id} value={st.id}>{st.name}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        const next = (current.buttons || []).filter((_, i) => i !== bIdx);
                        updateSelected({ buttons: next });
                      }}
                      className="col-span-1 text-red-500 hover:text-red-700 flex justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {(current.messageType === "text" || current.messageType === "image") && (
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Next Step (Default)</label>
                <select
                  value={current.defaultNextStepId || ""}
                  onChange={(e) => updateSelected({ defaultNextStepId: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                >
                  <option value="">-- None (End / Wait) --</option>
                  {steps.map((st) => (
                    <option key={st.id} value={st.id}>{st.name}</option>
                  ))}
                </select>
              </div>
            )}

            {current.messageType === "collection_list" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Collection Slug</label>
                  <input
                    type="text"
                    value={current.collectionSlug || ""}
                    placeholder="e.g. turf_slots or cakes"
                    onChange={(e) => updateSelected({ collectionSlug: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Next Step After Selection</label>
                  <select
                    value={current.defaultNextStepId || ""}
                    onChange={(e) => updateSelected({ defaultNextStepId: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="">-- None --</option>
                    {steps.map((st) => (
                      <option key={st.id} value={st.id}>{st.name}</option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Filter by Variable (optional, e.g. selection.pitch)
                  </label>
                  <input
                    type="text"
                    value={current.collectionFilterVariable || ""}
                    placeholder="e.g. selection.pitch (shows only 5v5, 7v7, or 11v11)"
                    onChange={(e) => updateSelected({ collectionFilterVariable: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
            )}

            {/* Input Collection & Validation */}
            <div className="border-t border-slate-100 pt-3 space-y-2">
              <span className="text-xs font-semibold text-slate-600 block">Customer Input &amp; Validation</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={current.collectVariable || ""}
                  placeholder="Save to variable (e.g. customer.email)"
                  onChange={(e) => updateSelected({ collectVariable: e.target.value })}
                  className="px-2 py-1 text-xs border border-slate-200 rounded"
                />
                <select
                  value={current.validation?.type || "text"}
                  onChange={(e) =>
                    updateSelected({
                      validation: { ...(current.validation || {}), type: e.target.value as FlowValidation["type"] }
                    })
                  }
                  className="px-2 py-1 text-xs border border-slate-200 rounded bg-white"
                >
                  <option value="text">Text</option>
                  <option value="number">Number</option>
                  <option value="email">Email</option>
                  <option value="phone">Phone</option>
                  <option value="date">Date</option>
                  <option value="time">Time</option>
                </select>
                <label className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                  <input
                    type="checkbox"
                    checked={Boolean(current.validation?.required)}
                    onChange={(e) =>
                      updateSelected({
                        validation: { ...(current.validation || {}), required: e.target.checked }
                      })
                    }
                  />
                  Required
                </label>
              </div>
              <input
                type="text"
                value={current.validation?.retryMessage || ""}
                placeholder="Retry message if invalid..."
                onChange={(e) =>
                  updateSelected({
                    validation: { ...(current.validation || {}), retryMessage: e.target.value }
                  })
                }
                className="w-full px-2 py-1 text-xs border border-slate-200 rounded"
              />
            </div>

            {/* Predefined Backend Actions */}
            <div className="border-t border-slate-100 pt-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600">Backend Actions</span>
                <button
                  type="button"
                  onClick={() =>
                    updateSelected({
                      actions: [...(current.actions || []), { type: "create_booking", config: {} }]
                    })
                  }
                  className="text-xs text-emerald-600 hover:underline"
                >
                  + Add Action
                </button>
              </div>
              {(current.actions || []).map((act, aIdx) => (
                <div key={aIdx} className="flex items-center gap-2">
                  <select
                    value={act.type}
                    onChange={(e) => {
                      const next = [...(current.actions || [])];
                      next[aIdx] = { ...next[aIdx], type: e.target.value };
                      updateSelected({ actions: next });
                    }}
                    className="flex-1 px-2 py-1 text-xs border border-slate-200 rounded bg-white"
                  >
                    <option value="save_variable">Save Variable</option>
                    <option value="check_availability">Check Availability</option>
                    <option value="create_booking">Create Booking</option>
                    <option value="cancel_booking">Cancel Booking</option>
                    <option value="add_to_order">Add to Order</option>
                    <option value="calculate_total">Calculate Total</option>
                    <option value="create_order">Create Order</option>
                    <option value="handoff_human">Handoff to Human</option>
                    <option value="send_notification">Send Notification</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => updateSelected({ actions: (current.actions || []).filter((_, i) => i !== aIdx) })}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Conditional Branching (AND / OR) */}
            <div className="border-t border-slate-100 pt-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600">Conditional Branches</span>
                <button
                  type="button"
                  onClick={() =>
                    updateSelected({
                      branches: [
                        ...(current.branches || []),
                        {
                          id: `br_${Date.now()}`,
                          logic: "AND",
                          conditions: [{ variable: "selection.pitch", operator: "eq", value: "" }],
                          nextStepId: ""
                        }
                      ]
                    })
                  }
                  className="text-xs text-emerald-600 hover:underline"
                >
                  + Add Branch
                </button>
              </div>
              {(current.branches || []).map((br, brIdx) => (
                <div key={br.id} className="p-2 border border-slate-200 rounded space-y-1.5 bg-slate-50/50">
                  <div className="flex items-center gap-2">
                    <select
                      value={br.logic}
                      onChange={(e) => {
                        const next = [...(current.branches || [])];
                        next[brIdx] = { ...next[brIdx], logic: e.target.value as "AND" | "OR" };
                        updateSelected({ branches: next });
                      }}
                      className="px-2 py-1 text-xs border border-slate-200 rounded bg-white"
                    >
                      <option value="AND">AND</option>
                      <option value="OR">OR</option>
                    </select>
                    <select
                      value={br.nextStepId}
                      onChange={(e) => {
                        const next = [...(current.branches || [])];
                        next[brIdx] = { ...next[brIdx], nextStepId: e.target.value };
                        updateSelected({ branches: next });
                      }}
                      className="flex-1 px-2 py-1 text-xs border border-slate-200 rounded bg-white"
                    >
                      <option value="">-- Target Step --</option>
                      {steps.map((st) => (
                        <option key={st.id} value={st.id}>{st.name}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => updateSelected({ branches: (current.branches || []).filter((_, i) => i !== brIdx) })}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {br.conditions.map((c, cIdx) => (
                    <div key={cIdx} className="grid grid-cols-3 gap-1.5">
                      <input
                        type="text"
                        value={c.variable}
                        placeholder="Variable"
                        onChange={(e) => {
                          const next = [...(current.branches || [])];
                          next[brIdx].conditions[cIdx] = { ...c, variable: e.target.value };
                          updateSelected({ branches: next });
                        }}
                        className="px-2 py-1 text-xs border border-slate-200 rounded bg-white"
                      />
                      <select
                        value={c.operator}
                        onChange={(e) => {
                          const next = [...(current.branches || [])];
                          next[brIdx].conditions[cIdx] = { ...c, operator: e.target.value as FlowCondition["operator"] };
                          updateSelected({ branches: next });
                        }}
                        className="px-2 py-1 text-xs border border-slate-200 rounded bg-white"
                      >
                        <option value="eq">Equals</option>
                        <option value="neq">Not Equals</option>
                        <option value="contains">Contains</option>
                        <option value="not_contains">Not Contains</option>
                        <option value="gt">Greater Than</option>
                        <option value="lt">Less Than</option>
                        <option value="is_empty">Is Empty</option>
                        <option value="is_not_empty">Is Not Empty</option>
                      </select>
                      <input
                        type="text"
                        value={c.value}
                        placeholder="Value"
                        onChange={(e) => {
                          const next = [...(current.branches || [])];
                          next[brIdx].conditions[cIdx] = { ...c, value: e.target.value };
                          updateSelected({ branches: next });
                        }}
                        className="px-2 py-1 text-xs border border-slate-200 rounded bg-white"
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
