"""Minimal CORS for the static frontend on another host (e.g. Cloudflare Pages).

Allowed origins come from DJANGO_CORS_ORIGINS (comma-separated). An entry may
start with "https://*." to allow every subdomain, e.g. "https://*.pages.dev".
No extra dependency, so the backend stays Django-only.
"""
import os

from django.http import HttpResponse


def _patterns():
    raw = os.environ.get("DJANGO_CORS_ORIGINS", "")
    return [p.strip().rstrip("/") for p in raw.split(",") if p.strip()]


def _allowed(origin, patterns):
    for p in patterns:
        if p == origin:
            return True
        if p.startswith("https://*.") and origin.startswith("https://"):
            suffix = p[len("https://*") :]  # ".pages.dev"
            if origin.endswith(suffix) and len(origin) > len("https://") + len(suffix):
                return True
    return False


class CorsMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response
        self.patterns = _patterns()

    def __call__(self, request):
        origin = request.headers.get("Origin", "")
        ok = bool(origin) and _allowed(origin, self.patterns)
        if ok and request.method == "OPTIONS":
            response = HttpResponse(status=204)
        else:
            response = self.get_response(request)
        if ok:
            response["Access-Control-Allow-Origin"] = origin
            response["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
            response["Access-Control-Allow-Headers"] = "Content-Type, Accept"
            response["Access-Control-Max-Age"] = "86400"
            response["Vary"] = "Origin"
        return response
