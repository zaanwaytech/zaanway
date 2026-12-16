"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import LogoLink from "@/components/common/LogoLink";
import {
  Save,
  Plus,
  Trash2,
  CreditCard,
  PlayCircle,
  CheckCircle2,
  ArrowLeft,
  Video,
  ListChecks,
} from "lucide-react";
import type { TutorialConfig } from "@/app/api/admin/config/route";

function normalizeYoutubeEmbed(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (trimmed.includes("youtube.com/embed/")) return trimmed;
  const watchMatch = trimmed.match(/[?&]v=([^&]+)/);
  if (watchMatch?.[1]) return `https://www.youtube.com/embed/${watchMatch[1]}`;
  const shortMatch = trimmed.match(/youtu\.be\/([^?&]+)/);
  if (shortMatch?.[1]) return `https://www.youtube.com/embed/${shortMatch[1]}`;
  return trimmed;
}

export default function AdminTutorialsPage() {
  const [tutorials, setTutorials] = useState<TutorialConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/config")
      .then((res) => res.json())
      .then((json) => {
        if (json?.data?.tutorials) {
          setTutorials(json.data.tutorials);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setStatusMsg(null);
    try {
      const normalizedTutorials = tutorials.map((t, idx) => ({
        ...t,
        number: idx + 1,
        videoUrl: normalizeYoutubeEmbed(t.videoUrl),
        highlights: t.highlights.filter((h) => h.trim() !== ""),
      }));
      const res = await fetch("/api/admin/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tutorials: normalizedTutorials }),
      });
      const json = await res.json();
      if (json?.success) {
        setTutorials(json.data.tutorials);
        setStatusMsg("Tutorials saved and live!");
      } else {
        setStatusMsg("Failed to save tutorials.");
      }
    } catch {
      setStatusMsg("Error saving tutorials.");
    } finally {
      setSaving(false);
    }
  };

  const addTutorial = () => {
    setTutorials((prev) => [
      ...prev,
      {
        number: prev.length + 1,
        title: "New Video Tutorial",
        duration: "3 min",
        videoUrl: "https://www.youtube.com/embed/rjnkfhKQFIo",
        description: "Explain what this tutorial covers...",
        highlights: ["Key step 1", "Key step 2"],
      },
    ]);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 font-sans flex items-center justify-center">
        <div className="animate-pulse">
          <LogoLink className="w-40 pointer-events-none" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <LogoLink className="w-28" />
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">
              Admin · Tutorials
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/admin/pricing"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <CreditCard className="w-3.5 h-3.5 text-emerald-600" />
              Pricing
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Admin Home
            </Link>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              <PlayCircle className="w-6 h-6 text-emerald-600" />
              Dashboard Tutorials
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Add YouTube links, durations, and list label text for the dashboard tutorial playlist.
            </p>
          </div>
          <button
            type="button"
            onClick={addTutorial}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs self-start"
          >
            <Plus className="w-4 h-4" />
            Add Tutorial
          </button>
        </div>

        {statusMsg && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}

        <div className="space-y-4">
          {tutorials.map((tut, tIdx) => (
            <div
              key={tIdx}
              className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Tutorial #{tIdx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => setTutorials(tutorials.filter((_, i) => i !== tIdx))}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Tutorial Title
                  </label>
                  <input
                    type="text"
                    value={tut.title}
                    onChange={(e) => {
                      const next = [...tutorials];
                      next[tIdx] = { ...tut, title: e.target.value };
                      setTutorials(next);
                    }}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Duration Label
                  </label>
                  <input
                    type="text"
                    value={tut.duration}
                    placeholder="e.g. 4 min"
                    onChange={(e) => {
                      const next = [...tutorials];
                      next[tIdx] = { ...tut, duration: e.target.value };
                      setTutorials(next);
                    }}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 mb-1">
                  <Video className="w-3.5 h-3.5 text-red-500" />
                  YouTube Video Link (watch or embed URL)
                </label>
                <input
                  type="text"
                  value={tut.videoUrl}
                  placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                  onChange={(e) => {
                    const next = [...tutorials];
                    next[tIdx] = { ...tut, videoUrl: e.target.value };
                    setTutorials(next);
                  }}
                  className="w-full px-3 py-2 text-xs font-mono border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={tut.description}
                  onChange={(e) => {
                    const next = [...tutorials];
                    next[tIdx] = { ...tut, description: e.target.value };
                    setTutorials(next);
                  }}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 mb-1">
                  <ListChecks className="w-3.5 h-3.5 text-emerald-600" />
                  List Label Text / Highlights (one per line)
                </label>
                <textarea
                  rows={3}
                  value={tut.highlights.join("\n")}
                  onChange={(e) => {
                    const next = [...tutorials];
                    next[tIdx] = { ...tut, highlights: e.target.value.split("\n") };
                    setTutorials(next);
                  }}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
