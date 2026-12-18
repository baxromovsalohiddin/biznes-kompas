"""Rebuild everything from the latest snapshot: CSVs + log, data checks, then the page.

Usage: python scripts/build_all.py [data_dir] [template] [out]
Defaults: data, scripts/page.tpl.html, site/index.html

Fetching a new snapshot stays a separate, explicit step (fetch_siat.py).
Stops before building the page if a data check fails.
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

import build
import build_page
import check_data


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("data_dir", nargs="?", default="data", type=Path, help="default: data")
    parser.add_argument("template", nargs="?", default="scripts/page.tpl.html", type=Path,
                        help="default: scripts/page.tpl.html")
    parser.add_argument("out", nargs="?", default="site/index.html", type=Path, help="default: site/index.html")
    args = parser.parse_args()

    print("[1/3] build:", "built from", build.build(args.data_dir).name)

    print("[2/3] check_data:")
    if not check_data.run_checks(args.data_dir):
        sys.exit("data checks failed; page not rebuilt")

    print("[3/3] build_page:", args.out, build_page.write_page(args.data_dir, args.template, args.out))


if __name__ == "__main__":
    main()
