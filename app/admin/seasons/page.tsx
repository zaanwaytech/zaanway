"use client";

import React, { useState } from "react";
import { Sparkles } from "lucide-react";

interface SeasonItem {
  id: string;
  name: string;
  subtitle: string;
  enabled: boolean;
}

const INITIAL_SEASONS: SeasonItem[] = [
  { id: "xmas", name: "X-mas", subtitle: "Christmas festive theme & greetings", enabled: false },
  { id: "onam", name: "Onam", subtitle: "Onam celebration theme & offers", enabled: false },
  { id: "vishu", name: "Vishu", subtitle: "Vishu festival theme & greetings", enabled: false },
  { id: "bakrid", name: "Bakrid", subtitle: "Eid al-Adha festive theme & greetings", enabled: false },
  { id: "ramzan", name: "Ramzan", subtitle: "Ramadan Kareem theme & greetings", enabled: false },
];

export default function AdminSeasonsPage() {
  const [seasons, setSeasons] = useState<SeasonItem[]>(INITIAL_SEASONS);

  const toggleSeason = (id: string) => {
    setSeasons((prev) =>
      prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s))
    );
  };

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-emerald-600" />
          Seasons &amp; Festival Themes
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Toggle seasonal themes for your website and dashboard (UI preview — functionality coming soon).
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {seasons.map((season) => (
          <div
            key={season.id}
            className={`bg-white rounded-2xl border p-5 flex items-center justify-between gap-4 shadow-2xs transition-colors ${
              season.enabled ? "border-emerald-500 bg-emerald-50/30" : "border-slate-200"
            }`}
          >
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-slate-900">{season.name}</h2>
              <p className="text-[11px] text-slate-500 mt-0.5">{season.subtitle}</p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={season.enabled}
              onClick={() => toggleSeason(season.id)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
                season.enabled ? "bg-emerald-600" : "bg-slate-200"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition duration-200 ${
                  season.enabled ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        ))}
      </div>
    </main>
  );
}
