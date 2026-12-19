<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="logos/final/bk-lockup-inline-latin-reversed.svg">
    <img src="logos/final/bk-lockup-inline-latin.svg" alt="Biznes Kompas" width="420">
  </picture>
</p>

<p align="center">
  <b>Type your business. Get a full, sourced report for Tashkent.</b><br>
  <sub>Uzbek · Russian · English &nbsp;|&nbsp; Django + React &nbsp;|&nbsp; open data from SIAT (CC BY 4.0)</sub>
</p>

---

Biznes Kompas turns a one-line business idea, such as *"Chilonzorda kafe"* or *"Coffee shop in Chilanzar"*, into a 12-section report for that district of Tashkent: who lives there, how many firms exist, what rent, utilities, staff and taxes cost, what licences and registration are needed, which state support measures fit, and what is still unknown. Every line in the report says where it comes from. Numbers are either cited from an official or published source, derived by a shown formula, an assumption you can change, a value you entered, or marked **unknown**. Nothing is filled in to look complete.

<p align="center">
  <img src="pitch/screenshots/02-report-header.png" alt="Report header for a cafe in Chilanzar" width="760">
</p>

## Features

- **Idea-to-report.** Free-text input in English, Uzbek or Russian. A keyword parser picks one of 13 business types (cafe, restaurant, bakery, grocery, non-food shop, pharmacy, beauty salon, IT company, training centre, private clinic, hotel, car repair, small workshop) and one of Tashkent's 12 districts. Both can be overridden.
- **12 report sections.** District profile, rivals and firms, rent, utilities, staff and wages, startup budget and runway, tax and legal form, registration, licences, support measures, next steps, data warnings.
- **Your own numbers.** Enter area, rent (soum a month or USD per m²), revenue, margin, fit-out, equipment, stock, cash and usage; the report recalculates. If rent is left blank, the district (or Tashkent) median asking rent is used and labelled *average*.
- **Compare districts.** Runs the same idea across all 12 districts in one table.
- **Save and share.** Save reports on the device, copy a link, print to PDF.
- **Three languages.** The page and the report are in Uzbek, Russian and English. Text copied from laws and data files stays in its original English and is marked as source text.
- **Register explorer** (`?view=stats`). Uzbekistan's business-register statistics by region and district, next to a public change log (BK-001 to BK-014) of the definition and rule changes behind the numbers.
- **IT startup planner** (`?view=it-planner`). Budget, team and runway for an IT team in Tashkent.
- **Dark and light themes**, saved in the browser.

## Honesty labels

Every report item carries one tag:

| Tag | Meaning |
|---|---|
| `cited` | Taken from a named source (SIAT series id, law, tariff, listing sample) with a link |
| `derived` | Computed by a formula in `research/data/tashkent/formulas.py` from cited inputs |
| `assumption` | A default you can change (opening hours, staff posts, reserve months) |
| `user` | A value you entered |
| `unknown` | No public source found; no value is shown |

The change log uses its own status for each entry: **confirmed**, **reported**, **observed** or **data-quality**. The business-fit index and AI commentary in the register explorer are labelled as derived model estimates, never as official statistics.

## Data sources

- **SIAT**, the open statistics portal of the Statistics Agency of Uzbekistan ([siat.stat.uz](https://siat.stat.uz), licence CC BY 4.0): business register by region and district (series 256, 257, 259, 2044, 2046, 2049, 2138, 2148, 3370, 3371), activity sections (697, 3374, 3375, 2143), and Tashkent population, wages, employment, prices and CPI. Snapshot of 19 Dec 2026 in `data/siat/`; series list in `research/data/tashkent/README.md`.
- **Laws and resolutions** from lex.uz and reported sources (registration, licences, tax regimes, support measures), each row with its status and link in `research/data/tashkent/government_measures.csv` and `manual_facts.csv`.
- **Rent:** the Tashkent city minimum rent by zone (2026) and a sample of asking rents from public listings (19 Dec 2026).
- **Utility tariffs** for businesses in Tashkent.

## Run it

Requirements: Python 3.9+ with Django 5, Node.js 20.19+ (tested with Node 22).

**Backend** (Django JSON API, reads files into memory, no database):

```bash
python -m pip install "django>=5,<6"
python backend/manage.py runserver 127.0.0.1:8012
```

**Frontend** (React 19 + Vite + TypeScript; proxies `/api` to port 8012):

```bash
cd frontend
npm install
npm run dev        # http://127.0.0.1:5173
```

Open http://127.0.0.1:5173. Production build: `npm run build` writes static files to `frontend/dist/`.

**Optional environment** (server-side only, never sent to the browser):

| Variable | Use |
|---|---|
| `GROQ_API_KEY` | Enables AI commentary in the register explorer's business check and the IT planner. Without it, those features run without the AI part. |
| `GROQ_MODEL`, `GROQ_API_BASE`, `GROQ_TIMEOUT` | Groq settings (defaults in `backend/api/ai.py`) |
| `BK_DEMO_CODE` | Unlock code for the full AI business check (set your own in deployment) |
| `DJANGO_DEBUG`, `DJANGO_ALLOWED_HOSTS` | Standard Django deployment settings |

### Checks

```bash
python backend/manage.py test                        # API tests
python scripts/check_data.py                         # register data integrity
python research/data/tashkent/check_research.py      # Tashkent research files
cd frontend && npm run build                         # type-check and build
```

`check_data.py` verifies that regions sum to the republic, registered = operating + inactive, districts sum to their region, and activity sections sum to republic totals.

### Data pipeline

```bash
python scripts/fetch_siat.py    # optional: pull a new dated snapshot from api.siat.stat.uz
python scripts/build_all.py     # snapshot -> CSVs + definition-log.md, run checks, build site/index.html
```

Standard library only. `scripts/siat_config.py` is the single list of series ids and file names. The change log is edited in `data/definition-log.json`; `definition-log.md` is generated. `site/index.html` is a static fallback page built from the same data.

## API

| Endpoint | What it returns |
|---|---|
| `POST /api/idea/report` | The 12-section report. Body: `query`, optional `type`, `district`, `inputs`, `lang` (`uz`, `ru`, `en`) |
| `POST /api/idea/compare` | One summary row per district for a business type and inputs |
| `GET /api/idea/options` | Business types with their defaults, districts and example queries |
| `GET /api/meta`, `/api/regions`, `/api/regions/<code>/annual`, `/api/regions/<code>/districts`, `/api/national/monthly`, `/api/sectors` | Register statistics |
| `GET /api/changelog`, `/api/reported-figures` | Change log and the reported-figures decoder |
| `POST /api/analyze` | Business check (derived index, labelled as such) |
| `POST /api/it-plan`, `/api/it-launchpad` | IT planner |

## Repository layout

```
backend/           Django API (api/idea_report.py builds the report)
frontend/          React + Vite app (src/IdeaApp.tsx is the main page)
research/data/tashkent/
                   Tashkent data files, formulas.py, check_research.py, sources
data/              SIAT catalog, snapshots, tidy CSVs, change log
scripts/           data pipeline, checks, static page template
site/              built static fallback page
logos/final/       logo files (SVG)
pitch/             presentation (.pptx, .pdf) and the script that builds it
CLAUDE.md          team notes and rules
DECISIONS.md       decision log
```

## Limits

- **Tashkent only.** The report covers the 12 districts of Tashkent city; the register explorer covers all regions.
- **No rival counts per district.** SIAT publishes firms by activity only nationally; the report says so instead of guessing.
- **Startup costs are yours to enter.** No public source gives fit-out, equipment or stock costs by business type in Tashkent, so these stay unknown until entered.
- **Rent medians** come from a small listing sample and exist for only some districts; others fall back to the Tashkent median.
- **Official wages exclude small businesses**, so wage figures are a guide, not a quote.
- **Some report text stays in English** (copied from laws and data files) and is marked as source text.
- **Pro features have no payment.** The price is not set and every feature is open to everyone during the pilot. There are no paying users.
- **Not proven yet:** that users want this tool (no interviews or survey yet), and the causes of some register breaks (BK-004, BK-006, BK-011). These are open questions, not findings.
- The data snapshot is from 19 Dec 2026; refreshing it needs a machine that can reach `api.siat.stat.uz`.

## Presentation

The pitch deck (Uzbek, 14 slides) is in [`pitch/biznes-kompas-taqdimot.pdf`](pitch/biznes-kompas-taqdimot.pdf) ([.pptx](pitch/biznes-kompas-taqdimot.pptx)). Sources for each slide: [`pitch/README.md`](pitch/README.md).

## Licence and credits

Data: Statistics Agency of Uzbekistan, SIAT, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Laws: lex.uz. Code: private repository of the Biznes Kompas team.
