"""Pull the core SIAT enterprise series into a dated snapshot folder.

Usage: python scripts/fetch_siat.py [data_dir]      (default: data)

Writes <data_dir>/siat/snapshot-YYYY-MM-DD/ with annual_regional.json,
monthly_operating.json, districts_<id>.json and meta_<id>.json.

Endpoints were mapped on 2026-11-28 via a browser; first full run 2026-12-19
(cloud sandboxes cannot reach api.siat.stat.uz, so run it from a laptop).
Standard library only.
"""
from __future__ import annotations

import argparse
import datetime
import json
import urllib.request
from pathlib import Path
from typing import Any

import siat_config as cfg


def get_json(path: str) -> Any:
    """GET an API path (relative to API_BASE) and decode the JSON body."""
    req = urllib.request.Request(
        cfg.API_BASE + path,
        headers={"Accept": "application/json", "User-Agent": cfg.USER_AGENT},
    )
    with urllib.request.urlopen(req, timeout=60) as resp:
        return json.load(resp)


def merged(row: dict) -> dict:
    """Merge a table row's list of {period: value} dicts into one dict."""
    out: dict = {}
    for part in row.get("data") or []:
        out.update(part)
    return out


def write_json(path: Path, obj: Any, ascii_only: bool = True) -> None:
    """Write compact JSON as utf-8."""
    path.write_text(json.dumps(obj, ensure_ascii=ascii_only), encoding="utf-8")


def fetch_annual() -> dict:
    """Annual regional series: {sid: {"years": [...], "rows": [[code, name, *values]]}}."""
    annual = {}
    for sid in cfg.ANNUAL_SERIES:
        table = get_json(f"/sdmx/{sid}/table/")
        years = sorted(merged(table[0]))
        rows = []
        for r in table:
            values = merged(r)
            rows.append([r["code"], r["name_en"],
                         *[None if values.get(y) is None else round(values[y]) for y in years]])
        annual[str(sid)] = {"years": years, "rows": rows}
    return annual


def fetch_monthly() -> dict:
    """Monthly operating series: national [month, value] pairs plus the full regional rows."""
    monthly = {}
    for sid in cfg.MONTHLY_SERIES:
        table = get_json(f"/sdmx/{sid}/table/")
        national = merged(table[0])
        monthly[str(sid)] = {
            "national": [[m, round(national[m])] for m in sorted(national)],
            "regional_full": [[r["code"], r["name_en"], merged(r)] for r in table],
        }
    return monthly


def fetch_sectors() -> dict:
    """Annual national series by ISIC activity section, with multilingual names and metadata."""
    out = {}
    for sid in cfg.SECTOR_SERIES:
        table = get_json(f"/sdmx/{sid}/table/")
        meta_rows = fetch_download(sid)["metadata"]
        meta = {
            row["name_en"]: row
            for row in meta_rows
        }
        sections = []
        for r in table:
            values = merged(r)
            sections.append({
                "code": r["code"],
                "name_en": r.get("name_en", ""),
                "name_uz": r.get("name_uz", ""),
                "name_ru": r.get("name_ru", ""),
                "values": {
                    year: None if values[year] is None else round(values[year])
                    for year in sorted(values)
                },
            })
        out[str(sid)] = {
            "siat_id": sid,
            "key": cfg.SECTOR_SERIES[sid],
            "indicator_code": meta.get("Indicator identification number (code)", {}).get("value_en"),
            "name_en": meta.get("Indicator name", {}).get("value_en"),
            "name_uz": meta.get("Indicator name", {}).get("value_uz"),
            "name_ru": meta.get("Indicator name", {}).get("value_ru"),
            "last_modified": meta.get("Last modified date", {}).get("value_en"),
            "url": f"https://siat.stat.uz/data/{sid}/?lang=en",
            "sections": sections,
        }
    return out


def fetch_download(sid: int) -> dict:
    """Fetch a series' JSON download file (metadata + data) via its download pointer."""
    pointer = get_json(f"/sdmx/{sid}/table/download/?download_format=json")
    path = pointer["file"].replace(cfg.API_BASE, "").split("?")[0]
    return get_json(path)[0]


def fetch_snapshot(data_dir: Path) -> Path:
    """Fetch every series into today's snapshot folder and return its path."""
    snap = data_dir / cfg.SIAT_DIR / f"{cfg.SNAPSHOT_PREFIX}{datetime.date.today():%Y-%m-%d}"
    snap.mkdir(parents=True, exist_ok=True)
    write_json(snap / cfg.ANNUAL_FILE, fetch_annual())
    write_json(snap / cfg.MONTHLY_FILE, fetch_monthly())
    for sid in cfg.ALL_SERIES:
        if sid in cfg.SECTOR_SERIES:
            continue
        body = fetch_download(sid)
        write_json(snap / cfg.META_FILE.format(sid=sid), body["metadata"], ascii_only=False)
        if sid in cfg.DISTRICT_SERIES:
            write_json(snap / cfg.DISTRICT_FILE.format(sid=sid), body["data"], ascii_only=False)
    for sid, body in fetch_sectors().items():
        write_json(snap / cfg.SECTOR_FILE.format(sid=sid), body, ascii_only=False)
    return snap


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("data_dir", nargs="?", default="data", type=Path,
                        help="folder holding siat/ (default: data)")
    args = parser.parse_args()
    print("wrote", fetch_snapshot(args.data_dir))


if __name__ == "__main__":
    main()
