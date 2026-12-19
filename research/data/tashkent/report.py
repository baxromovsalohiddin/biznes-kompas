"""Example business-idea report for Tashkent (standard library only).

Takes a spec (user inputs), runs the formulas in formulas.py and lists the
government measures that fit. Every number is labelled: [user] typed by the
user, [cited] a rate with a source, [derived] computed from those, [ASSUMPTION]
an editable default with no source, [unknown] not found.

Run: python research/data/tashkent/report.py
The spec below is an EXAMPLE of user input, not data about any real business.
"""
import csv
import os

import formulas as F

HERE = os.path.dirname(os.path.abspath(__file__))

def load_measures():
    with open(os.path.join(HERE, "government_measures.csv"), newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def relevant_measures(types):
    """Measures for the business types in the spec, split by fit with Tashkent.

    business_types and tashkent_fit are columns in government_measures.csv.
    Rows with tashkent_fit 'no' (rural, remote, or excluded in Tashkent) are
    dropped; 'unclear' rows are returned separately and flagged.
    """
    fits, unclear = [], []
    for m in load_measures():
        kinds = set(m["business_types"].split(";"))
        if not (kinds & (set(types) | {"all"})):
            continue
        if m["tashkent_fit"] == "yes":
            fits.append(m)
        elif m["tashkent_fit"] == "unclear":
            unclear.append(m)
    return fits, unclear


def tag(m):
    return "DRAFT, not in force" if m["in_force"] == "draft" else m["status"]


def money(x):
    return f"{x:,.0f} soum"


def build(spec):
    L = []
    add = L.append
    sector = spec["sector"]
    add(f"# Report for: {spec['idea']} (Tashkent, {spec['district']})")
    add("Every figure is labelled. Nothing here is a forecast.\n")

    hc = F.headcount([F.Post(p["title"], p["at_once"], p.get("wage")) for p in spec["posts"]],
                     spec["open_hours_per_day"], spec["open_days_per_week"])
    add("## Staff")
    for l in hc["lines"]:
        add(f"- {l['post']}: {l['staff']} people [derived: {l['people_at_once']} at once, "
            f"{spec['open_hours_per_day']} h x {spec['open_days_per_week']} days, 40 h week, 21 days leave]")
    add(f"- Total staff: {hc['total_staff']} [derived]")

    roles = []
    for p, l in zip(spec["posts"], hc["lines"]):
        roles.append(F.Role(p["title"], l["staff"], p.get("wage")))
    pay = F.payroll(roles, sector)
    add("\n## Payroll per month")
    for l in pay["lines"]:
        add(f"- {l['role']} x{l['count']}: gross {money(l['gross_wage'])} each [{l['wage_basis']}]")
    add(f"- Employer cost incl. 12% social tax: {money(pay['employer_cost'])} [derived]")
    for fl in pay["flags"]:
        add(f"- WARNING: {fl}")
    ref = F.salary_benchmarks(sector)
    add(f"- Reference only: minimum wage {money(ref['minimum_wage']['value'])} [cited]; "
        f"Tashkent average {money(ref['all_activities_tashkent']['value'])} [cited, SIAT 522, excludes small firms]")

    r = F.rent(spec["area_m2"], spec["rent_usd_m2"], spec["usd_to_soum"])
    add("\n## Rent per month")
    add(f"- {r['formula']} = {money(r['soum'])} [derived]; rate from [{spec['rent_basis']}], exchange rate [user]")

    if spec.get("rent_zone"):
        fl = F.min_rent_floor(spec["area_m2"], spec["rent_zone"], spec["rent_use"])
        note = "below" if r["soum"] < fl["month"] else "above"
        add(f"- State minimum rent for this premises (zone {spec['rent_zone']}, {spec['rent_use']}): {money(fl['month'])} [derived from reported table]; "
            f"your rent is {note} it. Zone of the address is [user]: no source maps districts to zones.")

    use = F.utility_usage([F.Appliance(**a) for a in spec["appliances"]], spec["days_per_month"],
                          spec["water_m3_per_day"], spec["waste_m3_per_month"])
    u = F.utilities(use["kwh"], use["gas_m3"], use["water_m3"], use["waste_m3"])
    add("\n## Utilities per month")
    add(f"- Usage: {use['kwh']} kWh, {use['gas_m3']} m3 gas, {use['water_m3']} m3 water [derived from user's equipment list; load factor 0.6 ASSUMPTION]")
    add(f"- Cost at business tariffs: {money(u['total'])} [derived; tariffs cited]")

    fixed = pay["employer_cost"] + r["soum"] + u["total"]
    add(f"\n## Monthly fixed costs: {money(fixed)} [derived]")

    reg_rate = "registration_fee_llc_bhm" if spec["legal_form"] == "llc" else "registration_fee_sole_proprietor_bhm"
    reg = F.rate(reg_rate) * F.rate("bhm")
    b = F.startup_budget(reg, r["soum"], spec["deposit_months"], spec["fit_out"], spec["equipment"],
                         spec["initial_stock"], fixed, spec["reserve_months"])
    if spec["activity"] == "catering":
        add("\n## Cafe rules that cost money (reported): grease trap mandatory from 1 Jul 2026, fume capture for open-flame cooking; "
            "no source gives their cost, so include them in your fit-out and equipment inputs.")
    add("\n## Startup budget")
    for k, v in b["parts"].items():
        src = {"registration": "cited, 1 x BHM", "rent_deposit": "user months x rent",
               "cash_reserve": "user months x fixed costs"}.get(k, "user")
        add(f"- {k}: {money(v)} [{src}]")
    add(f"- Total: {money(b['total'])} [derived]")

    t = F.monthly_tax(spec["monthly_revenue"], "sole_proprietor" if spec["legal_form"] == "sole_proprietor" else "legal_entity")
    add(f"\n## Tax on sales: {money(t['tax'])} a month ({t['basis']}) [derived]")
    for fl in t["flags"]:
        add(f"- NOTE: {fl}")
    margin = spec["monthly_revenue"] * spec["gross_margin"]
    add(f"- Runway: {F.runway_months(spec['cash'], fixed + t['tax'], margin)} months [derived from user cash {money(spec['cash'])} and margin {spec['gross_margin']:.0%} (user)]")
    add(f"- Break-even revenue: {money(F.break_even_revenue(fixed, spec['gross_margin'], t['tax'] / spec['monthly_revenue']) or 0)} a month [derived]")

    lf = F.legal_form_options(spec["activity"], spec["monthly_revenue"] * 12)
    add(f"\n## Legal form: {', '.join(lf['forms'])} [derived]")
    for fl in lf["flags"]:
        add(f"- NOTE: {fl}")

    fits, unclear = relevant_measures(spec["types"])
    add(f"\n## Government measures that fit ({len(fits)}; rural and remote-district rows left out)")
    for m in fits:
        add(f"- [{tag(m)}] {m['document']}: {m['measure']}. {m['figures']} ({m['source_url']})")
    add(f"\n## May not apply to Tashkent, check first ({len(unclear)})")
    for m in unclear:
        add(f"- [{tag(m)}] {m['document']}: {m['measure']} ({m['source_url']})")
    return "\n".join(L)


EXAMPLE = {
    "idea": "small cafe", "activity": "catering", "sector": "accommodation_food", "district": "Yakkasaray",
    "legal_form": "sole_proprietor",
    "posts": [{"title": "cook", "at_once": 1}, {"title": "waiter", "at_once": 2, "wage": 3_000_000},
              {"title": "cashier", "at_once": 1}],
    "open_hours_per_day": 12, "open_days_per_week": 7,
    "area_m2": 80, "rent_usd_m2": F.RENT_MEDIAN_USD_M2["Yakkasaray"],
    "rent_basis": "HATA sample median, observed, 19 Dec 2026", "usd_to_soum": 12_100,
    "appliances": [dict(name="fridge", count=2, kw=0.4, hours_per_day=24),
                   dict(name="oven", count=1, kw=6, hours_per_day=8),
                   dict(name="stove", count=1, gas_m3_per_hour=1.2, hours_per_day=8)],
    "rent_zone": 2, "rent_use": "catering",
    "days_per_month": 30, "water_m3_per_day": 2, "waste_m3_per_month": 4,
    "deposit_months": 2, "fit_out": 150_000_000, "equipment": 120_000_000, "initial_stock": 30_000_000,
    "reserve_months": 3, "monthly_revenue": 90_000_000, "gross_margin": 0.6, "cash": 500_000_000,
    "types": ["catering"],
}

if __name__ == "__main__":
    print(build(EXAMPLE))
