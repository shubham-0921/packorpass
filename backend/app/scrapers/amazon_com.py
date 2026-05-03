from playwright.async_api import async_playwright, TimeoutError as PlaywrightTimeout
from app.models import ProductResult
import re


async def scrape_amazon_com(query: str, max_results: int = 3) -> list[ProductResult]:
    results = []

    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(
            user_agent=(
                "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
                "AppleWebKit/537.36 (KHTML, like Gecko) "
                "Chrome/124.0.0.0 Safari/537.36"
            ),
            locale="en-US",
            extra_http_headers={"Accept-Language": "en-US,en;q=0.9"},
        )
        # force USD currency via cookie before navigation
        await context.add_cookies([{
            "name": "i18n-prefs",
            "value": "USD",
            "domain": ".amazon.com",
            "path": "/",
        }])
        page = await context.new_page()

        try:
            await page.goto(
                f"https://www.amazon.com/s?k={query.replace(' ', '+')}",
                wait_until="domcontentloaded",
                timeout=20000,
            )
            await page.wait_for_selector("[data-component-type='s-search-result']", timeout=10000)
            items = await page.query_selector_all("[data-component-type='s-search-result']")

            for item in items:
                if len(results) >= max_results:
                    break
                try:
                    asin = await item.get_attribute("data-asin")
                    if not asin:
                        continue

                    title_spans = await item.query_selector_all("h2 span")
                    if not title_spans:
                        continue
                    title_parts = []
                    for s in title_spans:
                        t = (await s.text_content() or "").strip()
                        if t and t.lower() != "sponsored":
                            title_parts.append(t)
                    title = " ".join(dict.fromkeys(title_parts)).strip()
                    if not title:
                        continue

                    price_el = await item.query_selector(".a-price .a-offscreen")
                    if not price_el:
                        continue
                    price_text = await price_el.inner_text()
                    price_usd = _parse_price(price_text)
                    if price_usd is None:
                        continue

                    img_el = await item.query_selector("img.s-image")
                    image_url = await img_el.get_attribute("src") if img_el else None

                    rating_el = await item.query_selector(".a-icon-alt")
                    rating = (await rating_el.inner_text()).strip() if rating_el else None

                    results.append(ProductResult(
                        source="Amazon.com",
                        title=title,
                        price_local=price_usd,
                        currency="USD",
                        price_usd=price_usd,
                        url=f"https://www.amazon.com/dp/{asin}",
                        image_url=image_url,
                        rating=rating,
                    ))
                except Exception:
                    continue

        except PlaywrightTimeout:
            pass
        finally:
            await browser.close()

    return results


def _parse_price(text: str) -> float | None:
    # handles $X.XX, ₹X,XXX, INR X,XXX.XX
    cleaned = re.sub(r"[₹$,\s\xa0]", "", text)
    cleaned = re.sub(r"^INR", "", cleaned)
    try:
        return float(cleaned)
    except ValueError:
        return None
