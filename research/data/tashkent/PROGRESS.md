# Progress log: Tashkent business-report data

Newest first. Each entry: what was collected, where it is, what is still missing.

## 20 Dec 2026, full benefits list

- `government_measures.csv` now 99 rows and 14 columns. New columns `kind` and `where` (my judgement from each row's text, not sourced; review them). Added 15 reported rows: Law No. 1205 via Daryo 16 Dec 2026 (culture and creative businesses tax exemption 2026-09-01 to 2036; 1% taxes for private supplementary education in remote and rural areas; tax exemption for registered social care providers; 90% social tax for self-employed electric-car taxi drivers), disability child-care entrepreneurs tax exemption to 2030 (Kun.uz 21 Apr 2026), PF-4 leather/footwear/fur exemption and PQ-87 silk rates (gov.uz/adli 9 Sep 2026), textile 2% profit and 1% social tax, electrical engineering 50% cut to 1 Jan 2027, free economic zones, FDI relief outside Tashkent city, Fergana listed areas, exporters' 50% rent and advertising compensation (PwC tax summaries, reviewed 27 Aug 2026), TIFC regime UP-48 (EY, May 2026), IT Park Zero-Risk start-up support (IT Park page, undated). None read on lex.uz yet. The report's support section groups measures by kind with who/where lines, and `/api/idea/benefits` serves the full list.

## 19 Dec 2026, licence-free entry regime

- Added Law O'RQ-1164 (13 Aug 2026): up to 3 months to start a licensed activity after a free notification. Not yet usable: the Cabinet list of covered activities and a start date were not found. Gap: find that list.

## 19 Dec 2026, Tashkent 200 mn unsecured loan

- Added one measure row: collateral-free limit for people starting a business in Tashkent raised from 100 mn to 200 mn soum (reported, Anhor.uz and Spot.uz, Sept 2026). No act number, effective date or terms found; still a gap.

## 19 Dec 2026, catering and alcohol shop rules

- Alcohol shop: sales hall at least 25 m² in cities with a separate entrance, started by a notice to the tax inspectorate (Cabinet Res. 75, lex.uz, confirmed). Catering rules in Annex 2 of the same resolution and Cabinet Res. 589 (food waste, 2025) and 650 (alcohol and tobacco tracking, 2025) could not be read: unknown. Also Cabinet Res. 589 (16 Sep 2025): grease trap mandatory for cafes from 1 Jul 2026, cleaned monthly; fume capture for open-flame cooking (reported via Kun.uz). Costs of these: unknown. `manual_facts.csv` 60 rows.

## 19 Dec 2026, startup costs and competitor counts

- Startup cost by business type: no sourced figures exist. The only Uzbek article found (yuz.uz, 21 May 2026) is advertising and gives no soum amounts, only a "3 to 6 months of costs" rule of thumb with no basis. Fit-out, equipment and stock stay user inputs; the report must not offer defaults. Russian cafe guides are in roubles for another market and were not used.
- Competitor counts by district: SIAT has operating firms by activity only nationally. District totals of all firms exist (SIAT 2044/2046/2049, in the main data folder). A count of cafes, shops and so on per district would need OpenStreetMap or 2GIS; Overpass (overpass-api.de) returned HTTP 406 to the browser pane on 19 Dec 2026, so nothing was collected. A person could run the query locally.

## 19 Dec 2026, salary by job

- Official wages exist only by sector and region (SIAT, Statistics Committee), never by job title. Advertised salaries by job from hh.uz (reported): seller or cashier 6.6 mn soum, sales manager 10.5 mn, call-centre operator 7 mn (Jan 2026); catering 2.65 mn and security 1.59 mn (Jul–Sep 2025, national, weak); Tashkent all-vacancy average 5.08 mn (Jul–Sep 2025). Wide, inconsistent ranges: shown as reference only. `manual_facts.csv` 55 rows. `salary_benchmarks()` now includes them.
- Not collected: Telegram and OLX job posts (terms), Statistics Committee wage by occupation (none found).

## 19 Dec 2026, rent sources

- `rent_minimum_tashkent_2026.csv`: state minimum rent per m² by land-tax zone 1–5 and 8 use types (Tashkent City Council decision of 27 Dec 2025, in force 1 Jan 2026, reported via buxgalter.uz; 45 rows; base 48,000 soum inferred and cross-checked with the 2027 draft). It is a floor: trade zone 1 is 91,200 soum a month per m² against asking rents around 250,000 in the HATA sample. District-to-zone map not found.
- Office rents (CMWP via Gazeta.uz, end 2025): class A/A+ USD 30–40, B/B+ USD 20–35 per m² per month; vacancy 16%. Offices only; no shop rent source beyond the HATA sample. `manual_facts.csv` 44 rows.
- `formulas.py`: `min_rent_floor()`; `report.py` compares the user's rent with the floor.
- CBU Q2 2026 real estate review has no commercial rents (apartments only).
- Retail and warehouse: shopping centres USD 15–70 per m² a month, vacancy 18% (CMWP end 2025); central street retail USD 24–31 (billz.io, weaker source); warehouses USD 8.86 national average; typical deposit 2–3 months. `manual_facts.csv` now 49 rows.

## 19 Dec 2026, example report

- Added `report.py`: builds a full sourced report for one example idea from the formulas and the measures list (staff, payroll, rent, utilities, startup budget, tax, runway, break-even, legal form, matching measures). Rural measures are excluded for Tashkent by default (Zareph, 19 Dec: Tashkent is a city). In the example the cafe loses money at 90 mn soum revenue (break-even 135 mn), and the output says so.
- `government_measures.csv` now has `business_types` and `tashkent_fit` columns (12 columns, 82 rows); `report.py` and `check_research.py` use them. The assignments are my judgement from each row's applies_to text, not sourced: review them. Draft rows show as DRAFT in the report.

## 19 Dec 2026, grocery sanitary rules

- Added 4 facts from SanQvaN 0068-24 (in force 14 Jun 2024, lex.uz): fridge 4 °C and freezer -18 °C limits, cleaning twice a day, separate raw and ready food, staff medical exam (interval unknown). `manual_facts.csv` now 40 rows. No fee or area minimum exists in this document.

## 19 Dec 2026, district categories

- Category system: 208 districts and cities in 5 categories from 2023 (decree reported by Kun.uz). Category 4 and 5 get interest compensation (capped at 40% of base rate) and guarantees up to 75%; category 5 gets 1% profit, turnover and social tax (extended 2026 to 2028, Law No. 1205). The list of category 5 districts and the category of Tashkent districts were not found; PQ-49 (5 Feb 2026) has no Tashkent district in its heavy-district list. Shown as unknown. `government_measures.csv` 82 rows, `manual_facts.csv` 36.

## 19 Dec 2026, mahalla and family-business loans

- New `check_research.py`: checks field counts, allowed status labels and an https source on every non-unknown row of `government_measures.csv` and `manual_facts.csv`. Run it before each commit. Passes on 81 + 35 rows.

- Added three rows (reported, no act number): family business loans up to 50 mn soum at 12% in 37 heavy districts and 17.5% elsewhere; unsecured loans up to 150 mn soum for home guesthouses and mini-processing; "Mahalla loyihasi" interest subsidy 4 pp (production) and 6 pp (processing) from 1 Mar 2026. These mostly target mahalla and rural projects; Tashkent eligibility unknown. `government_measures.csv` now 81 rows.

## 19 Dec 2026, clinics, education, retail

- Clinic: licence applied for online (license.gov.uz), decision within 30 days; fees and minimums unknown.
- Education: the 2025 draft licence terms (10 × BHM fee, 2,500 m² etc.) are for colleges and universities, not tutoring centres; recorded as DRAFT. Rules for small training centres unknown.
- Retail: VMQ-393 (20 Jul 2026): wholesale cash limit 25 mn soum; QR payment duty for all trade and service entities from 1 Jul 2026. Possible conflict with the PF-175 cash cap (400 × BHM); both shown with scope. `manual_facts.csv` 35 rows, `government_measures.csv` 78 rows.

## 19 Dec 2026, rent gaps

- Market stall fees in Tashkent: only percentage rises from a Feb 2025 draft hokimiyat resolution (stalls up 10–30%); no soum amounts, so nothing added.
- State-property lease prices (davaktiv.uz Tashkent PDF, would give starting rents per m²) are blocked to automated fetching by robots.txt; not collected. A person could download the PDF and add it.

## 19 Dec 2026, 2027 draft budget law

- Added 5 draft rows from the 2027 State Budget Law draft (not adopted): main tax rates unchanged; minimum state-lease rents up 6% (non-residential Tashkent 50,880 soum per m² a month); excise up 5% from 1 Apr 2027; single alcohol permit fee 10% of BHM; automatic VAT refund. `government_measures.csv` now 76 rows.
- Conflict flagged: VAT refund deadline is 7 days (buxgalter.uz), 3 days (PF-95, lex.uz) or unstated (kun.uz). Rows from drafts must carry the draft label on the page.
- Withdrawn from the draft per kun.uz: abolishing the 1% cashback, mandatory social tax for the self-employed.

## 19 Dec 2026, interest compensation

- Confirmed on lex.uz: PQ-322 (31 Oct 2025, amended by PF-240): soum loans get the part of the rate above base + 4 pp compensated, up to 10 pp (above 18% at base 14%, derived), on up to 5 bn soum for project loans and 3 bn for working capital; "2+3" rule; loans issued 10 Dec 2025 to 31 Dec 2030; all entities regardless of rating.
- PF-240 (3 Dec 2025): women-led SME loans up to 25,000 × BHM at base + 10 pp, 70% guarantee, at least 10 jobs. `government_measures.csv` now 71 rows.
- `formulas.py`: `interest_compensation()` and its cited rates.
- PF-193: still no lex.uz text; coverage suggests district headquarters decide case by case, so no percentage is shown.

**Pharmacy (added)**: manager needs higher pharmaceutical education (Cabinet Res. 185, confirmed); 10% shelf space for medicinal-plant products (2022, reported); minimum area and distance rules unknown. `manual_facts.csv` now 31 rows.

**Still missing**: pharmacy licence passport text (Cabinet Res. 80, annex 29), 5th-category district list (one search found none), PF-193 text, daryo.uz 12 Nov 2026 article on 1% profit tax and 20-year exemptions for large urban development projects (page would not load; relevant only to big projects).

## 19 Dec 2026, Law No. 1205

- Tashkent city (PQ-279, reported via UzDaily and Anhor): vacant state buildings free for up to 10 years and plots up to 1,500 m² free for up to 15 years for small manufacturing and service firms, from 1 Aug 2026. `government_measures.csv` now 69 rows.

- Added Law No. 1205 (signed 11 Dec 2026, reported via Spot.uz): 1% social tax on wages of technical-college trainees under 30 (Sep 2027 to 2030); 1% taxes in 5th-category districts (Tashkent unlikely); textile and livestock VAT relief. `government_measures.csv` now 67 rows.
- Reminder for the page: the PF-175 "Second Chance" penalty amnesty ends 31 Dec 2026.

## 19 Dec 2026, formulas batch 2 (branch restarted from main after PR 10 merge; PR 11)

- `headcount()` now uses the 21-day minimum leave (Labour Code, reported via kun.uz) instead of a 10% guess; only "other absence" stays an ASSUMPTION (default 0).
- `legal_form_options()`: flags activities removed from the self-employed list (PF-50) and the 1 bn soum limit for the 1% rate.
- Self-employed exemption conflict flagged in `government_measures.csv` (Spot.uz vs PQ-247 on lex.uz).

## 19 Dec 2026, measures by business type

**Collected** (`government_measures.csv`, now 63 rows)
- Hotels and tourism (PF-175 tourism part, via Spot.uz): hotel subsidy to 2029, 0.1 property/land tax coefficient to 2030, interest compensation above 16% (loans up to 50 bn soum new build), TRK Invest 30 bn soum at 12%, 0% VAT for inbound tour operators.
- Tax administration PF-95 (lex.uz): free tax reporting for new businesses for 6 months, no audit if medium risks fixed in a month, 3-day VAT refunds from 2027, e-auction for state market space.
- 1 Jan 2026 changes (Spot.uz summary): self-employed list cut from 104 to 72 (retail, hairdressing, catering, tutoring removed, so these need sole-proprietor or LLC status); women's loans up to 25,000 × BHM, guarantees up to 70%; 1-year profit tax holiday for new VAT payers; manufacturers' advertising reimbursed up to 250 mn soum.
- Exporters (18 Aug 2026 dialogue): currency rules eased, 50% marketplace and warehousing cost compensation.

**Still missing**: lex.uz confirmation for the Spot.uz items; the 72-activity self-employed list itself (lex.uz/docs/7681520).

## 19 Dec 2026, formulas batch

**Built** (`formulas.py`, `FORMULAS.md`)
- `headcount()`: staff per post from opening hours and people needed at once, using the 40 h/week Labour Code norm (reported) and a 10% absence share (ASSUMPTION, editable).
- `max_affordable_staff()`: how many people a payroll budget holds at a given wage plus 12% social tax.
- `salary_benchmarks()`: minimum wage, SIAT 506 sector average, SIAT 522 Tashkent average (12,300,801 soum, 2026-Q3), all labelled reference.
- `utility_usage()`: kWh and gas from an equipment list (rated power × hours × days × load factor 0.6 ASSUMPTION); feeds `utilities()`.
- All assumptions sit in one `ASSUMPTIONS` dict with no source, so the page can show them as editable.

**Still missing**: Labour Code article number for the 40 h week and the annual leave minimum (would replace part of the absence ASSUMPTION).

## 19 Dec 2026, batch 4 (sector rules)

**Collected** (`manual_facts.csv`, now 27 rows)
- Pharmacy: GPP certificate 8.3 mn soum (main) / 3.2 mn (branch), required for private pharmacies from 1 Jan 2026, valid 3 years, re-inspection every 9 months; fine for no licence up to 300 × BHM.
- Beauty: cosmetology procedures need a medical licence and a doctor (Ministry of Health, no act number); no licence found for hairdressing.
- Catering: 2026 Tashkent alcohol permit caps 600,000 soum (catering) and 1.2 mn (other), replaced by 10% of BHM from 2027; cash for alcohol allowed from 1 Jun 2026. Other catering rules were already in from DP-100.

**Still missing**: pharmacy licence passport details (Cabinet Res. 80, annex 29: premises, staff, deadline); Tashkent terrace and sidewalk rules (daryo.uz page would not load); stat.uz hairdressing and beauty spending release (stat.uz blocks this fetcher; try via the browser).

## 19 Dec 2026, batch 3

**Collected** (`government_measures.csv`, now 44 rows)
- Women: PQ-96 (7 Mar 2025, lex.uz) USD 100 mn credit lines, 7 years, 3 years grace, Hamroh on-lends at base + 2 pp; PF-103 (14 Mar 2025, reported) HAMROH unsecured loans up to 100 mn soum and grants up to 50 mn soum; "Daromadli ayol" 2026 programme (announcement only).
- Franchising: draft resolution (project 11735, discussion to 25 Dec 2026), marked DRAFT: 50% franchise-fee subsidy up to 150 × BHM, 5% profit tax for franchisors, loans up to 5 bn soum outside Tashkent.
- IT Park reform: in Tashkent, benefits only for exporters; act number still not found.

**Still missing**: end-borrower rates for women's loans; franchise act once signed; sector rules (catering, beauty, pharmacy).

## 19 Dec 2026, evening

**Collected**
- `government_measures.csv` now 36 rows. Added PQ-279 (27 Jul 2026, Tashkent city development 2026–2027, lex.uz): Industrial Development Fund loans to buy up to 1,000 m² in multi-storey industrial buildings (7 years, up to 2 years grace, 10% in soum, bank margin 4%), infrastructure-fee exemption, vacant social-facility space for up to 5 years, free technical-school buildings for firms training 3,000+ people a year, 175 bn soum for tourist streets. Added Tashkent unsecured start-up loan limit raised to 200 mn soum (reported, headline only; no act found yet). Added LRU-1099 (in force 1 Mar 2026): fire-suppression and fire-alarm installation now need a licence; non-residents can apply via a permanent establishment.
- `manual_facts.csv` now 19 rows. LLC registration fee found: 1 × BHM (440,000 soum, derived), foreign-invested enterprise 10 × BHM, licence for retail sale of medicines 10 × BHM (Law on state duty as amended by ZRU-619; reported because later amendments were not checked). Business census as of 1 Oct 2026 (Cabinet Res. 557), results due by 1 Sep 2027.
- `formulas.py`: LLC and foreign-invested registration fees added to `RATES`.

**Still missing**
- PF-193 interest-compensation percentage and period: anhor.uz says only "a part" of interest; the lex.uz text has not been found.
- Act behind the Tashkent 200 mn soum unsecured loan limit (rate, term).
- Whether the state-duty annex was amended after 2020 (to confirm the 1 × BHM LLC fee).
- Full current licence list (ZRU-701 Appendices 1–3 as amended).
- Women-entrepreneur and franchise programmes; IT Park decree numbers; sector rules (catering, cosmetology, pharmacy).

## 19 Dec 2026, 16:45 Tashkent time

**Collected**
- `government_measures.csv`: 30 measures from 2025–2026 acts. Confirmed on lex.uz: DP-100 (26 May 2026; tax, 6% VAT, catering, alcohol fees, audits), PF-175 (27 Aug 2026; 3-year inspection moratorium, amnesty to 31 Dec 2026, guarantees up to 75%, 5 bn soum loans at base − 2 pp, Kelajak tadbirkori), PF-176 (26 Sep 2025; refinancing, champion loans), PQ-210 (1 Jun 2026; youth loans up to 100 mn / 300 mn / 2 bn / 10 bn soum, Tashkent youth incubator), PQ-148 (20 Apr 2026; Youth Entrepreneurship Fund, utility connection costs). Reported: PF-193 (11 Sep 2026; 50 mn soum per employed family, interest compensation), 1% turnover tax for sole proprietors, IT Park benefits, CBU base rate 14%.
- `formulas.py` + `FORMULAS.md`: payroll, net wage, rent, utilities, tax on sales, startup budget, months of runway, break-even revenue, loan payment. Worked example runs.

**Still missing**
- PF-193 full text on lex.uz (interest compensation percentage and period).
- Exact LLC registration fee; full licence list (Appendices 1–3 of ZRU-701, current text).
- Tashkent-city-only programmes (khokimiyat), women-entrepreneur programmes, franchise support.
- IT Park: decree numbers for current benefits and the 2028 change.
- Sector-specific rules: catering sanitary requirements, beauty salon/cosmetology licensing, pharmacy distance rules.

## 19 Dec 2026, 16:20

- Utility tariffs for businesses (electricity, gas, water, sewerage, heating, waste): `utility_tariffs_tashkent_business.csv`.
- HATA commercial rent sample (70 listings, OLX copies dropped): `rent_listings_hata_*`. OLX and Uybor rules ban automated collection; Listee blocks crawlers.

## 19 Dec 2026, 15:50

- 15 SIAT series (district population, district wages, firms and wages by activity, Tashkent employment, CPI, market prices, rental services), plus registration and licence facts. See `README.md`. Opened PR 10.
