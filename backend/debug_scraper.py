import asyncio
from playwright.async_api import async_playwright


async def debug(url, locale, lang):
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
        title = await page.title()
        content = await page.content()
        print(f"Title: {title}")
        # check for captcha / bot detection signals
        if "captcha" in content.lower() or "robot" in content.lower() or "blocked" in content.lower():
            print("Bot detection triggered")
        else:
            print("Page loaded OK")
        # check if search results selector exists
        items = await page.query_selector_all("[data-component-type='s-search-result']")
        print(f"Search result items found: {len(items)}")
        if items:
            first = items[0]
            title_el = await first.query_selector("h2 a span")
            if title_el:
                print(f"First item title: {await title_el.inner_text()}")
        await browser.close()


async def main():
    print("=== Amazon.in ===")
    await debug(
        "https://www.amazon.in/s?k=pressure+cooker",
        "en-IN", "en-IN,en;q=0.9"
    )
    print("\n=== Amazon.com ===")
    await debug(
        "https://www.amazon.com/s?k=pressure+cooker",
        "en-US", "en-US,en;q=0.9"
    )

asyncio.run(main())
