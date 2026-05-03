import asyncio
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from app.models import SearchRequest, SearchResponse
from app.scrapers.amazon_in import scrape_amazon_in
from app.scrapers.amazon_com import scrape_amazon_com
from app.core.currency import get_inr_to_usd
from app.core.verdict import compute_verdict
from app.core.parity import ParitySpec as _ParitySpec, normalize_price, auto_detect_parity
from app.core.rules import apply_flags
from app.core.query_enricher import enrich_query
from app.core.cache import get_cached, set_cached

load_dotenv()

app = FastAPI(title="PackOrPass API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.post("/api/search", response_model=SearchResponse)
async def search(req: SearchRequest):
    if not req.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty")

    parity_label = req.parity_spec.label if req.parity_spec else None
    enriched = enrich_query(req.query, parity_label)

    # --- Cache lookup (skip cache when a parity spec is provided, as normalization varies) ---
    cached = await get_cached(req.query) if not req.parity_spec else None
    if cached:
        india_results = cached["india_results"]
        us_results    = cached["us_results"]
        exchange_rate = cached["exchange_rate"]
        india_search_query = cached["india_search_query"]
        us_search_query    = cached["us_search_query"]
    else:
        # Fetch extra results when filtering is expected so we still show enough after exclusions
        fetch_count = 8 if enriched.exclude_keywords else 3

        exchange_rate, india_results, us_results = await asyncio.gather(
            get_inr_to_usd(),
            scrape_amazon_in(enriched.india_query, inr_to_usd=1.0, max_results=fetch_count),
            scrape_amazon_com(enriched.us_query, max_results=fetch_count),
        )

        for r in india_results:
            r.price_usd = round(r.price_local * exchange_rate, 2)

        # Drop results whose titles contain any excluded keyword
        if enriched.exclude_keywords:
            def is_excluded(title: str) -> bool:
                t = title.lower()
                return any(kw in t for kw in enriched.exclude_keywords)
            india_results = [r for r in india_results if not is_excluded(r.title)][:3]
            us_results    = [r for r in us_results    if not is_excluded(r.title)][:3]

        india_search_query = enriched.india_query
        us_search_query    = enriched.us_query

        # Persist to cache (fire-and-forget — don't block the response)
        if india_results or us_results:
            asyncio.create_task(set_cached(
                req.query, india_results, us_results,
                exchange_rate, india_search_query, us_search_query,
            ))

    # Apply parity normalization: use caller-supplied spec, or auto-detect from titles
    parity_spec_label: str | None = None
    if req.parity_spec:
        spec = _ParitySpec(
            unit=req.parity_spec.unit,
            quantity=req.parity_spec.quantity,
            label=req.parity_spec.label,
        )
        parity_spec_label = req.parity_spec.label
    else:
        spec = auto_detect_parity(india_results + us_results)
        parity_spec_label = spec.label if spec else None

    if spec:
        for r in india_results + us_results:
            norm = normalize_price(r, spec)
            r.price_per_unit_usd = norm.price_per_unit_usd
            r.unit_label = norm.unit_label
            r.matched_quantity = norm.matched_quantity
            r.is_approximate_match = norm.is_approximate
            r.parity_note = norm.note

    # Apply rule flags — voltage check only for India results (US products are 110V native)
    for r in india_results:
        r.flags = apply_flags(r, req.query, check_voltage=True)
    for r in us_results:
        r.flags = apply_flags(r, req.query, check_voltage=False)

    def cheapest(results):
        if not results:
            return None
        if results[0].price_per_unit_usd is not None:
            return min(results, key=lambda r: r.price_per_unit_usd)
        return min(results, key=lambda r: r.price_usd)

    best_india = cheapest(india_results)
    best_us = cheapest(us_results)
    verdict = compute_verdict(best_india, best_us, req.weight_kg)

    return SearchResponse(
        query=req.query,
        india_search_query=india_search_query,
        us_search_query=us_search_query,
        india_results=india_results,
        us_results=us_results,
        verdict=verdict,
        exchange_rate_inr_usd=exchange_rate,
        parity_spec_label=parity_spec_label,
    )
