# Tashkent data for the "business idea" report

Collected 19 Dec 2026 for the layers marked "find" in `research/reports/Tashkent business report data sources.md` (project files). Facts only. Every number below comes from the file it names; nothing is estimated.

## How it was collected

- SIAT (Statistics Committee, licence CC BY 4.0): the static JSON download for each series, `https://api.siat.stat.uz/media/uploads/sdmx/sdmx_data_<id>.json`, pulled through a browser on Zareph's computer because cloud sandboxes can't reach `api.siat.stat.uz`. The API itself throttles after about 15 quick calls (HTTP 429, wait ~35 s); the static files did not.
- Files are wide CSVs: `siat_id, code, name_en, <period columns>`. Codes: SOATO for places (1726 = Tashkent city, 1726xxx = districts), NACE letters for activities. To keep files small, annual series start in 2016 and quarterly/monthly series in 2024 (market prices: 2026 only). The full history is in the SIAT files.
- A blank cell means SIAT gave 0 where the place did not exist yet (Yangikhayot district, created 2021) or a seasonal good had no price. Real zeros (activities T and U) are kept.
- Non-SIAT facts (rent, registration, licences) are in `manual_facts.csv`, one row each with status and link.

## SIAT files (status: confirmed, official dataset)

| File | SIAT id | What | Unit | Geography | SIAT last modified |
|---|---|---|---|---|---|
| `population_districts_annual.csv` | [246](https://siat.stat.uz/data/246/?lang=en) | Permanent population, 1 January | thousand persons | Tashkent + 12 districts | 2026-11-12 |
| `population_districts_quarterly.csv` | [3404](https://siat.stat.uz/data/3404/?lang=en) | Permanent population, quarterly | thousand persons | Tashkent + 12 districts | 2026-11-11 |
| `wages_districts_annual.csv` | [500](https://siat.stat.uz/data/500/?lang=en) | Average nominal monthly wage | soum | Tashkent + 12 districts | 2026-07-08 |
| `wages_districts_quarterly.csv` | [522](https://siat.stat.uz/data/522/?lang=en) | Average nominal monthly wage, year to date | soum | Tashkent + 12 districts | 2026-10-27 |
| `wages_by_activity_national_annual.csv` | [464](https://siat.stat.uz/data/464/?lang=en) | Average monthly wage by activity | soum | Uzbekistan | 2026-07-08 |
| `wages_by_activity_national_quarterly.csv` | [506](https://siat.stat.uz/data/506/?lang=en) | Average monthly wage by activity, year to date | soum | Uzbekistan | 2026-10-27 |
| `employment_by_activity_tashkent_annual.csv` | [2803](https://siat.stat.uz/data/2803/?lang=en) | Employed population by activity | thousand people | Tashkent city | 2026-04-17 |
| `enterprises_operating_by_activity_national_annual.csv` | [697](https://siat.stat.uz/data/697/?lang=en) | Operating enterprises by activity, 1 January, without farms | units | Uzbekistan | 2026-01-26 |
| `enterprises_inactive_by_activity_national_annual.csv` | [3374](https://siat.stat.uz/data/3374/?lang=en) | Inactive enterprises by activity, 1 January | units | Uzbekistan | 2026-01-26 |
| `enterprises_liquidated_by_activity_national_annual.csv` | [3375](https://siat.stat.uz/data/3375/?lang=en) | Liquidated enterprises by activity, Jan–Dec | units | Uzbekistan | 2026-01-26 |
| `enterprises_operating_by_activity_national_monthly.csv` | [2143](https://siat.stat.uz/data/2143/?lang=en) | Operating enterprises by activity, 1st of month, **with** farms | units | Uzbekistan | 2026-10-14 |
| `new_small_medium_businesses_tashkent_monthly.csv` | [2117](https://siat.stat.uz/data/2117/?lang=en) | New small and medium businesses, cumulative from 1 January | units | Tashkent city | 2026-10-14 |
| `cpi_tashkent_yoy_monthly.csv` | [4692](https://siat.stat.uz/data/4692/?lang=en) | Consumer price index vs same month last year | percent | Tashkent city | 2024-01-18 (metadata date; data run to 2026-M11) |
| `market_prices_tashkent_monthly.csv` | [3780](https://siat.stat.uz/data/3780/?lang=en) | Average prices of 41 goods in markets | soum per kg (or as named) | Tashkent city | 2026-12-16 |
| `rental_services_volume_districts_annual.csv` | [4472](https://siat.stat.uz/data/4472/?lang=en) | Volume of rental services | billion soum | Tashkent + 12 districts | 2026-11-12 |

## Headline values (confirmed unless marked)

- **Population, 1 Jan 2026 (SIAT 246):** Tashkent 3,222.3 thousand. Largest districts: Almazar 462.8, Shaykhantakhur 409.4, Yunusabad 356.4. Smallest: Bektemir 84.7. Latest quarterly value (SIAT 3404, 2026-Q3): 3,278.5 thousand.
- **Average wage by district, Jan–Sep 2026 (SIAT 522):** Tashkent 12,300,801 soum. Highest: Yunusabad 15,195,541; Mirabad 14,401,892. Lowest: Uchtepa 6,495,458; Yangikhayot 6,716,133.
- **Average wage by activity, Uzbekistan, Jan–Sep 2026 (SIAT 506):** accommodation and food services 5,359,201; trade 7,694,423; information and communication 17,006,880; other services 6,132,375 soum.
- **Employment in Tashkent, 2025 (SIAT 2803):** trade 241.6, accommodation and food services 77.1, ICT 71.1, other services 96.2 thousand people.
- **Operating firms in accommodation and food services, Uzbekistan:** 30,374 on 1 Jan 2026 without farms (SIAT 697); 38,201 on 1 Dec 2026 with farms (SIAT 2143). The two series use different definitions; don't compare them directly.
- **New small and medium businesses in Tashkent, Jan–Nov 2026 (SIAT 2117):** 18,419 (Jan–Nov 2025: 16,973).
- **Tashkent CPI, Nov 2026 vs Nov 2025 (SIAT 4692):** 107.1 (7.1% a year).
- **Rental services volume, Tashkent, 2025 (SIAT 4472):** 5,153.7 billion soum. This is the value of rental services sold, **not** a rent per m².

## Checks run

- District population sums equal the Tashkent total exactly in SIAT 246 (2020, 2021, 2025, 2026) and 3404 (2026-Q1, 2026-Q3).
- The Jan–Sep 2026 wage press release ([stat.uz PDF](https://stat.uz/img/news/ish_haqi_eng_mediana_bilan_p68500.pdf)) matches SIAT: Tashkent 12,300.8 thousand = SIAT 522 2026-Q3; accommodation and food 5,359.2 thousand = SIAT 506 row I 2026-Q3. **So the sector figures in that release are national, not Tashkent** (an open question from the source report, now answered).
- Kun.uz's Q1 2026 figure for Tashkent (11.7 million) matches SIAT 522 2026-Q1 (11,684,262).

## Values that look inconsistent or need care

1. **Wages exclude small businesses.** SIAT notes on 506 and 522: "Excluding agricultural and small business entities". A small cafe's wages are not in these averages. Show this caveat beside any wage figure.
2. **Rental services: districts don't add up to the city.** 2025: city 5,153.7 vs district sum 4,452.1 billion soum (gap 701.6); 2024 gap 52.2. SIAT gives no explanation.
3. **Population press release vs SIAT.** UzDaily, citing the Statistics Committee, reported 1 Apr 2026 populations of Olmazor 419,600, Yunusobod 395,000, Shayxontohur 374,600. SIAT 3404 now shows 464.2, 357.9 and 410.3 thousand for 2026-Q1. SIAT 246 notes that 2010–2026 were recalculated from the 15 Jan 2026 census, which may explain it; not confirmed.
4. **Sergeli population drop in 2021** (285.3 to 190.2 thousand) matches the creation of Yangikhayot district (113.2 thousand in 2021), a boundary change, not a real fall.
5. **Mining employment in Tashkent city** jumps from 7.1 thousand (2019) to 26.3 thousand (2020) in SIAT 2803. Cause unknown; likely where head offices are registered, but no source says so.
6. **Other services (activity S) wage** swings: 7,189,130 (2025-Q4) to 4,970,245 (2026-Q2) to 6,132,375 (2026-Q3). The year-to-date basis may explain part of it, but not the size of the swing.
7. **Monthly operating firms jump in Nov–Dec 2026** across activities (e.g. trade 170,555 to 181,146 to 184,646). This is the same jump already logged as BK-011; cause unconfirmed.
8. **CPI metadata date (2024-01-18) is older than the data** (to 2026-M11).
9. SIAT 506 row I, 2024-Q2 is stored as 4396514.41084611, with more decimals than every other cell. Harmless, but it shows the value was computed, not typed.

## Could not be collected, and why

- **Firms by activity per district (e.g. cafes in Chilanzar):** SIAT's activity series (697, 3374, 3375, 2143) have no regional rows. No official table found.
- **Wages by activity for Tashkent only:** SIAT has only the national split (464, 506) and the district totals (500, 522).
- **Commercial rent per m² (shops, offices):** there is no official series. SIAT 4472 is a total value, not a rate. The Central Bank's rent figure is for apartments only (in `manual_facts.csv`).
- **LLC registration fee in soum:** the official service list points to the Law on state duty without a number. Not confirmed.
- **Licences for catering, hairdressing, general retail and IT:** only items 1–30 of Appendix 1 of Law ZRU-701 could be read (unofficial English copy). Appendices 2 and 3 and later amendments were not checked. Don't say "no licence needed" yet.
- **Loans and support programmes, Central Bank lending rates:** not collected in this pass.

## Utilities for businesses in Tashkent (added 19 Dec 2026)

`utility_tariffs_tashkent_business.csv` lists electricity, gas, water, sewerage, heating and waste tariffs for legal entities, each with its legal basis and effective date. All are **reported** through one source, [buxgalter.uz, 17 Dec 2026](https://buxgalter.uz/oz/publish/doc/text204075_uzbekistonda_yuridik_shahslar_kommunal_hizmatlar_uchun_qancha_tulaydi_amaldagi_tariflar), which names the underlying acts. The electricity figure also matches Kun.uz.

| Utility | Business tariff | Since |
|---|---|---|
| Electricity | 1,100 soum/kWh incl. VAT | 1 Jun 2026 (Cabinet Res. 243) |
| Gas | 2,000 soum/m³ incl. VAT | 1 Jun 2026 (Cabinet Res. 243) |
| Water | 3,000 soum/m³ excl. VAT | 15 Dec 2023 (Tashkent City Council) |
| Sewerage | 2,200 soum/m³ excl. VAT | 15 Dec 2023 |
| Heating | 746,665.18 soum/Gcal excl. VAT | 17 Dec 2026 |
| Solid waste | 89,977.57 soum/m³ excl. VAT; 119,969.79 from 1 Jan 2027 | 2026 / 2027 |

A monthly utility bill can only be **derived** from consumption the user enters (kWh, m³, Gcal, m³ of waste) × these tariffs. No source gives typical consumption for a cafe or shop.

Check before showing: the heating tariff for "other legal entities" is about 2.2 times its 2025 value (342,296 to 746,665). A November 2026 news item on Tashkent water prices could not be opened, so a newer water tariff may exist.

## Commercial rent from listing sites (added 19 Dec 2026)

Terms checked on 19 Dec 2026:

- **OLX.uz:** its service rules (point 2.3) ban automated access, collection and reuse of listings, including for commercial use. **Not used.**
- **Uybor.uz:** its rules (1.4.1, 2.6, 3.2) forbid automated systems and copying for commercial or other purposes without the operator's consent. **Not used.**
- **Listee.uz:** robots.txt disallows `/` and its API. **Not used.**
- **HATA (hata.uz):** its terms say nothing about data collection, and robots.txt allows listing pages (it disallows `/api/` and search). **Used**, as Zareph chose on 19 Dec.
- **Anhor.uz** is a news site; its rent articles are reports, not listings.

`rent_listings_hata_sample_2026-12-19.csv` holds the Tashkent commercial rent listings on the first 12 pages of hata.uz/listings/rent/commercial_root/tashkent on 19 Dec 2026 (359 listings). **The 289 listings that HATA marks as imported from OLX were dropped**, because OLX's rules forbid reusing them. That leaves 70 listings entered on HATA itself. Only listing id, link, type, district, date, asking price, parsed area and title were kept: no names, phones or descriptions.

How the per-m² rate was **derived** for each listing (column `price_interpretation`):
- Area was parsed from the title, or else the description (first "N м²/м2/кв" match). 13 listings had no area.
- If the text states a per-m² rate, or the price is 60 USD or less, the price is read as USD per m² per month. Otherwise it is read as the monthly total and divided by the area. Two listings whose text mentions a per-m² rate but ask 5,550 and 7,200 were treated as totals.
- Rates under 2 or over 150 USD/m² are flagged `outlier` and left out of the summary (one listing at $1).
- HATA shows prices with "$" (currency code `$$`); they are taken as USD.

`rent_listings_hata_summary_2026-12-19.csv` is the result. These are **observed asking prices**, not agreed rents. The sample mixes shops, offices, warehouses and whole buildings.

| District | Listings with a rate | Median USD/m²/month | Range |
|---|---|---|---|
| All Tashkent sampled | 57 | 18.75 | 3.6–50 |
| Yakkasaray | 14 | 20.84 | 10–50 |
| Yunusabad | 12 | 13.78 | 3.6–25 |
| Mirzo Ulugbek | 12 | 20.53 | 12.5–30.67 |
| Mirabad | 8 | 20.00 | 6.12–35 |
| Yashnabad | 7 | 14.71 | 5.01–21 |
| Shaykhantakhur, Yangikhayot, Almazar, Chilanzar | 1 each | too few to show | |

No HATA-entered listings were found for Uchtepa, Bektemir or Sergeli. Several listings come from the same agencies, so the sample is not independent. The all-city median sits inside CMWP's ranges (offices $27–35, shopping centres $15–70, street clusters $14–62), which are city-wide figures for different property types.
