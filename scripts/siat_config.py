"""Single source of truth for SIAT series ids, keys, codes and snapshot file names.

Imported by fetch_siat.py, build.py, build_page.py and check_data.py.
"""
from __future__ import annotations

from pathlib import Path

API_BASE = "https://api.siat.stat.uz"
USER_AGENT = "biznes-kompas-fetch/0.1"

# SOATO code of the whole republic; region codes are 4 digits, districts/cities 7.
REPUBLIC_CODE = "1700"
REGION_CODE_LENGTH = 4

# Annual regional series (stock on 1 January, or flow over the year).
REGISTERED = 257
OPERATING = 256
NEW = 259
INACTIVE = 3370
LIQUIDATED = 3371
ANNUAL_SERIES: dict[int, str] = {
    REGISTERED: "registered",
    OPERATING: "operating",
    NEW: "new",
    INACTIVE: "inactive",
    LIQUIDATED: "liquidated",
}

# Monthly national operating counts, without and with farms.
OPERATING_MONTHLY = 2138
OPERATING_MONTHLY_WITH_FARMS = 2148
MONTHLY_SERIES: dict[int, str] = {
    OPERATING_MONTHLY: "operating_monthly",
    OPERATING_MONTHLY_WITH_FARMS: "operating_monthly_with_farms",
}

# Annual national series by economic activity (ISIC sections A-U).
SECTOR_OPERATING = 697
SECTOR_INACTIVE = 3374
SECTOR_LIQUIDATED = 3375
SECTOR_SERIES: dict[int, str] = {
    SECTOR_OPERATING: "sector_operating",
    SECTOR_INACTIVE: "sector_inactive",
    SECTOR_LIQUIDATED: "sector_liquidated",
}

# District/city series (business entities only).
DISTRICT_OPERATING = 2044
DISTRICT_REGISTERED = 2046
DISTRICT_NEW = 2049
DISTRICT_SERIES: dict[int, str] = {
    DISTRICT_OPERATING: "operating_business_entities",
    DISTRICT_REGISTERED: "registered_business_entities",
    DISTRICT_NEW: "new_business_entities",
}
# Short names the page uses for the district series.
DISTRICT_SHORT_NAMES: dict[str, str] = {
    "operating_business_entities": "operating",
    "registered_business_entities": "registered",
    "new_business_entities": "new",
}

ALL_SERIES: dict[int, str] = {**ANNUAL_SERIES, **MONTHLY_SERIES, **DISTRICT_SERIES, **SECTOR_SERIES}

# Snapshot layout: <data>/siat/snapshot-YYYY-MM-DD/<files>
SIAT_DIR = "siat"
SNAPSHOT_PREFIX = "snapshot-"
ANNUAL_FILE = "annual_regional.json"
MONTHLY_FILE = "monthly_operating.json"
DISTRICT_FILE = "districts_{sid}.json"
SECTOR_FILE = "sectors_{sid}.json"
META_FILE = "meta_{sid}.json"

# Files under <data>/
CATALOG_FILE = "siat/catalog.json"
LOG_JSON = "definition-log.json"
LOG_MD = "definition-log.md"
REGIONAL_CSV = "siat/enterprise_counts_regional_annual.csv"
MONTHLY_CSV = "siat/operating_monthly_national.csv"
DISTRICTS_CSV = "siat/districts_annual.csv"
SECTORS_CSV = "siat/sectors_annual.csv"

# Logo inlined into the page, relative to the repo root (parent of the data dir).
LOGO_FILE = "logos/final/bk-mark-reversed.svg"


def latest_snapshot(data_dir: Path) -> Path:
    """Return the newest snapshot folder under <data_dir>/siat/."""
    snaps = sorted((data_dir / SIAT_DIR).glob(SNAPSHOT_PREFIX + "*"))
    if not snaps:
        raise SystemExit(f"no {SNAPSHOT_PREFIX}* folder under {data_dir / SIAT_DIR}")
    return snaps[-1]
