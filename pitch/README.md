# Final presentation (Uzbek)

- `biznes-kompas-taqdimot.pptx`: 12 slides, Uzbek (Latin), speaker notes in Uzbek with timings (about 4 min 40 s). The story: type the business you want on the website, get a full sourced report.
- `biznes-kompas-taqdimot.pdf`: PDF copy (rendered with LibreOffice).
- `screenshots/`: real screenshots of the idea-to-report site from PR 24 (branch `claude/project-thread-jqa5u2`), run locally on 19 Dec 2026 with Django + Vite, page language Uzbek, query "Chilonzorda kafe". Slides 5's inputs (90 mn soum sales, 60% margin, 150 mn fit-out, 120 mn equipment, 30 mn stock, 3 months reserve, 1,200 kWh, 170 m³ gas, 60 m³ water, 4 m³ waste) are example inputs, not data about a real business.
- `build_deck.js`: rebuilds the deck. Chart values are read from `data/siat/*.csv`. Run from the repo root with `pptxgenjs` installed: `node pitch/build_deck.js`.

## Structure

1. Title. 2. The problem and the approach. 3. Type "Chilonzorda kafe", get a 12-section report. 4. Every row has a source (district profile, rivals; rivals per district unknown). 5. Enter your numbers, the report recalculates. 6. Budget line by line and matching support measures. 7. What is missing, as the report itself says. 8. Tashkent research data. 9. Formulas. 10. Data trust: why every number carries a label (BK-013, change log). 11. Proven vs unproven. 12. Next steps.

## Checked

- PR 24 branch: `python backend/manage.py test api` → 35 tests OK (1 skipped); `scripts/check_data.py` passes. 19 Dec 2026.
- Known gaps shown on slide 7: report text English only (page chrome and section titles in Uzbek), no rival counts per district, some inputs blank until entered, rent medians for 5 districts only, exchange rate 12,168.34 not re-checked against cbu.uz.

## Where the other claims come from

| Slide | Claim | Status | Source |
|---|---|---|---|
| 2 | No open source for startup cost by business type; tools are scattered | our search, not exhaustive | `research/data/tashkent/FORMULAS.md`, `Similar tools scan 2026-12-19.md` |
| 3–7 | Report values | as tagged in the report (cited, derived, assumption, user, unknown) | `backend/api/idea_report.py` on PR 24 |
| 8 | Tashkent data cards | as labelled per card | `research/data/tashkent/README.md`, `manual_facts.csv`, `utility_tariffs_tashkent_business.csv`, `rent_*` |
| 9 | Formulas | derived; cited inputs labelled | `FORMULAS.md`, `formulas.py` |
| 10 | 474,899 / 601,276 / 678,323; Feb 2026 headline switch | confirmed (BK-013) | `data/reported-figures.json`, `data/siat/operating_monthly_national.csv` |

Not in the deck by decision: Bo'sh Joy, the Russian-business hypothesis.
