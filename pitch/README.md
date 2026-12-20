# Final pitch (Uzbek), Team Newgen, 20 Dec 2026

The event rules: PPTX, no embedded video, 3 minutes of pitch plus 2 minutes of questions, in Uzbek or Russian.

- `biznes-kompas-taqdimot.pptx`: 7 slides in Uzbek (Latin), dark site colours, slides only (no speaker notes). Live URL on slide 1, QR code on slide 7. The logo is rendered from `logos/final/bk-lockup-inline-latin-reversed.svg` at its own 337:64 ratio.
- `nutq.md`: the speech, kept only here and not in the deck: conversational Uzbek with timings, plus a short Russian version.
- `hakamlar-savol-javob.md`: likely jury questions with short honest answers in Uzbek, kept apart from the deck.
- `screenshots-2026-12-20/`: screenshots of the live site https://bk-preview-uz7k.pages.dev/ taken 20 Dec 2026 (Uzbek, "Chilonzorda kafe", budget 100 mln soum).
- `assets/qr-live-site.png`: QR code for https://bk-preview-uz7k.pages.dev/.
- `build_deck.js`: rebuilds the deck. Run from the repo root with `pptxgenjs` installed: `node pitch/build_deck.js`.
- `screenshots/`: screenshots of the 19 Dec 2026 version, kept for reference; the current deck does not use them. The PDF copy was dropped (only PPTX is submitted).

## Slides

1. Title, Team Newgen, QR. 2. The problem: the information is scattered. 3. Type "Chilonzorda kafe": cost sentence, rent question, labels. 4. Map of similar places. 5. Benefits that fit. 6. Budget start and 12-district comparison; open data and tech. 7. What works today, next steps, QR.

On 20 Dec 2026 Zareph asked to cut excess detail and negative wording; caveats (rent medians in 5 districts, no user testing yet, OSM gaps) moved out of the slides into honest, short answers in `hakamlar-savol-javob.md`. Nothing on the slides claims validation that has not happened.

## Where the numbers come from

| Slide | Claim | Status | Source |
|---|---|---|---|
| 3 | at least 23.2 mn soum up front, 47.4 mn soum a month before utilities | derived | live report, Chilanzar cafe, 20 Dec 2026 |
| 4 | 210 similar places in Chilanzar | observed, not official | OpenStreetMap snapshot in the live site, 20 Dec 2026 |
| 5 | 34 measures fit; 99 in the full list | as tagged per measure | live report; `government_measures.csv` (99 rows) |
| 6 | 100 mn soum budget: 6 of 13 options fit | assumption (model business plans) | live homepage, 20 Dec 2026 |
| 6 | 683 activity types, 14 regions (IFUT catalog) | as shown on the site | live homepage |
| 6 | automated tests | 40 backend tests pass, checked 20 Dec 2026 | `python backend/manage.py test` |

Not in the deck by decision: Bo'sh Joy, the Pro plan (removed), the register statistics page (removed).
