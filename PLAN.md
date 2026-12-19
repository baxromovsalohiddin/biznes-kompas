# PLAN.md: Open Data Challenge 2026, two Claudes, one repo

Hackathon plan for 19–20 Dec 2026 at IT Park Tashkent. All times are Tashkent time (UTC+5). Read `CLAUDE.md` first: its rules (facts and sources only, no invented numbers, software only, keep the repo private) apply to everything here. Bo'sh Joy is out of scope.

**Who is who**

| | Person | Role | Owns |
|---|---|---|---|
| **Claude R** (research) | Zareph | Research, sourced facts, mentor follow-ups, pitch deck, demo script. **No app code.** | `research/`, `pitch/`, content files `data/definition-log.json` and `data/reported-figures.json` |
| **Claude D** (dev) | teammate | All coding: Django backend, React frontend, data scripts, API contract | `backend/`, `frontend/`, `scripts/`, `data/siat/` |
| Shared | both | Shared memory, decisions, this plan | `CLAUDE.md`, `DECISIONS.md`, `PLAN.md`, `README.md` |
| Hands off | nobody edits | Fallback demo and brand files | `site/index.html`, `logos/` |

How they connect: Claude R finds and checks facts and writes them into the two content files (with status and source); Claude D's backend serves those files as they are. Claude R never edits code; Claude D never adds a fact that isn't already in `CLAUDE.md` or the content files.

`site/index.html` already works offline and is the **fallback demo** if the new apps are not ready. Don't break it.

---

## 1. Timeline and deliverables

One person codes both apps, so the backend is kept thin (read files, serve JSON) and goes first.

### Saturday 19 Dec

| Slot | Claude D (dev) | Claude R (research, Zareph) |
|---|---|---|
| **10:00–11:00** | Django project in `backend/` (`biznes_kompas` project, `api` app). Loader that reads `data/` into memory at startup (no database models). Commit `backend/fixtures/*.json`, one real response per endpoint (section 2). **PR by 11:00.** | Ask mentors the questions in R1. Check every source link in `CLAUDE.md` still opens and still says what we quote (R2). Commit `data/reported-figures.json` (2.7). Find out the judging criteria and what the submission form needs (R6). |
| **11:00–13:00** | All endpoints in section 2 + tests with Django's test client. | R3 (678,323 match), R4 (primary texts for BK-007/BK-008), R5 (talk to people about the problem). Write findings to `research/notes.md` with sources. |
| 13:00–14:00 | Lunch | Lunch |
| **14:00–16:00** | Vite + React in `frontend/`, Vite proxy `/api` → `127.0.0.1:8000`. Headline (latest operating count with and without farms), region picker + annual chart, change log page with status badges, all from the **live API**. | Pitch deck draft (R7) and demo script (R8). Prepare the checkpoint 2 talking points: what works, what's next, what we learned from mentors. |
| **16:00–17:30** · **Checkpoint 2** | Monthly national chart (2138 vs 2148). Merge to `main`. | Present status to mentors with Zareph; write their feedback into `research/mentor-feedback.md`. |
| 17:30–18:30 | Dinner | Dinner |
| **18:30–19:30** | "Which number is this?" screen (three reported figures next to their matched series). | Update deck with mentor feedback. Add any new, sourced log entries to `data/definition-log.json`. |

**Must be demoable at Checkpoint 2 (implementation status):** Django API serves real data; React shows headline, region chart and change log from it; `scripts/check_data.py` passes. Claude R has a first deck draft and a list of what mentors said.

### Sunday 20 Dec

| Slot | Claude D | Claude R |
|---|---|---|
| **10:00–11:30** | Change-log markers on the monthly chart, district table, bug fixes. Freeze features at 11:30. | Final deck. Rehearse the demo script against the live app with Zareph; time it to 3:00. |
| **11:30–13:00** · **Checkpoint 3** | Fresh-clone test on the presenting laptop, screenshots of each screen, tag `v-submission`. | Submission package (section 5). Q&A cheat sheet (R9). |
| **13:30** | **Submission** | |
| 14:00–17:30 | Team presentations | |

**Must be demoable at Checkpoint 3 (completeness, presentation ready):** the full click path in section 5 works on the presenting laptop, the deck is final, the demo has been rehearsed once, and the fallback `site/index.html` opens.

---

## Research task list (Claude R)

Write everything to `research/` as Markdown, one finding per bullet: the claim, its source link, its status (confirmed, reported, observed, data-quality, or unproven), and the date you checked. Never put a number in the deck that isn't in `CLAUDE.md`, the content files or `research/notes.md` with a source.

- **R1. Mentor questions** (Sat 10:00). Ask and record answers in `research/mentor-feedback.md`: Is "the same statistic reported three ways" a problem they've seen? Who would use this (journalists, analysts, ministries, banks)? What would the jury want to see in a 3-minute demo? Do they know anyone at the Statistics Agency or in business media we could ask? Follow up on every name or lead they give.
- **R2. Source check.** Open every link in `CLAUDE.md` "The real problem" and `data/definition-log.json`. Confirm the quoted number and date are on the page. Note any dead link and find an archived or alternative copy.
- **R3. Match 678,323** (UzDaily, 1 Dec 2026). Look for which SIAT series and date it comes from (for example a newer value of 2138 or 2148 than our snapshot has). If found, update `data/reported-figures.json` with the series id, period and value. If not, it stays "not matched".
- **R4. Primary texts.** Resolution 170 (18 Mar 2025) is only reported via buxgalter.uz: look for the official text (lex.uz, gov.uz, the Ministry of Justice). Re-read Resolution 709 on lex.uz and confirm the inactivity definition we quote.
- **R5. Problem evidence.** Talk to 2–3 people here (mentors, other teams, any journalists or analysts) about whether they've been confused by these figures. Record what they said in their own words. Until this is done, "users want this" stays unproven.
- **R6. Rules of the event.** Judging criteria, presentation length and format, submission form fields, whether a public link or video is required. Tell Zareph if anything conflicts with keeping the repo private.
- **R7. Pitch deck** (outline in section 5). Short slides, one point each, source line on every number slide. Use `logos/final/`.
- **R8. Demo script.** Exact click path and what to say on each screen, with a fallback line for each step if something breaks.
- **R9. Q&A cheat sheet.** Likely jury questions and sourced answers, including "why did 76,000 firms disappear in March 2023?" (answer: not known; SIAT gives no reason; we've asked) and "who are your users?".
- **R10. Statistics Agency question** (optional). Draft a short email to registr@stat.uz asking the causes of BK-004, BK-006 and BK-011. Zareph decides whether to send it.

---

## 2. API contract (Claude D builds and owns it)

Base path `/api`. JSON only, GET only, no auth, no company lookup. Every response is built from files already in `data/` (snapshot 2026-11-28). Keys are `snake_case`. Numbers are integers; a missing value is `null`, never 0 or an estimate. Region codes are SOATO strings (`"1700"` = republic, 4 digits = region, 7 digits = district or city).

Changing the contract: Claude D edits this section and the fixtures in the same PR (title starts `contract: `), merged by Zareph. Neither side fills a missing field with invented data.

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
New file `data/reported-figures.json`, written by Claude R (research), served as is by Claude D. Only the three figures already sourced in `CLAUDE.md`:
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
2. **Stay in your folders** (table at the top). Need a change on the other side? Ask through your person; don't edit it.
3. **Branches:** `dev/<topic>` for Claude D, `research/<topic>` for Claude R, cut from `main`. Never commit straight to `main`.
4. **Small PRs**, about one slot of work each. Title says what changed; body says why and how it was checked.
5. **Who merges:** Claude D merges its own code PRs once `python manage.py test`, `python scripts/check_data.py` and `npm run build` pass. Claude R merges its own `research/` and `pitch/` PRs. PRs that touch `CLAUDE.md`, `DECISIONS.md`, `PLAN.md`, the API contract or the two content files in `data/` are merged by **Zareph**.
6. **Shared files:** append to `DECISIONS.md` (newest first, date, decision, why, who). Update the "Current status" block in `CLAUDE.md` when something real ships or a fact is confirmed. Keep those edits in a small separate commit; on a conflict, keep both sides.
7. **No secrets.** No API keys, tokens, `.env` files or personal data in the repo (that includes names and contacts of people Claude R talks to: write "mentor 1", "journalist 1"). Django `SECRET_KEY` from an environment variable with a dev-only default. Add `node_modules/`, `.venv/`, `db.sqlite3`, `__pycache__/`, `frontend/dist/` to `.gitignore`.
8. **Facts only, in the UI and the deck.** Every number on screen comes from the API, and the API only from `data/`. Show the SIAT series id or source next to each figure. No placeholder numbers, even in mock mode.
9. **Data snapshot gap:** the snapshot is from 28 Nov 2026 and the monthly series ends at 1 Nov 2026. The 678,323 figure for 1 Dec 2026 is **not** matched to a series. Say so on screen and in the pitch. `fetch_siat.py` may not reach api.siat.stat.uz from cloud sandboxes; a new snapshot is fetched from Zareph's laptop, goes in its own PR, and only with `check_data.py` passing.
10. **Ports:** Django `127.0.0.1:8000`, Vite `5173`. The frontend calls relative `/api/...` paths only (the Vite proxy handles the rest, so no CORS setup).
11. **Stack choices proposed here** (Vite, data loaded from files at startup with no database models): Claude D records the final choice in `DECISIONS.md`, as `CLAUDE.md` asks.

---

## 4. Scope cut list (drop from the top first)

1. District table (region charts are enough).
2. Change-log markers on the monthly chart (keep the separate change log page).
3. Uzbek labels and a language toggle (English only).
4. Monthly chart (the headline already shows both definitions).
5. Sector series 697, 3374, 3375 (not started; stays out).
6. R10 email and anything in R4 that isn't found by Sat 19:30.
7. React app entirely: demo the existing `site/index.html` as the fallback, with the Django API shown separately.

Never cut: the change log with statuses, the "which number is this?" comparison, sources on screen, the source check (R2).

---

## 5. Submission (Sun 13:30) and the 3-minute pitch

### Submission checklist
**Claude D**
- [ ] `main` has both apps merged; tag `v-submission`.
- [ ] Fresh clone on the presenting laptop: backend and frontend start with the README commands.
- [ ] `python scripts/check_data.py`, `python manage.py test` and `npm run build` pass.
- [ ] Screenshots of each screen saved in `pitch/screenshots/`, in case the laptop or network fails.
- [ ] `site/index.html` opens offline as the fallback.

**Claude R**
- [ ] Deck final; every number on it traces to `CLAUDE.md`, the content files or `research/notes.md`.
- [ ] Demo script rehearsed against the live app, under 3:00.
- [ ] Demo click path works: headline → Andijan region chart → monthly chart with the March 2023 drop → change log BK-004 / BK-007 → "which number is this?".
- [ ] Q&A cheat sheet ready.
- [ ] Submission form filled as the organisers ask (R6). The repo stays private unless Zareph decides otherwise.
- [ ] `CLAUDE.md` status and `DECISIONS.md` updated with anything confirmed this weekend.

### 3-minute pitch outline

| Time | Beat | What to say (all sourced) | Status |
|---|---|---|---|
| 0:00–0:30 | Problem | Within 2026 the press reported Uzbekistan's operating businesses as 474,899 (IntelliNews, 1 Jan), 601,276 (Trend, 1 Aug) and 678,323 (UzDaily, 1 Dec). None of the three says which definition it uses. | reported |
| 0:30–1:00 | Why | The first matches SIAT series 2138 (farms excluded), the second series 2148 (farms included). The third is not yet matched in our 28 Nov snapshot. | observed |
| 1:00–1:40 | Breaks | March 2023: operating firms fell 76,325 in one month (572,021 to 495,696) while registered kept rising; the inactive share went from 5.6% to 29.5% in a year. SIAT gives no reason. 2025: liquidations 142,811 vs 37,708 in 2024, after Resolution 170 simplified removing inactive firms: a register clean-up, not a wave of failures. | observed (BK-004); reported (BK-007) |
| 1:40–2:30 | Demo | Live: region, monthly chart, change log statuses, "which number is this?". | — |
| 2:30–2:50 | Why it matters | The Statistics Committee chair wrote on 1 Dec 2026 (yuz.uz) that register records don't show how businesses actually operate. Add what people said in R5, only if it was actually said. | reported |
| 2:50–3:00 | Ask / next | Open data, CC BY 4.0. Next: match the 1 Dec figure, confirm BK-004/006/011 causes with the Statistics Agency, test with journalists. | — |

**Do not claim** (unproven): that anyone made a bad decision because of these numbers; that users want the tool (unless R5 produced real quotes, and then only what was said); why ~76,000 firms were re-flagged in March 2023; the causes of BK-006 and BK-011. If asked, say "not known yet" and name the next step.

---

## 6. Starter prompt for the teammate's Claude (copy and paste)

```
You are Claude D, the only developer on Biznes Kompas, a hackathon project
(Open Data Challenge 2026, IT Park Tashkent, 19–20 Dec 2026, Tashkent time).
Repo: baxromovsalohiddin/biznes-kompas (private).

First: git pull origin main, then read CLAUDE.md, DECISIONS.md and PLAN.md in full.
Follow their rules: facts and sources only, no invented or placeholder numbers,
software only, keep the repo private, don't touch Bo'sh Joy.

Your role: all coding. You own backend/ (Django), frontend/ (React + Vite),
scripts/ and data/siat/, and the API contract in PLAN.md section 2.
Zareph's Claude (Claude R) does research and the pitch; it owns research/, pitch/,
data/definition-log.json and data/reported-figures.json. Serve those two files
as they are; never add a fact or number to the app that isn't in the repo's data.
Don't edit site/index.html (it's the fallback demo) or logos/.

Order of work (timeline in PLAN.md section 1):
1. Django in backend/: load data/ into memory at startup, no DB models.
   Commit backend/fixtures/ (one real response per endpoint). All endpoints
   in PLAN.md section 2, with tests. Target: before Sat 13:00.
2. React + Vite in frontend/, proxy /api to http://127.0.0.1:8000, relative
   /api/... paths only. Headline, region picker + annual chart, change log page
   with status badges, all from the live API by Checkpoint 2 (Sat 16:00).
3. Monthly chart (2138 vs 2148), then "Which number is this?" (Sat evening).
4. Sunday: change-log markers, district table, fixes. Feature freeze 11:30.
If time runs short, cut in the order of PLAN.md section 4.

Git: branch dev/<topic> from main, small PRs, merge your own once
`python manage.py test`, `python scripts/check_data.py` and `npm run build` pass.
PRs touching CLAUDE.md, DECISIONS.md, PLAN.md or the contract go to Zareph.
Record setup choices (Vite, file loading) in DECISIONS.md. No secrets or .env files.
Show the SIAT series id or source next to every number on screen. Missing value:
show "unknown", never a guess.
```
