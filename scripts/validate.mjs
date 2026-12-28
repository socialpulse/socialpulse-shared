// Automated check for every proposal to the Social Pulse shared data repository. No dependencies.
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";

const errors = [];
const fail = (m) => errors.push(m);
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const SECRETS = [
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, "a private key"], [/\bgh[pousr]_[A-Za-z0-9]{30,}/, "a GitHub token"], [/\bsk_(live|test)_[A-Za-z0-9]{16,}/, "a payment key"],
  [/\bAKIA[0-9A-Z]{16}\b/, "a cloud access key"], [/\bsb_secret_[A-Za-z0-9_-]{10,}/, "a database secret key"], [/\beyJ[A-Za-z0-9_-]{15,}\.eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{10,}/, "a sign-in token"],
  [/\bAIza[0-9A-Za-z_-]{35}\b/, "a Google API key"], [/\bxox[abprs]-[A-Za-z0-9-]{10,}/, "a Slack token"], [/[?&](token|signature|X-Amz-Signature)=[A-Za-z0-9%._-]{16,}/i, "a signed link"],
];
const read = (p) => readFileSync(p, "utf8");
const json = (p) => { try { return JSON.parse(read(p)); } catch (e) { fail(`${p}: not valid JSON (${e.message})`); return null; } };

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === ".git" || name === "node_modules") continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}

for (const file of walk(".")) {
  const size = statSync(file).size;
  if (size > 5 * 1024 * 1024) { fail(`${file}: larger than 5 MB`); continue; }
  // Shared tools (tools/) may also hold source code and its data file; the size and secret checks still apply.
  const tool = file.startsWith("tools/") && /\.(js|ts|tsx|css|html|bin)$/.test(file);
  if (!tool && !/\.(json|csv|md|yml|yaml|mjs|txt)$/.test(file) && !/CODEOWNERS$/.test(file)) { fail(`${file}: only JSON, CSV and documentation files belong here; code belongs under tools/`); continue; }
  if (file.endsWith(".bin")) continue;
  const text = read(file);
  if (file.endsWith(".json")) json(file);
  if (!file.endsWith("scripts/validate.mjs")) for (const [re, what] of SECRETS) if (re.test(text)) fail(`${file}: looks like it contains ${what}`);
}

const index = json("index.json");
if (index) {
  if (index.version !== 1) fail("index.json: version must be 1");
  if (!DATE.test(index.updated_at ?? "")) fail("index.json: updated_at must be a date (YYYY-MM-DD)");
  if (!Array.isArray(index.datasets)) fail("index.json: datasets must be a list");
  const ids = (index.datasets ?? []).map((d) => d.id);
  if (ids.join("\n") !== [...ids].sort().join("\n")) fail("index.json: datasets must be sorted by id");
  if (new Set(ids).size !== ids.length) fail("index.json: a dataset id appears twice");
  for (const d of index.datasets ?? []) {
    if (!ID.test(d.id ?? "")) { fail(`index.json: invalid dataset id "${d.id}"`); continue; }
    if (d.metadata !== `datasets/${d.id}/metadata.json`) fail(`${d.id}: metadata must be datasets/${d.id}/metadata.json`);
    if (!/^datasets\/[a-z0-9-]+\/records\.(json|csv)$/.test(d.records ?? "") || !d.records.startsWith(`datasets/${d.id}/`)) fail(`${d.id}: records must be datasets/${d.id}/records.json or .csv`);
    for (const p of [d.metadata, d.records]) if (p && !existsSync(p)) fail(`${d.id}: ${p} is missing`);
    const meta = existsSync(d.metadata ?? "") ? json(d.metadata) : null;
    if (!meta) continue;
    for (const k of ["id", "title", "description", "source_name", "source_url", "verified_at", "verified_by", "reuse_permission", "records_file"]) if (typeof meta[k] !== "string" || !meta[k].trim()) fail(`${d.metadata}: "${k}" is required`);
    if (meta.id !== d.id) fail(`${d.metadata}: id must be "${d.id}"`);
    if (!/^https:\/\//.test(meta.source_url ?? "")) fail(`${d.metadata}: source_url must be a public https link`);
    if (!DATE.test(meta.verified_at ?? "")) fail(`${d.metadata}: verified_at must be a date (YYYY-MM-DD)`);
    if (d.records?.endsWith(".json") && existsSync(d.records)) { const r = json(d.records); if (r && !Array.isArray(r) && !Array.isArray(r.records)) fail(`${d.records}: must be a list of records`); }
  }
  if (existsSync("datasets")) for (const name of readdirSync("datasets")) if (statSync(join("datasets", name)).isDirectory() && !ids.includes(name)) fail(`datasets/${name}: not listed in index.json`);
}

if (errors.length) { console.error(`Shared data check failed:\n- ${errors.join("\n- ")}`); process.exit(1); }
console.log(`Shared data check passed: ${index?.datasets?.length ?? 0} dataset(s).`);
