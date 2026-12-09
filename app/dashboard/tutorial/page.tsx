"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Search,
  Rocket,
  Sliders,
  Stethoscope,
  Trophy,
  ShoppingBag,
  GraduationCap,
  Briefcase,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Copy,
  Check,
  ExternalLink
} from "lucide-react";
import { TUTORIAL_CATEGORIES, TUTORIALS, TutorialCategory, TutorialItem } from "@/lib/tutorial-data";

const ICONS: Record<TutorialCategory["iconName"], React.ReactNode> = {
  rocket: <Rocket className="w-5 h-5" />,
  sliders: <Sliders className="w-5 h-5" />,
  stethoscope: <Stethoscope className="w-5 h-5" />,
  trophy: <Trophy className="w-5 h-5" />,
  shopping: <ShoppingBag className="w-5 h-5" />,
  graduation: <GraduationCap className="w-5 h-5" />,
  briefcase: <Briefcase className="w-5 h-5" />,
  check: <CheckCircle2 className="w-5 h-5" />
};

export default function TutorialPage() {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [activeTutorialId, setActiveTutorialId] = useState<string | null>(null);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("fixvil_tutorial_completed");
      if (saved) setCompletedIds(JSON.parse(saved));
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleComplete = (id: string) => {
    const next = completedIds.includes(id)
      ? completedIds.filter((x) => x !== id)
      : [...completedIds, id];
    setCompletedIds(next);
    try {
      localStorage.setItem("fixvil_tutorial_completed", JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const copyValue = (val: string) => {
    navigator.clipboard?.writeText(val);
    setCopiedText(val);
    setTimeout(() => setCopiedText(null), 1500);
  };

  const filteredTutorials = TUTORIALS.filter((t) => {
    const matchesCat = selectedCategory === "all" || t.categoryId === selectedCategory;
    const q = query.toLowerCase().trim();
    const matchesQuery =
      !q ||
      t.title.toLowerCase().includes(q) ||
      t.whatYouWillBuild.toLowerCase().includes(q) ||
      t.steps.some((s) => s.toLowerCase().includes(q));
    return matchesCat && matchesQuery;
  });

  const activeTutorial: TutorialItem | undefined = TUTORIALS.find((t) => t.id === activeTutorialId);
  const activeIdx = activeTutorial ? TUTORIALS.findIndex((t) => t.id === activeTutorial.id) : -1;

  if (activeTutorial) {
    const prev = activeIdx > 0 ? TUTORIALS[activeIdx - 1] : null;
    const next = activeIdx < TUTORIALS.length - 1 ? TUTORIALS[activeIdx + 1] : null;
    const isDone = completedIds.includes(activeTutorial.id);

    return (
      <div className="p-6 max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveTutorialId(null)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Tutorials
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleComplete(activeTutorial.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border ${
                isDone
                  ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                  : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {isDone ? "Completed" : "Mark as Completed"}
            </button>
            <Link
              href="/dashboard/automation"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-600 text-white hover:bg-emerald-700"
            >
              Open Automation Builder <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-emerald-600 font-semibold">
              <span>{activeTutorial.difficulty}</span>
              <span>·</span>
              <span>{activeTutorial.estimatedTime}</span>
            </div>
            <h1 className="text-xl font-bold text-slate-900 mt-1">{activeTutorial.title}</h1>
            <p className="text-sm text-slate-600 mt-1">{activeTutorial.whatYouWillBuild}</p>
          </div>

          {/* Visual Workflow Diagram */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
              Visual Workflow Diagram
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              {activeTutorial.diagram.map((node, i) => (
                <React.Fragment key={i}>
                  <span className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-800">
                    {node}
                  </span>
                  {i < activeTutorial.diagram.length - 1 && (
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Sample Customer Conversation */}
          <div className="space-y-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Example Customer Conversation
            </h2>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5">
              {activeTutorial.sampleConversation.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.sender === "Customer" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-md px-3.5 py-2 rounded-xl text-xs whitespace-pre-line ${
                      msg.sender === "Customer"
                        ? "bg-emerald-600 text-white"
                        : "bg-white border border-slate-200 text-slate-800"
                    }`}
                  >
                    <span className="block text-[10px] opacity-75 mb-0.5">{msg.sender}</span>
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Step-by-Step Instructions */}
          <div className="space-y-2.5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Step-by-Step Instructions
            </h2>
            <ol className="space-y-2">
              {activeTutorial.steps.map((step, i) => (
                <li key={i} className="flex items-start gap-3 text-xs text-slate-700 leading-relaxed">
                  <span className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-700 font-semibold flex items-center justify-center shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Copyable Variables */}
          {activeTutorial.copyableVariables && activeTutorial.copyableVariables.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Useful Variables (Click to Copy)
              </h2>
              <div className="flex flex-wrap gap-2">
                {activeTutorial.copyableVariables.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => copyValue(v)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-mono text-slate-800"
                  >
                    {v}
                    {copiedText === v ? (
                      <Check className="w-3 h-3 text-emerald-600" />
                    ) : (
                      <Copy className="w-3 h-3 text-slate-400" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Common Mistakes */}
          <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 space-y-1.5">
            <h2 className="text-xs font-semibold text-amber-900">Common Mistakes to Avoid</h2>
            {activeTutorial.commonMistakes.map((m, i) => (
              <p key={i} className="text-xs text-amber-800">
                • {m}
              </p>
            ))}
          </div>
        </div>

        {/* Previous / Next Navigation */}
        <div className="flex items-center justify-between">
          {prev ? (
            <button
              type="button"
              onClick={() => setActiveTutorialId(prev.id)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
            >
              <ArrowLeft className="w-4 h-4" /> {prev.title}
            </button>
          ) : (
            <span />
          )}
          {next && (
            <button
              type="button"
              onClick={() => setActiveTutorialId(next.id)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 hover:text-emerald-700"
            >
              {next.title} <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Fixvil Learning Centre</h1>
            <p className="text-xs text-slate-500">
              Learn how to automate your business conversations, step by step.
            </p>
          </div>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tutorials..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
          />
        </div>
      </div>

      {/* Category Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {TUTORIAL_CATEGORIES.map((cat) => {
          const count = TUTORIALS.filter((t) => t.categoryId === cat.id).length;
          const isSelected = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(isSelected ? "all" : cat.id)}
              className={`text-left p-4 rounded-xl border transition-all ${
                isSelected
                  ? "bg-emerald-50/50 border-emerald-500"
                  : "bg-white border-slate-200 hover:border-slate-300"
              }`}
            >
              <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                {ICONS[cat.iconName]}
              </div>
              <h2 className="text-sm font-semibold text-slate-900">{cat.title}</h2>
              <p className="text-xs text-slate-500 mt-1 line-clamp-2">{cat.description}</p>
              <div className="text-[11px] text-slate-400 mt-3">
                {count} {count === 1 ? "tutorial" : "tutorials"} · {cat.estimatedTime}
              </div>
            </button>
          );
        })}
      </div>

      {/* Tutorial List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">
            {selectedCategory === "all"
              ? "All Tutorials"
              : TUTORIAL_CATEGORIES.find((c) => c.id === selectedCategory)?.title}
          </h2>
          {selectedCategory !== "all" && (
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className="text-xs text-emerald-600 hover:underline"
            >
              Show All
            </button>
          )}
        </div>

        {filteredTutorials.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-xs text-slate-500">
            No tutorials matched your search. Try another keyword.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredTutorials.map((tut) => {
              const isDone = completedIds.includes(tut.id);
              return (
                <button
                  key={tut.id}
                  type="button"
                  onClick={() => setActiveTutorialId(tut.id)}
                  className="text-left bg-white border border-slate-200 hover:border-emerald-400 rounded-xl p-4 flex flex-col justify-between gap-3 transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-emerald-600">
                        {tut.difficulty} · {tut.estimatedTime}
                      </span>
                      {isDone && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3 h-3" /> Done
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 mt-1">{tut.title}</h3>
                    <p className="text-xs text-slate-500 mt-1">{tut.whatYouWillBuild}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
                    Start Tutorial <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
