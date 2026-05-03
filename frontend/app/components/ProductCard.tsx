"use client";

import Image from "next/image";
import { ProductResult } from "@/app/types";
import { extractSize } from "@/app/utils/extractSize";
import FlagBadges from "@/app/components/FlagBadges";

export default function ProductCard({ result }: { result: ProductResult }) {
  const isIndia = result.currency === "INR";

  const primaryPrice = isIndia
    ? `₹${result.price_local.toLocaleString("en-IN")}`
    : `$${result.price_usd.toFixed(2)}`;

  const secondaryPrice = isIndia ? `~$${result.price_usd.toFixed(2)}` : null;

  const hasNormalized =
    result.price_per_unit_usd !== null &&
    result.unit_label &&
    result.unit_label !== "each";

  const sizeLabel = extractSize(result.title);

  return (
    <a
      href={result.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col rounded-2xl overflow-hidden transition-all duration-200"
      style={{
        background: "linear-gradient(135deg, #1a2535 0%, #111922 100%)",
        border: "1px solid rgba(255,255,255,0.07)",
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget as HTMLElement;
        el.style.borderColor = "rgba(99,102,241,0.4)";
        el.style.boxShadow = "0 8px 32px rgba(99,102,241,0.15)";
        el.style.transform = "translateY(-2px)";
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget as HTMLElement;
        el.style.borderColor = "rgba(255,255,255,0.07)";
        el.style.boxShadow = "none";
        el.style.transform = "translateY(0)";
      }}
    >
      {/* Image */}
      <div
        className="relative w-full h-44 flex-shrink-0"
        style={{ background: "#0d1520", borderBottom: "1px solid rgba(255,255,255,0.06)" }}
      >
        {result.image_url ? (
          <Image
            src={result.image_url}
            alt={result.title}
            fill
            className="object-contain p-4"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl opacity-20">
            📦
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-col gap-3 p-4 flex-1">
        {/* Title */}
        <p
          className="text-sm font-medium leading-snug line-clamp-2"
          style={{ color: "#cbd5e1" }}
        >
          {result.title}
        </p>

        {/* Badges row */}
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
          {hasNormalized && (
            <span
              className="text-xs font-semibold px-2 py-0.5 rounded-full"
              style={{
                background: "rgba(45,212,191,0.1)",
                color: "#2dd4bf",
                border: "1px solid rgba(45,212,191,0.2)",
              }}
            >
              ${result.price_per_unit_usd!.toFixed(2)} / {result.unit_label}
            </span>
          )}

          {result.is_approximate_match && (
            <span
              className="text-xs px-2 py-0.5 rounded-full"
              style={{
                background: "rgba(245,158,11,0.1)",
                color: "#fbbf24",
                border: "1px solid rgba(245,158,11,0.2)",
              }}
            >
              ~approx
            </span>
          )}
          <FlagBadges flags={result.flags ?? []} />
        </div>

        {/* Price */}
        <div
          className="rounded-xl px-3 py-2.5"
          style={{
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.07)",
          }}
        >
          {isIndia && secondaryPrice ? (
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold" style={{ color: "#94a3b8" }}>
                {primaryPrice}
              </span>
              <span className="text-xs font-semibold" style={{ color: "#475569" }}>→</span>
              <span className="text-xl font-bold" style={{ color: "#2dd4bf" }}>
                {secondaryPrice}
              </span>
            </div>
          ) : (
            <span className="text-xl font-bold" style={{ color: "#2dd4bf" }}>
              {primaryPrice}
            </span>
          )}

          {result.rating && (
            <p className="text-xs mt-1" style={{ color: "#4a6a80" }}>
              ⭐ {result.rating}
            </p>
          )}

          {result.parity_note && (
            <p className="text-xs mt-1 italic" style={{ color: "#4a6a80" }}>
              {result.parity_note}
            </p>
          )}
        </div>

        {/* Link button */}
        <div
          className="flex items-center justify-between px-3 py-2 rounded-xl transition-colors mt-auto"
          style={{
            background: "rgba(99,102,241,0.1)",
            border: "1px solid rgba(99,102,241,0.2)",
          }}
        >
          <span className="text-xs font-semibold" style={{ color: "#a5b4fc" }}>
            View on {result.source}
          </span>
          <svg
            className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5"
            style={{ color: "#a5b4fc" }}
            fill="none"
            viewBox="0 0 14 14"
          >
            <path
              d="M3 11L11 3M11 3H7M11 3v4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
    </a>
  );
}
