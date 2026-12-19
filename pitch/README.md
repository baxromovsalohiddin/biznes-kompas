# Final presentation (Uzbek)

- `biznes-kompas-taqdimot.pptx`: 14 slides, Uzbek (Latin), speaker notes in Uzbek with timings (about 4 min 55 s). The story: type the business you want on the website, get a full sourced report.
- `biznes-kompas-taqdimot.pdf`: PDF copy (rendered with LibreOffice).
- `screenshots/`: real screenshots of the idea-to-report site from PR 24 (branch `claude/project-thread-jqa5u2`), run locally on 19 Dec 2026 with Django + Vite, page language Uzbek, query "Chilonzorda kafe". Slides 5's inputs (90 mn soum sales, 60% margin, 150 mn fit-out, 120 mn equipment, 30 mn stock, 3 months reserve, 1,200 kWh, 170 m³ gas, 60 m³ water, 4 m³ waste) are example inputs, not data about a real business.
- `screenshots/10-*` to `13-*`: from PR 24 commit a4d52a1 (rent average, mobile view in Uzbek, Pro district comparison, Plans), taken 19 Dec 2026. They show Yakkasaray and English page text; the mobile shot is Uzbek.
- Colours and logo follow the site (ink `#0e0e10`, bone `#f4f1ea`, gold `#c9a86a`) and the redrawn logo in `logos/final` (19 Dec 2026). Slide text stays Arial/Calibri so the .pptx looks the same on any laptop. Site screenshots updated for the new logo: `01-report-search.png` retaken; in `10`–`13` only the header mark changed, so the new mark (`frontend/src/assets/bk-mark-reversed.svg`, rendered at the same size) was placed over the old one; the other screenshots have no header.
- `build_deck.js`: rebuilds the deck. Chart values are read from `data/siat/*.csv`. Run from the repo root with `pptxgenjs` installed: `node pitch/build_deck.js`.

## Structure

1. Title. 2. The problem and the approach. 3. Type "Chilonzorda kafe", get a 12-section report. 4. Every row has a source (district profile, rivals; rivals per district unknown). 5. Enter your numbers, the report recalculates. 6. Budget line by line and matching support measures. 7. What is missing, as the report itself says. 8. Rent left blank: the district average is used and tagged AVERAGE; save, copy link and PDF on a phone. 9. Free report and Pro (12-district comparison, save on device, PDF): price not set, payment not built, open to everyone in the pilot, team workspace only planned. 10. Tashkent research data. 11. Formulas. 12. Data trust: why every number carries a label (BK-013, change log). 13. Proven vs unproven. 14. Next steps.

## Checked

- PR 24 branch: `python backend/manage.py test api` → 35 tests OK (1 skipped); `scripts/check_data.py` passes. 19 Dec 2026.
- Known gaps shown on slide 7: report in Uzbek, Russian and English but some values and source text still in English (the report tags them), no rival counts per district, some inputs blank until entered, rent medians for 5 districts only, exchange rate 12,168.34 not re-checked against cbu.uz.

## Where the other claims come from

| Slide | Claim | Status | Source |
|---|---|---|---|
| 2 | No open source for startup cost by business type; tools are scattered | our search, not exhaustive | `research/data/tashkent/FORMULAS.md`, `Similar tools scan 2026-12-19.md` |
| 3–7 | Report values | as tagged in the report (cited, derived, assumption, user, unknown) | `backend/api/idea_report.py` on PR 24 |
| 8 | Yakkasaray rent 20.84 USD/m² (median of 14 HATA listings, 19 Dec 2026), 12,679,410 soum for 50 m² | observed (asking prices); derived | rent row in the report, PR 24 a4d52a1 |
| 9 | Free / Pro plans | as built; no price, no payment, no paying users | Plans section, PR 24 a4d52a1 |
| 10 | Tashkent data cards | as labelled per card | `research/data/tashkent/README.md`, `manual_facts.csv`, `utility_tariffs_tashkent_business.csv`, `rent_*` |
| 11 | Formulas | derived; cited inputs labelled | `FORMULAS.md`, `formulas.py` |
| 12 | 474,899 / 601,276 / 678,323; Feb 2026 headline switch | confirmed (BK-013) | `data/reported-figures.json`, `data/siat/operating_monthly_national.csv` |

Not in the deck by decision: Bo'sh Joy, the Russian-business hypothesis.
