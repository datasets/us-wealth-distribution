US households held about $186 trillion of net worth in the second quarter of 2026, according to the Federal Reserve's Distributional Financial Accounts. The richest 0.1% of households, about 137,000 of them, held 15% of it, about six and a half times what the poorest 50%, about 68 million households, hold together: 2.3%. This dataset has the quarterly figures from 1989 to 2026 for five wealth groups: the top 0.1%, the next 0.9%, the next 9%, the next 40% and the bottom 50%, with each group's assets and liabilities by type.

## What stands out

- **The top 0.1% share rose from 9% to 15%.** It held 8.6% of net worth in the third quarter of 1989 and 15% in the second quarter of 2026. The top 1% (the top 0.1% plus the next 0.9%) went from 22.8% to 32.5%, and the top 10% from 61% to 69%. The bottom 90% together fell from 39% to 31%.
- **The bottom 50% fell to almost nothing after the 2008 crisis and has only partly recovered.** Its share was 3.5% in 1989 and bottomed at about 0.4% in 2010 to 2012 (0.4% or 0.5% in every quarter). It is 2.3% now. In dollars the group is far richer than in 1989 (about $63,000 a household against $15,000) but the top 0.1% went from about $17 million a household to about $204 million, so the top-to-bottom gap in average wealth widened from about 1,100 to 1 to about 3,200 to 1.
- **Stocks dominate the top, houses and cars the bottom.** Corporate equities and mutual fund shares are 57% of the top 0.1%'s assets (17% in 1989), and the group holds 25% of all household equities (15% in 1989); the top 1% holds 51%. Private businesses are another 17%. The bottom 50% keeps 47% of its assets in real estate and 21% in consumer durables, such as cars, and owes debts equal to 58% of its assets, little changed since 1989. Pensions are the middle's wealth: the next 40% holds 25% of its assets in pension entitlements and 37% in real estate.
- **The bottom 50% owns about a tenth of the housing and almost no stocks.** It holds 9.7% of household real estate (12% in 1989) and 0.6% of corporate equities and mutual fund shares (1.1% in 1989).

## Data

Three CSV files, one row per quarter and wealth group (148 quarters from 1989 Q3 to 2026 Q2, five groups, 740 rows each). Wealth groups are ranked by net worth, not income. `group` is the Fed's own code (`TopPt1`, `RemainingTop1`, `Next9`, `Next40`, `Bottom50`) and `group_label` its name (Top 0.1%, Next 0.9%, Next 9%, Next 40%, Bottom 50%). The key is `quarter` plus `group`.

- `data/wealth-by-group.csv`: the levels. Net worth, assets and liabilities by type in US$ million at the prices of the day (nominal; no inflation adjustment), the number of `households` in each group, the minimum wealth needed to enter the group (`minimum_wealth_cutoff_usd`, published only for survey quarters) and `net_worth_per_household_usd` (computed here: the group's mean, not its median). Columns use the Fed's names: real estate, consumer durables, deposits, corporate equities and mutual fund shares, DB and DC pension entitlements, life insurance reserves, annuities, miscellaneous other equity (the private businesses the Fed's simplified tables call "Unincorporated businesses"), home mortgages, consumer credit and more.
- `data/wealth-shares-by-group.csv`: the Fed's shares. For every column above, the percentage of all US households' total held by the group (the columns end `_pct`; five groups add to 100 within rounding). The top 0.1%'s share of equities is `corporate_equities_and_mutual_fund_shares_pct` in the `TopPt1` rows.
- `data/asset-mix-by-group.csv`: computed here from the levels. Each asset type as a percentage of the group's total assets, plus liabilities, home mortgages and consumer credit as a percentage of assets.

## Method and caveats

- **Source tables.** Built from the Fed's `dfa-networth-levels-detail.csv` and `dfa-networth-shares-detail.csv` (inside `dfa.zip`), the "net worth" percentile-group tables with the full asset and liability breakdown. Their data was last updated on 18 September 2026. The Fed's by-income, by-age, by-generation, by-education and by-race tables are not included.
- **Estimates, not a census.** The DFA allocate the Financial Accounts of the United States (Z.1) household totals across groups using the triennial Survey of Consumer Finances (SCF). Between surveys the Fed interpolates, and after the latest survey it forecasts. The last quarter with a published wealth cutoff is 2022 Q3, which points to the 2022 survey as the latest one behind this release, so the most recent quarters are projected from it, not measured. The Fed describes the method in its [DFA pages](https://www.federalreserve.gov/releases/z1/dataviz/dfa/) and FEDS Notes.
- **Revisions.** Each release revises earlier quarters (the Z.1 totals and the survey data move), so numbers here can differ from older publications of the same series.
- **Nominal dollars.** No inflation adjustment is made. Households are the Fed's household sector counts. Per-household values are means, which for the richest groups sit far above the median.
- **Pensions.** The Fed counts stocks held through defined contribution pension plans under `dc_pension_entitlements`, not under equities, so the equities figures understate stock ownership, most for the middle groups.
- **Group sizes.** The top 0.1% is about 137,000 households in 2026 Q2 and 104,000 in 1989 Q3, because the number of households grew.
- **Missing values.** The Fed publishes no share for corporate and foreign bonds (`corporate_and_foreign_bonds_pct`) in every quarter from 2016 Q2 on except 2021 Q3; these are blank. `minimum_wealth_cutoff_usd` is blank for the Bottom 50% and for every quarter that is not an SCF quarter.
- **Checks in the build.** Net worth equals assets less liabilities, the asset and liability components add up, the five groups' shares add to 100, shares agree with levels, and no quarter is missing; the build stops and nothing is published otherwise.

## Source and licence

Board of Governors of the Federal Reserve System, [Distributional Financial Accounts](https://www.federalreserve.gov/releases/z1/dataviz/dfa/), data last updated 18 September 2026, downloaded 9 December 2026 from [dfa.zip](https://www.federalreserve.gov/releases/z1/dataviz/download/zips/dfa.zip). See `archive/PROVENANCE.md`.

The Federal Reserve Board says: "Unless otherwise indicated, information on Board's website is in the public domain and may be copied and distributed without permission. Please cite to the Board as the source of the information." ([copyright page](https://www.federalreserve.gov/disclaimer.htm).) This is DataHub's tidy compilation; it is not an official Federal Reserve product.

## Upkeep

This dataset is updated quarterly. The Fed updates the DFA a few days after each Financial Accounts release (about March, June, September and December). A GitHub Actions job runs on Mondays in those months, downloads the bundle and rebuilds the files; the data check runs before anything is committed. When a new quarter appears it opens an issue so the dated figures above are updated.
