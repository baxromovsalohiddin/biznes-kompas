# Biznes Kompas frontend

React 19 + Vite + TypeScript frontend for the Biznes Kompas explainer. It reads every number from the Django API in `backend/`; no data is baked into the bundle.

## Run locally

Start the API first (from the repo root):

```
python backend/manage.py runserver 127.0.0.1:8000
```

Then start the dev server:

```
cd frontend
npm install
npm run dev        # http://127.0.0.1:5173, proxies /api -> 127.0.0.1:8000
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
- `src/components/` — numbered sticky `Header`, `Hero` with start-here contents strip (+ `Girih` SVG motifs), `ReportedFigures` master-detail number decoder, `RegionSection` with region index (+ `Charts`), `ChangeLog`, `Footer`.
- `src/styles.css` — design tokens and layout. Palette: deep ink-lapis `#0B1F2A` (60%), warm limestone `#EFE8DC` (30%), gold-saffron `#C9A24B` (10%). Type: Unbounded (display) + Onest (body), both via Fontsource with Latin and Cyrillic.

## Data conventions

- The change-log entries and reported-figure notes are shown as the API returns them (source English); UI chrome, status labels and region names are translated.
- A missing or null value renders as `—` (unknown), never as `0`.
- If `/api/reported-figures` returns 404, the "Which number have you seen?" section is simply not rendered.
- Motion respects `prefers-reduced-motion`. The hero counts and charts animate on load/entry only.
