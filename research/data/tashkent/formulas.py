"""Transparent cost formulas for the Tashkent business-idea report.

No public source gives a startup budget, headcount, salary per role or utility
usage for a given business type in Tashkent. These formulas compute such
figures only from (a) numbers the user enters and (b) rates that each carry a
source. Every result is labelled "derived". Inputs marked ASSUMPTION are
editable defaults, not facts, and must be shown as such.

Standard library only (Python 3.9+). Run this file to see a worked example.
"""
from __future__ import annotations

from dataclasses import dataclass, field
from typing import Dict, List, Optional

# ---------------------------------------------------------------------------
# Cited rates. Each entry: value, unit, status, source. Update here only.
# ---------------------------------------------------------------------------
RATES: Dict[str, dict] = {
    "bhm": {"value": 440_000, "unit": "soum", "status": "reported",
            "source": "Decree PF-115 (23 Jun 2026), via buxgalter.uz; from 1 Sep 2026"},
    "minimum_wage": {"value": 1_360_000, "unit": "soum/month", "status": "reported",
                     "source": "Decree PF-115 (23 Jun 2026), via buxgalter.uz; from 1 Sep 2026"},
    "social_tax": {"value": 0.12, "unit": "share of gross payroll", "status": "reported",
                   "source": "PwC tax summary (reviewed 27 Aug 2026); EY Doing Business 2026"},
    "personal_income_tax": {"value": 0.12, "unit": "share of gross wage", "status": "reported",
                            "source": "IT Park (outsource.gov.uz): national rate 12%, IT Park 7.5%"},
    "turnover_tax_legal_entity": {"value": 0.04, "unit": "share of revenue", "status": "reported",
                                  "source": "EY Doing Business in Uzbekistan 2026"},
    "turnover_tax_sole_proprietor": {"value": 0.01, "unit": "share of revenue", "status": "reported",
                                     "source": "Law ORQ-1108, PQ-247 via buxgalter.uz; income up to 1 bn soum"},
    "turnover_ceiling_bhm": {"value": 12_000, "unit": "x BHM per year", "status": "confirmed",
                             "source": "Decree DP-100 (26 May 2026), lex.uz/en/docs/8237126"},
    "vat_standard": {"value": 0.12, "unit": "share", "status": "reported",
                     "source": "PwC tax summary (reviewed 27 Aug 2026)"},
    "vat_simplified": {"value": 0.06, "unit": "share of turnover", "status": "confirmed",
                       "source": "Decree DP-100: optional for catering/trade/services, profit tax 0%"},
    "profit_tax": {"value": 0.15, "unit": "share of profit", "status": "reported",
                   "source": "PwC tax summary (reviewed 27 Aug 2026)"},
    "electricity": {"value": 1_100, "unit": "soum/kWh incl. VAT", "status": "reported",
                    "source": "Cabinet Res. 243 (15 May 2026) via buxgalter.uz; from 1 Jun 2026"},
    "gas": {"value": 2_000, "unit": "soum/m3 incl. VAT", "status": "reported",
            "source": "Cabinet Res. 243 (15 May 2026) via buxgalter.uz; from 1 Jun 2026"},
    "water": {"value": 3_000, "unit": "soum/m3 excl. VAT", "status": "reported",
              "source": "Tashkent City Council (from 15 Dec 2023) via buxgalter.uz"},
    "sewerage": {"value": 2_200, "unit": "soum/m3 excl. VAT", "status": "reported",
                 "source": "Tashkent City Council (from 15 Dec 2023) via buxgalter.uz"},
    "solid_waste": {"value": 89_977.57, "unit": "soum/m3 excl. VAT", "status": "reported",
                    "source": "Maxsustrans tariff 2026 via buxgalter.uz (119,969.79 from 1 Jan 2027)"},
    "central_bank_rate": {"value": 0.14, "unit": "per year", "status": "reported",
                          "source": "CBU decision 16 Dec 2026, reported by Kun.uz"},
    "registration_fee_sole_proprietor_bhm": {"value": 1, "unit": "x BHM", "status": "confirmed",
                                             "source": "Ministry of Justice service list, gov.uz/oz/adliya/sections/view/2827"},
    "registration_fee_llc_bhm": {"value": 1, "unit": "x BHM", "status": "reported",
                                 "source": "Law on state duty, annex point 7(b), as amended by ZRU-619 (lex.uz/ru/docs/4818785); later amendments not checked"},
    "registration_fee_foreign_invested_bhm": {"value": 10, "unit": "x BHM", "status": "reported",
                                              "source": "Law on state duty, annex point 7(b), as amended by ZRU-619 (lex.uz/ru/docs/4818785)"},
}

# Average wages by activity (SIAT 506, Jan-Sep 2026, Uzbekistan, soum/month).
# Note from SIAT: excludes agricultural and small business entities.
SECTOR_AVG_WAGE = {
    "accommodation_food": {"value": 5_359_200.5, "source": "SIAT 506, 2026-Q3 (YTD), national"},
    "trade": {"value": 7_694_422.7, "source": "SIAT 506, 2026-Q3 (YTD), national"},
    "ict": {"value": 17_006_880.2, "source": "SIAT 506, 2026-Q3 (YTD), national"},
    "manufacturing": {"value": 7_937_736.4, "source": "SIAT 506, 2026-Q3 (YTD), national"},
    "other_services": {"value": 6_132_374.7, "source": "SIAT 506, 2026-Q3 (YTD), national"},
}

# Observed commercial asking rents (HATA sample, 19 Dec 2026), USD/m2/month.
RENT_MEDIAN_USD_M2 = {
    "Tashkent (all sampled)": 18.75, "Yakkasaray": 20.84, "Mirzo Ulugbek": 20.53,
    "Mirabad": 20.00, "Yashnabad": 14.71, "Yunusabad": 13.78,
}


def rate(name: str) -> float:
    return RATES[name]["value"]


# ---------------------------------------------------------------------------
# Formulas
# ---------------------------------------------------------------------------
@dataclass
class Role:
    title: str
    count: int
    gross_wage: Optional[float] = None   # soum/month; None -> sector average (ASSUMPTION)


def payroll(roles: List[Role], sector: str) -> dict:
    """Monthly employer cost = sum(count x gross) x (1 + social tax).

    A wage left blank uses the SIAT sector average, which excludes small
    businesses, so it is an ASSUMPTION the user should replace.
    """
    lines, gross_total, flags = [], 0.0, []
    for r in roles:
        wage = r.gross_wage if r.gross_wage is not None else SECTOR_AVG_WAGE[sector]["value"]
        if wage < rate("minimum_wage"):
            flags.append(f"{r.title}: wage below minimum wage ({rate('minimum_wage'):,.0f})")
        gross_total += r.count * wage
        lines.append({"role": r.title, "count": r.count, "gross_wage": wage,
                      "wage_basis": "user" if r.gross_wage is not None else "ASSUMPTION: " + SECTOR_AVG_WAGE[sector]["source"],
                      "net_wage_each": round(wage * (1 - rate("personal_income_tax")))})
    social = gross_total * rate("social_tax")
    return {"label": "derived", "lines": lines, "gross_total": round(gross_total),
            "social_tax": round(social), "employer_cost": round(gross_total + social),
            "headcount": sum(r.count for r in roles), "flags": flags}


def rent(area_m2: float, usd_per_m2: float, usd_to_soum: float) -> dict:
    """Monthly rent = area x rate x exchange rate. Rate from the HATA sample or user."""
    usd = area_m2 * usd_per_m2
    return {"label": "derived", "usd": round(usd, 2), "soum": round(usd * usd_to_soum),
            "formula": f"{area_m2} m2 x {usd_per_m2} USD/m2 x {usd_to_soum} soum/USD"}


def utilities(kwh: float = 0, gas_m3: float = 0, water_m3: float = 0, waste_m3: float = 0) -> dict:
    """Monthly utilities from usage the user enters (no source gives typical usage).

    Water, sewerage and waste tariffs are excl. VAT, so 12% VAT is added.
    Sewerage volume is taken as equal to water volume (ASSUMPTION).
    """
    vat = 1 + rate("vat_standard")
    parts = {
        "electricity": kwh * rate("electricity"),
        "gas": gas_m3 * rate("gas"),
        "water": water_m3 * rate("water") * vat,
        "sewerage": water_m3 * rate("sewerage") * vat,
        "solid_waste": waste_m3 * rate("solid_waste") * vat,
    }
    return {"label": "derived", "parts": {k: round(v) for k, v in parts.items()},
            "total": round(sum(parts.values()))}


def monthly_tax(monthly_revenue: float, entity: str, regime: str = "auto",
                monthly_profit: float = 0.0) -> dict:
    """Tax on sales for one month.

    entity: "sole_proprietor" or "legal_entity".
    regime: "turnover", "vat_6" (catering/trade/services option), "general", or "auto"
    (turnover if annual revenue is under 12,000 x BHM, else general).
    """
    annual = monthly_revenue * 12
    ceiling = rate("turnover_ceiling_bhm") * rate("bhm")
    flags = []
    if entity == "sole_proprietor" and annual > 1e9:
        flags.append("Sole proprietor above 1 bn soum: ORQ-1108 (as reported) moves them to VAT and profit tax, "
                     "while DP-100 raised the general turnover ceiling to 12,000 x BHM. Which applies is unconfirmed.")
    if regime == "auto":
        regime = "turnover" if annual <= ceiling else "general"
    if regime == "turnover":
        r = rate("turnover_tax_sole_proprietor") if entity == "sole_proprietor" and annual <= 1e9 \
            else rate("turnover_tax_legal_entity")
        tax = monthly_revenue * r
        basis = f"turnover tax {r:.0%}"
    elif regime == "vat_6":
        tax = monthly_revenue * rate("vat_simplified")
        basis = "simplified VAT 6%, profit tax 0%"
    else:
        # Simplification: VAT shown on revenue without input credits; profit tax on user's profit.
        tax = monthly_revenue * rate("vat_standard") / (1 + rate("vat_standard")) + max(monthly_profit, 0) * rate("profit_tax")
        basis = "general regime (VAT 12% without input credit + 15% profit tax) - simplified"
    return {"label": "derived", "regime": regime, "basis": basis, "tax": round(tax),
            "annual_revenue": round(annual), "turnover_ceiling": round(ceiling), "flags": flags}


def loan_payment(principal: float, annual_rate: float, months: int, grace_months: int = 0) -> dict:
    """Annuity payment after a principal grace period (interest-only during grace)."""
    i = annual_rate / 12
    n = months - grace_months
    pay = principal * i / (1 - (1 + i) ** -n) if i else principal / n
    return {"label": "derived", "grace_payment": round(principal * i), "annuity_payment": round(pay),
            "total_interest": round(principal * i * grace_months + pay * n - principal)}


def startup_budget(registration: float, rent_month: float, deposit_months: float,
                   fit_out: float, equipment: float, initial_stock: float,
                   monthly_fixed: float, reserve_months: float) -> dict:
    """Budget = registration + rent deposit + fit-out + equipment + stock + cash reserve.

    deposit_months, fit_out, equipment, initial_stock and reserve_months have
    no public source: they are user inputs.
    """
    parts = {
        "registration": registration,
        "rent_deposit": rent_month * deposit_months,
        "fit_out": fit_out, "equipment": equipment, "initial_stock": initial_stock,
        "cash_reserve": monthly_fixed * reserve_months,
    }
    return {"label": "derived", "parts": {k: round(v) for k, v in parts.items()},
            "total": round(sum(parts.values()))}


def runway_months(cash: float, monthly_fixed: float, monthly_gross_margin: float = 0.0) -> Optional[float]:
    """Months the money lasts = cash / (fixed costs - gross margin). None if margin covers costs."""
    burn = monthly_fixed - monthly_gross_margin
    return None if burn <= 0 else round(cash / burn, 1)


def break_even_revenue(monthly_fixed: float, gross_margin_share: float, sales_tax_share: float) -> Optional[float]:
    """Revenue where margin after sales tax covers fixed costs."""
    m = gross_margin_share - sales_tax_share
    return None if m <= 0 else round(monthly_fixed / m)


# ---------------------------------------------------------------------------
# Worked example: every number below that is not from RATES is a made-up
# user input for illustration, not data about any real business.
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    staff = payroll([Role("cook", 2), Role("waiter", 3, gross_wage=3_000_000)], "accommodation_food")
    usd_soum = 12_100  # example input only; use the CBU official rate on the day
    r = rent(80, RENT_MEDIAN_USD_M2["Yakkasaray"], usd_soum)
    u = utilities(kwh=2_500, gas_m3=300, water_m3=60, waste_m3=4)
    fixed = staff["employer_cost"] + r["soum"] + u["total"]
    reg = rate("registration_fee_sole_proprietor_bhm") * rate("bhm")
    b = startup_budget(reg, r["soum"], 2, 150_000_000, 120_000_000, 30_000_000, fixed, 3)
    t = monthly_tax(90_000_000, "sole_proprietor")
    loan = loan_payment(100_000_000, rate("central_bank_rate") + 0.04, 84, 12)
    print("payroll", staff["employer_cost"], staff["flags"])
    print("rent", r)
    print("utilities", u)
    print("monthly fixed", fixed)
    print("startup budget", b["total"], b["parts"])
    print("tax", t)
    print("youth microloan 100m at base+4pp", loan)
    print("runway with 400m soum and 20m margin", runway_months(400_000_000, fixed, 20_000_000))
    print("break-even revenue at 60% margin", break_even_revenue(fixed, 0.60, 0.04))
