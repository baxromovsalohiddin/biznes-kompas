"""IT startup scenarios. All internal amounts are USD, with no assumed revenue."""
import json
import os
from math import isfinite

from django.http import JsonResponse
from django.views.decorators.http import require_POST

from . import ai
from .it_launchpad import DISTRICT_OFFICE_RATES

from .idea_report import USD_TO_SOUM

RATE = USD_TO_SOUM["value"]  # one official rate for the whole site (CBU, 19 December 2026)
WAGE = 15298100  # stat.uz, 2025 information and communication
# Scenario estimates: roles and wage multipliers, hardware per seat, monthly services.
PROFILES = {
    "web": ([("Full-stack", 1), ("UI/UX", .75)], 900, 65, "Hosting va domen"),
    "mobile": ([("Flutter", 1.15), ("Backend", 1), ("QA", .7)], 1450, 130, "Test qurilmalari va ilova do‘konlari"),
    "saas": ([("Backend", 1.2), ("Frontend", 1), ("Product", .95)], 1100, 320, "Server, monitoring va CRM"),
    "ai": ([("ML engineer", 1.6), ("Data engineer", 1.35)], 2000, 750, "GPU va model API"),
    "design": ([("UI/UX", .85), ("Motion designer", .95)], 1550, 95, "Dizayn litsenziyalari"),
    "game": ([("Unity", 1.25), ("3D artist", 1), ("Game designer", .9)], 2200, 240, "O‘yin dvigateli va 3D resurslar"),
    "cloud": ([("DevOps", 1.45), ("Cloud engineer", 1.3)], 1250, 480, "Bulut va zaxira nusxalari"),
    "qa": ([("QA", .7), ("Automation QA", 1.05)], 850, 160, "Test muhiti va brauzerlar"),
}

# Register Claude and GPT adapters here when enabled. Each returns a JSON object.
PROVIDERS = {"groq": ai.chat_json, "claude": None, "gpt": None}


def estimate(p):
    key = p.get("track", "web")
    roles, device, service, label = PROFILES[key]
    months = p.get("months", 6)
    currency = p.get("currency", "USD")
    budget = float(p["budget"]) / {"USD": 1, "UZS": RATE}[currency]
    seats = p.get("teams", 1)
    if (not isfinite(budget) or not 0 < budget <= 1e8 or
            type(months) is not int or not 1 <= months <= 24 or
            type(seats) is not int or not 1 <= seats <= 10):
        raise ValueError
    districts = {d["code"]: [d["name_uz"], d["rent_usd_m2"]] for d in DISTRICT_OFFICE_RATES}
    office = p.get("office", "remote")
    rent = 0 if office == "remote" else districts[office][1]
    team = [[name, round(WAGE * factor / RATE, 2), factor] for name, factor in roles]
    count = len(team) * seats
    monthly = {
        "Ish haqi": round(sum(row[1] for row in team) * seats, 2),
        label: service * seats,
        "Internet va aloqa": 20 * count,
        "Buxgalteriya": 100,
        "Ofis ijarasi": rent * count * 8,
        "Kommunal xizmatlar": 30 * count if rent else 0,
    }
    initial = {"Texnika": device * count, "Ro‘yxatdan o‘tish zaxirasi": 120,
               "Mebel": 280 * count if rent else 0, "Depozit": monthly["Ofis ijarasi"] * 2}
    start = round(sum(initial.values()), 2)
    burn = round(sum(monthly.values()), 2)
    total = round(start + months * burn, 2)
    return dict(track=key, months=months, teams=seats, office=office, budget=round(budget, 6),
                team=team, count=count, monthly=monthly, initial=initial, start=start,
                burn=burn, total=total, balance=round(budget-total, 2),
                runway=max(0, (budget-start)/burn), rate=RATE, wage=WAGE, districts=districts)


@require_POST
def plan(request):
    try:
        data = json.loads(request.body)
        if not isinstance(data, dict):
            raise ValueError
        result = estimate(data)
    except (ValueError, TypeError, KeyError, OverflowError):
        return JsonResponse({"error": "Kiritilgan qiymatlarni tekshiring."}, status=400)
    provider = os.getenv("BK_AI_PROVIDER", "groq")
    adapter = PROVIDERS.get(provider)
    result["ai"] = bool(adapter and (provider != "groq" or ai.is_configured()))
    if data.get("advice") is True:
        if not result["ai"]:
            return JsonResponse({"error": "AI ulanmagan"}, status=503)
        try:
            reply = adapter([
                {"role": "system", "content": 'O‘zbek tilida faqat {"tip":"..."} JSON qaytar. IT smetasi bo‘yicha ikkita qisqa amaliy maslahat ber. Yangi raqam, soliq yoki huquqiy da’vo qo‘shma.'},
                {"role": "user", "content": json.dumps({k: v for k, v in result.items() if k != "districts"})},
            ])
            if not isinstance(reply.get("tip"), str) or not reply["tip"].strip():
                raise ai.AiError
            result["tip"] = reply["tip"]
        except (ai.AiError, ai.AiUnavailable):
            return JsonResponse({"error": "AI javob bermadi"}, status=502)
    # Compare identical teams and time horizons using the same cost model.
    def scenario(**changes):
        option = estimate({**data, **changes})
        return {key: option[key] for key in ("track", "office", "count", "start", "burn", "total", "balance", "runway")} | {
            "rent": option["monthly"]["Ofis ijarasi"]
        }

    result["places"] = sorted(
        [scenario(office=code) for code in ["remote", *result["districts"]]],
        key=lambda item: item["total"],
    )
    result["tracks"] = sorted(
        [scenario(track=key) for key in PROFILES], key=lambda item: item["total"]
    )
    return JsonResponse(result)
