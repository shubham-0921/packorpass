import { Verdict } from "@/app/types";

const config = {
  PACK: {
    accentFrom: "#10b981", accentTo: "#0d9488",
    bg: "rgba(16,185,129,0.07)", border: "rgba(16,185,129,0.25)",
    badgeBg: "linear-gradient(135deg, #059669, #0d9488)",
    savingsColor: "#34d399", icon: "✈️", label: "Pack It",
  },
  PASS: {
    accentFrom: "#f43f5e", accentTo: "#e11d48",
    bg: "rgba(244,63,94,0.07)", border: "rgba(244,63,94,0.25)",
    badgeBg: "linear-gradient(135deg, #e11d48, #be123c)",
    savingsColor: "#fb7185", icon: "🛍️", label: "Buy in US",
  },
  "TOSS UP": {
    accentFrom: "#f59e0b", accentTo: "#d97706",
    bg: "rgba(245,158,11,0.07)", border: "rgba(245,158,11,0.25)",
    badgeBg: "linear-gradient(135deg, #d97706, #b45309)",
    savingsColor: "#fbbf24", icon: "⚖️", label: "Toss Up",
  },
  UNKNOWN: {
    accentFrom: "#64748b", accentTo: "#475569",
    bg: "rgba(100,116,139,0.07)", border: "rgba(100,116,139,0.2)",
    badgeBg: "linear-gradient(135deg, #475569, #334155)",
    savingsColor: "#94a3b8", icon: "❓", label: "Unknown",
  },
};

export default function VerdictBanner({ verdict }: { verdict: Verdict }) {
  const c = config[verdict.decision] ?? config.UNKNOWN;
  const savings = verdict.savings_usd;
  const hasSavings = savings !== null && Math.abs(savings) > 0;

  return (
    <div className="rounded-2xl overflow-hidden" style={{ background: c.bg, border: `1px solid ${c.border}` }}>
      <div className="h-1 w-full" style={{ background: `linear-gradient(90deg, ${c.accentFrom}, ${c.accentTo})` }} />
      <div className="px-6 py-5">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-3xl">{c.icon}</span>
          <span
            className="text-sm font-bold px-3.5 py-1.5 rounded-full text-white"
            style={{ background: c.badgeBg, boxShadow: "0 2px 8px rgba(0,0,0,0.3)" }}
          >
            {c.label}
          </span>
          {hasSavings && (
            <span className="text-sm font-semibold flex items-center gap-1.5" style={{ color: c.savingsColor }}>
              <span>💰</span>
              {savings! > 0
                ? `Saves ~$${savings!.toFixed(0)} vs buying in the US`
                : `Saves ~$${Math.abs(savings!).toFixed(0)} vs bringing from India`}
            </span>
          )}
        </div>
        <p className="mt-3 text-sm leading-relaxed" style={{ color: "#94a3b8" }}>
          {verdict.reason}
        </p>
      </div>
    </div>
  );
}
