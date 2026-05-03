from pydantic import BaseModel


class ParitySpec(BaseModel):
    unit: str       # "kg" | "litre" | "count" | "each"
    quantity: float
    label: str      # e.g. "5 L", "per kg", "set of 6"


class ItemFlag(BaseModel):
    type: str       # "voltage" | "carry_on" | "customs" | "declare"
    severity: str   # "danger" | "warning" | "info"
    title: str      # short label shown in the badge
    detail: str     # one-line explanation shown on hover / in tooltip


class ProductResult(BaseModel):
    source: str
    title: str
    price_local: float
    currency: str
    price_usd: float
    url: str
    image_url: str | None = None
    weight_kg: float | None = None
    rating: str | None = None
    # parity fields (populated after normalization)
    price_per_unit_usd: float | None = None
    unit_label: str | None = None
    matched_quantity: float | None = None
    is_approximate_match: bool = False
    parity_note: str | None = None
    # rule flags
    flags: list[ItemFlag] = []


class Verdict(BaseModel):
    decision: str       # "PACK" | "PASS" | "TOSS UP" | "UNKNOWN"
    reason: str
    savings_usd: float | None
    weight_cost_usd: float | None
    parity_normalized: bool = False  # True when verdict used price-per-unit comparison


class SearchRequest(BaseModel):
    query: str
    weight_kg: float | None = None
    parity_spec: ParitySpec | None = None  # caller can supply; backend infers if absent


class SearchResponse(BaseModel):
    query: str
    india_search_query: str   # actual query sent to Amazon.in
    us_search_query: str      # actual query sent to Amazon.com
    india_results: list[ProductResult]
    us_results: list[ProductResult]
    verdict: Verdict
    exchange_rate_inr_usd: float
    parity_spec_label: str | None = None
