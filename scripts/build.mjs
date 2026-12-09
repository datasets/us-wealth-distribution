// Build data/*.csv from the archived Federal Reserve Distributional Financial Accounts
// (archive/dfa-networth-levels-detail.csv and archive/dfa-networth-shares-detail.csv).
//   node scripts/build.mjs        (no dependencies; Node 18+)
// scripts/fetch.mjs refreshes the archive. The build stops, writing nothing, if a column
// moves, a quarter is missing, or the accounting identities stop holding.
import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseCSV, toCSV } from "./csv.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const fail = (m) => { console.error(`build: FAILED: ${m}`); process.exit(1); };
const check = (ok, m) => { if (!ok) fail(m); };
const read = (f) => parseCSV(readFileSync(join(ROOT, "archive", f), "utf8"));

const GROUPS = [
  ["TopPt1", "Top 0.1%"],
  ["RemainingTop1", "Next 0.9%"],
  ["Next9", "Next 9%"],
  ["Next40", "Next 40%"],
  ["Bottom50", "Bottom 50%"],
];
// Fed column name -> our snake_case name, in the Fed's order
const ITEMS = [
  ["Assets", "assets"],
  ["Nonfinancial assets", "nonfinancial_assets"],
  ["Real estate", "real_estate"],
  ["Consumer durables", "consumer_durables"],
  ["Financial assets", "financial_assets"],
  ["Deposits", "deposits"],
  ["Money market fund shares", "money_market_fund_shares"],
  ["Debt securities", "debt_securities"],
  ["U.S. government and municipal securities", "us_government_and_municipal_securities"],
  ["Corporate and foreign bonds", "corporate_and_foreign_bonds"],
  ["Loans (Assets)", "loans_assets"],
  ["Other loans and advances (Assets)", "other_loans_and_advances_assets"],
  ["Mortgages", "mortgages_assets"],
  ["Corporate equities and mutual fund shares", "corporate_equities_and_mutual_fund_shares"],
  ["Life insurance reserves", "life_insurance_reserves"],
  ["Annuities", "annuities"],
  ["DC pension entitlements", "dc_pension_entitlements"],
  ["DB pension entitlements", "db_pension_entitlements"],
  ["Miscellaneous other equity", "miscellaneous_other_equity"],
  ["Miscellaneous assets", "miscellaneous_assets"],
  ["Liabilities", "liabilities"],
  ["Loans (Liabilities)", "loans_liabilities"],
  ["Home mortgages", "home_mortgages"],
  ["Consumer credit", "consumer_credit"],
  ["Depository institutions loans n.e.c.", "depository_institutions_loans_nec"],
  ["Other loans and advances (Liabilities)", "other_loans_and_advances_liabilities"],
  ["Deferred and unpaid life insurance premiums", "deferred_and_unpaid_life_insurance_premiums"],
  ["Net worth", "net_worth"],
];
const HEADER = ["Date", "Category", ...ITEMS.map((i) => i[0]), "Household count", "Minimum Wealth Cutoff"];
const num = (v) => (v === "" || v === "NA" || v === undefined ? null : Number.isFinite(+v) ? +v : fail(`bad number ${v}`));
const r = (v, d) => (v === null ? "" : Math.round(v * 10 ** d) / 10 ** d);

const lv = read("dfa-networth-levels-detail.csv");
const sh = read("dfa-networth-shares-detail.csv");
check(JSON.stringify(lv.header) === JSON.stringify(HEADER), "levels header changed: " + lv.header.join("|"));
check(JSON.stringify(sh.header) === JSON.stringify(HEADER), "shares header changed");
check(lv.records.length === sh.records.length, "levels and shares differ in length");

const qend = (q) => {
  const m = /^(\d{4}):Q([1-4])$/.exec(q);
  check(m, `bad quarter ${q}`);
  return `${m[1]}-${["03-31", "06-30", "09-30", "12-31"][m[2] - 1]}`;
};
const quarters = [...new Set(lv.records.map((x) => x.Date))];
// contiguous from 1989:Q3
let [y, q] = [1989, 3];
for (const d of quarters) {
  check(d === `${y}:Q${q}`, `quarter sequence broke at ${d}, expected ${y}:Q${q}`);
  if (++q === 5) { q = 1; y++; }
}
check(quarters.length >= 148, `only ${quarters.length} quarters`);
check(lv.records.length === quarters.length * 5, "not 5 groups in every quarter");

const L = new Map(), S = new Map();
for (const x of lv.records) L.set(`${x.Date}|${x.Category}`, x);
for (const x of sh.records) S.set(`${x.Date}|${x.Category}`, x);

const levelRows = [], shareRows = [], mixRows = [];
const tot = {}; // quarter -> item -> sum over groups
for (const d of quarters) {
  tot[d] = {};
  for (const [fed] of ITEMS) tot[d][fed] = GROUPS.reduce((s, [g]) => s + num(L.get(`${d}|${g}`)[fed]), 0);
  tot[d].hh = GROUPS.reduce((s, [g]) => s + num(L.get(`${d}|${g}`)["Household count"]), 0);
}
const near = (a, b, tol) => Math.abs(a - b) <= tol;

for (const d of quarters) {
  for (const [g, label] of GROUPS) {
    const a = L.get(`${d}|${g}`), s = S.get(`${d}|${g}`);
    check(a && s, `missing ${d} ${g}`);
    const v = (k) => num(a[k]);
    // accounting identities (levels are rounded to $ million)
    check(near(v("Net worth"), v("Assets") - v("Liabilities"), 5), `${d} ${g}: net worth != assets - liabilities`);
    check(near(v("Assets"), v("Nonfinancial assets") + v("Financial assets"), 5), `${d} ${g}: assets != nonfinancial + financial`);
    check(near(v("Nonfinancial assets"), v("Real estate") + v("Consumer durables"), 5), `${d} ${g}: nonfinancial != real estate + durables`);
    const fin = ["Deposits", "Money market fund shares", "Debt securities", "Loans (Assets)", "Corporate equities and mutual fund shares",
      "Life insurance reserves", "Annuities", "DC pension entitlements", "DB pension entitlements", "Miscellaneous other equity", "Miscellaneous assets"]
      .reduce((t, k) => t + v(k), 0);
    check(near(v("Financial assets"), fin, 12), `${d} ${g}: financial assets != components (${v("Financial assets")} vs ${fin})`);
    const liab = v("Loans (Liabilities)") + v("Deferred and unpaid life insurance premiums");
    check(near(v("Liabilities"), liab, 5), `${d} ${g}: liabilities != loans + premiums`);
    check(near(v("Loans (Liabilities)"), v("Home mortgages") + v("Consumer credit") + v("Depository institutions loans n.e.c.") + v("Other loans and advances (Liabilities)"), 5), `${d} ${g}: loans != components`);
    check(num(s["Household count"]) === v("Household count"), `${d} ${g}: household counts differ between files`);
    // shares agree with levels
    for (const [fed] of ITEMS) {
      const t = tot[d][fed];
      const pct = num(s[fed]);
      if (pct === null || t === 0) continue;
      check(near(pct, (v(fed) / t) * 100, 0.15), `${d} ${g} ${fed}: share ${pct} vs computed ${((v(fed) / t) * 100).toFixed(2)}`);
    }
    const hh = v("Household count");
    levelRows.push({
      quarter: d, quarter_end: qend(d), group: g, group_label: label,
      households: hh, minimum_wealth_cutoff_usd: a["Minimum Wealth Cutoff"],
      net_worth_per_household_usd: Math.round((v("Net worth") * 1e6) / hh),
      ...Object.fromEntries(ITEMS.map(([fed, nm]) => [nm, v(fed)])),
    });
    shareRows.push({
      quarter: d, quarter_end: qend(d), group: g, group_label: label,
      ...Object.fromEntries(ITEMS.map(([fed, nm]) => [nm + "_pct", num(s[fed]) === null ? "" : num(s[fed])])),
    });
    const A = v("Assets");
    const p = (k) => r((v(k) / A) * 100, 2);
    mixRows.push({
      quarter: d, quarter_end: qend(d), group: g, group_label: label,
      real_estate_pct_of_assets: p("Real estate"),
      consumer_durables_pct_of_assets: p("Consumer durables"),
      deposits_pct_of_assets: p("Deposits"),
      money_market_fund_shares_pct_of_assets: p("Money market fund shares"),
      debt_securities_pct_of_assets: p("Debt securities"),
      loans_assets_pct_of_assets: p("Loans (Assets)"),
      corporate_equities_and_mutual_fund_shares_pct_of_assets: p("Corporate equities and mutual fund shares"),
      life_insurance_reserves_pct_of_assets: p("Life insurance reserves"),
      annuities_pct_of_assets: p("Annuities"),
      dc_pension_entitlements_pct_of_assets: p("DC pension entitlements"),
      db_pension_entitlements_pct_of_assets: p("DB pension entitlements"),
      miscellaneous_other_equity_pct_of_assets: p("Miscellaneous other equity"),
      miscellaneous_assets_pct_of_assets: p("Miscellaneous assets"),
      liabilities_pct_of_assets: p("Liabilities"),
      home_mortgages_pct_of_assets: p("Home mortgages"),
      consumer_credit_pct_of_assets: p("Consumer credit"),
    });
  }
}
// net worth shares add to 100 each quarter
for (const d of quarters) {
  const t = GROUPS.reduce((s, [g]) => s + num(S.get(`${d}|${g}`)["Net worth"]), 0);
  check(near(t, 100, 0.3), `${d}: net worth shares add to ${t}`);
}
// the mix columns (asset classes) add to 100
for (const m of mixRows) {
  const keys = Object.keys(m).filter((k) => k.endsWith("_pct_of_assets") && !/^(liabilities|home_mortgages|consumer_credit)/.test(k));
  const t = keys.reduce((s, k) => s + m[k], 0);
  check(near(t, 100, 0.1), `${m.quarter} ${m.group}: asset mix adds to ${t}`);
}
const last = quarters.at(-1);
check(tot[last]["Net worth"] > 1e8, "latest total net worth implausibly small");

mkdirSync(join(ROOT, "data"), { recursive: true });
const cols = (rows) => Object.keys(rows[0]);
writeFileSync(join(ROOT, "data/wealth-by-group.csv"), toCSV(cols(levelRows), levelRows));
writeFileSync(join(ROOT, "data/wealth-shares-by-group.csv"), toCSV(cols(shareRows), shareRows));
writeFileSync(join(ROOT, "data/asset-mix-by-group.csv"), toCSV(cols(mixRows), mixRows));
console.log(`built ${quarters.length} quarters (${quarters[0]} to ${last}), ${levelRows.length} rows per file`);
