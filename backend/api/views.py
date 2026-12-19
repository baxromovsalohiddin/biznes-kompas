from django.http import JsonResponse

from .loader import DISTRICT_SERIES, store


def _error(message, status):
    return JsonResponse({"error": message}, status=status)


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
