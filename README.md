# Biznes Kompas

Biznes Kompas turns a business idea for Tashkent into a sourced cost report: startup budget, rent, wages, utilities, tax, registration, licences and the government support that fits, with every figure tagged by where it comes from (cited, derived, assumption, user input or unknown). It also explains Uzbekistan's official business-register statistics next to a public log of the definition and rule changes behind them. It has no company lookup.

**Live preview:** https://bk-preview-uz7k.pages.dev/ · Languages: Uzbek, Russian, English

The main page offers two budget workflows. Enter UZS to compare 13 illustrative business models, or choose an IFUT-2 activity and enter a budget. The default is Tashkent city. A location override covers 14 regions and 206 districts/cities. The automatic estimate is calculated locally in `frontend/src/budget.ts`. It assumes one shift, an owner draw, an initial deposit equal to one month of rent, and three months of fixed costs. Ranking rewards a runway near six months after the three-month minimum is met. Other eligible codes use broad sector assumptions. This is a cost comparison, not a prediction of demand or profitability. Run `cd frontend && node --experimental-strip-types tests/budget.mjs` to verify it.

The optional guide without a budget keeps the IFUT search and detailed Django report for supported Tashkent activities. The IT planner remains directly accessible at `?view=it-planner` without a header link.

The preview runs on Cloudflare Pages; the backend's Python report code runs in the browser through Pyodide.

POST /api/idea/report accepts `query` (free text in English, Uzbek or Russian), optional `type` and `district` (to override what the parser found; options at GET /api/idea/options) and optional `inputs` (area_m2, rent_month, rent_usd_m2, rent_zone, deposit_months, usd_to_soum, open_hours, open_days, posts, monthly_revenue, gross_margin, cash, fit_out, equipment, initial_stock, reserve_months, kwh, gas_m3, water_m3, waste_m3, legal_form). It returns a `headline` (startup and monthly cost) and 11 sections in this order: similar places nearby, rent, startup budget and runway, staff and wages, utilities, tax and legal form, registration steps and fees, licences and rules, support measures that fit, about the district, next steps. The "similar places nearby" map is filled in the visitor's browser from OpenStreetMap (Nominatim for the district outline, Overpass for places); its counts are tagged observed, not official. Every item is tagged cited, derived, assumption, user or unknown; unknown items have no value. Pass `lang` (`uz`, `ru` or `en`) to get the report in that language (`backend/api/idea_i18n.py`); figures and notes copied from laws and data files stay in English and carry `source_lang: "en"`. If neither `rent_month` nor `rent_usd_m2` is given, rent uses the district (or Tashkent) asking-rent median and those items carry `average: true`. POST /api/idea/compare with `type` and the same `inputs` runs the report for all 12 districts and returns one row each (open to everyone). Code: `backend/api/idea_report.py`; data and formulas: `research/data/tashkent/`.

POST /api/it-plan accepts budget, currency (USD or UZS), track (web, mobile, saas, ai, design, game, cloud, qa), months (1–24), teams (1–10), office (remote or district code) and optional advice (boolean). Monetary outputs are USD. The planner uses a fixed 2025 sector salary and 18 December 2026 exchange rate. Role weights and non-wage costs are assumptions in backend/api/planner.py and it_launchpad.py. No revenue, marketing or taxes are included.

Groq advice requires GROQ_API_KEY. BK_AI_PROVIDER defaults to groq. To add claude or gpt, supply a callable in planner.PROVIDERS that accepts chat messages and returns a dict with a tip string, raising AiError on failure. Empty adapters disable advice. Apply usage limits before public deployment.

## Run it

### Backend API (Django)
```
python3 -m pip install --user "django>=5,<6"   # or use a virtualenv with Django 5
python backend/manage.py runserver 127.0.0.1:8012
python backend/manage.py test                  # API tests
python backend/manage.py generate_fixtures     # one real response per endpoint -> backend/fixtures/
```
The API reads `data/` into memory at startup (no database): `/api/meta`, `/api/regions`, `/api/regions/<code>/annual`, `/api/regions/<code>/districts?year=2026`, `/api/national/monthly`, `/api/changelog`, `/api/reported-figures`, `/api/sectors`, and POST `/api/analyze`.

Optional environment for POST `/api/analyze` (all read at request time, never exposed to the frontend):
- `GROQ_API_KEY` — enables the Groq AI signal and full report; when unset, the free check still returns sector + region scores and marks AI unavailable.
- `GROQ_MODEL` (default `openai/gpt-oss-120b`), `GROQ_API_BASE` (default `https://api.groq.com/openai/v1`), `GROQ_TIMEOUT` (default `25`).
- `BK_DEMO_CODE` — demo unlock code for the full AI report (default `KOMPAS-2026`; change in deployment).

### Frontend web app (React + Vite)
```
cd frontend
npm install
npm run dev                            # http://127.0.0.1:5173, proxies /api to 127.0.0.1:8012
npm run build
npm run lint
```
Start the backend first. The app supports Uzbek / Russian / English, dark and light themes (persisted in `localStorage`) and one soum/USD switch for the whole site. The main page is the business-idea report; the IT planner is at `?view=it-planner`. The register statistics (charts, district table, change log) are on the static page `site/index.html`.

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
- `scripts/check_data.py` — integrity checks (regions sum to the republic, registered = operating + inactive, districts sum to their region, activity sections sum to republic annual totals); exits non-zero on failure.
- `scripts/build_page.py` — injects data, log, districts, catalog and logo into `scripts/page.tpl.html` → `site/index.html`.
- `scripts/build_all.py` — runs build, check_data and build_page in order; stops before the page if a check fails.

## Register data (SIAT)
- `data/siat/catalog.json` — the 7 core SIAT series: id, code, definition, unit, stock/flow reference date, years, geography, exclusions, identities, API endpoints.
- `data/siat/snapshot-2026-12-19/` (latest) and `snapshot-2026-11-28/` — raw pulls (republic + 14 regions; annual 2010–2026, monthly operating 2022-01 to 2026-12, or to 2026-11 in the older one).
- `data/siat/enterprise_counts_regional_annual.csv` — tidy long table (series, region, year, value).
- `data/siat/operating_monthly_national.csv` — operating with and without farms, plus the farm gap.
- `data/siat/districts_annual.csv` — district/city series 2044/2046/2049.
- `data/siat/sectors_annual.csv` — national activity sections A–U for series 697/3374/3375.
- `data/definition-log.json` / `.md` — public log of definition, rule and data-quality changes (BK-001 to BK-014).
- `scripts/fetch_siat.py` — fetcher for the live API (first full run 19 Dec 2026 from a laptop; cloud sandboxes cannot reach api.siat.stat.uz).
- `scripts/build.py` — snapshot → CSVs (incl. `siat/districts_annual.csv` when district files are present) + Markdown log. `scripts/build_page.py` + `page.tpl.html` → `site/index.html`.

## Checks run
- Regions sum exactly to the republic total for every series and year.
- Registered = operating + inactive, exactly, 2010–2026.
- Registered(t) + new(t) − liquidated(t) vs registered(t+1): residual under 1,400 in every year except 2023 (−3,378) and 2024 (+4,447).

## Next data steps
1. District charts/table and hosting are still to come; sector series 697/3374/3375 are national only (no regional breakdown in SIAT).
2. Confirm causes of BK-004 (2023 reclassification), BK-006 (2021 liquidations), BK-011 (Nov 2026 jump) with the Statistics Agency (registr@stat.uz).

## Data sources and credits

Every number in the app traces to a named source or is labelled as derived, an assumption or unknown. Derived scores and AI commentary are model estimates, not official statistics.

- **SIAT**, the open statistics portal of the Statistics Agency of Uzbekistan (https://siat.stat.uz), licence [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Business-register series, population, wages, prices and more; series ids are listed in `data/siat/catalog.json` and `research/data/tashkent/README.md`.
- **OpenStreetMap** data © OpenStreetMap contributors, [ODbL](https://www.openstreetmap.org/copyright), fetched through Nominatim and the Overpass API (`frontend/public/places/tashkent.json`). Map tiles © OpenStreetMap. Counts from OSM are observed, not official.
- **Laws and official texts:** lex.uz, stat.uz press releases, gov.uz; exchange rate from the Central Bank of Uzbekistan (cbu.uz).
- **Other published facts** (rent listings, fees, tariffs, support measures), each cited row by row in `research/data/tashkent/manual_facts.csv`, `government_measures.csv` and the other files there: hata.uz, buxgalter.uz, norma.uz, spot.uz, kun.uz and others.

Data from these sources stays under its own licence. The change log and its sources: `data/definition-log.md`.

## Working on this repo

Decisions are logged in `DECISIONS.md`; `CLAUDE.md` is the team's shared notes (read it first). Data pipeline: Python 3.9+, standard library only.
