US households held about $186 trillion of net worth in the third quarter of 2026, according to the Federal Reserve's Distributional Financial Accounts. The richest 0.1% of households, about 136,000 of them, held 13% of it, about five times what the poorest 50%, about 67 million households, hold together: 2.5%. This dataset has the quarterly figures from 1989 to 2026 for five wealth groups: the top 0.1%, the next 0.9%, the next 9%, the next 40% and the bottom 50%, with each group's assets and liabilities by type.

## What stands out

- **The top 0.1% share rose from 9% to 13%, most of it by 2016.** It held 8.6% of net worth in the third quarter of 1989, 12.6% in the third quarter of 2016 and 12.9% in the third quarter of 2026, after a high of 13.2% at the end of 2021. The top 1% (the top 0.1% plus the next 0.9%) went from 23% to 29%, and the top 10% from 61% to 68%. The bottom 90% together fell from 39% to 32%.
- **The Fed has just lowered the top's recent share.** Its December 2026 release is the first to use the 2025 household survey. It puts the top 0.1% at 12.9% in the second quarter of 2026, where the September release had 15.0%.
- **The bottom 50% fell to almost nothing after the 2008 crisis and has only partly recovered.** Its share was 3.5% in 1989 and bottomed at about 0.4% between late 2010 and early 2012. It is 2.5% now. In dollars, not adjusted for inflation, the group is far richer than in 1989 (about $69,000 a household against $15,000) but the top 0.1% went from about $17 million a household to about $176 million, so the top-to-bottom gap in average wealth widened from about 1,100 to 1 to about 2,500 to 1.
- **Stocks dominate the top, houses and cars the bottom.** Corporate equities and mutual fund shares are 59% of the top 0.1%'s assets (17% in 1989), and the group holds 22% of all household equities (15% in 1989); the top 1% holds 47%. Unincorporated businesses are another 19%. The bottom 50% keeps 54% of its assets in real estate and 19% in consumer durables, such as cars, and owes debts equal to 57% of its assets, about the same as in 1989 (58%) but down from 95% in late 2010. Pensions are the middle's wealth: the next 40% holds 25% of its assets in pension entitlements and 36% in real estate.
- **The bottom 50% owns about 12% of the housing and almost no stocks.** It holds 11.7% of household real estate (12% in 1989) and 0.4% of corporate equities and mutual fund shares (1.1% in 1989).

## Stories from this data

- [What if nobody could own more than $10 million?](https://datahub.io/blog/the-10-million-cap): America's 989 billionaires hold about $8.4 trillion. If no American could keep more than $10 million, the biggest fortunes would give up about 60% of GDP, some $59,000 for every American. But the bigger change would be in who has power.

## Data

Three CSV files, one row per quarter and wealth group (149 quarters from 1989 Q3 to 2026 Q3, five groups, 745 rows each). Wealth groups are ranked by net worth, not income. `group` is the Fed's own code (`TopPt1`, `RemainingTop1`, `Next9`, `Next40`, `Bottom50`) and `group_label` its name (Top 0.1%, Next 0.9%, Next 9%, Next 40%, Bottom 50%). The key is `quarter` plus `group`.

- `data/wealth-by-group.csv`: the levels. Net worth, assets and liabilities by type in US$ million at the prices of the day (nominal; no inflation adjustment), the number of `households` in each group, the minimum wealth needed to enter the group (`minimum_wealth_cutoff_usd`, published only for survey quarters) and `net_worth_per_household_usd` (computed here: the group's mean, not its median). Columns use the Fed's names: real estate, consumer durables, deposits, corporate equities and mutual fund shares, DB and DC pension entitlements, life insurance reserves, annuities, miscellaneous other equity (what the Fed's simplified tables call "Unincorporated businesses"), home mortgages, consumer credit and more.
- `data/wealth-shares-by-group.csv`: the Fed's shares. For every asset, liability and net worth column above, the percentage of all US households' total held by the group (the columns end `_pct`; five groups add to 100 within rounding). The top 0.1%'s share of equities is `corporate_equities_and_mutual_fund_shares_pct` in the `TopPt1` rows.
- `data/asset-mix-by-group.csv`: computed here from the levels. Each asset type as a percentage of the group's total assets, plus liabilities, home mortgages and consumer credit as a percentage of assets.

## Method and caveats

- **Source tables.** Built from the Fed's `dfa-networth-levels-detail.csv` and `dfa-networth-shares-detail.csv` (inside `dfa.zip`), the "net worth" percentile-group tables with the full asset and liability breakdown. Their data was last updated on 18 December 2026. The Fed's by-income, by-age, by-generation, by-education and by-race tables are not included.
- **Estimates, not a census.** The DFA allocate the Financial Accounts of the United States (Z.1) household totals across groups using the triennial Survey of Consumer Finances (SCF). Between surveys the Fed interpolates, and after the latest survey it forecasts. The last quarter with a published wealth cutoff is 2025 Q3, and the Fed [says](https://www.federalreserve.gov/releases/z1/dataviz/dfa/announcements/) this release is the first to use the 2025 survey, so the group shares after that quarter are projected, not measured. The Fed describes the method in its [DFA pages](https://www.federalreserve.gov/releases/z1/dataviz/dfa/) and FEDS Notes.
- **Revisions.** Each release revises earlier quarters (the Z.1 totals and the survey data move), so numbers here can differ from older publications of the same series. The December 2026 release lowered the top 0.1%'s share by 1.2 to 2.1 points for every quarter from 2024 Q1 to 2026 Q2.
- **Nominal dollars.** No inflation adjustment is made. Households are the Fed's household sector counts. Per-household values are means, which for the richest groups sit far above the median.
- **Pensions.** The Fed counts stocks held through defined contribution pension plans under `dc_pension_entitlements`, not under equities, so the equities figures understate stock ownership, most for the middle groups.
- **Hedge funds.** The Fed's equities figure also includes shares in hedge funds and private debt funds.
- **Group sizes.** The top 0.1% is about 136,000 households in 2026 Q3 and 104,000 in 1989 Q3, because the number of households grew.
- **Missing values.** The Fed publishes no share for corporate and foreign bonds (`corporate_and_foreign_bonds_pct`) from 2015 Q4 on; these are blank, and the levels file shows 0. `minimum_wealth_cutoff_usd` is blank for the Bottom 50% and for every quarter that is not an SCF quarter.
- **Checks in the build.** Net worth equals assets less liabilities, the asset and liability components add up, the five groups' shares add to 100, shares agree with levels, and no quarter is missing; the build stops and nothing is published otherwise.

## Source and licence

Board of Governors of the Federal Reserve System, [Distributional Financial Accounts](https://www.federalreserve.gov/releases/z1/dataviz/dfa/), data last updated 18 December 2026, downloaded 21 December 2026 from [dfa.zip](https://www.federalreserve.gov/releases/z1/dataviz/download/zips/dfa.zip). See `archive/PROVENANCE.md`.

The Federal Reserve Board says: "Unless otherwise indicated, information on Board's website is in the public domain and may be copied and distributed without permission. Please cite to the Board as the source of the information." ([copyright page](https://www.federalreserve.gov/disclaimer.htm).) This is DataHub's tidy compilation; it is not an official Federal Reserve product.

## Upkeep

This dataset is updated quarterly. The Fed updates the DFA about a week after each Financial Accounts release (about March, June, September and December). A GitHub Actions job runs on Mondays in those months, downloads the bundle and rebuilds the files; the data check runs before anything is committed. When a new quarter appears it opens an issue so the dated figures above are updated.
