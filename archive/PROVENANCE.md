# Provenance

This file describes the first download (9 December 2026, the September release). `sources.json` records the current one.

Retrieved 2026-12-09 by `scripts/fetch.mjs`. No key or login is needed. Every request sends `User-Agent: datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)`; no personal details. The Federal Reserve's copyright statement was read before the download (see Licence).

## What was fetched

The Board of Governors of the Federal Reserve System is the producer of the Distributional Financial Accounts (DFA); its download bundle is the primary source. No republisher is used. The DFA page's "Download" link points to `dfa.zip`; the per-table CSV paths that older pages used (`.../dfa/dfa-networth-levels.csv`) return 404.

| File here | Source | Notes |
|---|---|---|
| `dfa-networth-levels-detail.csv` | member of https://www.federalreserve.gov/releases/z1/dataviz/download/zips/dfa.zip | Net worth percentile groups (TopPt1, RemainingTop1, Next9, Next40, Bottom50), 1989:Q3 to 2026:Q2, assets and liabilities by type in millions of dollars, household count, minimum wealth cutoff. 740 rows |
| `dfa-networth-shares-detail.csv` | same zip | The same, as each group's % share of the all-household total (household count and cutoff are repeated as in the levels file). 740 rows; "NA" where the Fed gives no share |
| `dfa-data-definitions.txt`, `dfa-general-levels-detail-dictionary.txt`, `dfa-general-shares-detail-dictionary.txt` | same zip | The Fed's column definitions |
| `dfa-page.html` | https://www.federalreserve.gov/releases/z1/dataviz/dfa/ | The DFA page: "Last Update: September 18, 2026", method summary, download link. Checked for embedded keys or tokens: none found, nothing redacted |
| `federalreserve-disclaimer.html` | https://www.federalreserve.gov/disclaimer.htm | The Board's copyright/trademark statement (quoted below). Checked for tokens: none |

`sources.json` records each URL, size, sha256 and retrieval date. The zip is not kept (the files used are unpacked from it); the other tables in the zip (by income, age, generation, education and race, and the simplified net worth tables) are out of scope. `fetch.mjs` stops, writing nothing, on an HTTP error, a non-zip response or a zip under 500 kB; the two HTML pages are for provenance only and the archived copy is kept if they fail.

## What the build uses

`scripts/build.mjs` (no dependencies) reads the two detail CSVs, checks the header is exactly as expected, reshapes the Fed's wide columns to snake_case, and writes `wealth-by-group.csv` (levels, plus `net_worth_per_household_usd` computed as net worth times 1,000,000 over households), `wealth-shares-by-group.csv` (the Fed's shares, "NA" to blank) and `asset-mix-by-group.csv` (computed: asset type over group total assets, rounded to 0.01). It adds `quarter_end` (ISO date) and `group_label` (the Fed's group names from `dfa-data-definitions.txt`). "Miscellaneous other equity" is the same series as "Unincorporated businesses" in the Fed's simplified tables (equal in every quarter checked, e.g. 586,073 for the top 0.1% in 1989 Q3).

Checks (the build stops if any fails): quarters run without a gap from 1989:Q3 and every quarter has five groups; net worth equals assets less liabilities (within $5 million rounding); assets equal nonfinancial plus financial; nonfinancial equals real estate plus consumer durables; financial assets equal their eleven components; liabilities equal loans plus deferred premiums; loans equal their four components; the household count matches in both files; each published share matches the group's level over the sum of the five groups within 0.15 percentage points; net worth shares add to 100 within 0.3; the asset mix adds to 100 within 0.1. On 2026-12-09 all checks passed.

## Licence

Board of Governors of the Federal Reserve System, copyright/trademark statement (https://www.federalreserve.gov/disclaimer.htm), as retrieved on 2026-12-09:

> Unless otherwise indicated, information on Board's website is in the public domain and may be copied and distributed without permission. Please cite to the Board as the source of the information.

The DFA page and the downloaded tables carry no other copyright or licence notice. The statement's exception covers photos, graphics and other material associated with a non-Board source; the DFA are the Board's own estimates built from its Financial Accounts and its Survey of Consumer Finances. Licence label used: `US-PD`.
