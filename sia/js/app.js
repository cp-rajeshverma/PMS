/* SIA page – folder access, runs, events. Needs Chrome or Edge (File System Access API).
   Safety rules, enforced here:
   - the PMS repository folder is opened READ-ONLY (the page has no write function for it);
   - SIA writes only inside the sia folder, and never overwrites a file: every save is a new revision file;
   - the one exception is runs/RUN-nnn/run.yaml, the index of a run, which is rewritten as its status changes. */
(function () {
'use strict';
const S = window.SIA;
const $ = (s, r) => (r || document).querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- file layer ---------- */
const split = p => { const a = p.split('/').filter(Boolean); return [a.slice(0, -1), a[a.length - 1]]; };
async function dir(h, parts, create) { let d = h; for (const p of (Array.isArray(parts) ? parts : parts.split('/').filter(Boolean))) d = await d.getDirectoryHandle(p, { create: !!create }); return d; }
async function readText(h, path) { const [d, n] = split(path); return (await (await (await dir(h, d)).getFileHandle(n)).getFile()).text(); }
async function exists(h, path) { try { const [d, n] = split(path); await (await dir(h, d)).getFileHandle(n); return true; } catch (e) { return false; } }
async function list(h, path) { const d = await dir(h, path || ''); const out = []; for await (const [name, e] of d.entries()) out.push({ name, kind: e.kind }); return out.sort((a, b) => a.name.localeCompare(b.name)); }
async function put(h, path, text, create) { const [d, n] = split(path); const fh = await (await dir(h, d, true)).getFileHandle(n, { create: true }); const w = await fh.createWritable(); await w.write(text); await w.close(); }
/* Append-only save: refuses to replace an existing file. */
async function writeNew(h, path, text) {
  if (await exists(h, path)) throw new Error('Refused: ' + path + ' already exists. SIA never overwrites a file; save a new revision instead.');
  await put(h, path, text);
}
/* The only rewritable file: the run index. */
async function writeRunFile(h, runId, obj) {
  if (!/^RUN-\d{3}$/.test(runId)) throw new Error('Bad run id ' + runId);
  await put(h, `runs/${runId}/run.yaml`, S.toYaml(obj));
}
async function appendLine(h, path, line) {
  const fh = await h.getFileHandle(path, { create: true }); const f = await fh.getFile();
  const needNl = f.size > 0 && !(await f.slice(f.size - 1).text()).endsWith('\n');
  const w = await fh.createWritable({ keepExistingData: true }); await w.seek(f.size); await w.write((needNl ? '\n' : '') + line + '\n'); await w.close();
}
window.SIA_FS = { dir, readText, exists, list, writeNew, writeRunFile, appendLine };

/* ---------- remembered folders ---------- */
function idb() { return new Promise((res, rej) => { const r = indexedDB.open('sia', 1); r.onupgradeneeded = () => r.result.createObjectStore('handles'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
async function idbGet(k) { try { const db = await idb(); return await new Promise((res, rej) => { const q = db.transaction('handles').objectStore('handles').get(k); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); } catch (e) { return null; } }
async function idbPut(k, v) { try { const db = await idb(); await new Promise((res, rej) => { const q = db.transaction('handles', 'readwrite').objectStore('handles').put(v, k); q.onsuccess = res; q.onerror = () => rej(q.error); }); } catch (e) { /* remembering is optional */ } }
const MODE = { repo: 'read', sia: 'readwrite' };
async function allowed(h, k, ask) { try { if ((await h.queryPermission({ mode: MODE[k] })) === 'granted') return true; return ask && (await h.requestPermission({ mode: MODE[k] })) === 'granted'; } catch (e) { return false; } }

/* ---------- state ---------- */
const state = { repo: null, sia: null, saved: {}, cfg: null, repoInfo: null, runs: [], events: [], err: '', busy: false, runId: '', stages: null };
const STEPS = [
  { n: 1, id: 'vision', title: 'Vision canvas', who: 'Sponsor, product owner', out: 'Vision & Objective (Stage 0 addendum)', type: 'Vision' },
  { n: 2, id: 'expectations', title: 'Expectations and translator', who: 'Any stakeholder', out: 'Non-tech and tech requirement packs' },
  { n: 3, id: 'journeys', title: 'Journeys', who: 'Product owner, business stakeholder', out: 'UX journey index and UX summaries' },
  { n: 4, id: 'factory', title: 'Artifact factory', who: 'Business analyst', out: 'Module BRD and module HLD (Part02), one review chunk at a time', type: 'BRD' },
  { n: 6, id: 'review', title: 'Section review', who: 'Reviewer by role', out: 'Validated review chunks, on behalf of each role' }
];

/* Left navigation: steps grouped by SDLC stage. Stage names are read from SMD (smd/smd-data.json) when the repository is connected, so both tools agree. */
const STAGE_NAMES = { S0: 'Initiation & Governance', S1: 'Discovery & UX', S2: 'Business Requirements', S3: 'Solution Design (HLD)', S4: 'Agile Planning', S5: 'Build', S6: 'Testing', S7: 'Release & Deployment', S8: 'Go-Live & Hypercare' };
const NAV = [
  { stage: 'S0', items: [{ id: 'vision', n: 1, title: 'Vision canvas', type: 'Vision', subs: [['canvas', 'Questions'], ['build', 'Review and build']] }] },
  { stage: 'S1', items: [{ id: 'expectations', n: 2, title: 'Expectations', subs: [['list', 'Expectations'], ['playback', 'Playback'], ['packs', 'Requirement packs']] }, { id: 'journeys', n: 3, title: 'Journeys', type: 'Other', subs: [['inputs', 'Inputs'], ['prompt', 'Prompt and answer'], ['draft', 'Draft and save']] }] },
  { stage: 'S2', items: [{ id: 'factory', kind: 'brd', n: 4, title: 'Artifact factory', type: 'BRD', subs: [['inputs', 'Module and inputs'], ['A', 'Chunk A · §1–§6'], ['B', 'Chunk B · §7'], ['C', 'Chunk C · §8–§9'], ['D', 'Chunk D · §10–§17'], ['coverage', 'Coverage'], ['shadow', 'Shadow run']] }] },
  { stage: 'S3', items: [{ id: 'factory', kind: 'hld2', n: 5, title: 'Artifact factory', type: 'HLD', subs: [['hld', 'Module and inputs'], ['F-A', 'Chunk F-A · §1–§2, §3.1'], ['F-B', 'Chunk F-B · §3.2'], ['F-C', 'Chunk F-C · §4–§5'], ['coverage', 'Coverage']] }] }
];
const REVIEW = { id: 'review', n: 6, title: 'Section review' };
const stageName = s => (state.stages && state.stages[s]) || STAGE_NAMES[s] || s;
const activeRun = () => state.runs.find(r => r.id === state.runId) || null;
const pendingCount = () => { const r = activeRun(); return r ? (r.documents || []).flatMap(d => d.chunks || []).filter(c => ['Draft', 'In-review', 'Rework'].includes(c.status)).length : 0; };
S.go = path => { const h = '#/' + path; if (location.hash === h) render(); else location.hash = h; };
const HLD_SUBS = ['hld', 'F-A', 'F-B', 'F-C'], BRD_SUBS = ['inputs', 'A', 'B', 'C', 'D'];
const factoryKind = a => HLD_SUBS.includes(a) ? 'hld2' : BRD_SUBS.includes(a) || a === 'shadow' ? 'brd' : (S.factoryKind ? S.factoryKind() : 'brd');
const isItemOn = (it, r, a) => r === it.id && (!it.kind || factoryKind(a) === it.kind);
function routeInfo() { const [r, a] = location.hash.replace(/^#\/?/, '').split('/'); return { r: r || '', a: a || '' }; }
function renderNav() {
  const { r, a } = routeInfo(), run = activeRun(), act = state.runs.filter(x => x.status === 'Active');
  const has = t => t && run && (run.documents || []).some(d => d.type === t);
  const item = it => {
    const on = isItemOn(it, r, a), subs = on && it.subs ? `<div class="sub2">${it.subs.map(([k, l]) => `<a href="#/${it.id}/${k}" class="${(a || it.subs[0][0]) === k ? 'on' : ''}">${esc(l)}</a>`).join('')}</div>` : '';
    return `<a class="nv ${on ? 'on' : ''}" href="#/${it.id}/${it.subs ? it.subs[0][0] : ''}"><span class="n">${it.n}</span>${esc(it.title)}${has(it.type) ? '<span class="dot ok">draft</span>' : ''}${it.id === 'review' && pendingCount() ? `<span class="dot warn">${pendingCount()}</span>` : ''}</a>${subs}`;
  };
  const shown = new Set(NAV.map(g => g.stage));
  const wk = (id, href, ico, label, on, extra, subs) => `<a class="nv ${on ? 'on' : ''}" href="${href}"><span class="n">${ico}</span>${label}${extra || ''}</a>${on && subs ? `<div class="sub2">${subs}</div>` : ''}`;
  const rr = r === 'runs' || r === 'run';
  $('#nav').innerHTML = `<div class="grp" style="margin-top:2px">Workspace</div>
    ${wk('setup', '#/', '⌂', 'Setup', r === '' || r === 'setup')}
    ${wk('runs', '#/runs', '▷', 'Runs', rr, `<span class="dot">${state.runs.length}</span>`, `<a href="#/runs" class="${a === '' ? 'on' : ''}">All runs</a>${state.runId ? `<a href="#/runs/${esc(state.runId)}" class="${a === state.runId ? 'on' : ''}">${esc(state.runId)} (active)</a>` : ''}`)}
    ${wk('events', '#/events', '≡', 'Events', r === 'events')}
    ${wk('admin', '#/admin/templates', '⚙', 'Admin', r === 'admin', '', `<a href="#/admin/templates" class="${a !== 'compliance' && a !== 'llm' ? 'on' : ''}">Templates</a><a href="#/admin/compliance" class="${a === 'compliance' ? 'on' : ''}">Compliance packs</a><a href="#/admin/llm" class="${a === 'llm' ? 'on' : ''}">Models and routing</a>`)}
    <div class="runbox" style="margin-top:10px"><label class="small muted">Active run<select id="runsel" ${act.length ? '' : 'disabled'}>${act.length ? act.map(x => `<option ${x.id === state.runId ? 'selected' : ''}>${esc(x.id)}</option>`).join('') : '<option>No active run</option>'}</select></label></div>
    ${NAV.map(g => `<div class="grp">${esc(g.stage)} · ${esc(stageName(g.stage))}</div>${g.items.map(item).join('')}`).join('')}
    <div class="grp">All stages</div>${item(REVIEW)}
    <details class="later"><summary>Later stages</summary>${Object.keys(STAGE_NAMES).filter(s => !shown.has(s)).map(s => `<div>${esc(s)} · ${esc(stageName(s))}</div>`).join('')}</details>`;
  const crumb = $('#crumb'), g = NAV.find(x => x.items.some(i => isItemOn(i, r, a))), it = g && g.items.find(i => isItemOn(i, r, a));
  crumb.textContent = r === 'runs' || r === 'run' ? 'Workspace › Runs' : r === 'events' ? 'Workspace › Events' : r === 'admin' ? 'Workspace › Admin' : it ? `${g.stage} · ${stageName(g.stage)} › ${it.n}. ${it.title}` : r === 'review' ? 'All stages › 6. Section review' : '';
}
document.addEventListener('change', e => { if (e.target.id === 'evagent') { EF.agent = e.target.value; render(); } else if (e.target.id === 'evrun') { EF.activeOnly = e.target.checked; render(); } else if (e.target.id === 'runsel') { state.runId = e.target.value; try { sessionStorage.setItem('sia-run', state.runId); } catch (x) { /* optional */ } render(); } });

async function connect(k) {
  try {
    const h = await window.showDirectoryPicker({ id: k === 'repo' ? 'pms-repo' : 'pms-sia', mode: MODE[k] });
    if (k === 'repo') { const names = (await list(h, '')).map(x => x.name); if (!names.includes('docs') || !names.includes('templates')) throw new Error('This folder has no docs and templates folders. Choose the PMS repository folder (for example D:\\POC\\PMS).'); }
    else if (!(await exists(h, 'sia-config.yaml'))) throw new Error('This folder has no sia-config.yaml. Choose the sia folder inside the PMS repository.');
    state[k] = h; await idbPut(k, h); state.err = '';
  } catch (e) { if (e.name !== 'AbortError') state.err = e.message; }
  await refresh();
}
async function reconnect(k) { if (state.saved[k] && await allowed(state.saved[k], k, true)) { state[k] = state.saved[k]; state.err = ''; } await refresh(); }

async function refresh() {
  state.cfg = null; state.repoInfo = null; state.runs = []; state.events = [];
  try {
    if (state.repo) {
      const tpl = await list(state.repo, 'templates').catch(() => []);
      state.repoInfo = { templates: tpl.filter(x => x.kind === 'directory').map(x => x.name) };
    }
    if (state.sia) {
      state.cfg = S.parseYaml(await readText(state.sia, 'sia-config.yaml'));
      for (const d of (await list(state.sia, 'runs').catch(() => [])).filter(x => x.kind === 'directory' && /^RUN-\d{3}$/.test(x.name))) {
        try { state.runs.push(Object.assign({ id: d.name }, S.parseYaml(await readText(state.sia, `runs/${d.name}/run.yaml`)))); }
        catch (e) { state.runs.push({ id: d.name, status: 'Unreadable', documents: [], error: e.message }); }
      }
      state.events = (await readText(state.sia, 'events.log').catch(() => '')).split('\n').filter(Boolean);
      const act = state.runs.filter(x => x.status === 'Active');
      if (!act.some(x => x.id === state.runId)) { let p = ''; try { p = sessionStorage.getItem('sia-run') || ''; } catch (x) { /* optional */ } state.runId = act.some(x => x.id === p) ? p : (act.length ? act[act.length - 1].id : ''); }
    }
    if (state.repo) {
      try { const d = JSON.parse(await readText(state.repo, 'smd/smd-data.json')), st = (d.pipelines && d.pipelines[0] && d.pipelines[0].stages) || []; if (st.length) state.stages = Object.fromEntries(st.map(x => [x.id, x.name])); } catch (x) { /* SMD data is optional */ }
    }
  } catch (e) { state.err = e.message; }
  render();
}

async function newRun() {
  if (state.busy || !state.sia || !state.cfg) return; state.busy = true;
  try {
    const id = S.nextId('RUN-', state.runs.map(r => r.id), 3);
    await writeNew(state.sia, `runs/${id}/run.yaml`, S.toYaml({ run: id, app: state.cfg.app, status: 'Active', started: S.today(), documents: [], coverage: { total: 0, covered: 0, orphans: 0 } }));
    await appendLine(state.sia, 'events.log', S.eventLine({ agent: 'Setup', stage: 'X', artifact: id, outcome: 'SIA run started in the sandbox' }));
    state.err = '';
  } catch (e) { state.err = e.message; }
  state.busy = false; await refresh();
}

/* ---------- views ---------- */
const chunkStatus = { Draft: ['warn', '✎', 'Draft'], 'In-review': ['info', '◔', 'In review'], Validated: ['ok', '✓', 'Validated'], Rework: ['bad', '↺', 'Rework'], 'Not started': ['none', '○', 'Not started'], 'Needs-regeneration': ['bad', '⟳', 'Needs regeneration'] };
const badge = s => { const [c, i, l] = chunkStatus[s] || ['none', '•', s || '—']; return `<span class="badge b-${c}"><span aria-hidden="true">${i}</span> ${esc(l)}</span>`; };
const counts = r => { const c = (r.documents || []).flatMap(d => d.chunks || []); return `${c.filter(x => x.status === 'Validated').length}/${c.length}`; };

function connectCard() {
  const row = (k, title, why, extra) => {
    const ok = !!state[k], saved = state.saved[k];
    return `<div class="row"><div><b>${title}</b><div class="small muted">${why}</div></div>
      <div class="act">${ok ? `<span class="badge b-ok">✓ Connected: ${esc(state[k].name)}</span>` : saved ? `<button data-a="re-${k}">Reconnect "${esc(saved.name)}"</button>` : ''}
      <button class="${ok ? '' : 'primary'}" data-a="pick-${k}">${ok ? 'Change folder' : 'Choose folder'}</button></div></div>${extra || ''}`;
  };
  const repoNote = state.repoInfo ? `<div class="small muted pad">Templates found: ${state.repoInfo.templates.map(esc).join(', ') || 'none'}</div>` : '';
  return `<div class="card"><h2>1. Connect your folders</h2>
    ${row('repo', 'PMS repository (read only)', 'SIA reads docs and templates from here. The browser will not let this page change anything in it.', repoNote)}
    ${row('sia', 'sia folder (read and write)', 'Everything SIA creates is saved here, in sandbox runs. Choose the <code>sia</code> folder inside the repository.')}
    ${state.err ? `<div class="err" role="alert">${esc(state.err)}</div>` : ''}</div>`;
}
function runsCard() {
  const ready = state.sia && state.cfg;
  return `<div class="card"><h2>All runs <span class="muted small">sandbox, never part of official status</span></h2>
    ${state.runs.length ? `<table><thead><tr><th>Run</th><th>Status</th><th>Started</th><th>Documents</th><th>Chunks validated</th></tr></thead><tbody>${state.runs.map(r => `<tr><td><a href="#/runs/${esc(r.id)}">${esc(r.id)}</a>${r.id === state.runId ? ' <span class="badge b-ok">active</span>' : ''}</td><td>${esc(r.status)}</td><td>${esc(r.started || '—')}</td><td>${(r.documents || []).length}</td><td>${counts(r)}</td></tr>`).join('')}</tbody></table>`
      : `<p class="muted">${ready ? 'No run yet. A run is one sandbox workspace; start one to begin.' : 'Connect the sia folder to see runs.'}</p>`}
    <div class="pad"><button class="primary" data-a="new-run" ${ready && !state.busy ? '' : 'disabled'}>Start a new run</button></div></div>`;
}
const EF = { agent: '', activeOnly: false };
function eventsPage() {
  const agentOf = l => (/Agent: SIA-([^ ]+)/.exec(l) || [])[1] || '';
  const agents = [...new Set(state.events.map(agentOf).filter(Boolean))].sort();
  const e = state.events.filter(l => (!EF.agent || agentOf(l) === EF.agent) && (!EF.activeOnly || (state.runId && l.includes(state.runId)))).slice().reverse();
  return `<h1>Events</h1><p class="sub">Everything SIA has done, newest first. It is the same file (<code>events.log</code>) that SMD reads for its activity list.</p>
    <div class="card"><div class="act2"><label class="small muted">Step <select id="evagent"><option value="">All steps</option>${agents.map(a => `<option ${a === EF.agent ? 'selected' : ''}>${esc(a)}</option>`).join('')}</select></label>
      <label class="small muted"><input type="checkbox" id="evrun" ${EF.activeOnly ? 'checked' : ''} ${state.runId ? '' : 'disabled'}> Only lines that mention ${esc(state.runId || 'the active run')}</label>
      <span class="small muted">${e.length} of ${state.events.length} line(s)</span></div>
      <div class="pad">${e.length ? e.map(l => `<div class="ev small">${esc(l)}</div>`).join('') : '<p class="muted">Nothing to show. Each action SIA takes is written to <code>events.log</code>.</p>'}</div></div>`;
}
function vHome() {
  const act = state.runs.filter(r => r.status === 'Active').length, ok = state.repo && state.sia && state.cfg;
  return `<h1>Setup</h1><p class="sub">Connect your folders once. SIA turns what you describe in everyday words into requirements and drafts each document section by section, for the right person to check. Drafts stay in a sandbox until they are promoted.</p>` + connectCard() +
    `<div class="card"><h2>Status</h2>${ok ? `<p>Both folders are connected. <a href="#/runs">${state.runs.length} run(s), ${act} active</a> · <a href="#/events">${state.events.length} event(s)</a>.</p>` : '<p class="muted">Connect both folders to start. The PMS repository is read only; everything SIA creates is saved in the sia folder.</p>'}</div>`;
}
function vRuns(id) { return id ? vRun(id) : `<h1>Runs</h1><p class="sub">A run is one sandbox workspace. Open a run to make it the active one.</p>` + runsCard(); }
function vRun(id) {
  const r = state.runs.find(x => x.id === id);
  if (!r) return `<div class="card"><p class="muted">Run ${esc(id)} not found. <a href="#/runs">All runs</a></p></div>`;
  const docs = (r.documents || []).map(d => `<div class="card"><h3>${esc(d.code)} <span class="muted small">${esc(d.type)}${d.master_path ? ' · shadow run of ' + esc(d.master_path) : ''}</span></h3>
    <div class="small muted">${esc(d.path)}</div>
    <div class="chunks">${(d.chunks || []).map(c => `<div class="chunk"><b>Chunk ${esc(c.id)} · ${esc(c.sections)}</b>${badge(c.status)}<div class="small muted">${esc((c.reviewers || []).join(', '))}</div>${c.status === 'Validated' ? `<div class="small">Validated on behalf of ${esc(c.on_behalf_of || '—')} by ${esc(c.reviewed_by || '—')}</div>` : ''}${c.stale_reason ? `<div class="small">Needs regeneration: ${esc(c.stale_reason)}</div>` : ''}</div>`).join('') || '<span class="muted small">No review chunks yet</span>'}</div></div>`).join('');
  return `<div class="card"><h2>${esc(r.id)} <span class="muted small">${esc(r.status)} · started ${esc(r.started || '—')} · ${counts(r)} chunks validated</span></h2>${r.error ? `<div class="err">${esc(r.error)}</div>` : ''}<p class="small muted">Sandbox draft. These documents are not counted in official status.</p></div>${docs || '<div class="card"><p class="muted">No documents in this run yet.</p></div>'}<p><a href="#/runs">← All runs</a></p>`;
}
function vStub(id) {
  const s = STEPS.find(x => x.id === id);
  return `<div class="card"><h2>${s.n}. ${s.title}</h2><p>${s.who} → ${s.out}.</p><p class="muted">This screen is built in the next stage of the first slice.</p><p><a href="#/">← Back</a></p></div>`;
}
/* Screens register themselves in SIA.views (js/vision.js, ...). A screen gets its container, the route argument and the shared context. */
S.views = S.views || {};
const ctx = { state, fs: window.SIA_FS, esc, badge, refresh: () => refresh(), render: () => render() };
S.ctx = ctx;
function render() {
  const [r, a] = location.hash.replace(/^#\/?/, '').split('/');
  const v = $('#view'); renderNav();
  if (S.views[r]) { v.innerHTML = ''; S.views[r](v, a, ctx); return; }
  if ((r === 'runs' || r === 'run') && a && state.runs.some(x => x.id === a && x.status === 'Active') && state.runId !== a) { state.runId = a; try { sessionStorage.setItem('sia-run', a); } catch (x) { /* optional */ } renderNav(); }
  v.innerHTML = r === 'runs' || r === 'run' ? vRuns(a) : r === 'events' ? eventsPage() : STEPS.some(s => s.id === r) ? vStub(r) : vHome();
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
  if (a === 'pick-repo') connect('repo'); else if (a === 'pick-sia') connect('sia');
  else if (a === 're-repo') reconnect('repo'); else if (a === 're-sia') reconnect('sia');
  else if (a === 'new-run') newRun();
});
window.addEventListener('hashchange', render);

(async function boot() {
  if (!window.showDirectoryPicker) { $('#unsupported').hidden = false; $('#view').innerHTML = ''; return; }
  for (const k of ['repo', 'sia']) { const h = await idbGet(k); if (h) { state.saved[k] = h; if (await allowed(h, k, false)) state[k] = h; } }
  await refresh();
})();
})();
