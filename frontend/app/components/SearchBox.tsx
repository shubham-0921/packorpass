"use client";

import { useState } from "react";

type Props = {
  onSearch: (query: string, weightKg: number | null) => void;
  loading: boolean;
};

export default function SearchBox({ onSearch, loading }: Props) {
  const [query, setQuery] = useState("");
  const [queryFocused, setQueryFocused] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    onSearch(query.trim(), null);
  }

  const inputBase: React.CSSProperties = {
    background: "#162030",
    border: "1px solid #1e3040",
    color: "#e2e8f0",
    borderRadius: "12px",
    transition: "border-color 0.15s, box-shadow 0.15s",
  };

  const inputFocused: React.CSSProperties = {
    borderColor: "#2dd4bf",
    boxShadow: "0 0 0 3px rgba(45,212,191,0.15)",
    outline: "none",
  };

  const canSearch = !loading && !!query.trim();

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl mx-auto">
      <div className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setQueryFocused(true)}
          onBlur={() => setQueryFocused(false)}
          placeholder="e.g. pressure cooker, mixer grinder, protein powder…"
          className="flex-1 px-4 py-3 text-base"
          style={{ ...inputBase, ...(queryFocused ? inputFocused : {}) }}
        />
        <button
          type="submit"
          disabled={!canSearch}
          className="px-6 py-3 font-semibold rounded-xl transition-all"
          style={{
            background: canSearch ? "linear-gradient(135deg, #0d9488, #0891b2)" : "#162030",
            color: canSearch ? "#fff" : "#4a6a80",
            border: canSearch ? "none" : "1px solid #1e3040",
            boxShadow: canSearch ? "0 4px 14px rgba(13,148,136,0.4)" : "none",
            cursor: canSearch ? "pointer" : "not-allowed",
          }}
        >
          {loading ? "Searching…" : "Search"}
        </button>
      </div>
    </form>
  );
}
