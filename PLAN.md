# PLAN.md: Open Data Challenge 2026, two Claudes, one repo

Hackathon plan for 19–20 Dec 2026 at IT Park Tashkent. All times are Tashkent time (UTC+5). Read `CLAUDE.md` first: its rules (facts and sources only, no invented numbers, software only, keep the repo private) apply to everything here. Bo'sh Joy is out of scope.

**Who is who**

| | Person | Owns | Folders |
|---|---|---|---|
| **Claude A** | Zareph | Django backend, SIAT data pipeline, change log, API contract | `backend/`, `scripts/`, `data/` |
| **Claude B** | teammate | React frontend | `frontend/` |
| Shared | both | Shared memory, decisions, this plan | `CLAUDE.md`, `DECISIONS.md`, `PLAN.md` |
| Hands off | nobody edits | Fallback demo and brand files | `site/index.html`, `logos/` |

`site/index.html` already works offline and is the **fallback demo** if the new apps are not ready. Don't break it.

---

## 1. Timeline and deliverables

### Saturday 19 Dec

| Slot | Claude A (backend, data) | Claude B (frontend) |
|---|---|---|
| **10:00–11:00** | Django project in `backend/` (`biznes_kompas` project, `api` app). Commit `backend/fixtures/*.json`: one sample response per endpoint, exactly as in section 2. **PR by 11:00.** | Vite + React app in `frontend/`. Vite dev proxy `/api` → `http://127.0.0.1:8000`. App shell, header with `logos/final/bk-lockup-inline-latin.svg`. Mock mode that reads the fixtures. |
| **11:00–13:00** | Loader that reads the existing files in `data/` into memory at startup (no database models). Endpoints `/api/meta`, `/api/regions`, `/api/regions/<code>/annual`, `/api/national/monthly`. Tests with Django's test client. | Headline screen (latest operating count, with and without farms). Region picker + annual chart (registered, operating, inactive, new, liquidated) on mock data. |
| 13:00–14:00 | Lunch | Lunch |
| **14:00–16:00** | `/api/regions/<code>/districts`, `/api/changelog`, `/api/reported-figures` (new file `data/reported-figures.json`, see 2.7). Record setup choices in `DECISIONS.md`. | Monthly chart with BK markers (from `/api/changelog`, entries whose `effective` falls in the range). Change log page with status badges. Switch from mock to live API. |
| **16:00–17:30** · **Checkpoint 2** | Fix whatever the frontend hits. Merge to `main`. | Polish the checkpoint screens. Merge to `main`. |
| 17:30–18:30 | Dinner | Dinner |
| **18:30–19:30** | Data checks run from Django (`python manage.py check_data` wraps `scripts/check_data.py`). README "how to run both apps". | District table (sortable, per region, per year). Empty and error states. |

**Must be demoable at Checkpoint 2 (implementation status):** both apps run locally; the headline, region chart and change log render from the **live Django API**, not mocks; `scripts/check_data.py` passes.

### Sunday 20 Dec

| Slot | Claude A | Claude B |
|---|---|---|
| **10:00–11:30** | Bug fixes, endpoint tests, freeze data. Help write slides (numbers and sources only from section 5). | **"Which number is this?" screen**: the three reported figures (2.7), each shown next to the SIAT series it matches, or "not matched" for 678,323. District table polish. |
| **11:30–13:00** · **Checkpoint 3** | Rehearse the demo on the presenting laptop. Tag `v-submission`. | Final UI polish, screenshots, rehearse. |
| **13:30** | **Submission** (checklist in section 5) | |
| 14:00–17:30 | Team presentations | |

**Must be demoable at Checkpoint 3 (completeness, presentation ready):** the full click path in section 5 works end to end on the presenting laptop, the slides are done, and the fallback `site/index.html` opens.

---

## 2. API contract (Claude A serves, Claude B consumes)

Base path `/api`. JSON only, GET only, no auth, no company lookup. Every response is built from files already in `data/` (snapshot 2026-11-28). Keys are `snake_case`. Numbers are integers; a missing value is `null`, never 0 or an estimate. Region codes are SOATO strings (`"1700"` = republic, 4 digits = region, 7 digits = district or city).

Changing the contract: Claude A opens a PR that edits this section and the fixtures together, and tells Claude B in the PR title (`contract: ...`). Claude B never works around a missing field by inventing data.

### 2.1 `GET /api/meta`
From `data/siat/catalog.json`.
```json
{
  "source": "SIAT, Statistics Agency under the President of the Republic of Uzbekistan (siat.stat.uz)",
  "license": "CC BY 4.0",
  "snapshot_date": "2026-11-28",
  "series": [
    {"key": "registered", "siat_id": 257, "code": "1.09.01.0001", "name_en": "...", "reference": "stock as of 1 January",
     "periods": "2010-2026", "excludes": "dehkan farms and farms", "url": "https://siat.stat.uz/data/257/?lang=en"}
  ]
}
```

### 2.2 `GET /api/regions`
Republic + 14 regions, from `enterprise_counts_regional_annual.csv`.
```json
[{"code": "1700", "name_en": "Republic of Uzbekistan", "level": "republic"},
 {"code": "1703", "name_en": "Andijan region", "level": "region"}]
```

### 2.3 `GET /api/regions/<code>/annual`
From `enterprise_counts_regional_annual.csv`. Stocks are on 1 January; flows (`new`, `liquidated`) are for the calendar year, 2010–2025.
```json
{
  "code": "1700", "name_en": "Republic of Uzbekistan",
  "series": {
    "registered": {"siat_id": 257, "reference": "stock as of 1 January", "points": [{"year": 2023, "value": 627475}, {"year": 2024, "value": 688345}]},
    "operating":  {"siat_id": 256, "reference": "stock as of 1 January", "points": ["..."]},
    "inactive":   {"siat_id": 3370, "reference": "stock as of 1 January", "points": [{"year": 2023, "value": 35104}, {"year": 2024, "value": 203321}]},
    "new":        {"siat_id": 259, "reference": "flow, January-December", "points": ["..."]},
    "liquidated": {"siat_id": 3371, "reference": "flow, January-December", "points": [{"year": 2024, "value": 37708}, {"year": 2025, "value": 142811}]}
  }
}
```
`"..."` means the list is cut short here; the real response has every year. Unknown code → `404 {"error": "unknown region code"}`.

### 2.4 `GET /api/national/monthly`
From `operating_monthly_national.csv` (national only). `month` `2026-M11` in SIAT means the stock on 1 Nov 2026.
```json
{
  "series": {"operating_excl_farms": 2138, "operating_incl_farms": 2148},
  "points": [
    {"month": "2026-11", "as_of": "2026-11-01", "operating_excl_farms": 559291, "operating_incl_farms": 660392, "farms_gap": 101101}
  ]
}
```

### 2.5 `GET /api/regions/<code>/districts?year=2026`
From `districts_annual.csv` (series 2044 operating, 2046 registered, 2049 new). `year` defaults to the latest year that has operating data. 2049 (new) covers 2016–2025, so `new` is `null` for 2026.
```json
{
  "region_code": "1703", "year": 2026,
  "series": {"operating": 2044, "registered": 2046, "new": 2049},
  "districts": [
    {"soato": "1703401", "name_en": "Andijan city", "name_uz": "Andijon shahri", "operating": 6112, "registered": 10975, "new": null}
  ]
}
```
District names are passed through from SIAT as they are (some have stray spaces or typos, e.g. "Khanabadcity"); don't "fix" them in the frontend.

### 2.6 `GET /api/changelog`
`data/definition-log.json` passed through unchanged (`title`, `updated`, `status_legend`, `entries`). Entry fields: `id`, `effective` (ISO date or `"n/a"`), `status` (`confirmed` | `reported` | `observed` | `data-quality`), `type`, `series` (SIAT ids), `summary`, `effect`, `source`.

### 2.7 `GET /api/reported-figures`
New file `data/reported-figures.json`, owned by Claude A. Only the three figures already sourced in `CLAUDE.md`:
```json
[
  {"value": 474899, "as_of": "2026-01-01", "outlet": "IntelliNews", "url": "https://www.intellinews.com/uzbekistan-moving-towards-half-a-million-operating-enterprises-419845",
   "matched_series": 2138, "match_note": "operating, excluding farms and dehkan farms", "definition_stated_in_article": false},
  {"value": 601276, "as_of": "2026-08-01", "outlet": "Trend", "url": "https://www.trend.az/casia/uzbekistan/4216422.html",
   "matched_series": 2148, "match_note": "operating, including farms", "definition_stated_in_article": false},
  {"value": 678323, "as_of": "2026-12-01", "outlet": "UzDaily", "url": "https://www.uzdaily.uz/en/uzbekistans-active-businesses-rise-to-678300-in-a-year/",
   "matched_series": null, "match_note": "not matched: our snapshot ends at 1 Nov 2026", "definition_stated_in_article": false}
]
```
Checked against the snapshot: 2138 on 2026-M01 = 474,899; 2148 on 2026-M08 = 601,276.

---

## 3. Working rules for two Claudes in one repo

1. **Pull first, every time.** `git pull origin main` before any edit, and again before you push.
2. **Stay in your folders** (table at the top). Need a change in the other side's folder? Ask the other person; don't edit it.
3. **Branches:** `a/<topic>` for Claude A, `b/<topic>` for Claude B, cut from `main`. Never commit straight to `main`.
4. **Small PRs**, about one slot of work each, at least one merged PR per slot. Title says what changed; body says why and how it was checked.
5. **Who merges:** each owner merges their own PR once it runs locally (backend: `python manage.py test` and `python scripts/check_data.py` pass; frontend: `npm run build` passes). PRs that touch `CLAUDE.md`, `DECISIONS.md`, `PLAN.md`, `data/definition-log.json` or the contract are merged by **Zareph**.
6. **Shared files:** append to `DECISIONS.md` (newest first, date, decision, why, who). Update the "Current status" block in `CLAUDE.md` when something real ships. Keep those edits in a small separate commit so merges stay easy; on a conflict, keep both sides.
7. **No secrets.** No API keys, tokens, `.env` files or personal data in the repo. Django `SECRET_KEY` is read from an environment variable with a dev-only default; `DEBUG` only locally. Add `node_modules/`, `.venv/`, `db.sqlite3`, `__pycache__/`, `frontend/dist/` to `.gitignore`.
8. **Facts only, in the UI too.** Every number on screen comes from the API, and the API only from `data/`. Show the SIAT series id or source next to each figure. No placeholder numbers, even in mock mode: mocks are the real fixtures.
9. **Data snapshot gap:** the snapshot is from 28 Nov 2026 and the monthly series ends at 1 Nov 2026. The 678,323 figure for 1 Dec 2026 is **not** matched to a series. Say so on screen and in the pitch. `fetch_siat.py` may not reach api.siat.stat.uz from cloud sandboxes; only Claude A runs it, from Zareph's laptop, and a new snapshot goes in its own PR with `check_data.py` passing.
10. **Ports:** Django `127.0.0.1:8000`, Vite `5173`. The frontend calls relative `/api/...` paths only (the Vite proxy handles the rest, so no CORS setup).
11. **Stack choices proposed here** (Vite, data loaded from files at startup with no database models): the first one to build it records the final choice in `DECISIONS.md`, as `CLAUDE.md` asks.

---

## 4. Scope cut list (drop from the top first)

1. District table year picker (show the latest year only).
2. BK markers on the monthly chart (keep the separate change log page).
3. Uzbek labels and a language toggle (English only).
4. Django `check_data` command (run `scripts/check_data.py` directly).
5. Sector series 697, 3374, 3375 (not started; stays out).
6. District table entirely (region charts are enough).
7. React app entirely: demo the existing `site/index.html`, with Django serving the API, as the fallback.

Never cut: the change log with statuses, the "which number is this?" comparison, sources on screen.

---

## 5. Submission (Sun 13:30) and the 3-minute pitch

### Submission checklist
- [ ] `main` has both apps merged; tag `v-submission`.
- [ ] Fresh clone on the presenting laptop: backend and frontend start with the README commands.
- [ ] `python scripts/check_data.py` passes; `python manage.py test` passes; `npm run build` passes.
- [ ] Demo click path works: headline → Andijan region chart → monthly chart with the March 2023 drop → change log BK-004 / BK-007 → "which number is this?" → district table.
- [ ] `site/index.html` opens offline as the fallback.
- [ ] Slides done; every number on them is in the table below with its source.
- [ ] Screenshots of each screen saved, in case the laptop or network fails.
- [ ] Ask the organisers what the submission form needs (link, video, slides). The repo stays private unless Zareph decides otherwise.
- [ ] `CLAUDE.md` status and `DECISIONS.md` updated.

### 3-minute pitch outline

| Time | Beat | What to say (all sourced) | Status |
|---|---|---|---|
| 0:00–0:30 | Problem | Within 2026 the press reported Uzbekistan's operating businesses as 474,899 (IntelliNews, 1 Jan), 601,276 (Trend, 1 Aug) and 678,323 (UzDaily, 1 Dec). None of the three says which definition it uses. | reported |
| 0:30–1:00 | Why | The first matches SIAT series 2138 (farms excluded), the second series 2148 (farms included). The third is not yet matched in our 28 Nov snapshot. | observed |
| 1:00–1:40 | Breaks | March 2023: operating firms fell 76,325 in one month (572,021 to 495,696) while registered kept rising; the inactive share went from 5.6% to 29.5% in a year. SIAT gives no reason. 2025: liquidations 142,811 vs 37,708 in 2024, after Resolution 170 simplified removing inactive firms: a register clean-up, not a wave of failures. | observed (BK-004); reported (BK-007) |
| 1:40–2:30 | Demo | Live: region, monthly chart with markers, change log statuses, "which number is this?". | — |
| 2:30–2:50 | Why it matters | The Statistics Committee chair wrote on 1 Dec 2026 (yuz.uz) that register records don't show how businesses actually operate. | reported |
| 2:50–3:00 | Ask / next | Open data, CC BY 4.0. Next: match the 1 Dec figure, confirm BK-004/006/011 causes with the Statistics Agency, test with journalists. | — |

**Do not claim** (unproven): that anyone made a bad decision because of these numbers; that users want the tool (no interviews yet); why ~76,000 firms were re-flagged in March 2023; the causes of BK-006 and BK-011. If asked, say "not known yet" and name the next step.

---

## 6. Starter prompt for the teammate's Claude (copy and paste)

```
You are Claude B on Biznes Kompas, a hackathon project (Open Data Challenge 2026,
IT Park Tashkent, 19–20 Dec 2026, Tashkent time). Repo: baxromovsalohiddin/biznes-kompas (private).

First: git pull origin main, then read CLAUDE.md, DECISIONS.md and PLAN.md in full.
Follow their rules: facts and sources only, no invented or placeholder numbers,
software only, keep the repo private, don't touch Bo'sh Joy.

Your role: React frontend only. You own frontend/ and nothing else.
Do not edit backend/, scripts/, data/, site/ or logos/ (you may read them).
Claude A (Zareph's Claude) owns the Django backend, data and the API contract.

Build with Vite + React in frontend/. Proxy /api to http://127.0.0.1:8000 in
vite.config; call only relative /api/... paths. Until the backend is up, read the
fixtures in backend/fixtures/ (real data, exactly the contract in PLAN.md section 2).
Never fill a missing field with a made-up value; show "unknown" instead.

Screens, in order (see PLAN.md section 1 for the timeline):
1. Headline: latest operating count with and without farms, with series ids.
2. Region picker + annual chart (registered, operating, inactive, new, liquidated).
3. Monthly national chart (2138 vs 2148) with change-log markers.
4. Change log page with status badges (confirmed, reported, observed, data-quality).
5. "Which number is this?": the three reported figures next to their matched series.
6. District table, sortable.
Must work from the live API by Checkpoint 2 (Sat 16:00–17:30).

Git: branch b/<topic> from main, small PRs (about one per slot), merge your own
once `npm run build` passes. PRs touching CLAUDE.md, DECISIONS.md or PLAN.md go to Zareph.
Record frontend setup choices in DECISIONS.md. No secrets or .env files in the repo.
If you need an API change, ask Claude A through your person; don't work around it.
```
