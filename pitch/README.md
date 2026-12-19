# Final presentation (Uzbek)

- `biznes-kompas-taqdimot.pptx`: 13 slides, Uzbek (Latin), speaker notes in Uzbek with timings (about 4 min 40 s).
- `biznes-kompas-taqdimot.pdf`: PDF copy (rendered with LibreOffice).
- `screenshots/`: real screenshots taken on 19 Dec 2026 from the running React app + Django API.
  - `01`–`04`: the current app, the IT startup budget planner (`frontend/src/App.tsx`, `/api/it-plan`), with 25,000 USD, web studio, 6 months, office in Yakkasaroy.
  - `05`–`06`: the first version (statistics explorer, now `LegacyApp.tsx`), taken from main at 58e8fb4.
  - `07`: real output of `research/data/tashkent/report.py` (sample cafe; command line, not in the app).
- `build_deck.js`: rebuilds the deck. Chart values are read from `data/siat/*.csv`. Run from the repo root with `pptxgenjs` installed: `node pitch/build_deck.js`.

## Structure

1. Title. 2–4. Part 1, statistics: three 2026 figures (BK-013), the February headline switch, the first-version app. 5–11. Part 2, the new business-start function: the problem, the working IT planner, its districts and estimate, what each planner input rests on, the Tashkent research data, the formulas, the sample cafe report. 12. Proven vs unproven. 13. Next steps.

## Checks behind the planner slide (slide 8)

| Planner input | Status | What we checked |
|---|---|---|
| Wage base 15,298,100 soum (`planner.py`) | confirmed | Equals SIAT 506, section J, 2025-Q4 year to date (15,298,086.3), national, excludes small business (`research/data/tashkent/wages_by_activity_national_quarterly.csv`) |
| USD rate 12,168.34 (CBU, 18 Dec 2026) | not checked | Cited in the app; not compared with cbu.uz |
| District office rents (`it_launchpad.py`) | assumption | No source in the code. HATA sample median for Yakkasaray is 20.84 USD/m² (14 listings, observed); the app uses 22 |
| Role multipliers, 8 m² per person, hardware, internet, accounting | assumption | Labelled "taxminiy" in the app |

## Where the other claims come from

| Slide | Claim | Status | Source |
|---|---|---|---|
| 2 | 474,899 / 601,276 / 678,323 match SIAT 2138 / 2148 / 2148 | confirmed (BK-013) | CLAUDE.md; `data/reported-figures.json` |
| 3 | Monthly 2138 vs 2148, 2026; releases of 1 Jan and 1 Feb 2026 | confirmed; Jan 2148 value data-quality (BK-010) | `data/siat/operating_monthly_national.csv`; BK-013, BK-010 |
| 5 | No open source for startup cost by business type; tools are scattered | our search, not exhaustive | `FORMULAS.md`, `Similar tools scan 2026-12-19.md` |
| 9 | Tashkent data cards | as labelled per card | `research/data/tashkent/README.md`, `manual_facts.csv`, `utility_tariffs_tashkent_business.csv`, `rent_*` |
| 10 | Formulas | derived; cited inputs labelled | `research/data/tashkent/FORMULAS.md`, `formulas.py` |
| 11 | Cafe results and matched measures | derived from example inputs; measures confirmed | `report.py`, `government_measures.csv` |

Not in the deck by decision: Bo'sh Joy, the Russian-business hypothesis.
