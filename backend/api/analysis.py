"""Three-signal business fit check and Groq-powered analysis.

The fit score is a derived index, not an official statistic. It averages up to
three component scores and returns every component and its inputs so the reader
can see the arithmetic:

  * sector — keyword match between the user's business description and SIAT
    activity-section names (series 697 / 3374 / 3375), plus the matching
    section's official figures;
  * region — percentile ranks across the 14 regions on four 2025 register
    metrics (operating share, new-firm intensity, survival, operating scale);
  * AI — Groq's 0-100 estimate of fit, labelled as a model estimate.

All official numbers come from store; the language model is only allowed to
use the context supplied here and is told never to invent numbers.
"""
from __future__ import annotations

import json
import os
import re
from collections import defaultdict

from .ai import AiError, AiUnavailable, chat_json
from .loader import REPUBLIC_CODE, SECTOR_SERIES, store

LANGS = {"uz": "Uzbek (Latin script)", "ru": "Russian", "en": "English"}

# Words/phrases (Uzbek, Russian, English) that point at each ISIC section.
SECTOR_KEYWORDS: dict[str, list[str]] = {
    "A": [
        "fermer", "ferma", "dehqon", "qishloq xo'jaligi", "agro", "agros",
        "issiqxona", "chorva", "bog'dorchilik", "baliqchilik", "o'rmon",
        "parranda", "tomorqa", "farmer", "farm", "agriculture", "greenhouse",
        "livestock", "poultry", "fish", "сад", "ферма", "сельское хозяйство",
        "теплич", "животновод", "птиц", "рыб", "агро",
    ],
    "B": [
        "tog'-kon", "tog kon", "kon sanoati", "qazib olish", "neft", "gaz qazish",
        "mining", "quarry", "oil extraction", "gas extraction", "шахта",
        "добыча", "карьер", "горнодобыва",
    ],
    "C": [
        "ishlab chiqarish", "zavod", "fabrika", "sex", "ustaxona", "novvoy",
        "non", "qandolat", "tikuv", "kiyim", "to'qimachilik", "mebel", "yog'och",
        "qadoqlash", "plastik", "kimyo", "dori", "manufacturing", "factory",
        "production", "bakery", "textile", "garment", "furniture", "metal",
        "packaging", "пекарня", "производство", "фабрика", "завод", "текстил",
        "швейн", "мебель", "пищев", "упаковк", "металл",
    ],
    "D": [
        "elektr", "energiya", "elektr stansiya", "quyosh panel", "electricity",
        "power plant", "energy", "solar", "электро", "энергет", "электростанц",
    ],
    "E": [
        "suv ta'minoti", "kanalizatsiya", "chiqindi", "suv tozalash",
        "water supply", "sewerage", "waste", "recycling", "водоснаб",
        "канализац", "отходы", "мусор", "переработк",
    ],
    "F": [
        "qurilish", "quruvchi", "poydevor", "remont", "ta'mirlash", "bino",
        "uy qurish", "construction", "contractor", "builder", "renovation",
        "repair", "строй", "ремонт", "строитель", "отделк",
    ],
    "G": [
        "savdo", "do'kon", "magazin", "market", "supermarket", "ulgurji",
        "chakana", "bozor", "onlayn do'kon", "internet do'kon", "marketplace",
        "sotish", "diler", "shop", "store", "retail", "wholesale", "trade",
        "ecommerce", "e-commerce", "seller", "boutique", "kiosk", "магазин",
        "торгов", "рынок", "оптов", "розниц", "продаж", "маркетплейс",
    ],
    "H": [
        "transport", "logistika", "taksi", "yuk tashish", "yetkazib berish",
        "kuryer", "ombor", "avtopark", "taxi", "delivery", "logistics",
        "trucking", "warehouse", "courier", "shipping", "cargo", "перевоз",
        "логист", "такси", "доставк", "склад", "транспорт", "курьер",
    ],
    "I": [
        "kafe", "kofe", "restoran", "oshxona", "fast food", "fastfud", "pitsa",
        "burger", "hotel", "mehmonxona", "hostel", "turizm", "cafe", "coffee",
        "restaurant", "food", "catering", "bistro", "bar", "tea house",
        "гостиниц", "кафе", "кофейн", "ресторан", "столов", "пицц", "бургер",
        "еда", "общепит", "туризм", "отел",
    ],
    "J": [
        "it", "axborot texnologiya", "dastur", "dasturlash", "ilova", "sayt",
        "veb", "web", "startap", "startup", "software", "mobile app", "digital",
        "telecom", "aloqa", "provayder", "sun'iy intellekt", "компьютер",
        "программ", "приложен", "сайт", "ит", "связь", "телеком", "стартап",
        "искусственн интеллект",
    ],
    "K": [
        "moliya", "bank", "sug'urta", "kredit", "mikrokredit", "lizing",
        "investitsiya", "moliyaviy", "finance", "insurance", "banking",
        "microcredit", "leasing", "investment", "fintech", "банк", "страхов",
        "финанс", "кредит", "лизинг", "инвест",
    ],
    "L": [
        "ko'chmas mulk", "ijara", "rieltor", "kvartira", "uy sotish", "arenda",
        "real estate", "rent", "rental", "property", "realtor", "apartment",
        "недвижим", "аренд", "риелтор", "квартир",
    ],
    "M": [
        "konsalting", "maslahat", "advokat", "huquqiy", "buxgalter", "audit",
        "dizayn", "reklama", "marketing", "injiniring", "arxitektura", "loyiha",
        "consulting", "lawyer", "legal", "accounting", "design", "advertising",
        "engineering", "architecture", "консалтинг", "юрист", "бухгалтер",
        "аудит", "дизайн", "реклам", "маркетинг", "инжиниринг", "архитектур",
    ],
    "N": [
        "tozalash", "xizmat ko'rsatish", "boshqaruv", "kadrlar", "call markaz",
        "call center", "xavfsizlik", "qo'riqlash", "ofis xizmat", "cleaning",
        "facility", "support services", "staffing", "security", "office services",
        "уборк", "клининг", "управлен", "подбор персонала", "охран",
        "колл-центр",
    ],
    "O": [
        "davlat boshqaruvi", "davlat", "mudofaa", "public administration",
        "government", "defense", "государствен", "оборон",
    ],
    "P": [
        "ta'lim", "o'quv", "kurs", "maktab", "bog'cha", "universitet", "kollej",
        "repetitor", "trening", "til kursi", "education", "school", "course",
        "training", "university", "college", "tutor", "kindergarten",
        "language school", "образован", "обучен", "курс", "школ", "репетит",
        "тренинг", "университет", "детск сад",
    ],
    "Q": [
        "tibbiyot", "klinika", "shifokor", "stomatologiya", "tish", "salomatlik",
        "poliklinka", "laboratoriya", "dorixona", "health", "clinic", "medical",
        "doctor", "dental", "dentist", "hospital", "laboratory", "pharmacy",
        "медицин", "клиник", "стоматолог", "врач", "больниц", "аптек",
        "лаборатор", "здоров",
    ],
    "R": [
        "san'at", "sport", "fitnes", "trenajer", "o'yin", "kino", "teatr",
        "konsert", "musiqa", "dam olish", "ko'ngilochar", "arts", "sports",
        "fitness", "gym", "entertainment", "cinema", "theater", "music", "game",
        "gaming", "recreation", "искусств", "спорт", "фитнес", "игр", "кино",
        "театр", "музык", "отдых", "развлеч",
    ],
    "S": [
        "sartarosh", "go'zallik", "salon", "manikyur", "pedikyur", "kosmetik",
        "kir yuvish", "yuvish", "kimyoviy tozalash", "boshqa xizmat", "beauty",
        "hairdresser", "barber", "nail", "cosmetic", "laundry", "dry cleaning",
        "tailoring", "personal services", "парикмахер", "красот", "салон",
        "маникюр", "прачечн", "химчистк", "бытов",
    ],
    "T": ["uy xizmatchi", "household", "домашн"],
    "U": ["ekstraterritorial", "extraterritorial", "экстеритор"],
}


def _norm(text: str) -> str:
    lowered = text.lower()
    for mark in ("\u2018", "\u2019", "\u02bb", "\u02bc", "'", "`", "\u00b4"):
        lowered = lowered.replace(mark, "")
    lowered = re.sub(r"[^\w]+", " ", lowered, flags=re.UNICODE)
    return " ".join(lowered.split())


def _keyword_matches(query: str, term: str) -> bool:
    q_tokens = _norm(query).split()
    if not q_tokens:
        return False
    t_tokens = _norm(term).split()
    if not t_tokens:
        return False
    for t in t_tokens:
        if len(t) <= 3:
            if t not in q_tokens:
                return False
        elif not any(q == t or q.startswith(t) for q in q_tokens):
            return False
    return True


def match_sector(query: str) -> tuple[str | None, int, list[str]]:
    """Return (section_code, 0-100 lexical score, matched terms)."""
    best_code = None
    best_weight = 0
    best_terms: list[str] = []
    for code, terms in SECTOR_KEYWORDS.items():
        weight = 0
        matched = []
        for term in terms:
            if _keyword_matches(query, term):
                weight += min(12, 3 + len(_norm(term)) // 2)
                matched.append(term)
        if weight > best_weight:
            best_code, best_weight, best_terms = code, weight, matched
    if not best_code:
        return None, 0, []
    score = min(100, 55 + min(45, best_weight))
    return best_code, score, best_terms


def _sector_figures(code: str, lang: str) -> dict | None:
    blocks = {key: store.sectors.get(key) for key in SECTOR_SERIES}
    if not blocks.get("sector_operating"):
        return None
    sample = blocks["sector_operating"]["sections"]
    info = next((s for s in sample if s["code"] == code), None)
    if info is None:
        return None

    out = {
        "code": code,
        "name_en": info["name_en"],
        "name_uz": info["name_uz"],
        "name_ru": info["name_ru"],
        "series": {},
    }
    totals_by_year: dict[int, int] = defaultdict(int)
    ranks_by_year: dict[int, list[tuple[int, str]]] = {}
    for year in blocks["sector_operating"]["years"]:
        rows = []
        for section in blocks["sector_operating"]["sections"]:
            value = section["values"].get(year)
            if value is not None:
                totals_by_year[year] += value
                rows.append((value, section["code"]))
        rows.sort(reverse=True)
        ranks_by_year[year] = rows

    operating_latest = max(
        y for y in blocks["sector_operating"]["years"]
        if any(s["values"].get(y) is not None for s in blocks["sector_operating"]["sections"])
    )
    for key in ("sector_operating", "sector_inactive", "sector_liquidated"):
        block = blocks.get(key)
        if not block:
            continue
        block_info = next((s for s in block["sections"] if s["code"] == code), None)
        if block_info is None:
            continue
        years = [y for y in block["years"] if block_info["values"].get(y) is not None]
        if not years:
            continue
        latest = max(years)
        value = block_info["values"].get(latest)
        prev = block_info["values"].get(latest - 1)
        change = None if value is None or prev is None else value - prev
        change_pct = (
            round(change / prev * 100, 1)
            if change is not None and prev not in (None, 0)
            else None
        )
        out["series"][key] = {
            "siat_id": block["siat_id"],
            "year": latest,
            "value": value,
            "prev_year": latest - 1 if prev is not None else None,
            "prev_value": prev,
            "change": change,
            "change_pct": change_pct,
        }

    total_op = totals_by_year.get(operating_latest) or 0
    op_value = info["values"].get(operating_latest)
    out["operating_total"] = total_op
    out["operating_total_year"] = operating_latest
    out["share_of_operating"] = (
        round(op_value / total_op * 100, 1) if op_value is not None and total_op else None
    )
    ordered = [code_ for _, code_ in ranks_by_year.get(operating_latest, [])]
    out["rank_operating"] = ordered.index(code) + 1 if code in ordered else None
    out["sections_count"] = len(ordered)
    return out


def _region_metrics() -> tuple[int, dict[str, dict]]:
    """Per-region 2025 register metrics from the annual regional series."""
    region_codes = [r["code"] for r in store.regions if r["code"] != REPUBLIC_CODE]
    metrics: dict[str, dict] = {}
    for code in region_codes:
        annual = store.annual.get(code)
        if not annual:
            continue
        def val(key, year):
            for point in annual[key]["points"]:
                if point["year"] == year and point["value"] is not None:
                    return point["value"]
            return None
        year = 2025
        registered = val("registered", year)
        operating = val("operating", year)
        inactive = val("inactive", year)
        new = val("new", year)
        liquidated = val("liquidated", year)
        if None in (registered, operating, inactive, new, liquidated) or not registered:
            continue
        survival = (
            1 - liquidated / (new + liquidated) if (new + liquidated) > 0 else None
        )
        metrics[code] = {
            "year": year,
            "registered": registered,
            "operating": operating,
            "inactive": inactive,
            "new": new,
            "liquidated": liquidated,
            "activity": operating / registered,
            "renewal": new / registered,
            "survival": survival,
            "operating_scale": operating,
        }
    return 2025, metrics


def _percentile_rank(value: int | float, sample: list[int | float]) -> float:
    if not sample:
        return 50.0
    lower = sum(1 for x in sample if x < value)
    equal = sum(1 for x in sample if x == value)
    if len(sample) == 1:
        return 50.0
    avg_position = lower + (equal - 1) / 2
    return avg_position / (len(sample) - 1) * 100


def _region_block(code: str, lang: str) -> dict | None:
    annual = store.annual.get(code)
    if not annual:
        return None
    year, metrics = _region_metrics()
    selected = metrics.get(code)
    if not selected:
        return None
    components = {}
    for key in ("activity", "renewal", "survival", "operating_scale"):
        sample = [m[key] for m in metrics.values() if m.get(key) is not None]
        if selected.get(key) is None or not sample:
            components[key] = None
            continue
        components[key] = round(_percentile_rank(selected[key], sample), 1)
    valid = [v for v in components.values() if v is not None]
    score = round(sum(valid) / len(valid)) if valid else None

    def latest(key: str):
        points = annual[key]["points"]
        for point in reversed(points):
            if point["value"] is not None:
                return point
        return None

    def prev_year(key: str, year_value: int):
        for point in annual[key]["points"]:
            if point["year"] == year_value - 1 and point["value"] is not None:
                return point["value"]
        return None

    facts = {}
    for key in ("registered", "operating", "inactive", "new", "liquidated"):
        point = latest(key)
        if not point:
            continue
        prev = prev_year(key, point["year"])
        change = None if prev is None else point["value"] - prev
        facts[key] = {
            "siat_id": annual[key]["siat_id"],
            "year": point["year"],
            "value": point["value"],
            "prev_year": point["year"] - 1 if prev is not None else None,
            "prev_value": prev,
            "change": change,
            "change_pct": (
                round(change / prev * 100, 1) if change is not None and prev not in (None, 0) else None
            ),
        }

    lat = facts.get("operating")
    rank = None
    if lat:
        others = []
        for other_code, other in store.annual.items():
            if other_code == REPUBLIC_CODE:
                continue
            for point in reversed(other["operating"]["points"]):
                if point["value"] is not None:
                    if point["year"] == lat["year"]:
                        others.append(point["value"])
                    break
        if others:
            ordered = sorted(others, reverse=True)
            if lat["value"] in ordered:
                rank = ordered.index(lat["value"]) + 1

    name_en = store.region_names.get(code, code)
    return {
        "code": code,
        "name_en": name_en,
        "score": score,
        "score_year": year,
        "components": components,
        "metrics": {
            "operating_share": round(selected["activity"], 4),
            "new_per_registered": round(selected["renewal"], 4),
            "survival": None if selected["survival"] is None else round(selected["survival"], 4),
            "operating_2025": selected["operating"],
        },
        "facts": facts,
        "rank_operating": rank,
        "regions_count": len(metrics),
    }


def _sector_prompt_block(sector: dict | None, sector_score: int, matched_by: str | None) -> dict:
    if not sector:
        return {"matched": False, "reason": "No activity section matched the description"}
    block = {
        "matched_by": matched_by,
        "lexical_score": sector_score,
        "code": sector["code"],
        "name_en": sector["name_en"],
        "series": sector["series"],
        "share_of_operating_pct": sector.get("share_of_operating"),
        "rank_operating": sector.get("rank_operating"),
        "sections_count": sector.get("sections_count"),
    }
    return block


def _region_prompt_block(region: dict) -> dict:
    facts = {
        key: {"year": item["year"], "value": item["value"], "siat_id": item["siat_id"]}
        for key, item in region["facts"].items()
    }
    return {
        "code": region["code"],
        "name_en": region["name_en"],
        "score": region["score"],
        "score_year": region["score_year"],
        "components_pct": region["components"],
        "facts": facts,
        "rank_operating": region["rank_operating"],
        "regions_count": region["regions_count"],
    }


def _system_prompt() -> str:
    return (
        "You are the analytical assistant of Biznes Kompas, an explainer of Uzbekistan's "
        "official business-register statistics (SIAT). Rules you must never break:\n"
        "1. Use ONLY the numbers in the supplied context. Never invent, estimate or recall "
        "outside statistics. If something is unknown, say it is unknown.\n"
        "2. Do not claim causality from correlation; the register counts are not an "
        "activity survey and a rule change can move them.\n"
        "3. Reply with ONE valid JSON object only, no markdown, no extra text.\n"
        "4. Write all prose in the requested language. Keep official series ids when "
        "referring to data.\n"
        "5. Your score and commentary are model estimates, not official statistics."
    )


def _free_prompt(query: str, lang: str, region: dict, sector: dict | None, lexical_code: str | None) -> list[dict]:
    codes = [s["code"] for s in store.sectors.get("sector_operating", {}).get("sections", [])]
    section_names = [
        {"code": s["code"], "name_en": s["name_en"]}
        for s in store.sectors.get("sector_operating", {}).get("sections", [])
    ][:21]
    payload = {
        "task": "business_fit_free_check",
        "language": LANGS.get(lang, "English"),
        "business_description": query,
        "matched_activity_section": lexical_code,
        "region": _region_prompt_block(region),
        "sector": _sector_prompt_block(sector, 0, "keywords" if lexical_code else None),
        "activity_sections": section_names,
        "return_json_schema": {
            "sector_code": "one code from activity_sections A-U",
            "ai_score": "integer 0-100: how well this business type fits the supplied register data and market context (model estimate)",
            "summary": "2-3 sentences in the requested language: the single most relevant official fact(s) about the region/sector and one practical implication; no numbers that are not in context",
        },
    }
    return [
        {"role": "system", "content": _system_prompt()},
        {"role": "user", "content": json.dumps(payload, ensure_ascii=False)},
    ]


def _full_prompt(query: str, lang: str, region: dict, sector: dict | None, free_summary: str, lexical_code: str | None) -> list[dict]:
    payload = {
        "task": "business_full_analytics",
        "language": LANGS.get(lang, "English"),
        "business_description": query,
        "matched_activity_section": lexical_code,
        "free_check_summary": free_summary,
        "region": _region_prompt_block(region),
        "sector": _sector_prompt_block(sector, 0, "keywords" if lexical_code else None),
        "return_json_schema": {
            "headline": "one-sentence verdict in the requested language",
            "market": "2-4 sentences on the matched sector using supplied series 697/3374/3375 figures",
            "region": "2-4 sentences on the chosen region using supplied regional figures",
            "risks": ["2-4 concise risk points grounded in the supplied data"],
            "opportunities": ["2-4 concise opportunity points grounded in the supplied data"],
            "action_plan": ["3-5 concrete next steps"],
            "data_caveats": "1-2 sentences on what the data does not tell us (register counts vs real activity, missing regional sector data)",
        },
    }
    return [
        {"role": "system", "content": _system_prompt()},
        {"role": "user", "content": json.dumps(payload, ensure_ascii=False)},
    ]


def _validate_free(result: dict, fallback_code: str | None) -> dict:
    codes = {s["code"] for s in store.sectors.get("sector_operating", {}).get("sections", [])}
    code = str(result.get("sector_code", "")).strip().upper()
    if code not in codes:
        code = fallback_code
    score = result.get("ai_score")
    try:
        score = int(round(float(score)))
    except (TypeError, ValueError):
        score = None
    if score is not None:
        score = max(0, min(100, score))
    summary = result.get("summary")
    if not isinstance(summary, str) or not summary.strip():
        summary = None
    else:
        summary = summary.strip()[:1200]
    return {"sector_code": code, "ai_score": score, "summary": summary}


def _validate_full(result: dict) -> dict:
    def text(key: str, limit: int = 1400) -> str:
        value = result.get(key)
        if not isinstance(value, str) or not value.strip():
            return ""
        return value.strip()[:limit]

    def items(key: str, limit: int = 5) -> list[str]:
        value = result.get(key)
        if isinstance(value, str):
            value = [value]
        if not isinstance(value, list):
            return []
        out = []
        for item in value:
            if isinstance(item, str) and item.strip():
                out.append(item.strip()[:500])
            if len(out) >= limit:
                break
        return out

    return {
        "headline": text("headline", 400),
        "market": text("market"),
        "region": text("region"),
        "risks": items("risks"),
        "opportunities": items("opportunities"),
        "action_plan": items("action_plan"),
        "data_caveats": text("data_caveats", 700),
    }


def _unlock_code_ok(submitted: str | None) -> bool:
    import hmac

    if not submitted:
        return False
    expected = (os.environ.get("BK_DEMO_CODE") or "KOMPAS-2026").strip()
    if not expected:
        return False
    return hmac.compare_digest(str(submitted).strip(), expected)


def analyze(query: str, region_code: str, lang: str, unlock_code: str | None = None) -> dict:
    """Run the free check and, with a valid demo code, attach the full AI report."""
    query = " ".join(query.split())
    if lang not in LANGS:
        lang = "uz"

    lexical_code, sector_score, matched_terms = match_sector(query)
    if not lexical_code:
        # Try known section codes directly mentioned in the text ("G", "section G").
        for section in store.sectors.get("sector_operating", {}).get("sections", []):
            if re.search(rf"\b{section['code']}\b", query):
                lexical_code, sector_score, matched_terms = section["code"], 60, [section["code"]]
                break

    ai_info: dict = {"available": False, "score": None, "summary": None}
    ai_sector_code = None
    ai_summary = None
    ai_error = None

    # Preliminary sector block needs a code; AI may supply one when keywords miss.
    preliminary_region = _region_block(region_code, lang)
    if not preliminary_region:
        raise ValueError("unknown_region")
    preliminary_sector = _sector_figures(lexical_code, lang) if lexical_code else None

    try:
        free_raw = chat_json(
            _free_prompt(
                query, lang, preliminary_region, preliminary_sector, lexical_code
            ),
            max_tokens=600,
        )
        validated = _validate_free(free_raw, lexical_code)
        ai_sector_code = validated["sector_code"]
        ai_score = validated["ai_score"]
        ai_summary = validated["summary"]
        ai_info = {
            "available": True,
            "score": ai_score,
            "summary": ai_summary,
            "error": None,
        }
    except AiUnavailable:
        ai_error = "not_configured"
    except AiError:
        ai_error = "request_failed"
    if not ai_info["available"]:
        ai_info["error"] = ai_error

    # Choose sector: keyword match wins; AI classification fills a gap.
    if lexical_code:
        sector_code = lexical_code
        matched_by = "keywords"
        sector_score_final = sector_score
    elif ai_sector_code:
        sector_code = ai_sector_code
        matched_by = "ai"
        sector_score_final = None
    else:
        sector_code = None
        matched_by = None
        sector_score_final = None

    sector = _sector_figures(sector_code, lang) if sector_code else None
    region = preliminary_region

    components = {
        "sector": sector_score_final,
        "region": region["score"],
        "ai": ai_info["score"],
    }
    used = [key for key, value in components.items() if value is not None]
    overall = round(sum(components[k] for k in used) / len(used)) if used else None

    result = {
        "query": query,
        "lang": lang,
        "region": region,
        "sector": sector,
        "sector_match": {
            "matched_by": matched_by,
            "lexical_score": sector_score_final,
            "matched_terms": matched_terms if lexical_code else [],
        },
        "ai": ai_info,
        "similarity": {
            "score": overall,
            "max": 100,
            "components": components,
            "used": used,
            "weights": {key: ("equal" if key in used else "unavailable") for key in components},
            "is_official_statistic": False,
            "note": "Derived fit index: average of available component scores, not a SIAT figure.",
        },
        "unlocked": False,
        "full": None,
    }

    if unlock_code:
        if not _unlock_code_ok(unlock_code):
            raise PermissionError("invalid_unlock_code")
        if not ai_info["available"]:
            raise AiUnavailable("ai_unavailable")
        try:
            full_raw = chat_json(
                _full_prompt(query, lang, region, sector, ai_summary or "", sector_code),
                max_tokens=1400,
            )
        except AiUnavailable as exc:
            raise AiUnavailable("ai_unavailable") from exc
        except AiError as exc:
            raise RuntimeError("ai_request_failed") from exc
        result["unlocked"] = True
        result["full"] = _validate_full(full_raw)

    return result
