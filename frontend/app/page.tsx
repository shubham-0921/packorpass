"use client";

import { useState } from "react";
import Link from "next/link";
import SearchBox from "@/app/components/SearchBox";
import ResultsPanel from "@/app/components/ResultsPanel";
import { SearchResponse } from "@/app/types";

const SUGGESTIONS = [
  { label: "Pressure Cooker", query: "pressure cooker",         emoji: "🥘", color: "#f97316", glow: "rgba(249,115,22,0.18)"  },
  { label: "Mixer Grinder",   query: "mixer grinder",           emoji: "🌀", color: "#818cf8", glow: "rgba(129,140,248,0.18)" },
  { label: "Tawa",            query: "tawa",                    emoji: "🍳", color: "#2dd4bf", glow: "rgba(45,212,191,0.18)"  },
  { label: "Protein Powder",  query: "whey protein powder",     emoji: "💪", color: "#fb7185", glow: "rgba(251,113,133,0.18)" },
  { label: "Hair Oil",        query: "hair oil",                emoji: "💆", color: "#a78bfa", glow: "rgba(167,139,250,0.18)" },
  { label: "Spice Box",       query: "stainless steel spice box", emoji: "🌶️", color: "#f43f5e", glow: "rgba(244,63,94,0.18)"  },
  { label: "Kadai",           query: "kadai wok",               emoji: "🫕", color: "#fbbf24", glow: "rgba(251,191,36,0.18)"  },
  { label: "Chapati Maker",   query: "chapati press roti maker", emoji: "🫓", color: "#34d399", glow: "rgba(52,211,153,0.18)"  },
];

export default function Home() {
  const [results, setResults] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSearch(query: string, weightKg: number | null) {
    setLoading(true);
    setError(null);
    setResults(null);
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, weight_kg: weightKg }),
      });
      if (!res.ok) throw new Error(`Search failed (${res.status})`);
      const data: SearchResponse = await res.json();
      setResults(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex flex-col items-center min-h-screen" style={{ background: "#0a0f14" }}>
      {/* Hero */}
      <div
        className="w-full relative overflow-hidden px-4 pt-14 pb-28 text-center"
        style={{ background: "linear-gradient(160deg, #0a0f14 0%, #0d1a24 50%, #091820 100%)" }}
      >
        {/* Grid overlay */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(rgba(45,212,191,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(45,212,191,0.04) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        {/* Glow orbs */}
        <div
          className="absolute top-[-80px] left-1/2 -translate-x-1/2 w-[500px] h-[300px] rounded-full pointer-events-none"
          style={{ background: "radial-gradient(ellipse, rgba(45,212,191,0.12) 0%, transparent 70%)" }}
        />
        <div
          className="absolute bottom-0 left-1/4 w-64 h-40 pointer-events-none"
          style={{ background: "radial-gradient(ellipse, rgba(20,184,166,0.08) 0%, transparent 70%)" }}
        />

        <div className="relative z-10">
          <span
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest mb-4 rounded-full px-3 py-1"
            style={{ color: "#2dd4bf", border: "1px solid rgba(45,212,191,0.25)", background: "rgba(45,212,191,0.08)" }}
          >
            <span>🌏</span> India → USA Packing Assistant
          </span>
          <h1 className="text-6xl font-black tracking-tight mt-3" style={{ color: "#e2e8f0" }}>
            Pack<span style={{ color: "#2dd4bf" }}>Or</span>Pass
          </h1>
          <p className="mt-4 text-lg max-w-sm mx-auto leading-relaxed" style={{ color: "#7a9bb5" }}>
            Should you carry it from India or buy it in the US? Real prices, real savings.
          </p>
        </div>
      </div>

      {/* Floating cards */}
      <div className="w-full max-w-2xl px-4 -mt-16 z-10 flex flex-col gap-4">
        {/* Student mode */}
        <Link
          href="/student"
          className="group flex items-center justify-between gap-4 rounded-2xl px-6 py-5 transition-all duration-200 hover:-translate-y-0.5"
          style={{
            background: "#111922",
            border: "1px solid #1e3040",
            boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.borderColor = "rgba(45,212,191,0.35)";
            (e.currentTarget as HTMLElement).style.boxShadow = "0 12px 40px rgba(0,0,0,0.6), 0 0 20px rgba(45,212,191,0.08)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.borderColor = "#1e3040";
            (e.currentTarget as HTMLElement).style.boxShadow = "0 8px 32px rgba(0,0,0,0.5)";
          }}
        >
          <div className="flex items-center gap-4">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
              style={{ background: "rgba(45,212,191,0.1)", border: "1px solid rgba(45,212,191,0.2)" }}
            >
              🎓
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <p className="text-sm font-bold" style={{ color: "#e2e8f0" }}>Student Mode</p>
                <span
                  className="text-xs px-2.5 py-0.5 rounded-full font-semibold text-white"
                  style={{ background: "linear-gradient(135deg, #0d9488, #0891b2)" }}
                >
                  Recommended
                </span>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: "#7a9bb5" }}>
                Pre-filled checklist of 18+ items · Weight optimizer · Savings tracker
              </p>
            </div>
          </div>
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ background: "rgba(45,212,191,0.08)", border: "1px solid rgba(45,212,191,0.15)" }}
          >
            <svg className="w-4 h-4" style={{ color: "#2dd4bf" }} fill="none" viewBox="0 0 16 16">
              <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </Link>

        {/* Divider */}
        <div className="flex items-center gap-3 px-2">
          <div className="flex-1 h-px" style={{ background: "#1e3040" }} />
          <span className="text-xs font-medium" style={{ color: "#4a6a80" }}>or search any product</span>
          <div className="flex-1 h-px" style={{ background: "#1e3040" }} />
        </div>

        {/* Search card */}
        <div
          className="rounded-2xl p-5"
          style={{ background: "#111922", border: "1px solid #1e3040", boxShadow: "0 8px 32px rgba(0,0,0,0.4)" }}
        >
          <SearchBox onSearch={handleSearch} loading={loading} />

          {/* Suggestions */}
          {!results && !loading && (
            <div className="mt-4">
              <p className="text-xs font-medium mb-3" style={{ color: "#4a6a80" }}>
                Popular searches
              </p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s.label}
                    onClick={() => handleSearch(s.query, null)}
                    className="group flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200"
                    style={{
                      background: `${s.glow}`,
                      border: `1px solid ${s.color}30`,
                      color: s.color,
                    }}
                    onMouseEnter={(e) => {
                      const el = e.currentTarget;
                      el.style.background = `${s.glow.replace("0.18", "0.28")}`;
                      el.style.borderColor = `${s.color}70`;
                      el.style.boxShadow = `0 4px 16px ${s.glow}, 0 0 0 1px ${s.color}20`;
                      el.style.transform = "translateY(-1px)";
                    }}
                    onMouseLeave={(e) => {
                      const el = e.currentTarget;
                      el.style.background = s.glow;
                      el.style.borderColor = `${s.color}30`;
                      el.style.boxShadow = "none";
                      el.style.transform = "translateY(0)";
                    }}
                  >
                    <span className="text-base leading-none">{s.emoji}</span>
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center gap-3 py-14">
            <div className="relative w-12 h-12">
              <div className="w-12 h-12 rounded-full absolute inset-0" style={{ border: "3px solid #1e3040" }} />
              <div
                className="w-12 h-12 rounded-full animate-spin absolute inset-0"
                style={{ border: "3px solid transparent", borderTopColor: "#2dd4bf" }}
              />
            </div>
            <p className="text-sm font-medium" style={{ color: "#7a9bb5" }}>
              Fetching prices from Amazon.in & Amazon.com…
            </p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div
            className="flex items-start gap-3 text-sm rounded-xl px-5 py-4"
            style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", color: "#f87171" }}
          >
            <span className="text-base mt-0.5">⚠️</span>
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Results */}
      {results && !loading && (
        <div className="w-full px-4 mt-6">
          <ResultsPanel data={results} />
        </div>
      )}

      {/* Footer */}
      {!results && !loading && (
        <p className="mt-auto pt-16 pb-8 text-xs text-center" style={{ color: "#4a6a80" }}>
          Prices sourced live · Amazon.in & Amazon.com
        </p>
      )}
    </main>
  );
}
