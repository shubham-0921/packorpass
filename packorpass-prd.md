# PRD: PackOrPass

**Author:** Shubham  
**Date:** 2026-05-03  
**Status:** Draft  
**Version:** 1.1

---

## 1. Overview

PackOrPass is an AI-powered web/mobile app that helps people traveling between India and the US decide whether to buy a product in India and carry it, or buy it after arriving in the US.

**v1 focus — Student View:** The MVP targets first-time MS/PhD students flying India → US. They get an opinionated, pre-filled packing checklist with Pack/Pass verdicts and a live weight budget tracker. Generic product search is v2.

In v2, any user can search for any product (e.g., "sandwich maker"), and the app fetches real-time prices from multiple retail websites in both countries, converts currencies, factors in the product's weight, and gives a clear **Pack It / Pass On It** verdict.

---

## 2. Problem Statement

- Indians traveling to the US (students, professionals, families) frequently debate whether to bring appliances, utensils, or electronics from India or buy them in the US.
- Price comparison is manual and tedious — checking Amazon India vs Amazon US vs Walmart is time-consuming.
- Weight is a hidden cost: excess baggage fees can negate savings from cheaper Indian prices.
- There's no single tool that combines price comparison + weight + a practical recommendation.
- This decision matters most at packing time — when the user has limited time and bandwidth.

---

## 3. Goals & Success Metrics

| Goal | Metric | Target |
|------|--------|--------|
| Deliver accurate price comparisons | % of searches returning ≥2 sources per country | >85% |
| Save users time vs manual research | Avg time-to-decision | <60 seconds |
| Drive engagement | Searches per session | ≥3 |
| Build retention | 7-day return rate | >30% |
| Monetize | Affiliate click-through rate | >8% |

---

## 4. User Personas

**Rohan, 24 — MS student heading to the US** ⭐ *Primary persona for v1*
Packing for the first time. Wants to bring a pressure cooker and mixer grinder from India. Has a 23 kg baggage limit and doesn't want to waste money buying duplicates after landing.

**Priya, 35 — Software engineer relocating with family** *(v2)*
Setting up a new home in the US. Comparing costs of kitchen appliances, Instant Pot alternatives, and kids' toys. Wants to make smart bulk decisions before moving.

**Ankit, 28 — Frequent flyer between Bangalore and Seattle** *(v2)*
Travels 3–4 times a year. Makes small purchase decisions each trip — earphones, spices, chargers. Needs quick, reliable answers on the go.

---

## 5. User Stories / Jobs to Be Done

**v1 — Student View**
- As a student, I want a pre-filled packing list so I don't have to figure out from scratch what to bring.
- As a student, I want to enter my baggage weight limit so the app tells me what fits.
- As a student, I want each item to show whether it's cheaper in India or the US so I can make smart decisions.
- As a student, I want the app to optimize my bag so I maximize savings within my weight limit.
- As a student, I want to add items not on the list so I can cover my specific needs.
- As a student, I want to share my final packing list so I can get feedback from family or friends.

**v2 — Generic Search**
- As a user, I want to search for any product by name so I can instantly see its price in India and the US.
- As a user, I want to see prices from multiple websites so I can trust the comparison is fair.
- As a user, I want to see the product's weight so I can factor in baggage implications.
- As a user, I want a clear Pack / Pass recommendation so I don't have to do math myself.

---

## 6. Functional Requirements

### P0 — v1 (Student View MVP)
- **Parity-normalized comparisons:** all price comparisons must be on a like-for-like basis before a verdict is shown — same size/capacity for cookware, price-per-kg for consumables (dal, salt, rice, spices). No raw price comparison without unit normalization.
- Student View entry point on home screen
- Baggage allowance input (bags + weight per bag) before showing checklist
- Pre-filled checklist of ~40 curated student items with three tiers: Definitely Bring / Check Before Deciding / Buy in US
- Each item shows: estimated weight, Pack/Pass verdict badge, price delta vs buying in US
- Toggle to include/exclude items from the bag
- Live sticky weight bar tracking total weight vs budget (green / yellow / red states)
- Optimize button: re-ranks active items by savings-per-kg to maximize value within budget
- Add custom items via search (routed through Pack/Pass engine)
- Voltage/compatibility warning badge on 220V appliances
- Currency conversion (INR → USD) at live exchange rate
- Pack/Pass verdict with reasoning for each item

### P1 — v2 (Generic Search)
- Product search by natural language name
- Price fetching from ≥2 Indian sources (Amazon.in, Flipkart)
- Price fetching from ≥2 US sources (Amazon.com, Walmart)
- Product weight display (from listing metadata or AI inference)
- AI-powered product disambiguation
- Estimated excess baggage cost if over limit
- Category browsing (Kitchen, Electronics, Personal Care, Kids)

### P2 — Future
- Shareable packing list link + WhatsApp share card
- Price history trend (is this a good time to buy in US?)
- Browser extension for quick lookup while shopping on Amazon

---

## 7. Non-Functional Requirements

- **Performance:** Search results returned in <5 seconds
- **Accuracy:** Price data refreshed every 24 hours; live fetch on user search
- **Currency:** Live exchange rate via open API (e.g., ExchangeRate-API)
- **Platform:** Web-first (mobile responsive); native app in v2
- **Compliance:** Affiliate disclosure per FTC/ASA guidelines
- **Availability:** 99.5% uptime; graceful fallback if a retailer blocks scraping

---

## 8. Out of Scope

- Price comparison for non-India/US markets (v1)
- Physical shipping cost estimation (buy online and ship)
- Flight ticket integration
- Product reviews or quality comparison
- B2B / bulk buying use cases

---

## 9. Design & UX Notes

**v1 — Student View**
- **Home:** Two clear entry points — "Student Mode" card (prominent, above the fold) and a search bar below it for v2 users / custom item lookup.
- **Weight input screen:** Single focused screen before the checklist — minimal friction, just bags + weight limit.
- **Checklist:** Three-tier layout feels like a recommendation, not a form. Lead with confidence ("Bring this"), not neutrality.
- **Weight bar:** Always sticky at bottom so users feel the constraint while scrolling.
- **Mobile:** Swipe right to include, swipe left to exclude an item.
- **Verdict copy:** Conversational — "Skip the carry, buy it in the US" not just "Pass."

**v2 — Generic Search**
- **Results page:** Side-by-side card — India prices (left) vs US prices (right). Weight badge. Pack / Pass verdict banner at top in green/red.
- **Packing list:** Drawer/sidebar that accumulates products. Shows total weight vs allowance as a progress bar.

---

## 10. Technical Considerations

### Core Backend (built once, powers all UI surfaces)

The backend is the primary technical investment. It is built robustly from day one and shared across Student View (v1) and generic search (v2) — the UI surface changes, the engine does not.

**Price Fetching Pipeline**
- Fetch from ≥2 Indian sources (Amazon.in, Flipkart) and ≥2 US sources (Amazon.com, Walmart) per product query
- Each result returns: price, source URL, product title, thumbnail, weight (if available), and timestamp
- Source links are always surfaced in the UI — users can click through to the original listing
- Approach: Playwright/Puppeteer for scraping OR RapidAPI / SerpAPI product search endpoints (evaluate bot detection tradeoffs before committing)
- Graceful fallback: if one source fails, surface results from remaining sources rather than erroring out
- Results cached by (product name + date) to reduce scrape frequency and cost

**Normalization Layer**
- All prices converted to USD at live exchange rate (ExchangeRate-API or Open Exchange Rates)
- Weight normalized to kg across all sources
- Product deduplication: if Amazon.in and Flipkart return the same item, surface both prices under one product card

**Parity Normalization Layer** *(critical for fair comparison)*

A direct price comparison is only valid when both sides refer to an equivalent unit. Without parity, a ₹80 500g dal packet looks cheap against a $4 2lb bag — but it isn't. Parity must be resolved before any verdict is computed.

Three categories of parity to resolve:

| Parity Type | Examples | Resolution |
|-------------|----------|------------|
| **Quantity / Weight** | Dal (500g vs 2 lb), Salt (1 kg vs 26 oz), Rice (5 kg vs 10 lb) | Normalize to price-per-kg before comparing |
| **Capacity / Volume** | Pressure cooker (3L vs 5L vs 8L), Kadai (24 cm vs 28 cm), Water bottle (750 ml vs 1 L) | Normalize to price-per-litre or lock to a specific size; surface the matched spec in the UI |
| **Brand equivalence** | Hawkins/Prestige (India) ↔ Instant Pot/Presto (US); Tata Salt ↔ Morton Salt | Map to functional equivalents by category; flag brand-tier gaps (budget vs premium) to the user |

**Implementation approach:**
- For preset Student View items: parity spec is hardcoded at item definition time (e.g., "5L pressure cooker", "1 kg toor dal"). The engine always fetches the closest matching size from each country.
- For generic search (v2): LLM extracts the canonical spec from the user's query and from each fetched listing title, then normalizes before comparison.
- If an exact size match isn't available in one country (e.g., no 5L pressure cooker on Amazon.com), surface the closest available size and flag the discrepancy to the user ("Comparing India 5L vs US 6 qt — approximate match").
- Price-per-unit is always shown alongside total price in the UI so users can verify the comparison themselves.
- Brand-equivalence mapping is maintained as a curated lookup table per category (Kitchen, Electronics, Personal Care), reviewed periodically — LLM fills gaps for long-tail items.

**Pack/Pass Verdict Engine**
- Rule-based threshold as baseline: Pack if (India price in USD + baggage cost share) < US price AND weight fits within remaining budget
- LLM layer (Claude) on top for natural-language reasoning and edge cases (voltage warnings, availability, quality differences)
- Verdict always includes: price delta, weight cost, and a one-sentence human-readable rationale

**Weight Data**
- Pull from product listing specs where available
- Fallback: AI-inferred estimate by product category (e.g., "pressure cooker 5L ≈ 2.8 kg")

**API Design**
- Single internal endpoint: `POST /api/verdict` — accepts product name + user weight budget, returns prices from all sources + verdict + affiliate links
- Stateless and cacheable — same endpoint called by Student View (preset items) and generic search (user queries)
- Designed to support batch queries (Student View needs ~40 items on load)

**Affiliate Links**
- Amazon Associates (IN + US), Flipkart Affiliate appended to all source URLs
- Revenue on click-through; disclosure in UI per FTC guidelines

**Infrastructure**
- Backend: Python FastAPI (preferred for scraping ecosystem) or Node.js
- Cache: Redis or simple DB cache keyed by (product + date)
- Queue: job queue (BullMQ / Celery) for batch preset item fetches to avoid timeout on Student View load

---

## 11. Open Questions

- [ ] Parity resolution for brand equivalence: how deep do we go on brand-tier mapping? (e.g., Hawkins ↔ Instant Pot is clear; what about niche Ayurvedic brands with no US equivalent?)
- [ ] When no exact size match exists in one country, do we show "approximate match" comparisons with a disclaimer, or block the verdict until a matching spec is found?
- [ ] Scraping vs API: direct Playwright scraping, SerpAPI, or RapidAPI product search — which handles Amazon bot detection most reliably at scale?
- [ ] Batch loading for Student View: pre-fetch all ~40 preset items on page load (background queue) or lazy-load per item as user scrolls?
- [ ] Verdict engine: pure rule-based first, then LLM layer added in v1.1 — or LLM from day one?
- [ ] Do we target India → US only, or also reverse (US → India) in v2?
- [ ] Voltage/plug compatibility warning — include in Student View preset items or defer to v2?
- [ ] Monetization priority — affiliate links (v1), freemium packing list, or ads?

---

## 12. Timeline / Milestones (optional)

| Milestone | Target Date |
|-----------|-------------|
| **v1 — Student View MVP** | |
| Curated item list + Pack/Pass verdicts (static prices) | Week 2 |
| Weight budget input + live weight bar + tiered checklist | Week 3 |
| Optimize button + voltage warnings | Week 4 |
| Live currency conversion + price data for preset items | Week 5 |
| Summary screen + WhatsApp share card | Week 6 |
| **v2 — Generic Search** | |
| Product search + price fetching (Amazon.in, Flipkart, Amazon.com, Walmart) | Week 8 |
| Affiliate links live | Week 9 |
| Category browsing + price history | Week 11 |
| Mobile PWA | Week 13 |

---

## 13. Feature: Student View

### Overview
A dedicated mode for first-time students flying India → US. Instead of a blank search bar, students get an opinionated, pre-filled packing checklist tailored to their baggage budget — with Pack/Pass verdicts already applied and total weight tracked in real time.

### Entry Point
- Prominent "Student Mode" card on the home screen (alongside the main search bar)
- Copy: *"First time flying to the US for studies? We've done the packing math for you."*

### Step 1 — Weight Budget Input
Before showing the list, a single focused screen asks:
> *How many bags are you checking in, and what's your airline's weight limit?*
- Dropdown: **1 bag / 2 bags**
- Input: **Weight per bag** (default 23 kg; option for 32 kg / custom)
- Computed: **Total weight budget** shown prominently (e.g., "You have 46 kg to work with")

### Step 2 — Pre-filled Checklist
A curated list of ~40–60 common student items, organized by category and then into three tiers within each category:

| Tier | Label | Default State |
|------|-------|---------------|
| ✅ Definitely Bring | Significantly cheaper or unavailable in US | Pre-checked |
| 🤔 Check Before Deciding | Price/weight tradeoff worth reviewing | Unchecked, flagged |
| ❌ Buy in US | Cheaper or bulky to carry | Greyed out, unchecked |

Each item shows:
- Estimated weight
- Pack/Pass verdict badge (pulls from the core engine)
- Price delta (e.g., "Saves ~$12 vs buying in US")
- A toggle to include/exclude from your bag

---

#### Seed Item List (to be expanded)

> **Kitchen** *(primary category — confirmed by user)*

| Item | Qty | Default Tier |
|------|-----|--------------|
| Pressure cooker | 1 | ✅ Definitely Bring |
| Extra weights and gaskets for the cooker | 3 | ✅ Definitely Bring |
| Tawa | 1 | ✅ Definitely Bring |
| Kadai (various sizes) | 2–3 | ✅ Definitely Bring |
| Serving spoons (various sizes) | 3–4 | ✅ Definitely Bring |
| Utensil for boiling milk/water | 1 | ✅ Definitely Bring |
| Serving bowls (various sizes) | 3–4 | ✅ Definitely Bring |
| SS spoons | 6 | ✅ Definitely Bring |
| SS forks | 2–4 | ✅ Definitely Bring |
| SS plate | 2 | ✅ Definitely Bring |
| SS small plate | 2 | ✅ Definitely Bring |
| SS small bowls | 2 | ✅ Definitely Bring |
| Glasses | 2 | ✅ Definitely Bring |
| Knives | 3–4 | ✅ Definitely Bring |
| Vegetable chopping board | 1 | ✅ Definitely Bring |
| Chapati board and roller | 1 | ✅ Definitely Bring |
| Tea strainer | 1 | ✅ Definitely Bring |
| Water bottle (Tupperware preferred) | 1 | ✅ Definitely Bring |

> **Categories still to be defined** *(expand before v1 launch)*
- Pantry / Spices (dal, masala, atta, rice, pickle)
- Personal Care (skincare, hair oil, Ayurvedic medicines)
- Clothing (ethnic wear, warm layers)
- Electronics (surge protector, voltage converter, universal adapter)
- Stationery / Documents
- Miscellaneous (pooja items, snacks, etc.)

### Step 3 — Weight Optimization
A live weight bar at the bottom of the list:
- **Green:** Under budget — shows remaining capacity and suggests what else to add
- **Yellow:** Within 2 kg of limit — prompts a review of "Check" tier items
- **Red:** Over limit — highlights heaviest items with a "Consider removing" nudge; re-ranks by weight-to-savings ratio

**Optimize button:** Re-ranks the active list to maximize total savings within the weight budget (greedy by savings-per-kg). Shows a before/after summary: *"Swapping the mixer grinder for an extra 2 kg of spices saves you ~$8 more."*

### Step 4 — Add Custom Items
- Search bar within the view to add items not in the preset list
- Added items go through the standard Pack/Pass engine and slot into the appropriate tier automatically

### Step 5 — Final Summary
- Shareable packing list (link or PDF) with weight breakdown per item
- Total estimated savings vs buying everything in the US
- WhatsApp share card: *"My India → US packing list — 21.4 kg, saves ~$140"*

### UX Notes
- The three-tier layout should feel like a recommendation, not a form — lead with confidence ("Bring this"), not neutrality
- Weight bar is always pinned at bottom of screen (sticky) so users feel the constraint while scrolling
- Voltage/compatibility warning badge on any 220V appliance in the checklist
- On mobile: swipe right on an item to include, swipe left to exclude

### Success Metrics
| Metric | Target |
|--------|--------|
| Student Mode activation rate (of new users) | >25% |
| Avg items reviewed per session | ≥15 |
| Checklist completion rate (reaches summary screen) | >50% |
| Share rate from summary screen | >20% |

### Open Questions
- [ ] Who curates and updates the preset item list — manual editorial, or AI-generated + human-reviewed?
- [ ] Should tier labels be shown explicitly to users, or just implied by sort order and check state?
- [ ] Does "Optimize" re-order the list in place, or show a side-by-side "before/after" modal?
- [ ] Weight estimates for preset items — pull from product listings or use fixed AI-inferred defaults?

---

## 14. Go-to-Market / Marketing Strategy

### Reddit Distribution
Target communities where the core audience already asks these exact questions:

| Subreddit | Audience | Post Angle |
|-----------|----------|------------|
| r/Indians | Large Indian diaspora | "Built a tool to decide what to pack vs buy in the US" |
| r/IndiaToUSA | Indians relocating to US | Direct — this is the exact audience |
| r/gradadmissions | Admitted grad students | "Made a packing optimizer for MS/PhD students going to US" |
| r/f1visa | F1 visa holders | Pre-departure checklist angle |
| r/internationalstudents | International students in US | Relatable "I wish I had this" framing |
| r/ApplyingToCollege | HS seniors, future students | Early top-of-funnel |
| r/Frugal | Budget-conscious users | Savings angle — "Save $100+ on your first year in the US" |
| r/personalfinance | Finance-minded users | Currency + cost arbitrage angle |
| r/travel | General travelers | Carry-on optimization, weight hacks |
| r/cscareerquestions | CS/SWE students | High overlap with India → US student pipeline |

**Reddit best practices:**
- Post during pre-departure seasons: March–May (fall admits) and October–November (spring admits)
- Lead with value — share the packing list first, mention the tool organically
- Engage in comments on existing "what to bring from India" posts with the tool link
- Avoid promotional tone; be a fellow student sharing a useful resource

### WhatsApp & Telegram Groups
- Reach out to university-specific Indian student groups (often on WhatsApp or Telegram)
- Ask existing users to share in their batch groups — build a referral hook into the share card
- Post in "Admits 2025/2026" groups on WhatsApp; these are highly active pre-departure

### Facebook Groups
- "Indians in [City]" groups (e.g., Indians in Boston, Desis in Bay Area)
- University-specific Indian Student Association (ISA) Facebook pages
- "MS/PhD in USA" groups — often 50K+ members actively sharing pre-departure tips

### Content & SEO
- Blog posts: "Ultimate packing list for Indian students going to the US", "What to buy in India vs USA"
- Target long-tail keywords: "should I bring pressure cooker to USA", "bring mixer grinder or buy in America"
- YouTube: short-form packing tip videos; collaborate with Indian student vloggers on YouTube

### Influencer / Creator Outreach
- Partner with Indian YouTube/Instagram creators who document their "moving to USA" journey
- Offer early access or a dedicated share link for student creators with 5K–100K followers
- Target desi lifestyle creators who already make packing/relocation content

### University & Education Channel
- Reach out to education consultants (Yocket, Leap Scholar, iSchoolConnect) — they advise thousands of admit-holders and could feature the tool as a resource
- Get listed in university international student orientation materials
- Partner with ISAs (Indian Student Associations) at top schools for official shoutouts

### Organic Launch Channels
- Product Hunt launch (target "Back to School" or "Travel Tools" collections)
- Hacker News "Show HN" post — technical angle on the price arbitrage / scraping stack
- Twitter/X: thread on the India vs US price gap backed by data from the tool

### Timing
- **Peak season:** February–May (fall admit season) — highest intent among new students
- **Secondary:** September–October (spring admits, holiday shoppers heading to India)
- Build an email waitlist before launch and convert during peak season

---

## 15. Appendix (optional)

- Inspiration: Google Shopping, Honey, Wise currency converter
- Key differentiator: Weight-aware + baggage-budget-aware + India↔US specific
- Potential names: PackOrPass, CarryWorthy, BagItOrBuyIt, LuggageIQ
