# Final pitch (Uzbek), Team Newgen, 20 Dec 2026

The event rules: PPTX, no embedded video, 3 minutes of pitch plus 2 minutes of questions, in Uzbek or Russian.

- `biznes-kompas-taqdimot.pptx`: 7 slides in Uzbek (Latin), dark site colours, speaker notes timed to 3:00. Live URL and QR code on slides 1 and 7.
- `nutq.md`: the speech, word for word, conversational Uzbek with timings, plus a short Russian version.
- `hakamlar-savol-javob.md`: likely jury questions with short honest answers in Uzbek, kept apart from the deck.
- `screenshots-2026-12-20/`: screenshots of the live site https://bk-preview-uz7k.pages.dev/ taken 20 Dec 2026 (Uzbek, "Chilonzorda kafe", budget 100 mln soum).
- `assets/qr-live-site.png`: QR code for https://bk-preview-uz7k.pages.dev/.
- `build_deck.js`: rebuilds the deck. Run from the repo root with `pptxgenjs` installed: `node pitch/build_deck.js`.
- `screenshots/`: screenshots of the 19 Dec 2026 version, kept for reference; the current deck does not use them. The PDF copy was dropped (only PPTX is submitted).

## Slides

1. Title, Team Newgen, QR. 2. The problem: answers are scattered; the official headline changed without notice (BK-013). 3. Type "Chilonzorda kafe": cost sentence, rent question, labels. 4. Map of similar places. 5. Benefits that fit. 6. Budget start and 12-district comparison; open data and tech. 7. Proven vs not yet proven, next step, QR.

## Where the numbers come from

| Slide | Claim | Status | Source |
|---|---|---|---|
| 2 | 474.9 thousand (1 Jan release, farms excluded), 572.7 thousand (1 Feb release, farms included, no note) | confirmed | stat.uz releases, BK-013 |
| 3 | at least 23.2 mn soum up front, 47.4 mn soum a month before utilities | derived | live report, Chilanzar cafe, 20 Dec 2026 |
| 3 | 18.75 USD/m², median of 57 HATA listings, 19 Dec 2026 | observed (asking prices) | `research/data/tashkent/rent_listings_hata_summary_2026-12-19.csv` |
| 4 | 210 similar places in Chilanzar | observed, not official | OpenStreetMap snapshot in the live site, 20 Dec 2026 |
| 5 | 34 measures fit, 24 confirmed on lex.uz; 99 in the full list | as tagged per measure | live report; `government_measures.csv` (99 rows) |
| 6 | 100 mn soum budget: 6 of 13 options fit | assumption (model business plans) | live homepage, 20 Dec 2026 |
| 6 | 683 activity types, 14 regions (IFUT catalog) | as shown on the site | live homepage |
| 6 | 40 backend tests pass | checked 20 Dec 2026 | `python backend/manage.py test` |
| 7 | rent median in 5 districts only | observed | district comparison table on the site |

Not in the deck by decision: Bo'sh Joy, the Pro plan (removed), the register statistics page (removed).
