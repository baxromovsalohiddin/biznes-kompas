The current app is the Uzbek IT budget planner in src/App.tsx. See ../README.md for its model. Explorer features described below belong to LegacyApp.tsx.

# Biznes Kompas frontend

React 19 + Vite + TypeScript frontend for the Biznes Kompas explainer. It reads every number from the Django API in `backend/`; no data is baked into the bundle.

## Run locally

Start the API first (from the repo root):

```
python backend/manage.py runserver 127.0.0.1:8012
```

Then start the dev server:

```
cd frontend
npm install
npm run dev        # http://127.0.0.1:5173, proxies /api -> 127.0.0.1:8012
```

Other commands:

```
npm run build      # type-check and build to dist/
npm run preview    # serve the production build
npm run lint       # oxlint
```

## Structure

- `src/lib/api.ts` — typed fetch helpers for the endpoints in `PLAN.md` section 2.
- `src/lib/i18n.ts` — Uzbek / Russian / English UI strings, region names, month names, status labels and number/date formatting.
- `src/lib/hooks.ts` — reduced-motion, count-up, element-width and active-section scroll hooks.
- `src/components/` — numbered sticky `Header` with theme toggle + language switch, `Hero` with start-here contents strip (+ `Girih` SVG motifs), `ReportedFigures` master-detail number decoder, `RegionSection` with region index (+ `Charts`), `BusinessCheck` fit form + score ring + paywall/full report, `ChangeLog`, `Footer`.
- `src/styles.css` — design tokens and layout. Two persisted themes: dark palette ink `#0e0e10` (60%), bone `#f4f1ea` (30%), brass `#c9a86a` (10%); light palette alabaster `#f7f5f0` (60%), graphite `#1c1c1c` (30%), bronze `#8c6a43` (10%). In light mode inverse "paper" bands become graphite cards with alabaster text. Type: Unbounded (display) + Onest (body), both via Fontsource with Latin and Cyrillic.

## Business check and AI

The `03 Biznesingiz` chapter posts `{query, region_code, lang, unlock_code?}` to `/api/analyze`. The free result returns:
- an official sector match (keyword against ISIC A–U, figures from SIAT 697/3374/3375) when matched;
- official regional register facts (SIAT 257/256/3370/259/3371) and a derived region percentile score;
- an optional Groq AI score/summary and a derived fit index (average of available signals, clearly marked as not an official statistic — missing signals are shown as unavailable, not zero).

With `GROQ_API_KEY` unset, the UI shows the honest "AI unavailable" state and averages the remaining signals. Full AI analytics are requested with `unlock_code` (`BK_DEMO_CODE` on the backend); wrong codes show an error, and demo code `KOMPAS-2026` works when `BK_DEMO_CODE` is not overridden. The frontend never receives the Groq key. Theme choice persists under `localStorage` key `bk-theme`; language under `bk-lang`.

## Data conventions

- The change-log entries and reported-figure notes are shown as the API returns them (source English); UI chrome, status labels and region names are translated.
- A missing or null value renders as `—` (unknown), never as `0`.
- If `/api/reported-figures` returns 404, the "Which number have you seen?" section is simply not rendered.
- Business fit index, region score and AI commentary are derived/model outputs, labeled as such in the UI; they are never shown as SIAT statistics.
- `apiPost` surfaces backend error codes (`invalid_unlock_code`, `ai_unavailable`, `invalid_query`, `ai_failed`) so the business check can show the right message.
- Motion respects `prefers-reduced-motion`. The hero counts and charts animate on load/entry only.
