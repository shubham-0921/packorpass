"""
Maps a raw user query to specific, context-aware search queries for each market.

India queries use Indian brand names and regional terminology to surface results
a buyer in India would actually purchase. US queries add "Indian style" qualifiers
and equivalent terminology so Amazon.com returns the correct product.
"""
from dataclasses import dataclass, field


@dataclass
class EnrichedQuery:
    india_query: str
    us_query: str
    # Lowercase substrings — results whose titles contain any of these are dropped.
    # Use for items where Amazon returns a common but wrong product category
    # (e.g. electric multi-cookers when looking for stovetop pressure cookers).
    exclude_keywords: list[str] = field(default_factory=list)


# Keys are lowercase; match on substring so "dal" matches "toor dal", "chana dal", etc.
# More specific keys are listed first so they take priority.
_LOOKUP: list[tuple[str, EnrichedQuery]] = [
    # ── Cookware ─────────────────────────────────────────────────────────────
    ("pressure cooker", EnrichedQuery(
        india_query="Hawkins Prestige stainless steel pressure cooker 5 litre",
        us_query="Hawkins stovetop pressure cooker stainless steel",
        exclude_keywords=["instant pot", "electric", "digital", "multi cooker", "multicooker",
                          "air fryer", "7-in-1", "8-in-1", "9-in-1", "10-in-1", "slow cooker"],
    )),
    ("tawa", EnrichedQuery(
        india_query="iron tawa flat griddle 30cm roti chapati",
        us_query="Indian iron tawa flat griddle 12 inch chapati roti",
    )),
    ("kadai", EnrichedQuery(
        india_query="stainless steel kadai 28cm deep frying pan Indian",
        us_query="Indian kadai wok stainless steel 28cm deep frying pan",
    )),
    ("kadhai", EnrichedQuery(
        india_query="stainless steel kadhai 28cm deep frying pan Indian",
        us_query="Indian kadhai wok stainless steel deep frying pan",
    )),
    ("serving spoon", EnrichedQuery(
        india_query="stainless steel serving spoon ladle set Indian kitchen",
        us_query="stainless steel Indian serving spoon ladle set kitchen",
    )),
    ("ladle", EnrichedQuery(
        india_query="stainless steel ladle serving spoon Indian kitchen",
        us_query="stainless steel ladle Indian kitchen cooking spoon",
    )),
    ("boiling vessel", EnrichedQuery(
        india_query="stainless steel milk boiling vessel patila 2 litre",
        us_query="stainless steel milk pot boiling vessel 2 liter Indian",
    )),
    ("milk pot", EnrichedQuery(
        india_query="stainless steel milk boiling vessel patila 2 litre",
        us_query="stainless steel milk pot 2 liter Indian cooking",
    )),
    ("patila", EnrichedQuery(
        india_query="stainless steel patila milk boiling vessel 2 litre",
        us_query="stainless steel Indian milk pot patila 2 liter",
    )),
    ("serving bowl", EnrichedQuery(
        india_query="stainless steel serving bowl katori set Indian",
        us_query="stainless steel Indian serving bowl set kitchen",
    )),
    ("chapati board", EnrichedQuery(
        india_query="wooden chakla belan chapati rolling board and pin set",
        us_query="Indian chapati rolling board and rolling pin chakla belan set",
    )),
    ("roti board", EnrichedQuery(
        india_query="wooden chakla belan roti rolling board and pin set",
        us_query="Indian roti rolling board and pin chakla belan set",
    )),
    ("chakla belan", EnrichedQuery(
        india_query="wooden chakla belan rolling board and pin set Indian",
        us_query="Indian chakla belan rolling board and pin set",
    )),
    ("chopping board", EnrichedQuery(
        india_query="plastic vegetable chopping board medium kitchen Indian",
        us_query="plastic cutting chopping board medium kitchen",
    )),
    ("tea strainer", EnrichedQuery(
        india_query="stainless steel chai tea strainer Indian kitchen",
        us_query="Indian chai tea strainer stainless steel fine mesh",
    )),
    ("chai strainer", EnrichedQuery(
        india_query="stainless steel chai strainer fine mesh Indian kitchen",
        us_query="Indian chai tea strainer stainless steel fine mesh",
    )),
    ("water bottle", EnrichedQuery(
        india_query="Tupperware stainless steel water bottle 1 litre",
        us_query="stainless steel insulated water bottle 1 liter",
    )),

    # ── Cutlery ───────────────────────────────────────────────────────────────
    ("stainless steel spoon", EnrichedQuery(
        india_query="stainless steel dinner spoon set of 6 Indian kitchen",
        us_query="stainless steel dinner spoon set 6 piece Indian kitchen",
    )),
    ("ss spoon", EnrichedQuery(
        india_query="stainless steel dinner spoon set of 6 Indian kitchen",
        us_query="stainless steel dinner spoon set 6 piece",
    )),
    ("stainless steel fork", EnrichedQuery(
        india_query="stainless steel dinner fork set of 4 Indian kitchen",
        us_query="stainless steel dinner fork set 4 piece",
    )),
    ("ss fork", EnrichedQuery(
        india_query="stainless steel dinner fork set of 4 Indian kitchen",
        us_query="stainless steel dinner fork set 4 piece",
    )),
    ("stainless steel plate", EnrichedQuery(
        india_query="stainless steel dinner plate thali set of 2 Indian",
        us_query="stainless steel Indian dinner plate thali set of 2",
    )),
    ("ss plate", EnrichedQuery(
        india_query="stainless steel dinner plate thali set of 2 Indian",
        us_query="stainless steel Indian dinner plate thali set of 2",
    )),
    ("thali", EnrichedQuery(
        india_query="stainless steel thali dinner plate Indian set of 2",
        us_query="stainless steel Indian thali dinner plate set of 2",
    )),
    ("stainless steel bowl", EnrichedQuery(
        india_query="stainless steel katori bowl set of 4 Indian kitchen",
        us_query="stainless steel Indian katori bowl set of 4",
    )),
    ("katori", EnrichedQuery(
        india_query="stainless steel katori bowl set of 4 Indian kitchen",
        us_query="stainless steel Indian katori bowl set of 4",
    )),
    ("glass", EnrichedQuery(
        india_query="stainless steel tumbler glass set of 2 Indian kitchen",
        us_query="stainless steel Indian tumbler drinking glass set of 2",
    )),
    ("tumbler", EnrichedQuery(
        india_query="stainless steel tumbler glass Indian kitchen set of 2",
        us_query="stainless steel Indian tumbler drinking glass set",
    )),
    ("knife", EnrichedQuery(
        india_query="stainless steel kitchen knife set of 4 vegetable chopping Indian",
        us_query="stainless steel kitchen knife set 4 piece vegetable",
    )),

    # ── Pantry / Groceries ───────────────────────────────────────────────────
    ("toor dal", EnrichedQuery(
        india_query="Tata toor dal yellow lentils 1kg",
        us_query="toor dal tuvar dal yellow lentils 2lb Indian grocery",
    )),
    ("tuvar dal", EnrichedQuery(
        india_query="Tata tuvar toor dal yellow lentils 1kg",
        us_query="tuvar toor dal yellow lentils 2lb Indian grocery",
    )),
    ("chana dal", EnrichedQuery(
        india_query="chana dal split chickpeas 1kg Indian grocery",
        us_query="chana dal split chickpeas 2lb Indian grocery",
    )),
    ("moong dal", EnrichedQuery(
        india_query="moong dal yellow green split 1kg Indian grocery",
        us_query="moong dal yellow split mung lentils 2lb Indian grocery",
    )),
    ("urad dal", EnrichedQuery(
        india_query="urad dal black gram split 1kg Indian grocery",
        us_query="urad dal black gram split 2lb Indian grocery",
    )),
    ("dal", EnrichedQuery(
        india_query="Indian dal lentils assorted 1kg grocery",
        us_query="Indian dal lentils 2lb grocery",
    )),
    ("basmati rice", EnrichedQuery(
        india_query="India Gate Daawat basmati rice 5kg",
        us_query="basmati rice 10lb Indian grocery long grain",
    )),
    ("rice", EnrichedQuery(
        india_query="India Gate basmati rice 5kg",
        us_query="basmati rice 10lb Indian long grain",
    )),
    ("atta", EnrichedQuery(
        india_query="Aashirvaad whole wheat atta flour 5kg",
        us_query="Indian whole wheat atta chapati flour 10lb",
    )),
    ("wheat flour", EnrichedQuery(
        india_query="whole wheat atta flour Aashirvaad 5kg Indian",
        us_query="Indian whole wheat atta chapati flour 10lb",
    )),
    ("salt", EnrichedQuery(
        india_query="Tata salt iodised 1kg",
        us_query="iodized table salt 1kg Morton",
    )),
    ("pickle", EnrichedQuery(
        india_query="Priya Mother's mango pickle achar 500g Indian",
        us_query="Indian mango pickle achar 500g grocery",
    )),
    ("achar", EnrichedQuery(
        india_query="Priya Mother's mango achar pickle 500g Indian",
        us_query="Indian mango achar pickle 500g grocery",
    )),
    ("masala", EnrichedQuery(
        india_query="Everest MDH spice masala mix 100g Indian",
        us_query="Indian spice masala mix Everest MDH 100g",
    )),
    ("spice", EnrichedQuery(
        india_query="Indian spices masala Everest MDH assorted 100g",
        us_query="Indian spices masala mix assorted 100g grocery",
    )),
    ("rajma", EnrichedQuery(
        india_query="rajma kidney beans 500g Indian grocery",
        us_query="rajma kidney beans 2lb Indian grocery",
    )),
    ("chole", EnrichedQuery(
        india_query="chole kabuli chana chickpeas 500g Indian grocery",
        us_query="kabuli chana chickpeas 2lb Indian grocery",
    )),
    ("chickpea", EnrichedQuery(
        india_query="kabuli chana chickpeas 500g Indian grocery",
        us_query="chickpeas garbanzo beans 2lb dried",
    )),

    # ── Personal Care ────────────────────────────────────────────────────────
    ("hair oil", EnrichedQuery(
        india_query="Parachute coconut hair oil 500ml Indian",
        us_query="Indian coconut hair oil Parachute 500ml",
    )),
    ("coconut oil", EnrichedQuery(
        india_query="Parachute coconut oil 500ml Indian hair skin",
        us_query="pure coconut oil 500ml hair skin Parachute Indian",
    )),
    ("castor oil", EnrichedQuery(
        india_query="pure cold pressed castor oil 200ml Indian",
        us_query="pure cold pressed castor oil 200ml hair skin",
    )),

    # ── Electronics ──────────────────────────────────────────────────────────
    ("voltage converter", EnrichedQuery(
        india_query="220V to 110V voltage converter travel adapter India",
        us_query="220V to 110V voltage converter step down transformer travel",
    )),
    ("power adapter", EnrichedQuery(
        india_query="universal travel power adapter India US UK plug",
        us_query="universal travel power adapter plug converter India US",
    )),
    ("surge protector", EnrichedQuery(
        india_query="surge protector power strip 6 outlet India",
        us_query="surge protector power strip 6 outlet",
    )),
    ("mixer grinder", EnrichedQuery(
        india_query="Preethi Bajaj mixer grinder 500W 3 jar Indian 220V",
        us_query="Indian mixer grinder blender 110V 500W 3 jar",
        exclude_keywords=["stand mixer", "hand mixer", "food processor", "immersion blender"],
    )),
]

# Build a dict for O(1) exact lookup after initial list scan for prefix/substring
_LOOKUP_MAP: dict[str, EnrichedQuery] = {k: v for k, v in _LOOKUP}


# ── Global product detection ──────────────────────────────────────────────────
# If ANY of these tokens appear in the query, treat it as a global/universal
# product and skip the "Indian" prefix on the US query.

_GLOBAL_BRANDS: frozenset[str] = frozenset({
    # Apple
    "apple", "iphone", "ipad", "macbook", "airpods", "imac", "mac", "applewatch",
    # Google
    "google", "pixel", "nest", "chromecast",
    # Samsung
    "samsung", "galaxy",
    # Sony
    "sony", "playstation", "ps4", "ps5", "bravia",
    # Microsoft
    "microsoft", "xbox", "surface", "windows",
    # Other tech brands
    "dell", "hp", "lenovo", "asus", "acer", "lg", "oneplus", "nothing",
    "motorola", "realme", "oppo", "vivo", "xiaomi", "mi", "redmi",
    "bose", "jbl", "sennheiser", "jabra", "anker", "logitech",
    "nvidia", "amd", "intel",
    # Cameras
    "canon", "nikon", "fujifilm", "gopro",
    # Appliances (international)
    "dyson", "philips", "bosch", "braun", "panasonic", "whirlpool",
    # Fashion / luggage
    "nike", "adidas", "puma", "reebok", "levi", "levis",
    "samsonite", "american tourister",
    # Books / media
    "kindle",
})

_GLOBAL_CATEGORIES: frozenset[str] = frozenset({
    "smartphone", "phone", "laptop", "tablet", "smartwatch", "watch",
    "headphone", "headphones", "earphone", "earphones", "earbuds",
    "speaker", "soundbar", "television", "tv", "monitor", "keyboard",
    "mouse", "camera", "lens", "tripod", "drone",
    "router", "wifi", "modem", "ssd", "hdd", "hard drive", "usb",
    "charger", "powerbank", "power bank", "cable",
    "gaming", "console", "controller",
    "luggage", "suitcase", "backpack",
    "supplement", "protein", "whey", "creatine",
})


def _is_global_product(query_lower: str) -> bool:
    """Return True when the query is clearly a global/international product."""
    words = set(query_lower.split())
    if words & _GLOBAL_BRANDS:
        return True
    # Check multi-word category phrases too
    for cat in _GLOBAL_CATEGORIES:
        if cat in query_lower:
            return True
    return False


def _word_set(s: str) -> set[str]:
    return set(s.lower().split())


def enrich_query(raw: str, parity_label: str | None = None) -> EnrichedQuery:
    """
    Return market-specific search queries for a raw user query.

    Falls back to appending the parity label (e.g. "5 L") to the raw query
    when no entry is found in the lookup table.
    """
    key = raw.strip().lower()
    query_words = _word_set(key)

    # Exact match first
    if key in _LOOKUP_MAP:
        return _LOOKUP_MAP[key]

    # Word-set match — two allowed directions:
    # 1. User query is a subset of a key ("spoon" → "stainless steel spoon")
    # 2. Key is a subset of user query AND covers ≥60% of it ("pressure cooker" → "pressure cooker 5l")
    #    The 60% guard prevents single-word keys like "rice" from matching "rice cooker".
    # Most specific (longest key) wins among candidates.
    candidates: list[tuple[str, EnrichedQuery]] = []
    for k, v in _LOOKUP:
        k_words = _word_set(k)
        query_subset_of_key = query_words <= k_words
        key_subset_of_query = k_words <= query_words and len(k_words) / len(query_words) >= 0.6
        if query_subset_of_key or key_subset_of_query:
            candidates.append((k, v))

    if candidates:
        best_key, best_val = max(candidates, key=lambda x: len(x[0]))
        return best_val

    # Fallback: detect global vs Indian-specific products.
    # Global products get a plain query on both marketplaces — no "Indian" prefix.
    size_hint = f" {parity_label}" if parity_label and parity_label not in ("each", "standard") else ""
    if _is_global_product(key):
        return EnrichedQuery(
            india_query=f"{raw}{size_hint}",
            us_query=f"{raw}{size_hint}",
        )
    return EnrichedQuery(
        india_query=f"{raw}{size_hint}",
        us_query=f"Indian {raw}{size_hint}",
    )
