export type ItemFlag = {
  type: "voltage" | "carry_on" | "customs" | "declare";
  severity: "danger" | "warning" | "info";
  title: string;
  detail: string;
};

export type ParitySpec = {
  unit: "kg" | "litre" | "count" | "each";
  quantity: number;
  label: string; // e.g. "5 L", "per kg", "set of 6"
};

export type ProductResult = {
  source: string;
  title: string;
  price_local: number;
  currency: string;
  price_usd: number;
  url: string;
  image_url: string | null;
  weight_kg: number | null;
  rating: string | null;
  // parity fields
  price_per_unit_usd: number | null;
  unit_label: string | null;
  matched_quantity: number | null;
  is_approximate_match: boolean;
  parity_note: string | null;
  flags: ItemFlag[];
};

export type Verdict = {
  decision: "PACK" | "PASS" | "TOSS UP" | "UNKNOWN";
  reason: string;
  savings_usd: number | null;
  weight_cost_usd: number | null;
  parity_normalized: boolean;
};

export type SearchResponse = {
  query: string;
  india_search_query: string;
  us_search_query: string;
  india_results: ProductResult[];
  us_results: ProductResult[];
  verdict: Verdict;
  exchange_rate_inr_usd: number;
  parity_spec_label: string | null;
};
