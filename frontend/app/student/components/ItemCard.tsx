"use client";

import Image from "next/image";
import { StudentItem } from "../data/items";
import { ProductResult } from "@/app/types";
import { extractSize } from "@/app/utils/extractSize";
import FlagBadges from "@/app/components/FlagBadges";

export type LiveItemData = {
  india: ProductResult | null;
  us: ProductResult | null;
  loading: boolean;
};

type Props = {
  item: StudentItem;
  checked: boolean;
  onToggle: () => void;
  live?: LiveItemData;
};

const verdictConfig: Record<string, { border: string; dot: string; label: string; text: string }> = {
  PACK:      { border: "rgba(52,211,153,0.4)",  dot: "#34d399", label: "Pack It",     text: "#34d399" },
  PASS:      { border: "rgba(248,113,113,0.4)", dot: "#f87171", label: "Pass On It",  text: "#f87171" },
  "TOSS UP": { border: "rgba(251,191,36,0.4)",  dot: "#fbbf24", label: "Toss Up",     text: "#fbbf24" },
};

function Skeleton({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-white/5 ${className}`} />;
}

function ExternalArrow() {
  return (
    <svg className="w-3 h-3 flex-shrink-0" fill="none" viewBox="0 0 10 10">
      <path d="M2 8L8 2M8 2H4M8 2v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export default function ItemCard({ item, checked, onToggle, live }: Props) {
  const vc = verdictConfig[item.verdict] ?? verdictConfig["TOSS UP"];
  const isLoading = live?.loading ?? false;

  const indiaResult = live?.india ?? null;
  const usResult = live?.us ?? null;

  const imageUrl = indiaResult?.image_url ?? usResult?.image_url ?? null;
  const liveTitle = indiaResult?.title ?? usResult?.title ?? null;
  const sizeLabel = liveTitle ? extractSize(liveTitle) : null;

  const indiaPrice    = indiaResult ? `₹${indiaResult.price_local.toLocaleString("en-IN")}` : null;
  const indiaPriceUsd = indiaResult ? `~$${indiaResult.price_usd.toFixed(2)}` : `~$${item.india_price_usd} est.`;
  const usPrice       = usResult    ? `$${usResult.price_usd.toFixed(2)}`     : `~$${item.us_price_usd} est.`;

  const perUnitLabel = indiaResult?.unit_label && indiaResult.unit_label !== "each"
    ? indiaResult.unit_label
    : null;
  const indiaPerUnit = indiaResult?.price_per_unit_usd;
  const usPerUnit    = usResult?.price_per_unit_usd;

  const savings = usResult && indiaResult
    ? usResult.price_usd - indiaResult.price_usd
    : item.savings_usd;

  return (
    <div
      onClick={onToggle}
      className="group relative flex flex-col rounded-2xl overflow-hidden cursor-pointer transition-all duration-200"
      style={{
        background: checked
          ? "linear-gradient(135deg, #1a2535 0%, #111922 100%)"
          : "#0d1117",
        border: checked
          ? `1px solid ${vc.border}`
          : "1px solid rgba(255,255,255,0.05)",
        opacity: checked ? 1 : 0.55,
        boxShadow: checked ? `0 0 0 0px ${vc.border}` : "none",
      }}
      onMouseEnter={(e) => {
        if (!checked) return;
        (e.currentTarget as HTMLElement).style.boxShadow = `0 8px 32px rgba(99,102,241,0.15)`;
        (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.boxShadow = "none";
        (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
      }}
    >
      {/* Image banner */}
      <div
        className="relative w-full h-44 flex-shrink-0"
        style={{ background: "#0d1520", borderBottom: "1px solid rgba(255,255,255,0.06)" }}
      >
        {isLoading ? (
          <Skeleton className="w-full h-full rounded-none" />
        ) : imageUrl ? (
          <Image
            src={imageUrl}
            alt={item.name}
            fill
            className="object-contain p-4"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl opacity-20">
            📦
          </div>
        )}

        {/* Checkbox overlay — top-left */}
        <div
          className="absolute top-3 left-3 z-10"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={onToggle}
            className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all duration-200 ${
              checked
                ? "border-indigo-500 bg-indigo-600"
                : "border-white/30 bg-black/40 backdrop-blur-sm group-hover:border-white/50"
            }`}
          >
            {checked && (
              <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 12 12">
                <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>
        </div>

        {/* Verdict badge — top-right */}
        <div className="absolute top-3 right-3 z-10">
          <span
            className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full backdrop-blur-sm"
            style={{
              background: "rgba(0,0,0,0.55)",
              border: `1px solid ${vc.border}`,
              color: vc.text,
            }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full flex-shrink-0"
              style={{ background: vc.dot }}
            />
            {vc.label}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-col gap-3 p-4 flex-1">
        {/* Title */}
        <div>
          <p className="text-sm font-bold text-white leading-snug">{item.name}</p>
          <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.35)" }}>
            Qty: {item.qty}
          </p>
          {isLoading ? (
            <Skeleton className="h-3 w-4/5 mt-1.5" />
          ) : liveTitle ? (
            <p className="text-xs mt-1 leading-snug line-clamp-2" style={{ color: "rgba(255,255,255,0.35)" }}>
              {liveTitle}
            </p>
          ) : null}
        </div>

        {/* Badges */}
        <div className="flex items-center gap-2 flex-wrap">
          {sizeLabel && (
            <span
              className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full"
              style={{
                background: "rgba(99,102,241,0.12)",
                color: "#a5b4fc",
                border: "1px solid rgba(99,102,241,0.25)",
              }}
            >
              📐 {sizeLabel}
            </span>
          )}
          {perUnitLabel && indiaPerUnit !== undefined && indiaPerUnit !== null && (
            <span
              className="text-xs font-semibold px-2 py-0.5 rounded-full"
              style={{
                background: "rgba(45,212,191,0.1)",
                color: "#2dd4bf",
                border: "1px solid rgba(45,212,191,0.2)",
              }}
            >
              ${indiaPerUnit.toFixed(2)} / {perUnitLabel}
            </span>
          )}
          {item.voltage_warning && (
            <span
              className="text-xs px-2 py-0.5 rounded-full"
              style={{
                background: "rgba(245,158,11,0.1)",
                color: "#fbbf24",
                border: "1px solid rgba(245,158,11,0.2)",
              }}
            >
              ⚡ 220V
            </span>
          )}
          <FlagBadges flags={[
            ...(indiaResult?.flags ?? []),
            ...(usResult?.flags ?? []),
          ].filter((f, i, arr) => arr.findIndex(x => x.type === f.type) === i)} />
        </div>

        {/* Price block */}
        <div
          className="rounded-xl px-3 py-2.5 space-y-2"
          style={{
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.07)",
          }}
        >
          {isLoading ? (
            <>
              <Skeleton className="h-4 w-3/5" />
              <Skeleton className="h-4 w-2/5" />
            </>
          ) : (
            <>
              {/* India price row */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-base">🇮🇳</span>
                  {indiaPrice ? (
                    <>
                      <span className="text-sm font-semibold" style={{ color: "#94a3b8" }}>
                        {indiaPrice}
                      </span>
                      <span className="text-xs font-semibold" style={{ color: "#475569" }}>→</span>
                      <span className="text-base font-bold" style={{ color: "#2dd4bf" }}>
                        {indiaPriceUsd}
                      </span>
                    </>
                  ) : (
                    <span className="text-sm font-semibold" style={{ color: "#94a3b8" }}>
                      {indiaPriceUsd}
                    </span>
                  )}
                </div>
                {indiaResult?.url && (
                  <a
                    href={indiaResult.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="flex-shrink-0 flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-lg transition-colors"
                    style={{
                      background: "rgba(99,102,241,0.1)",
                      border: "1px solid rgba(99,102,241,0.2)",
                      color: "#a5b4fc",
                    }}
                  >
                    Amazon.in <ExternalArrow />
                  </a>
                )}
              </div>

              {/* US price row */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-base">🇺🇸</span>
                  <span className="text-base font-bold" style={{ color: "#2dd4bf" }}>
                    {usPrice}
                  </span>
                  {usPerUnit !== undefined && usPerUnit !== null && perUnitLabel && (
                    <span className="text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
                      (${usPerUnit.toFixed(2)}/{perUnitLabel})
                    </span>
                  )}
                </div>
                {usResult?.url && (
                  <a
                    href={usResult.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="flex-shrink-0 flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-lg transition-colors"
                    style={{
                      background: "rgba(99,102,241,0.1)",
                      border: "1px solid rgba(99,102,241,0.2)",
                      color: "#a5b4fc",
                    }}
                  >
                    Amazon.com <ExternalArrow />
                  </a>
                )}
              </div>

              {/* Savings */}
              {savings > 0 && (
                <div
                  className="pt-1.5 border-t"
                  style={{ borderColor: "rgba(255,255,255,0.06)" }}
                >
                  <span className="text-xs font-bold" style={{ color: "#34d399" }}>
                    💰 Saves ~${savings.toFixed(0)} buying in India
                  </span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Facts */}
        {item.facts && item.facts.length > 0 && (
          <div
            className="rounded-xl px-3 py-2.5"
            style={{
              background: "rgba(255,255,255,0.02)",
              border: "1px solid rgba(255,255,255,0.05)",
            }}
          >
            <p className="text-xs font-semibold mb-2" style={{ color: "rgba(255,255,255,0.35)" }}>
              Good to know
            </p>
            <ul className="space-y-1.5">
              {item.facts.map((fact, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span
                    className="mt-1 w-1 h-1 rounded-full flex-shrink-0"
                    style={{ background: "rgba(99,102,241,0.6)" }}
                  />
                  <span className="text-xs leading-snug" style={{ color: "rgba(255,255,255,0.4)" }}>
                    {fact}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
