# Final presentation (Uzbek)

- `biznes-kompas-taqdimot.pptx`: 11 slides, Uzbek (Latin), speaker notes in Uzbek with timings (about 4 min 30 s). The story is the idea-to-report tool: type the business you want, get a full sourced report.
- `biznes-kompas-taqdimot.pdf`: PDF copy (rendered with LibreOffice).
- `screenshots/`: real screenshots taken on 19 Dec 2026 from the running React app + Django API.
  - `01`–`04`: the current app, the IT startup budget planner (`frontend/src/App.tsx`, `/api/it-plan`), with 25,000 USD, web studio, 6 months, office in Yakkasaroy.
  - `05`–`06`: the first version (statistics explorer, now `LegacyApp.tsx`), taken from main at 58e8fb4; not used in the current deck.
  - `07`: real output of `research/data/tashkent/report.py` (sample cafe; command line, not in the app).
- `build_deck.js`: rebuilds the deck. Chart values are read from `data/siat/*.csv`. Run from the repo root with `pptxgenjs` installed: `node pitch/build_deck.js`.

## Structure

1. Title: type your business, get a full report. 2. The problem for a starter and the approach. 3–4. What works today: the IT planner (inputs, runway, 18 districts, estimate). 5. What a full report looks like: sample cafe report (command line, not on the site yet). 6. Tashkent research data. 7. Formulas. 8. What each planner input rests on. 9. Data trust: why every number carries a label (BK-013, change log). 10. Proven vs unproven. 11. Next steps.

Screenshots will be refreshed when the rebuilt website is merged; only screens that work are used.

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
| 9 | 474,899 / 601,276 / 678,323 match SIAT 2138 / 2148 / 2148 | confirmed (BK-013) | CLAUDE.md; `data/reported-figures.json` |
| 9 | Monthly 2138 vs 2148, 2026; releases of 1 Jan and 1 Feb 2026 | confirmed; Jan 2148 value data-quality (BK-010) | `data/siat/operating_monthly_national.csv`; BK-013, BK-010 |
| 2 | No open source for startup cost by business type; tools are scattered | our search, not exhaustive | `FORMULAS.md`, `Similar tools scan 2026-12-19.md` |
| 6 | Tashkent data cards | as labelled per card | `research/data/tashkent/README.md`, `manual_facts.csv`, `utility_tariffs_tashkent_business.csv`, `rent_*` |
| 7 | Formulas | derived; cited inputs labelled | `research/data/tashkent/FORMULAS.md`, `formulas.py` |
| 5 | Cafe results and matched measures | derived from example inputs; measures confirmed | `report.py`, `government_measures.csv` |

Not in the deck by decision: Bo'sh Joy, the Russian-business hypothesis.
