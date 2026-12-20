# Formulas for figures with no public source

No public source gives a startup budget, headcount, salary per role or utility usage for a business type in Tashkent. So the tool calculates these only from **what the user enters** plus **rates that each have a source**. Every result is labelled **derived**. Editable defaults are labelled **ASSUMPTION**, and the page must show them as assumptions, not data.

Reference code: `formulas.py` (standard library; `python formulas.py` runs a worked example with made-up inputs). All cited rates live in its `RATES` table with value, unit, status and source.

## Inputs the user must give (no source exists)

floor area (m²); number of staff per role; wage per role (optional); expected monthly revenue; gross margin share; fit-out cost; equipment cost; initial stock; months of rent deposit; months of cash reserve; cash available; monthly kWh, gas m³, water m³, waste m³; legal form (sole proprietor or LLC).

## Formulas

| Output | Formula | Cited inputs |
|---|---|---|
| Payroll (employer cost per month) | Σ(staff × gross wage) × (1 + 12% social tax) | social tax 12% (PwC, EY); wage per role = user, or **ASSUMPTION** SIAT 506 sector average (national, excludes small businesses); warns if below minimum wage 1,360,000 |
| Net wage per employee | gross × (1 − 12% income tax) | 12% (IT Park site: national 12%, IT Park 7.5%) |
| Staff needed (headcount) | per post: ceil(people at once × open hours per week ÷ (40 × (1 − 21/365 − other absence))) | 40 h/week Labour Code norm (reported, buxgalter.uz); 21 days minimum leave (Labour Code, reported via kun.uz); people at once, opening hours = user; other absence (sick days) = **ASSUMPTION**, default 0 |
| Staff a payroll budget can hold | floor(budget ÷ (gross wage × 1.12)) | social tax 12% |
| Salary reference per role | shown beside each wage: minimum wage 1,360,000; SIAT 506 sector average (national); SIAT 522 Tashkent all-activity average 12,300,801 (2026-Q3) | reference only, not a wage for that job; SIAT excludes small firms; also hh.uz advertised offers by job (seller or cashier 6.6 mn, Jan 2026), which are asking figures, not wages paid |
| Utility usage | kWh = Σ count × kW × hours/day × days × load factor; gas m³ likewise with m³/h; water = m³/day × days | kW and m³/h from the user's equipment data sheets; load factor 0.6 = **ASSUMPTION**; water and waste = user. Output feeds the utilities line |
| Legal form options | activity on the PF-50 removed list → no self-employed; revenue above 1 bn soum → no 1% sole-proprietor rate | PF-50 via buxgalter.uz (list may be incomplete); PQ-247 clause 5 (lex.uz) |
| Interest compensation (soum loan) | pp compensated = min(max(rate − (base + 4 pp), 0), 10 pp) × covered principal (up to 5 bn project, 3 bn working capital); years 1–2 always, years 3–5 only if sales grow 15%+ | PQ-322 clause 2(b), Appendix 1 (lex.uz, confirmed); base rate 14% (reported); eligibility decided by the bank |
| State minimum rent (floor) | area × coefficient × base (48,000 non-residential) by land-tax zone 1–5 and use | `rent_minimum_tashkent_2026.csv` (Tashkent City Council 27 Dec 2025, reported); zone of an address = user input, no district map found; a floor, not market rent |
| Rent per month | area × USD/m² × soum per USD | USD/m²: HATA district median (observed) or user; exchange rate: CBU official rate on the day (user or CBU) |
| Utilities per month | kWh × 1,100 + gas m³ × 2,000 + water m³ × (3,000 + 2,200) × 1.12 + waste m³ × 89,977.57 × 1.12 | tariffs in `utility_tariffs_tashkent_business.csv`; sewerage volume = water volume (**ASSUMPTION**) |
| Tax on sales | Turnover regime if annual revenue ≤ 12,000 × BHM (5.28 bn soum): 4% (LLC) or 1% (sole proprietor ≤ 1 bn). Optional 6% VAT for catering, trade and services. Otherwise VAT 12% + profit tax 15% (simplified) | DP-100 (lex.uz); EY 2026; ORQ-1108 via buxgalter.uz; PwC |
| Startup budget | registration + rent × deposit months + fit-out + equipment + stock + monthly fixed costs × reserve months | registration for a sole proprietor = 1 × BHM = 440,000 soum (Ministry of Justice list); LLC = 1 × BHM, foreign-invested enterprise = 10 × BHM (Law on state duty as amended by ZRU-619; reported, later amendments not checked) |
| Months the money lasts | cash ÷ (monthly fixed costs − monthly gross margin) | all user inputs + the lines above |
| Break-even revenue | monthly fixed costs ÷ (gross margin share − sales tax share) | tax share from the tax line |
| Loan payment | interest-only during grace, then annuity: P × i ÷ (1 − (1 + i)^−n) | programme rates in `government_measures.csv`, e.g. youth loans = base 14% + 4 pp = 18% (derived) |

## Rules for the page

1. Show each formula and its inputs next to the result, with the source of every cited rate.
2. Mark user inputs and **ASSUMPTION** defaults differently from cited rates.
3. Never show a startup budget or headcount "for a cafe" as if it were data. Show it as "your numbers × these rates".
4. Where an input has no default and the user leaves it blank, show "unknown", not zero.

## Known gaps and conflicts in the formulas

- **Sole proprietor tax above 1 bn soum:** ORQ-1108 (as reported) says they move to VAT and profit tax. DP-100 raised the general turnover ceiling to 12,000 × BHM. Which applies is unconfirmed; the code flags it.
- **General regime** is simplified: it ignores input VAT credit and deductions.
- **Wages** from SIAT exclude small businesses, so they may overstate a small firm's pay.
- **Rent** medians cover 5 districts with 7+ listings. The rest have too few.

## Example report (`report.py`)

`python research/data/tashkent/report.py` runs one example idea (a small cafe in Yakkasaray) through every formula and prints a report where each number is tagged `[user]`, `[cited]`, `[derived]`, `[ASSUMPTION]` or unknown. It also lists matching government measures with their status. The spec at the bottom of the file is example input, not data about a real business. Measures are picked with two columns in `government_measures.csv`: `business_types` (all, catering, retail, wholesale, tourism, it, manufacturing, export, women, youth, franchise, education, startup, agriculture, creative, social_care, finance, transport) and `tashkent_fit` (yes, no, unclear). Two more columns say what a measure is and where it applies: `kind` (tax, loan, interest, guarantee, grant, space, rules, obligation, info, other; obligation means a new duty or cost rise, not a benefit) and `where` (national, tashkent_city, outside_tashkent, districts_cat4_5, districts_cat5, rural_remote, special_zones, listed_areas, by_location). Rows marked `no` (rural, remote districts, farms, or excluded in Tashkent) are left out; `unclear` rows are listed separately as "check first"; draft rows are labelled DRAFT. The assignments are my judgement from each row's applies_to text, not a source, so review them.
