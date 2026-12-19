"""Build tidy CSVs and the Markdown definition log from the latest SIAT snapshot.

Usage: python scripts/build.py [data_dir]      (default: data)

data_dir is the folder holding siat/ and definition-log.json. Writes:
  siat/enterprise_counts_regional_annual.csv
  siat/operating_monthly_national.csv
  siat/districts_annual.csv            (when districts_<id>.json files are in the snapshot)
  siat/sectors_annual.csv              (when sectors_<id>.json files are in the snapshot)
  definition-log.md
"""
from __future__ import annotations

import argparse
import csv
import json
from pathlib import Path
from typing import Any, Iterable

import siat_config as cfg


def read_json(path: Path) -> Any:
    """Read a utf-8 JSON file."""
    return json.loads(path.read_text(encoding="utf-8"))


def write_csv(path: Path, header: list[str], rows: Iterable[list]) -> None:
    """Write a CSV (utf-8, csv module's default \\r\\n line endings)."""
    with path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(header)
        writer.writerows(rows)


def regional_rows(annual: dict, catalog: dict[int, dict]) -> Iterable[list]:
    """Long rows (series, siat_id, region_code, region, year, value, reference)."""
    for sid, block in annual.items():
        series = catalog[int(sid)]
        for row in block["rows"]:
            for year, value in zip(block["years"], row[2:]):
                yield [series["key"], sid, row[0], row[1], year, value, series["reference"]]


def monthly_rows(monthly: dict) -> Iterable[list]:
    """National monthly operating counts without and with farms, plus the gap."""
    excl = dict(monthly[str(cfg.OPERATING_MONTHLY)]["national"])
    incl = dict(monthly[str(cfg.OPERATING_MONTHLY_WITH_FARMS)]["national"])
    for month in excl:
        yield [month, excl[month], incl[month], incl[month] - excl[month]]


def unit_level(code: str) -> str:
    """Classify a SOATO code as republic, region or district_or_city."""
    if code == cfg.REPUBLIC_CODE:
        return "republic"
    if len(code) == cfg.REGION_CODE_LENGTH:
        return "region"
    return "district_or_city"


def district_rows(files: list[Path]) -> Iterable[list]:
    """Long rows from districts_<id>.json files, skipping empty values."""
    for path in files:
        sid = int(path.stem.split("_")[1])
        for r in read_json(path):
            code = str(r.get("Code", ""))
            for year in sorted(k for k in r if k.isdigit()):
                if r[year] is not None:
                    yield [cfg.DISTRICT_SERIES.get(sid, sid), sid, code, unit_level(code),
                           code[:cfg.REGION_CODE_LENGTH], r.get("Klassifikator_en"),
                           r.get("Klassifikator"), year, round(r[year])]


def sector_rows(files: list[Path]) -> Iterable[list]:
    """Long rows for the national activity-section series (697, 3374, 3375)."""
    for path in files:
        block = read_json(path)
        sid = block["siat_id"]
        for section in block.get("sections", []):
            for year, value in sorted(section.get("values", {}).items()):
                yield [section.get("code", ""), section.get("name_en", ""),
                       section.get("name_uz", ""), section.get("name_ru", ""),
                       block.get("key", ""), sid, year, value,
                       block.get("name_en", ""), block.get("indicator_code") or "",
                       block.get("last_modified") or ""]


def log_markdown(log: dict) -> str:
    """Render definition-log.json as Markdown, entries sorted by effective date."""
    legend = "; ".join(f"**{k}** = {v}" for k, v in log["status_legend"].items())
    lines = [f"# {log['title']}", "",
             f"Updated {log['updated']}. Machine-readable copy: definition-log.json.", "",
             "Status: " + legend, ""]
    for e in sorted(log["entries"], key=lambda e: e["effective"]):
        lines += [f"## {e['id']} · {e['effective']} · {e['type']} ({e['status']})", "",
                  e["summary"], "",
                  f"**What it means for the numbers:** {e['effect']}", "",
                  f"Series: {', '.join(map(str, e['series']))}. Source: {e['source']}", ""]
    return "\n".join(lines)


def build(data_dir: Path) -> Path:
    """Write all derived files from the latest snapshot; return the snapshot used."""
    snap = cfg.latest_snapshot(data_dir)
    catalog = {s["siat_id"]: s for s in read_json(data_dir / cfg.CATALOG_FILE)["series"]}

    write_csv(data_dir / cfg.REGIONAL_CSV,
              ["series", "siat_id", "region_code", "region", "year", "value", "reference"],
              regional_rows(read_json(snap / cfg.ANNUAL_FILE), catalog))

    write_csv(data_dir / cfg.MONTHLY_CSV,
              ["month", "operating_excl_farms", "operating_incl_farms", "farms_gap"],
              monthly_rows(read_json(snap / cfg.MONTHLY_FILE)))

    district_files = sorted(snap.glob(cfg.DISTRICT_FILE.format(sid="*")))
    if district_files:
        write_csv(data_dir / cfg.DISTRICTS_CSV,
                  ["series", "siat_id", "soato", "level", "region_code", "name_en", "name_uz", "year", "value"],
                  district_rows(district_files))

    sector_files = sorted(snap.glob(cfg.SECTOR_FILE.format(sid="*")))
    if sector_files:
        write_csv(data_dir / cfg.SECTORS_CSV,
                  ["section_code", "name_en", "name_uz", "name_ru", "series", "siat_id",
                   "year", "value", "indicator_name_en", "indicator_code", "last_modified"],
                  sector_rows(sector_files))

    (data_dir / cfg.LOG_MD).write_text(log_markdown(read_json(data_dir / cfg.LOG_JSON)), encoding="utf-8")
    return snap


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("data_dir", nargs="?", default="data", type=Path,
                        help="folder holding siat/ and definition-log.json (default: data)")
    args = parser.parse_args()
    print("built from", build(args.data_dir).name)


if __name__ == "__main__":
    main()
