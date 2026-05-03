import re
from dataclasses import dataclass

from app.models import ProductResult


@dataclass
class ParitySpec:
    unit: str       # "kg" | "litre" | "count" | "each"
    quantity: float  # canonical quantity (e.g. 5.0 for 5 L, 1.0 for 1 kg, 6.0 for set of 6)
    label: str       # human-readable: "5 L", "per kg", "set of 6"


@dataclass
class NormalizedPrice:
    price_per_unit_usd: float
    matched_quantity: float
    unit_label: str
    is_approximate: bool
    note: str | None


# ── regex patterns ────────────────────────────────────────────────────────────

_WEIGHT_PATTERNS: list[tuple[str, float]] = [
    (r'(\d+(?:\.\d+)?)\s*kg\b', 1.0),
    (r'(\d+(?:\.\d+)?)\s*(?:gram|grams|gm|g)\b', 0.001),
    (r'(\d+(?:\.\d+)?)\s*(?:pound|pounds|lb|lbs)\b', 0.453592),
    (r'(\d+(?:\.\d+)?)\s*(?:ounce|ounces|oz)\b', 0.028349),
]

_VOLUME_PATTERNS: list[tuple[str, float]] = [
    (r'(\d+(?:\.\d+)?)\s*(?:litre|litres|liter|liters|l)\b', 1.0),
    (r'(\d+(?:\.\d+)?)\s*ml\b', 0.001),
    (r'(\d+(?:\.\d+)?)\s*(?:quart|quarts|qt)\b', 0.946353),
    (r'(\d+(?:\.\d+)?)\s*(?:gallon|gallons|gal)\b', 3.78541),
]

_COUNT_PATTERNS: list[tuple[str, float]] = [
    (r'(?:set of|pack of|pack -|set-of)\s*(\d+)', 1.0),
    (r'(\d+)\s*(?:piece|pieces|pcs|pc|count|ct|pack)\b', 1.0),
    (r'(\d+)-piece\b', 1.0),
    (r'(\d+)-pack\b', 1.0),
]

_UNIT_PATTERNS = {
    "kg": _WEIGHT_PATTERNS,
    "litre": _VOLUME_PATTERNS,
    "count": _COUNT_PATTERNS,
}

_UNIT_LABELS = {
    "kg": "per kg",
    "litre": "per litre",
    "count": "per piece",
    "each": "each",
}


def extract_quantity(title: str, unit: str) -> float | None:
    """Extract quantity from a product listing title using unit-appropriate regexes."""
    patterns = _UNIT_PATTERNS.get(unit, [])
    title_lower = title.lower()
    for pattern, multiplier in patterns:
        m = re.search(pattern, title_lower)
        if m:
            return float(m.group(1)) * multiplier
    return None


def auto_detect_parity(results: list[ProductResult]) -> ParitySpec | None:
    """
    Infer a parity spec from the unit types found in product titles.
    Tries litre → kg → count in priority order.
    Returns None when results use no consistent measurable unit.
    """
    for unit in ("litre", "kg", "count"):
        quantities: list[float] = []
        for r in results:
            q = extract_quantity(r.title, unit)
            if q is not None and q > 0:
                quantities.append(q)
        # require at least half the results to carry this unit
        if len(quantities) >= max(1, len(results) // 2):
            quantities.sort()
            canonical = quantities[len(quantities) // 2]
            if unit == "litre":
                label = f"{canonical:g} L"
            elif unit == "kg":
                label = f"{canonical:g} kg"
            else:
                label = "per piece"
            return ParitySpec(unit=unit, quantity=canonical, label=label)
    return None


def normalize_price(result: ProductResult, spec: ParitySpec) -> NormalizedPrice:
    """
    Compute price-per-canonical-unit for a scraped ProductResult given a ParitySpec.
    For 'each' items no normalization is done — the listing price is the unit price.
    """
    unit_label = _UNIT_LABELS.get(spec.unit, "per unit")

    if spec.unit == "each":
        return NormalizedPrice(
            price_per_unit_usd=result.price_usd,
            matched_quantity=1.0,
            unit_label=unit_label,
            is_approximate=False,
            note=None,
        )

    matched_qty = extract_quantity(result.title, spec.unit)

    if matched_qty and matched_qty > 0:
        price_per_unit = result.price_usd / matched_qty
        # flag if extracted size is more than 20% off the canonical spec
        is_approx = abs(matched_qty - spec.quantity) / spec.quantity > 0.20
        note = (
            f"Listing is {matched_qty:.2g} {spec.unit}, spec is {spec.quantity:.2g} {spec.unit}"
            if is_approx else None
        )
        return NormalizedPrice(
            price_per_unit_usd=round(price_per_unit, 3),
            matched_quantity=matched_qty,
            unit_label=unit_label,
            is_approximate=is_approx,
            note=note,
        )

    # Could not extract quantity from title — assume it matches the canonical spec
    price_per_unit = result.price_usd / spec.quantity
    return NormalizedPrice(
        price_per_unit_usd=round(price_per_unit, 3),
        matched_quantity=spec.quantity,
        unit_label=unit_label,
        is_approximate=True,
        note=f"Could not extract {spec.unit} from title; assumed {spec.quantity:.2g} {spec.unit}",
    )
