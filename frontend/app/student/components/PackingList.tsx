"use client";

import { useState, useEffect, useMemo } from "react";
import { StudentItem, CATEGORY_ICONS, TIER_LABELS, Tier } from "../data/items";
import ItemCard, { LiveItemData } from "./ItemCard";
import WeightBar from "./WeightBar";
import { SearchResponse, ProductResult } from "@/app/types";

type CheckedMap = Record<string, boolean>;
type LiveMap = Record<string, LiveItemData>;

type VerdictFilter = "ALL" | "PACK" | "TOSS UP" | "PASS";
type SortBy = "default" | "savings_desc" | "india_asc" | "us_asc";

type Props = {
  items: StudentItem[];
  bagWeight: number;
  checked: CheckedMap;
  onToggle: (id: string) => void;
};

const BATCH_SIZE = 3;
const BATCH_DELAY_MS = 1500;

const VERDICT_CHIPS: { value: VerdictFilter; label: string; color: string; activeBg: string; activeBorder: string }[] = [
  { value: "ALL",      label: "All",      color: "rgba(255,255,255,0.4)",  activeBg: "rgba(99,102,241,0.2)",  activeBorder: "rgba(99,102,241,0.5)"  },
  { value: "PACK",     label: "✈️ Pack",   color: "rgba(255,255,255,0.4)",  activeBg: "rgba(52,211,153,0.15)", activeBorder: "rgba(52,211,153,0.5)"  },
  { value: "TOSS UP",  label: "🤔 Toss Up",color: "rgba(255,255,255,0.4)",  activeBg: "rgba(251,191,36,0.15)", activeBorder: "rgba(251,191,36,0.5)"  },
  { value: "PASS",     label: "❌ Pass",   color: "rgba(255,255,255,0.4)",  activeBg: "rgba(248,113,113,0.15)",activeBorder: "rgba(248,113,113,0.5)"  },
];

const SORT_OPTIONS: { value: SortBy; label: string }[] = [
  { value: "default",      label: "Default order"       },
  { value: "savings_desc", label: "Savings (high → low)" },
  { value: "india_asc",    label: "India price (low → high)" },
  { value: "us_asc",       label: "US price (low → high)"    },
];

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      className="w-4 h-4 transition-transform duration-200"
      style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)", color: "rgba(255,255,255,0.3)" }}
      fill="none" viewBox="0 0 16 16"
    >
      <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function PackingList({ items, bagWeight, checked, onToggle }: Props) {
  const [liveData, setLiveData] = useState<LiveMap>(() =>
    Object.fromEntries(items.map((item) => [item.id, { india: null, us: null, loading: true }]))
  );
  const [searchQuery, setSearchQuery]   = useState("");
  const [addLoading, setAddLoading]     = useState(false);
  const [addError, setAddError]         = useState<string | null>(null);
  const [customItems, setCustomItems]   = useState<StudentItem[]>([]);
  const [customChecked, setCustomChecked] = useState<CheckedMap>({});

  // Per-category collapsed state — all expanded by default
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  // Global filter + sort
  const [verdictFilter, setVerdictFilter] = useState<VerdictFilter>("ALL");
  const [sortBy, setSortBy]               = useState<SortBy>("default");

  // Fetch live prices in batches on mount
  useEffect(() => {
    let cancelled = false;

    async function fetchItem(item: StudentItem) {
      try {
        const res = await fetch("/api/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: item.name }),
        });
        if (!res.ok) throw new Error("failed");
        const data: SearchResponse = await res.json();
        if (!cancelled) {
          setLiveData((prev) => ({
            ...prev,
            [item.id]: {
              india: data.india_results[0] ?? null,
              us:    data.us_results[0]    ?? null,
              loading: false,
            },
          }));
        }
      } catch {
        if (!cancelled) {
          setLiveData((prev) => ({
            ...prev,
            [item.id]: { india: null, us: null, loading: false },
          }));
        }
      }
    }

    async function fetchAll() {
      for (let i = 0; i < items.length; i += BATCH_SIZE) {
        if (cancelled) break;
        const batch = items.slice(i, i + BATCH_SIZE);
        await Promise.all(batch.map(fetchItem));
        if (i + BATCH_SIZE < items.length && !cancelled)
          await new Promise((r) => setTimeout(r, BATCH_DELAY_MS));
      }
    }

    fetchAll();
    return () => { cancelled = true; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const allItems    = useMemo(() => [...items, ...customItems], [items, customItems]);
  const allChecked  = useMemo(() => ({ ...checked, ...customChecked }), [checked, customChecked]);
  const categories  = useMemo(() => Array.from(new Set(allItems.map((i) => i.category))), [allItems]);

  const usedKg     = allItems.filter((i) => allChecked[i.id]).reduce((s, i) => s + i.weight_kg, 0);
  const checkedCount = Object.values(allChecked).filter(Boolean).length;
  const loadedCount  = Object.values(liveData).filter((d) => !d.loading).length;
  const allLoaded    = loadedCount === items.length;

  const totalSavings = allItems
    .filter((i) => allChecked[i.id])
    .reduce((sum, item) => {
      const live = liveData[item.id];
      if (live?.india && live?.us) return sum + (live.us.price_usd - live.india.price_usd);
      return sum + item.savings_usd;
    }, 0);

  function liveSavings(item: StudentItem): number {
    const live = liveData[item.id];
    if (live?.india && live?.us) return live.us.price_usd - live.india.price_usd;
    return item.savings_usd;
  }

  function sortItems(list: StudentItem[]): StudentItem[] {
    if (sortBy === "default") return list;
    return [...list].sort((a, b) => {
      if (sortBy === "savings_desc") return liveSavings(b) - liveSavings(a);
      if (sortBy === "india_asc")    return a.india_price_usd - b.india_price_usd;
      if (sortBy === "us_asc")       return a.us_price_usd - b.us_price_usd;
      return 0;
    });
  }

  function filterItems(list: StudentItem[]): StudentItem[] {
    if (verdictFilter === "ALL") return list;
    return list.filter((i) => i.verdict === verdictFilter);
  }

  function toggleCollapse(cat: string) {
    setCollapsed((prev) => ({ ...prev, [cat]: !prev[cat] }));
  }

  async function handleAddItem(e: React.FormEvent) {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setAddLoading(true);
    setAddError(null);
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: searchQuery.trim() }),
      });
      if (!res.ok) throw new Error("Search failed");
      const data: SearchResponse = await res.json();

      const indiaResult: ProductResult | null = data.india_results[0] ?? null;
      const usResult:    ProductResult | null = data.us_results[0]    ?? null;
      const indiaPrice = indiaResult?.price_usd ?? 0;
      const usPrice    = usResult?.price_usd    ?? 0;
      const savings    = usPrice - indiaPrice;
      const id = `custom-${Date.now()}`;

      const newItem: StudentItem = {
        id,
        name: searchQuery.trim(),
        qty: "1",
        category: "Custom",
        weight_kg: 0.5,
        tier: savings > 5 ? "bring" : savings < -5 ? "buy_in_us" : "check",
        india_price_usd: indiaPrice,
        us_price_usd:    usPrice,
        savings_usd: savings,
        verdict: savings > 5 ? "PACK" : savings < -5 ? "PASS" : "TOSS UP",
        parity_spec: { unit: "each", quantity: 1, label: "each" },
      };

      setCustomItems((prev) => [...prev, newItem]);
      setCustomChecked((prev) => ({ ...prev, [id]: true }));
      setLiveData((prev) => ({ ...prev, [id]: { india: indiaResult, us: usResult, loading: false } }));
      setSearchQuery("");
    } catch {
      setAddError("Could not fetch prices. Try again.");
    } finally {
      setAddLoading(false);
    }
  }

  const isFiltering = verdictFilter !== "ALL" || sortBy !== "default";

  return (
    <div className="min-h-screen pb-24" style={{ background: "#0a0f14" }}>
      {/* Header */}
      <div
        className="px-4 pt-10 pb-6"
        style={{ background: "linear-gradient(135deg, #1e1b4b 0%, #0f172a 100%)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}
      >
        <div className="max-w-3xl mx-auto">
          <p className="text-indigo-400 text-xs font-semibold uppercase tracking-widest mb-1">
            Student Mode ✈️
          </p>
          <h1 className="text-2xl font-bold text-white mb-1">Your Packing List</h1>
          <p className="text-white/40 text-sm">
            {bagWeight} kg limit · {allItems.length} items across {categories.length} categories
          </p>

          <div className="flex items-center gap-3 mt-4 flex-wrap">
            {checkedCount > 0 && (
              <div
                className="inline-flex items-center gap-2 rounded-full px-4 py-1.5"
                style={{ background: "rgba(16,185,129,0.15)", border: "1px solid rgba(16,185,129,0.3)" }}
              >
                <span className="text-emerald-400 font-bold text-sm">
                  ~${totalSavings.toFixed(0)} estimated savings
                </span>
                <span className="text-white/40 text-xs">vs buying in the US</span>
              </div>
            )}
            {!allLoaded && (
              <div className="inline-flex items-center gap-2 text-xs text-white/40">
                <div className="w-3 h-3 border-2 border-white/20 border-t-indigo-400 rounded-full animate-spin" />
                Fetching live prices… ({loadedCount}/{items.length})
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sticky filter bar */}
      <div
        className="sticky top-0 z-30 px-4 py-3"
        style={{ background: "rgba(10,15,20,0.95)", backdropFilter: "blur(12px)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}
      >
        <div className="max-w-3xl mx-auto flex items-center gap-3 flex-wrap">
          {/* Verdict filter chips */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {VERDICT_CHIPS.map((chip) => {
              const active = verdictFilter === chip.value;
              return (
                <button
                  key={chip.value}
                  onClick={() => setVerdictFilter(chip.value)}
                  className="text-xs font-semibold px-3 py-1.5 rounded-full transition-all duration-150"
                  style={{
                    background: active ? chip.activeBg : "rgba(255,255,255,0.05)",
                    border: `1px solid ${active ? chip.activeBorder : "rgba(255,255,255,0.08)"}`,
                    color: active ? "white" : "rgba(255,255,255,0.45)",
                  }}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>

          {/* Divider */}
          <div className="w-px h-5 bg-white/10 hidden sm:block" />

          {/* Sort dropdown */}
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortBy)}
              className="text-xs font-medium pr-6 pl-3 py-1.5 rounded-full appearance-none cursor-pointer focus:outline-none"
              style={{
                background: sortBy !== "default" ? "rgba(99,102,241,0.15)" : "rgba(255,255,255,0.05)",
                border: `1px solid ${sortBy !== "default" ? "rgba(99,102,241,0.4)" : "rgba(255,255,255,0.08)"}`,
                color: sortBy !== "default" ? "#a5b4fc" : "rgba(255,255,255,0.45)",
              }}
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value} style={{ background: "#1a2535" }}>
                  {o.label}
                </option>
              ))}
            </select>
            <svg className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3" style={{ color: "rgba(255,255,255,0.3)" }} fill="none" viewBox="0 0 10 10">
              <path d="M2 4l3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>

          {/* Clear filters */}
          {isFiltering && (
            <button
              onClick={() => { setVerdictFilter("ALL"); setSortBy("default"); }}
              className="text-xs text-white/30 hover:text-white/60 transition-colors underline underline-offset-2"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
        {/* Add custom item */}
        <div
          className="rounded-2xl p-5"
          style={{ background: "#111922", border: "1px solid rgba(255,255,255,0.08)" }}
        >
          <p className="text-sm font-semibold text-white/70 mb-3">+ Add a custom item</p>
          <form onSubmit={handleAddItem} className="flex gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="e.g. mixer grinder, spice box…"
              className="flex-1 px-3 py-2.5 text-sm rounded-xl text-white/90 placeholder:text-white/30 focus:outline-none"
              style={{ background: "#162030", border: "1px solid rgba(255,255,255,0.1)" }}
            />
            <button
              type="submit"
              disabled={addLoading || !searchQuery.trim()}
              className="px-4 py-2.5 text-sm font-semibold rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ background: "linear-gradient(135deg, #4f46e5, #7c3aed)", color: "white" }}
            >
              {addLoading ? "…" : "Add"}
            </button>
          </form>
          {addError && <p className="text-xs text-red-400 mt-2">{addError}</p>}
        </div>

        {/* Category sections */}
        {categories.map((category) => {
          const catItems    = allItems.filter((i) => i.category === category);
          const visible     = filterItems(catItems);
          const catChecked  = catItems.filter((i) => allChecked[i.id]).length;
          const catWeight   = catItems.filter((i) => allChecked[i.id]).reduce((s, i) => s + i.weight_kg, 0);
          const isCollapsed = !!collapsed[category];

          if (visible.length === 0 && isFiltering) return null;

          return (
            <div
              key={category}
              className="rounded-2xl overflow-hidden"
              style={{ border: "1px solid rgba(255,255,255,0.07)", background: "#0d1117" }}
            >
              {/* Section header — clickable to collapse */}
              <button
                onClick={() => toggleCollapse(category)}
                className="w-full flex items-center justify-between px-4 py-3.5 transition-colors hover:bg-white/[0.02]"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">{CATEGORY_ICONS[category] ?? "📦"}</span>
                  <h2 className="text-sm font-bold text-white/80 uppercase tracking-widest">
                    {category}
                  </h2>
                  {/* Counts */}
                  <span
                    className="text-xs font-semibold px-2 py-0.5 rounded-full"
                    style={{ background: "rgba(99,102,241,0.15)", color: "#a5b4fc" }}
                  >
                    {catChecked}/{catItems.length}
                  </span>
                  {visible.length < catItems.length && (
                    <span
                      className="text-xs px-2 py-0.5 rounded-full"
                      style={{ background: "rgba(245,158,11,0.1)", color: "#fbbf24", border: "1px solid rgba(245,158,11,0.2)" }}
                    >
                      {visible.length} shown
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  {catWeight > 0 && (
                    <span className="text-xs text-white/30">{catWeight.toFixed(1)} kg</span>
                  )}
                  <ChevronIcon open={!isCollapsed} />
                </div>
              </button>

              {/* Section body */}
              {!isCollapsed && (
                <div className="px-4 pb-4 pt-1">
                  {visible.length === 0 ? (
                    <p className="text-xs text-white/30 text-center py-6">
                      No items match the current filter.
                    </p>
                  ) : sortBy !== "default" ? (
                    /* Flat sorted list when a sort is active */
                    <div className="grid grid-cols-2 gap-3">
                      {sortItems(visible).map((item) => (
                        <ItemCard
                          key={item.id}
                          item={item}
                          checked={!!allChecked[item.id]}
                          live={liveData[item.id]}
                          onToggle={() =>
                            item.id.startsWith("custom-")
                              ? setCustomChecked((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                              : onToggle(item.id)
                          }
                        />
                      ))}
                    </div>
                  ) : (
                    /* Default: grouped by tier */
                    (["bring", "check", "buy_in_us"] as Tier[]).map((tier) => {
                      const tierItems = filterItems(catItems.filter((i) => i.tier === tier));
                      if (tierItems.length === 0) return null;
                      return (
                        <div key={tier} className="mb-4 last:mb-0">
                          <p
                            className="text-xs font-semibold uppercase tracking-widest mb-2.5"
                            style={{ color: tier === "bring" ? "rgba(99,102,241,0.7)" : tier === "check" ? "rgba(251,191,36,0.6)" : "rgba(248,113,113,0.6)" }}
                          >
                            {TIER_LABELS[tier]}
                          </p>
                          <div className="grid grid-cols-2 gap-3">
                            {tierItems.map((item) => (
                              <ItemCard
                                key={item.id}
                                item={item}
                                checked={!!allChecked[item.id]}
                                live={liveData[item.id]}
                                onToggle={() =>
                                  item.id.startsWith("custom-")
                                    ? setCustomChecked((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                                    : onToggle(item.id)
                                }
                              />
                            ))}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          );
        })}

        <p className="text-xs text-white/20 text-center pb-2">
          Live prices from Amazon.in and Amazon.com · Estimates used as fallback
        </p>
      </div>

      <WeightBar
        usedKg={usedKg}
        totalKg={bagWeight}
        checkedCount={checkedCount}
        totalCount={allItems.length}
      />
    </div>
  );
}
