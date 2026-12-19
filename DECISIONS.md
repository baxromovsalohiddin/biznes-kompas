# Decisions

Newest first. One entry per decision: date, what was decided, why, who. If a decision changes a rule or the status, update CLAUDE.md in the same commit.

## 2026-12-19 · Frontend: editorial wayfinding pass and premium redesign
- **Decision:** Rebuild the frontend layout around a clear first-click path: a numbered four-chapter header with scroll-spy and progress line, hero primary/secondary CTAs plus a "where to start" contents strip, the reported figures as a master-detail number decoder, and a clickable region index that replaces the select on desktop (native select stays on mobile). Styling moves to an editorial grid with fewer cards and pills, sharp 2px corners, restrained gold rules and chapter numbers.
- **Why:** First-time visitors did not know where to click and the UI read as a dashboard; research of editorial data explainers (Our World in Data, Pudding, Reuters Graphics, Datawrapper) points to an explicit start path, numbered chapters and a single strong interactive focus per section.
- **Who:** Teammate's Claude, per user feedback on the first frontend.

## 2026-12-19 · Frontend: React 19 + Vite + TypeScript, static build calling /api, no router or state library
- **Decision:** `frontend/` is a Vite app (`npm run dev` proxies `/api` to `127.0.0.1:8000`; `npm run build` outputs static files to `frontend/dist/`). It uses React 19 + TypeScript, plain CSS custom properties (no UI framework), Motion for subtle reveals, and Fontsource Onest + Unbounded. The 3-language UI (uz/ru/en) and formatters live in `src/lib/i18n.ts`; no i18n or routing dependency was added because the page is one scrollable view with hash anchors. All figures come from the API at runtime.
- **Why:** Keeps the build small and the data contract explicit, matches the decided React stack, and leaves hosting open (any static host can serve `dist/` alongside the API).
- **Who:** Teammate's Claude, per Zareph's design choices (Tungi lapis + oltin palette, girih geometry, subtle motion).

## 2026-12-19 · Backend: Django 5, files loaded into memory, no database
- **Decision:** `backend/` is a Django 5 project (`biznes_kompas` + `api` app). It loads the files in `data/` once at startup (`api/loader.py`) and serves JSON from memory; no models, no database (`DATABASES = {}`). Tests use Django's test client; `backend/fixtures/` holds one real response per endpoint.
- **Why:** The API only reads the snapshot CSVs and content files; a database adds nothing and the backend stays thin (PLAN.md section 1).
- **Who:** Teammate's Claude (Claude D), per Zareph's plan.
- `SECRET_KEY` comes from `DJANGO_SECRET_KEY` with a dev-only default; `BIZNES_KOMPAS_DATA_DIR` can override the data folder. `/api/reported-figures` returns 404 until Claude R commits `data/reported-figures.json`.

## 2026-12-18 · Tech stack: React frontend, Django backend
- **Decision:** The team will build the frontend in React and the backend in Django.
- **Who:** Zareph.
- Not started yet. The static page (`site/`) and data scripts (`scripts/`) stay as they are until the new apps replace them.

## 2026-12-18 · Shared private repo for the team
- **Decision:** Move the project into this private GitHub repo so teammates and their Claude sessions work from one copy, with CLAUDE.md as shared memory.
- **Why:** Two people (each with Claude) work on Biznes Kompas from the hackathon on 19 Dec 2026.
- **Who:** Zareph.
- Started from the laptop repo at commit 286e049 (code refactor, data checks, BK-012). Earlier local history is not carried over.
- The GitHub Pages workflow was left out: Pages does not run on a private repo on a free plan, and hosting has not been approved.

## 2026-12-18 · Bo'sh Joy on hold
- **Decision:** Don't work on the backup idea Bo'sh Joy for now; it is not in this repo.
- **Who:** Zareph.

## 2026-12-18 · Rules: software only, facts only
- **Decision:** The solution must be software only, and the problem must be real and backed by sourced facts, not hypotheses or invented numbers.
- **Who:** Zareph.

## 2026-12-11 · Keep the idea private
- **Decision:** Don't leak the project idea in public questions or materials before the hackathon.
- **Who:** Zareph.

## 2026-11-28 · Static page, no backend
- **Decision:** Python scripts build one static page with the data baked in. No server, accounts or company lookup.
- **Why:** Enough for an explainer; free to host later.

## 2026-11-28 · Public change log with a status on every entry
- **Decision:** Every definition, rule or data-quality change goes in `data/definition-log.json` marked confirmed, reported, observed or data-quality, with its source.
- **Why:** SIAT does not explain its breaks (e.g. March 2023), so readers misread the numbers.
