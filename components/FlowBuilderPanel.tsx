"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2, Copy, Save, UploadCloud, RotateCcw, ChevronUp, ChevronDown } from "lucide-react";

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

  if (loading) {
    return <div className="p-6 text-sm text-slate-500">Loading dynamic flow builder...</div>;
  }

  const current = steps[selectedStepIdx];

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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Step List */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Flow Steps</span>
            <button
              type="button"
              onClick={addStep}
              className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 hover:text-emerald-700"
            >
              <Plus className="w-3.5 h-3.5" /> Add Step
            </button>
          </div>
          <div className="space-y-1.5 max-h-96 overflow-y-auto pr-1">
            {steps.map((s, idx) => (
              <div
                key={s.id}
                onClick={() => setSelectedStepIdx(idx)}
                className={`p-2.5 rounded-lg border cursor-pointer flex items-center justify-between text-xs ${
                  idx === selectedStepIdx
                    ? "border-emerald-500 bg-emerald-50/50 text-slate-900"
                    : "border-slate-200 hover:bg-slate-50 text-slate-700"
                }`}
              >
                <div className="truncate">
                  <div className="font-medium truncate">{s.name}</div>
                  <div className="text-[11px] text-slate-400">{s.messageType} · {s.id}</div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button type="button" onClick={(e) => { e.stopPropagation(); moveStep(idx, -1); }} className="p-1 hover:text-slate-900"><ChevronUp className="w-3.5 h-3.5" /></button>
                  <button type="button" onClick={(e) => { e.stopPropagation(); moveStep(idx, 1); }} className="p-1 hover:text-slate-900"><ChevronDown className="w-3.5 h-3.5" /></button>
                  <button type="button" onClick={(e) => { e.stopPropagation(); duplicateStep(idx); }} className="p-1 hover:text-slate-900"><Copy className="w-3.5 h-3.5" /></button>
                  <button type="button" onClick={(e) => { e.stopPropagation(); deleteStep(idx); }} className="p-1 hover:text-red-600"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            ))}
          </div>

          {versions.length > 1 && (
            <div className="pt-3 border-t border-slate-100">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block mb-1.5">Version History</span>
              <div className="space-y-1 max-h-28 overflow-y-auto">
                {versions.map((v) => (
                  <div key={v._id} className="flex items-center justify-between text-xs text-slate-600">
                    <span>v{v.versionNumber}</span>
                    {v.versionNumber !== publishedVersion && (
                      <button
                        type="button"
                        onClick={() => rollback(v.versionNumber)}
                        className="inline-flex items-center gap-1 text-[11px] text-amber-600 hover:underline"
                      >
                        <RotateCcw className="w-3 h-3" /> Rollback
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Step Editor */}
        {current && (
          <div className="lg:col-span-2 space-y-4 border border-slate-200 rounded-lg p-4">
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

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Message Text (supports {"{{customer.name}}"}, {"{{selection.item}}"}, {"{{booking.ref}}"})
              </label>
              <textarea
                rows={3}
                value={current.messageText}
                onChange={(e) => updateSelected({ messageText: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
              />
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
                  <div key={b.id} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      value={b.label}
                      placeholder="Button Label"
                      onChange={(e) => {
                        const next = [...(current.buttons || [])];
                        next[bIdx] = { ...next[bIdx], label: e.target.value };
                        updateSelected({ buttons: next });
                      }}
                      className="col-span-5 px-2 py-1 text-xs border border-slate-200 rounded"
                    />
                    <select
                      value={b.nextStepId || ""}
                      onChange={(e) => {
                        const next = [...(current.buttons || [])];
                        next[bIdx] = { ...next[bIdx], nextStepId: e.target.value };
                        updateSelected({ buttons: next });
                      }}
                      className="col-span-6 px-2 py-1 text-xs border border-slate-200 rounded bg-white"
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
                      className="col-span-1 text-red-500 hover:text-red-700"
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
