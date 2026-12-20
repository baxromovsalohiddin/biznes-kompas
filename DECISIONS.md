# Decisions

Newest first. One entry per decision: date, what was decided, why, who. If a decision changes a rule or the status, update CLAUDE.md in the same commit.

## 2026-12-20 · Repo goes public
- **Decision:** Make `baxromovsalohiddin/biznes-kompas` public. A scan of all branches and 158 commits found no keys, tokens, passwords or `.env` files; the commit author email, the PythonAnywhere username and the demo code `KOMPAS-2026` become visible. The "keep the repo private" rule is replaced by "never commit secrets".
- **Why:** Zareph: "after you finish this thread make the repo public", then chose "Make it public as is".
- **Who:** Zareph (20 Dec 2026).

## 2026-12-20 · Currency switch reaches the compare table and the IT planner
- **Decision:** USD mode now also converts report rows whose unit is in Uzbek or Russian (so'm, сум), the "Compare districts" table, and the IT planner and budget calculator, which now use the same 19 Dec 2026 Central Bank rate (12,118.67) instead of 12,168.34 (18 Dec).
- **Why:** The live check of PR 45 found these three gaps; Zareph: "publish 45 and the fixes".
- **Who:** Claude, per Zareph (20 Dec 2026).

## 2026-12-20 · One currency switch for the whole site
- **Decision:** A soum/USD switch sits in the header next to the language buttons and sets the currency everywhere: report values with soum units, hook sentence, headline cards, rent question, "Your numbers", homepage budget field and presets, budget results and catalog wages. Inside, amounts stay in soum; USD is shown and typed at the Central Bank rate from `/api/idea/options` (12,118.67, dated 19 Dec 2026). Flipping the switch converts what has been typed. The per-panel switches are gone. Catalog payroll inputs stay in soum (their totals follow the switch).
- **Why:** Zareph: "I also want the website to choose usd and uzs at the top right and the full website switches currency".
- **Who:** Claude, per Zareph (20 Dec 2026).

## 2026-12-20 · State support: short summary on top
- **Decision:** The "Davlat ko‘magi" section opens with a "Qisqacha / Коротко / In short" block: up to seven themes (lower taxes, fewer inspections, loans and guarantees, easier start, premises in Tashkent, young people, women), each a few plain sentences in uz/ru/en with the count of measures and links to the lex.uz documents. A theme shows only if one of its measures applies to the chosen activity and place; youth and women programmes are always considered because they depend on the founder. Every figure comes from the `figures` column of `ifut.json` support; the block says it is our summary, not official text (`frontend/src/supportSummary.tsx`).
- **Why:** Zareph: "keep the davlat ko'magi tab but fetch some information and add summarized part".
- **Who:** Claude, per Zareph (20 Dec 2026).

## 2026-12-20 · State-support section follows the site language
- **Decision:** The "Davlat ko‘magi" section in the activity catalog (`Catalog.tsx`) follows the uz/ru/en switch: headings and notes in each language; the measure summaries come from `support_i18n.json` (Uzbek and Russian translations by Claude of the English summaries in `ifut.json`, labelled on the page as not official text); lex.uz links open the document under the chosen language prefix (`lex.uz/uz/…`, `lex.uz/ru/…`, `lex.uz/en/…`). The rest of the catalog is still Uzbek.
- **Why:** Zareph: "there's a tab for davlat ko'magi can you make it adapt to the website language, if it is uzbek switch to uzbek files if russian to russian etc".
- **Who:** Claude, per Zareph (20 Dec 2026).

## 2026-12-20 · Main page: narrower search box, tidier hero
- **Decision:** The hero is one 720 px column; the budget/search box is at most 520 px with a smaller font; the title and intro text are smaller; the print button shows only once there is a result; the empty band under the hero is gone; on phones the header stays on one row. CSS in `idea.css` plus the print-button condition in `IdeaApp.tsx`; the budget logic (`budget.ts`, `BudgetResult.tsx`, `budget.css`) is untouched.
- **Why:** Zareph: "make search input in the main page a bit smaller it is too wide and tidy up other informations".
- **Who:** Claude, per Zareph (20 Dec 2026).

## 2026-12-20 · Product: amounts in soum or USD; saved map of similar places
- **Decision:** (1) "Your numbers" and the rent question get a soum/USD switch. Switching converts the amounts already typed; USD amounts are sent to the report as soum at the Central Bank official rate the report returns (`fx`, with its date and source), and the headline cards and hook sentence then show the USD equivalent next to soum. No exchange-rate field to fill in. (2) The "Similar places nearby" map reads a dated snapshot saved in the site (`frontend/public/places/tashkent.json`, built by `scripts/collect_osm_places.py` from Nominatim and Overpass, ODbL), so it works when public Overpass servers are down. Live Overpass is only the fallback if the file is missing, and now treats "success with an error remark" answers as failures. Each place is assigned to the district whose outline contains it.
- **Why:** Zareph: let the user type in USD or UZS and have the site convert at the rate; mentors said we may use data from websites freely; polish, then deploy. On 20 Dec 2026 all four public Overpass servers failed (missing database, busy or no answer), so live lookups could not be relied on for the demo.
- **Who:** Claude, per Zareph (20 Dec 2026).

## 2026-12-20 · Product: whole-district map, location question, fewer inputs
- **Decision:** (1) The map searches the whole district (Overpass area from the district's OSM relation via Nominatim) for the business type's tags by default. (2) A question "Do you know your exact location?" switches to spot mode: the visitor clicks where they plan to open and sees places within 500 m, 1 km or 2 km with distances. (3) The map shows a loading overlay with a spinner, and after 6 s says the free servers can take up to half a minute. (4) Removed inputs: rent in USD per m² (from the rent question and the panel), soum-per-USD rate, deposit months, land-tax zone, reserve months, electricity, gas, water and waste meters. Backend defaults still apply (CBU rate, 2-month deposit); utilities stay unknown. (5) Removed the Plans/Pro pricing section and the PRO badge on Compare districts.
- **Why:** Zareph: "add loading to the map, ... show matching businesses across the whole district, add a 'do you know your location' question, remove unneeded features, remove places where the user has to write extra, for example the UZS to USD converter".
- **Who:** Claude, per Zareph (20 Dec 2026).

## 2026-12-20 · Report: full benefits list with who and where
- **Decision:** Every row of `government_measures.csv` gets a `kind` (tax, loan, interest, guarantee, grant, space, rules, obligation, info, other) and a `where` (national, tashkent_city, outside_tashkent, district categories, rural_remote, special_zones, listed_areas, by_location). The report's support section is renamed "Benefits and support that fit", groups measures by kind, and shows for each: business types, place, whether it applies in Tashkent, exact conditions (source text) and source link. New duties and cost rises stay listed but apart, labelled "not benefits". A full-list view shows all 99 rows with filters. 15 new rows added, all `reported` until read on lex.uz.
- **Why:** Zareph: "legota va shunga o'xshash hamma narsani qo'sh qayerda nma bizneslar uchunligi qisqasi hammasi" (add benefits and everything similar: where, for which businesses, everything). Kind and place labels are our judgement from each row's text and say so on the page.
- **Who:** Claude, per Zareph (20 Dec 2026).

## 2026-12-20 · Product: report opens with a hook and a rent question; register statistics page removed
- **Decision:** (1) The front page headline sells the outcome ("Know what your business will cost before you spend a soum"), with one input, four examples and a trust line (free, no sign-up, data sources); the tag legend moves into the report as a fold-out. (2) The report opens with one sentence built from the report's own figures ("To open a cafe in Chilanzar you need at least X soum up front and Y soum a month before utilities"; "at least" while startup costs are incomplete). (3) Right under it a card asks "Do you already have a rent price?", states the average it is using (district or Tashkent HATA median, rate, monthly amount, area) and says it is not their rent; "Yes" opens two fields (soum a month or USD/m²), "No" keeps the average with the badge. (4) Section order: similar places nearby, rent, budget, staff, utilities, tax, registration, licences, support, About <district>, next steps. Population and district counts are background, not the opener. (5) "Your numbers" is folded and marked optional. (6) The register statistics page (`?view=stats`) and its nav link are removed from the React site; `?view=stats` now opens the report page.
- **Why:** Zareph: "first information should be like a hook ... remake that part, add asking part if they have own price for renting fees, it should not lie ... remove reestr statistikasi ... learn human psychology and remake the website ui ux". Applied: one primary action, lead with the answer people came for, ask before assuming, progressive disclosure, visible trust cues. Every number in the hook comes from the report.
- **Who:** Claude, per Zareph (20 Dec 2026).

## 2026-12-20 · Product: shorter report, map of similar places nearby
- **Decision:** (1) The report drops what a founder does not act on: the "Rivals and firms" section's national counts (SIAT 697, 3374, 3375, 2143, 2803, 2117), the district profile's quarterly population, population share, registered firms and rental-services volume (the wage-vs-city rank moves into the wage note), the tag-count bar, the "Values left unknown" card and the "Data warnings and what is unknown" section. Unknown values still show as blank in their own sections. (2) Section 2 is now "Similar places nearby" (uz "Yaqin atrofdagi o'xshash joylar", ru "Похожие места рядом"): a Leaflet map with OpenStreetMap tiles (CARTO tiles were used first and replaced on 20 Dec 2026 because they now show an "API key required" watermark), the district outline from Nominatim and places with the type's OSM tags from the Overpass API, fetched live in the visitor's browser. The visitor clicks to move their spot and picks 500 m, 1 km or 2 km. The count is tagged observed with OpenStreetMap (ODbL) as source and a note that OSM misses places. The word "rivals" is not used in the page.
- **Why:** Zareph: "remove unnecessary information after entering business name, add maps and flag other rivals (do not use this word but keep the meaning of it)". SIAT has no district count by activity, so a map of mapped places is the only local signal we can source.
- **Who:** Claude, per Zareph (20 Dec 2026).

## 2026-12-20 · Repo cleanup
- **Decision:** Removed planning notes (`PLAN.md`, `TIMETABLE.md`, `pitch/checkpoint-2.md`, `research/data/tashkent/PROGRESS.md`), the out-of-date `frontend/README.md` (run steps are in `README.md`), the generated `backend/fixtures/` (regenerate with `python backend/manage.py generate_fixtures`), and the logo variants nothing uses: `logos/final` keeps `bk-mark.svg`, `bk-mark-reversed.svg` (static page build) and the Latin inline lockup in both colours. Older versions stay in git history.
- **Why:** Zareph: clean up the files that have no impact on the code, keep the README.
- **Who:** Claude, per Zareph (19–20 Dec 2026).

## 2026-12-19 · Brand: the logo is redrawn to fit the site
- **Decision:** The final logo (logos/final) keeps its chart-bezel mark (compass ring, north marker, trend line, needle) but takes the site's look. Colours: ink `#0e0e10`, bone `#f4f1ea`, needle gold `#c9a86a` on dark and bronze `#8c6a43` on light (the site's dark and light accents). The name lockups are set in Unbounded, the site's display face ("Biznes" bold, "Kompas" regular), converted to outlines, in Latin and Cyrillic. Same 13 file names, so every page that loads them picks up the new logo (favicon, header mark, pitch). The website itself is not restyled. The pitch deck's colours move from teal to the same ink, bone and gold.
- **Why:** Zareph: "just remake the logo", then chose "Remake logo to fit the site" over restyling the site to the old teal logo.
- **Who:** Claude, per Zareph (19 Dec 2026).

## 2026-12-19 · Product: rent average, Pro plan, district comparison, no spinning shapes
- **Decision:** (1) Rent input: a visitor can enter a monthly rent in soum or a rate in USD/m², or skip both. When skipped, the report uses the HATA asking-rent median for the district (at least 7 listings) or else for Tashkent, and every such line carries an "average" badge and says it is not the visitor's rent. (2) A Pro plan section with Free and Pro tiers. Pro is compare all 12 districts (POST `/api/idea/compare`), saved reports on the device (localStorage) and PDF export (browser print). No payment or login exists: the price says "not set yet" and every Pro feature is open to everyone during the pilot; a shared team workspace is listed as planned and not built. (3) Report links carry `q`, `type` and `district`, and a "Copy link" button copies them. (4) The rotating eight-point girih rosette is replaced by a static metric panel and a fine static grid. (5) Report wording no longer says "about X" for computed figures.
- **Why:** Zareph: "if he has no exact amount he can skip and our platform will take the average numbers and say that it is average", "make pro plan too", "remove that spinning 8 point geometric shapes instead make something professional". Pro claims only features that work, so no invented prices.
- **Who:** Claude, per Zareph (19 Dec 2026).

## 2026-12-19 · Product: the idea-to-report tool is the main page
- **Decision:** The site's front page is now one search box: type a business idea for Tashkent and get a full sourced report (`frontend/src/IdeaApp.tsx`, POST `/api/idea/report`, `backend/api/idea_report.py`). The IT planner moves to `?view=it-planner` and the register explorer to `?view=stats`. The report reuses `research/data/tashkent/formulas.py` and its CSVs directly, so there is one copy of every rate. Each value is tagged cited, derived, assumption (editable starting values such as floor area, posts and opening hours per business type), user or unknown. Startup costs with no public source (fit-out, equipment, stock, reserve months, utility usage, revenue, margin) stay unknown until the user enters them. The CBU rate of 18 Dec 2026 (12,168.34, as recorded in planner.py) is the default exchange rate and is editable.
- **Why:** Zareph: "go to our website, type the business you want and get the full report". Submission is 20 Dec 13:30, so one working end-to-end flow beats more breadth.
- **Who:** Claude, per Zareph (19 Dec 2026).

## 2026-12-19 · Frontend: business fit check, Groq AI paywall, dark/light themes
- **Decision:** Add a third chapter (`03 Biznesingiz`; later chapters renumbered 04–05) where a visitor enters a business type/description and region. The free check returns a derived 0–100 fit index averaged from up to three equally weighted signals: (1) sector keyword match against SIAT activity sections 697/3374/3375, (2) region percentile profile on 2025 register metrics from series 257/256/3370/259/3371, (3) Groq AI score from official context only. When `GROQ_API_KEY` is absent or the request fails, AI is shown as unavailable and the index averages available signals only. Full AI analytics sit behind a demo-code paywall (`BK_DEMO_CODE`, default `KOMPAS-2026`, checked backend-side with constant-time compare). Add persisted dark/light themes with palettes dark `#0e0e10` / `#f4f1ea` / `#c9a86a` and light `#f7f5f0` / `#1c1c1c` / `#8c6a43`, defaulting to dark with a pre-render bootstrap script.
- **Why:** User requested a three-source business fit signal, Groq-backed free/full AI results, and exact dark/light palettes; averages make the index transparent and missing components never become fake zeros, and the server-side key keeps Groq credentials out of the browser.
- **Who:** Teammate's Claude, per user instructions (UI: "hamma uchtasidan topildi va o'rtachasi olinadi").

## 2026-12-19 · Data: activity-section series 697, 3374, 3375
- **Decision:** Fetch national SIAT activity-section series 697 (operating), 3374 (inactive) and 3375 (liquidated) through `scripts/fetch_siat.py` into dated snapshots, emit `data/siat/sectors_annual.csv` from `scripts/build.py`, expose `/api/sectors`, and add a check that the 21 ISIC sections A–U sum exactly to republic annual totals (39 series-years pass). Sections sum exactly in 2026: 474,899 operating and 196,765 inactive; 2025 liquidated 142,811. National only — SIAT has no regional/activity cross-table in this snapshot.
- **Why:** Provides official sector figures for the business check and keeps every derived output traceable to SIAT series ids.
- **Who:** Teammate's Claude, per user request for sector-based similarity.

## 2026-12-19 · Frontend: editorial wayfinding pass and premium redesign
- **Decision:** Rebuild the frontend layout around a clear first-click path: a numbered four-chapter header with scroll-spy and progress line, hero primary/secondary CTAs plus a "where to start" contents strip, the reported figures as a master-detail number decoder, and a clickable region index that replaces the select on desktop (native select stays on mobile). Styling moves to an editorial grid with fewer cards and pills, sharp 2px corners, restrained gold rules and chapter numbers.
- **Why:** First-time visitors did not know where to click and the UI read as a dashboard; research of editorial data explainers (Our World in Data, Pudding, Reuters Graphics, Datawrapper) points to an explicit start path, numbered chapters and a single strong interactive focus per section.
- **Who:** Teammate's Claude, per user feedback on the first frontend.

## 2026-12-19 · Frontend: React 19 + Vite + TypeScript, static build calling /api, no router or state library
- **Decision:** `frontend/` is a Vite app (`npm run dev` proxies `/api` to `127.0.0.1:8000`; `npm run build` outputs static files to `frontend/dist/`). It uses React 19 + TypeScript, plain CSS custom properties (no UI framework), Motion for subtle reveals, and Fontsource Onest + Unbounded. The 3-language UI (uz/ru/en) and formatters live in `src/lib/i18n.ts`; no i18n or routing dependency was added because the page is one scrollable view with hash anchors. All figures come from the API at runtime.
- **Why:** Keeps the build small and the data contract explicit, matches the decided React stack, and leaves hosting open (any static host can serve `dist/` alongside the API).
- **Who:** Teammate's Claude, per Zareph's design choices (Tungi lapis + oltin palette, girih geometry, subtle motion).

## 2026-12-19 · Backend: Django 5, files loaded into memory, no database
- **Decision:** `backend/` is a Django 5 project (`biznes_kompas` + `api` app). It loads the files in `data/` once at startup (`api/loader.py`) and serves JSON from memory; no models, no database (`DATABASES = {}`). Tests use Django's test client; `backend/fixtures/` holds one real response per endpoint (removed from the repo 19 Dec 2026; regenerate with `python backend/manage.py generate_fixtures`).
- **Why:** The API only reads the snapshot CSVs and content files; a database adds nothing and the backend stays thin.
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
