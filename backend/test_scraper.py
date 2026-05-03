import asyncio
import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from app.scrapers.amazon_in import scrape_amazon_in
from app.scrapers.amazon_com import scrape_amazon_com
from app.core.currency import get_inr_to_usd


async def main():
    query = "pressure cooker"
    print(f"Testing scraper with query: '{query}'\n")

    rate = await get_inr_to_usd()
    print(f"Exchange rate: 1 INR = {rate} USD\n")

    print("--- Amazon.in ---")
    india = await scrape_amazon_in(query, inr_to_usd=rate)
    if india:
        for r in india:
            print(f"  {r.title[:60]}")
            print(f"  Price: ₹{r.price_local:.0f} (~${r.price_usd:.2f})")
            print(f"  URL: {r.url[:80]}")
            print()
    else:
        print("  No results (may be blocked)")

    print("--- Amazon.com ---")
    us = await scrape_amazon_com(query)
    if us:
        for r in us:
            print(f"  {r.title[:60]}")
            print(f"  Price: ${r.price_usd:.2f}")
            print(f"  URL: {r.url[:80]}")
            print()
    else:
        print("  No results (may be blocked)")


asyncio.run(main())
