# TIMETABLE.md: hour by hour, Sat 19 and Sun 20 Dec 2026

All times are Tashkent time (UTC+5). This file is the clock; `PLAN.md` holds the details (API contract, research task ids R1–R10, scope cuts, submission checklist). If the two disagree on a time, this file wins; on anything else, `PLAN.md` wins. The rules in `CLAUDE.md` apply to everything here: facts and sources only, no invented numbers, correlation is not cause.

**Who does what**

- **Zareph + Claude R (research):** research, sourced facts, mentor follow-ups, pitch deck, demo script. No app code.
- **Teammate + Claude D (dev):** all coding: Django backend, React frontend, data scripts.

## Event agenda (fixed by the organisers)

| Day | Time | Event |
|---|---|---|
| Sat 19 | 10:00–13:00 | Work with mentors |
| Sat 19 | 13:00–14:00 | Lunch |
| Sat 19 | 14:00–16:00 | Work |
| Sat 19 | 16:00–17:30 | Work + **Checkpoint 2** (implementation status) |
| Sat 19 | 17:30–18:30 | Dinner |
| Sat 19 | 19:30 | Day ends |
| Sun 20 | 10:00–13:00 | Work + **Checkpoint 3** (completeness, presentation readiness) |
| Sun 20 | 13:00–14:00 | Lunch |
| Sun 20 | **13:30** | **Submission deadline** |
| Sun 20 | 14:00–17:30 | Presentations |
| Sun 20 | 17:30–19:00 | Jury and awards |

---

## Saturday 19 Dec (from 10:30)

| Time | Zareph | Claude R (research) | Teammate | Claude D (dev) |
|---|---|---|---|---|
| **10:30–11:00** | Mentors: ask the R1 questions, note every name or lead. | Source check (R2): open every link in `CLAUDE.md` and `data/definition-log.json`. Commit `data/reported-figures.json` (PLAN.md 2.7). | Start Claude D with the starter prompt in PLAN.md section 6. Review its first PR. | Django project in `backend/`, loader reads `data/` at startup, `backend/fixtures/`. **PR by 11:00.** |
| **11:00–12:00** | Mentors: who would use this, what the jury wants in 3 min (R1). Ask about event rules (R6). | Start **R11 liquidation causes** (below): collect sources and list which SIAT series could test each hypothesis. R6 event rules. | Review and merge backend PR. | Endpoints `/api/meta`, `/api/regions`, `/api/regions/<code>/annual`, `/api/changelog`, `/api/reported-figures` + tests. |
| **12:00–13:00** | Talk to 2–3 people about the problem (R5). Pass mentor answers to Claude R. | R3 (match 678,323), R4 (primary texts for Res. 170 and 709). Write `research/mentor-feedback.md` and `research/notes.md`. | Check API responses against `site/index.html` numbers. | `/api/national/monthly`, `/api/regions/<code>/districts` + tests. `check_data.py` passes. **Backend done by 13:00.** |
| 13:00–14:00 | Lunch | Lunch | Lunch | Lunch |
| **14:00–15:00** | Review R11 findings so far; decide what is safe to say in the pitch. | Continue R11. Pitch deck draft (R7), first half: problem, why, breaks. | Run the frontend locally as it grows. | Vite + React in `frontend/`, `/api` proxy. Headline (operating with and without farms). |
| **15:00–16:00** | Prepare checkpoint 2 talking points with Claude R. | Demo script draft (R8). Checkpoint 2 talking points: what works, what's next, what mentors said. | Test click path; report bugs to Claude D. | Region picker + annual chart, change log page with status badges, all from the live API. |
| **16:00–17:30** | **Checkpoint 2:** present status with the teammate. | Write mentor feedback to `research/mentor-feedback.md`. Add any new sourced entries to `data/definition-log.json`. | **Checkpoint 2:** demo the live app. | Monthly national chart (2138 vs 2148). Merge to `main`. |
| 17:30–18:30 | Dinner | Dinner | Dinner | Dinner |
| **18:30–19:30** | Review deck draft and R11 write-up. | Update deck with mentor feedback. Finish R11 write-up (`research/liquidation-causes.md`). | Review "which number is this?" screen. | "Which number is this?" screen (three reported figures next to their matched series). |
| 19:30 | Day ends | Push all research. | Day ends | Push all code, nothing left only on a laptop. |

### Checkpoint 2 deliverables (Sat 16:00, implementation status)

| Who | Must show |
|---|---|
| Claude D | Django API serving real data from `data/`; React showing headline, region chart and change log from the API; `scripts/check_data.py`, `python manage.py test` pass. |
| Claude R | First deck draft; `research/mentor-feedback.md` with what mentors said; R2 source check done; R11 hypotheses listed with the data that would test each. |
| Fallback | `site/index.html` still opens offline. |

---

## Sunday 20 Dec

| Time | Zareph | Claude R (research) | Teammate | Claude D (dev) |
|---|---|---|---|---|
| **10:00–11:00** | Rehearse the demo once with the live app. | Final deck. Add R11 results only where a source supports them; mark the rest unproven. | Test every screen on the presenting laptop. | Change-log markers on the monthly chart, district table, bug fixes. |
| **11:00–11:30** | Time the pitch to 3:00. | Q&A cheat sheet (R9), including "why did liquidations jump in 2025?" and "did Russian-owned firms leave?". | Fix list with Claude D. | Bug fixes. **Feature freeze 11:30.** |
| **11:30–13:00** | **Checkpoint 3:** show completeness and presentation readiness. | Submission package (PLAN.md section 5). Second rehearsal. | **Checkpoint 3** with Zareph. | Fresh-clone test on the presenting laptop, screenshots to `pitch/screenshots/`, tag `v-submission`. |
| 13:00–13:30 | Fill and send the submission form. | Final check: every number in the deck traces to a source. | Confirm `main` is tagged. | No new commits after the tag. |
| **13:30** | **Submission** | | | |
| 13:30–14:00 | Lunch | Lunch | Lunch | Lunch |
| 14:00–17:30 | Presentations (our slot: as the organisers set it). | Cheat sheet open during Q&A. | Run the demo laptop. | On standby for the demo. |
| 17:30–19:00 | Jury and awards | | | |

### Checkpoint 3 deliverables (Sun ~11:30, completeness and presentation readiness)

| Who | Must show |
|---|---|
| Claude D | Full click path works on the presenting laptop: headline, region chart, monthly chart with the March 2023 drop, change log, "which number is this?". All tests and `npm run build` pass. Screenshots saved. |
| Claude R | Final deck, every number sourced. Demo script rehearsed under 3:00. Q&A cheat sheet. Submission form fields ready (R6). |
| Fallback | `site/index.html` opens offline in case the app or network fails. |

---

## R11. Liquidation causes (research task for Claude R)

**Zareph's hypothesis, to be tested, not assumed:** some of the jumps in liquidated firms may be linked to outside events, such as an earthquake, the war (Russia–Ukraine), or foreign-owned firms leaving, including Russian-owned firms.

What we already know (from `CLAUDE.md` and the log): 2025 liquidations were 142,811 against 37,708 in 2024, and a source (buxgalter.uz) links this to Resolution 170, which simplified removing entities inactive for over a year (BK-007, reported). The causes of the 2021 liquidations (BK-006) and the Nov 2026 jump (BK-011) are not known.

Steps:

1. **List the events.** For each candidate (earthquake, war, foreign or Russian-owned firm exits), find a dated source that says the event happened and when. Don't assume any event touched Uzbek firms until a source says so.
2. **Find the data that could test it.** Look on SIAT for series that split firms by foreign capital or by country of origin, and liquidations by region and year. Write down series ids. If no such series exists, say so.
3. **Compare timing and place.** Does the liquidation jump line up with the event in time and region (for example, an earthquake region)? Write it as "observed: X happened in the same period as Y", never as a cause.
4. **Look for a source that states a cause.** Only a source that says firms closed because of the event (official statement, Statistics Agency, credible press) lets us say "reported". Otherwise the status stays "unproven".
5. **Write up** in `research/liquidation-causes.md`: one bullet per finding with claim, source link, status (confirmed, reported, observed, data-quality, unproven) and date checked. If something holds up, propose a new `data/definition-log.json` entry for Zareph to approve.

**Never in the deck or app** unless step 4 found a source: that the earthquake, the war or Russian-owned firms caused any liquidations. In the Q&A sheet the honest answer is "we checked; here is what the data shows and what is still unknown."
