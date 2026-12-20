# CLAUDE.md: shared memory for Biznes Kompas

Every person and every Claude working on this repo reads this file first. It is the team's shared memory. When something here becomes wrong, fix it in the same commit as the change that made it wrong.

## Project goal

Biznes Kompas is a software tool that explains Uzbekistan's official business-register statistics (how many firms are registered, operating, inactive, new and liquidated) by region and district. It puts the numbers next to a public log of the definition and rule changes behind them, so readers can tell a real change from a reclassification. It has no company lookup.

Data source: SIAT, the open statistics portal of the Statistics Agency (https://siat.stat.uz, API https://api.siat.stat.uz), licence CC BY 4.0.

## The real problem (facts with sources)

1. **The same "operating businesses" figure was reported three different ways within 2026, with no explanation of definitions.**
   - 474,899 on 1 Jan 2026: [IntelliNews](https://www.intellinews.com/uzbekistan-moving-towards-half-a-million-operating-enterprises-419845). This matches SIAT series 2138 (operating, excluding farms and dehkan farms).
   - 601,276 on 1 Aug 2026: [Trend](https://www.trend.az/casia/uzbekistan/4216422.html). This matches SIAT series 2148 (operating, including farms) for 2026-M08.
   - 678,323 on 1 Dec 2026: [UzDaily](https://www.uzdaily.uz/en/uzbekistans-active-businesses-rise-to-678300-in-a-year/). The article says farms are included (series 2148 definition). This matches SIAT series 2148 for 2026-M12 (snapshot 2026-12-19) and the Statistics Committee's [1 Dec 2026 press release](https://stat.uz/img/press-relizlar/registr_press_reliz_01_12_26_uz_lotin_p62560.pdf) (farms included).
   - IntelliNews and UzDaily state their basis (farms out, farms in); Trend does not. None says the official headline changed. Checked 19 Dec 2026.
   - The official headline itself switched without notice (confirmed): the 1 Jan 2026 release headlines 474.9 thousand "excluding farms and dehkan farms" ([stat.uz](https://stat.uz/img/news/registr-press-reliz-01_01_26-eng-_p76397.pdf)); the 1 Feb 2026 release headlines 572.7 thousand, which equals series 2148 (farms included), with no note of the change ([stat.uz](https://stat.uz/img/news/registr-press-reliz-01_02_26-eng_p72363.pdf)). The Uzbek and Russian versions say the same. Log entry BK-013; machine copy: `data/reported-figures.json`.
2. **March 2023 reclassification (observed, cause unconfirmed).** Operating firms fell 76,325 in one month (572,021 on 1 Feb 2023 to 495,696 on 1 Mar 2023) while registered firms kept rising. Between 1 Jan 2023 and 1 Jan 2024 the inactive share of registered firms rose from 5.6% to 29.5%. SIAT gives no explanation. Log entry BK-004.
3. **Resolution 170 (18 Mar 2025, reported).** Cabinet of Ministers Resolution No. 170 set a simplified procedure to remove entities inactive for more than a year. It is not published on lex.uz (a lex.uz search on 19 Dec 2026 lists only Cabinet resolutions Nos. 166 and 168 for that date); source is [buxgalter.uz, 30 Sep 2025](https://buxgalter.uz/publish/doc/text210820_pochemu_s_1_sentyabrya_okazalis_likvidirovannymi_nerabotayushchie_hozsubekty). Liquidations in 2025 were 142,811 against 37,708 in 2024. This is a register clean-up, not a wave of failures. Log entry BK-007.
4. **Resolution 709 (dated 7 Nov 2025, in force 10 Nov 2025, confirmed).** Defines "inactive": no bank account within 3 months of registration, or no transactions within 6 months of opening one; after a year inactive the entity may be removed. Text: [lex.uz/docs/7820237](https://lex.uz/docs/7820237) (Uzbek: [lex.uz/docs/7820191](https://lex.uz/docs/7820191)). Log entry BK-008.
5. On 1 Dec 2026 the Statistics Committee chair [wrote in yuz.uz](https://yuz.uz/uz/news/biznesni-rixatga-olis-iurtimiz-iqtisodietining-aqiqii-ma) that register records don't show how businesses actually operate.

**Still not proven, so never present as fact:** that anyone made a bad decision because of these numbers; that users want this tool (no interviews or survey yet); why ~76,000 firms were re-flagged in March 2023; the causes of BK-006 (2021 liquidations) and BK-011 (Nov 2026 jump).

Full log with status for each entry: `data/definition-log.md` (machine copy `data/definition-log.json`).

## Rules

- **Software only.** The solution is software. No field services, advisors or offline operations in scope.
- **Facts and sources only.** Every number in code, the page, a pitch or a commit message must trace to a SIAT series id or a cited source. Mark each claim as confirmed, reported, observed or data-quality, as the log does.
- **No invented numbers.** No estimates, placeholders or "about X" figures presented as data. If a number is unknown, say it is unknown.
- **Derived scores are not statistics.** The business fit index and AI commentary in `/api/analyze` must always be labeled as derived/model estimates, never as SIAT figures; `GROQ_API_KEY` stays server-side in env and is never sent to the browser.
- **Correlation is not cause.** Do not claim why firms close unless a source says so.
- **The repo goes public** (Zareph's decision, 20 Dec 2026). Never commit secrets, tokens or `.env` files; keys stay in deployment env only.
- **Bo'sh Joy** (the backup site-finder idea) is on hold and is not in this repo. Don't add it unless Zareph says so.
- Python 3.9+, standard library only, for the data pipeline in `scripts/`.

## Tech stack (decided 18 Dec 2026)

- **Frontend:** React 19 + Vite + TypeScript in `frontend/` (dev server proxies `/api` to `127.0.0.1:8000`).
- **Backend:** Django (Python) in `backend/`, files loaded into memory, no database.
- Built on branches awaiting merge; `site/index.html` and the scripts in `scripts/` stay working as they are until the apps replace them. Setup choices are recorded in DECISIONS.md.

## Current status (19 Dec 2026)

- Data snapshot from 19 Dec 2026: 7 core series, republic + 14 regions (annual 2010–2026, monthly operating 2022-01 to 2026-12), districts (series 2044/2046/2049, 206 districts and cities), and national activity sections (series 697/3374/3375, 21 ISIC sections A–U, annual).
- Data checks pass: regions sum to the republic, registered = operating + inactive, districts sum to their region, activity sections sum to republic annual totals.
- **Main page (19 Dec 2026): idea-to-report tool.** Type a business idea for Tashkent, get an 11-section sourced report (`frontend/src/IdeaApp.tsx`, `backend/api/idea_report.py`, data in `research/data/tashkent/`). Section 2, "Similar places nearby", is a map (`frontend/src/NearbyMap.tsx`) that reads a dated OpenStreetMap snapshot saved in the site (`frontend/public/places/tashkent.json`, built by `scripts/collect_osm_places.py`: district outlines from Nominatim, places with each business type's OSM tags from Overpass); only if that file is missing does the browser ask Nominatim and Overpass live. Counts are labelled observed, not official. The report no longer shows national activity counts, the tag-count bar, the "values left unknown" card or the data-warnings section (20 Dec 2026). Business types: 13 with keyword parsing in en/uz/ru; districts: all 12 Tashkent districts. IT planner at `?view=it-planner`. The register-statistics page (`?view=stats`, `LegacyApp.tsx` and its components) was removed from the React site on 20 Dec 2026; `site/index.html` still has the static register page. The report opens with a hook sentence (startup and monthly cost), a question asking whether the visitor has their own rent price (the average is named as an average until they answer), then the map; the district profile ("About <district>") comes last. Section "Benefits and support that fit" groups measures by kind (tax breaks, loans, interest compensation, guarantees, grants, premises, simpler rules; new duties and cost rises are shown apart as not benefits), each with who it is for, where it applies (whole country, Tashkent city, outside Tashkent, zones, district categories) and its source; a full-list view (`frontend/src/Benefits.tsx`, GET `/api/idea/benefits?lang=`) shows all 99 rows of `research/data/tashkent/government_measures.csv` with filters (20 Dec 2026). Rent can be entered (soum a month) or skipped; skipped rent uses the district or Tashkent median and is labelled "average". District comparison (`/api/idea/compare`), saved reports and PDF stay; the Plans/Pro pricing section was removed on 20 Dec 2026. The map shows matching places across the whole district by default and asks "Do you know your exact location?"; if yes, the visitor clicks a spot and sees the nearest ones within 500 m to 2 km. "Your numbers" keeps only area, monthly rent, hours, days, sales, margin, cash, fit-out, equipment and first stock (no exchange-rate field, deposit, land-tax zone, reserve months or utility meters). One soum/USD switch at the top right (next to the language buttons, saved in `localStorage` `bk-cur`) sets the currency for the whole site: report figures, hook, cards, rent question, "Your numbers", the homepage budget field and presets, budget results and catalog wages. Amounts stay in soum inside; USD is shown and typed at the Central Bank rate from `/api/idea/options` (`usd_to_soum`, dated 19 Dec 2026), see `frontend/src/currency.tsx`. The catalog payroll inputs stay in soum. The district comparison table and the IT planner follow the same choice and the same rate (the planner keeps its own USD/UZS buttons, saved to the same `bk-cur`; `backend/api/planner.py` and `frontend/src/budget.ts` read the 19 Dec 2026 rate). Soum units are matched in all three languages (soum / so'm / сум). In USD mode, our own calculated sentences (derived/user notes, cost-section summaries) and range values also show USD; amounts quoted from laws inside source text stay in soum. Switching to USD and straight back restores the exact soum amounts typed. The spinning girih rosette was replaced by a static metric panel. Report and page in Uzbek, Russian and English (`backend/api/idea_i18n.py`, `idea_i18n_titles.py`); details copied from laws and data files (figures, notes, citations) stay in English and are marked as source text.
- `site/index.html` is a static page: headline, region picker with charts, sortable district table, change log (BK-001 to BK-014).
- React frontend (`frontend/`) and Django API (`backend/`) exist. The React site now has the idea-to-report page, the IT planner, uz/ru/en and a persisted dark/light theme (dark: `#0e0e10` / `#f4f1ea` / `#c9a86a`; light: `#f7f5f0` / `#1c1c1c` / `#8c6a43`); the register charts, reported-figures decoder, business check and change log left the React site with the stats page on 20 Dec 2026 (the `/api/...` endpoints for them still exist). Live preview: https://bk-preview-uz7k.pages.dev/ (Cloudflare Pages, deployed from Zareph's laptop). `site/index.html` remains as the fallback static page.
- Backend endpoints include `/api/sectors` and POST `/api/analyze`. The business check averages three derived signals — sector keyword match against SIAT 697/3374/3375, regional-register percentile profile from 257/256/3370/259/3371, and Groq AI — and clearly labels the index as derived, not an official statistic. Free surface check; full AI analytics require a valid demo code (`BK_DEMO_CODE`, default `KOMPAS-2026`). Groq is server-side only (`GROQ_API_KEY`, `GROQ_MODEL`, `GROQ_API_BASE`, `GROQ_TIMEOUT`); without a key the AI signal is unavailable and the index averages remaining signals.
- `fetch_siat.py` has been run from Zareph's laptop; cloud sandboxes may not reach api.siat.stat.uz.
- 2026-M12 in the snapshot: 571,716 operating without farms (series 2138) and 678,323 with farms (series 2148). Series 2148 still repeats 2026-M01 and M02 (572,666) in every region; see the repeated-values entry in the log.
- Open next steps: confirm causes of BK-004, BK-006, BK-011 with the Statistics Agency (registr@stat.uz); talk to 2–3 journalists or analysts to test the problem; set a real `GROQ_API_KEY` and custom `BK_DEMO_CODE` in deployment.

## How to rebuild

```
python scripts/fetch_siat.py      # optional: pull a new dated snapshot into data/siat/snapshot-YYYY-MM-DD/
python scripts/build_all.py       # snapshot -> CSVs + definition-log.md, run checks, build site/index.html
```

- `scripts/siat_config.py`: single source of truth for series ids, codes and file names.
- `scripts/build.py`: snapshot to tidy CSVs and the Markdown log.
- `scripts/check_data.py`: integrity checks; exits non-zero on failure. Never commit a page built from failing checks.
- `scripts/build_page.py` + `scripts/page.tpl.html`: build `site/index.html`.
- Edit the change log in `data/definition-log.json`, then rebuild; `definition-log.md` is generated.

## Layout

```
CLAUDE.md          this file (shared memory)
DECISIONS.md       decisions log, newest first
README.md          short project readme
data/              SIAT catalog, snapshots, tidy CSVs, definition log
scripts/           fetch, build, checks, page template
backend/           Django JSON API over data/
frontend/          React + Vite site (idea report, IT planner)
research/data/     Tashkent data and formulas for the idea report
pitch/             presentation deck and its build script
site/              built static page
logos/final/       final logo files (SVG; redrawn 19 Dec 2026 in the site colours and Unbounded)
```

## Working together

- **Pull before you start:** `git pull` every time, before any edit.
- **Small commits** with a clear message saying what changed and why. Push often so the other person's Claude sees it.
- **Record decisions in `DECISIONS.md`** (date, decision, why, who). If it changes a rule or the status above, update this file too.
- Work on a branch for anything bigger than a small fix, and open a pull request.
- If you find a new data break or rule change, add it to `data/definition-log.json` with its status and source.
