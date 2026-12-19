# Biznes Kompas

An explainer of Uzbekistan's business-register statistics by region and district, for journalists and researchers. It has a public log of definition changes and no company lookup.

## Run it

### Backend API (Django)
```
python3 -m pip install --user "django>=5,<6"   # or use a virtualenv with Django 5
python backend/manage.py runserver 127.0.0.1:8000
python backend/manage.py test                  # API tests
python backend/manage.py generate_fixtures     # one real response per endpoint -> backend/fixtures/
```
The API reads `data/` into memory at startup (no database): `/api/meta`, `/api/regions`, `/api/regions/<code>/annual`, `/api/regions/<code>/districts?year=2026`, `/api/national/monthly`, `/api/changelog`, `/api/reported-figures`. Contract in `PLAN.md` section 2.

### Frontend web app (React + Vite)
```
cd frontend
npm install
npm run dev                            # http://127.0.0.1:5173, proxies /api to 127.0.0.1:8000
npm run build
npm run lint
```
Start the backend first. The app supports Uzbek / Russian / English, shows the headline operating counts, reported figures, regional annual and flow charts, and the full change log. Details in `frontend/README.md`.

### Static page and data scripts
```
python scripts/fetch_siat.py           # optional: pull a new dated snapshot from api.siat.stat.uz
python scripts/build_all.py            # snapshot -> CSVs + definition-log.md, run data checks, build site/index.html
```
Python 3.9+, standard library only. Every script takes the data folder as its first argument (default `data`); `build_page.py` and `build_all.py` also take the template and output paths (defaults `scripts/page.tpl.html`, `site/index.html`), so the old form `python scripts/build_page.py data scripts/page.tpl.html site/index.html` still works.

Scripts:
- `scripts/siat_config.py` — single source of truth: API base URL, series ids and keys, republic code, snapshot and output file names.
- `scripts/fetch_siat.py` — fetches a dated snapshot (kept as a separate, explicit step).
- `scripts/build.py` — snapshot → tidy CSVs + Markdown change log.
- `scripts/check_data.py` — integrity checks (regions sum to the republic, registered = operating + inactive, districts sum to their region); exits non-zero on failure.
- `scripts/build_page.py` — injects data, log, districts, catalog and logo into `scripts/page.tpl.html` → `site/index.html`.
- `scripts/build_all.py` — runs build, check_data and build_page in order; stops before the page if a check fails.

## Data foundation (first move, 28 Nov 2026)

## What is here
- `data/siat/catalog.json` — the 7 core SIAT series: id, code, definition, unit, stock/flow reference date, years, geography, exclusions, identities, API endpoints.
- `data/siat/snapshot-2026-12-19/` (latest) and `snapshot-2026-11-28/` — raw pulls (republic + 14 regions; annual 2010–2026, monthly operating 2022-01 to 2026-12, or to 2026-11 in the older one).
- `data/siat/enterprise_counts_regional_annual.csv` — tidy long table (series, region, year, value).
- `data/siat/operating_monthly_national.csv` — operating with and without farms, plus the farm gap.
- `data/definition-log.json` / `.md` — public log of definition, rule and data-quality changes (BK-001 to BK-012).
- `scripts/fetch_siat.py` — fetcher for the live API (first full run 19 Dec 2026 from a laptop; cloud sandboxes cannot reach api.siat.stat.uz).
- `scripts/build.py` — snapshot → CSVs (incl. `siat/districts_annual.csv` when district files are present) + Markdown log. `scripts/build_page.py` + `page.tpl.html` → `site/index.html`.

## Checks run
- Regions sum exactly to the republic total for every series and year.
- Registered = operating + inactive, exactly, 2010–2026.
- Registered(t) + new(t) − liquidated(t) vs registered(t+1): residual under 1,400 in every year except 2023 (−3,378) and 2024 (+4,447).

## Next data steps
1. District series 2044/2046/2049 (221 units, SOATO codes, 2016/17–2026) — the download file already holds them.
2. Sector series 697, 3374, 3375.
3. Confirm causes of BK-004 (2023 reclassification), BK-006 (2021 liquidations), BK-011 (Nov 2026 jump) with the Statistics Agency (registr@stat.uz).

## Where the code lives
This private GitHub repo (`baxromovsalohiddin/biznes-kompas`). A weekly GitHub Action (`fetch_siat.py` → `build_all.py`, committing a dated snapshot) and public hosting are still ideas, not set up. See `DECISIONS.md`.

Working with Claude on this repo: read `CLAUDE.md` first.
