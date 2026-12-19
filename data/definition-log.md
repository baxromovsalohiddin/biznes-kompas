# Biznes Kompas: public log of definition, rule and data changes

Updated 2026-12-19. Machine-readable copy: definition-log.json.

Status: **confirmed** = stated in SIAT metadata or a published legal act; **reported** = reported by a secondary source; primary act not public; **observed** = visible in the data; cause not confirmed by the publisher; **data-quality** = likely a publishing artefact, not a real change

## BK-001 · 2011-01-01 · boundary (confirmed)

Asaka city and Asaka district (Andijan region) merged.

**What it means for the numbers:** District series for Andijan are not comparable across 2010/2011 for these two units. No effect on regional totals.

Series: 257, 259, 2044, 2046, 2049. Source: SIAT metadata note citing Cabinet of Ministers Resolution No. 311 of 24 Dec 2010

## BK-006 · 2021-01-01 · flow spike (observed)

Liquidations jump to 48,676 in 2021 (11,547 in 2020, 24,130 in 2022).

**What it means for the numbers:** One-off; treat 2021 liquidations with caution until the cause is found.

Series: 3371. Source: SIAT series 3371. Cause unconfirmed.

## BK-002 · 2022-04-20 · register source (confirmed)

Presidential Decree PD-113 requires the Tax Committee, Statistics Agency and Ministry of Justice to use a single, consistent database of registered legal entities.

**What it means for the numbers:** Sets up the data link that later lets tax-side activity flags change a firm's status in the statistical register. Likely background to BK-004.

Series: 256, 2044, 2138, 2148, 3370, 3371. Source: SIAT metadata notes on series 256, 2044, 2138, 3370, 3371

## BK-003 · 2022-09-28 · register rules (confirmed)

Cabinet of Ministers Resolution No. 539 approves the rules for maintaining the Unified State Register of Enterprises and Organizations.

**What it means for the numbers:** Current legal basis for all register counts.

Series: 257, 256, 259, 3370, 3371. Source: stat.uz register press release, 1 Jan 2026

## BK-004 · 2023-03-01 · reclassification (observed)

Operating count falls 76,325 in one month (572,021 on 1 Feb 2023 to 495,696 on 1 Mar 2023) while registered keeps rising. Between 1 Jan 2023 and 1 Jan 2024, inactive rises from 35,104 to 203,321 and its share of registered firms from 5.6% to 29.5%.

**What it means for the numbers:** The 2024 drop in 'operating' firms (-107k, -18%) is mostly firms being re-flagged as inactive, not firms closing. Do not read 2023-2024 operating counts as a business-climate signal.

Series: 256, 2138, 2148, 3370. Source: SIAT series 2138, 256, 257, 3370. Publisher gives no explanation; cause unconfirmed.

## BK-005 · 2023-12-18 · new series (confirmed)

Inactive and liquidated series first published, with values back-filled to 2010.

**What it means for the numbers:** Pre-2023 inactive/liquidated values are retrospective reconstructions from the register, published after the rule changes.

Series: 3370, 3371. Source: SIAT metadata 'Date of first publication' for 3370 and 3371

## BK-007 · 2025-03-18 · rule change (reported)

Cabinet of Ministers Resolution No. 170 (not published on lex.uz) sets a simplified procedure to remove entities inactive for more than a year from the state register. Notices went out in April 2025; the entities were liquidated by early September 2025. The text of No. 170 has still not been found: a lex.uz search on 19 Dec 2026 lists only Cabinet resolutions Nos. 166 and 168 for 18 Mar 2025, and Resolution No. 709 (BK-008) amends the removal rules of Resolution No. 704 of 2019 without citing a No. 170.

**What it means for the numbers:** Liquidations 2025: 142,811 vs 37,708 in 2024 (x3.8). Inactive stock falls 301,017 to 196,765 and registered firms fall for the first time in the series (725,857 to 671,664). This is a register clean-up, not a wave of business failures.

Series: 257, 3370, 3371. Source: buxgalter.uz, 30 Sep 2025, citing PKM No. 170 of 18.03.2025; SIAT series 257, 3370, 3371

## BK-010 · 2025-10-01 · repeated values (data-quality)

With-farms series repeats identical values for 1 Sep and 1 Oct 2025 (national, 549,223), and for 1 Jan and 1 Feb 2026 in every region (national 572,666). The 1 Feb 2026 press release publishes 572,666 for 1 Feb, while the 1 Jan 2026 release gives no figure that includes farms, so the January value is observed, likely copied back from February.

**What it means for the numbers:** Probably values carried forward. Avoid month-on-month changes for those months.

Series: 2148. Source: SIAT series 2148, read 19 Dec 2026; stat.uz register press releases for 1 Jan and 1 Feb 2026 (https://stat.uz/img/news/registr-press-reliz-01_01_26-uz-lotin_p91398.pdf, https://stat.uz/img/news/registr-press-reliz-01_02_26-uz-lotin_p61174.pdf)

## BK-008 · 2025-11-10 · rule change (confirmed)

Cabinet of Ministers Resolution No. 709 of 7 Nov 2025, in force 10 Nov 2025 (amending No. 704 of 2019) defines inactivity: no bank account within 3 months of registration, or no transactions within 6 months of opening one. Tax authorities flag within 3 working days; after one year inactive, the entity may be removed from the register. Extended to individual entrepreneurs.

**What it means for the numbers:** Expect continued inflows to 'inactive' and further liquidations in 2026-2027 under an explicit rule. Inactive counts before and after Nov 2025 may use different criteria.

Series: 256, 3370, 3371. Source: Resolution No. 709 on lex.uz (https://lex.uz/docs/7820191); verba.legal and buxgalter.uz summaries

## BK-013 · 2026-02-01 · coverage (confirmed)

The Statistics Committee's monthly register press release switched basis without saying so. Releases up to 1 Jan 2026 (published 9 Jan 2026) state that farms and dehkan farms are excluded (474.9 thousand on 1 Jan 2026, matching series 2138). From the 1 Feb 2026 release (published 10 Feb 2026) the data are formed with farms and dehkan farms (572,666, of which 90,313 farms, matching series 2148). The 1 Dec 2026 release (published 15 Dec 2026) gives 678,323 including 106,607 farms, matching series 2148 for 2026-M12.

**What it means for the numbers:** The official headline jumps by about the size of the farm count between the January and February 2026 releases with no real change in businesses. This explains why 2026 media figures (474,899, 601,276, 678,323) are not comparable: the first is without farms, the other two with.

Series: 2138, 2148. Source: stat.uz register press releases: 1 Jan 2026 (https://stat.uz/img/news/registr-press-reliz-01_01_26-uz-lotin_p91398.pdf; https://stat.uz/img/news/registr-press-reliz-01_01_26-rus-_p43674.pdf), 1 Feb 2026 (https://stat.uz/img/news/registr-press-reliz-01_02_26-uz-lotin_p61174.pdf; https://stat.uz/img/news/registr-press-reliz-01_02_26-rus_p53878.pdf), 1 Dec 2026 (https://stat.uz/img/press-relizlar/registr_press_reliz_01_12_26_uz_lotin_p62560.pdf; https://stat.uz/img/press-relizlar/registr_press_reliz_01_12_26_rus_p30166.pdf); SIAT series 2138 and 2148, read 19 Dec 2026

## BK-011 · 2026-11-01 · flow spike (observed)

Operating count rises 30,443 in one month (528,848 to 559,291), versus 4k-11k in a typical month.

**What it means for the numbers:** Watch for revision or explanation; may be reinstatements or a batch update.

Series: 2138, 2148. Source: SIAT series 2138. Cause unconfirmed.

## BK-014 · 2026-12-01 · definition (confirmed)

The 1 Dec 2026 register press release replaces the 'small business' breakdown with 'small and medium' businesses, classified under Law ORQ-1168 using Tax Committee data (501,347 on 1 Dec 2026).

**What it means for the numbers:** Small-business counts and shares in the press releases are not comparable before and after this release. No SIAT series in our snapshot is affected.

Series: . Source: stat.uz register press release for 1 Dec 2026 (https://stat.uz/img/press-relizlar/registr_press_reliz_01_12_26_uz_lotin_p62560.pdf; https://stat.uz/img/press-relizlar/registr_press_reliz_01_12_26_rus_p30166.pdf)

## BK-009 · n/a · coverage (confirmed)

Farms and dehkan farms are excluded from all core series. SIAT publishes a parallel monthly operating series including them (2148). The gap is 93k-120k each January. The 1 Jan 2026 gap (97,767) is not a real farm count: the 2148 value for that month is observed, likely copied back from February (see BK-010). The 1 Feb 2026 press release gives 90,313 farms and dehkan farms.

**What it means for the numbers:** Always state which basis a headline uses. The excluding-farms series has no farm-related break. The official press releases switched from the excluding-farms basis to the including-farms basis in February 2026 (BK-013).

Series: 2138, 2148. Source: SIAT series 2138 vs 2148; stat.uz register press release for 1 Feb 2026 (https://stat.uz/img/news/registr-press-reliz-01_02_26-uz-lotin_p61174.pdf)

## BK-012 · n/a · repeated values (data-quality)

Navoi city (1712401) and Urgench city (1733401) have identical operating counts on 1 Jan 2023 (4,992) and 1 Jan 2026 (4,647), while their registered counts differ (5,946 vs 6,287 in 2026).

**What it means for the numbers:** At least one of the two rows is probably a copy error in the published table. Treat both cities' operating figures with caution until SIAT confirms.

Series: 2044. Source: SIAT series 2044 and 2046, pulled 28 Nov 2026
