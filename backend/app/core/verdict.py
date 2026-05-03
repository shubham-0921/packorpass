from app.models import ProductResult, Verdict

EXCESS_BAGGAGE_COST_PER_KG_USD = 7.0
VOLTAGE_CONVERTER_COST_USD = 25.0  # one-time step-up converter for 220V appliances


def _voltage_severity(result: ProductResult) -> str | None:
    """Return the severity of any voltage flag on this result, or None."""
    for flag in result.flags:
        if flag.type == "voltage":
            return flag.severity
    return None


def compute_verdict(
    india_result: ProductResult | None,
    us_result: ProductResult | None,
    weight_kg: float | None,
) -> Verdict:
    if not india_result or not us_result:
        return Verdict(
            decision="UNKNOWN",
            reason="Could not fetch prices from both countries to compare.",
            savings_usd=None,
            weight_cost_usd=None,
        )

    # Use normalized per-unit price when both sides have it; fall back to raw price_usd.
    parity_normalized = (
        india_result.price_per_unit_usd is not None
        and us_result.price_per_unit_usd is not None
    )
    india_price = india_result.price_per_unit_usd if parity_normalized else india_result.price_usd
    us_price    = us_result.price_per_unit_usd    if parity_normalized else us_result.price_usd

    unit_label = india_result.unit_label or "each"
    unit_note  = f" ({unit_label})" if parity_normalized and unit_label != "each" else ""

    # --- Costs ---
    weight_cost = (weight_kg * EXCESS_BAGGAGE_COST_PER_KG_USD) if weight_kg else 0
    baggage_note = f" + ${weight_cost:.2f} baggage" if weight_cost > 0 else ""

    voltage_sev = _voltage_severity(india_result)
    converter_cost = VOLTAGE_CONVERTER_COST_USD if voltage_sev == "danger" else 0
    converter_note = f" + ${converter_cost:.0f} converter" if converter_cost > 0 else ""

    effective_india_cost = india_price + weight_cost + converter_cost
    savings = us_price - effective_india_cost

    # --- Decision ---
    if savings > 5:
        decision = "PACK"
        reason = (
            f"Buying in India saves ~${savings:.0f}{unit_note}. "
            f"India: ${india_price:.2f}{baggage_note}{converter_note} vs US: ${us_price:.2f}."
        )
    elif savings < -5:
        decision = "PASS"
        reason = (
            f"Cheaper to buy in the US by ~${abs(savings):.0f}{unit_note}. "
            f"India: ${india_price:.2f}{baggage_note}{converter_note} vs US: ${us_price:.2f}."
        )
    else:
        decision = "TOSS UP"
        reason = (
            f"Prices are roughly equal (difference < $5{unit_note}). "
            f"India: ${india_price:.2f} vs US: ${us_price:.2f}. Buy wherever convenient."
        )

    # --- Voltage caveats appended to reason ---
    if voltage_sev == "danger":
        reason += (
            f" Note: this appliance runs on 220V and needs a step-up voltage converter "
            f"(~${VOLTAGE_CONVERTER_COST_USD:.0f}) to work in the US — already factored into savings."
        )
    elif voltage_sev == "warning":
        reason += (
            " Check the label: if it only shows '220V' or '230V' (not '100–240V'), "
            "you will need a voltage converter to use it in the US."
        )

    return Verdict(
        decision=decision,
        reason=reason,
        savings_usd=round(savings, 2),
        weight_cost_usd=round(weight_cost, 2),
        parity_normalized=parity_normalized,
    )
