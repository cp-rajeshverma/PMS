/* SIA core – pure functions only (no page, no file access). Used by index.html and tested in node (sia/test/core.test.mjs).
   Contains: a small YAML reader/writer (the subset SIA files use), prompt filling, answer parsing, ids, revisions, events, front-matter. */
(function (root) {
'use strict';

/* ---------- YAML writer ---------- */
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const isScalar = v => v === null || v === undefined || typeof v !== 'object';
function scalarOut(v) {
  if (v === null || v === undefined) return 'null';
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  const s = String(v);
  if (s === '') return '""';
  if (DATE.test(s)) return s;
  const numeric = /^[-+]?(\d|\.\d)/.test(s) && !isNaN(Number(s));
  const special = /^[\s\-?:,\[\]{}#&*!|>'"%@`]|[:#]\s|:$|\s$|[\n\r\t"\\,\[\]{}]|^(true|false|null|~|yes|no|on|off)$/i.test(s);
  return numeric || special ? JSON.stringify(s) : s;
}
const keyOut = k => (/^[A-Za-z_][\w.\-]*$/.test(k) ? k : JSON.stringify(k));
function flow(v) {
  if (Array.isArray(v)) return v.length ? '[' + v.map(flow).join(', ') + ']' : '[]';
  if (v && typeof v === 'object') { const e = Object.entries(v); return e.length ? '{ ' + e.map(([k, x]) => keyOut(k) + ': ' + flow(x)).join(', ') + ' }' : '{}'; }
  return scalarOut(v);
}
const flat = v => isScalar(v) || (Array.isArray(v) && v.every(isScalar)) ;
const flowable = v => !Array.isArray(v) && v && typeof v === 'object' && Object.values(v).every(flat) && flow(v).length <= 110;
function block(s, pad, key) {
  const body = String(s).replace(/\n$/, '').split('\n').map(l => (l ? pad + '  ' + l : '')).join('\n');
  return `${pad}${key}: ${/\n$/.test(s) ? '|' : '|-'}\n${body}`;
}
function emit(v, ind) {
  const pad = ' '.repeat(ind), out = [];
  if (Array.isArray(v)) {
    for (const x of v) {
      if (isScalar(x)) out.push(pad + '- ' + scalarOut(x));
      else if (Array.isArray(x) ? flat(x) : flowable(x)) out.push(pad + '- ' + flow(x));
      else if (Array.isArray(x)) { out.push(pad + '-'); out.push(...emit(x, ind + 2)); }
      else { const lines = emit(x, ind + 2); lines[0] = pad + '- ' + lines[0].slice(ind + 2); out.push(...lines); }
    }
    return out;
  }
  for (const [k, x] of Object.entries(v)) {
    const key = keyOut(k);
    if (typeof x === 'string' && x.includes('\n')) out.push(block(x, pad, key));
    else if (isScalar(x)) out.push(`${pad}${key}: ${scalarOut(x)}`);
    else if (Array.isArray(x) ? flat(x) : (flowable(x) || !Object.keys(x).length)) out.push(`${pad}${key}: ${flow(x)}`);
    else { out.push(`${pad}${key}:`); out.push(...emit(x, ind + 2)); }
  }
  return out;
}
const toYaml = v => emit(v, 0).join('\n') + '\n';

/* ---------- YAML reader (block maps and lists, flow lists and maps, quoted strings, | blocks; no anchors, no trailing comments in values that contain ' #') ---------- */
function plain(t) {
  t = t.trim();
  if (t === '' || t === 'null' || t === '~') return null;
  if (t === 'true') return true;
  if (t === 'false') return false;
  if (/^-?(0|[1-9]\d*)(\.\d+)?$/.test(t)) return Number(t);
  return t;
}
function parseFlow(src) {
  let i = 0;
  const ws = () => { while (i < src.length && /\s/.test(src[i])) i++; };
  const str = () => { let j = i + 1; while (j < src.length && src[j] !== '"') { if (src[j] === '\\') j++; j++; } const t = src.slice(i, j + 1); i = j + 1; return JSON.parse(t); };
  function val() {
    ws();
    if (src[i] === '[') {
      i++; const a = []; ws(); if (src[i] === ']') { i++; return a; }
      for (;;) { a.push(val()); ws(); if (src[i] === ',') { i++; continue; } if (src[i] === ']') { i++; return a; } throw new Error('YAML flow list: expected , or ] at ' + i); }
    }
    if (src[i] === '{') {
      i++; const o = {}; ws(); if (src[i] === '}') { i++; return o; }
      for (;;) {
        ws(); let k;
        if (src[i] === '"') k = str(); else { let j = i; while (j < src.length && src[j] !== ':') j++; k = src.slice(i, j).trim(); i = j; }
        ws(); if (src[i] !== ':') throw new Error('YAML flow map: expected : at ' + i); i++;
        o[k] = val(); ws();
        if (src[i] === ',') { i++; continue; } if (src[i] === '}') { i++; return o; }
        throw new Error('YAML flow map: expected , or } at ' + i);
      }
    }
    if (src[i] === '"') return str();
    let j = i; while (j < src.length && !',]}'.includes(src[j])) j++;
    const t = src.slice(i, j); i = j; return plain(t);
  }
  const v = val(); ws();
  if (i < src.length) throw new Error('YAML flow: unexpected text at ' + i);
  return v;
}
function scalar(t) {
  t = t.trim();
  if (t[0] === '"') return JSON.parse(t);
  if (t[0] === "'") return t.slice(1, -1).replace(/''/g, "'");
  if (t[0] === '[' || t[0] === '{') return parseFlow(t);
  return plain(t);
}
function stripComment(s) {
  let q = false;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '\\' && q) { i++; continue; }
    if (s[i] === '"') q = !q;
    else if (s[i] === '#' && !q && (i === 0 || /\s/.test(s[i - 1]))) return s.slice(0, i).replace(/\s+$/, '');
  }
  return s.replace(/\s+$/, '');
}
function parseYaml(text) {
  const L = text.replace(/\r/g, '').split('\n').map(r => { const ind = /^ */.exec(r)[0].length; return { ind, raw: r, t: r.trim() }; });
  let pos = 0;
  const skip = () => { while (pos < L.length && (L[pos].t === '' || L[pos].t[0] === '#' || L[pos].t === '---')) pos++; };
  const isItem = t => t === '-' || t.startsWith('- ');
  const isKV = t => /^("(?:[^"\\]|\\.)*"|[^\s"'\[{\-][^:]*|-[^\s:][^:]*):(\s|$)/.test(t);
  function node() { skip(); if (pos >= L.length) return null; return isItem(L[pos].t) ? list(L[pos].ind) : map(L[pos].ind); }
  function list(ind) {
    const out = [];
    for (skip(); pos < L.length && L[pos].ind === ind && isItem(L[pos].t); skip()) {
      const rest = stripComment(L[pos].t === '-' ? '' : L[pos].t.slice(2).trim());
      if (rest === '') { pos++; skip(); out.push(pos < L.length && L[pos].ind > ind ? node() : null); }
      else if (isKV(rest)) { L[pos] = { ind: ind + 2, raw: '', t: rest }; out.push(map(ind + 2)); }
      else { pos++; out.push(scalar(rest)); }
    }
    return out;
  }
  function literal(ind, fold) {
    const lines = []; let base = -1;
    while (pos < L.length && (L[pos].t === '' || L[pos].ind > ind)) {
      if (L[pos].t !== '' && base < 0) base = L[pos].ind;
      lines.push(L[pos].t === '' ? '' : L[pos].raw.slice(base)); pos++;
    }
    while (lines.length && lines[lines.length - 1] === '') lines.pop();
    return fold ? lines.join(' ') : lines.join('\n');
  }
  function map(ind) {
    const o = {};
    for (skip(); pos < L.length && L[pos].ind === ind && !isItem(L[pos].t); skip()) {
      const t = stripComment(L[pos].t);
      const m = /^("(?:[^"\\]|\\.)*"|[^:]+?):(?:\s+(.*)|\s*)$/.exec(t);
      if (!m) throw new Error('YAML: cannot read line "' + t + '"');
      const k = m[1][0] === '"' ? JSON.parse(m[1]) : m[1].trim(), v = m[2];
      pos++;
      if (v === undefined || v === '') {
        skip();
        if (pos < L.length && L[pos].ind > ind) o[k] = node();
        else if (pos < L.length && L[pos].ind === ind && isItem(L[pos].t)) o[k] = list(ind);
        else o[k] = null;
      } else if (/^[|>][-+]?$/.test(v)) o[k] = literal(ind, v[0] === '>') + (v.endsWith('-') ? '' : '\n');
      else o[k] = scalar(v);
    }
    return o;
  }
  return node();
}

/* ---------- prompts and answers ---------- */
function fill(tpl, vars) {
  const missing = new Set();
  const text = tpl.replace(/\{\{\s*([A-Z0-9_]+)\s*\}\}/g, (m, k) => { if (vars[k] !== undefined && vars[k] !== null) return String(vars[k]); missing.add(k); return m; });
  return { text, missing: [...missing] };
}
/* The prompt files hold the prompt in a ```text block that itself contains example fences, so the block ends at the last fence before "## SIA handling". */
function extractPrompt(md) {
  const h = md.indexOf('\n## SIA handling');
  const body = h >= 0 ? md.slice(0, h) : md;
  const s = body.indexOf('```text');
  if (s < 0) throw new Error('This prompt file has no ```text block.');
  let t = body.slice(body.indexOf('\n', s) + 1).replace(/\s+$/, '');
  if (t.endsWith('```')) t = t.slice(0, -3).replace(/\s+$/, '');
  return t;
}
/* Returns the text inside the answer's ```<name> fence (to the last closing fence), or null. */
function extractFence(answer, name) {
  const lines = String(answer).replace(/\r/g, '').split('\n');
  const s = lines.findIndex(l => l.trim().toLowerCase() === '```' + name.toLowerCase());
  if (s < 0) return null;
  let e = -1;
  for (let i = lines.length - 1; i > s; i--) if (lines[i].trim() === '```') { e = i; break; }
  return lines.slice(s + 1, e < 0 ? lines.length : e).join('\n');
}
function parseAnswer(answer, name) {
  const body = extractFence(answer, name);
  if (body === null) return { ok: false, error: 'The answer has no ```' + name + ' block. Paste the whole answer, including the fenced block.' };
  try { return { ok: true, data: parseYaml(body), raw: body }; }
  catch (e) { return { ok: false, error: 'The ```' + name + ' block could not be read: ' + e.message }; }
}

/* ---------- numbers, ids, revisions ---------- */
function projection(year1, growthPct, years) {
  const g = Number(growthPct) / 100;
  return Array.from({ length: years || 5 }, (_, i) => Math.round(Number(year1) * Math.pow(1 + g, i)));
}
const esc = s => s.replace(/[.*+?^${}()|[\]\\\-]/g, '\\$&');
function nextId(prefix, existing, width) {
  const re = new RegExp('^' + esc(prefix) + '(\\d+)$'); let max = 0;
  for (const id of existing) { const m = re.exec(id); if (m) max = Math.max(max, +m[1]); }
  return prefix + String(max + 1).padStart(width, '0');
}
function nextRevision(fileNames, base, ext) {
  const e = ext || '.md', re = new RegExp('^' + esc(base) + '-r0\\.(\\d+)' + esc(e) + '$'); let max = 0;
  for (const n of fileNames) { const m = re.exec(n); if (m) max = Math.max(max, +m[1]); }
  return { n: max + 1, rev: '0.' + (max + 1), file: `${base}-r0.${max + 1}${e}` };
}
function latestRevisionFile(fileNames, base, ext) {
  const e = ext || '.md', re = new RegExp('^' + esc(base) + '-r0\\.(\\d+)' + esc(e) + '$'); let best = null, max = 0;
  for (const n of fileNames) { const m = re.exec(n); if (m && +m[1] > max) { max = +m[1]; best = n; } }
  return best;
}

/* ---------- events and front-matter ---------- */
const pad2 = n => String(n).padStart(2, '0');
const today = (d) => { d = d || new Date(); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; };
/* smd-conventions.md §8: Session: <date> · Agent: <role> · Stage: <n> · Story/Artifact: <id> · Outcome: <one line> */
function eventLine(e) {
  return `Session: ${e.date || today()} · Agent: SIA-${e.agent} · Stage: ${e.stage === undefined ? 'X' : e.stage} · Story/Artifact: ${e.artifact} · Outcome: ${String(e.outcome).replace(/\s+/g, ' ').trim()}`;
}
function frontMatter(m) {
  const smd = { code: m.code, type: m.type, stage: m.stage, step: m.step || null, module: m.module || 'ALL', author: m.author, reviewers: m.reviewers || [],
    version: m.version || '1.0', status: m.status || 'Draft', planned: m.planned || null, completed: null, depends_on: m.depends_on || [], origin: 'sia', run: m.run };
  const y = toYaml({ smd }).replace(/^(\s+version: )"([\d.]+)"$/m, '$1$2');
  return '---\n' + y + '---\n';
}

const api = { toYaml, parseYaml, fill, extractPrompt, extractFence, parseAnswer, projection, nextId, nextRevision, latestRevisionFile, eventLine, frontMatter, today };
root.SIA = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
