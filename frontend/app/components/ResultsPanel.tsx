import { SearchResponse } from "@/app/types";
import VerdictBanner from "./VerdictBanner";
import ProductCard from "./ProductCard";

export default function ResultsPanel({ data }: { data: SearchResponse }) {
  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-5 pb-12">
      <VerdictBanner verdict={data.verdict} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* India */}
        <div className="rounded-2xl overflow-hidden" style={{ background: "#111922", border: "1px solid #1e3040" }}>
          <div className="px-5 py-4" style={{ borderBottom: "1px solid #1e3040", background: "#162030" }}>
            <div className="flex items-center gap-2">
              <span className="text-xl">🇮🇳</span>
              <h2 className="font-bold text-sm" style={{ color: "#e2e8f0" }}>Prices in India</h2>
              <span
                className="ml-auto text-xs font-medium rounded-full px-2 py-0.5"
                style={{ color: "#4a6a80", background: "#111922", border: "1px solid #1e3040" }}
              >
                1 INR = ${data.exchange_rate_inr_usd.toFixed(4)}
              </span>
            </div>
            <p className="text-xs mt-1.5 truncate" title={data.india_search_query}>
              <span className="italic" style={{ color: "#7a9bb5" }}>&ldquo;{data.india_search_query}&rdquo;</span>
            </p>
          </div>
          <div className="p-3 grid grid-cols-1 gap-3">
            {data.india_results.length > 0 ? (
              data.india_results.map((r, i) => <ProductCard key={i} result={r} />)
            ) : (
              <div className="py-10 text-center text-sm italic" style={{ color: "#4a6a80" }}>No results found.</div>
            )}
          </div>
        </div>

        {/* US */}
        <div className="rounded-2xl overflow-hidden" style={{ background: "#111922", border: "1px solid #1e3040" }}>
          <div className="px-5 py-4" style={{ borderBottom: "1px solid #1e3040", background: "#162030" }}>
            <div className="flex items-center gap-2">
              <span className="text-xl">🇺🇸</span>
              <h2 className="font-bold text-sm" style={{ color: "#e2e8f0" }}>Prices in the US</h2>
            </div>
            <p className="text-xs mt-1.5 truncate" title={data.us_search_query}>
              <span className="italic" style={{ color: "#7a9bb5" }}>&ldquo;{data.us_search_query}&rdquo;</span>
            </p>
          </div>
          <div className="p-3 grid grid-cols-1 gap-3">
            {data.us_results.length > 0 ? (
              data.us_results.map((r, i) => <ProductCard key={i} result={r} />)
            ) : (
              <div className="py-10 text-center text-sm italic" style={{ color: "#4a6a80" }}>No results found.</div>
            )}
          </div>
        </div>
      </div>

      <p className="text-xs text-center" style={{ color: "#4a6a80" }}>
        Prices sourced from Amazon.in and Amazon.com · Click any result to view on Amazon
      </p>
    </div>
  );
}
