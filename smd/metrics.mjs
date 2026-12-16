#!/usr/bin/env node
// SMD Delivery Metrics calculator (v1.2) – deterministic, zero dependencies (Node built-ins only).
//
// Reads  : smd/metrics/MET-CATALOG.yaml, smd/smd-data.json, memory/metrics/inputs/*.csv,
//          memory/metrics/MR-*.md (front-matter only, for trend and carried-forward actions), git (requirements baseline).
// Writes : nothing. Prints one JSON document to stdout (see README §4–§7 and prompt smd-metrics-prompt.md).
// Usage  : node smd/metrics.mjs [--from yyyy-mm-dd] [--to yyyy-mm-dd] [--stages X,1,2] [--ids MET-X-01,...]
//                               [--root <repo>] [--today yyyy-mm-dd] [--stage-now n] [--compact]
// Exit   : 0 ok · 2 catalogue / usage error (message on stderr).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const VERSION = '1.0';

/* ───────────────────────── YAML subset ─────────────────────────
   Supports what the catalogue and MR front-matter use: block maps, block lists (incl. "- key: v" maps),
   flow maps / lists (single line, nested), quoted and plain scalars, null, booleans, numbers, comments.
   Not supported (throws): multi-line scalars (| >), anchors, multi-line flow collections, tabs. */
function stripComment(line) {
  let q = null;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === q && line[i - 1] !== '\\') q = null; continue; }
    if (c === '"' || c === "'") {
      const before = line.slice(0, i).trimEnd();
      const prev = before[before.length - 1];
      if (prev === undefined || ':[{,-'.includes(prev)) q = c;
    } else if (c === '#' && (i === 0 || /\s/.test(line[i - 1]))) return line.slice(0, i);
  }
  return line;
}
function yamlLines(text) {
  return text.replace(/^﻿/, '').split(/\r?\n/).map((raw, i) => {
    if (/^\s*\t/.test(raw)) throw new Error(`YAML line ${i + 1}: tabs are not supported`);
    const s = stripComment(raw).replace(/\s+$/, '');
    if (!s.trim()) return null;
    return { indent: s.match(/^ */)[0].length, text: s.trim(), no: i + 1 };
  }).filter(Boolean);
}
function splitTop(str) {
  const out = []; let depth = 0, q = null, cur = '';
  for (let i = 0; i < str.length; i++) {
    const c = str[i];
    if (q) { cur += c; if (c === q && str[i - 1] !== '\\') q = null; continue; }
    if (c === '"' || c === "'") { q = c; cur += c; continue; }
    if (c === '[' || c === '{') depth++;
    if (c === ']' || c === '}') depth--;
    if (c === ',' && depth === 0) { out.push(cur); cur = ''; continue; }
    cur += c;
  }
  if (cur.trim() !== '') out.push(cur);
  return out;
}
function parseScalar(s) {
  s = s.trim();
  if (s === '' || s === '~' || s === 'null') return null;
  if (s === 'true') return true;
  if (s === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
  if (s[0] === '"') { try { return JSON.parse(s); } catch { return s.slice(1, -1); } }
  if (s[0] === "'") return s.slice(1, -1).replace(/''/g, "'");
  return s;
}
function balanced(s) {
  let d = 0, q = null;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === q && s[i - 1] !== '\\') q = null; continue; }
    if (c === '"' || c === "'") { q = c; continue; }
    if (c === '[' || c === '{') d++;
    if (c === ']' || c === '}') d--;
  }
  return d === 0;
}
function parseInline(v, no) {
  v = v.trim();
  if (v[0] === '[' || v[0] === '{') {
    if (!balanced(v) || !/[\]}]$/.test(v)) throw new Error(`YAML line ${no}: multi-line flow collections are not supported`);
    const inner = v.slice(1, -1);
    if (v[0] === '[') return splitTop(inner).map(p => parseInline(p, no));
    const o = {};
    for (const part of splitTop(inner)) {
      const k = keyOf(part.trim());
      if (!k) throw new Error(`YAML line ${no}: bad flow map entry "${part.trim()}"`);
      o[k.key] = k.rest === '' ? null : parseInline(k.rest, no);
    }
    return o;
  }
  if (/^[|>][+-]?$/.test(v)) throw new Error(`YAML line ${no}: multi-line scalars are not supported`);
  return parseScalar(v);
}
function keyOf(text) {
  const m = text.match(/^("(?:[^"\\]|\\.)*"|'[^']*'|[^\s"'\[\]{}#,][^:]*?)\s*:(?:\s+(.*))?$/);
  if (!m) return null;
  let key = m[1];
  if (key[0] === '"' || key[0] === "'") key = parseScalar(key);
  return { key: String(key), rest: (m[2] ?? '').trim() };
}
export function parseYaml(text) {
  const L = yamlLines(text);
  let i = 0;
  const isSeq = l => l.text === '-' || l.text.startsWith('- ');
  function block(indent) { return isSeq(L[i]) ? seq(indent) : map(indent); }
  function seq(indent) {
    const out = [];
    while (i < L.length && L[i].indent === indent && isSeq(L[i])) {
      const after = L[i].text.slice(1);
      const rest = after.trim();
      if (rest === '') { i++; out.push(i < L.length && L[i].indent > indent ? block(L[i].indent) : null); continue; }
      if (/^[\[{"']/.test(rest) || !keyOf(rest)) { out.push(parseInline(rest, L[i].no)); i++; continue; }
      const off = indent + 1 + (after.length - after.trimStart().length);
      L[i] = { indent: off, text: rest, no: L[i].no };
      out.push(map(off));
    }
    return out;
  }
  function map(indent) {
    const o = {};
    while (i < L.length && L[i].indent === indent && !isSeq(L[i])) {
      const k = keyOf(L[i].text);
      if (!k) throw new Error(`YAML line ${L[i].no}: cannot read "${L[i].text}"`);
      const no = L[i].no;
      i++;
      if (k.rest !== '') { o[k.key] = parseInline(k.rest, no); continue; }
      if (i < L.length && (L[i].indent > indent || (L[i].indent === indent && isSeq(L[i])))) o[k.key] = block(L[i].indent);
      else o[k.key] = null;
    }
    if (i < L.length && L[i].indent > indent) throw new Error(`YAML line ${L[i].no}: unexpected indentation`);
    return o;
  }
  if (!L.length) return null;
  const r = block(L[0].indent);
  if (i < L.length) throw new Error(`YAML line ${L[i].no}: unexpected content`);
  return r;
}
export function frontMatter(md) {
  const m = md.replace(/^﻿/, '').match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return m ? parseYaml(m[1]) : null;
}

/* ───────────────────────── CSV ───────────────────────── */
export function parseCsv(text) {
  text = text.replace(/^﻿/, '');
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(f); f = '';
      if (row.some(x => x.trim() !== '')) rows.push(row);
      row = [];
    } else f += c;
  }
  row.push(f);
  if (row.some(x => x.trim() !== '')) rows.push(row);
  if (!rows.length) return { header: [], rows: [] };
  const header = rows.shift().map(h => h.trim());
  return { header, rows: rows.map(r => Object.fromEntries(header.map((h, k) => [h, (r[k] ?? '').trim()]))) };
}

/* ───────────────────── conditions (no eval) ─────────────────────
   term := ["abs"] [name] op number | name        (no name = the metric's own value, "actual")
   expr := term (("and"|"or") term)*              ("and" binds tighter than "or") */
function tokens(s) {
  const t = [];
  const re = /\s*(>=|<=|==|!=|>|<|-?\d+(?:\.\d+)?|[A-Za-z_][A-Za-z_0-9]*)/y;
  let m, pos = 0;
  while (pos < s.length && (m = (re.lastIndex = pos, re.exec(s)))) { t.push(m[1]); pos = re.lastIndex; }
  if (s.slice(pos).trim() !== '') throw new Error(`Cannot read condition "${s}"`);
  return t;
}
export function checkCond(s) { parseCond(s); return true; }
function parseCond(s) {
  const t = tokens(String(s)); let p = 0;
  const isOp = x => ['>=', '<=', '==', '!=', '>', '<'].includes(x);
  const term = () => {
    let abs = false;
    if (t[p] === 'abs') { abs = true; p++; }
    let name = 'actual';
    if (t[p] !== undefined && !isOp(t[p]) && !/^-?\d/.test(t[p]) && t[p] !== 'and' && t[p] !== 'or') name = t[p++];
    if (!isOp(t[p])) { if (abs) throw new Error(`Cannot read condition "${s}"`); return { name, bool: true }; }
    const op = t[p++]; const n = Number(t[p++]);
    if (!Number.isFinite(n)) throw new Error(`Cannot read condition "${s}"`);
    return { name, abs, op, n };
  };
  const ands = () => { const a = [term()]; while (t[p] === 'and') { p++; a.push(term()); } return a; };
  const ors = [ands()];
  while (t[p] === 'or') { p++; ors.push(ands()); }
  if (p < t.length) throw new Error(`Cannot read condition "${s}"`);
  return ors;
}
export function evalCond(s, vars) {
  const get = n => { if (!(n in vars)) throw new Error(`Condition "${s}" needs "${n}"`); return vars[n]; };
  return parseCond(s).some(and => and.every(x => {
    let v = get(x.name);
    if (x.bool) return !!v;
    if (v === null || v === undefined || Number.isNaN(v)) return false;
    if (x.abs) v = Math.abs(v);
    switch (x.op) {
      case '>=': return v >= x.n; case '<=': return v <= x.n; case '==': return v === x.n;
      case '!=': return v !== x.n; case '>': return v > x.n; default: return v < x.n;
    }
  }));
}

/* ───────────────────────── helpers ───────────────────────── */
const round = (x, d = 2) => (x === null || x === undefined || !Number.isFinite(x)) ? null : Math.round(x * 10 ** d) / 10 ** d;
const sum = (a, f = x => x) => a.reduce((s, x) => s + (Number(f(x)) || 0), 0);
const d10 = x => String(x ?? '').slice(0, 10);
const isIso = x => /^\d{4}-\d{2}-\d{2}$/.test(String(x ?? '').trim());
const yes = x => /^(y|yes|true|1)$/i.test(String(x ?? '').trim());
const lc = x => String(x ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
const median = a => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const mean = a => a.length ? sum(a) / a.length : null;
const hoursBetween = (a, b) => (Date.parse(b) - Date.parse(a)) / 36e5;
const daysBetween = (a, b) => (Date.parse(b) - Date.parse(a)) / 864e5;
const addDays = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
const sha256 = buf => crypto.createHash('sha256').update(buf).digest('hex');
const ND = reason => ({ nodata: reason });
const MODS = ['EIMS', 'AMS', 'LMS', 'SMS', 'SUP'];
const scalarOf = a => (a !== null && typeof a === 'object') ? sum(Object.values(a)) : a;
const OPEN = ['Open', 'In-progress'];
const CLOSED_FINDING = ['Resolved', 'Closed', 'Accepted-risk', 'Deferred-to-CR'];
const modOfId = id => { const m = /^(?:FR|BR|VR)-([A-Z]+)-/.exec(id); return m ? m[1] : 'ALL'; };

function walk(dir, test, out = []) {
  let ents; try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of ents) {
    if (e.name === 'node_modules' || e.name === '.git') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, test, out); else if (test(p)) out.push(p);
  }
  return out;
}

/* ───────────────────────── context ───────────────────────── */
export function makeContext(opts) {
  const root = path.resolve(opts.root);
  const warnings = [];
  const read = rel => { try { return fs.readFileSync(path.join(root, rel), 'utf8'); } catch { return null; } };

  const catText = read('smd/metrics/MET-CATALOG.yaml');
  if (catText === null) throw new Error('smd/metrics/MET-CATALOG.yaml not found');
  const catalog = loadCatalog(catText);

  const dataText = read('smd/smd-data.json');
  let data = null;
  if (dataText) { try { data = JSON.parse(dataText); } catch (e) { warnings.push(`smd/smd-data.json is not valid JSON: ${e.message}`); } }
  else warnings.push('smd/smd-data.json not found: quality, findings, risks and milestones metrics have no data');

  const pipeline = data?.pipelines?.find(p => p.type === 'TRANSFORMATION') ?? data?.pipelines?.[0] ?? null;
  const stageNow = opts.stageNow ?? pipeline?.current_stage ?? 0;
  if (data && pipeline == null) warnings.push('No pipeline found in smd-data.json; current stage assumed 0');

  // previous metrics records (front-matter only)
  const recDir = path.join(root, 'memory/metrics');
  const records = [];
  if (fs.existsSync(recDir)) {
    for (const f of fs.readdirSync(recDir).filter(f => /^MR-\d+.*\.md$/.test(f)).sort()) {
      try {
        const fm = frontMatter(fs.readFileSync(path.join(recDir, f), 'utf8'))?.['smd-metrics'];
        if (fm) records.push({ file: f, ...fm });
      } catch (e) { warnings.push(`${f}: front-matter not readable (${e.message}); ignored`); }
    }
  }
  const lastRecord = records.length ? records[records.length - 1] : null;
  const lastFull = [...records].reverse().find(r => r.partial !== true) ?? null;

  const today = opts.today ?? new Date().toISOString().slice(0, 10);
  const to = opts.to ?? today;
  let from = opts.from;
  if (!from) {
    const end = lastFull?.period?.to;
    if (end) from = addDays(String(end), 1);
    else {
      const starts = (pipeline?.stages ?? []).map(s => s.actual_start).filter(isIso).sort();
      from = starts[0] ?? addDays(to, -14);
    }
  }

  const used = new Map();     // path → { rows, modified, sha256, used_by:Set }
  const csvCache = new Map();
  const ctx = {
    root, warnings, catalog, data, pipeline, stageNow, today, from, to, records, lastRecord, lastFull, read,
    inP: d => { const x = d10(d); return isIso(x) && x >= from && x <= to; },
    csv(key, metricId) {
      const src = catalog.sources[key];
      if (!src) throw new Error(`Unknown source "${key}"`);
      if (!csvCache.has(key)) {
        const full = path.join(root, src.path);
        let res = null;
        if (fs.existsSync(full)) {
          const buf = fs.readFileSync(full);
          const t = parseCsv(buf.toString('utf8'));
          res = { path: src.path.replace(/\\/g, '/'), ...t };
          used.set(res.path, { path: res.path, rows: t.rows.length, modified: fs.statSync(full).mtime.toISOString().slice(0, 10), sha256: sha256(buf), used_by: new Set() });
        }
        csvCache.set(key, res);
      }
      const r = csvCache.get(key);
      if (r && metricId) used.get(r.path).used_by.add(metricId);
      return r;
    },
    git(args) { return execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] }); },
    usedInputs() { return [...used.values()].map(u => ({ ...u, used_by: [...u.used_by].sort() })).sort((a, b) => a.path.localeCompare(b.path)); },
  };
  return ctx;
}

export function loadCatalog(text) {
  const doc = parseYaml(text)?.['smd-metrics-catalog'];
  if (!doc) throw new Error('Catalogue: top-level "smd-metrics-catalog" missing');
  if (!Array.isArray(doc.metrics) || !doc.metrics.length) throw new Error('Catalogue: no metrics');
  const seen = new Set();
  for (const m of doc.metrics) {
    if (!m.id || seen.has(m.id)) throw new Error(`Catalogue: missing or duplicate id ${m.id}`);
    seen.add(m.id);
    if (!['higher', 'lower', 'abs-lower'].includes(m.direction)) throw new Error(`${m.id}: bad direction "${m.direction}"`);
    if (!['mandatory', 'good-to-have', 'optional', 'not-applicable'].includes(m.pms_applicability)) throw new Error(`${m.id}: bad pms_applicability`);
    if (!doc.stage_map?.[String(m.stage)]) throw new Error(`${m.id}: stage ${m.stage} not in stage_map`);
    for (const s of m.source ?? []) if (!doc.sources?.[s]) throw new Error(`${m.id}: unknown source "${s}"`);
    for (const k of ['green', 'amber']) if (m[k] != null) { try { checkCond(m[k]); } catch (e) { throw new Error(`${m.id}.${k}: ${e.message}`); } }
    if (m.target != null && m.green == null) throw new Error(`${m.id}: target set but green missing`);
    if (!CALC[m.id]) throw new Error(`${m.id}: no calculation in metrics.mjs for this catalogue entry`);
  }
  return { id: doc.id, version: String(doc.version), status: doc.status, defaults: doc.defaults ?? {}, stage_map: doc.stage_map, sources: doc.sources, metrics: doc.metrics };
}

/* ───────────────── requirement-ID baseline (git) ───────────────── */
const DEF_RE = /^\|\s*((?:FR|BR|VR)-[A-Z]+-\d{2,3}|NFR-\d{2})\s*\|/;
function defs(textByFile, dupWarn) {
  const m = new Map();
  for (const [file, text] of textByFile) {
    for (const line of text.split(/\r?\n/)) {
      const x = DEF_RE.exec(line);
      if (!x) continue;
      const norm = line.replace(/\s+/g, ' ').trim();
      if (m.has(x[1])) dupWarn?.(x[1], file); else m.set(x[1], norm);
    }
  }
  return m;
}
function idDiff(c, mid) {
  const b = c.csv('baseline', mid);
  if (!b) return ND('baseline.csv not found (columns: set, commit, path)');
  if (!b.rows.length) return ND('baseline.csv has no rows');
  const baseFiles = new Map(), curFiles = new Map();
  for (const r of b.rows) {
    if (!r.commit || !r.path) return ND('baseline.csv rows need commit and path');
    let names;
    try { names = c.git(['ls-tree', '-r', '--name-only', r.commit, '--', r.path]).split('\n').filter(f => /\.md$/i.test(f)); }
    catch (e) { return ND(`baseline commit ${r.commit} not readable: ${String(e.stderr || e.message).split('\n')[0]}`); }
    for (const f of names) baseFiles.set(f, c.git(['show', `${r.commit}:${f}`]));
    const full = path.join(c.root, r.path);
    const files = fs.existsSync(full) ? (fs.statSync(full).isDirectory() ? walk(full, p => /\.md$/i.test(p)) : [full]) : [];
    for (const f of files) curFiles.set(path.relative(c.root, f).replace(/\\/g, '/'), fs.readFileSync(f, 'utf8'));
  }
  const dup = new Set();
  const base = defs(baseFiles, id => dup.add(id)), cur = defs(curFiles, id => dup.add(id));
  if (dup.size) c.warnings.push(`Requirement IDs defined in more than one table row (first one used): ${[...dup].slice(0, 10).join(', ')}${dup.size > 10 ? ' …' : ''}`);
  if (!base.size) return ND('No requirement rows found at the baseline commit');
  const added = [...cur.keys()].filter(k => !base.has(k));
  const deleted = [...base.keys()].filter(k => !cur.has(k));
  const changed = [...base.keys()].filter(k => cur.has(k) && cur.get(k) !== base.get(k));
  const mods = {};
  for (const k of new Set([...base.keys(), ...cur.keys()])) { const m = modOfId(k); (mods[m] ??= { base: 0, added: 0, changed: 0, deleted: 0 }); }
  for (const k of base.keys()) mods[modOfId(k)].base++;
  added.forEach(k => mods[modOfId(k)].added++); changed.forEach(k => mods[modOfId(k)].changed++); deleted.forEach(k => mods[modOfId(k)].deleted++);
  return { baseline: base.size, added, deleted, changed, mods };
}

/* ───────────────────────── calculations ─────────────────────────
   Each returns { actual, vars?, by_module?, drivers?, note?, stale?, source_ref? } or { nodata: reason }. */
const latestPerRubric = (qs, kind) => {
  const best = new Map();
  for (const q of qs.filter(q => q.kind === kind)) {
    const cur = best.get(q.rubric);
    if (!cur || String(q.date) > String(cur.date) || (String(q.date) === String(cur.date) && q.id > cur.id)) best.set(q.rubric, q);
  }
  return [...best.values()];
};
const periodRows = (rows, col, c) => rows.filter(r => c.inP(r[col]));
const prodOrAll = rows => rows.some(r => lc(r.env) === 'prod' || lc(r.env) === 'production') ? rows.filter(r => ['prod', 'production'].includes(lc(r.env))) : rows;
const rate = (num, den, note, extra = {}) => den ? { actual: round(num / den * 100, 1), note: `${note}: ${num} of ${den}`, ...extra } : null;

function eventsOf(c) {
  const findings = c.data?.findings ?? [];
  return { findings };
}
function byModuleRows(rows, modCol, f) {
  const o = {};
  for (const m of MODS) {
    const rs = rows.filter(r => String(r[modCol]).toUpperCase() === m);
    if (rs.length) { const v = f(rs); if (v !== null && v !== undefined) o[m] = v; }
  }
  return Object.keys(o).length ? o : undefined;
}
const latestDefectsOpen = (rows, c) => rows.filter(r => r.defect_id && d10(r.raised) <= c.to && (!d10(r.closed) || d10(r.closed) > c.to));

export const CALC = {
  'MET-X-01'(c, m) {
    const t = c.csv('plan', m.id); if (!t) return ND('plan.csv not found');
    const rows = t.rows.filter(r => r.item_id);
    const pv = sum(rows.filter(r => isIso(d10(r.planned_end)) && d10(r.planned_end) <= c.to), r => r.weight);
    if (!pv) return ND('No planned items due by the period end');
    const ev = sum(rows.filter(r => isIso(d10(r.actual_end)) && d10(r.actual_end) <= c.to), r => r.weight);
    const late = rows.filter(r => isIso(d10(r.planned_end)) && d10(r.planned_end) <= c.to && !(isIso(d10(r.actual_end)) && d10(r.actual_end) <= c.to)).map(r => r.item_id);
    return { actual: round(ev / pv, 3), note: `EV ${ev} ÷ PV ${pv}`, drivers: late.map(x => `plan.csv: ${x} due, not complete`) };
  },
  'MET-X-02'(c, m) {
    const p = c.csv('plan', m.id), e = c.csv('effort', m.id);
    if (!e) return ND('effort.csv not kept (optional for PMS)');
    if (!p) return ND('plan.csv not found');
    const ac = sum(e.rows.filter(r => isIso(d10(r.date)) && d10(r.date) <= c.to), r => r.hours);
    const ev = sum(p.rows.filter(r => isIso(d10(r.actual_end)) && d10(r.actual_end) <= c.to), r => r.weight);
    if (!ac) return ND('No effort hours logged by the period end');
    return { actual: round(ev / ac, 3), note: `EV ${ev} h ÷ AC ${ac} h` };
  },
  'MET-X-03'(c, m) {
    const d = idDiff(c, m.id); if (d.nodata) return d;
    const by = {}; for (const [k, v] of Object.entries(d.mods)) if (MODS.includes(k) && v.base) by[k] = round(v.added / v.base * 100, 1);
    return { actual: round(d.added.length / d.baseline * 100, 1), by_module: Object.keys(by).length ? by : undefined, note: `${d.added.length} IDs added to ${d.baseline} at baseline (story-point creep joins from Stage 4)`, drivers: d.added.map(x => `added after baseline: ${x}`) };
  },
  'MET-X-04'(c, m) {
    const f = c.data?.findings ?? [];
    const crit = f.filter(x => ['Critical', 'High'].includes(x.severity));
    const noDue = crit.filter(x => OPEN.includes(x.status) && !isIso(x.due));
    if (noDue.length) c.warnings.push(`${noDue.length} open Critical/High findings have no ISO due date and are not counted in MET-X-04: ${noDue.slice(0, 8).map(x => x.id).join(', ')}${noDue.length > 8 ? ' …' : ''}`);
    const fd = crit.filter(x => isIso(x.due) && c.inP(x.due));
    const acts = (c.lastRecord?.actions ?? []).filter(a => a && isIso(a.due) && c.inP(a.due));
    const items = [...fd.map(x => ({ id: x.id, done: CLOSED_FINDING.includes(x.status) })), ...acts.map(a => ({ id: a.id, done: a.status === 'Closed' }))];
    if (!items.length) return ND('No Critical/High findings or actions with an ISO due date in the period');
    const open = items.filter(i => !i.done);
    return { actual: round((items.length - open.length) / items.length * 100, 1), note: `${items.length - open.length} of ${items.length} due items closed (status at refresh; closure dates are not recorded)`, drivers: open.map(i => `overdue or open: ${i.id}`) };
  },
  'MET-X-05'(c, m) {
    if (!c.pipeline) return ND('No pipeline in smd-data.json');
    const ms = (c.pipeline.stages ?? []).flatMap(s => (s.milestones ?? []).map(x => ({ ...x, stage: s.seq })));
    const noPlan = ms.filter(x => !isIso(x.planned));
    if (noPlan.length) c.warnings.push(`${noPlan.length} milestones have no planned date and are not counted in MET-X-05`);
    const due = ms.filter(x => isIso(x.planned) && c.inP(x.planned));
    if (!due.length) return ND('No milestones with a planned date in the period');
    const hit = due.filter(x => isIso(d10(x.actual)) && d10(x.actual) <= x.planned);
    return { actual: round(hit.length / due.length * 100, 1), note: `${hit.length} of ${due.length} milestones met`, drivers: due.filter(x => !hit.includes(x)).map(x => `milestone ${x.id} planned ${x.planned}`) };
  },
  'MET-1-01'(c, m) {
    const d = idDiff(c, m.id); if (d.nodata) return d;
    const ch = d.added.length + d.changed.length + d.deleted.length;
    const by = {}; for (const [k, v] of Object.entries(d.mods)) if (MODS.includes(k) && v.base) by[k] = round((1 - (v.added + v.changed + v.deleted) / v.base) * 100, 1);
    return { actual: round((1 - ch / d.baseline) * 100, 1), by_module: Object.keys(by).length ? by : undefined, note: `${d.added.length} added, ${d.changed.length} changed, ${d.deleted.length} deleted of ${d.baseline} at baseline`, drivers: [...d.changed.map(x => `changed: ${x}`), ...d.deleted.map(x => `deleted: ${x}`), ...d.added.map(x => `added: ${x}`)] };
  },
  'MET-1-02'(c, m) {
    if (!c.data?.risks) return ND('No risks in smd-data.json');
    const bad = c.data.risks.filter(r => r.status === 'Open' && ['High', 'Critical'].includes(r.impact) && !String(r.owner ?? '').trim());
    return { actual: bad.length, note: 'Open High/Critical-impact risks with no owner (smd-data has no mitigation field)', drivers: bad.map(r => `risk ${r.id}`) };
  },
  'MET-1-03'(c, m) {
    const t = c.csv('sprints', m.id); if (!t) return ND('sprints.csv not found');
    const rows = t.rows.filter(r => Number(r.initial_estimate) > 0 && r.refined_estimate !== '');
    if (!rows.length) return ND('No sprint rows with initial and refined estimates');
    const i = sum(rows, r => r.initial_estimate), f = sum(rows, r => r.refined_estimate);
    return { actual: round((f - i) / i * 100, 1), note: `refined ${f} vs initial ${i} points` };
  },
  'MET-1-04'(c, m) {
    const t = c.csv('resources', m.id); if (!t) return ND('resources.csv not found');
    const due = t.rows.filter(r => isIso(r.planned_date) && r.planned_date <= c.to);
    if (!due.length) return ND('No roles planned by the period end');
    const on = due.filter(r => isIso(r.onboarded_date) && r.onboarded_date <= r.planned_date);
    return rate(on.length, due.length, 'roles onboarded by plan');
  },
  'MET-2-01'(c, m) {
    const qs = c.data?.quality_scores; if (!qs) return ND('No quality scores in smd-data.json');
    const gaps = latestPerRubric(qs, 'gap').filter(q => q.components && typeof q.components.coverage === 'number');
    if (!gaps.length) return ND('No Gap Score with a coverage component yet');
    const low = gaps.reduce((a, b) => b.components.coverage < a.components.coverage ? b : a);
    const by = {};
    for (const e of (c.data.coverage ?? []).filter(e => e.review === low.id && e.by_module)) {
      for (const [k, v] of Object.entries(e.by_module)) if (v.total) by[k] = round(((v.covered || 0) + 0.5 * (v.partial || 0)) / v.total * 100, 1);
    }
    return {
      actual: low.components.coverage, source_ref: low.id, stale: gaps.some(q => q.stale),
      by_module: Object.keys(by).length ? by : undefined,
      note: `lowest of ${gaps.length} pairs: ${low.pair ?? low.rubric}`,
      drivers: gaps.map(q => `${q.rubric} ${q.id}: coverage ${q.components.coverage}${q.stale ? ' (stale)' : ''}`),
    };
  },
  'MET-2-02'(c, m) {
    const d = c.data; if (!d?.findings) return ND('No findings in smd-data.json');
    const ids = new Set((d.quality_scores ?? []).filter(q => ['RUB-HLD', 'GAP-BRD-HLD'].includes(q.rubric)).map(q => q.id));
    const hld = d.findings.filter(f => OPEN.includes(f.status) && (ids.has(f.review) || /HLD/i.test(`${f.source} ${f.target}`)));
    const critical = hld.filter(f => f.severity === 'Critical'), high = hld.filter(f => f.severity === 'High');
    return { actual: { critical: critical.length, high: high.length }, note: 'Open HLD findings (HLD review, RUB-HLD, GAP-BRD-HLD)', drivers: [...critical, ...high].map(f => `${f.id} ${f.severity}`) };
  },
  'MET-2-03'(c, m) {
    const st = c.data?.stories ?? [];
    const sp = c.csv('sprints', m.id);
    if (!st.length) return ND('No stories in smd-data.json yet');
    if (!sp) return ND('sprints.csv not found (needed to find the next 2 sprints)');
    const next = sp.rows.filter(r => isIso(r.end) && r.end >= c.today).sort((a, b) => a.start.localeCompare(b.start)).slice(0, 2).map(r => r.sprint);
    const el = st.filter(s => next.includes(String(s.sprint)));
    if (!el.length || el.some(s => typeof s.dor !== 'boolean')) return ND('Stories lack sprint / dor fields for the next 2 sprints');
    const ready = el.filter(s => s.dor === true);
    return { ...rate(ready.length, el.length, 'stories meeting DoR'), drivers: el.filter(s => !s.dor).map(s => `${s.id} not ready`) };
  },
  'MET-2-04'(c, m) {
    const specs = walk(c.root, p => /(^|[\\/])openapi[^\\/]*\.(ya?ml|json)$/i.test(p));
    if (!specs.length) return ND('No OpenAPI files in the repository');
    const hldDir = path.join(c.root, 'docs');
    const apiIds = new Map();
    for (const f of walk(hldDir, p => /\.md$/i.test(p) && /hld/i.test(p))) {
      for (const line of fs.readFileSync(f, 'utf8').split(/\r?\n/)) { const x = /^\|\s*(API-([A-Z]+)-\d{2})\s*\|/.exec(line); if (x) apiIds.set(x[1], x[2]); }
    }
    if (!apiIds.size) return ND('No API-<MOD>-nn rows found in the HLD');
    const specText = specs.map(f => fs.readFileSync(f, 'utf8')).join('\n');
    const have = [...apiIds.keys()].filter(id => specText.includes(id));
    const by = {}; for (const mod of MODS) { const ids = [...apiIds].filter(([, v]) => v === mod).map(([k]) => k); if (ids.length) by[mod] = round(ids.filter(i => have.includes(i)).length / ids.length * 100, 1); }
    return { ...rate(have.length, apiIds.size, 'API items with an OpenAPI entry'), by_module: by, drivers: [...apiIds.keys()].filter(i => !have.includes(i)).map(i => `no spec for ${i}`) };
  },
  'MET-3-01'(c, m) {
    const t = c.csv('sprints', m.id); if (!t) return ND('sprints.csv not found');
    const rows = periodRows(t.rows, 'end', c); if (!rows.length) return ND('No sprints closed in the period');
    return { ...rate(sum(rows, r => r.completed_points), sum(rows, r => r.committed_points), 'points completed'), drivers: rows.filter(r => Number(r.completed_points) < Number(r.committed_points)).map(r => `sprint ${r.sprint}: ${r.completed_points}/${r.committed_points}`) };
  },
  'MET-3-02a'(c, m) {
    const t = c.csv('ci', m.id); if (!t) return ND('ci-runs.csv not found');
    const main = t.rows.filter(r => lc(r.branch) === 'main' && isIso(d10(r.date)) && d10(r.date) <= c.to && r.coverage_pct !== '');
    if (!main.length) return ND('No CI runs on main with coverage');
    const latest = main.reduce((a, b) => d10(b.date) >= d10(a.date) ? b : a);
    const by = byModuleRows(main, 'module', rs => Number(rs.reduce((a, b) => d10(b.date) >= d10(a.date) ? b : a).coverage_pct));
    return { actual: Number(latest.coverage_pct), by_module: by, note: `latest run ${latest.run_id} on ${d10(latest.date)}` };
  },
  'MET-3-02b'(c, m) {
    const t = c.csv('ci', m.id); if (!t) return ND('ci-runs.csv not found');
    const rows = periodRows(t.rows.filter(r => lc(r.branch) === 'main'), 'date', c); if (!rows.length) return ND('No CI runs on main in the period');
    const pass = rows.filter(r => lc(r.result) === 'pass');
    return { ...rate(pass.length, rows.length, 'green runs'), drivers: rows.filter(r => lc(r.result) !== 'pass').map(r => `run ${r.run_id} failed`) };
  },
  'MET-3-03'(c, m) {
    const t = c.csv('scans', m.id); if (!t) return ND('scans.csv not found');
    const kinds = ['sast', 'sca'];
    const latest = kinds.map(k => { const rs = t.rows.filter(r => lc(r.tool_kind) === k && isIso(d10(r.date)) && d10(r.date) <= c.to); return rs.length ? rs.reduce((a, b) => d10(b.date) >= d10(a.date) ? b : a) : null; }).filter(Boolean);
    if (!latest.length) return ND('No SAST / SCA scans by the period end');
    const critical = sum(latest, r => r.critical), high = sum(latest, r => r.high), waived = sum(latest, r => r.high_waived);
    return { actual: { critical, high }, vars: { all_high_waived: high > 0 && waived >= high }, note: `latest scans: ${latest.map(r => `${r.tool_kind} ${r.scan_id}`).join(', ')}`, drivers: latest.filter(r => Number(r.critical) || Number(r.high)).map(r => `${r.scan_id}: ${r.critical} critical, ${r.high} high`) };
  },
  'MET-3-04'(c, m) {
    const t = c.csv('scans', m.id); if (!t) return ND('scans.csv not found');
    const rows = periodRows(t.rows.filter(r => lc(r.tool_kind) === 'qualitygate'), 'date', c); if (!rows.length) return ND('No quality-gate analyses in the period');
    return rate(rows.filter(r => lc(r.gate_result) === 'pass').length, rows.length, 'gate passes');
  },
  'MET-3-05'(c, m) {
    const t = c.csv('prs', m.id); if (!t) return ND('pull-requests.csv not found');
    const rows = periodRows(t.rows, 'merged_at', c).filter(r => r.opened_at); if (!rows.length) return ND('No pull requests merged in the period');
    return { actual: round(median(rows.map(r => hoursBetween(r.opened_at, r.merged_at))), 1), note: `median of ${rows.length} merged PRs` };
  },
  'MET-4-01a'(c, m) { return testCycle(c, m, 'executed'); },
  'MET-4-01b'(c, m) { return testCycle(c, m, 'passed'); },
  'MET-4-02'(c, m) {
    const t = c.csv('defects', m.id); if (!t) return ND('defects.csv not found');
    if (!t.rows.length) return ND('defects.csv has no rows');
    const open = latestDefectsOpen(t.rows, c);
    const n = sev => open.filter(r => lc(r.severity) === sev);
    const by = byModuleRows(open, 'module', rs => rs.filter(r => ['blocker', 'critical'].includes(lc(r.severity))).length);
    return { actual: { blocker: n('blocker').length, critical: n('critical').length, major: n('major').length }, by_module: by, note: 'open at period end; by_module = Blocker + Critical', drivers: open.filter(r => ['blocker', 'critical'].includes(lc(r.severity))).map(r => `${r.defect_id} ${r.severity}`) };
  },
  'MET-4-03'(c, m) {
    const t = c.csv('defects', m.id); if (!t) return ND('defects.csv not found');
    const rows = t.rows.filter(r => r.defect_id && d10(r.raised) <= c.to);
    if (!rows.length) return ND('No defects logged by the period end');
    const pre = rows.filter(r => ['dev', 'sit'].includes(lc(r.phase_found)));
    return rate(pre.length, rows.length, 'defects found before UAT');
  },
  'MET-4-04'(c, m) {
    const t = c.csv('nfr', m.id); if (!t) return ND('nfr-results.csv not found');
    const latest = new Map();
    for (const r of t.rows.filter(r => r.nfr_id && isIso(d10(r.date)) && d10(r.date) <= c.to)) { const p = latest.get(r.nfr_id); if (!p || d10(r.date) >= d10(p.date)) latest.set(r.nfr_id, r); }
    if (!latest.size) return ND('No NFR checks by the period end');
    const rs = [...latest.values()], fail = rs.filter(r => lc(r.result) !== 'pass');
    return { ...rate(rs.length - fail.length, rs.length, 'NFR checks passed'), vars: { critical_nfr_failed: fail.filter(r => yes(r.critical)).length }, drivers: fail.map(r => `${r.nfr_id} ${r.measured} vs ${r.target}`) };
  },
  'MET-4-05'(c, m) {
    const t = c.csv('defects', m.id); if (!t) return ND('defects.csv not found');
    const closed = periodRows(t.rows, 'closed', c); if (!closed.length) return ND('No defects closed in the period');
    const re = closed.filter(r => Number(r.reopened_count) > 0);
    return { ...rate(re.length, closed.length, 'closed defects that were reopened'), drivers: re.map(r => `${r.defect_id} reopened ${r.reopened_count}×`) };
  },
  'MET-4-06'(c, m) {
    const t = c.csv('tests', m.id); if (!t) return ND('test-runs.csv not found');
    const rows = t.rows.filter(r => lc(r.cycle) === 'reg' && isIso(d10(r.date)) && d10(r.date) <= c.to);
    if (!rows.length) return ND('No regression test rows by the period end');
    const last = rows.reduce((a, b) => d10(b.date) >= d10(a.date) ? b : a);
    const rs = rows.filter(r => d10(r.date) === d10(last.date));
    return rate(sum(rs, r => r.automated), sum(rs, r => r.planned), `automated of regression cases (${d10(last.date)})`);
  },
  'MET-5-01'(c, m) {
    const t = c.csv('releases', m.id); if (!t) return ND('releases.csv not found');
    const rows = prodOrAll(t.rows.filter(r => r.release && isIso(d10(r.date)) && d10(r.date) <= c.to && Number(r.checklist_required) > 0));
    if (!rows.length) return ND('No release checklist rows by the period end');
    const last = rows.reduce((a, b) => d10(b.date) >= d10(a.date) ? b : a);
    const rs = rows.filter(r => r.release === last.release);
    return { ...rate(sum(rs, r => r.checklist_done), sum(rs, r => r.checklist_required), `sign-offs for release ${last.release}`) };
  },
  'MET-5-02'(c, m) {
    const t = c.csv('migration', m.id); if (!t) return ND('migration-recon.csv not found');
    if (!t.rows.length) return ND('migration-recon.csv has no rows');
    const ok = t.rows.filter(r => Number(r.source_count) === Number(r.target_count) && yes(r.checksum_match));
    return { ...rate(ok.length, t.rows.length, 'entities reconciled'), drivers: t.rows.filter(r => !ok.includes(r)).map(r => `${r.entity}: ${r.source_count} → ${r.target_count}`) };
  },
  'MET-5-03'(c, m) {
    const t = c.csv('releases', m.id); if (!t) return ND('releases.csv not found');
    const rows = prodOrAll(periodRows(t.rows, 'date', c)); if (!rows.length) return ND('No deployments in the period');
    return { ...rate(rows.filter(r => !yes(r.rolled_back)).length, rows.length, 'deployments without rollback'), drivers: rows.filter(r => yes(r.rolled_back)).map(r => `${r.release} rolled back`) };
  },
  'MET-5-04'(c, m) {
    const t = c.csv('prs', m.id), r = c.csv('releases', m.id);
    if (!t || !r) return ND('pull-requests.csv or releases.csv not found');
    const rel = prodOrAll(r.rows).map(x => d10(x.date)).filter(isIso).sort();
    const days = [];
    for (const p of periodRows(t.rows, 'merged_at', c)) {
      const dep = rel.find(d => d >= d10(p.merged_at));
      if (dep && p.first_commit_at) days.push(daysBetween(p.first_commit_at, dep));
    }
    if (!days.length) return ND('No merged changes with a production release after them');
    return { actual: round(median(days), 1), note: `median of ${days.length} changes (first commit → next production release)` };
  },
  'MET-6-01'(c, m) {
    const t = c.csv('uptime', m.id); if (!t) return ND('uptime.csv not found');
    const rows = periodRows(t.rows, 'date', c); if (!rows.length) return ND('No uptime rows in the period');
    const tot = sum(rows, r => r.minutes_total), down = sum(rows, r => r.unplanned_downtime_min);
    return tot ? { actual: round((tot - down) / tot * 100, 3), note: `${down} unplanned minutes of ${tot}` } : ND('uptime.csv has no minutes');
  },
  'MET-6-02'(c, m) {
    const t = c.csv('defects', m.id); if (!t) return ND('defects.csv not found');
    const rows = periodRows(t.rows, 'raised', c).filter(r => lc(r.phase_found) === 'prod');
    const s1 = rows.filter(r => lc(r.severity) === 'sev1'), s2 = rows.filter(r => lc(r.severity) === 'sev2');
    if (!t.rows.length) return ND('defects.csv has no rows');
    return { actual: { sev1: s1.length, sev2: s2.length }, drivers: [...s1, ...s2].map(r => `${r.defect_id} ${r.severity}`) };
  },
  'MET-6-03'(c, m) {
    const t = c.csv('incidents', m.id); if (!t) return ND('incidents.csv not found');
    const rows = periodRows(t.rows, 'restored', c).filter(r => ['sev1', 'sev2'].includes(lc(r.severity)) && r.start);
    if (!rows.length) return ND('No Sev 1–2 incidents restored in the period');
    const mins = rows.map(r => (Date.parse(r.restored) - Date.parse(r.start)) / 6e4);
    return { actual: round(mean(mins), 1), note: `mean of ${rows.length} incidents`, drivers: rows.filter((r, i) => mins[i] > 60).map(r => `${r.incident_id} took ${round((Date.parse(r.restored) - Date.parse(r.start)) / 6e4, 0)} min`) };
  },
  'MET-6-04'(c, m) {
    const t = c.csv('releases', m.id); if (!t) return ND('releases.csv not found');
    const rows = prodOrAll(periodRows(t.rows, 'date', c)); if (!rows.length) return ND('No releases in the period');
    const bad = rows.filter(r => yes(r.hotfix) || yes(r.rolled_back));
    return { ...rate(bad.length, rows.length, 'releases needing hotfix or rollback'), drivers: bad.map(r => `${r.release} hotfix/rollback`) };
  },
};
function testCycle(c, m, col) {
  const t = c.csv('tests', m.id); if (!t) return ND('test-runs.csv not found');
  const rows = t.rows.filter(r => ['sit', 'uat'].includes(lc(r.cycle)) && isIso(d10(r.date)) && d10(r.date) <= c.to);
  if (!rows.length) return ND('No SIT / UAT test rows by the period end');
  const last = rows.reduce((a, b) => d10(b.date) >= d10(a.date) ? b : a);
  const rs = rows.filter(r => lc(r.cycle) === lc(last.cycle) && d10(r.date) === d10(last.date));
  const den = col === 'executed' ? sum(rs, r => r.planned) : sum(rs, r => r.executed);
  const num = sum(rs, r => r[col]);
  const by = byModuleRows(rs, 'module', g => { const d = col === 'executed' ? sum(g, r => r.planned) : sum(g, r => r.executed); return d ? round(sum(g, r => r[col]) / d * 100, 1) : null; });
  return { ...(rate(num, den, `${last.cycle} ${d10(last.date)}`) ?? ND(`${last.cycle} run has no ${col === 'executed' ? 'planned' : 'executed'} cases`)), by_module: by };
}

/* ───────────────────────── evaluation ───────────────────────── */
function applicability(m, c) {
  if (m.pms_applicability === 'not-applicable') return 'Marked not applicable for PMS (tailoring)';
  const min = Math.min(...(c.catalog.stage_map[String(m.stage)].smd_stages));
  const need = Math.max(min, m.applicable_from_stage ?? 0);
  if (c.stageNow < need) return `Not applicable until Stage ${need}`;
  return null;
}
export function statusOf(m, actual, vars = {}) {
  if (m.target === null || m.target === undefined) return 'target-not-set';
  const v = (actual !== null && typeof actual === 'object') ? { ...actual, ...vars } : { actual, ...vars };
  if (evalCond(m.green, v)) return 'Green';
  if (m.amber != null && evalCond(m.amber, v)) return 'Amber';
  return 'Red';
}
function trendOf(m, cur, prev) {
  const a = scalarOf(cur), b = scalarOf(prev);
  if (typeof a !== 'number' || typeof b !== 'number') return null;
  const same = b === 0 ? a === 0 : Math.abs(a - b) <= 0.02 * Math.abs(b);
  if (same) return '→';
  const better = m.direction === 'higher' ? a > b : m.direction === 'lower' ? a < b : Math.abs(a) < Math.abs(b);
  return better ? '↑' : '↓';
}
function display(a) { return a !== null && typeof a === 'object' ? Object.values(a).join(' / ') : a; }

export function compute(opts) {
  const c = makeContext(opts);
  const stages = opts.stages ? new Set(opts.stages) : null, ids = opts.ids ? new Set(opts.ids) : null;
  for (const i of ids ?? []) if (!c.catalog.metrics.some(m => m.id === i)) throw new Error(`Unknown metric id ${i}`);
  const items = [];
  for (const m of c.catalog.metrics) {
    if (stages && !stages.has(String(m.stage))) continue;
    if (ids && !ids.has(m.id)) continue;
    const base = { id: m.id, name: m.name, stage: String(m.stage), priority: m.pms_applicability, template_priority: m.template_priority, unit: m.unit, direction: m.direction, target: m.target ?? null };
    const na = applicability(m, c);
    if (na) { items.push({ ...base, actual: null, status: 'not-applicable', reason: na }); continue; }
    let res;
    try { res = CALC[m.id](c, m); } catch (e) { c.warnings.push(`${m.id}: calculation failed (${e.message})`); res = ND(`calculation failed: ${e.message}`); }
    if (!res || res.nodata) { items.push({ ...base, actual: null, status: 'no-data', reason: res?.nodata ?? 'No data' }); continue; }
    let value_status;
    try { value_status = statusOf(m, res.actual, res.vars); } catch (e) { throw new Error(`${m.id}: ${e.message}`); }
    const prev = [...c.records].reverse().map(r => ({ r, e: (r.metrics ?? []).find(x => x.id === m.id && x.actual !== null && x.actual !== undefined) })).find(x => x.e);
    const prevCat = prev ? String(prev.r.catalog ?? '').split('@')[1] : null;
    const comparable = prev && prevCat === c.catalog.version;
    const stale = res.stale === true;
    items.push({
      ...base, actual: res.actual, display: display(res.actual),
      status: stale ? 'stale' : value_status, value_status,
      trend: comparable ? trendOf(m, res.actual, prev.e.actual) : null,
      previous: prev ? prev.e.actual : null, previous_record: prev ? prev.r.id ?? null : null,
      ...(prev && !comparable ? { trend_note: `catalogue ${prevCat ?? '?'} → ${c.catalog.version}; not trended` } : {}),
      by_module: res.by_module, source_ref: res.source_ref ?? null, reuse: m.reuse === true,
      note: res.note, drivers: ['Red', 'Amber'].includes(value_status) || stale ? (res.drivers ?? []).slice(0, 10) : [],
      ...(stale ? { reason: 'A quality record this metric reuses is stale' } : {}),
    });
  }
  const dated = items.filter(i => ['Green', 'Amber', 'Red'].includes(i.status));
  const prio = i => i.priority;
  const redM = dated.filter(i => i.status === 'Red' && prio(i) === 'mandatory').length;
  const ambM = dated.filter(i => i.status === 'Amber' && prio(i) === 'mandatory').length;
  const redG = dated.filter(i => i.status === 'Red' && prio(i) === 'good-to-have').length;
  const overall = !dated.length ? null : (redM ? 'Red' : (ambM || redG >= 2) ? 'Amber' : 'Green');
  const n = s => items.filter(i => i.status === s).length;

  // freshness of the quality data this run relies on
  const gen = Date.parse(c.data?.meta?.generated_at ?? '');
  const qdir = path.join(c.root, 'memory/quality');
  if (Number.isFinite(gen) && fs.existsSync(qdir)) {
    const newer = fs.readdirSync(qdir).filter(f => /^QR-.*\.md$/.test(f)).filter(f => fs.statSync(path.join(qdir, f)).mtimeMs > gen + 60000);
    if (newer.length) c.warnings.push(`Quality records newer than smd-data.json (${newer.slice(0, 5).join(', ')}): run the SMD update before relying on MET-2-01 / MET-2-02`);
  }
  if (c.catalog.status !== 'approved') c.warnings.push(`Catalogue ${c.catalog.id} ${c.catalog.version} is "${c.catalog.status}": targets, Amber bands and PMS tailoring are not yet agreed`);
  if (c.from > c.to) c.warnings.push(`Period start ${c.from} is after its end ${c.to}`);

  return {
    calculator: { name: 'metrics.mjs', version: VERSION },
    catalog: { id: c.catalog.id, version: c.catalog.version, status: c.catalog.status },
    period: { from: c.from, to: c.to }, today: c.today, current_stage: c.stageNow,
    scope: { stages: opts.stages ?? 'all', ids: opts.ids ?? 'all', partial: !!(opts.stages || opts.ids) },
    previous_record: c.lastRecord ? (c.lastRecord.id ?? c.lastRecord.file) : null,
    overall_rag: overall,
    counts: { green: n('Green'), amber: n('Amber'), red: n('Red'), no_data: n('no-data'), not_applicable: n('not-applicable'), target_not_set: n('target-not-set'), stale: n('stale') },
    mandatory_without_data: items.filter(i => i.status === 'no-data' && i.priority === 'mandatory').map(i => i.id),
    metrics: items, inputs: c.usedInputs(), warnings: c.warnings,
  };
}

/* ───────────────────────── CLI ───────────────────────── */
function parseArgs(argv) {
  const o = {}; const list = v => String(v).split(',').map(s => s.trim()).filter(Boolean);
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i], v = () => { if (i + 1 >= argv.length) throw new Error(`${a} needs a value`); return argv[++i]; };
    if (a === '--from') o.from = v(); else if (a === '--to') o.to = v(); else if (a === '--stages') o.stages = list(v());
    else if (a === '--ids') o.ids = list(v()); else if (a === '--root') o.root = v(); else if (a === '--today') o.today = v();
    else if (a === '--stage-now') o.stageNow = Number(v()); else if (a === '--compact') o.compact = true;
    else throw new Error(`Unknown argument ${a}`);
  }
  for (const k of ['from', 'to', 'today']) if (o[k] && !isIso(o[k])) throw new Error(`--${k} must be yyyy-mm-dd`);
  return o;
}
const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  try {
    const o = parseArgs(process.argv.slice(2));
    o.root ??= path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
    const out = compute(o);
    process.stdout.write(JSON.stringify(out, null, o.compact ? 0 : 2) + '\n');
  } catch (e) { process.stderr.write(`metrics.mjs: ${e.message}\n`); process.exit(2); }
}
