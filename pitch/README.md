# Final presentation (Uzbek)

- `biznes-kompas-taqdimot.pptx`: 10 slides, Uzbek (Latin), speaker notes in Uzbek with timings (about 4 min 20 s).
- `biznes-kompas-taqdimot.pdf`: PDF copy (rendered with LibreOffice).
- `screenshots/`: real screenshots of the running React app + Django API on 19 Dec 2026 (uz UI, SIAT snapshot 2026-12-19), and the real output of `research/data/tashkent/report.py`.
- `build_deck.js`: rebuilds the deck. Chart values are read from `data/siat/*.csv`, not typed in. Run from the repo root with `pptxgenjs` installed: `node pitch/build_deck.js`.

## Where each claim comes from

| Slide | Claim | Status | Source |
|---|---|---|---|
| 2 | 474,899 / 601,276 / 678,323 match SIAT 2138 / 2148 / 2148 | confirmed (BK-013) | CLAUDE.md problem 1; `data/reported-figures.json` |
| 3 | Monthly 2138 vs 2148, 2026; 1 Jan release 474.9k without farms, 1 Feb 572,666 with 90,313 farms | confirmed; Jan 2148 value data-quality (BK-010) | `data/siat/operating_monthly_national.csv`; BK-013, BK-010 |
| 4 | Liquidations 2010–2025; Mar 2023 −76,325; 2025 142,811 vs 37,708; Nov 2026 +30,443 | observed / reported / observed | SIAT 3371, 2138; BK-004, BK-006, BK-007, BK-011 |
| 6 | Republic 671,664 = 474,899 + 196,765; Tashkent city 2025: 19,180 new, 26,373 liquidated | confirmed (SIAT data) | SIAT 257, 256, 3370, 259, 3371 via the app |
| 8 | Proven vs unproven list | as labelled | CLAUDE.md "Still not proven"; `Similar tools scan 2026-12-19.md` |
| 9 | Tashkent data, formulas, sample report | roadmap; sample inputs are examples, results derived | `research/data/tashkent/README.md`, `FORMULAS.md`, `report.py` |

Not in the deck by decision: Bo'sh Joy, the Russian-business hypothesis.
