"""Save a dated snapshot of OpenStreetMap places for the idea report's map.

The report's "Similar places nearby" map used to ask public Overpass servers
live, from the visitor's browser. Those free servers are often busy or broken,
so this script collects the places once and writes them into the site:

    python scripts/collect_osm_places.py

Output: frontend/public/places/tashkent.json with
  - date and source (OpenStreetMap contributors, ODbL),
  - the outline of each of the 12 Tashkent districts (Nominatim),
  - every place whose tags match a business type in backend/api/idea_report.py,
    as [tag, lat, lon, name, district_code].

Business types, their OSM tags and the district list are read from
backend/api/idea_report.py (TYPES and DISTRICTS), so there is one source of truth.
Counts from this file are "observed on OpenStreetMap", never official statistics.

Standard library only. Needs network access to nominatim.openstreetmap.org and
at least one public Overpass server.
"""
from __future__ import annotations

import ast
import datetime as dt
import json
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REPORT_PY = ROOT / "backend" / "api" / "idea_report.py"
OUT = ROOT / "frontend" / "public" / "places" / "tashkent.json"
UA = "biznes-kompas-snapshot/1.0 (one-off dataset build)"
NOMINATIM = "https://nominatim.openstreetmap.org/search"
OVERPASS = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.private.coffee/api/interpreter",
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
]


# OSM spells Bektemir "Бектимирский", so the Russian name finds a street-level object instead (20 Dec 2026).
QUERY_OVERRIDES = {"1726264": "Bektemir tumani, Toshkent"}


def literal(name: str):
    tree = ast.parse(REPORT_PY.read_text(encoding="utf-8"))
    for node in tree.body:
        if isinstance(node, ast.Assign) and getattr(node.targets[0], "id", None) == name:
            return ast.literal_eval(node.value)
    raise SystemExit(f"{name} not found in {REPORT_PY}")


def get_json(url: str, data: bytes | None = None, timeout: int = 60):
    req = urllib.request.Request(url, data=data, headers={"User-Agent": UA, "Accept-Language": "ru"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read().decode("utf-8"))


def outline(query: str) -> dict:
    q = urllib.parse.urlencode({"format": "jsonv2", "limit": 10, "polygon_geojson": 1, "polygon_threshold": 0.0003,
                                "countrycodes": "uz", "q": query})
    rows = get_json(f"{NOMINATIM}?{q}")
    time.sleep(1.1)  # Nominatim policy: at most one request a second
    # The first hit can be a street named after the district (seen for Bektemir): take the boundary relation.
    row = next((r for r in rows if r.get("osm_type") == "relation" and r.get("category") == "boundary"
                and r.get("place_rank") == 12), None)
    if row is None:
        raise SystemExit(f"Nominatim found no district boundary for {query!r}")
    gj = row["geojson"]
    if gj["type"] not in ("Polygon", "MultiPolygon"):
        raise SystemExit(f"No polygon for {query!r}")
    return {"osm_id": row["osm_id"], "centre": [round(float(row["lat"]), 5), round(float(row["lon"]), 5)],
            "geojson": round_coords(gj)}


def round_coords(gj: dict) -> dict:
    def r(x):
        return [r(y) for y in x] if isinstance(x[0], list) else [round(x[0], 5), round(x[1], 5)]
    return {"type": gj["type"], "coordinates": r(gj["coordinates"])}


def rings(gj: dict):
    polys = [gj["coordinates"]] if gj["type"] == "Polygon" else gj["coordinates"]
    for poly in polys:
        for ring in poly:
            yield ring


def inside(lon: float, lat: float, gj: dict) -> bool:
    """Even-odd rule over every ring, so holes count as outside."""
    hit = False
    for ring in rings(gj):
        j = len(ring) - 1
        for i in range(len(ring)):
            xi, yi = ring[i]
            xj, yj = ring[j]
            if (yi > lat) != (yj > lat) and lon < (xj - xi) * (lat - yi) / (yj - yi) + xi:
                hit = not hit
            j = i
    return hit


def overpass(query: str) -> dict:
    body = urllib.parse.urlencode({"data": query}).encode()
    last = None
    for attempt in range(6):
        for url in OVERPASS:
            try:
                js = get_json(url, body, timeout=200)
            except (urllib.error.URLError, TimeoutError, OSError, ValueError) as e:
                last = f"{url}: {e}"
                print("  ", last, file=sys.stderr)
                continue
            remark = js.get("remark", "")
            if not isinstance(js.get("elements"), list) or ("error" in remark.lower()) or ("no such file" in remark.lower()):
                last = f"{url}: remark {remark[:120]!r}"
                print("  ", last, file=sys.stderr)
                continue
            if not js["elements"]:
                last = f"{url}: empty answer"
                print("  ", last, file=sys.stderr)
                continue
            print(f"   answered by {url}", file=sys.stderr)
            return js
        wait = 20 * (attempt + 1)
        print(f"   no server answered, waiting {wait} s", file=sys.stderr)
        time.sleep(wait)
    raise SystemExit(f"No Overpass server answered. Last: {last}")


def main() -> None:
    types = literal("TYPES")
    districts = literal("DISTRICTS")
    tags = sorted({t for ty in types.values() for t in ty["osm"]})

    outlines = {}
    for code, d in districts.items():
        print(f"outline {d['en']}", file=sys.stderr)
        outlines[code] = outline(QUERY_OVERRIDES.get(code, f"{d['ru']}, Ташкент"))

    filters = "".join(f'nwr["{k}"="{v}"](area.a);' for k, v in (t.split("=", 1) for t in tags))
    places = []
    seen = set()
    for code, d in districts.items():
        print(f"places {d['en']}", file=sys.stderr)
        area = 3600000000 + int(outlines[code]["osm_id"])
        js = overpass(f"[out:json][timeout:180];area(id:{area})->.a;({filters});out center tags;")
        for e in js["elements"]:
            key = f"{e['type']}/{e['id']}"
            if key in seen:
                continue
            lat = e.get("lat", e.get("center", {}).get("lat"))
            lon = e.get("lon", e.get("center", {}).get("lon"))
            if lat is None or lon is None:
                continue
            tg = e.get("tags", {})
            tag = next((t for t in tags if tg.get(t.split("=", 1)[0]) == t.split("=", 1)[1]), None)
            if tag is None:
                continue
            # Area queries include places on the border of two districts; keep each in the one it lies in.
            home = code if inside(lon, lat, outlines[code]["geojson"]) else next(
                (c for c, o in outlines.items() if inside(lon, lat, o["geojson"])), code)
            seen.add(key)
            name = tg.get("name") or tg.get("name:uz") or tg.get("name:ru") or tg.get("name:en") or tg.get("brand")
            places.append([tag, round(lat, 5), round(lon, 5), name, home])
        time.sleep(2)

    today = dt.date.today().isoformat()
    OUT.parent.mkdir(parents=True, exist_ok=True)
    doc = {
        "date": today,
        "source": "OpenStreetMap contributors (ODbL 1.0), via Nominatim and the Overpass API",
        "licence": "https://www.openstreetmap.org/copyright",
        "note": "Observed on OpenStreetMap on the date above, not an official count. Volunteers fill the map in, so it misses places.",
        "tags": tags,
        "districts": {c: {"centre": o["centre"], "osm_relation": o["osm_id"], "outline": o["geojson"]} for c, o in outlines.items()},
        "places": places,
    }
    OUT.write_text(json.dumps(doc, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    by = {}
    for p in places:
        by[p[4]] = by.get(p[4], 0) + 1
    print(f"wrote {OUT} ({OUT.stat().st_size // 1024} KB): {len(places)} places", file=sys.stderr)
    for c, n in sorted(by.items(), key=lambda x: -x[1]):
        print(f"  {districts[c]['en']}: {n}", file=sys.stderr)


if __name__ == "__main__":
    main()
