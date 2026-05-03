import asyncio
from playwright.async_api import async_playwright


async def debug_selectors(url, locale, lang, site):
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(
            user_agent=(
                "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
                "AppleWebKit/537.36 (KHTML, like Gecko) "
                "Chrome/124.0.0.0 Safari/537.36"
            ),
            locale=locale,
            extra_http_headers={"Accept-Language": lang},
        )
        page = await context.new_page()
        await page.goto(url, wait_until="domcontentloaded", timeout=20000)
        items = await page.query_selector_all("[data-component-type='s-search-result']")
        print(f"{site}: {len(items)} items found")

        for i, item in enumerate(items[:5]):
            print(f"\n--- Item {i+1} ---")
            title_el = await item.query_selector("h2 a span")
            print(f"  Title: {(await title_el.inner_text())[:60] if title_el else 'NOT FOUND'}")

            # Try various price selectors
            for sel in [".a-price-whole", ".a-offscreen", ".a-price .a-offscreen", "span.a-price"]:
                el = await item.query_selector(sel)
                if el:
                    text = await el.inner_text()
                    print(f"  [{sel}]: {text!r}")

            link_el = await item.query_selector("h2 a")
            href = await link_el.get_attribute("href") if link_el else None
            print(f"  href exists: {bool(href)}")

        await browser.close()


async def main():
    await debug_selectors(
        "https://www.amazon.in/s?k=pressure+cooker", "en-IN", "en-IN,en;q=0.9", "Amazon.in"
    )
    print("\n" + "="*50 + "\n")
    await debug_selectors(
        "https://www.amazon.com/s?k=pressure+cooker", "en-US", "en-US,en;q=0.9", "Amazon.com"
    )

asyncio.run(main())
