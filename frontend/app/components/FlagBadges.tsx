"use client";

import { ItemFlag } from "@/app/types";
import { useState } from "react";

const SEVERITY_STYLES: Record<string, { bg: string; border: string; color: string; icon: string }> = {
  danger:  { bg: "rgba(239,68,68,0.12)",  border: "rgba(239,68,68,0.3)",  color: "#f87171", icon: "🚫" },
  warning: { bg: "rgba(245,158,11,0.12)", border: "rgba(245,158,11,0.3)", color: "#fbbf24", icon: "⚠️" },
  info:    { bg: "rgba(99,102,241,0.12)", border: "rgba(99,102,241,0.3)", color: "#a5b4fc", icon: "ℹ️" },
};

function FlagBadge({ flag }: { flag: ItemFlag }) {
  const [open, setOpen] = useState(false);
  const s = SEVERITY_STYLES[flag.severity] ?? SEVERITY_STYLES.info;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); setOpen((v) => !v); }}
        className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full cursor-pointer transition-opacity hover:opacity-80"
        style={{ background: s.bg, border: `1px solid ${s.border}`, color: s.color }}
      >
        {s.icon} {flag.title}
      </button>

      {open && (
        <>
          {/* backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={(e) => { e.stopPropagation(); setOpen(false); }}
          />
          {/* tooltip */}
          <div
            className="absolute left-0 z-50 mt-1.5 w-64 rounded-xl p-3 text-xs leading-relaxed shadow-xl"
            style={{
              background: "#1a2535",
              border: `1px solid ${s.border}`,
              color: "rgba(255,255,255,0.7)",
            }}
          >
            <p className="font-semibold mb-1" style={{ color: s.color }}>
              {s.icon} {flag.title}
            </p>
            {flag.detail}
          </div>
        </>
      )}
    </div>
  );
}

export default function FlagBadges({ flags }: { flags: ItemFlag[] }) {
  if (!flags || flags.length === 0) return null;
  return (
    <>
      {flags.map((flag, i) => (
        <FlagBadge key={i} flag={flag} />
      ))}
    </>
  );
}
