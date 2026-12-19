"""Idea-to-report: type a business idea, get a sourced report for Tashkent.

Every value in the report carries a tag:
  cited       a number taken from a named source (SIAT series, law, report)
  derived     computed only from cited numbers and the user's inputs
  assumption  an editable default with no source; the page must say so
  user        typed by the user
  unknown     not found in any source we have; never filled with a guess

Data comes from research/data/tashkent/ (SIAT CSVs, manual_facts.csv,
government_measures.csv, HATA rent sample) and data/siat/districts_annual.csv.
Formulas come from research/data/tashkent/formulas.py so there is one copy.
Standard library only.
"""
from __future__ import annotations

import csv
import importlib.util
import math
import os
import re
import sys
from functools import lru_cache
from pathlib import Path

from django.conf import settings

TASHKENT_DIR = Path(os.environ.get(
    "BIZNES_KOMPAS_TASHKENT_DIR", Path(settings.REPO_ROOT) / "research" / "data" / "tashkent"))
CITY_CODE = "1726"
TAGS = ("cited", "derived", "assumption", "user", "unknown")
SIAT = "https://siat.stat.uz/data/{}/?lang=en"

# CBU official rate, 18 Dec 2026, as recorded in backend/api/planner.py. The user can change it.
USD_TO_SOUM = {"value": 12168.34, "source": "Central Bank of Uzbekistan official rate, 18 Dec 2026 (as used in planner.py); change it to the rate on your day",
               "status": "reported"}


# ---------------------------------------------------------------------------
# Loading
# ---------------------------------------------------------------------------
def _load_formulas():
    spec = importlib.util.spec_from_file_location("tashkent_formulas", TASHKENT_DIR / "formulas.py")
    mod = importlib.util.module_from_spec(spec)
    sys.modules["tashkent_formulas"] = mod
    spec.loader.exec_module(mod)
    return mod


F = _load_formulas()


def _rows(name: str) -> list[dict]:
    with open(TASHKENT_DIR / name, newline="", encoding="utf-8") as fh:
        return list(csv.DictReader(fh))


def _num(raw):
    if raw is None or str(raw).strip() == "":
        return None
    return float(raw)


@lru_cache(maxsize=1)
def data() -> dict:
    def by_code(name):
        return {r["code"]: r for r in _rows(name)}

    districts = {}
    with open(Path(settings.DATA_DIR) / "siat" / "districts_annual.csv", newline="", encoding="utf-8") as fh:
        for r in csv.DictReader(fh):
            if r["region_code"] != CITY_CODE:
                continue
            districts.setdefault(r["soato"], {}).setdefault(r["series"], {})[int(r["year"])] = int(r["value"])
    return {
        "pop_annual": by_code("population_districts_annual.csv"),
        "pop_quarterly": by_code("population_districts_quarterly.csv"),
        "wage_districts": by_code("wages_districts_quarterly.csv"),
        "rental_volume": by_code("rental_services_volume_districts_annual.csv"),
        "wage_activity": by_code("wages_by_activity_national_quarterly.csv"),
        "employment": by_code("employment_by_activity_tashkent_annual.csv"),
        "operating": by_code("enterprises_operating_by_activity_national_annual.csv"),
        "inactive": by_code("enterprises_inactive_by_activity_national_annual.csv"),
        "liquidated": by_code("enterprises_liquidated_by_activity_national_annual.csv"),
        "new_sme": _rows("new_small_medium_businesses_tashkent_monthly.csv")[0],
        "hata": {r["district"]: r for r in _rows("rent_listings_hata_summary_2026-12-19.csv")},
        "facts": _rows("manual_facts.csv"),
        "measures": _rows("government_measures.csv"),
        "tariffs": _rows("utility_tariffs_tashkent_business.csv"),
        "min_rent": _rows("rent_minimum_tashkent_2026.csv"),
        "districts": districts,
    }


# ---------------------------------------------------------------------------
# Catalogues
# ---------------------------------------------------------------------------
DISTRICTS = {
    "1726262": {"en": "Uchtepa", "uz": "Uchtepa", "ru": "Учтепинский район", "keys": ["uchtepa", "учтеп"]},
    "1726264": {"en": "Bektemir", "uz": "Bektemir", "ru": "Бектемирский район", "keys": ["bektemir", "бектемир"]},
    "1726266": {"en": "Yunusabad", "uz": "Yunusobod", "ru": "Юнусабадский район", "keys": ["yunusobod", "yunusabad", "юнусабад"]},
    "1726269": {"en": "Mirzo Ulugbek", "uz": "Mirzo Ulug'bek", "ru": "Мирзо-Улугбекский район", "keys": ["mirzo ulug", "mirzoulug", "ulugbek", "ulugbek", "улугбек"]},
    "1726273": {"en": "Mirabad", "uz": "Mirobod", "ru": "Мирабадский район", "keys": ["mirobod", "mirabad", "мирабад"]},
    "1726277": {"en": "Shaykhantakhur", "uz": "Shayxontohur", "ru": "Шайхантахурский район", "keys": ["shayxontoxur", "shayxontohur", "shaykhantakhur", "shayhontohur", "шайхантахур"]},
    "1726280": {"en": "Almazar", "uz": "Olmazor", "ru": "Алмазарский район", "keys": ["olmazor", "almazar", "алмазар"]},
    "1726283": {"en": "Sergeli", "uz": "Sergeli", "ru": "Сергелийский район", "keys": ["sergeli", "sirgali", "сергел"]},
    "1726287": {"en": "Yakkasaray", "uz": "Yakkasaroy", "ru": "Яккасарайский район", "keys": ["yakkasaroy", "yakkasaray", "яккасара"]},
    "1726290": {"en": "Yashnabad", "uz": "Yashnobod", "ru": "Яшнабадский район", "keys": ["yashnobod", "yashnabad", "яшнабад"]},
    "1726292": {"en": "Yangikhayot", "uz": "Yangihayot", "ru": "Янгихаётский район", "keys": ["yangihayot", "yangikhayot", "янгихаёт", "янгихает"]},
    "1726294": {"en": "Chilanzar", "uz": "Chilonzor", "ru": "Чиланзарский район", "keys": ["chilonzor", "chilanzar", "чиланзар"]},
}

# Each type: defaults marked ASSUMPTION (area, posts, hours) are only starting
# points for the user to change. NACE section picks the SIAT activity rows.
# pf50: activity removed from the self-employed list from 2026 (PF-50).
TYPES = {
    "cafe": {
        "ru": "Кафе или кофейня", "en": "Cafe or coffee shop", "uz": "Kafe yoki qahvaxona", "nace": "I", "measures": ["catering"],
        "keys": ["cafe", "kafe", "кафе", "coffee", "кофе", "kofe", "qahva", "кофейн", "choyxona", "чайхан", "teahouse",
                 "fast food", "fastfood", "фастфуд", "lavash", "лаваш", "burger", "бургер", "pizza", "пицц", "shawarma", "шаурм", "donar"],
        "area": 50, "posts": [("Barista / cook", 1), ("Cashier / server", 1)], "hours": 12, "days": 7,
        "rent_use": "catering", "fact_layers": ["sector_catering"], "licence_items": ["Catering (cafe)", "Retail sale of alcohol"],
        "pf50": True, "jobs": ["hospitality_catering_all_roles", "seller_consultant_cashier"],
    },
    "restaurant": {
        "ru": "Ресторан или столовая", "en": "Restaurant or canteen", "uz": "Restoran yoki oshxona", "nace": "I", "measures": ["catering"],
        "keys": ["restaurant", "restoran", "ресторан", "oshxona", "столов", "canteen", "plov", "палов", "milliy taom", "dining"],
        "area": 150, "posts": [("Cook", 2), ("Waiter", 2), ("Cashier", 1), ("Dishwasher", 1)], "hours": 12, "days": 7,
        "rent_use": "catering", "fact_layers": ["sector_catering"], "licence_items": ["Catering (cafe)", "Retail sale of alcohol"],
        "pf50": True, "jobs": ["hospitality_catering_all_roles"],
    },
    "bakery": {
        "ru": "Пекарня или кондитерская", "en": "Bakery or confectionery", "uz": "Novvoyxona yoki qandolatchilik", "nace": "C", "measures": ["manufacturing", "retail"],
        "keys": ["bakery", "novvoy", "non ", "пекарн", "хлеб", "tandir", "тандыр", "confection", "кондитер", "qandolat", "tort", "торт", "cake", "shirinlik"],
        "area": 60, "posts": [("Baker", 1), ("Seller", 1)], "hours": 12, "days": 7,
        "rent_use": "production", "fact_layers": ["sector_grocery"], "licence_items": [],
        "pf50": True, "jobs": ["seller_consultant_cashier"],
    },
    "grocery": {
        "ru": "Продуктовый магазин", "en": "Grocery or mini-market", "uz": "Oziq-ovqat do'koni", "nace": "G", "measures": ["retail"],
        "keys": ["grocery", "oziq", "продукт", "minimarket", "mini market", "мини маркет", "минимаркет", "supermarket", "супермаркет", "magazin", "магазин", "dokon", "do'kon", "shop", "store"],
        "area": 40, "posts": [("Seller / cashier", 1)], "hours": 14, "days": 7,
        "rent_use": "trade", "fact_layers": ["sector_grocery", "sector_retail"], "licence_items": ["general retail", "Retail sale of alcohol"],
        "pf50": True, "jobs": ["seller_consultant_cashier"],
    },
    "retail": {
        "ru": "Магазин одежды, телефонов и др. непродовольственных товаров", "en": "Clothing, phone or other non-food shop", "uz": "Kiyim, telefon yoki boshqa nooziq-ovqat do'koni", "nace": "G", "measures": ["retail"],
        "keys": ["clothes", "clothing", "kiyim", "одежд", "shoes", "poyabzal", "обув", "phone", "telefon", "телефон", "electronics", "элетрон", "электрон",
                 "gift", "sovg", "подар", "flower", "florist", "gul", "цвет", "cosmetics shop", "kosmetika", "косметик", "boutique", "бутик", "books", "kitob"],
        "area": 40, "posts": [("Seller / cashier", 1)], "hours": 11, "days": 7,
        "rent_use": "trade", "fact_layers": [], "licence_items": ["general retail"],
        "pf50": True, "jobs": ["seller_consultant_cashier", "sales_manager"],
    },
    "pharmacy": {
        "ru": "Аптека", "en": "Pharmacy", "uz": "Dorixona", "nace": "G", "measures": ["retail"],
        "keys": ["pharmacy", "dorixona", "аптек", "apteka", "drugstore"],
        "area": 40, "posts": [("Pharmacist", 1)], "hours": 12, "days": 7,
        "rent_use": "trade", "fact_layers": ["sector_pharmacy"], "licence_items": ["Pharmaceutical", "retail sale of medicines"],
        "pf50": False, "jobs": ["seller_consultant_cashier"],
    },
    "beauty": {
        "ru": "Парикмахерская или салон красоты", "en": "Barbershop or beauty salon", "uz": "Sartaroshxona yoki go'zallik saloni", "nace": "S", "measures": ["services"],
        "keys": ["barber", "sartarosh", "парикмах", "барбер", "salon", "салон", "gozallik", "go'zallik", "красот", "beauty", "nail", "manikyur", "маникюр", "cosmetolog", "косметолог", "hair"],
        "area": 40, "posts": [("Hairdresser / master", 2)], "hours": 10, "days": 7,
        "rent_use": "services", "fact_layers": ["sector_beauty"], "licence_items": ["hairdressing"],
        "pf50": True, "jobs": [],
    },
    "it": {
        "ru": "IT-компания", "en": "IT or software company", "uz": "IT yoki dasturiy ta'minot kompaniyasi", "nace": "J", "measures": ["it", "startup"],
        "keys": ["it company", "it kompaniya", "software", "dastur", "программ", "web studio", "veb", "app", "ilova", "приложен", "saas", "outsourc", "аутсорс", "it ", "айти", "digital agency", "startup"],
        "area": 40, "posts": [("Developer", 3)], "hours": 8, "days": 5,
        "rent_use": "office", "fact_layers": [], "licence_items": ["IT services"],
        "pf50": False, "jobs": [],
    },
    "education": {
        "ru": "Учебный центр", "en": "Training or tutoring centre", "uz": "O'quv markazi", "nace": "P", "measures": ["education"],
        "keys": ["oquv", "o'quv", "учебн", "tutor", "repetitor", "репетитор", "курс", "course", "language school", "til markaz", "english", "ingliz", "school", "maktab", "школ", "kids club", "academy", "akademiya"],
        "area": 80, "posts": [("Teacher", 2), ("Administrator", 1)], "hours": 10, "days": 6,
        "rent_use": "services", "fact_layers": ["sector_education"], "licence_items": ["educational"],
        "pf50": True, "jobs": [],
    },
    "clinic": {
        "ru": "Частная клиника или стоматология", "en": "Private clinic or dental office", "uz": "Xususiy klinika yoki stomatologiya", "nace": "Q", "measures": [],
        "keys": ["clinic", "klinika", "клиник", "dental", "stomatolog", "стоматолог", "медицин", "doctor", "shifokor", "врач", "laborator", "лаборатор"],
        "area": 100, "posts": [("Doctor", 2), ("Nurse", 1), ("Administrator", 1)], "hours": 10, "days": 6,
        "rent_use": "services", "fact_layers": ["sector_clinic"], "licence_items": ["Medical activities"],
        "pf50": False, "jobs": [],
    },
    "hotel": {
        "ru": "Гостиница, хостел или гостевой дом", "en": "Hotel, hostel or guesthouse", "uz": "Mehmonxona yoki hostel", "nace": "I", "measures": ["tourism"],
        "keys": ["hotel", "mehmonxona", "гостиниц", "отель", "hostel", "хостел", "guest house", "guesthouse", "mini hotel"],
        "area": 200, "posts": [("Receptionist", 1)], "hours": 24, "days": 7,
        "rent_use": "other", "fact_layers": [], "licence_items": [],
        "pf50": False, "jobs": ["hospitality_catering_all_roles"],
    },
    "auto": {
        "ru": "Автосервис или автомойка", "en": "Car repair or car wash", "uz": "Avtoservis yoki avtomoyka", "nace": "G", "measures": ["services"],
        "keys": ["car repair", "avtoservis", "автосервис", "сто", "avto ustaxona", "shinomontaj", "шиномонтаж", "car wash", "moyka", "мойк", "автомойк", "garage"],
        "area": 100, "posts": [("Mechanic / washer", 2)], "hours": 10, "days": 7,
        "rent_use": "services", "fact_layers": [], "licence_items": [],
        "pf50": True, "jobs": [],
    },
    "workshop": {
        "ru": "Швейный, мебельный или другой небольшой цех", "en": "Sewing, furniture or other small workshop", "uz": "Tikuv, mebel yoki boshqa kichik ustaxona", "nace": "C", "measures": ["manufacturing"],
        "keys": ["sewing", "tikuv", "швейн", "textile", "tekstil", "текстил", "furniture", "mebel", "мебел", "workshop", "ustaxona", "цех", "ishlab chiqarish", "производ", "factory"],
        "area": 150, "posts": [("Machine operator", 4)], "hours": 8, "days": 6,
        "rent_use": "production", "fact_layers": [], "licence_items": [],
        "pf50": False, "jobs": [],
    },
}

NACE_NAMES = {
    "C": "Manufacturing", "G": "Wholesale and retail trade; repair of motor vehicles", "I": "Accommodation and food services",
    "J": "Information and communication", "P": "Education", "Q": "Health and social services", "S": "Other services",
}
# SIAT 2143 (monthly, with farms) groups some sections.
MONTHLY_GROUP = {"C": "B, C, D, E", "G": "G", "I": "I", "J": "J", "Q": "Q"}


def _norm(text: str) -> str:
    t = text.lower()
    for mark in ("\u2018", "\u2019", "\u02bb", "\u02bc", "'", "`", "\u00b4"):
        t = t.replace(mark, "")
    t = re.sub(r"[^\w]+", " ", t, flags=re.UNICODE)
    return " " + " ".join(t.split()) + " "


def _hit(q: str, key: str) -> bool:
    k = _norm(key).strip()
    if len(k) <= 3:
        return f" {k} " in q
    return f" {k}" in q  # word start


def parse_idea(query: str) -> dict:
    q = _norm(query)
    district = None
    for code, d in DISTRICTS.items():
        if any(_hit(q, k) for k in d["keys"]):
            district = code
            break
    best, best_score, matched = None, 0, []
    for key, t in TYPES.items():
        hits = [k for k in t["keys"] if _hit(q, k)]
        score = sum(len(k) for k in hits)
        if score > best_score:
            best, best_score, matched = key, score, hits
    return {"type": best, "district": district, "matched_terms": matched}


# ---------------------------------------------------------------------------
# Item helpers
# ---------------------------------------------------------------------------
def item(label, value, tag, unit=None, source=None, status=None, note=None, url=None, average=False):
    out = {"label": label, "value": value, "tag": tag}
    if average:
        out["average"] = True
    for k, v in (("unit", unit), ("source", source), ("status", status), ("note", note), ("url", url)):
        if v is not None:
            out[k] = v
    return out


def unknown(label, note, unit=None):
    return item(label, None, "unknown", unit=unit, note=note)


def _latest(row: dict, prefix: str | None = None):
    cols = [c for c in row if re.match(r"^\d{4}(-[QM]\d+)?$", c) and row[c] not in ("", None)]
    if prefix:
        cols = [c for c in cols if c.startswith(prefix)]
    col = sorted(cols)[-1]
    return col, float(row[col])


def _fact(item_contains: str) -> dict | None:
    for r in data()["facts"]:
        if item_contains.lower() in r["item"].lower():
            return r
    return None


def _round(x, nd=0):
    return None if x is None else round(x, nd) if nd else round(x)


# ---------------------------------------------------------------------------
# Inputs
# ---------------------------------------------------------------------------
NUM_INPUTS = {
    # name: (min, max)
    "area_m2": (1, 100000), "open_hours": (1, 24), "open_days": (1, 7), "monthly_revenue": (0, 1e13),
    "gross_margin": (0, 1), "fit_out": (0, 1e13), "equipment": (0, 1e13), "initial_stock": (0, 1e13),
    "deposit_months": (0, 24), "reserve_months": (0, 36), "cash": (0, 1e14), "kwh": (0, 1e8), "gas_m3": (0, 1e8),
    "water_m3": (0, 1e8), "waste_m3": (0, 1e6), "usd_to_soum": (1000, 100000), "rent_usd_m2": (0.1, 1000), "rent_month": (1, 1e12),
    "rent_zone": (1, 5),
}


def clean_inputs(raw: dict) -> dict:
    out = {}
    for k, (lo, hi) in NUM_INPUTS.items():
        v = raw.get(k)
        if v is None or v == "":
            continue
        try:
            v = float(v)
        except (TypeError, ValueError):
            raise ValueError(f"invalid_{k}")
        if not math.isfinite(v) or v < lo or v > hi:
            raise ValueError(f"invalid_{k}")
        out[k] = v
    if "rent_zone" in out:
        out["rent_zone"] = int(out["rent_zone"])
    lf = raw.get("legal_form")
    if lf in ("sole_proprietor", "llc"):
        out["legal_form"] = lf
    posts = raw.get("posts")
    if isinstance(posts, list) and posts:
        clean = []
        for p in posts[:12]:
            if not isinstance(p, dict):
                raise ValueError("invalid_posts")
            title = str(p.get("title") or "Staff")[:60]
            try:
                at_once = int(p.get("at_once", 1))
                wage = p.get("wage")
                wage = None if wage in (None, "") else float(wage)
            except (TypeError, ValueError):
                raise ValueError("invalid_posts")
            if not 0 <= at_once <= 200 or (wage is not None and not (0 < wage < 1e10)):
                raise ValueError("invalid_posts")
            if at_once:
                clean.append({"title": title, "at_once": at_once, "wage": wage})
        out["posts"] = clean
    return out


# ---------------------------------------------------------------------------
# Sections
# ---------------------------------------------------------------------------
def _district_section(code: str) -> dict:
    d = data()
    name = DISTRICTS[code]["en"]
    pa, pq, wd = d["pop_annual"][code], d["pop_quarterly"][code], d["wage_districts"][code]
    city_pa, city_wd = d["pop_annual"][CITY_CODE], d["wage_districts"][CITY_CODE]
    pop = float(pa["2026"])
    pop_city = float(city_pa["2026"])
    qcol, qval = _latest(pq)
    wcol, wval = _latest(wd)
    _, city_wage = _latest(city_wd)
    firms = d["districts"].get(code, {})
    city_firms = d["districts"].get(CITY_CODE, {})
    op = firms.get("operating_business_entities", {}).get(2026)
    reg = firms.get("registered_business_entities", {}).get(2026)
    new25 = firms.get("new_business_entities", {}).get(2025)
    city_op = city_firms.get("operating_business_entities", {}).get(2026)
    per_k = op / pop if op else None
    city_per_k = city_op / pop_city if city_op else None
    density = []
    for c in DISTRICTS:
        o = d["districts"].get(c, {}).get("operating_business_entities", {}).get(2026)
        p = float(d["pop_annual"][c]["2026"])
        density.append((o / p if o else 0, c))
    rank = sorted(density, reverse=True).index(next(x for x in density if x[1] == code)) + 1
    wage_rank = sorted([(_latest(d["wage_districts"][c])[1], c) for c in DISTRICTS], reverse=True)
    wage_pos = [c for _, c in wage_rank].index(code) + 1
    rv = d["rental_volume"][code]
    items = [
        item(f"Population of {name}, 1 Jan 2026", round(pop * 1000), "cited", "people", f"SIAT 246", "confirmed", url=SIAT.format(246)),
        item(f"Population, {qcol}", round(qval * 1000), "cited", "people", "SIAT 3404", "confirmed", url=SIAT.format(3404)),
        item("Share of Tashkent's population", round(pop / pop_city * 100, 1), "derived", "%", "SIAT 246 district ÷ city"),
        item(f"Average monthly wage, {name}, Jan–Sep 2026", round(wval), "cited", "soum", "SIAT 522", "confirmed",
             note="Excludes small businesses and farms (SIAT note). A proxy for local spending power, not a wage for your staff.", url=SIAT.format(522)),
        item("Wage compared with the Tashkent average", round(wval / city_wage * 100), "derived", "% of city",
             note=f"Rank {wage_pos} of 12 districts by average wage."),
        item("Operating businesses registered in the district, 1 Jan 2026", op, "cited", "firms", "SIAT 2044", "confirmed", url=SIAT.format(2044)),
        item("Registered businesses, 1 Jan 2026", reg, "cited", "firms", "SIAT 2046", "confirmed", url=SIAT.format(2046)),
        item("New businesses in 2025", new25, "cited", "firms", "SIAT 2049", "confirmed", url=SIAT.format(2049)),
        item("Operating businesses per 1,000 residents", round(per_k, 1) if per_k else None, "derived", "per 1,000",
             "SIAT 2044 ÷ SIAT 246", note=f"Tashkent average {city_per_k:.1f}. Rank {rank} of 12 (1 = most businesses per resident). "
             "Counts where firms are registered, not where they trade."),
        item("Rental services sold in the district, 2025", float(rv["2025"]), "cited", "bn soum", "SIAT 4472", "confirmed",
             note="Total value of rental services, not a rent per m². District values do not add up to the city total (gap 701.6 bn soum in 2025).",
             url=SIAT.format(4472)),
    ]
    return {"id": "district", "title": f"District profile: {name}", "items": items,
            "summary": f"{name} has {pop * 1000:,.0f} residents ({pop / pop_city * 100:.1f}% of Tashkent) and {op:,} operating businesses on 1 Jan 2026."}


def _rivals_section(t: dict, code: str | None) -> dict:
    d = data()
    nace = t["nace"]
    items, warnings = [], []
    sector_name = NACE_NAMES.get(nace, nace)
    op_row, in_row, lq_row = d["operating"].get(nace), d["inactive"].get(nace), d["liquidated"].get(nace)
    items.append(unknown(f"Businesses like yours in {DISTRICTS[code]['en'] if code else 'your district'}",
                         "No official count of firms by activity per district exists (SIAT activity series are national only). "
                         "Count rivals on a map or on foot."))
    if op_row:
        op = int(float(op_row["2026"]))
        items.append(item(f"Operating firms in '{sector_name}', Uzbekistan, 1 Jan 2026", op, "cited", "firms", "SIAT 697 (without farms)", "confirmed", url=SIAT.format(697)))
    if in_row:
        items.append(item("Inactive firms in the same activity, 1 Jan 2026", int(float(in_row["2026"])), "cited", "firms", "SIAT 3374", "confirmed", url=SIAT.format(3374)))
    if lq_row and op_row:
        lq = int(float(lq_row["2025"]))
        items.append(item("Firms in the same activity liquidated in 2025", lq, "cited", "firms", "SIAT 3375", "confirmed", url=SIAT.format(3375),
                          note="2025 liquidations include a register clean-up of long-inactive firms (Resolution 170, log entry BK-007), not only failures."))
        items.append(item("Liquidated in 2025 per 100 operating on 1 Jan 2025", round(lq / float(op_row["2025"]) * 100, 1), "derived", "per 100",
                          "SIAT 3375 ÷ SIAT 697", note="National, all firm sizes. Not a failure rate for new firms."))
    grp = MONTHLY_GROUP.get(nace)
    mrow = next((r for r in _rows("enterprises_operating_by_activity_national_monthly.csv") if r["code"] == grp), None) if grp else None
    if mrow:
        items.append(item(f"Operating firms, group '{mrow['name_en']}', 1 Dec 2026 (with farms)", int(float(mrow["2026-M12"])), "cited", "firms",
                          "SIAT 2143", "confirmed", url=SIAT.format(2143),
                          note="Different definition from SIAT 697 (farms included). Nov–Dec 2026 jump is unexplained (log BK-011)."))
    emp = d["employment"].get(nace)
    if emp:
        items.append(item(f"People employed in '{sector_name}' in Tashkent, 2025", round(float(emp["2025"]) * 1000), "cited", "people", "SIAT 2803",
                          "confirmed", url=SIAT.format(2803)))
    ns = d["new_sme"]
    items.append(item("New small and medium businesses in Tashkent, Jan–Nov 2026", int(float(ns["2026-M11"])), "cited", "firms", "SIAT 2117", "confirmed",
                      note=f"Jan–Nov 2025: {int(float(ns['2025-M11'])):,}. All activities.", url=SIAT.format(2117)))
    return {"id": "rivals", "title": "Rivals and firms", "items": items, "warnings": warnings,
            "summary": "The register shows how many firms exist in this activity nationally and how many closed; it cannot tell how many are on your street."}


def _rent_floor_rows(use: str) -> list[dict]:
    return [r for r in data()["min_rent"] if r["use"] == use]


def _rent_section(t, code, inp, fx) -> tuple[dict, float | None, float | None]:
    d = data()
    area = inp.get("area_m2", t["area"])
    area_tag = "user" if "area_m2" in inp else "assumption"
    items = [item("Floor area", area, area_tag, "m²", note=None if area_tag == "user" else "Starting value for this business type, not data. Change it.")]
    rate, rate_tag, rate_src, rate_status, note = None, None, None, None, None
    basis = "average"
    if "rent_month" in inp:
        basis = "user_total"
    elif "rent_usd_m2" in inp:
        rate, rate_tag, rate_src = inp["rent_usd_m2"], "user", "your quote"
        basis = "user_rate"
    if basis == "average":
        h = d["hata"].get(DISTRICTS[code]["ru"]) if code else None
        if h and int(h["listings_with_rate"]) >= 7:
            rate, rate_tag = float(h["median_usd_per_m2_month"]), "cited"
            rate_src, rate_status = f"HATA listings sample, 19 Dec 2026: median of {h['listings_with_rate']} {DISTRICTS[code]['en']} listings", "observed"
            note = f"Asking prices, not agreed rents. Range {h['min']}–{h['max']} USD/m². Mixes shops, offices and warehouses."
            basis = "average_district"
        else:
            h = d["hata"]["Tashkent (all sampled)"]
            rate, rate_tag = float(h["median_usd_per_m2_month"]), "cited"
            rate_src, rate_status = f"HATA listings sample, 19 Dec 2026: Tashkent-wide median of {h['listings_with_rate']} listings", "observed"
            have = d["hata"].get(DISTRICTS[code]["ru"]) if code else None
            note = (f"Only {have['listings_with_rate'] if have else 0} listing(s) in this district, too few for a district median, so the city median is used. "
                    "Asking prices, not agreed rents.")
            basis = "average_city"
    if basis == "user_total":
        rent_soum = inp["rent_month"]
        items.append(item("Your monthly rent", round(rent_soum), "user", "soum"))
        items.append(item("Exchange rate", fx["value"], fx["tag"], "soum per USD", fx.get("source"), fx.get("status")))
        rate = rent_soum / area / fx["value"]
        items.append(item("Your rent per m²", round(rate, 2), "derived", "USD per m² per month", "your rent ÷ area ÷ exchange rate"))
    else:
        if basis.startswith("average"):
            items.append(item("Average rent rate (you did not enter a rent)", rate, rate_tag, "USD per m² per month", rate_src, rate_status,
                              note, url="https://hata.uz/listings/rent/commercial_root/tashkent", average=True))
        else:
            items.append(item("Rent rate", rate, rate_tag, "USD per m² per month", rate_src, rate_status, note))
        items.append(item("Exchange rate", fx["value"], fx["tag"], "soum per USD", fx.get("source"), fx.get("status")))
        rent_soum = area * rate * fx["value"]
        if basis.startswith("average"):
            items.append(item("Rent per month at the average rate", round(rent_soum), "derived", "soum", f"{area:g} m² × {rate:g} USD × {fx['value']:,.2f}",
                              note="This is an average, not your rent. Enter your quote in 'Your numbers' to replace it.", average=True))
        else:
            items.append(item("Rent per month", round(rent_soum), "derived", "soum", f"{area:g} m² × {rate:g} USD × {fx['value']:,.2f}"))
    # Reference ranges by property type
    refs = {
        "office": ["Office rent in Tashkent, class A", "Office rent in Tashkent, class B"],
        "trade": ["Central street-retail", "Shopping-centre asking rent"],
        "catering": ["Central street-retail", "Shopping-centre asking rent"],
        "services": ["Central street-retail", "Shopping-centre asking rent"],
        "production": ["Warehouse asking rent"], "other": ["Central street-retail"],
    }.get(t["rent_use"], [])
    for key in refs:
        f = _fact(key)
        if f:
            items.append(item(f["item"], f"{f['value']} {f['unit']}", "cited", None, f["period"], f["status"], f["note"][:200] or None, url=f["source_url"]))
    # State minimum rent (a floor)
    floor_rows = _rent_floor_rows(t["rent_use"])
    if floor_rows:
        if "rent_zone" in inp:
            r = next((x for x in floor_rows if int(x["zone"]) == inp["rent_zone"]), None)
            if r:
                v = float(r["min_rent_soum_per_m2_month"]) * area
                items.append(item(f"State minimum rent, zone {inp['rent_zone']}, use '{t['rent_use']}'", round(v), "derived", "soum per month",
                                  "Tashkent City Council 27 Dec 2025 × your area", "reported", url=r["source_url"],
                                  note="A legal floor for leases, not market rent." + (" Your rent is below this floor: check the lease." if rent_soum < v else "")))
        else:
            vals = sorted(float(x["min_rent_soum_per_m2_month"]) for x in floor_rows)
            items.append(item(f"State minimum rent for '{t['rent_use']}' use, zones 1–5", f"{vals[0] * area:,.0f} – {vals[-1] * area:,.0f}", "derived",
                              "soum per month", "Tashkent City Council 27 Dec 2025 × your area", "reported", url=floor_rows[0]["source_url"],
                              note="A legal floor, not market rent. No source maps districts to land-tax zones: ask the landlord for the zone and enter it."))
    dep_f = _fact("Typical shopping-centre lease terms")
    if "deposit_months" in inp:
        dep, dep_tag = inp["deposit_months"], "user"
    else:
        dep, dep_tag = 2, "assumption"
    items.append(item("Rent deposit", dep, dep_tag, "months",
                      note="Shopping centres typically ask 2–3 months (CMWP, reported); street premises vary." if dep_tag == "assumption" else None,
                      url=dep_f["source_url"] if dep_f else None))
    if basis == "user_total":
        summary = f"You entered {rent_soum:,.0f} soum a month for {area:g} m²."
    elif basis == "user_rate":
        summary = f"{area:g} m² at {rate:g} USD/m² comes to {rent_soum:,.0f} soum a month (user)."
    elif basis == "average_district":
        summary = f"You did not enter a rent, so we used the average for {DISTRICTS[code]['en']}: {area:g} m² at {rate:g} USD/m² comes to {rent_soum:,.0f} soum a month."
    else:
        summary = f"You did not enter a rent, so we used the Tashkent average: {area:g} m² at {rate:g} USD/m² comes to {rent_soum:,.0f} soum a month."
    return ({"id": "rent", "title": "Rent", "items": items, "summary": summary, "rent_basis": basis}, rent_soum, dep)


def _utilities_section(inp) -> tuple[dict, float | None]:
    items = []
    for r in data()["tariffs"]:
        grp = r["consumer_group"]
        if r["utility"] in ("electricity", "natural_gas") and not ("groups II" in grp or grp.startswith("Other")):
            continue
        when = f", from {r['effective_from']}" if r["effective_from"] > "2026-12-31" else ""
        items.append(item(f"{r['utility'].replace('_', ' ').capitalize()} tariff{when}", f"{float(r['tariff']):,.2f} {r['unit']} {r['vat']}",
                          "cited", None, f"{r['legal_basis']} ({grp[:50]})", r["status"], url=r["source_url"]))
    keys = ("kwh", "gas_m3", "water_m3", "waste_m3")
    total = None
    if any(k in inp for k in keys):
        u = F.utilities(inp.get("kwh", 0), inp.get("gas_m3", 0), inp.get("water_m3", 0), inp.get("waste_m3", 0))
        for k, v in u["parts"].items():
            items.append(item(f"{k.replace('_', ' ').capitalize()} cost per month", v, "derived", "soum", "your usage × tariff (+12% VAT where tariff excludes it)"))
        total = u["total"]
        items.append(item("Utilities per month", total, "derived", "soum",
                          note="Sewerage volume taken equal to water volume (assumption). Missing usage counted as 0."))
        summary = f"Utilities come to {total:,.0f} soum a month from the usage you entered."
    else:
        items.append(unknown("Utilities per month", "No source gives typical electricity, gas or water use for this business type. "
                             "Enter your expected monthly kWh, m³ of gas and water (from equipment data sheets or the landlord's past bills).", "soum"))
        summary = "Tariffs are known; your bill is unknown until you enter expected usage."
    return {"id": "utilities", "title": "Utilities", "items": items, "summary": summary}, total


def _staff_section(t, inp) -> tuple[dict, float]:
    d = data()
    nace = t["nace"]
    wrow = d["wage_activity"].get(nace)
    wcol, sector_wage = _latest(wrow)
    posts_in = inp.get("posts")
    posts = posts_in or [{"title": a, "at_once": b, "wage": None} for a, b in t["posts"]]
    posts_tag = "user" if posts_in else "assumption"
    hours = inp.get("open_hours", t["hours"])
    days = inp.get("open_days", t["days"])
    hc = F.headcount([F.Post(p["title"], p["at_once"], p.get("wage")) for p in posts], hours, days)
    items = [
        item("Opening hours", f"{hours:g} h × {days:g} days a week", "user" if "open_hours" in inp or "open_days" in inp else "assumption"),
    ]
    min_wage = F.rate("minimum_wage")
    gross_total, flags = 0.0, []
    for p, line in zip(posts, hc["lines"]):
        wage = p.get("wage")
        wage_tag = "user" if wage else "assumption"
        wage = wage or sector_wage
        if wage < min_wage:
            flags.append(f"{p['title']}: wage below the minimum wage ({min_wage:,.0f} soum).")
        gross_total += line["staff"] * wage
        items.append(item(f"{p['title']}: staff needed", line["staff"], "derived", "people",
                          f"{p['at_once']} at once ({posts_tag}) × {hours:g} h × {days:g} days ÷ (40 h × (1 − 21/365 leave))",
                          note="40-hour week and 21 days minimum leave from the Labour Code (reported)."))
        items.append(item(f"{p['title']}: gross wage each", round(wage), wage_tag, "soum per month",
                          None if wage_tag == "user" else f"SIAT 506, {wcol}, national average for '{NACE_NAMES.get(nace, nace)}'",
                          None if wage_tag == "user" else "confirmed",
                          None if wage_tag == "user" else "Used as a starting value only. SIAT excludes small businesses, so small firms may pay less. Enter your own wage."))
    social = gross_total * F.rate("social_tax")
    payroll = gross_total + social
    items += [
        item("Total staff", hc["total_staff"], "derived", "people"),
        item("Gross payroll per month", round(gross_total), "derived", "soum"),
        item("Social tax (12%)", round(social), "derived", "soum", F.RATES["social_tax"]["source"], F.RATES["social_tax"]["status"]),
        item("Employer cost per month", round(payroll), "derived", "soum"),
        item("Net pay per employee after 12% income tax (at the wage above)", None if not posts else round((posts[0].get("wage") or sector_wage) * 0.88),
             "derived", "soum", F.RATES["personal_income_tax"]["source"], F.RATES["personal_income_tax"]["status"]),
        item("Minimum wage (reference)", min_wage, "cited", "soum per month", F.RATES["minimum_wage"]["source"], F.RATES["minimum_wage"]["status"]),
        item("Average wage in Tashkent, all activities (reference)", round(F.TASHKENT_AVG_WAGE["value"]), "cited", "soum per month", F.TASHKENT_AVG_WAGE["source"], "confirmed"),
    ]
    for j in t.get("jobs", []):
        jo = F.JOB_OFFER_SALARY[j]
        items.append(item(f"Advertised salary on hh.uz: {j.replace('_', ' ')} (reference)", jo["value"], "cited", "soum per month", jo["source"], "reported",
                          note="Job offers, not wages paid."))
    return ({"id": "staff", "title": "Staff and wages", "items": items, "warnings": flags,
             "summary": f"{hc['total_staff']} people to cover {hours:g} h × {days:g} days; employer cost {payroll:,.0f} soum a month."},
            payroll)


def _legal_tax_section(t, inp, revenue) -> tuple[dict, dict | None]:
    legal = inp.get("legal_form", "sole_proprietor")
    entity = "sole_proprietor" if legal == "sole_proprietor" else "legal_entity"
    items = []
    pf = next((m for m in data()["measures"] if m["measure"] == "Self-employed activity list cut"), None)
    if t["pf50"]:
        items.append(item("Self-employed status", "Not available for this activity from 2026", "cited", None, pf["document"], pf["status"],
                          "Removed activities include retail trade, hairdressing, drink preparation, home tutoring, auto repair. Register as a sole proprietor or LLC.",
                          url=pf["source_url"]))
    else:
        items.append(unknown("Self-employed status", "Check the 72-activity list (PQ-247 / PF-50); we could not read the full list."))
    items.append(item("Legal form used in this report", "Sole proprietor" if legal == "sole_proprietor" else "LLC", "user" if "legal_form" in inp else "assumption"))
    ceiling = F.rate("turnover_ceiling_bhm") * F.rate("bhm")
    items += [
        item("Turnover tax, sole proprietor (income up to 1 bn soum a year)", 1, "cited", "% of revenue", F.RATES["turnover_tax_sole_proprietor"]["source"], "reported"),
        item("Turnover tax, legal entity", 4, "cited", "% of revenue", F.RATES["turnover_tax_legal_entity"]["source"], "reported"),
        item("Turnover-tax ceiling (12,000 × BHM)", round(ceiling), "derived", "soum a year", F.RATES["turnover_ceiling_bhm"]["source"], "confirmed"),
        item("Above the ceiling: VAT + profit tax", "12% VAT, 15% profit tax", "cited", None, F.RATES["vat_standard"]["source"], "reported"),
        item("Social tax on wages", 12, "cited", "%", F.RATES["social_tax"]["source"], "reported"),
        item("Personal income tax on wages", 12, "cited", "%", F.RATES["personal_income_tax"]["source"], "reported"),
    ]
    if set(t["measures"]) & {"catering", "retail", "services"}:
        items.append(item("Optional simplified VAT for catering, trade, services", "6% of turnover, 0% profit tax", "cited", None, "Decree DP-100 (26 May 2026)",
                          "confirmed", "Switch takes effect the month after notice; no input VAT credit.", url="https://lex.uz/en/docs/8237126"))
    if t["nace"] == "J":
        it = next((m for m in data()["measures"] if m["business_types"] == "it" and m["measure"] == "Tax exemptions"), None)
        if it:
            items.append(item("IT Park residents", it["figures"][:180], "cited", None, it["document"], it["status"], url=it["source_url"]))
    tax = None
    if revenue is not None:
        tax = F.monthly_tax(revenue, entity)
        items.append(item("Tax on your sales per month", tax["tax"], "derived", "soum", f"{tax['basis']} on {revenue:,.0f} soum revenue"))
        for fl in tax["flags"]:
            items.append(item("Conflict in the rules", fl, "unknown"))
    else:
        items.append(unknown("Tax on your sales per month", "Enter expected monthly revenue to compute it.", "soum"))
    return {"id": "tax", "title": "Tax and legal form", "items": items,
            "summary": ("Self-employed status is closed to this activity, so start as a sole proprietor (1% turnover tax up to 1 bn soum) or an LLC (4%)."
                        if t["pf50"] else "Sole proprietor pays 1% turnover tax up to 1 bn soum a year; an LLC pays 4% up to 5.28 bn soum.")}, tax


def _registration_section(t, inp) -> dict:
    legal = inp.get("legal_form", "sole_proprietor")
    bhm = F.rate("bhm")
    f_sp = _fact("State fee to register a business that is not a legal entity")
    f_llc = _fact("State fee to register a legal entity (LLC)")
    f_cert = _fact("Fee for issuing a registration certificate")
    f_time = _fact("Processing time to register a legal entity")
    one_stop = next((m for m in data()["measures"] if m["measure"] == "One-stop business registration"), None)
    pq247 = next((m for m in data()["measures"] if m["measure"].startswith("Online registration")), None)
    items = [
        item("BHM (base calculation amount)", bhm, "cited", "soum", F.RATES["bhm"]["source"], F.RATES["bhm"]["status"]),
        item("Step 1. Choose a legal form", "Sole proprietor or LLC (see Tax and legal form)", "derived"),
        item("Step 2. Register online", "my.gov.uz; sole proprietors can register remotely with biometrics", "cited", None, pq247["document"] if pq247 else None,
             pq247["status"] if pq247 else None, url=pq247["source_url"] if pq247 else None),
        item("One-stop registration", one_stop["figures"] if one_stop else None, "cited", None, one_stop["note"][:120] if one_stop else None, "reported",
             url=one_stop["source_url"] if one_stop else None),
        item("State fee: sole proprietor (1 × BHM)", bhm, "derived", "soum", f_sp["period"] if f_sp else None, "confirmed", url=f_sp["source_url"] if f_sp else None),
        item("State fee: LLC (1 × BHM)", bhm, "derived", "soum", f_llc["period"] if f_llc else None, "reported", url=f_llc["source_url"] if f_llc else None),
        item("State fee: foreign-invested enterprise (10 × BHM)", bhm * 10, "derived", "soum", None, "reported", url=f_llc["source_url"] if f_llc else None),
        item("Registration certificate issued in person (20% of BHM)", bhm * 0.2, "derived", "soum", None, "confirmed", url=f_cert["source_url"] if f_cert else None),
        item("Maximum processing time, legal entity", "30 minutes", "cited", None, None, "confirmed", url=f_time["source_url"] if f_time else None),
        item("Step 3. Bank account or e-wallet", "An e-wallet on the digital platform counts as a bank account for sole proprietors", "cited", None,
             "PQ-247 clause 3", "confirmed", url="https://lex.uz/docs/7681520"),
        item("Step 4. Accept QR payments", "Mandatory in retail from 1 Jan 2026; trade and services legal entities from 1 Jul 2026", "cited", None,
             "PQ-247 clause 7(a); VMQ-393", "confirmed", url="https://lex.uz/docs/7681520"),
        item("Step 5. Licences or notices for your activity", "See Licences and rules", "derived"),
    ]
    if set(t["measures"]) & {"catering", "retail", "services"}:
        items.append(item("Step 6. Choose the tax regime", "Send notice to switch to 6% simplified VAT if it suits you (DP-100)", "cited", None, "Decree DP-100", "confirmed",
                          url="https://lex.uz/en/docs/8237126"))
    fee = bhm
    return {"id": "registration", "title": "Registration steps and fees", "items": items,
            "summary": f"Registering as {'a sole proprietor' if legal == 'sole_proprietor' else 'an LLC'} costs {fee:,.0f} soum in state fee (1 × BHM)."}


def _licence_section(t) -> dict:
    items = []
    for r in data()["facts"]:
        hit = (r["layer"] in t["fact_layers"]) or (r["layer"] == "licences" and any(k.lower() in r["item"].lower() for k in t["licence_items"]))
        if not hit:
            continue
        tag = "unknown" if r["status"] == "unknown" or r["value"].strip() in ("unknown", "") else "cited"
        val = f"{r['value']} {r['unit']}".strip()
        items.append(item(r["item"], None if tag == "unknown" else val, tag, None, r["period"] or None, r["status"], r["note"][:240] or None,
                          url=r["source_url"] or None))
    if not items:
        items.append(unknown("Licence or permit for this activity", "Not checked in our sources. Search the activity on license.gov.uz before you sign a lease."))
    else:
        items.append(unknown("Full licence list", "Only items 1–30 of Appendix 1 of Law ZRU-701 were read; appendices 2–3 and later amendments were not. "
                             "Do not read 'no licence found' as 'no licence needed'."))
    return {"id": "licences", "title": "Licences and rules", "items": items,
            "summary": f"{sum(1 for i in items if i['tag'] == 'cited')} sourced rules found for this activity; gaps are listed as unknown."}


def _measures_section(t) -> dict:
    types = set(t["measures"]) | {"all"}
    fits, unclear = [], []
    for m in data()["measures"]:
        kinds = set(m["business_types"].split(";"))
        if not kinds & types:
            continue
        (fits if m["tashkent_fit"] == "yes" else unclear if m["tashkent_fit"] == "unclear" else []).append(m)
    order = {"confirmed": 0, "reported": 1}

    def key(m):
        specific = 0 if set(m["business_types"].split(";")) & set(t["measures"]) else 1
        return (specific, order.get(m["status"], 2))

    def to_item(m, check=False):
        draft = m["in_force"] == "draft"
        return item(m["measure"], m["figures"] or None, "cited", None, m["document"], "draft" if draft else m["status"],
                    ("CHECK FIRST: may not apply in Tashkent. " if check else "") + (m["note"][:220] if m["note"] else "") or None,
                    url=m["source_url"] or None)

    items = [to_item(m) for m in sorted(fits, key=key)] + [to_item(m, True) for m in unclear]
    return {"id": "support", "title": "Support measures that fit", "items": items,
            "summary": f"{len(fits)} measures fit this activity in Tashkent ({sum(1 for m in fits if m['status'] == 'confirmed')} confirmed on lex.uz); "
                       f"{len(unclear)} more may not apply and are marked 'check first'. Rural and remote-district schemes are left out.",
            "note": "Matching by business type is our own judgement from each measure's text, not a source."}


def _budget_section(inp, reg_fee, rent_month, deposit, payroll, utilities, tax) -> tuple[dict, dict]:
    items = []
    fixed_known = payroll + (rent_month or 0) + (utilities or 0)
    items.append(item("Monthly costs we can count (payroll + rent" + (" + utilities)" if utilities is not None else ")"), round(fixed_known), "derived", "soum"))
    if utilities is None:
        items.append(unknown("Utilities (not in the total above)", "Enter usage in the Utilities inputs.", "soum"))
    parts = [("Registration fee", reg_fee, "derived"), ("Rent deposit", rent_month * deposit if rent_month else None, "derived")]
    missing = []
    for k, label in (("fit_out", "Fit-out and repairs"), ("equipment", "Equipment"), ("initial_stock", "Initial stock")):
        if k in inp:
            parts.append((label, inp[k], "user"))
        else:
            parts.append((label, None, "unknown"))
            missing.append(label.lower())
    if "reserve_months" in inp:
        parts.append((f"Cash reserve ({inp['reserve_months']:g} months of counted costs)", fixed_known * inp["reserve_months"], "derived"))
    else:
        parts.append(("Cash reserve", None, "unknown"))
        missing.append("cash reserve months")
    for label, v, tag in parts:
        if tag == "unknown":
            items.append(unknown(label, "No public source gives this for a business type in Tashkent. Get quotes and enter them.", "soum"))
        else:
            items.append(item(label, round(v) if v is not None else None, tag, "soum"))
    known_total = sum(v for _, v, tag in parts if tag != "unknown" and v is not None)
    complete = not missing
    items.append(item("Startup budget" + ("" if complete else " (known parts only)"), round(known_total), "derived", "soum",
                      note=None if complete else "Missing: " + ", ".join(missing) + ". The real total is higher."))
    revenue, margin, cash = inp.get("monthly_revenue"), inp.get("gross_margin"), inp.get("cash")
    monthly_tax = tax["tax"] if tax else 0
    be = None
    if margin is not None:
        tax_share = (tax["tax"] / revenue) if tax and revenue else (0.01 if inp.get("legal_form", "sole_proprietor") == "sole_proprietor" else 0.04)
        be = F.break_even_revenue(fixed_known, margin, tax_share)
        items.append(item("Break-even revenue per month", be, "derived", "soum",
                          f"counted costs ÷ (gross margin {margin:.0%} − sales tax {tax_share:.1%})",
                          note=None if utilities is not None else "Utilities not included, so the real break-even is higher."))
        if revenue is not None:
            profit = revenue * margin - fixed_known - monthly_tax
            items.append(item("Monthly result at your revenue", round(profit), "derived", "soum", "revenue × margin − counted costs − sales tax",
                              note="A loss: revenue is below break-even." if profit < 0 else None))
    else:
        items.append(unknown("Break-even revenue per month", "Enter your gross margin (share of each sale left after cost of goods).", "soum"))
    if cash is not None:
        items.append(item("Cash you have", cash, "user", "soum"))
        after_start = cash - known_total
        items.append(item("Cash left after the known startup costs", round(after_start), "derived", "soum"))
        if margin is not None and revenue is not None:
            r = F.runway_months(max(after_start, 0), fixed_known + monthly_tax, revenue * margin)
            items.append(item("Months the money lasts at your revenue", r if r is not None else "Sales cover costs: no burn", "derived", "months" if r is not None else None))
        r0 = F.runway_months(max(after_start, 0), fixed_known, 0)
        items.append(item("Months the money lasts with no sales", r0, "derived", "months", "cash left ÷ counted monthly costs"))
    else:
        items.append(unknown("Runway", "Enter the cash you have to see how many months it lasts.", "months"))
    summary = (f"Known one-off costs {known_total:,.0f} soum and counted monthly costs {fixed_known:,.0f} soum."
               + (f" Break-even at {be:,.0f} soum of sales a month." if be else ""))
    return {"id": "budget", "title": "Startup budget and runway", "items": items, "summary": summary}, \
        {"monthly_known": round(fixed_known), "startup_known": round(known_total), "startup_complete": complete, "break_even": be}


GENERAL_WARNINGS = [
    ("SIAT wages exclude small businesses and farms, so the wage starting values may be higher than small firms pay.", "SIAT 506, 522 notes"),
    ("Commercial rents come from 70 HATA-entered listings on 19 Dec 2026 (asking prices; 289 OLX-imported listings dropped because OLX forbids reuse). Several come from the same agencies.", "rent_listings_hata_summary_2026-12-19.csv"),
    ("No official count of firms by activity per district exists; rival counts are national.", "SIAT 697, 3374, 3375, 2143"),
    ("Utility tariffs are reported through one source (buxgalter.uz, 17 Dec 2026). The business heating tariff is about 2.2× its 2025 value; a newer water tariff may exist.", "utility_tariffs_tashkent_business.csv"),
    ("The district category (1–5) of Tashkent districts is unknown, so category-based tax and loan benefits are not applied.", "manual_facts.csv"),
    ("Monthly operating-firm counts jump in Nov–Dec 2026 across activities; the cause is unconfirmed (log BK-011).", "SIAT 2143"),
    ("SIAT 697 (without farms) and SIAT 2143 (with farms) use different definitions; do not compare them directly.", "definition log BK-013"),
    ("Sole proprietors above 1 bn soum: ORQ-1108 (reported) and DP-100 conflict on which tax applies.", "formulas.py monthly_tax"),
    ("Self-employed 100 mn soum exemption: Spot.uz says abolished, PQ-247 on lex.uz says it applies. Unresolved.", "government_measures.csv"),
]


def _next_steps(t, code, inp, budget_meta, utilities) -> dict:
    steps = []
    dname = DISTRICTS[code]["en"] if code else "your district"
    if "rent_usd_m2" not in inp and "rent_month" not in inp:
        steps.append(f"Get 3 rent quotes for {t['en'].lower()} premises in {dname} and enter the best rate. Ask the landlord for the land-tax zone.")
    steps.append(f"Count rivals within walking distance in {dname}: no official district count by activity exists.")
    if utilities is None:
        steps.append("Collect equipment data sheets (kW, gas m³/h) and enter monthly kWh, gas and water to price utilities.")
    if not budget_meta["startup_complete"]:
        steps.append("Get quotes for fit-out, equipment and first stock, and choose how many months of reserve you want.")
    if budget_meta["break_even"] is None:
        steps.append("Estimate your gross margin and monthly revenue to see break-even and runway.")
    steps.append("Check the licence and notice rules for your activity on license.gov.uz before signing a lease.")
    steps.append("Register on my.gov.uz (1 × BHM = 440,000 soum) and set up QR payments.")
    steps.append("Ask your bank about the confirmed support measures listed above; eligibility is decided by the bank or fund.")
    return {"id": "next", "title": "Next steps", "items": [item(f"{i + 1}.", s, "derived") for i, s in enumerate(steps)],
            "summary": f"{len(steps)} things to do, starting with the gaps this report could not fill."}


def _warnings_section(t, all_sections) -> dict:
    items = [item(w, src, "cited") for w, src in GENERAL_WARNINGS]
    if t["nace"] == "I":
        items.append(item("hh.uz's catering salary (2.65 mn soum, national, Jul–Sep 2025) is a weak source and far below SIAT's sector average.", "manual_facts.csv", "cited"))
    unknowns = [f"{s['title']}: {i['label']}" for s in all_sections for i in s["items"] if i["tag"] == "unknown"]
    return {"id": "warnings", "title": "Data warnings and what is unknown", "items": items, "unknowns": unknowns,
            "summary": f"{len(unknowns)} values in this report are unknown and were left empty rather than guessed."}


# ---------------------------------------------------------------------------
# Public
# ---------------------------------------------------------------------------
def options() -> dict:
    return {
        "types": [{"key": k, "en": v["en"], "uz": v["uz"], "ru": v["ru"], "nace": v["nace"],
                   "defaults": {"area_m2": v["area"], "open_hours": v["hours"], "open_days": v["days"],
                                "posts": [{"title": a, "at_once": b} for a, b in v["posts"]]}} for k, v in TYPES.items()],
        "districts": [{"code": c, "en": d["en"], "uz": d["uz"], "ru": d["ru"]} for c, d in DISTRICTS.items()],
        "usd_to_soum": USD_TO_SOUM,
        "examples": ["Coffee shop in Chilanzar", "Barbershop in Yunusabad", "Pharmacy in Mirzo Ulugbek", "Grocery store in Yakkasaray",
                     "IT company in Mirabad", "English courses in Sergeli"],
    }


def build_report(query: str, type_key: str | None = None, district: str | None = None, raw_inputs: dict | None = None,
                 lang: str = "en") -> dict:
    from .idea_i18n import TERMS, translate_report
    r = _build_report(query, type_key, district, raw_inputs)
    r["lang"] = lang if lang in ("en", "uz", "ru") else "en"
    if lang in ("uz", "ru"):
        i = 0 if lang == "uz" else 1
        for p in (r.get("defaults") or {}).get("posts", []):
            p["title"] = TERMS.get(p["title"], (p["title"], p["title"]))[i]
        translate_report(r, lang)
        if isinstance(r.get("type"), dict):
            r["type"]["sector"] = TERMS.get(r["type"]["sector"], (r["type"]["sector"],) * 2)[i]
    return r


def _build_report(query, type_key=None, district=None, raw_inputs=None) -> dict:
    parsed = parse_idea(query or "")
    tkey = type_key if type_key in TYPES else parsed["type"]
    dcode = district if district in DISTRICTS else parsed["district"]
    if tkey is None:
        return {"status": "need_type", "query": query, "parsed": parsed,
                "message": "We could not tell which kind of business this is. Pick the closest type.", "options": options()}
    inp = clean_inputs(raw_inputs or {})
    t = TYPES[tkey]
    if dcode is None:
        return {"status": "need_district", "query": query, "parsed": parsed, "type": tkey,
                "message": "Which Tashkent district? Pick one to get the district profile and local rent.", "options": options()}
    fx = {"value": inp["usd_to_soum"], "tag": "user"} if "usd_to_soum" in inp else {"value": USD_TO_SOUM["value"], "tag": "cited",
                                                                                       "source": USD_TO_SOUM["source"], "status": "reported"}
    district_s = _district_section(dcode)
    rivals_s = _rivals_section(t, dcode)
    rent_s, rent_month, deposit = _rent_section(t, dcode, inp, fx)
    util_s, util_total = _utilities_section(inp)
    staff_s, payroll = _staff_section(t, inp)
    tax_s, tax = _legal_tax_section(t, inp, inp.get("monthly_revenue"))
    reg_s = _registration_section(t, inp)
    lic_s = _licence_section(t)
    sup_s = _measures_section(t)
    reg_fee = F.rate("bhm")
    budget_s, meta = _budget_section(inp, reg_fee, rent_month, deposit, payroll, util_total, tax)
    sections = [district_s, rivals_s, rent_s, util_s, staff_s, budget_s, tax_s, reg_s, lic_s, sup_s]
    sections.append(_next_steps(t, dcode, inp, meta, util_total))
    sections.append(_warnings_section(t, sections))
    counts = {}
    for s in sections:
        for i in s["items"]:
            counts[i["tag"]] = counts.get(i["tag"], 0) + 1
    return {
        "status": "ok",
        "query": query,
        "parsed": parsed,
        "type": {"key": tkey, "en": t["en"], "uz": t["uz"], "ru": t["ru"], "nace": t["nace"], "sector": NACE_NAMES.get(t["nace"])},
        "district": {"code": dcode, "en": DISTRICTS[dcode]["en"], "uz": DISTRICTS[dcode]["uz"], "ru": DISTRICTS[dcode]["ru"]},
        "inputs": inp,
        "defaults": {"area_m2": t["area"], "open_hours": t["hours"], "open_days": t["days"],
                     "posts": [{"title": a, "at_once": b} for a, b in t["posts"]], "deposit_months": 2,
                     "usd_to_soum": USD_TO_SOUM["value"], "legal_form": "sole_proprietor"},
        "headline": {
            "monthly_known": meta["monthly_known"], "monthly_includes_utilities": util_total is not None,
            "rent_month": round(rent_month), "rent_basis": rent_s["rent_basis"],
            "startup_known": meta["startup_known"], "startup_complete": meta["startup_complete"],
            "break_even": meta["break_even"], "measures": len([i for i in sup_s["items"] if not (i.get("note") or "").startswith("CHECK FIRST")]),
            "unknowns": counts.get("unknown", 0),
        },
        "tag_counts": counts,
        "sections": sections,
        "generated": "Data snapshot 19 Dec 2026. Not financial or legal advice.",
    }


def compare_districts(type_key: str, raw_inputs: dict | None = None) -> dict:
    """Run the same idea in all 12 districts and line up the numbers that differ by district.

    Uses build_report for each district, so every value has the same sources and
    tags as in the full report. Nothing here is a ranking or a score.
    """
    if type_key not in TYPES:
        raise ValueError("unknown_type")
    rows = []
    for code in DISTRICTS:
        r = _build_report("", type_key, code, raw_inputs or {})
        sec = {s["id"]: s for s in r["sections"]}

        def val(section, label_start):
            for i in sec[section]["items"]:
                if i["label"].startswith(label_start):
                    return i["value"]
            return None

        rent_item = next((i for i in sec["rent"]["items"] if i["label"].startswith(("Average rent rate", "Rent rate", "Your rent per m²"))), None)
        rows.append({
            "code": code, "en": DISTRICTS[code]["en"], "uz": DISTRICTS[code]["uz"], "ru": DISTRICTS[code]["ru"],
            "population": val("district", "Population of"),
            "wage": val("district", "Average monthly wage"),
            "firms_per_1000": val("district", "Operating businesses per 1,000"),
            "operating_firms": val("district", "Operating businesses registered"),
            "new_firms_2025": val("district", "New businesses in 2025"),
            "rent_usd_m2": rent_item["value"] if rent_item else None,
            "rent_basis": r["headline"]["rent_basis"],
            "rent_month": r["headline"]["rent_month"],
            "monthly_known": r["headline"]["monthly_known"],
            "startup_known": r["headline"]["startup_known"],
        })
    return {
        "type": {"key": type_key, "en": TYPES[type_key]["en"], "uz": TYPES[type_key]["uz"], "ru": TYPES[type_key]["ru"]},
        "rows": rows,
        "sources": {
            "population": "SIAT 246, 1 Jan 2026", "wage": "SIAT 522, Jan–Sep 2026 (excludes small businesses)",
            "firms_per_1000": "SIAT 2044 ÷ SIAT 246 (derived)", "operating_firms": "SIAT 2044, 1 Jan 2026", "new_firms_2025": "SIAT 2049",
            "rent_usd_m2": "HATA listings 19 Dec 2026, median asking price (observed); city median where a district has under 7 listings",
            "monthly_known": "payroll + rent (+ utilities if entered), derived", "startup_known": "known one-off costs, derived",
        },
    }
