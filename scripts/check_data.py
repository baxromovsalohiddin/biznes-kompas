"""Integrity checks on the built CSVs. Exits non-zero if any check fails.

Usage: python scripts/check_data.py [data_dir]      (default: data)

Checks:
  1. Regions sum to the republic for every annual series and year.
  2. Registered = operating + inactive for every year (republic and each region).
  3. Districts and cities sum to their region for each district series and year.
  4. Activity-section series (697/3374/3375) sum to the republic annual series.
"""
from __future__ import annotations

import argparse
import csv
import sys
from collections import defaultdict
from pathlib import Path

import siat_config as cfg

MAX_SHOWN = 5  # failures listed per check


def read_csv(path: Path) -> list[dict]:
    """Read a utf-8 CSV into a list of dicts."""
    with path.open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def regional_values(data_dir: Path) -> dict[tuple[str, str, str], int]:
    """{(series_key, region_code, year): value} from the regional annual CSV, empty values skipped."""
    return {(r["series"], r["region_code"], r["year"]): int(r["value"])
            for r in read_csv(data_dir / cfg.REGIONAL_CSV) if r["value"] != ""}


def check_regions_sum(values: dict) -> list[str]:
    """Regions (every non-republic code) sum exactly to the republic."""
    totals: dict[tuple[str, str], int] = defaultdict(int)
    for (series, code, year), v in values.items():
        if code != cfg.REPUBLIC_CODE:
            totals[series, year] += v
    failures = []
    for (series, year), total in sorted(totals.items()):
        republic = values.get((series, cfg.REPUBLIC_CODE, year))
        if republic != total:
            failures.append(f"{series} {year}: regions {total} vs republic {republic}")
    return failures


def check_register_identity(values: dict) -> list[str]:
    """Registered = operating + inactive for every unit and year."""
    registered = cfg.ANNUAL_SERIES[cfg.REGISTERED]
    operating = cfg.ANNUAL_SERIES[cfg.OPERATING]
    inactive = cfg.ANNUAL_SERIES[cfg.INACTIVE]
    failures = []
    for (series, code, year), reg in sorted(values.items()):
        if series != registered:
            continue
        op, ina = values.get((operating, code, year)), values.get((inactive, code, year))
        if op is None or ina is None or op + ina != reg:
            failures.append(f"{code} {year}: registered {reg} vs operating {op} + inactive {ina}")
    return failures


def check_districts_sum(data_dir: Path) -> list[str]:
    """Districts and cities sum exactly to their region, per series and year."""
    region: dict[tuple[str, str, str], int] = {}
    totals: dict[tuple[str, str, str], int] = defaultdict(int)
    for r in read_csv(data_dir / cfg.DISTRICTS_CSV):
        key = (r["series"], r["region_code"], r["year"])
        if r["level"] == "region":
            region[key] = int(r["value"])
        elif r["level"] == "district_or_city":
            totals[key] += int(r["value"])
    failures = []
    for key in sorted(region.keys() | totals.keys()):
        if region.get(key) != totals.get(key):
            series, code, year = key
            failures.append(f"{series} {code} {year}: districts {totals.get(key)} vs region {region.get(key)}")
    return failures


def check_sectors_sum(data_dir: Path) -> tuple[list[str], int]:
    """Activity-section totals equal the republic annual series for every year they overlap."""
    path = data_dir / cfg.SECTORS_CSV
    if not path.exists():
        return ["sector CSV missing"], 0
    totals: dict[tuple[str, str], int] = defaultdict(int)
    for r in read_csv(path):
        totals[(r["series"], r["year"])] += int(r["value"] or 0)
    republic: dict[str, int] = {}
    for r in read_csv(data_dir / cfg.REGIONAL_CSV):
        if r["region_code"] == cfg.REPUBLIC_CODE and r["value"] != "":
            republic[f"{r['series']}:{r['year']}"] = int(r["value"])
    pairs = [
        ("sector_operating", "operating"),
        ("sector_inactive", "inactive"),
        ("sector_liquidated", "liquidated"),
    ]
    checked = 0
    failures = []
    for sector_key, annual_key in pairs:
        for (series, year), total in sorted(totals.items()):
            if series != sector_key:
                continue
            republic_value = republic.get(f"{annual_key}:{year}")
            if republic_value is None:
                continue
            checked += 1
            if republic_value != total:
                failures.append(f"{series} {year}: sections {total} vs republic {republic_value}")
    return failures, checked


def run_checks(data_dir: Path) -> bool:
    """Run every check, print a one-line summary for each, return True if all pass."""
    values = regional_values(data_dir)
    n_annual = len({(s, y) for s, _, y in values})
    n_years = len({(c, y) for s, c, y in values if s == cfg.ANNUAL_SERIES[cfg.REGISTERED]})
    n_dist = len({(r["series"], r["region_code"], r["year"])
                  for r in read_csv(data_dir / cfg.DISTRICTS_CSV) if r["level"] == "region"})
    sector_failures, n_sector = check_sectors_sum(data_dir)
    checks = [
        (f"regions sum to republic ({n_annual} series-years)", check_regions_sum(values)),
        (f"registered = operating + inactive ({n_years} unit-years)", check_register_identity(values)),
        (f"districts sum to region ({n_dist} series-region-years)", check_districts_sum(data_dir)),
        (f"sections sum to republic ({n_sector} series-years)", sector_failures),
    ]
    ok = True
    for label, failures in checks:
        print(f"{'PASS' if not failures else 'FAIL'}  {label}"
              + (f": {len(failures)} mismatches" if failures else ""))
        for line in failures[:MAX_SHOWN]:
            print("      " + line)
        ok = ok and not failures
    return ok


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("data_dir", nargs="?", default="data", type=Path, help="default: data")
    args = parser.parse_args()
    sys.exit(0 if run_checks(args.data_dir) else 1)


if __name__ == "__main__":
    main()
