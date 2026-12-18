"""Inject snapshot data, catalog, change log, districts and logo into the page template.

Usage: python scripts/build_page.py [data_dir] [template] [out]
Defaults: data, scripts/page.tpl.html, site/index.html

The template holds placeholders __MARK__, __DATA__, __LOG__, __DIST__ and __CAT__.
"""
from __future__ import annotations

import argparse
import csv
import json
import re
from pathlib import Path
from typing import Any

import siat_config as cfg


def read_json(path: Path) -> Any:
    """Read a utf-8 JSON file."""
    return json.loads(path.read_text(encoding="utf-8"))


def to_script_json(obj: Any) -> str:
    """JSON safe to embed inside a <script> block (no closing-tag sequences)."""
    return json.dumps(obj, ensure_ascii=False).replace("</", "<\\/")


def load_logo(repo_root: Path) -> str:
    """The reversed logo mark as inline SVG, stripped of metadata and fixed size."""
    svg = (repo_root / cfg.LOGO_FILE).read_text(encoding="utf-8")
    svg = re.sub(r"<metadata.*?</metadata>", "", svg, flags=re.S)
    svg = re.sub(r' xmlns:c2pa="[^"]*"', "", svg)
    return re.sub(r'\swidth="64" height="64"', ' aria-hidden="true"', svg, count=1)


def parse_number(text: str) -> int | float:
    """Parse a CSV number, keeping whole values as int."""
    v = float(text)
    return int(v) if v.is_integer() else v


def load_districts(data_dir: Path) -> dict:
    """District/city rows from districts_annual.csv, shaped for the page.

    Returns {"years": [...], "series": {short_name: {soato: [value per year]}},
             "units": [[soato, region_code, name_en], ...]}.
    """
    with (data_dir / cfg.DISTRICTS_CSV).open(encoding="utf-8", newline="") as f:
        rows = [r for r in csv.DictReader(f) if r["level"] == "district_or_city"]
    years = sorted({int(r["year"]) for r in rows})
    units: dict[str, list] = {}
    series: dict[str, dict] = {short: {} for short in cfg.DISTRICT_SHORT_NAMES.values()}
    for r in rows:
        units.setdefault(r["soato"], [r["soato"], r["region_code"], r["name_en"]])
        values = series[cfg.DISTRICT_SHORT_NAMES[r["series"]]].setdefault(r["soato"], [None] * len(years))
        if r["value"] != "":
            values[years.index(int(r["year"]))] = parse_number(r["value"])
    return {"years": years, "series": series, "units": list(units.values())}


def render_page(data_dir: Path, template: Path) -> str:
    """Return the template with every placeholder filled."""
    snap = cfg.latest_snapshot(data_dir)
    html = template.read_text(encoding="utf-8")
    return (html.replace("__MARK__", load_logo(data_dir.parent))
                .replace("__DATA__", to_script_json(read_json(snap / cfg.ANNUAL_FILE)))
                .replace("__LOG__", to_script_json(read_json(data_dir / cfg.LOG_JSON)))
                .replace("__DIST__", to_script_json(load_districts(data_dir)))
                .replace("__CAT__", to_script_json(read_json(data_dir / cfg.CATALOG_FILE))))


def write_page(data_dir: Path, template: Path, out: Path) -> int:
    """Render the page to out (utf-8) and return its length in characters."""
    html = render_page(data_dir, template)
    out.write_text(html, encoding="utf-8")
    return len(html)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("data_dir", nargs="?", default="data", type=Path, help="default: data")
    parser.add_argument("template", nargs="?", default="scripts/page.tpl.html", type=Path,
                        help="default: scripts/page.tpl.html")
    parser.add_argument("out", nargs="?", default="site/index.html", type=Path, help="default: site/index.html")
    args = parser.parse_args()
    print(args.out, write_page(args.data_dir, args.template, args.out))


if __name__ == "__main__":
    main()
