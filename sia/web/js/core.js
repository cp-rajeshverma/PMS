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
      if (!m) throw new Error('YAML: cannot read line ' + (pos + 1) + ' of the block: "' + t.slice(0, 80) + '"' + (pos > 0 ? ' (the line before it: "' + L[pos - 1].t.slice(0, 80) + '")' : ''));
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
  const open = l => l.trim().toLowerCase() === '```' + name.toLowerCase();
  let s = -1; lines.forEach((l, i) => { if (open(l)) s = i; });   /* the last opening fence: an answer that repeats the block (a draft, then the final one) is read from the final one */
  if (s < 0) return null;
  let e = -1;
  for (let i = lines.length - 1; i > s; i--) if (lines[i].trim() === '```') { e = i; break; }
  const body = lines.slice(s + 1, e < 0 ? lines.length : e);
  while (body.length && (body[body.length - 1].trim() === '' || body[body.length - 1].trim() === '```')) body.pop();   /* stray closing fences after the block */
  return body.join('\n');
}
function parseAnswer(answer, name) {
  const body = extractFence(answer, name);
  if (body === null) return { ok: false, error: 'The answer has no ```' + name + ' block. Paste the whole answer, including the fenced block.' };
  try { return { ok: true, data: parseYaml(body), raw: body }; }
  catch (e) {
    const fixed = repairBlock(body);   /* assistants often lose the indent of the text under "document: |" or write "*" bullets: try once more with those mended */
    if (fixed !== body) { try { return { ok: true, data: parseYaml(fixed), raw: fixed, repaired: true }; } catch (e2) { /* report the first error */ } }
    return { ok: false, error: 'The ```' + name + ' block could not be read: ' + e.message };
  }
}
/* Mend the two usual slips: (1) lines under "document: |" that lost their two-space indent (a code fence inside the document often does it), (2) list items written with "*". */
function repairBlock(body) {
  const lines = String(body).split('\n'), top = /^(sources|open_items|questions|anchor_changes|part|chunk|revision):/;
  const d = lines.findIndex(l => /^document:\s*\|/.test(l));
  let end = lines.length;
  if (d >= 0) { for (let i = d + 1; i < lines.length; i++) if (top.test(lines[i])) { end = i; break; } }
  return lines.map((l, i) => d >= 0 && i > d && i < end ? (l.trim() === '' || /^ {2}/.test(l) ? l : '  ' + l) : (i >= end || d < 0) ? l.replace(/^\*\s+/, '- ') : l).join('\n');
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

/* ---------- markdown helpers (Vision document) ---------- */
function mdTables(text) {
  const out = []; let cur = null;
  const cells = l => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
  for (const l of String(text).replace(/\r/g, '').split('\n')) {
    if (/^\s*\|/.test(l)) {
      const c = cells(l);
      if (!cur) cur = { header: c, rows: [], sep: false };
      else if (!cur.sep && c.every(x => /^:?-{3,}:?$/.test(x))) cur.sep = true;
      else cur.rows.push(c);
    } else if (cur) { out.push(cur); cur = null; }
  }
  if (cur) out.push(cur);
  return out.filter(t => t.sep);
}
/* Sections keyed by number: "8" (## 8.) and "8.1" (### 8.1). Text of a ## section includes its subsections. */
function mdSections(doc) {
  const lines = String(doc).replace(/\r/g, '').split('\n'), heads = [];
  lines.forEach((l, i) => { const m = /^(#{2,3})\s+(\d+(?:\.\d+)?)\.?\s/.exec(l); if (m) heads.push({ lvl: m[1].length, num: m[2], i }); });
  const out = {};
  heads.forEach((h, k) => {
    let end = lines.length;
    for (let j = k + 1; j < heads.length; j++) if (heads[j].lvl <= h.lvl) { end = heads[j].i; break; }
    out[h.num] = { lvl: h.lvl, text: lines.slice(h.i, end).join('\n') };
  });
  return out;
}
const missingSections = (doc, count) => { const s = mdSections(doc), m = []; for (let n = 1; n <= (count || 16); n++) if (!s[String(n)]) m.push(n); return m; };
const stripFrontMatter = t => String(t).replace(/^\s*---\n[\s\S]*?\n---\n/, '');
/* Rows of the first table in section `num`, with the second column filled in (empty template rows are dropped). */
function sectionRows(doc, num, keys) {
  const s = mdSections(doc)[num]; if (!s) return [];
  const t = mdTables(s.text)[0]; if (!t) return [];
  return t.rows.filter(r => r[1]).map(r => Object.fromEntries(keys.map((k, i) => [k, r[i] || ''])));
}
function visionContext(doc) {
  return {
    personas: sectionRows(doc, '8.1', ['id', 'name', 'who', 'goals', 'pain_points', 'comfort', 'frequency', 'devices']),
    features: sectionRows(doc, '9', ['id', 'name', 'description', 'personas', 'objectives', 'priority', 'phase']),
    volumes: sectionRows(doc, '10.1', ['id', 'type', 'who', 'normal', 'peak', 'period', 'source']),
    tech_givens: sectionRows(doc, '12.2', ['id', 'statement', 'area', 'hld_ref'])
  };
}
/* Volume tables for §10.1 and §10.2, computed here and copied unchanged into the draft. Empty cells stay empty. */
function volumeTables(rows, growthPct, years) {
  const n = years || 5, num = v => (v === '' || v === null || v === undefined || isNaN(Number(v)) ? null : Number(v));
  const t1 = ['| Id | Volume type | Persona / product (if applicable) | Year 1 – normal | Year 1 – peak | Peak period / reason | Source (user / assumed) |', '| --- | --- | --- | --- | --- | --- | --- |'];
  const t2 = ['| Id | Volume type | ' + Array.from({ length: n }, (_, i) => 'Year ' + (i + 1)).join(' | ') + ' | Year ' + n + ' peak |', '| --- | --- | ' + Array.from({ length: n + 1 }, () => '---').join(' | ') + ' |'];
  for (const r of rows) {
    t1.push(`| ${r.id} | ${r.type || ''} | ${r.who || ''} | ${r.normal ?? ''} | ${r.peak ?? ''} | ${r.period || ''} | ${r.source || 'user'} |`);
    const a = num(r.normal), p = num(r.peak);
    const y = a === null ? Array(n).fill('') : projection(a, growthPct, n);
    const yp = p === null ? '' : projection(p, growthPct, n)[n - 1];
    t2.push(`| ${r.id} | ${r.type || ''} | ${y.join(' | ')} | ${yp} |`);
  }
  return `### 10.1 Baseline volumes (Year 1)\n\n${t1.join('\n')}\n\n### 10.2 Five-year projection\n\nGrowth rate used: ${growthPct}% per year.\n\n${t2.join('\n')}`;
}
/* Every number the user gave must appear in the draft's §10.1 row for that volume. Returns the ids that do not. */
function checkVolumes(doc, rows) {
  const sec = mdSections(doc)['10.1']; if (!sec) return rows.map(r => r.id);
  const t = mdTables(sec.text)[0]; const bad = [];
  for (const r of rows) {
    const want = [r.normal, r.peak].filter(v => v !== '' && v !== null && v !== undefined).map(String);
    if (!want.length) continue;
    const row = t && t.rows.find(x => x[0] === r.id);
    if (!row || !want.every((v, i) => row.slice(3, 5).map(String).includes(v))) bad.push(r.id);
  }
  return bad;
}

/* ---------- screen 2: expectations, translator answer, requirement packs ---------- */
const idList = v => Array.isArray(v) ? v.map(String) : (v == null || v === '' ? [] : String(v).split(/[,;]\s*/));
function contextSummary(c) {
  c = c || {};
  const per = (c.personas || []).map(p => `${p.id}: ${p.name}${p.goals ? ' – ' + p.goals : ''}`).join('\n') || '(no Vision context yet)';
  const fe = (c.features || []).map(f => `${f.id}: ${f.name} – ${f.personas || '?'} – ${f.priority || '?'}`).join('\n') || '(none)';
  const vo = (c.volumes || []).filter(v => v.normal !== '' && v.normal != null || v.peak !== '' && v.peak != null).map(v => `${v.type}: normal ${v.normal || '?'}, busiest ${v.peak || '?'}${v.period ? ' (' + v.period + ')' : ''}`).join('; ') || '(none given)';
  const tg = (c.tech_givens || []).map(t => `${t.id}: ${t.statement}`).join('\n') || '(none)';
  return { PERSONAS: per, FEATURES: fe, VOLUMES_SUMMARY: vo, TECH_GIVENS: tg };
}
function packIndex(packs) {
  const out = [];
  for (const k of ['NT', 'T']) for (const it of ((packs && packs[k] && packs[k].items) || [])) if (it.status !== 'Rejected') out.push(`${it.id} [${it.status}] ${it.statement}`);
  return out.length ? out.join('\n') : '(none yet)';
}
function expectationsText(list) {
  return list.map(e => `${e.exp} | raised by ${e.by || 'unknown'} | "${String(e.text).replace(/\s+/g, ' ').trim()}"` +
    ((e.clarifications || []).length ? '\n  Clarifications: ' + e.clarifications.map(c => String(c).replace(/\s+/g, ' ').trim()).join(' | ') : '')).join('\n') || '(none)';
}
/* Validate and clean a parsed sia-translation block. Expectations not in `asked` are ignored. */
function readTranslation(data, asked) {
  if (!data || !Array.isArray(data.expectations) || !data.expectations.length) return { ok: false, error: 'The answer has no expectations list. Ask the assistant to follow the output contract.' };
  const skipped = [], out = [], qs = (Array.isArray(data.questions) ? data.questions : []).slice(0, 4).map((q, i) => ({ id: q.id || 'Q' + (i + 1), about: q.about || '', question: String(q.question || ''), recommended: q.recommended == null ? '' : String(q.recommended) })).filter(q => q.question);
  for (const e of data.expectations) {
    if (!e || !asked.includes(e.exp)) { skipped.push(e && e.exp || '?'); continue; }
    const items = (Array.isArray(e.items) ? e.items : []).filter(i => i && i.statement && /^(NT|T)$/i.test(String(i.pack))).map((i, k) => ({
      temp_id: i.temp_id || 'X' + (k + 1), pack: String(i.pack).toUpperCase(), statement: String(i.statement).trim(), persona: idList(i.persona), feature: i.feature == null || i.feature === '' ? 'new' : String(i.feature),
      module: i.module == null ? '' : String(i.module), targets: idList(i.targets), assumed: i.assumed === true || i.assumed === 'true', note: i.note == null ? '' : String(i.note) }));
    const changes = (Array.isArray(e.changes) ? e.changes : []).filter(c => c && c.existing && c.proposal).map(c => ({ existing: String(c.existing), relation: ['same', 'refines', 'contradicts'].includes(c.relation) ? c.relation : 'refines', proposal: String(c.proposal).trim() }));
    out.push({ exp: e.exp, playback: String(e.playback || '').trim(), items, changes, questions: qs.filter(q => q.about === e.exp) });
  }
  const loose = qs.filter(q => !out.some(o => o.exp === q.about));
  const missing = asked.filter(x => !out.some(o => o.exp === x));
  return { ok: true, expectations: out, skipped, missing, loose };
}
function packFile(kind, packs, rev, app, date) { return toYaml({ pack: kind === 'NT' ? 'nontech' : 'tech', app, revision: rev, saved: date, items: packs[kind].items }); }
function readPack(text, kind) {
  const y = (text && parseYaml(text)) || {};
  return { items: Array.isArray(y.items) ? y.items.map(i => ({ ...i, persona: idList(i.persona), targets: idList(i.targets) })) : [], rev: y.revision == null ? null : String(y.revision), kind };
}
/* Confirm the items of one expectation: final ids, Confirmed, who and for which role. Returns changed pack kinds. */
function confirmItems(packs, entry, who, role, date, prefixes, width) {
  const touched = new Set(), ids = [];
  for (const it of entry.items) {
    const pk = packs[it.pack]; const id = nextId(prefixes[it.pack], pk.items.map(x => x.id), width);
    pk.items.push({ id, status: 'Confirmed', statement: it.statement, exp: entry.exp, persona: it.persona, feature: it.feature, module: it.module, targets: it.targets, assumed: it.assumed, note: it.note, confirmed_by: `${who} (for ${role})`, confirmed: date });
    touched.add(it.pack); ids.push(id);
  }
  return { touched: [...touched], ids };
}
/* Accept a change proposal: the old item becomes Changed, the new one supersedes it. */
function acceptChange(packs, change, entry, who, role, date, prefixes, width) {
  const kind = /^T-/.test(change.existing) ? 'T' : 'NT', pk = packs[kind], old = pk.items.find(x => x.id === change.existing);
  if (!old) return { ok: false, error: `${change.existing} is not in the current pack.` };
  if (old.status === 'Changed') return { ok: false, error: `${change.existing} has already been changed.` };
  const id = nextId(prefixes[kind], pk.items.map(x => x.id), width);
  old.status = 'Changed'; old.superseded_by = id;
  pk.items.push({ id, status: 'Confirmed', statement: change.proposal, exp: entry.exp, persona: old.persona, feature: old.feature, module: old.module, targets: old.targets, assumed: false, note: '', confirmed_by: `${who} (for ${role})`, confirmed: date, supersedes: old.id });
  return { ok: true, kind, id, old: old.id };
}
/* Mark every review chunk that used a changed item as needing regeneration (run.yaml chunk.uses lists item ids). */
function markStale(run, changedIds, reason) {
  let n = 0;
  const documents = (run.documents || []).map(d => ({ ...d, chunks: (d.chunks || []).map(c => {
    if (!(Array.isArray(c.uses) && c.uses.some(u => changedIds.includes(u)))) return c;
    n++; return { ...c, status: 'Needs-regeneration', stale_reason: reason };
  }) }));
  return { run: { ...run, documents }, count: n };
}
function packCounts(p) { const c = { confirmed: 0, proposed: 0, changed: 0 }; for (const i of (p && p.items) || []) { const k = String(i.status).toLowerCase(); if (k in c) c[k]++; } return c; }

/* ---------- screen 3: journeys and screens ---------- */
const cell = v => String(v == null ? '' : v).replace(/\r?\n/g, ' ').replace(/\|/g, '/').trim();
function nonTechForModule(pack, mod) { return ((pack && pack.items) || []).filter(i => i.status === 'Confirmed' && (!i.module || i.module === mod || i.module === 'ALL')); }
function nonTechText(items, clar) {
  const t = items.map(i => `${i.id} | ${i.statement} | ${(i.persona || []).join(', ') || 'unknown'} | ${i.feature || 'new'}`).join('\n') || '(none)';
  return clar && clar.length ? t + '\n\nCLARIFICATIONS from the product owner (these answer earlier questions):\n' + clar.map(c => '- ' + String(c).replace(/\s+/g, ' ').trim()).join('\n') : t;
}
function existingIndexText(md) {
  const out = [];
  for (const l of String(md || '').replace(/\r/g, '').split('\n')) {
    const m = /^\|\s*((?:UJ|SCR)-[A-Z0-9]+-\d+)\s*\|\s*([^|]+?)\s*\|/.exec(l);
    if (m) out.push(`${m[1]} ${m[2]}`);
  }
  return out.length ? out.join('\n') : '(none)';
}
const ID_UJ = /^UJ-[A-Z0-9]+-\d+$/, ID_SCR = /^SCR-[A-Z0-9]+-\d+$/;
/* Validate a parsed sia-journeys block against the confirmed items offered to the assistant. */
function readJourneys(data, items) {
  if (!data || !Array.isArray(data.journeys) || !data.journeys.length) return { ok: false, error: 'The answer has no journeys list. Ask the assistant to follow the output contract.' };
  const known = new Set(items.map(i => i.id)), ids = v => idList(v).filter(Boolean);
  const journeys = data.journeys.filter(j => j && j.id && j.name).map(j => ({ id: String(j.id), name: String(j.name), module: String(j.module || ''), actor: String(j.actor || ''), trigger: String(j.trigger || ''), screens: ids(j.screens), outcome: String(j.outcome || ''), covers: ids(j.covers) }));
  const screens = (Array.isArray(data.screens) ? data.screens : []).filter(x => x && x.id && x.name).map(x => ({ id: String(x.id), name: String(x.name), roles: ids(x.roles), purpose: String(x.purpose || ''),
    fields: (Array.isArray(x.fields) ? x.fields : []).filter(Boolean).map(f => ({ f: String(f.f || ''), ctl: String(f.ctl || ''), req: f.req === true || f.req === 'true' || f.req === 'Y', src: String(f.src || '') })),
    actions: (Array.isArray(x.actions) ? x.actions : []).filter(Boolean).map(a => ({ a: String(a.a || ''), who: String(a.who || ''), res: String(a.res || ''), st: String(a.st || ''), msg: String(a.msg || '') })),
    rules: (Array.isArray(x.rules) ? x.rules : []).map(String), covers: ids(x.covers) }));
  const questions = (Array.isArray(data.questions) ? data.questions : []).slice(0, 4).map((q, i) => ({ id: q.id || 'Q' + (i + 1), about: String(q.about || ''), question: String(q.question || ''), recommended: q.recommended == null ? '' : String(q.recommended) })).filter(q => q.question);
  const issues = { badIds: [], unknownCovers: [], noCovers: [], missingScreens: [], orphanScreens: [], duplicates: [] };
  const seen = new Set();
  for (const j of journeys) { if (!ID_UJ.test(j.id)) issues.badIds.push(j.id); if (seen.has(j.id)) issues.duplicates.push(j.id); seen.add(j.id); }
  for (const x of screens) { if (!ID_SCR.test(x.id)) issues.badIds.push(x.id); if (seen.has(x.id)) issues.duplicates.push(x.id); seen.add(x.id); }
  const scrIds = new Set(screens.map(x => x.id)), used = new Set();
  for (const e of [...journeys, ...screens]) {
    if (!e.covers.length) issues.noCovers.push(e.id);
    for (const c of e.covers) if (!known.has(c)) issues.unknownCovers.push(`${e.id}: ${c}`);
  }
  for (const j of journeys) for (const sc of j.screens) { used.add(sc); if (!scrIds.has(sc)) issues.missingScreens.push(`${j.id}: ${sc}`); }
  for (const x of screens) if (!used.has(x.id)) issues.orphanScreens.push(x.id);
  const covered = new Set([...journeys, ...screens].flatMap(e => e.covers));
  const uncovered = items.filter(i => !covered.has(i.id)).map(i => i.id);
  const blocking = issues.badIds.length + issues.unknownCovers.length + issues.noCovers.length + issues.duplicates.length + issues.missingScreens.length;
  return { ok: true, journeys, screens, questions, issues, uncovered, blocking };
}
function journeyIndexMd(o) {
  const J = o.journeys, X = o.screens, sc = j => j.screens.length ? j.screens.join(' → ') : 'n/a (backend)';
  return `# ${o.prj} – UX Journey Index (${o.module})

| Field | Value |
| --- | --- |
| Version | ${o.rev} |
| Status | Draft |
| Owner | ${cell(o.author)} |
| Last updated | ${o.date} |

Every user journey for ${o.module}, including journeys run by backend scheduled jobs, with the screens that make up each.

## Journeys

| Journey Id | Journey name | Module | Actor (role or system job) | Trigger | Screens (in order) | Outcome |
| --- | --- | --- | --- | --- | --- | --- |
${J.map(j => `| ${j.id} | ${cell(j.name)} | ${cell(j.module || o.module)} | ${cell(j.actor)} | ${cell(j.trigger)} | ${sc(j)} | ${cell(j.outcome)} |`).join('\n')}

## Screen catalogue

| Screen Id | Screen name | Module | Roles | Mockup file | UX summary file |
| --- | --- | --- | --- | --- | --- |
${X.map(x => `| ${x.id} | ${cell(x.name)} | ${o.module} | ${cell(x.roles.join(', '))} | (not yet produced) | ${o.summaryFile} |`).join('\n') || '| | | | | | |'}

## Navigation map

${J.filter(j => j.screens.length).map(j => `- ${j.id} ${cell(j.name)}: ${j.screens.join(' → ')}`).join('\n') || '(no screens)'}

## Traceability to confirmed requirements

| Id | Covers |
| --- | --- |
${[...J, ...X].map(e => `| ${e.id} | ${e.covers.join(', ')} |`).join('\n')}

## Sign-off

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Product owner | | | |
| Business stakeholder | | | |
`;
}
function uxSummariesMd(o) {
  const per = x => {
    const js = o.journeys.filter(j => j.screens.includes(x.id)), nav = [];
    for (const j of js) { const k = j.screens.indexOf(x.id); nav.push(`| ${k > 0 ? j.screens[k - 1] : 'Menu or link'} | ${k < j.screens.length - 1 ? j.screens[k + 1] : '(end of journey)'} | Step in ${j.id} |`); }
    const qs = o.questions.filter(q => q.about === x.id);
    return `# UX Summary – ${x.id} ${cell(x.name)}

| Field | Value |
| --- | --- |
| Screen Id | ${x.id} |
| Module | ${o.module} |
| Roles | ${cell(x.roles.join(', '))} |
| User journeys | ${js.map(j => j.id).join(', ') || '—'} |
| Mockup | (not yet produced) |
| Version / status | ${o.rev} / Draft |
| Last updated | ${o.date} |

## 1. Purpose

${cell(x.purpose) || 'To be completed in review.'}

## 2. Description

To be completed in review.

## 3. Navigation

| From (entry point) | To (exit point) | Condition |
| --- | --- | --- |
${nav.join('\n') || '| | | |'}

## 4. Fields

| Field | Type / control | Required | Validation | Data source (entity.attribute) | Editable by |
| --- | --- | --- | --- | --- | --- |
${x.fields.map(f => `| ${cell(f.f)} | ${cell(f.ctl)} | ${f.req ? 'Y' : 'N'} | — | ${cell(f.src)} | — |`).join('\n') || '| | | | | | |'}

## 5. Actions

| Action | Who | Result | Status change | Message shown |
| --- | --- | --- | --- | --- |
${x.actions.map(a => `| ${cell(a.a)} | ${cell(a.who)} | ${cell(a.res)} | ${cell(a.st)} | ${cell(a.msg)} |`).join('\n') || '| | | | | |'}

## 6. Business rules applied

| Rule Id | Summary |
| --- | --- |
${x.rules.map((r, k) => `| R${k + 1} | ${cell(r)} |`).join('\n') || '| | |'}

## 7. Screen states

| State | Behaviour |
| --- | --- |
| Empty | To be completed in review |
| Loading | To be completed in review |
| Validation error | To be completed in review |
| System error | To be completed in review |
| Read-only (e.g. approved) | To be completed in review |

## 8. Accessibility

To be completed in review.

## 9. Open questions

| Id | Question | Owner | Status |
| --- | --- | --- | --- |
${qs.map(q => `| ${cell(q.id)} | ${cell(q.question)} (suggested: ${cell(q.recommended)}) | Product owner | Open |`).join('\n') || '| | | | |'}

Requirements covered: ${x.covers.join(', ')}
`;
  };
  return `# ${o.prj} – UX summaries (${o.module})\n\nOne summary per screen. Version ${o.rev}, draft, ${o.date}.\n\n` + o.screens.map(per).join('\n---\n\n');
}
function journeyLinks(journeys, screens) { const m = {}; for (const e of [...journeys, ...screens]) m[e.id] = e.covers.slice(); return m; }

/* ---------- screen 4: module BRD, one review chunk at a time ---------- */
const BRD_CHUNKS = [
  { id: 'A', sections: '§1–§6', nums: ['1', '2', '3', '4', '5', '6'], reviewers: ['Product owner', 'Business analyst'] },
  { id: 'B', sections: '§7', nums: ['7'], reviewers: ['Business analyst', 'Module SME'] },
  { id: 'C', sections: '§8–§9', nums: ['8', '9'], reviewers: ['Business analyst', 'Module SME'] },
  { id: 'D', sections: '§10–§17', nums: ['10', '11', '12', '13', '14', '15', '16', '17'], reviewers: ['Business analyst', 'Product owner'] }
];
const sectionNums = doc => Object.keys(mdSections(doc)).filter(k => !k.includes('.'));
/* Which sections of the chunk are missing, and which sections of other chunks crept in. */
function checkChunk(def, text) {
  const have = sectionNums(text);
  return { missing: def.nums.filter(n => !have.includes(n)), extra: have.filter(n => !def.nums.includes(n)) };
}
const chunkOpen = (id, rev) => `<!-- sia-chunk ${id} rev ${rev} -->`, chunkClose = id => `<!-- /sia-chunk ${id} -->`;
function splitChunks(text) {
  const out = {}, re = /<!-- sia-chunk ([A-Z](?:-[A-Z])?) rev ([\d.]+) -->\n([\s\S]*?)\n<!-- \/sia-chunk \1 -->/g; let m;
  while ((m = re.exec(String(text).replace(/\r/g, '')))) out[m[1]] = { rev: m[2], text: m[3] };
  return out;
}
function mergeChunks(chunks, defs) {
  return (defs || BRD_CHUNKS).filter(d => chunks[d.id]).map(d => `${chunkOpen(d.id, chunks[d.id].rev)}\n${String(chunks[d.id].text).replace(/\s+$/, '')}\n${chunkClose(d.id)}`).join('\n\n') + '\n';
}
/* PR-03: customer-facing text must not name an AI tool or a prompt. Returns up to 5 short snippets around each hit (empty when clean). */
const TOOL_RE = /\b(?:AI|A\.I\.|LLM|ChatGPT|Claude|GPT-?\d?|Copilot|Gemini|language model)\b|\b(?:the|this|your)\s+(?:prompt|assistant)\b/gi;
function toolHits(text) {
  const s = String(text), out = []; let m; TOOL_RE.lastIndex = 0;
  while ((m = TOOL_RE.exec(s)) && out.length < 5) out.push(s.slice(Math.max(0, m.index - 25), m.index + m[0].length + 25).replace(/\s+/g, ' ').trim());
  return out.length ? out : false;
}
const SRC_ID = mod => new RegExp('^[A-Z]{2,5}-' + esc(mod) + '-\\d+$');
/* Validate a parsed sia-chunk block. ctx: { def, mod, items (confirmed), others (source ids already used in other chunks) } */
function readChunk(data, c) {
  if (!data || typeof data.document !== 'string' || !data.document.trim()) return { ok: false, error: 'The answer has no document text. Ask the assistant to follow the output contract.' };
  if (data.chunk && String(data.chunk) !== c.def.id) return { ok: false, error: `The answer is for chunk ${data.chunk}, but you asked for chunk ${c.def.id}.` };
  const known = new Set(c.items.map(i => i.id)), others = new Set(c.others || []);
  const sources = (Array.isArray(data.sources) ? data.sources : []).filter(x => x && x.id).map(x => ({ id: String(x.id), section: x.section == null ? '' : String(x.section), pack: idList(x.pack), journey: idList(x.journey), screen: idList(x.screen) }));
  const mine = new Set(), issues = { badIds: [], duplicates: [], unknownPack: [], noPack: [], notInText: [], crossDup: [], crossRef: [] };
  for (const x of sources) {
    if (!SRC_ID(c.mod).test(x.id)) issues.badIds.push(x.id);
    if (mine.has(x.id)) issues.duplicates.push(x.id); mine.add(x.id);
    /* Chunk D holds the traceability matrix, which cites ids defined in earlier chunks; there it is a reference, not a second definition. */
    if (others.has(x.id)) (c.def.id === 'D' ? issues.crossRef : issues.crossDup).push(x.id);
    if (!x.pack.length) issues.noPack.push(x.id);
    for (const p of x.pack) if (!known.has(p)) issues.unknownPack.push(`${x.id}: ${p}`);
    if (!data.document.includes(x.id)) issues.notInText.push(x.id);
  }
  const sec = checkChunk(c.def, data.document);
  const open_items = (Array.isArray(data.open_items) ? data.open_items : []).filter(o => o && (o.id || o.question)).map(o => ({ id: String(o.id || ''), question: String(o.question || ''), owner: String(o.owner || '') }));
  const questions = (Array.isArray(data.questions) ? data.questions : []).slice(0, 4).map((q, i) => ({ id: q.id || 'Q' + (i + 1), section: String(q.section || ''), question: String(q.question || ''), recommended: q.recommended == null ? '' : String(q.recommended) })).filter(q => q.question);
  const blocking = sec.missing.length + sec.extra.length + issues.duplicates.length + issues.crossDup.length + issues.unknownPack.length + issues.noPack.length;
  return { ok: true, text: data.document.replace(/\s+$/, ''), sources, open_items, questions, sec, issues, blocking, tool: toolHits(data.document) };
}
/* Every confirmed item must be named by at least one source entry; every entry must name a confirmed item. */
function coverageReport(items, chunks) {
  const all = Object.values(chunks).flatMap(c => c.sources || []), by = {};
  for (const x of all) for (const p of x.pack) (by[p] = by[p] || []).push(x.id);
  const known = new Set(items.map(i => i.id));
  const unlinked = all.filter(x => !x.pack.some(p => known.has(p))).map(x => x.id);
  const uncovered = items.filter(i => !by[i.id]).map(i => i.id);
  return { by, uncovered, unlinked, entries: all.length, pass: !uncovered.length && !unlinked.length && all.length > 0 };
}
function extractTopSections(md, nums, titleRe) {
  const parts = String(md || '').replace(/\r/g, '').split(/^(?=## )/m).filter(p => /^## /.test(p));
  return parts.filter(p => { const m = /^## (\d+)\.?\s+(.*)/.exec(p); return m && (nums.includes(m[1]) || (titleRe && titleRe.test(m[2]))); }).map(p => p.trim()).join('\n\n');
}
/* Counts used by the shadow run: sections and ids by prefix. Never returns text. */
function docCounts(md, mod) {
  const t = String(md || ''), ids = {};
  const re = new RegExp('\\b([A-Z]{2,5})-' + esc(mod) + '-\\d+\\b', 'g'); const seen = new Set(); let m;
  while ((m = re.exec(t))) { if (!seen.has(m[0])) { seen.add(m[0]); ids[m[1]] = (ids[m[1]] || 0) + 1; } }
  const scr = [...new Set(t.match(/\bSCR-[A-Z0-9]+-\d+\b/g) || [])].sort();
  return { sections: Object.keys(mdSections(t)).filter(k => !k.includes('.')).length, subsections: Object.keys(mdSections(t)).filter(k => k.includes('.')).length, ids, screens: scr };
}


/* ---------- screen 4 (HLD): module HLD Part02 Functional, one review chunk at a time; chunk F-B grows one function per run ---------- */
const HLD2_CHUNKS = [
  { id: 'F-A', sections: '§1–§2 and §3.1', nums: ['1', '2', '3.1'], reviewers: ['Enterprise architect', 'Architect'] },
  { id: 'F-B', sections: '§3.2 (one function per run)', nums: ['3.2'], reviewers: ['Architect', 'Dev lead'] },
  { id: 'F-C', sections: '§4–§5', nums: ['4', '5'], reviewers: ['Architect', 'Dev lead'] }
];
const HLD_KINDS = ['function', 'api', 'job', 'event', 'entity'];
const hldIdRe = (kind, mod) => ({
  function: new RegExp('^' + esc(mod) + '\\d{4}$'), api: new RegExp('^API-' + esc(mod) + '-\\d{2,}$'), job: new RegExp('^JOB-' + esc(mod) + '-\\d{2,}$'),
  event: /^[a-z][a-z0-9]*\.[a-z0-9-]+\.[a-z0-9-]+$/, entity: /^[A-Z][A-Z0-9_]+$/ }[kind]);
/* Every id the BRD defines for the module (FR, BR, VR, NFR, NOT, JOB, DEP, WDG, RPT, CON …). */
function brdIdSet(md, mod) { return new Set(String(md || '').match(new RegExp('\\b[A-Z]{2,5}-' + esc(mod) + '-\\d+\\b', 'g')) || []); }
/* What the design must cover: functional requirements, rules and NFRs. */
const brdRequirementIds = (md, mod) => [...brdIdSet(md, mod)].filter(i => /^(FR|BR|VR|NFR)-/.test(i)).sort();
/* The volumes table of the BRD, copied as markdown (never recalculated). */
function volumeTableFromBrd(md) {
  const lines = String(md || '').replace(/\r/g, '').split('\n'), i = lines.findIndex(l => /^\|\s*Volume type\s*\|/i.test(l)); if (i < 0) return '';
  let j = i; while (j < lines.length && /^\s*\|/.test(lines[j])) j++; return lines.slice(i, j).join('\n');
}
/* Functions of the system function index (§3.1.5) in order: [{ id, name, n }] where n is the chapter number §3.2.n. */
function functionIndex(faText, mod) {
  const t = String(faText || '').replace(/\r/g, ''), at = t.search(/^#{3,4}\s+3\.1\.5\b/m); if (at < 0) return [];
  const out = [], seen = new Set(), re = new RegExp('^\\|\\s*(' + esc(mod) + '\\d{4})\\s*\\|\\s*([^|]+?)\\s*\\|', 'gm'); let m; const body = t.slice(at);
  while ((m = re.exec(body))) if (!seen.has(m[1])) { seen.add(m[1]); out.push({ id: m[1], name: m[2], n: out.length + 1 }); }
  return out;
}
/* Function chapters inside chunk F-B: "#### 3.2.n LMS00n0 – name". */
function splitFunctions(text) {
  const lines = String(text || '').replace(/\r/g, '').split('\n'), heads = [];
  lines.forEach((l, i) => { const m = /^#### 3\.2\.(\d+)\s+([A-Z]{2,5}\d{4})\s+–/.exec(l); if (m) heads.push({ i, n: +m[1], id: m[2] }); });
  return { intro: lines.slice(0, heads.length ? heads[0].i : lines.length).join('\n').trim(),
    funcs: heads.map((h, k) => ({ n: h.n, id: h.id, text: lines.slice(h.i, k + 1 < heads.length ? heads[k + 1].i : lines.length).join('\n').trim() })) };
}
/* Add one function chapter to the F-B text of the earlier runs; a chapter with the same function id is replaced (rework). */
function addFunction(prevText, newText) {
  const p = splitFunctions(prevText), n = splitFunctions(newText), map = new Map(p.funcs.map(f => [f.id, f]));
  for (const f of n.funcs) map.set(f.id, f);
  return [p.intro || n.intro, ...[...map.values()].sort((a, b) => a.n - b.n).map(f => f.text)].filter(Boolean).join('\n\n');
}
/* Section check for an HLD chunk. F-B needs the §3.2 heading only on its first run, and at least one function chapter. */
function checkHldChunk(def, text, hasPrev) {
  const have = Object.keys(mdSections(text)), under = k => def.nums.some(n => k === n || k.startsWith(n + '.')) || (def.id !== 'F-C' && k === '3');
  const missing = def.id === 'F-B' ? [] : def.nums.filter(n => !have.includes(n)), extra = have.filter(k => !under(k));
  if (def.id === 'F-B') { if (!hasPrev && !have.includes('3.2')) missing.push('3.2'); if (!splitFunctions(text).funcs.length) missing.push('3.2.n (a function chapter "#### 3.2.n <id> – <name>")'); }
  return { missing, extra };
}
/* Validate a parsed sia-chunk block for the HLD. c: { def, mod, brd (Set of ids the BRD defines), others (ids defined in other chunks, as [{id, kind}]), prevText } */
function readHldChunk(data, c) {
  if (!data || typeof data.document !== 'string' || !data.document.trim()) return { ok: false, error: 'The answer has no document text. Ask the assistant to follow the output contract.' };
  if (data.chunk && String(data.chunk) !== c.def.id) return { ok: false, error: `The answer is for chunk ${data.chunk}, but you asked for chunk ${c.def.id}.` };
  if (data.part && String(data.part) !== 'Part02') return { ok: false, error: `The answer is for ${data.part}, but this is Part02.` };
  const others = new Map((c.others || []).map(o => [o.id, o.kind])), fromIndex = new Set((c.others || []).filter(o => o.chunk === 'F-A').map(o => o.id));
  /* Chunk F-C holds sections (the NFR approach, the inventories), not ids: a source named by its section number ("§4.1", "4.1") is read as kind "section". */
  const secNo = x => /^§?\s*\d+(\.\d+)*$/.test(String(x.id).trim()), isSec = x => c.def.id === 'F-C' && (!x.kind || x.kind === 'section' || x.kind === 'nfr') && secNo(x);
  const norm = x => isSec(x) ? { ...x, id: '§' + String(x.id).replace(/[§\s]/g, ''), kind: 'section' } : x;
  const sources = (Array.isArray(data.sources) ? data.sources : []).filter(x => x && x.id).map(norm).map(x => ({ id: String(x.id), kind: String(x.kind || ''), section: x.section == null ? '' : String(x.section), brd: idList(x.brd), ux: idList(x.ux), pack: idList(x.pack), ...(x.cross_cutting ? { cross_cutting: true } : {}) }));
  const mine = new Set(), issues = { badKind: [], badIds: [], duplicates: [], crossDup: [], crossRef: [], unknownBrd: [], noTrace: [], notInText: [] };
  for (const x of sources) {
    if (x.kind === 'section') { /* checked against the headings below */ } else if (!HLD_KINDS.includes(x.kind)) issues.badKind.push(x.id); else if (!hldIdRe(x.kind, c.mod).test(x.id)) issues.badIds.push(x.id);
    if (mine.has(x.id)) issues.duplicates.push(x.id); mine.add(x.id);
    /* A function is defined in the index (F-A) and again by its chapter (F-B); an entity is drawn in F-A; an event is listed in the F-A event catalogue (§3.1.4) and emitted by a function chapter. Those are references, not second definitions. */
    if (others.has(x.id)) ((x.kind === 'function' || x.kind === 'entity' || (x.kind === 'event' && fromIndex.has(x.id))) ? issues.crossRef : issues.crossDup).push(x.id);
    for (const b of x.brd) if (!c.brd.has(b)) issues.unknownBrd.push(`${x.id}: ${b}`);
    if (!x.brd.length && !x.cross_cutting && x.kind !== 'section') issues.noTrace.push(x.id);
    if (x.kind === 'section') { if (!new RegExp('^#{2,6}\\s*' + x.id.slice(1).replace(/\./g, '\\.') + '(\\s|$)', 'm').test(String(data.document))) issues.notInText.push(x.id); }
    else if (!c.data_ok && !String(data.document).includes(x.id)) issues.notInText.push(x.id);
  }
  const sec = checkHldChunk(c.def, data.document, !!c.prevText);
  const open_items = (Array.isArray(data.open_items) ? data.open_items : []).filter(o => o && (o.id || o.question)).map(o => ({ id: String(o.id || ''), question: String(o.question || ''), owner: String(o.owner || '') }));
  const questions = (Array.isArray(data.questions) ? data.questions : []).slice(0, 4).map((q, i) => ({ id: q.id || 'Q' + (i + 1), section: String(q.section || ''), question: String(q.question || ''), recommended: q.recommended == null ? '' : String(q.recommended) })).filter(q => q.question);
  const anchor_changes = (Array.isArray(data.anchor_changes) ? data.anchor_changes : []).filter(a => a && a.change).map(a => ({ document: String(a.document || ''), change: String(a.change), reason: String(a.reason || '') }));
  const blocking = sec.missing.length + sec.extra.length + issues.badKind.length + issues.duplicates.length + issues.crossDup.length + issues.unknownBrd.length + issues.noTrace.length;
  return { ok: true, text: data.document.replace(/\s+$/, ''), sources, open_items, questions, anchor_changes, sec, issues, blocking, tool: toolHits(data.document) };
}
/* Coverage of the BRD requirements by the HLD: every FR, BR, VR and NFR must be named by at least one entry; a function, API or job that names no BRD id must be marked cross-cutting. */
function hldCoverage(required, chunks) {
  const all = Object.values(chunks).flatMap(c => c.sources || []), by = {};
  for (const x of all) for (const b of (x.brd || [])) (by[b] = by[b] || []).push(x.id);
  const uncovered = required.filter(r => !by[r]), orphans = all.filter(x => ['function', 'api', 'job'].includes(x.kind) && !(x.brd || []).length && !x.cross_cutting).map(x => x.id);
  return { by, uncovered, orphans, entries: all.length, total: required.length, covered: required.length - uncovered.length, pass: !uncovered.length && !orphans.length && all.length > 0 };
}
/* Merge the F-B sidecar entry of this run into the earlier ones (earlier functions stay; a re-run of a function replaces its own entries). */
function mergeHldSide(prev, R, rev) {
  prev = prev || {}; const ids = new Set(R.sources.map(x => x.id)), keep = (prev.sources || []).filter(x => !ids.has(x.id));
  const oi = new Set((R.open_items || []).map(o => o.id)), ch = new Set((R.anchor_changes || []).map(a => a.change));
  return { rev, sources: [...keep, ...R.sources], open_items: [...(prev.open_items || []).filter(o => !oi.has(o.id)), ...R.open_items],
    ...((prev.closed_items || []).length ? { closed_items: prev.closed_items } : {}), questions: R.questions, anchor_changes: [...(prev.anchor_changes || []).filter(a => !ch.has(a.change)), ...R.anchor_changes] };
}
/* One more row in the revision table of §1.1, written after the last row of that table. */
function addRevisionRow(text, o) {
  const lines = String(text).split('\n'), h = lines.findIndex(l => /^###\s+1\.1\b/.test(l)); if (h < 0) return text;
  let i = h + 1; while (i < lines.length && !/^\s*\|/.test(lines[i])) i++; while (i < lines.length && /^\s*\|/.test(lines[i])) i++;
  lines.splice(i, 0, `| ${o.version} | ${o.rev} | ${o.date} | ${o.author} | ${o.remark} |`); return lines.join('\n');
}
const LONG_MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const docDate = iso => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso); return m ? `${m[3]}-${LONG_MONTH[+m[2] - 1]}-${m[1]}` : iso; };
/* The open items still open and the ones closed so far, from the sidecar chunks, for the next prompt. */
function carryText(side) {
  const open = [], closed = [], seenC = new Set();
  for (const c of Object.values(side || {})) { for (const o of c.closed_items || []) { closed.push(o); seenC.add(o.id); } }
  for (const c of Object.values(side || {})) for (const o of c.open_items || []) if (!seenC.has(o.id)) open.push(o);
  return (open.length ? 'OPEN ITEMS (still open; carry forward, do not decide):\n' + open.map(o => `- ${o.id}: ${o.question} (${o.owner})`).join('\n') : 'OPEN ITEMS: none') +
    (closed.length ? '\n\nCLOSED ITEMS (decided by the owner; the design follows these):\n' + closed.map(o => `- ${o.id}: ${o.decision}`).join('\n') : '');
}


/* ---------- Screen 5: section review (validate or send back, on behalf of a role) ---------- */
function reviewStage(path) { const m = /\/docs\/(\d\d)-/.exec(String(path)); return m ? Number(m[1]) : 'X'; }
function pendingRoles(chunk) {
  const done = new Set((chunk.reviews || []).filter(r => r.decision === 'Validated').map(r => r.role));
  return (chunk.reviewers || []).filter(r => !done.has(r));
}
function applyReview(run, a) {
  const doc = (run.documents || []).find(d => d.code === a.doc); if (!doc) return { error: 'Document not found: ' + a.doc };
  const c = (doc.chunks || []).find(x => x.id === a.chunk); if (!c) return { error: 'Chunk not found: ' + a.chunk };
  const by = String(a.by || '').trim(), role = a.role, date = a.date || today();
  if (!by) return { error: 'Enter your name; every review is recorded as person and role.' };
  if (!(c.reviewers || []).includes(role)) return { error: 'Role ' + role + ' is not a reviewer of this chunk.' };
  if (c.status === 'Not started') return { error: 'This chunk has not been drafted yet.' };
  if (c.status === 'Needs-regeneration') return { error: 'This chunk needs regeneration (' + (c.stale_reason || 'a requirement it used has changed') + '). Draft it again in the factory first.' };
  if (c.status === 'Rework') return { error: 'This chunk was sent back. Draft a new revision first.' };
  if (c.status === 'Validated') return { error: 'This chunk is already validated.' };
  const entry = { role, decision: '', by, date, rev: c.rev, ...(a.comment && String(a.comment).trim() ? { comment: String(a.comment).trim() } : {}) };
  let nc;
  if (a.decision === 'send-back') {
    if (!entry.comment) return { error: 'Say what must change before sending a chunk back.' };
    entry.decision = 'Sent back';
    nc = { ...c, status: 'Rework', reviews: [entry] };
  } else if (a.decision === 'validate') {
    if (c.coverage === 'Fail') return { error: 'Coverage does not pass for this chunk, so it cannot be validated. Name the missing requirements in a new revision.' };
    if ((c.reviews || []).some(r => r.role === role && r.decision === 'Validated')) return { error: 'This role has already validated the chunk.' };
    entry.decision = 'Validated';
    const reviews = [...(c.reviews || []).filter(r => r.decision === 'Validated'), entry];
    const left = (c.reviewers || []).filter(r => !reviews.some(x => x.role === r));
    nc = { ...c, reviews, status: left.length ? 'In-review' : 'Validated' };
    if (!left.length) { nc.reviewed_by = by; nc.on_behalf_of = (c.reviewers || []).join(', '); }
  } else return { error: 'Unknown decision.' };
  const documents = run.documents.map(d => d === doc ? { ...d, chunks: d.chunks.map(x => x === c ? nc : x) } : d);
  return { run: { ...run, documents }, status: nc.status, entry, stage: reviewStage(doc.path), left: pendingRoles(nc) };
}

/* ---------- Admin: compliance packs, templates and the project profile ---------- */
const COMPLIANCE_DOMAINS = ['industry', 'it'];
/* Read one compliance pack file (sia/admin/compliance/<ID>.yaml). */
function readCompliancePack(text) {
  const y = parseYaml(text), list = v => (Array.isArray(v) ? v : v == null || v === '' ? [] : [v]);
  if (!y || !y.id) throw new Error('The pack has no id.');
  if (!Array.isArray(y.rules) || !y.rules.length) throw new Error('The pack ' + y.id + ' has no rules.');
  const seen = new Set(), rules = y.rules.map(r => {
    if (!r || !r.id || !r.statement) throw new Error('A rule of ' + y.id + ' has no id or statement.');
    if (seen.has(String(r.id))) throw new Error('The rule id ' + r.id + ' is used twice in ' + y.id + '.');
    seen.add(String(r.id));
    return { id: String(r.id), title: String(r.title || ''), statement: String(r.statement), stages: list(r.stages).map(Number).filter(n => !isNaN(n)), artifacts: list(r.artifacts).map(String) };
  });
  return { id: String(y.id), name: String(y.name || y.id), domain: COMPLIANCE_DOMAINS.includes(y.domain) ? y.domain : 'industry', standard: String(y.standard || ''), status: String(y.status || ''), scope: String(y.scope || ''), owner: String(y.owner || ''), note: String(y.note || ''), rules };
}
/* The headings of a template, as an outline (level 2 to 4), with the front matter skipped. */
function templateOutline(md) {
  const lines = stripFrontMatter(md).replace(/\r/g, '').split('\n'); let fence = false; const out = [];
  for (const l of lines) { if (/^\s*```/.test(l)) { fence = !fence; continue; } const m = !fence && /^(#{2,4})\s+(.*\S)\s*$/.exec(l); if (m) out.push({ lvl: m[1].length, text: m[2] }); }
  return out;
}
/* The packs that apply to one stage and artifact type, each with only its matching rules. profile: { compliance: [pack ids] }. */
function activeCompliance(profile, packs, stage, artifact) {
  const on = new Set(((profile && profile.compliance) || []).map(String));
  return packs.filter(p => on.has(p.id)).map(p => ({ pack: p, rules: p.rules.filter(r => (!r.stages.length || r.stages.includes(Number(stage))) && (!r.artifacts.length || r.artifacts.includes(artifact))) })).filter(x => x.rules.length);
}
/* The text added at the end of a prompt. Empty when nothing applies. */
function complianceText(sel) {
  if (!sel.length) return '';
  return '\n\n## COMPLIANCE RULES TO APPLY\n\nThe project follows the compliance packs below. Design to these rules. Where the document meets a rule, say where (section or id); where it does not, or cannot, raise an open item with the rule id. Do not invent rule ids.\n\n'
    + sel.map(x => `### ${x.pack.name} (${x.pack.id})${x.pack.standard ? ' – ' + x.pack.standard : ''}\n` + x.rules.map(r => `- ${r.id}${r.title ? ' ' + r.title : ''}: ${r.statement}`).join('\n')).join('\n\n') + '\n';
}
/* The project profile as saved (sia/admin/project-profile-r0.N.yaml). */
const strList = v => (Array.isArray(v) ? v : v == null || v === '' ? [] : [v]).map(String).filter(Boolean);
function profileYaml(p) {
  const o = { project: p.project || '', saved_by: p.saved_by || '', date: p.date || '' };
  if (p.domain) o.domain = String(p.domain);
  if (p.domain_other) o.domain_other = String(p.domain_other);
  for (const k of ['subdomains', 'regions', 'data']) if (p[k] && p[k].length) o[k] = [...p[k]].map(String);
  o.compliance = [...(p.compliance || [])].map(String).sort();
  return toYaml({ profile: o });
}
function readProfile(text) {
  const y = ((text && parseYaml(text)) || {}).profile || {};
  return { project: String(y.project || ''), saved_by: String(y.saved_by || ''), date: String(y.date || ''), domain: String(y.domain || ''), domain_other: String(y.domain_other || ''),
    subdomains: strList(y.subdomains), regions: strList(y.regions), data: strList(y.data), compliance: strList(y.compliance) };
}
/* ---------- business domain: the list of domains, regions and data types, and the packs suggested for them (sia/admin/domains.yaml) ---------- */
function readDomainMap(text) {
  const y = parseYaml(text) || {}, named = v => (Array.isArray(v) ? v : []).filter(x => x && x.id).map(x => ({ id: String(x.id), name: String(x.name || x.id) }));
  return { regions: named(y.regions), data_types: named(y.data_types), note: String(y.note || ''),
    domains: (Array.isArray(y.domains) ? y.domains : []).filter(d => d && d.id).map(d => ({ id: String(d.id), name: String(d.name || d.id), subdomains: strList(d.subdomains) })),
    packs: (Array.isArray(y.packs) ? y.packs : []).filter(m => m && m.id).map(m => ({ id: String(m.id), reason: String(m.reason || ''), domains: strList(m.domains), regions: strList(m.regions), data: strList(m.data) })),
    general: strList(y.general), gaps: (Array.isArray(y.gaps) ? y.gaps : []).filter(g => g && g.text).map(g => ({ domain: String(g.domain || ''), text: String(g.text) })) };
}
/* Which packs fit the project. packs = the packs that exist in sia/admin/compliance (readCompliancePack results). Returns
   { suggested: [{ id, name, reasons, checkRegion }], general: [{ id, name }], gaps: [text], earlier: [{ id, name }] } (earlier = chosen before, no longer matching). */
function suggestPacks(profile, map, packs) {
  const have = new Map(packs.map(p => [p.id, p])), dn = id => (map.domains.find(d => d.id === id) || {}).name || id, rn = id => (map.regions.find(r => r.id === id) || {}).name || id, tn = id => (map.data_types.find(t => t.id === id) || {}).name || id;
  const dom = profile.domain || '', regs = profile.regions || [], data = profile.data || [], out = { suggested: [], general: [], gaps: [], earlier: [] }, seen = new Set();
  for (const m of map.packs) {
    const pk = have.get(m.id); if (!pk) continue;
    const byDom = !!dom && m.domains.includes(dom), byData = m.data.filter(x => data.includes(x));
    if (!byDom && !byData.length) continue;
    const regHit = m.regions.filter(r => regs.includes(r));
    if (m.regions.length && regs.length && !regHit.length) continue;
    const reasons = [m.reason]; if (byDom) reasons.push('domain: ' + dn(dom)); byData.forEach(x => reasons.push('data: ' + tn(x))); regHit.forEach(r => reasons.push('region: ' + rn(r)));
    out.suggested.push({ id: pk.id, name: pk.name, reasons, checkRegion: !!m.regions.length && !regs.length }); seen.add(pk.id);
  }
  for (const id of map.general) { const pk = have.get(id); if (pk && !seen.has(id)) { out.general.push({ id, name: pk.name }); seen.add(id); } }
  out.gaps = map.gaps.filter(g => g.domain === dom).map(g => g.text);
  if (dom && !out.suggested.length) out.gaps.push('No pack matches this domain, region and data yet.');
  for (const id of profile.compliance || []) if (!seen.has(id) && have.has(id)) out.earlier.push({ id, name: have.get(id).name });
  return out;
}
/* One line for the Vision and Expectations prompts. */
function domainContext(profile, map) {
  const names = (list, ids) => ids.map(id => (list.find(x => x.id === id) || {}).name || id);
  const d = profile.domain ? (map.domains.find(x => x.id === profile.domain) || {}).name || profile.domain : '', parts = [];
  if (!d && !profile.domain_other) return 'not stated';
  parts.push(d === 'Other' || !d ? profile.domain_other || d : d + (profile.domain_other ? ' (' + profile.domain_other + ')' : ''));
  if (profile.subdomains.length) parts.push('sub-domains: ' + profile.subdomains.join(', '));
  if (profile.regions.length) parts.push('regions: ' + names(map.regions, profile.regions).join(', '));
  if (profile.data.length) parts.push('sensitive data: ' + names(map.data_types, profile.data).join('; '));
  return parts.join('; ');
}

/* ---------- Admin: model profiles and routing (design only; manual mode stays the last fallback) ---------- */
const LLM_PROVIDERS = ['anthropic', 'openai', 'google', 'ollama'], LLM_PROMPT_TYPES = ['vision', 'translator', 'journeys', 'BRD', 'HLD'];
const emptyLlm = () => ({ profiles: [], rules: [] });
/* Read sia/admin/llm-routing-r0.N.yaml. Keys are never stored: a profile names the environment variable that will hold its key. */
function readLlmConfig(text) {
  const y = parseYaml(text), num = v => { const n = Number(v); return isNaN(n) || v === '' || v == null ? 0 : n; }, list = v => (Array.isArray(v) ? v : v == null || v === '' ? [] : [v]).map(String);
  const profiles = (Array.isArray(y.profiles) ? y.profiles : []).map(p => ({ id: String(p.id || ''), provider: String(p.provider || ''), model: String(p.model || ''), purpose: String(p.purpose || ''), max_prompt_chars: num(p.max_prompt_chars), key_env: String(p.key_env || '') }));
  const rules = (Array.isArray(y.rules) ? y.rules : []).map(r => { const w = r.when || {}; return { id: String(r.id || ''), when: { prompt_type: w.prompt_type == null ? '' : String(w.prompt_type), stage: w.stage == null || w.stage === '' ? '' : String(w.stage), chunk: w.chunk == null ? '' : String(w.chunk), min_chars: num(w.min_chars), max_chars: num(w.max_chars) }, use: list(r.use) }; });
  return { profiles, rules };
}
/* Problems that stop a configuration being saved. */
function checkLlmConfig(c) {
  const out = [], ids = new Set();
  for (const p of c.profiles) {
    if (!/^[a-z0-9][a-z0-9-]*$/.test(p.id)) out.push(`Profile id "${p.id}" must be lower case letters, digits and hyphens.`);
    else if (ids.has(p.id)) out.push(`Profile id ${p.id} is used twice.`); ids.add(p.id);
    if (p.id === 'manual') out.push('The id "manual" is reserved: manual mode is always the last fallback.');
    if (!LLM_PROVIDERS.includes(p.provider)) out.push(`Profile ${p.id}: choose a provider.`);
    if (!p.model) out.push(`Profile ${p.id}: name the model.`);
    if (p.key_env && !/^[A-Z][A-Z0-9_]*$/.test(p.key_env)) out.push(`Profile ${p.id}: the key variable must be an environment variable name such as ANTHROPIC_API_KEY, never the key itself.`);
    if (p.provider !== 'ollama' && !p.key_env) out.push(`Profile ${p.id}: name the environment variable that will hold its key.`);
  }
  const rid = new Set();
  for (const r of c.rules) {
    if (!r.id) out.push('A rule has no id.'); else if (rid.has(r.id)) out.push(`Rule id ${r.id} is used twice.`); rid.add(r.id);
    if (r.when.prompt_type && !LLM_PROMPT_TYPES.includes(r.when.prompt_type)) out.push(`Rule ${r.id}: unknown prompt type ${r.when.prompt_type}.`);
    if (r.when.max_chars && r.when.max_chars < r.when.min_chars) out.push(`Rule ${r.id}: the largest size is below the smallest.`);
    if (!r.use.length) out.push(`Rule ${r.id}: choose at least one profile.`);
    for (const u of r.use) if (!ids.has(u)) out.push(`Rule ${r.id}: ${u} is not a profile.`);
  }
  return out;
}
const llmYaml = c => toYaml({ profiles: c.profiles.map(p => ({ id: p.id, provider: p.provider, model: p.model, purpose: p.purpose, max_prompt_chars: p.max_prompt_chars, key_env: p.key_env })), rules: c.rules.map(r => ({ id: r.id, when: { prompt_type: r.when.prompt_type, stage: r.when.stage, chunk: r.when.chunk, min_chars: r.when.min_chars, max_chars: r.when.max_chars }, use: r.use })) });
/* Which model to use for one prompt. The first rule whose conditions all hold decides the order; a profile whose limit is smaller than the prompt is skipped; manual mode is always last.
   q: { type, stage, chunk, chars }. Returns { rule, order: [{ id, ok, why }], first }. */
function resolveRoute(c, q) {
  const hit = c.rules.find(r => (!r.when.prompt_type || r.when.prompt_type === q.type) && (r.when.stage === '' || String(r.when.stage) === String(q.stage)) && (!r.when.chunk || r.when.chunk === q.chunk) && (!r.when.min_chars || q.chars >= r.when.min_chars) && (!r.when.max_chars || q.chars <= r.when.max_chars));
  const order = [];
  for (const id of hit ? hit.use : []) {
    const p = c.profiles.find(x => x.id === id);
    if (!p) order.push({ id, ok: false, why: 'not a profile' });
    else if (p.max_prompt_chars && q.chars > p.max_prompt_chars) order.push({ id, ok: false, why: `prompt of ${q.chars} characters is above its limit of ${p.max_prompt_chars}` });
    else order.push({ id, ok: true, why: '' });
  }
  order.push({ id: 'manual', ok: true, why: '' });
  return { rule: hit ? hit.id : '', order, first: order.find(o => o.ok).id };
}
/* ---------- workspace areas, roles and configuration revisions (concept note 16) ---------- */
/* The POC has no sign-in: the person picks a role in the left panel. This guides the layout; it is not access control. */
const DEFAULT_ACCESS = { roles: [{ id: 'team-member', label: 'Team member', sees: [] }, { id: 'project-admin', label: 'Project admin', sees: ['setup'] }, { id: 'platform-admin', label: 'Platform admin', sees: ['admin', 'setup'] }], default_role: 'platform-admin' };
function accessFor(cfg, roleId) {
  const a = cfg && cfg.access && Array.isArray(cfg.access.roles) && cfg.access.roles.length ? cfg.access : DEFAULT_ACCESS;
  const roles = a.roles.map(r => ({ id: String(r.id), label: String(r.label || r.id), sees: Array.isArray(r.sees) ? r.sees.map(String) : [] }));
  const role = roles.find(r => r.id === roleId) || roles.find(r => r.id === a.default_role) || roles[0];
  return { roles, role, sees: area => role.sees.includes(area) };
}
/* The configuration revisions in force: platform = model routing (admin/llm-routing-r0.N), project = project profile (admin/project-profile-r0.N). 'none' until a first revision is saved. */
function configRev(adminFileNames) {
  const rev = base => { const f = latestRevisionFile(adminFileNames, base, '.yaml'), m = f && /-(r0\.\d+)\.yaml$/.exec(f); return m ? m[1] : 'none'; };
  return { platform: rev('llm-routing'), project: rev('project-profile') };
}
/* What changed since a run started: [] when nothing, or when the run has no record (older runs). */
function configChanges(runRev, nowRev) {
  if (!runRev || !nowRev) return [];
  return [['platform', 'platform (model routing)'], ['project', 'project (title, domain, packs)']].filter(([k]) => runRev[k] && runRev[k] !== nowRev[k]).map(([k, l]) => `${l} ${runRev[k]} → ${nowRev[k]}`);
}

const api = { accessFor, configRev, configChanges, LLM_PROVIDERS, LLM_PROMPT_TYPES, emptyLlm, readLlmConfig, checkLlmConfig, llmYaml, resolveRoute, COMPLIANCE_DOMAINS, readCompliancePack, templateOutline, activeCompliance, complianceText, profileYaml, readProfile, readDomainMap, suggestPacks, domainContext, HLD2_CHUNKS, HLD_KINDS, brdIdSet, brdRequirementIds, volumeTableFromBrd, functionIndex, splitFunctions, addFunction, checkHldChunk, readHldChunk, hldCoverage, mergeHldSide, addRevisionRow, docDate, carryText, toolHits, reviewStage, pendingRoles, applyReview, BRD_CHUNKS, checkChunk, splitChunks, mergeChunks, chunkOpen, readChunk, coverageReport, extractTopSections, docCounts, nonTechForModule, nonTechText, existingIndexText, readJourneys, journeyIndexMd, uxSummariesMd, journeyLinks, contextSummary, packIndex, expectationsText, readTranslation, packFile, readPack, confirmItems, acceptChange, markStale, packCounts, mdTables, mdSections, missingSections, stripFrontMatter, sectionRows, visionContext, volumeTables, checkVolumes, toYaml, parseYaml, fill, extractPrompt, extractFence, parseAnswer, projection, nextId, nextRevision, latestRevisionFile, eventLine, frontMatter, today };
root.SIA = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
