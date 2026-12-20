import json

from django.http import JsonResponse

from .ai import AiUnavailable
from .analysis import analyze
from .it_launchpad import DISTRICT_OFFICE_RATES, IT_ROLES, SOURCES, calculate_it_launchpad
from .loader import DISTRICT_SERIES, store


def _error(message, status, code=None):
    body = {"error": message}
    if code:
        body["code"] = code
    return JsonResponse(body, status=status)


def meta(request):
    return JsonResponse(store.meta())


def regions(request):
    return JsonResponse(store.regions, safe=False)


def region_annual(request, code):
    if code not in store.annual:
        return _error("unknown region code", 404)
    return JsonResponse(
        {
            "code": code,
            "name_en": store.region_names[code],
            "series": store.annual[code],
        }
    )


def national_monthly(request):
    return JsonResponse(store.monthly)


def region_districts(request, code):
    if code not in store.region_names:
        return _error("unknown region code", 404)

    raw_year = request.GET.get("year")
    if raw_year is None:
        year = store.latest_district_year()
    else:
        try:
            year = int(raw_year)
        except ValueError:
            return _error("invalid year", 400)

    entries = store.districts.get(code, {}).get(year)
    if entries is None:
        return _error("no data for this year", 404)

    return JsonResponse(
        {
            "region_code": code,
            "year": year,
            "series": DISTRICT_SERIES,
            "districts": entries,
        }
    )


def changelog(request):
    return JsonResponse(store.changelog)


def reported_figures(request):
    if store.reported_figures is None:
        return _error("reported figures not yet available", 404)
    return JsonResponse(store.reported_figures, safe=False)


def sectors(request):
    return JsonResponse(store.sectors)


def analyze_view(request):
    if request.method != "POST":
        return _error("method not allowed", 405, "method_not_allowed")
    try:
        payload = json.loads((request.body or b"{}").decode("utf-8"))
    except (ValueError, UnicodeDecodeError):
        return _error("invalid JSON body", 400, "invalid_json")
    if not isinstance(payload, dict):
        return _error("JSON body must be an object", 400, "invalid_json")

    query = payload.get("query")
    if not isinstance(query, str):
        return _error("query is required", 400, "invalid_query")
    query = " ".join(query.split())
    if len(query) < 2 or len(query) > 500:
        return _error("query must be 2-500 characters", 400, "invalid_query")

    region_code = payload.get("region_code")
    if not isinstance(region_code, str) or region_code not in store.region_names:
        return _error("unknown region code", 400, "unknown_region")
    if region_code == "1700":
        return _error("choose a region, not the republic", 400, "unknown_region")

    lang = payload.get("lang", "uz")
    if lang not in ("uz", "ru", "en"):
        lang = "uz"

    unlock_code = payload.get("unlock_code")
    if unlock_code is not None and not isinstance(unlock_code, str):
        return _error("unlock_code must be a string", 400, "invalid_unlock_code")
    if unlock_code is not None and not unlock_code.strip():
        unlock_code = None

    try:
        result = analyze(query, region_code, lang, unlock_code)
    except ValueError as exc:
        if str(exc) == "unknown_region":
            return _error("unknown region code", 400, "unknown_region")
        return _error("invalid request", 400, "invalid_request")
    except PermissionError:
        return _error("invalid unlock code", 403, "invalid_unlock_code")
    except AiUnavailable:
        return _error("AI is not available", 503, "ai_unavailable")
    except RuntimeError:
        return _error("AI request failed", 502, "ai_failed")
    return JsonResponse(result)


def it_launchpad_view(request):
    if request.method not in ("GET", "POST"):
        return _error("method not allowed", 405, "method_not_allowed")

    if request.method == "GET":
        res = calculate_it_launchpad(
            budget_input=25000.0,
            currency="USD",
            district_code="1726269",
            runway_months=6,
            lang="uz",
        )
        return JsonResponse(res)

    try:
        payload = json.loads((request.body or b"{}").decode("utf-8"))
    except (ValueError, UnicodeDecodeError):
        return _error("invalid JSON body", 400, "invalid_json")
    if not isinstance(payload, dict):
        return _error("JSON body must be an object", 400, "invalid_json")

    budget_raw = payload.get("budget", payload.get("budget_usd", 25000))
    try:
        budget = float(budget_raw)
        if budget <= 0 or budget > 100000000:
            return _error("budget must be a positive number", 400, "invalid_budget")
    except (ValueError, TypeError):
        return _error("budget must be a number", 400, "invalid_budget")

    currency = payload.get("currency", "USD")
    if not isinstance(currency, str) or currency.upper() not in ("USD", "UZS"):
        currency = "USD"

    district_code = payload.get("district_code")
    if district_code is not None and not isinstance(district_code, str):
        return _error("district_code must be a string", 400, "invalid_district_code")

    runway_months = payload.get("runway_months", 6)
    try:
        runway_months = int(runway_months)
    except (ValueError, TypeError):
        runway_months = 6

    target_market = payload.get("target_market", "local")
    if target_market not in ("local", "export"):
        target_market = "local"

    lang = payload.get("lang", "uz")
    if lang not in ("uz", "ru", "en"):
        lang = "uz"

    unlock_code = payload.get("unlock_code")
    if unlock_code is not None and not isinstance(unlock_code, str):
        return _error("unlock_code must be a string", 400, "invalid_unlock_code")
    if unlock_code is not None and not unlock_code.strip():
        unlock_code = None

    result = calculate_it_launchpad(
        budget_input=budget,
        currency=currency,
        district_code=district_code,
        runway_months=runway_months,
        target_market=target_market,
        unlock_code=unlock_code,
        lang=lang,
    )

    return JsonResponse(result)


def idea_options(request):
    from .idea_report import options
    return JsonResponse(options())


def idea_benefits_view(request):
    from .idea_report import benefits
    lang = request.GET.get("lang")
    return JsonResponse(benefits(lang if lang in ("en", "uz", "ru") else "en"))


def idea_report_view(request):
    from .idea_report import build_report
    if request.method != "POST":
        return _error("method not allowed", 405, "method_not_allowed")
    try:
        payload = json.loads((request.body or b"{}").decode("utf-8"))
    except (ValueError, UnicodeDecodeError):
        return _error("invalid JSON body", 400, "invalid_json")
    if not isinstance(payload, dict):
        return _error("JSON body must be an object", 400, "invalid_json")
    query = payload.get("query", "")
    if not isinstance(query, str) or len(query) > 300:
        return _error("query must be text up to 300 characters", 400, "invalid_query")
    type_key = payload.get("type")
    district = payload.get("district")
    inputs = payload.get("inputs") or {}
    if not isinstance(inputs, dict):
        return _error("inputs must be an object", 400, "invalid_inputs")
    if not query.strip() and not type_key:
        return _error("type a business idea", 400, "invalid_query")
    try:
        result = build_report(query.strip(), type_key if isinstance(type_key, str) else None,
                              district if isinstance(district, str) else None, inputs,
                              payload.get("lang") if payload.get("lang") in ("en", "uz", "ru") else "en")
    except ValueError as exc:
        return _error(f"invalid input: {exc}", 400, "invalid_inputs")
    return JsonResponse(result)


def idea_compare_view(request):
    from .idea_report import compare_districts
    if request.method != "POST":
        return _error("method not allowed", 405, "method_not_allowed")
    try:
        payload = json.loads((request.body or b"{}").decode("utf-8"))
    except (ValueError, UnicodeDecodeError):
        return _error("invalid JSON body", 400, "invalid_json")
    if not isinstance(payload, dict) or not isinstance(payload.get("inputs") or {}, dict):
        return _error("JSON body must be an object", 400, "invalid_json")
    try:
        return JsonResponse(compare_districts(payload.get("type"), payload.get("inputs") or {}))
    except ValueError as exc:
        return _error(f"invalid input: {exc}", 400, "invalid_inputs")
