// Download the Federal Reserve's Distributional Financial Accounts (DFA) bundle into archive/.
//   node scripts/fetch.mjs        (no dependencies; Node 18+; needs the `unzip` command)
//
// The bundle (dfa.zip) holds every DFA table. This dataset keeps the two wealth-group
// tables in detail (levels and shares) and the Fed's data definitions; the zip is
// unpacked into archive/ and each kept file is recorded in archive/sources.json.
// The zip is required: an HTTP error, a non-zip response or a file under 500 kB stops
// the run and nothing is written. The DFA page and the Fed's copyright page are
// archived for provenance only; if either fails the archived copy is kept.

import { writeFileSync, readFileSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const ARCHIVE = join(ROOT, "archive");
const UA = "datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)";
const BASE = "https://www.federalreserve.gov";
const ZIP = `${BASE}/releases/z1/dataviz/download/zips/dfa.zip`;
const PAGE = `${BASE}/releases/z1/dataviz/dfa/`;
const TERMS = `${BASE}/disclaimer.htm`;
const KEEP = [
  "dfa-networth-levels-detail.csv",
  "dfa-networth-shares-detail.csv",
  "dfa-data-definitions.txt",
  "dfa-general-levels-detail-dictionary.txt",
  "dfa-general-shares-detail-dictionary.txt",
];

const sha = (b) => createHash("sha256").update(b).digest("hex");
const retrieved = new Date().toISOString().slice(0, 10);
const srcPath = join(ARCHIVE, "sources.json");
const previous = existsSync(srcPath) ? JSON.parse(readFileSync(srcPath, "utf8")) : [];
const out = [];
const pending = [];

async function get(url) {
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}
function record(url, file, body) {
  const old = previous.find((p) => p.file === file);
  const same = old && old.sha256 === sha(body);
  pending.push([join(ARCHIVE, file), body]);
  out.push({ url, file, retrieved: same ? old.retrieved : retrieved, bytes: body.length, sha256: sha(body) });
  console.log(`${file}: ${body.length} bytes${same ? " (unchanged)" : ""}`);
}
function keepOld(file, why) {
  const old = previous.find((p) => p.file === file);
  if (!old) { console.error(`fetch: ${file}: ${why} and no archived copy`); process.exit(1); }
  out.push(old);
  console.warn(`${file}: ${why}; keeping the archived copy from ${old.retrieved}`);
}

// 1. The zip (required).
let zip;
try {
  zip = await get(ZIP);
  if (zip.length < 500_000 || zip.subarray(0, 2).toString() !== "PK") throw new Error(`not a zip (${zip.length} bytes)`);
} catch (e) {
  console.error(`fetch: FAILED ${ZIP}: ${e.message}. Nothing written.`);
  process.exit(1);
}
const tmp = mkdtempSync(join(tmpdir(), "dfa-"));
try {
  writeFileSync(join(tmp, "dfa.zip"), zip);
  execFileSync("unzip", ["-o", "-q", join(tmp, "dfa.zip"), ...KEEP, "-d", join(tmp, "x")]);
  for (const f of KEEP) {
    const body = readFileSync(join(tmp, "x", f));
    if (body.length < 500) { console.error(`fetch: FAILED ${f} is only ${body.length} bytes. Nothing written.`); process.exit(1); }
    record(`${ZIP} (member ${f})`, f, body);
  }
} catch (e) {
  console.error(`fetch: FAILED unpacking ${ZIP}: ${e.message}. Nothing written.`);
  process.exit(1);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

// 2. Provenance pages (optional).
for (const [url, file, min] of [[PAGE, "dfa-page.html", 20000], [TERMS, "federalreserve-disclaimer.html", 5000]]) {
  try {
    const body = await get(url);
    if (body.length < min) throw new Error(`only ${body.length} bytes`);
    record(url, file, body);
  } catch (e) {
    keepOld(file, `${url}: ${e.message}`);
  }
}

for (const [p, b] of pending) writeFileSync(p, b);
writeFileSync(srcPath, JSON.stringify(out, null, 2) + "\n");
