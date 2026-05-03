import asyncio
from playwright.async_api import async_playwright


async def debug_title(url, locale, lang, site):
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
        print(f"{site}: {len(items)} items")

        if items:
            item = items[0]
            # try every plausible title selector
            for sel in [
                "h2 a span",
                "h2 span",
                "h2 a",
                ".a-size-medium.a-color-base.a-text-normal",
                ".a-size-base-plus.a-color-base.a-text-normal",
                "h2",
                "[data-cy='title-recipe'] h2 span",
                "[data-cy='title-recipe'] span",
                ".s-title-instructions-style span",
            ]:
                el = await item.query_selector(sel)
                if el:
                    text = (await el.inner_text()).strip()[:60]
                    print(f"  [{sel}] → {text!r}")

            # also check href
            for sel in ["h2 a", "a.a-link-normal.s-no-outline", "[data-cy='title-recipe'] a"]:
                el = await item.query_selector(sel)
                if el:
                    href = await el.get_attribute("href")
                    print(f"  href [{sel}] → {str(href)[:60]}")

        await browser.close()


async def main():
    await debug_title(
        "https://www.amazon.in/s?k=pressure+cooker", "en-IN", "en-IN,en;q=0.9", "Amazon.in"
    )
    print()
    # Force Amazon.com to US by setting a US zip code via URL param
    await debug_title(
        "https://www.amazon.com/s?k=pressure+cooker&ref=nb_sb_noss", "en-US", "en-US,en;q=0.9", "Amazon.com"
    )

asyncio.run(main())
