# Fact check: us-wealth-distribution

This check covers the September 2026 release. The README now quotes the December 2026 release (to 2026 Q3), which revised the recent quarters.

Numbers to recompute from `data/*.csv` (quarters `1989:Q3` and `2026:Q2`; groups TopPt1 = top 0.1%, RemainingTop1 = next 0.9%, Next9, Next40, Bottom50), and spot-check the CSVs against `archive/`:

- Total net worth 2026:Q2 (sum of five groups, `wealth-by-group.csv` net_worth, US$ million) 185,651,024 ("about $186 trillion"); 1989:Q3 20,440,523.
- Top 0.1% net worth share (`wealth-shares-by-group.csv` net_worth_pct): 8.6 (1989:Q3, "9%"), 15.0 (2026:Q2). Bottom 50%: 3.5, 2.3. Bottom 50% minimum 0.4 in 2010:Q4, 2011:Q1, Q2, Q4 and 2012:Q1 (0.5 in 2011:Q3; "about 0.4% in 2010 to 2012").
- Top 1% share = TopPt1 + RemainingTop1: 22.8 to 32.5 ("22.8% to 32.5%"). Top 10% (adding Next9): 60.8 to 68.9 ("61% to 69%"). Bottom 90% (Next40 + Bottom50): 39.2 to 31.1.
- Households 2026:Q2: top 0.1% 136,779 ("about 137,000"); bottom 50% 67,616,544 ("about 68 million"); top 0.1% 103,864 in 1989:Q3. Top 0.1% net worth over bottom 50% net worth, 2026:Q2: 27,867,091 / 4,278,038 = 6.5 ("about six and a half times").
- Net worth per household (`net_worth_per_household_usd`): top 0.1% 16,919,799 to 203,738,081 ("$17 million", "$204 million"); bottom 50% 15,433 to 63,269 ("$15,000", "$63,000"); ratio 1,096 to 3,220 ("about 1,100 to 1", "about 3,200 to 1").
- Asset mix (`asset-mix-by-group.csv`): top 0.1% equities 16.94% (1989) and 57.35% (2026) of assets; private business (miscellaneous_other_equity) 16.97% in 2026. Bottom 50% 2026: real estate 46.93%, consumer durables 21.12%, liabilities 58.36% of assets (57.89% in 1989). Next 40% 2026: DB 15.46 + DC 9.10 = 24.56 ("25%") pensions, real estate 37.25 ("37%").
- Shares of the all-household total: top 0.1% corporate equities and mutual fund shares 14.6 (1989, "15%") and 25.0 (2026); top 1% 28.2 + 14.6 = 42.8 (1989) and 25.0 + 25.9 = 50.9 (2026, "51%"). Bottom 50% real estate 12.0 (1989) and 9.7 (2026, "about a tenth"); equities 1.1 and 0.6.
- Licence quote: Federal Reserve Board copyright statement, `archive/federalreserve-disclaimer.html` (live at https://www.federalreserve.gov/disclaimer.htm); "Last Update: September 18, 2026" in `archive/dfa-page.html`.
- The 12 quarters with a `minimum_wealth_cutoff_usd` for four groups, Bottom 50% blank; `corporate_and_foreign_bonds_pct` blank from 2016:Q2 except 2021:Q3.

Recompute (dataset root; Node 18+, no dependencies): `node scripts/build.mjs` rebuilds `data/` from `archive/` and enforces the accounting identities.
