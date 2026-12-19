# Progress log: Tashkent business-report data

Newest first. Each entry: what was collected, where it is, what is still missing.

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
