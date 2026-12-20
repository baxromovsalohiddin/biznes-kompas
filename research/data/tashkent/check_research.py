"""Checks for the Tashkent research files (standard library only).

Run: python research/data/tashkent/check_research.py
Exits non-zero if a file is malformed or a row breaks the labelling rules.
"""
import csv
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
STATUSES = {"confirmed", "reported", "observed", "derived", "unknown", "data-quality"}
KINDS = {"tax", "loan", "guarantee", "interest", "grant", "space", "rules", "obligation", "info", "other"}
WHERE = {"national", "tashkent_city", "outside_tashkent", "districts_cat4_5", "districts_cat5", "rural_remote",
         "special_zones", "listed_areas", "by_location"}
FILES = {
    "government_measures.csv": {"cols": 14, "status": 7, "source": 8},
    "manual_facts.csv": {"cols": 8, "status": 5, "source": 6},
}


def main() -> int:
    errors = []
    for name, spec in FILES.items():
        with open(os.path.join(HERE, name), newline="", encoding="utf-8") as f:
            rows = list(csv.reader(f))
        for i, row in enumerate(rows[1:], start=2):
            if len(row) != spec["cols"]:
                errors.append(f"{name}:{i}: {len(row)} fields, expected {spec['cols']}")
                continue
            if row[spec["status"]] not in STATUSES:
                errors.append(f"{name}:{i}: status '{row[spec['status']]}' not in {sorted(STATUSES)}")
            if name == "government_measures.csv" and row[11] not in {"yes", "no", "unclear"}:
                errors.append(f"{name}:{i}: tashkent_fit '{row[11]}' must be yes, no or unclear")
            if name == "government_measures.csv" and row[12] not in KINDS:
                errors.append(f"{name}:{i}: kind '{row[12]}' not in {sorted(KINDS)}")
            if name == "government_measures.csv" and row[13] not in WHERE:
                errors.append(f"{name}:{i}: where '{row[13]}' not in {sorted(WHERE)}")
            if name == "government_measures.csv" and not row[10]:
                errors.append(f"{name}:{i}: business_types is empty")
            if row[spec["status"]] != "unknown" and not row[spec["source"]].startswith("https://"):
                errors.append(f"{name}:{i}: missing https source")
        print(f"{name}: {len(rows) - 1} rows")
    for e in errors:
        print("FAIL", e)
    print("OK" if not errors else f"{len(errors)} problem(s)")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
