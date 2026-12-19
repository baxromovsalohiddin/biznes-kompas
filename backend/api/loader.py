"""Read the files in data/ once at startup and shape them for the API.

No database, no numbers computed beyond re-grouping: every value comes
from the snapshot CSVs or the JSON content files in data/.
"""
from __future__ import annotations

import csv
import json
from collections import defaultdict
from pathlib import Path

REPUBLIC_CODE = "1700"

ANNUAL_SERIES = {
    "registered": 257,
    "operating": 256,
    "inactive": 3370,
    "new": 259,
    "liquidated": 3371,
}

DISTRICT_SERIES = {
    "operating": 2044,
    "registered": 2046,
    "new": 2049,
}
DISTRICT_CSV_NAMES = {
    "operating": "operating_business_entities",
    "registered": "registered_business_entities",
    "new": "new_business_entities",
}

SECTOR_SERIES = {
    "sector_operating": 697,
    "sector_inactive": 3374,
    "sector_liquidated": 3375,
}


def _int_or_none(raw):
    if raw is None or raw.strip() == "":
        return None
    return int(raw)


def _read_csv(path: Path):
    with path.open(newline="", encoding="utf-8") as fh:
        return list(csv.DictReader(fh))


def _read_json(path: Path):
    with path.open(encoding="utf-8") as fh:
        return json.load(fh)


class DataStore:
    """In-memory copy of everything the API serves."""

    def __init__(self):
        self.loaded = False
        self.catalog = {}
        self.regions = []
        self.region_names = {}
        self.annual = {}
        self.monthly = {"series": {}, "points": []}
        self.districts = {}
        self.district_years = []
        self.changelog = {}
        self.reported_figures = None
        self.sectors = {}

    def load(self, data_dir):
        data_dir = Path(data_dir)
        siat_dir = data_dir / "siat"

        self.catalog = _read_json(siat_dir / "catalog.json")
        self._load_regional(siat_dir / "enterprise_counts_regional_annual.csv")
        self._load_monthly(siat_dir / "operating_monthly_national.csv")
        self._load_districts(siat_dir / "districts_annual.csv")
        self._load_sectors(siat_dir / "sectors_annual.csv")
        self.changelog = _read_json(data_dir / "definition-log.json")

        figures_path = data_dir / "reported-figures.json"
        self.reported_figures = _read_json(figures_path) if figures_path.exists() else None
        self.loaded = True

    def _load_regional(self, path):
        rows = _read_csv(path)
        regions = {}
        annual = defaultdict(lambda: defaultdict(dict))
        references = {}

        for row in rows:
            code = row["region_code"]
            name = row["region"]
            if code not in regions:
                regions[code] = {
                    "code": code,
                    "name_en": name,
                    "level": "republic" if code == REPUBLIC_CODE else "region",
                }
            series_key = row["series"]
            year = int(row["year"])
            annual[code][series_key][year] = _int_or_none(row["value"])
            references.setdefault(series_key, row["reference"])

        self.regions = sorted(
            regions.values(),
            key=lambda r: (r["code"] != REPUBLIC_CODE, r["code"]),
        )
        self.region_names = {r["code"]: r["name_en"] for r in self.regions}

        self.annual = {}
        for code, by_series in annual.items():
            out = {}
            for key, siat_id in ANNUAL_SERIES.items():
                points = [
                    {"year": year, "value": value}
                    for year, value in sorted(by_series.get(key, {}).items())
                ]
                out[key] = {
                    "siat_id": siat_id,
                    "reference": references.get(key, ""),
                    "points": points,
                }
            self.annual[code] = out

    def _load_monthly(self, path):
        points = []
        for row in _read_csv(path):
            year_part, month_part = row["month"].split("-M")
            month = f"{year_part}-{int(month_part):02d}"
            points.append(
                {
                    "month": month,
                    "as_of": f"{month}-01",
                    "operating_excl_farms": _int_or_none(row["operating_excl_farms"]),
                    "operating_incl_farms": _int_or_none(row["operating_incl_farms"]),
                    "farms_gap": _int_or_none(row["farms_gap"]),
                }
            )
        self.monthly = {
            "series": {"operating_excl_farms": 2138, "operating_incl_farms": 2148},
            "points": points,
        }

    def _load_districts(self, path):
        rows = _read_csv(path)
        district_names = {}
        values = defaultdict(lambda: defaultdict(dict))
        years = set()

        for row in rows:
            if row["level"] != "district_or_city":
                continue
            soato = row["soato"]
            year = int(row["year"])
            years.add(year)
            district_names[soato] = {
                "soato": soato,
                "name_en": row["name_en"],
                "name_uz": row["name_uz"],
                "region_code": row["region_code"],
            }
            key = next(k for k, v in DISTRICT_CSV_NAMES.items() if v == row["series"])
            values[row["region_code"]][year].setdefault(soato, {})[key] = _int_or_none(
                row["value"]
            )

        self.district_years = sorted(years)
        self.districts = {}
        for region_code, by_year in values.items():
            self.districts[region_code] = {}
            for year, by_soato in by_year.items():
                entries = []
                for soato in sorted(by_soato):
                    entry = {
                        "soato": soato,
                        "name_en": district_names[soato]["name_en"],
                        "name_uz": district_names[soato]["name_uz"],
                        "operating": by_soato[soato].get("operating"),
                        "registered": by_soato[soato].get("registered"),
                        "new": by_soato[soato].get("new"),
                    }
                    entries.append(entry)
                self.districts[region_code][year] = entries

    def _load_sectors(self, path):
        """National annual series by economic activity section (ISIC A-U)."""
        if not path.exists():
            self.sectors = {}
            return
        blocks = {}
        sections = {}
        years = defaultdict(set)
        for row in _read_csv(path):
            key = row["series"]
            if key not in SECTOR_SERIES:
                continue
            year = int(row["year"])
            years[key].add(year)
            block = blocks.setdefault(
                key,
                {
                    "key": key,
                    "siat_id": int(row["siat_id"]),
                    "indicator_code": row.get("indicator_code") or None,
                    "name_en": row.get("indicator_name_en") or None,
                    "last_modified": row.get("last_modified") or None,
                    "url": f"https://siat.stat.uz/data/{int(row['siat_id'])}/?lang=en",
                },
            )
            section_key = (key, row["section_code"])
            section = sections.setdefault(
                section_key,
                {
                    "code": row["section_code"],
                    "name_en": row.get("name_en", ""),
                    "name_uz": row.get("name_uz", ""),
                    "name_ru": row.get("name_ru", ""),
                    "values": {},
                },
            )
            section["values"][year] = _int_or_none(row["value"])

        out = {}
        for key, block in blocks.items():
            ordered = [
                section
                for (series_key, _), section in sorted(sections.items())
                if series_key == key
            ]
            out[key] = {
                **block,
                "years": sorted(years[key]),
                "sections": ordered,
            }
        self.sectors = out

    def latest_district_year(self):
        # Latest year with district operating data (2044).
        years = {
            year
            for by_year in self.districts.values()
            for year, entries in by_year.items()
            if any(e["operating"] is not None for e in entries)
        }
        return max(years) if years else None

    def meta(self):
        return {
            "source": self.catalog.get("source"),
            "license": self.catalog.get("license"),
            "snapshot_date": self.catalog.get("snapshot_date"),
            "series": self.catalog.get("series", []),
        }


store = DataStore()
