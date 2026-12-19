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
    "compensation_soum_threshold_pp": {"value": 0.04, "unit": "pp above base rate where compensation starts", "status": "confirmed",
                                       "source": "PQ-322 clause 2(b), Appendix 1 (lex.uz/en/docs/-7807664)"},
    "compensation_soum_max_pp": {"value": 0.10, "unit": "max pp compensated", "status": "confirmed",
                                 "source": "PQ-322 clause 2(b), Appendix 1"},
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

# Average wage, all activities, Tashkent city (SIAT 522, 2026-Q3 YTD, soum/month).
# Same SIAT caveat: excludes small and agricultural entities.
TASHKENT_AVG_WAGE = {"value": 12_300_801.3, "source": "SIAT 522, 2026-Q3 (YTD), Tashkent city; matches Statistics Committee release"}

# Advertised salaries on hh.uz (job offers, not wages paid), soum/month. Reference only.
JOB_OFFER_SALARY = {
    "seller_consultant_cashier": {"value": 6_600_000, "source": "hh.uz Jan 2026 via Kursiv.media 16 Mar 2026 (reported)"},
    "sales_manager": {"value": 10_500_000, "source": "hh.uz Jan 2026 via Kursiv.media 16 Mar 2026 (reported)"},
    "call_centre_operator": {"value": 7_000_000, "source": "hh.uz Jan 2026 via Kursiv.media 16 Mar 2026 (reported)"},
    "hospitality_catering_all_roles": {"value": 2_650_000, "source": "hh.uz Jul-Sep 2025 via Spot.uz, national (reported, weak)"},
}

# Working-time norm used to turn opening hours into staff numbers.
WORK_HOURS_PER_WEEK = {"value": 40, "status": "reported",
                       "source": "Labour Code (lex.uz/docs/-6257288): normal working time 40 h/week, per buxgalter.uz/oz/question/12015"}

# Minimum annual paid leave: 21 calendar days (Labour Code 2022), reported.
LEAVE_DAYS_MIN = {"value": 21, "unit": "calendar days/year", "status": "reported",
                  "source": "Labour Code (lex.uz/docs/-6257288), minimum 21 calendar days, per kun.uz 3 Aug 2023"}

# Editable defaults with NO source. Shown to the user as ASSUMPTION and meant
# to be changed. Never present these as data.
ASSUMPTIONS: Dict[str, dict] = {
    "other_absence_share": {"value": 0.0, "note": "sick days and other absence on top of minimum leave; no source, set from your own plan"},
    "weeks_per_month": {"value": 4.33, "note": "52 weeks / 12 months (arithmetic, not a source)"},
    "load_factor": {"value": 0.6, "note": "average share of rated power actually drawn; check the equipment data sheet"},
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


def _load_min_rent() -> Dict[tuple, int]:
    import csv
    import os
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "rent_minimum_tashkent_2026.csv")
    with open(path, newline="", encoding="utf-8") as f:
        return {(int(r["zone"]), r["use"]): int(r["min_rent_soum_per_m2_month"]) for r in csv.DictReader(f)}


def min_rent_floor(area_m2: float, zone: int, use: str) -> dict:
    """State minimum rent for the premises (Tashkent City Council, 2026), soum per month.

    A floor, not a market rent. The zone is the land-tax zone of the address;
    no source maps districts to zones, so the user picks the zone (unknown otherwise).
    """
    per_m2 = _load_min_rent()[(zone, use)]
    return {"label": "derived", "per_m2": per_m2, "month": round(per_m2 * area_m2),
            "source": "rent_minimum_tashkent_2026.csv (reported)"}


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


def salary_benchmarks(sector: str) -> dict:
    """Reference wages to show beside each role. None of them is a wage for a
    specific job: they are averages for large and medium firms (SIAT)."""
    return {"label": "reference (sourced averages, not a job wage)",
            "minimum_wage": {"value": rate("minimum_wage"), "source": RATES["minimum_wage"]["source"]},
            "sector_average_national": SECTOR_AVG_WAGE[sector],
            "all_activities_tashkent": TASHKENT_AVG_WAGE,
            "job_offers_hh_uz": JOB_OFFER_SALARY}


@dataclass
class Post:
    """A post that must be covered whenever the business is open."""
    title: str
    people_at_once: int          # user input: how many at the same time
    gross_wage: Optional[float] = None


def headcount(posts: List[Post], open_hours_per_day: float, open_days_per_week: float,
              other_absence_share: Optional[float] = None) -> dict:
    """Staff needed = people_at_once x weekly open hours / (40 h x (1 - absence)), rounded up.

    absence = minimum leave share (21 / 365, derived from the Labour Code)
    + other absence (ASSUMPTION, default 0, user sets). 40 h/week is reported.
    """
    import math
    leave = LEAVE_DAYS_MIN["value"] / 365
    other = ASSUMPTIONS["other_absence_share"]["value"] if other_absence_share is None else other_absence_share
    a = leave + other
    weekly_open = open_hours_per_day * open_days_per_week
    per_person = WORK_HOURS_PER_WEEK["value"] * (1 - a)
    lines = []
    for p in posts:
        need = p.people_at_once * weekly_open / per_person
        lines.append({"post": p.title, "people_at_once": p.people_at_once,
                      "fte_exact": round(need, 2), "staff": math.ceil(need - 1e-9)})
    return {"label": "derived", "lines": lines, "total_staff": sum(l["staff"] for l in lines),
            "inputs": {"weekly_open_hours": weekly_open, "work_hours_per_week": WORK_HOURS_PER_WEEK,
                       "leave_share": {"value": round(leave, 4), "basis": "derived: " + LEAVE_DAYS_MIN["source"]},
                       "other_absence_share": {"value": other, "basis": "user" if other_absence_share is not None else "ASSUMPTION"}},
            "formula": "ceil(people_at_once x open_hours_per_week / (40 x (1 - 21/365 - other_absence)))"}


def max_affordable_staff(monthly_payroll_budget: float, gross_wage: float) -> dict:
    """How many people a payroll budget can hold = budget / (wage x (1 + social tax))."""
    import math
    cost_each = gross_wage * (1 + rate("social_tax"))
    return {"label": "derived", "cost_per_person": round(cost_each),
            "staff": math.floor(monthly_payroll_budget / cost_each)}


@dataclass
class Appliance:
    name: str
    count: int
    kw: float = 0.0              # rated electric power, kW (data sheet)
    gas_m3_per_hour: float = 0.0  # rated gas use (data sheet)
    hours_per_day: float = 0.0
    load_factor: Optional[float] = None


def utility_usage(appliances: List[Appliance], days_per_month: float,
                  water_m3_per_day: float = 0.0, waste_m3_per_month: float = 0.0) -> dict:
    """Monthly usage from an equipment list.

    kWh = sum(count x kW x hours x days x load factor); gas m3 likewise.
    Rated power comes from the user's equipment data sheets; the load factor
    is an ASSUMPTION unless set. Water and waste are user inputs (no source
    gives typical use by business type). Feed the result into utilities().
    """
    lines, kwh, gas = [], 0.0, 0.0
    for ap in appliances:
        lf = ASSUMPTIONS["load_factor"]["value"] if ap.load_factor is None else ap.load_factor
        e = ap.count * ap.kw * ap.hours_per_day * days_per_month * lf
        g = ap.count * ap.gas_m3_per_hour * ap.hours_per_day * days_per_month * lf
        kwh += e; gas += g
        lines.append({"item": ap.name, "kwh": round(e, 1), "gas_m3": round(g, 1),
                      "load_factor": lf, "load_basis": "user" if ap.load_factor is not None else "ASSUMPTION"})
    return {"label": "derived", "lines": lines, "kwh": round(kwh, 1), "gas_m3": round(gas, 1),
            "water_m3": round(water_m3_per_day * days_per_month, 1), "waste_m3": waste_m3_per_month}


# Activities removed from the self-employed list from 1 Jan 2026 (PF-50,
# via buxgalter.uz 28 Mar 2025; that list says "and others", so it may be incomplete).
NOT_SELF_EMPLOYED_2026 = {
    "retail trade", "hairdressing", "cosmetology", "photo and video", "confectionery",
    "salads and pickles", "drink preparation", "guide services", "real estate agent",
    "auto repair", "wood carving", "costume jewellery", "home tutoring", "clubs",
    "translation", "editing",
}


def legal_form_options(activity: str, annual_revenue: float) -> dict:
    """Which legal forms fit: self-employed (if the activity is still listed),
    sole proprietor (1% turnover tax up to 1 bn soum) or LLC."""
    flags, forms = [], ["sole_proprietor", "llc"]
    a = activity.strip().lower()
    if a in NOT_SELF_EMPLOYED_2026:
        flags.append(f"'{activity}' was removed from the self-employed list from 2026 (PF-50).")
    else:
        forms.insert(0, "self_employed (check the 72-item list)")
    if annual_revenue > 1e9:
        flags.append("Above 1 bn soum a year the 1% sole-proprietor rate no longer applies (PQ-247 clause 5).")
    return {"label": "derived", "forms": forms, "flags": flags}


def interest_compensation(principal: float, annual_rate: float, years: float = 1.0,
                          project_loan: bool = True, revenue_growth: float = 0.0) -> dict:
    """Interest compensation under PQ-322 (soum loans), per year.

    Compensated pp = min(max(rate - (base + 4 pp), 0), 10 pp), on up to 5 bn soum
    (project loan) or 3 bn (working capital). First 2 years always; years 3-5
    only if annual sales grow 15% or more (revenue_growth, user input).
    Applies to loans issued 10 Dec 2025 to 31 Dec 2030. Whether a given bank
    loan qualifies is for the bank and the Business Development Company to decide.
    """
    base = rate("central_bank_rate")
    pp = min(max(annual_rate - (base + rate("compensation_soum_threshold_pp")), 0), rate("compensation_soum_max_pp"))
    cap = 5e9 if project_loan else 3e9
    covered = min(principal, cap)
    per_year = covered * pp
    paid_years = min(years, 2) + (min(max(years - 2, 0), 3) if revenue_growth >= 0.15 else 0)
    flags = []
    if principal > cap:
        flags.append(f"Only the first {cap:,.0f} soum of the loan is covered.")
    if years > 2 and revenue_growth < 0.15:
        flags.append("Years 3-5 are compensated only if annual sales grow by 15% or more.")
    return {"label": "derived", "compensated_pp": round(pp, 4), "per_year": round(per_year),
            "paid_years": paid_years, "total": round(per_year * paid_years), "flags": flags}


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
    hc = headcount([Post("cook", 1), Post("waiter", 2), Post("cashier", 1)], 12, 7)
    use = utility_usage([Appliance("fridge", 2, kw=0.4, hours_per_day=24),
                         Appliance("oven", 1, kw=6, hours_per_day=8),
                         Appliance("stove", 1, gas_m3_per_hour=1.2, hours_per_day=8)], 30,
                        water_m3_per_day=2, waste_m3_per_month=4)
    print("headcount", hc["total_staff"], [(l["post"], l["staff"]) for l in hc["lines"]])
    print("usage", {k: use[k] for k in ("kwh", "gas_m3", "water_m3", "waste_m3")})
    print("utilities from usage", utilities(use["kwh"], use["gas_m3"], use["water_m3"], use["waste_m3"])["total"])
    print("affordable staff on 30m soum payroll at 4m wage", max_affordable_staff(30_000_000, 4_000_000))
    print("salary benchmarks", salary_benchmarks("accommodation_food"))
    print("interest compensation on 100m at 24% for 4 years, no growth", interest_compensation(100_000_000, 0.24, 4))
    print("minimum rent floor, trade zone 1, 80 m2", min_rent_floor(80, 1, "trade"))
    print("legal form", legal_form_options("hairdressing", 300_000_000))
    print("payroll", staff["employer_cost"], staff["flags"])
    print("rent", r)
    print("utilities", u)
    print("monthly fixed", fixed)
    print("startup budget", b["total"], b["parts"])
    print("tax", t)
    print("youth microloan 100m at base+4pp", loan)
    print("runway with 400m soum and 20m margin", runway_months(400_000_000, fixed, 20_000_000))
    print("break-even revenue at 60% margin", break_even_revenue(fixed, 0.60, 0.04))
