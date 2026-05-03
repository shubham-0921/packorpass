"""
Rule engine for flagging items with voltage incompatibility and US travel restrictions.
Rules are evaluated against the product title + the original user query.
"""
from __future__ import annotations
import re
from app.models import ItemFlag, ProductResult


# ── Helpers ───────────────────────────────────────────────────────────────────

def _matches(text: str, *patterns: str) -> bool:
    """Return True if any pattern appears as a word/phrase in text."""
    for p in patterns:
        if re.search(rf"\b{re.escape(p)}\b", text, re.IGNORECASE):
            return True
    return False


def _combined(result: ProductResult, query: str) -> str:
    return f"{result.title} {query}"


# ── Rule 1: Voltage incompatibility (220V India → 110V US) ───────────────────
#
# These appliance categories are almost always sold in India as 220V/50Hz only.
# Dual-voltage devices (phone chargers, laptop PSUs) are excluded intentionally.

_VOLTAGE_DANGER = [
    # High-power motors — will burn out or run slow on 110V
    "mixer grinder", "wet grinder", "juicer mixer", "food processor",
    "hand blender", "stand mixer",
    # Heating elements — fire risk on 110V
    "room heater", "oil heater", "fan heater", "convection heater",
    "hair dryer", "blow dryer", "hair straightener", "hair curler",
    "electric iron", "steam iron", "dry iron",
    "water heater", "geyser", "immersion rod",
    "electric kettle",
    # Cooling
    "air cooler", "desert cooler",
]

_VOLTAGE_WARNING = [
    # May be dual-voltage — check the label before buying
    "induction cooktop", "induction stove", "induction cooker",
    "electric pressure cooker",
    "microwave",
    "toaster",
    "oven",
    "sandwich maker", "waffle maker",
    "sewing machine",
    "aquarium pump", "fish tank pump",
]


def _voltage_flag(result: ProductResult, query: str) -> ItemFlag | None:
    text = _combined(result, query)
    if any(_matches(text, p) for p in _VOLTAGE_DANGER):
        return ItemFlag(
            type="voltage",
            severity="danger",
            title="220V only",
            detail=(
                "This appliance runs on 220V/50Hz (India standard) and will not work "
                "in the US (110V/60Hz) without a step-up voltage converter. "
                "Using it without a converter can damage or destroy the motor/heating element."
            ),
        )
    if any(_matches(text, p) for p in _VOLTAGE_WARNING):
        return ItemFlag(
            type="voltage",
            severity="warning",
            title="Check voltage",
            detail=(
                "This appliance may be single-voltage (220V). Check the label for "
                "'100–240V' — if it only says '220V' or '230V', you will need a "
                "voltage converter to use it in the US."
            ),
        )
    return None


# ── Rule 2: TSA carry-on prohibition ─────────────────────────────────────────
#
# Items banned from carry-on luggage by TSA. Must travel in checked baggage.

_CARRY_ON_BANNED = [
    "knife", "knives", "chef knife", "kitchen knife",
    "scissors", "shears",
    "box cutter", "utility knife", "pocket knife",
    "razor blade", "straight razor",
    "meat cleaver", "cleaver",
    "sword", "machete",
    "lighter fluid",
]

_CARRY_ON_LIQUID_WARN = [
    # Liquid product types — volume alone is not enough to flag
    "hair oil", "coconut oil", "castor oil", "mustard oil", "edible oil",
    "pickle", "achar",
    "shampoo", "conditioner", "body wash", "face wash", "face serum",
    "perfume", "cologne", "deodorant spray", "body spray",
    "hand sanitizer", "sanitizer",
    "mouthwash", "toner", "micellar water",
]


def _carry_on_flag(result: ProductResult, query: str) -> ItemFlag | None:
    text = _combined(result, query)
    if any(_matches(text, p) for p in _CARRY_ON_BANNED):
        return ItemFlag(
            type="carry_on",
            severity="danger",
            title="Checked bag only",
            detail=(
                "TSA prohibits sharp objects in carry-on luggage. "
                "Pack this in your checked baggage, properly wrapped or in a sheath."
            ),
        )
    if any(_matches(text, p) for p in _CARRY_ON_LIQUID_WARN):
        return ItemFlag(
            type="carry_on",
            severity="warning",
            title="Liquid rule",
            detail=(
                "TSA limits carry-on liquids to containers of 100 ml / 3.4 oz or less "
                "in a single 1-quart clear bag. Larger bottles must go in checked baggage."
            ),
        )
    return None


# ── Rule 3: US Customs / USDA restrictions ────────────────────────────────────
#
# Items subject to USDA Agricultural inspection at the US border.
# Violations can result in fines and confiscation.

_CUSTOMS_PROHIBITED = [
    # Fresh produce / animal products — almost always seized
    "fresh fruit", "fresh vegetable", "fresh mango", "fresh lemon",
    "raw meat", "fresh meat", "chicken", "mutton", "beef", "pork",
    "fresh dairy", "paneer", "homemade ghee",
    "live plant", "seeds",     # seeds of certain plants are restricted
    "soil", "mud",
]

_CUSTOMS_DECLARE = [
    # Allowed but must be declared on the CBP form
    "ghee", "pickle", "achar",
    "spice", "masala", "turmeric", "chili powder", "coriander powder",
    "dal", "lentil", "rajma", "chana", "moong",
    "atta", "flour", "wheat flour", "rice flour",
    "rice", "basmati",
    "papad", "pappadum",
    "mukhwas", "supari",
    "dry fruit", "dried fruit", "cashew", "almond", "raisin", "fig",
    "herbal supplement", "ayurvedic",
    "tobacco",
]


def _customs_flag(result: ProductResult, query: str) -> ItemFlag | None:
    text = _combined(result, query)
    if any(_matches(text, p) for p in _CUSTOMS_PROHIBITED):
        return ItemFlag(
            type="customs",
            severity="danger",
            title="Customs restricted",
            detail=(
                "USDA prohibits bringing most fresh fruits, vegetables, meat, and "
                "live plants into the US. These items are typically confiscated at "
                "the border and may attract a fine. Leave them behind."
            ),
        )
    if any(_matches(text, p) for p in _CUSTOMS_DECLARE):
        return ItemFlag(
            type="declare",
            severity="info",
            title="Declare at customs",
            detail=(
                "Food items and agricultural products must be declared on your CBP "
                "Customs Declaration Form (even if ultimately allowed in). "
                "Sealed, commercially packaged goods are generally permitted. "
                "Failure to declare can result in fines."
            ),
        )
    return None


# ── Public API ────────────────────────────────────────────────────────────────

def apply_flags(result: ProductResult, query: str, check_voltage: bool = True) -> list[ItemFlag]:
    """Run all rules against a single ProductResult and return any flags raised.

    check_voltage should be False for US-market results — those products are
    already 110V and have no incompatibility when used in the US.
    """
    flags: list[ItemFlag] = []
    if check_voltage:
        flag = _voltage_flag(result, query)
        if flag:
            flags.append(flag)
    for check in (_carry_on_flag, _customs_flag):
        flag = check(result, query)
        if flag:
            flags.append(flag)
    return flags
