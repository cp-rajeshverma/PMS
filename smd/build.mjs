// SMD build (v1.3) – injects smd-data.json and the token logs into smd-template.html → web/PMS_SMD_Dashboard.html (single dashboard, D-96)
// Zero dependencies (Node built-ins only). Usage: node smd/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SMD = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(SMD, '..');
const WEB = path.join(SMD, 'web');
const OUT = path.join(WEB, 'PMS_SMD_Dashboard.html');
const TOKEN_LOG = path.join(ROOT, 'memory', 'usage', 'token-log.csv');
const SESSION_LOG = path.join(ROOT, 'memory', 'usage', 'session-readings.csv');

const data = JSON.parse(fs.readFileSync(path.join(SMD, 'smd-data.json'), 'utf8'));
const tpl = fs.readFileSync(path.join(SMD, 'smd-template.html'), 'utf8');

// 1. validate shape
const REQUIRED = ['meta', 'app', 'people', 'pipelines', 'artifacts', 'stories', 'reviews', 'findings', 'coverage',
  'decisions', 'activity', 'change_requests', 'risks', 'repo_files', 'changes_since_last', 'data_quality'];
const missing = REQUIRED.filter(k => !(k in data));
if (missing.length) { console.error('Schema error – missing keys:', missing.join(', ')); process.exit(1); }
if (!data.pipelines.length || !Array.isArray(data.pipelines[0].stages)) { console.error('Schema error – pipelines[0].stages'); process.exit(1); }
if (!tpl.includes('/*SMD_DATA*/')) { console.error('Template error – placeholder /*SMD_DATA*/ not found'); process.exit(1); }

// 2. check every linked path exists (relative to repo root)
const paths = new Set();
const add = p => { if (p && typeof p === 'string' && !p.startsWith('#')) paths.add(p); };
data.repo_files.forEach(f => add(f.path));
data.artifacts.forEach(a => { add(a.path); (a.files || []).forEach(f => add(f.path)); });
data.decisions.forEach(d => add(d.path));
data.reviews.forEach(r => add(r.path));
data.risks.forEach(r => add(r.path));
data.pipelines.forEach(p => p.stages.forEach(s => s.gate.criteria.forEach(c => add(c.evidence))));
const broken = [...paths].filter(p => !fs.existsSync(path.join(ROOT, p)));

// 2b. re-check every quality score against its rule scores and rubric (v1.1); the recomputed value wins
const RUBS = Object.fromEntries((data.quality_rubrics || []).map(r => [r.id + '@' + r.version, r]));
const qwarn = []; let recomputed = 0, mismatched = 0;
const bandOf = (v, thr, ko) => ko.length ? 'Fail' : v >= thr ? 'Pass' : v >= thr - 15 ? 'Conditional' : 'Fail';
const ruleScore = (rules, rub) => { let num = 0, den = 0; for (const x of rules) { if (x.na || !x.evidence) continue;
  const w = (rub.rules.find(r => r.id === x.id) || {}).weight ?? x.weight; num += x.score / 4 * w; den += w; } return den ? num / den * 100 : 0; };
const koTest = (rule, vars) => { const m = /^(\w+)\s*([<>]=?)\s*([\d.]+)$/.exec(String(rule).trim()); if (!m || vars[m[1]] == null) return false;
  const a = vars[m[1]], b = Number(m[3]); return m[2] === '<' ? a < b : m[2] === '<=' ? a <= b : m[2] === '>' ? a > b : a >= b; };
for (const r of data.quality_rubrics || []) { const sum = r.rules.reduce((t, x) => t + x.weight, 0); if (sum !== 100) qwarn.push(`Rubric ${r.id} v${r.version}: weights sum to ${sum}, not 100`); }
for (const s of data.quality_scores || []) {
  const rub = RUBS[s.rubric + '@' + s.rubric_version];
  if (!rub) { qwarn.push(`${s.id}: rubric ${s.rubric} v${s.rubric_version} retired – score kept, not trended`); continue; }
  const rules = s.rules || [], ids = new Set(rules.map(x => x.id));
  const miss = rub.rules.filter(r => !ids.has(r.id)).map(r => r.id); if (miss.length) qwarn.push(`${s.id}: rubric rules missing (${miss.join(', ')})`);
  rules.filter(x => !x.na && !x.evidence).forEach(x => qwarn.push(`${s.id}: rule ${x.id} has no evidence – excluded`));
  const ko = []; let v;
  if (rub.kind === 'set') {
    v = ruleScore(rules, rub);
    rub.rules.filter(r => r.critical).forEach(r => { const x = rules.find(y => y.id === r.id); if (x && !x.na && x.evidence && x.score < 2) ko.push(r.id); });
    if (ko.length) v = Math.min(v, rub.threshold - 16);
  } else {
    const cov = s.coverage || [], part = st => cov.filter(c => c.status === st).length;
    const C = cov.length ? (part('covered') + 0.5 * part('partial')) / cov.length * 100 : ((s.components || {}).coverage ?? 0);
    const nfr = cov.filter(c => /^NFR/.test(c.source)), NC = nfr.length ? nfr.filter(c => c.status === 'covered').length / nfr.length * 100 : null;
    const O = (s.components || {}).orphans ?? 100, K = ruleScore(rules, rub);
    const pen = rub.findings_penalty || { Critical: 10, High: 5, Medium: 2, Low: 0.5 };
    const open = data.findings.filter(f => f.review === s.id && f.status === 'Open');
    const Pn = Math.max(0, 100 - open.reduce((t, f) => t + (pen[f.severity] || 0), 0));
    const w = rub.components || { coverage: 40, orphans: 15, consistency: 30, findings: 15 };
    v = (C * w.coverage + O * w.orphans + K * w.consistency + Pn * w.findings) / 100;
    const vars = { coverage: C, orphans: O, nfr_coverage: NC, open_critical_findings: open.filter(f => f.severity === 'Critical').length };
    (rub.knockouts || []).forEach(k => { if (koTest(k.rule, vars)) ko.push(k.rule); });
    s.components = { coverage: Math.round(C * 10) / 10, orphans: O, consistency: Math.round(K * 10) / 10, findings: Pn };
  }
  v = Math.round(v * 10) / 10; recomputed++;
  s.stored_score = s.stored_score ?? s.score;
  if (Math.abs(v - s.stored_score) > 0.1) { mismatched++; qwarn.push(`${s.id}: recorded ${s.stored_score}, recomputed ${v} – recomputed value used`); }
  const b = bandOf(v, rub.threshold, ko); if (s.band && s.band !== b) qwarn.push(`${s.id}: band ${s.band} → ${b}`);
  Object.assign(s, { score: v, band: b, knockouts: ko });
}
data.data_quality.scores_recomputed = recomputed; data.data_quality.scores_mismatched = mismatched;

// 2c. re-check every metric status against the catalogue conditions (v1.2, step 5a); actual is never recomputed
const mwarn = []; let mChecked = 0, mMismatched = 0;
const CAT_PATH = path.join(ROOT, 'smd/metrics/MET-CATALOG.yaml');
if (data.metrics && Array.isArray(data.metrics.items) && data.metrics.items.some(x => x.status) && fs.existsSync(CAT_PATH)) {
  const { loadCatalog, statusOf } = await import('./metrics.mjs');
  const CAT = Object.fromEntries(loadCatalog(fs.readFileSync(CAT_PATH, 'utf8')).metrics.map(m => [m.id, m]));
  for (const it of data.metrics.items) {
    if (!['Green', 'Amber', 'Red'].includes(it.status) || it.actual == null) continue;
    const m = CAT[it.id]; if (!m) { mwarn.push(`${it.id}: not found in the catalogue – status shown as recorded`); continue; }
    let exp; try { exp = statusOf(m, it.actual); } catch { continue; }   // conditions that need drivers are checked by the calculator, not here
    mChecked++; if (exp !== it.status) { mMismatched++; it.status_check = 'mismatch'; mwarn.push(`${it.id}: recorded ${it.status}, catalogue condition gives ${exp} – shown as "check – status mismatch"`); }
  }
}
if (data.data_quality) { data.data_quality.metric_status_checked = mChecked; data.data_quality.metric_status_mismatched = mMismatched; }

// 2d. SIA lane (v1.3, step 5b): shape, links (warnings) and separation from the official blocks (build fails)
const swarn = [], sbroken = [], sleak = [];
const SIA_RUNS = /(^|\/)sia\/runs\//;
if (data.sia !== undefined) {
  const S = data.sia;
  const bad = (m) => swarn.push('shape: ' + m);
  if (typeof S !== 'object' || S === null) bad('sia is not an object');
  else {
    if (typeof S.present !== 'boolean') bad('sia.present must be true/false');
    if (!Array.isArray(S.runs)) bad('sia.runs must be a list');
    if (!Array.isArray(S.pending_reviews)) bad('sia.pending_reviews must be a list');
    if (!S.packs || !S.packs.nontech || !S.packs.tech) bad('sia.packs.nontech / sia.packs.tech missing');
    if (typeof S.stale_chunks !== 'number' || typeof S.events !== 'number') bad('sia.stale_chunks / sia.events must be numbers');
    if (S.compliance !== undefined) { const c = S.compliance; if (!c || !Array.isArray(c.packs) || !c.profile || !Array.isArray(c.profile.compliance)) bad('sia.compliance needs packs and profile.compliance lists'); else { for (const id of c.profile.compliance) if (!c.packs.some(p => p.id === id)) bad('sia.compliance: the profile names pack ' + id + ' that is not among the packs read'); (c.unreadable || []).forEach(u => bad('sia.compliance: ' + u)); } }
    for (const r of S.runs || []) {
      if (!r.id || !Array.isArray(r.documents)) { bad(`run ${r.id || '?'}: id or documents missing`); continue; }
      if (r.config_rev && (typeof r.config_rev !== 'object' || r.config_rev.platform === undefined || r.config_rev.project === undefined)) bad(`run ${r.id}: config_rev needs platform and project`);
      if (r.path && !fs.existsSync(path.join(ROOT, r.path))) sbroken.push(r.path);
      for (const d of r.documents) {
        if (!Array.isArray(d.chunks)) bad(`${r.id} ${d.code}: chunks missing`);
        for (const p of [d.path, d.master_path]) if (p && !fs.existsSync(path.join(ROOT, p))) sbroken.push(p);
      }
    }
  }
}
const scanLeak = (block, list) => (list || []).forEach(o => JSON.stringify(o, (k, v) => { if (typeof v === 'string' && SIA_RUNS.test(v) && /path|file|evidence|source|target|ref/i.test(k)) sleak.push(`${block}: ${v}`); return v; }));
scanLeak('artifacts', data.artifacts); scanLeak('coverage', data.coverage); scanLeak('findings', data.findings); scanLeak('quality_scores', data.quality_scores);
if (data.data_quality && data.sia) { data.data_quality.sia_runs_read = (data.sia.runs || []).length; data.data_quality.sia_config_rev_read = (data.sia.runs || []).filter(r => r.config_rev).length;
  data.data_quality.sia_chunks_read = (data.sia.runs || []).reduce((t, r) => t + (r.documents || []).reduce((u, d) => u + (d.chunks || []).length, 0), 0); }
if (sleak.length) { console.error('SIA error – sandbox paths found in official blocks (sia/runs/** is never official):'); sleak.forEach(x => console.error('  ' + x)); process.exit(1); }

// 3. inject (escape "</script" and U+2028/2029 so the JSON cannot break out of its script tag)
const json = JSON.stringify(data)
  .replace(/<\/(script)/gi, '<\\/$1')
  .split(String.fromCharCode(0x2028)).join('\\u2028')
  .split(String.fromCharCode(0x2029)).join('\\u2029');
// 3b. token utilization per stage › outcome (token-log.csv) and whole-session readings (session-readings.csv) – internal sections (PR-04, D-96)
function parseCsv(txt) {
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < txt.length; i++) {
    const c = txt[i];
    if (q) { if (c === '"' && txt[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
    else if (c === '"') q = true; else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && txt[i + 1] === '\n') i++; row.push(cur); cur = ''; if (row.some(v => v !== '')) rows.push(row); row = []; }
    else cur += c;
  }
  if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
  const [h, ...body] = rows; return body.map(r => Object.fromEntries(h.map((k, i) => [k.trim(), (r[i] ?? '').trim()])));
}
let tokens = null;
if (fs.existsSync(TOKEN_LOG)) {
  const num = v => (v === '' || v == null ? null : Number(v));
  const eff = r => (num(r.input) || 0) + 2 * (num(r.cache_write) || 0) + 0.1 * (num(r.cache_read) || 0) + 5 * (num(r.output) || 0);
  const rows = parseCsv(fs.readFileSync(TOKEN_LOG, 'utf8'));
  const order = s => (s === 'X' ? 99 : Number(s));
  const stages = {};
  for (const r of rows) {
    const st = stages[r.stage] ??= { stage: r.stage, total: 0, effective: 0, requests: 0, outcomes: {} };
    const o = st.outcomes[r.outcome] ??= { outcome: r.outcome, module: r.module, total: 0, effective: 0, requests: 0, rows: 0, sources: new Set(), last: null };
    const t = num(r.total) ?? ((num(r.input) || 0) + (num(r.cache_write) || 0) + (num(r.cache_read) || 0) + (num(r.output) || 0));
    o.rows++; o.sources.add(r.source || 'measured'); if (!o.last || r.date > o.last) o.last = r.date;
    if (r.source !== 'not-recorded') { o.total += t; o.effective += eff(r); o.requests += num(r.requests) || 0; st.total += t; st.effective += eff(r); st.requests += num(r.requests) || 0; }
  }
  const list = Object.values(stages).sort((a, b) => order(a.stage) - order(b.stage)).map(s => ({ ...s, effective: Math.round(s.effective),
    outcomes: Object.values(s.outcomes).map(o => { const src = [...o.sources]; return { ...o, effective: Math.round(o.effective),
      source: src.length === 1 ? src[0] : src.filter(x => x !== 'not-recorded').join('+'), sources: undefined }; }) }));
  tokens = { built: data.meta.generated_at, total: list.reduce((t, s) => t + s.total, 0), effective: list.reduce((t, s) => t + s.effective, 0),
    measured_rows: rows.filter(r => r.source === 'measured').length, unrecorded_rows: rows.filter(r => r.source === 'not-recorded').length, stages: list, sessions: [] };
}
if (fs.existsSync(SESSION_LOG)) {
  const num = v => (v === '' || v == null ? null : Number(v));
  const eff = r => (num(r.input) || 0) + 2 * (num(r.cache_write) || 0) + 0.1 * (num(r.cache_read) || 0) + 5 * (num(r.output) || 0);
  const by = {};
  for (const r of parseCsv(fs.readFileSync(SESSION_LOG, 'utf8'))) {
    const s = by[r.session] ??= { session: r.session, readings: [] };
    s.readings.push({ date: r.date, checkpoint: r.checkpoint, requests: num(r.requests), input: num(r.input), cache_write: num(r.cache_write),
      cache_read: num(r.cache_read), output: num(r.output), total: num(r.total), effective: Math.round(eff(r)), source: r.source, ref: r.ref, note: r.note,
      split: r.instructions_pct === '' ? null : { instructions: num(r.instructions_pct), files: num(r.files_pct), documents: num(r.documents_pct), conversation: num(r.conversation_pct), other: num(r.other_pct) } });
  }
  tokens ??= { built: data.meta.generated_at, total: 0, effective: 0, measured_rows: 0, unrecorded_rows: 0, stages: [] };
  tokens.sessions = Object.values(by).map(s => ({ ...s, latest: s.readings[s.readings.length - 1] }));
}
const html = tpl.replace('/*SMD_DATA*/', () => json).replace('/*SMD_TOKENS*/', () => JSON.stringify(tokens).replace(/<\/(script)/gi, '<\\/$1'));

fs.mkdirSync(WEB, { recursive: true });
fs.writeFileSync(OUT, html, 'utf8');
// 1×1 transparent PNG used by the page to detect "opened inside a checkout"
fs.writeFileSync(path.join(WEB, '.smd-anchor.png'), Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64'));

const kb = (fs.statSync(OUT).size / 1024).toFixed(1);
console.log(`SMD build OK → ${path.relative(ROOT, OUT)} (${kb} KB)`);
if (tokens) console.log(`Token sections (internal – remove manually before sharing with the customer): ${tokens.measured_rows} measured, ${tokens.unrecorded_rows} not recorded outcome row(s); ${tokens.sessions.length} session(s) with readings`);
console.log(`Linked paths checked: ${paths.size}; broken: ${broken.length}`);
console.log(`Quality scores: ${(data.quality_rubrics || []).length} rubric(s), ${recomputed} score(s) recomputed, ${mismatched} mismatched`);
console.log(`Delivery metrics: ${mChecked} status(es) checked, ${mMismatched} mismatched`);
console.log(`SIA lane: ${data.sia ? (data.sia.present ? (data.sia.runs || []).length + ' run(s), ' + (data.data_quality.sia_chunks_read || 0) + ' chunk(s)' : 'no SIA runs yet') : 'not configured'}; broken SIA links: ${sbroken.length}; sandbox paths in official blocks: ${sleak.length}`);
swarn.forEach(w => console.log('  SIA WARNING:', w));
sbroken.forEach(p => console.log('  SIA BROKEN LINK:', p));
mwarn.forEach(w => console.log('  METRICS WARNING:', w));
qwarn.forEach(w => console.log('  QUALITY WARNING:', w));
broken.forEach(p => console.log('  BROKEN LINK:', p));
if (fs.statSync(OUT).size > 2 * 1024 * 1024) console.log('WARNING: output exceeds 2 MB');
process.exitCode = broken.length ? 2 : 0;
