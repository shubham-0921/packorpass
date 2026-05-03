import httpx
import os
from datetime import datetime, timedelta

_cache: dict = {"rate": None, "fetched_at": None}
_CACHE_TTL_HOURS = 6


async def get_inr_to_usd() -> float:
    now = datetime.utcnow()
    if _cache["rate"] and _cache["fetched_at"] and now - _cache["fetched_at"] < timedelta(hours=_CACHE_TTL_HOURS):
        return _cache["rate"]

    api_key = os.getenv("EXCHANGE_RATE_API_KEY")
    try:
        if api_key:
            async with httpx.AsyncClient() as client:
                resp = await client.get(
                    f"https://v6.exchangerate-api.com/v6/{api_key}/pair/INR/USD",
                    timeout=5,
                )
                data = resp.json()
                rate = data["conversion_rate"]
        else:
            # fallback: open.er-api.com (no key needed, less reliable)
            async with httpx.AsyncClient() as client:
                resp = await client.get("https://open.er-api.com/v6/latest/INR", timeout=5)
                data = resp.json()
                rate = data["rates"]["USD"]

        _cache["rate"] = rate
        _cache["fetched_at"] = now
        return rate
    except Exception:
        # hardcoded fallback if all APIs fail
        return 0.012
