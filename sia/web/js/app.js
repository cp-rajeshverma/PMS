/* SIA page – folder access, runs, events. Needs Chrome or Edge (File System Access API).
   Safety rules, enforced here:
   - the project repository folder is opened READ-ONLY (the page has no write function for it);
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
const state = { repo: null, sia: null, saved: {}, cfg: null, cfgRev: null, profile: null, domainMap: null, packs: [], df: null, repoInfo: null, runs: [], events: [], err: '', busy: false, runId: '', stages: null };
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
const ROLE_KEY = 'sia-role';
const getRole = () => { try { return localStorage.getItem(ROLE_KEY) || ''; } catch (e) { return ''; } };
const access = () => S.accessFor(state.cfg, getRole());
const isReady = () => !!(state.repo && state.sia && state.cfg);
const noAccess = name => `<div class="card"><h2>${name}</h2><p class="muted">${name} is for ${name === 'Admin' ? 'platform administrators' : 'project administrators'}. If that is you, choose your role under <i>Working as</i> at the bottom of the left panel. This is a guide for the layout, not a sign-in.</p></div>`;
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
  const rEff = r === '' ? (isReady() ? 'runs' : 'setup') : r, rr = rEff === 'runs' || rEff === 'run', ac = access(), prj = (state.cfg && state.cfg.prj) || 'project';
  const adminSubs = `<a href="#/admin/templates" class="${a !== 'compliance' && a !== 'llm' ? 'on' : ''}">Templates</a><a href="#/admin/compliance" class="${a === 'compliance' ? 'on' : ''}">Compliance packs</a><a href="#/admin/llm" class="${a === 'llm' ? 'on' : ''}">Models and routing</a>`;
  const cfgItems = (ac.sees('admin') ? wk('admin', '#/admin/templates', '⚙', 'Admin', rEff === 'admin', '<span class="dot">all projects</span>', adminSubs) : '') + (ac.sees('setup') ? wk('setup', '#/setup', '⌂', 'Setup', rEff === 'setup', `<span class="dot">${esc(prj)}</span>`) : '');
  $('#nav').innerHTML = `<div class="grp" style="margin-top:2px">Work</div>
    ${wk('runs', '#/runs', '▷', 'Runs', rr, `<span class="dot">${state.runs.length}</span>`, `<a href="#/runs" class="${a === '' ? 'on' : ''}">All runs</a>${state.runId ? `<a href="#/runs/${esc(state.runId)}" class="${a === state.runId ? 'on' : ''}">${esc(state.runId)} (active)</a>` : ''}`)}
    ${wk('events', '#/events', '≡', 'Events', rEff === 'events')}
    <div class="runbox" style="margin-top:10px"><label class="small muted">Active run<select id="runsel" ${act.length ? '' : 'disabled'}>${act.length ? act.map(x => `<option ${x.id === state.runId ? 'selected' : ''}>${esc(x.id)}</option>`).join('') : '<option>No active run</option>'}</select></label></div>
    ${NAV.map(g => `<div class="grp">${esc(g.stage)} · ${esc(stageName(g.stage))}</div>${g.items.map(item).join('')}`).join('')}
    <div class="grp">All stages</div>${item(REVIEW)}
    <details class="later"><summary>Later stages</summary>${Object.keys(STAGE_NAMES).filter(s => !shown.has(s)).map(s => `<div>${esc(s)} · ${esc(stageName(s))}</div>`).join('')}</details>
    <div class="cfgarea">${cfgItems ? `<div class="grp">Configuration</div>${cfgItems}` : ''}
      <div class="rolebox"><label class="small muted">Working as<select id="rolesel">${ac.roles.map(x => `<option value="${esc(x.id)}" ${x.id === ac.role.id ? 'selected' : ''}>${esc(x.label)}</option>`).join('')}</select></label></div></div>`;
  const crumb = $('#crumb'), g = NAV.find(x => x.items.some(i => isItemOn(i, r, a))), it = g && g.items.find(i => isItemOn(i, r, a));
  crumb.textContent = rr ? 'Work › Runs' : rEff === 'events' ? 'Work › Events' : rEff === 'admin' ? 'Configuration › Admin' : rEff === 'setup' ? 'Configuration › Setup' : it ? `${g.stage} · ${stageName(g.stage)} › ${it.n}. ${it.title}` : r === 'review' ? 'All stages › 6. Section review' : '';
}
document.addEventListener('change', e => { if (e.target.id === 'evagent') { EF.agent = e.target.value; render(); } else if (e.target.id === 'evrun') { EF.activeOnly = e.target.checked; render(); } else if (e.target.id === 'rolesel') { try { localStorage.setItem(ROLE_KEY, e.target.value); } catch (x) { /* optional */ } render(); } else if (e.target.id === 'runsel') { state.runId = e.target.value; try { sessionStorage.setItem('sia-run', state.runId); } catch (x) { /* optional */ } render(); } });

async function connect(k) {
  try {
    const h = await window.showDirectoryPicker({ id: k === 'repo' ? 'pms-repo' : 'pms-sia', mode: MODE[k] });
    if (k === 'repo') { const names = (await list(h, '')).map(x => x.name); if (!names.includes('docs') || !names.includes('templates')) throw new Error('This folder has no docs and templates folders. Choose the project repository folder, the one that holds docs, templates and sia.'); }
    else if (!(await exists(h, 'sia-config.yaml'))) throw new Error('This folder has no sia-config.yaml. Choose the sia folder inside the project repository.');
    state[k] = h; await idbPut(k, h); state.err = '';
  } catch (e) { if (e.name !== 'AbortError') state.err = e.message; }
  await refresh();
}
async function reconnect(k) { if (state.saved[k] && await allowed(state.saved[k], k, true)) { state[k] = state.saved[k]; state.err = ''; } await refresh(); }

async function refresh() {
  state.cfg = null; state.cfgRev = null; state.repoInfo = null; state.runs = []; state.events = []; state.profile = null; state.domainMap = null; state.packs = []; state.df = null;
  try {
    if (state.repo) {
      const tpl = await list(state.repo, 'templates').catch(() => []);
      state.repoInfo = { templates: tpl.filter(x => x.kind === 'directory').map(x => x.name) };
    }
    if (state.sia) {
      state.cfg = S.parseYaml(await readText(state.sia, 'sia-config.yaml'));
      { const pn = (await list(state.sia, 'admin').catch(() => [])).map(x => x.name), pf = S.latestRevisionFile(pn, 'project-profile', '.yaml');
        if (pf) { try { const t = S.readProfile(await readText(state.sia, 'admin/' + pf)).project; if (t) state.cfg.project_name = t; } catch (e) { /* the title in sia-config.yaml stays */ } } }
      { const pn = (await list(state.sia, 'admin').catch(() => [])).map(x => x.name), pf = S.latestRevisionFile(pn, 'project-profile', '.yaml');
        state.profile = pf ? S.readProfile(await readText(state.sia, 'admin/' + pf)) : S.readProfile(''); state.cfgRev = S.configRev(pn);
        try { state.domainMap = S.readDomainMap(await readText(state.sia, 'admin/domains.yaml')); } catch (e) { state.domainMap = null; }
        for (const f of (await list(state.sia, 'admin/compliance').catch(() => [])).filter(x => x.kind === 'file' && /\.yaml$/.test(x.name))) { try { state.packs.push(S.readCompliancePack(await readText(state.sia, 'admin/compliance/' + f.name))); } catch (e) { /* the Admin screen reports unreadable packs */ } } }
      { const an = $('#appname'); if (an && state.cfg && state.cfg.project_name) an.textContent = (state.cfg.prj ? state.cfg.prj + ' – ' : '') + state.cfg.project_name; }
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
    const id = S.nextId('RUN-', state.runs.map(r => r.id), 3), rev = S.configRev((await list(state.sia, 'admin').catch(() => [])).map(x => x.name));
    const pi = $('#runpurpose'), purpose = pi ? pi.value.trim().replace(/\s+/g, ' ').slice(0, 200) : '';
    await writeNew(state.sia, `runs/${id}/run.yaml`, S.toYaml(Object.assign({ run: id, app: state.cfg.app }, purpose ? { purpose } : {}, { status: 'Active', started: S.today(), config_rev: rev, documents: [], coverage: { total: 0, covered: 0, orphans: 0 } })));
    await appendLine(state.sia, 'events.log', S.eventLine({ agent: 'Run', stage: 'X', artifact: id, outcome: `SIA run started in the sandbox; configuration platform ${rev.platform}, project ${rev.project}` }));
    state.err = '';
  } catch (e) { state.err = e.message; }
  state.busy = false; await refresh();
}

/* ---------- views ---------- */
const chunkStatus = { Draft: ['warn', '✎', 'Draft'], 'In-review': ['info', '◔', 'In review'], Validated: ['ok', '✓', 'Validated'], Rework: ['bad', '↺', 'Rework'], 'Not started': ['none', '○', 'Not started'], 'Needs-regeneration': ['bad', '⟳', 'Needs regeneration'] };
const badge = s => { const [c, i, l] = chunkStatus[s] || ['none', '•', s || '—']; return `<span class="badge b-${c}"><span aria-hidden="true">${i}</span> ${esc(l)}</span>`; };
const counts = r => { const c = (r.documents || []).flatMap(d => d.chunks || []); return `${c.filter(x => x.status === 'Validated').length}/${c.length}`; };

function titleCard() {
  const cfg = state.cfg, ready = state.sia && cfg, name = cfg ? (cfg.project_name || '') : '';
  return `<div class="card"><h2>1. Give a title to your idea</h2>
    <p class="small muted">The title appears in the page header and in every prompt SIA builds. Use the name people know the project by, for example <i>Payroll Management System</i>.</p>
    <div class="act2"><input id="projtitle" type="text" maxlength="80" style="min-width:320px;flex:1" value="${esc(state.titleDraft != null ? state.titleDraft : name)}" placeholder="e.g. Payroll Management System" aria-label="Project title" ${ready ? '' : 'disabled'}>
      <button class="primary" data-a="save-title" ${ready && !state.busy ? '' : 'disabled'}>Save title</button></div>
    ${cfg && cfg.prj ? `<div class="small muted pad">Document code: <code>${esc(cfg.prj)}</code> (set in <code>sia-config.yaml</code>; it starts every document id).</div>` : ''}
    ${ready ? '' : '<div class="small muted pad">Connect the sia folder to set the title.</div>'}
    ${state.titleMsg ? `<div class="small pad" role="status">${esc(state.titleMsg)}</div>` : ''}</div>`;
}
async function saveTitle() {
  const el = $('#projtitle'), v = el ? el.value.trim().replace(/\s+/g, ' ') : '';
  if (!v) { state.titleMsg = 'Type a title first.'; return render(); }
  if (state.busy || !state.sia || !state.cfg) return; state.busy = true;
  try {
    const names = (await list(state.sia, 'admin').catch(() => [])).map(x => x.name), last = S.latestRevisionFile(names, 'project-profile', '.yaml');
    const cur = last ? S.readProfile(await readText(state.sia, 'admin/' + last)) : { project: '', compliance: [] };
    if (cur.project === v) state.titleMsg = 'This title is already saved.';
    else {
      const rev = S.nextRevision(names, 'project-profile', '.yaml'), who = (state.cfg.review_on_behalf_of || {}).person || state.cfg.author || '';
      await writeNew(state.sia, 'admin/' + rev.file, S.profileYaml({ ...cur, project: v, saved_by: who, date: S.today() }));
      await appendLine(state.sia, 'events.log', S.eventLine({ agent: 'Setup', stage: 'X', artifact: 'project-profile', outcome: `Project title saved: ${v} (${rev.file})` }));
      state.titleMsg = `Saved as ${rev.file}. Prompts built from now on use this title.`;
    }
    state.titleDraft = null; state.err = '';
  } catch (e) { state.err = e.message; }
  state.busy = false; await refresh();
}
/* ---------- business domain and suggested compliance packs (Setup, step 2) ---------- */
function dfInit() {
  const p = state.profile || S.readProfile('');
  return { domain: p.domain, other: p.domain_other, sub: new Set(p.subdomains), subOther: '', regions: new Set(p.regions), data: new Set(p.data), touched: new Set(), picks: new Set() };
}
function dfSuggest() {
  const f = state.df, p = state.profile || S.readProfile('');
  return S.suggestPacks({ domain: f.domain, regions: [...f.regions], data: [...f.data], compliance: p.compliance }, state.domainMap, state.packs);
}
const dfTicked = (id, sug) => state.df.touched.has(id) ? state.df.picks.has(id) : sug.suggested.some(x => x.id === id) || (state.profile && state.profile.compliance.includes(id));
function domainCard() {
  const m = state.domainMap, ready = state.sia && state.cfg;
  if (!ready) return `<div class="card"><h2>2. Business domain and compliance</h2><p class="muted small">Connect the sia folder to set the domain.</p></div>`;
  if (!m) return `<div class="card"><h2>2. Business domain and compliance</h2><p class="muted small">The file <code>admin/domains.yaml</code> was not found in the sia folder, so no domains can be offered.</p></div>`;
  if (!state.df) state.df = dfInit();
  const f = state.df, d = m.domains.find(x => x.id === f.domain), sug = dfSuggest(), box = (k, id, label, on) => `<label class="chk2"><input type="checkbox" data-df="${k}" data-id="${esc(id)}" ${on ? 'checked' : ''}> ${esc(label)}</label>`;
  const subs = d ? [...new Set([...d.subdomains, ...[...f.sub].filter(x => !d.subdomains.includes(x))])] : [];
  const packRow = (x, why) => `<div class="row"><div>${box('pack', x.id, x.name + ' (' + x.id + ')', dfTicked(x.id, sug))}<div class="small muted" style="margin-left:22px">${why}</div></div></div>`;
  const saved = state.profile && state.profile.domain ? `<div class="small muted pad">Saved: ${esc(S.domainContext(state.profile, m))}.</div>` : '';
  return `<div class="card"><h2>2. Business domain and compliance</h2>
    <p class="small muted">Tell SIA what kind of business this is, so it can suggest the compliance packs that usually apply and use the industry's vocabulary in its questions. This is a suggestion only; the compliance owner decides.</p>
    <div class="act2"><label class="small muted">Primary domain <select id="dfdomain"><option value="">– choose –</option>${m.domains.map(x => `<option value="${esc(x.id)}" ${x.id === f.domain ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>
      ${f.domain === 'other' ? `<input id="dfother" type="text" maxlength="80" style="min-width:260px" value="${esc(f.other)}" placeholder="Describe your domain" aria-label="Describe your domain">` : ''}</div>
    ${subs.length ? `<h4>Sub-domains</h4><div class="chkrow">${subs.map(x => box('sub', x, x, f.sub.has(x))).join('')}</div>` : ''}
    ${d ? `<div class="act2 pad"><label class="small muted">Other sub-domains (comma separated) <input id="dfsubother" type="text" maxlength="120" style="min-width:260px" value="${esc(f.subOther)}" placeholder="e.g. Gift cards"></label></div>` : ''}
    <h4>Where will it be used?</h4><div class="chkrow">${m.regions.map(x => box('region', x.id, x.name, f.regions.has(x.id))).join('')}</div>
    <h4>Which sensitive data will it hold?</h4><div class="chkrow">${m.data_types.map(x => box('data', x.id, x.name, f.data.has(x.id))).join('')}</div>
    <h4>Suggested compliance packs</h4>
    ${sug.suggested.length ? sug.suggested.map(x => packRow(x, esc(x.reasons.join(' · ')) + (x.checkRegion ? ' · <b>check the region</b>' : ''))).join('') : '<p class="small muted">Nothing suggested yet. Choose a domain, regions or sensitive data above.</p>'}
    ${sug.earlier.length ? `<div class="small muted pad">Chosen earlier, not matched by the answers above:</div>${sug.earlier.map(x => packRow(x, 'chosen earlier in Admin')).join('')}` : ''}
    <div class="small muted pad">General packs, for any project:</div>${sug.general.map(x => packRow(x, 'general')).join('') || '<span class="small muted">none</span>'}
    ${sug.gaps.length ? `<div class="pad"><b class="small">No pack yet</b>${sug.gaps.map(t => `<div class="small muted">• ${esc(t)}</div>`).join('')}</div>` : ''}
    <p class="small muted pad">The packs are starter checklists, not the text of a standard or legal advice. ${esc(m.note || '')}</p>
    <div class="pad"><button class="primary" data-a="save-domain" ${state.busy ? 'disabled' : ''}>Save domain and packs</button></div>${saved}
    ${state.domMsg ? `<div class="small pad" role="status">${esc(state.domMsg)}</div>` : ''}</div>`;
}
async function saveDomain() {
  if (state.busy || !state.sia || !state.cfg || !state.df || !state.domainMap) return;
  const f = state.df, m = state.domainMap, sug = dfSuggest();
  const ids = [...new Set([...sug.suggested, ...sug.earlier, ...sug.general].map(x => x.id))].filter(id => dfTicked(id, sug));
  const so = f.subOther.split(',').map(x => x.trim()).filter(Boolean), subs = [...new Set([...f.sub, ...so])];
  state.busy = true;
  try {
    const names = (await list(state.sia, 'admin').catch(() => [])).map(x => x.name), last = S.latestRevisionFile(names, 'project-profile', '.yaml');
    const cur = last ? S.readProfile(await readText(state.sia, 'admin/' + last)) : S.readProfile(''), rev = S.nextRevision(names, 'project-profile', '.yaml'), who = (state.cfg.review_on_behalf_of || {}).person || state.cfg.author || '';
    await writeNew(state.sia, 'admin/' + rev.file, S.profileYaml({ ...cur, project: cur.project || state.cfg.project_name, saved_by: who, date: S.today(), domain: f.domain, domain_other: f.domain === 'other' ? f.other.trim() : '', subdomains: subs, regions: [...f.regions], data: [...f.data], compliance: ids }));
    const dn = (m.domains.find(x => x.id === f.domain) || {}).name || 'not set';
    await appendLine(state.sia, 'events.log', S.eventLine({ agent: 'Setup', stage: 'X', artifact: 'project-profile', outcome: `Domain saved: ${dn}; compliance packs: ${ids.join(', ') || 'none'} (${rev.file})` }));
    state.domMsg = `Saved as ${rev.file}. The chosen packs are added to the prompts built from now on, and the domain is used in the Vision and Expectations prompts.`; state.err = '';
  } catch (e) { state.err = e.message; }
  state.busy = false; await refresh();
}
document.addEventListener('change', e => {
  const t = e.target; if (!state.df) return;
  if (t.id === 'dfdomain') { state.df.domain = t.value; state.df.sub = new Set(); state.df.subOther = ''; return render(); }
  if (t.dataset && t.dataset.df) {
    const k = t.dataset.df, id = t.dataset.id, f = state.df;
    if (k === 'pack') { f.touched.add(id); if (t.checked) f.picks.add(id); else f.picks.delete(id); }
    else { const set = k === 'sub' ? f.sub : k === 'region' ? f.regions : f.data; if (t.checked) set.add(id); else set.delete(id); }
    render();
  }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'projtitle') state.titleDraft = t.value;
  else if (state.df && t.id === 'dfother') state.df.other = t.value;
  else if (state.df && t.id === 'dfsubother') state.df.subOther = t.value;
});
function connectCard() {
  const row = (k, title, why, extra) => {
    const ok = !!state[k], saved = state.saved[k];
    return `<div class="row"><div><b>${title}</b><div class="small muted">${why}</div></div>
      <div class="act">${ok ? `<span class="badge b-ok">✓ Connected: ${esc(state[k].name)}</span>` : saved ? `<button data-a="re-${k}">Reconnect "${esc(saved.name)}"</button>` : ''}
      <button class="${ok ? '' : 'primary'}" data-a="pick-${k}">${ok ? 'Change folder' : 'Choose folder'}</button></div></div>${extra || ''}`;
  };
  const repoNote = state.repoInfo ? `<div class="small muted pad">Templates found: ${state.repoInfo.templates.map(esc).join(', ') || 'none'}</div>` : '';
  return `<div class="card"><h2>3. Connect your folders</h2>
    ${row('repo', 'Project repository (read only)', 'SIA reads docs and templates from here. The browser will not let this page change anything in it.', repoNote)}
    ${row('sia', 'sia folder (read and write)', 'Everything SIA creates is saved here, in sandbox runs. Choose the <code>sia</code> folder inside the repository.')}
    ${state.err ? `<div class="err" role="alert">${esc(state.err)}</div>` : ''}</div>`;
}
function runsCard() {
  const ready = state.sia && state.cfg;
  return `<div class="card"><h2>All runs <span class="muted small">sandbox, never part of official status</span></h2>
    ${state.runs.length ? `<table><thead><tr><th>Run</th><th>Purpose</th><th>Status</th><th>Started</th><th>Documents</th><th>Chunks validated</th></tr></thead><tbody>${state.runs.map(r => `<tr><td><a href="#/runs/${esc(r.id)}">${esc(r.id)}</a>${r.id === state.runId ? ' <span class="badge b-ok">active</span>' : ''}</td><td>${r.purpose ? esc(r.purpose) : '<span class="muted">—</span>'}</td><td>${esc(r.status)}</td><td>${esc(r.started || '—')}</td><td>${(r.documents || []).length}</td><td>${counts(r)}</td></tr>`).join('')}</tbody></table>`
      : `<p class="muted">${ready ? 'No run yet. A run is one sandbox workspace; start one to begin.' : 'Connect the sia folder to see runs.'}</p>`}
    <div class="pad"><label class="small muted" for="runpurpose">What is this run for? (optional, one line)</label>
      <div class="act2"><input id="runpurpose" type="text" maxlength="200" style="min-width:320px;flex:1" placeholder="e.g. First pass for the Leave module, using the approved BRD" ${ready ? '' : 'disabled'}>
      <button class="primary" data-a="new-run" ${ready && !state.busy ? '' : 'disabled'}>Start a new run</button></div></div></div>`;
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
      <div class="pad">${e.length ? e.map(l => { const ag = agentOf(l); return `<div class="ev small">${ag === 'Admin' || ag === 'Setup' ? `<span class="badge b-info">${ag}</span> ` : ''}${esc(l)}</div>`; }).join('') : '<p class="muted">Nothing to show. Each action SIA takes is written to <code>events.log</code>.</p>'}</div></div>`;
}
function vSetup() {
  if (state.cfg && !access().sees('setup')) return noAccess('Setup');
  const act = state.runs.filter(r => r.status === 'Active').length, ok = state.repo && state.sia && state.cfg;
  return `<h1>Setup</h1><p class="sub">Setup applies to ${esc((state.cfg && (state.cfg.project_name || state.cfg.prj)) || 'this project')} only. Name the project, say what kind of business it is and connect your folders once. SIA turns what you describe in everyday words into requirements and drafts each document section by section, for the right person to check. Drafts stay in a sandbox until they are promoted.</p>` + titleCard() + domainCard() + connectCard() +
    `<div class="card"><h2>Configuration in force</h2>${state.cfgRev ? `<p class="small">Project: <code>${esc(state.cfgRev.project)}</code> (title, domain, compliance packs) · Platform: <code>${esc(state.cfgRev.platform)}</code> (model routing, set in <a href="#/admin/llm">Admin</a>). Every new run records these revisions.</p>` : '<p class="muted small">Connect the sia folder to see the revisions in force.</p>'}</div><div class="card"><h2>Status</h2>${ok ? `<p>Both folders are connected. <a href="#/runs">${state.runs.length} run(s), ${act} active</a> · <a href="#/events">${state.events.length} event(s)</a>.</p>` : '<p class="muted">Connect both folders to start. The project repository is read only; everything SIA creates is saved in the sia folder.</p>'}</div>`;
}
const RUNS_HELP = `<details class="card" open><summary><b>What a run is for, and why you may want several</b></summary>
  <p>A <b>run</b> is one sandbox workspace for one attempt at turning your idea into documents. It holds everything that attempt produces: the drafts, the requirement packs, the review chunks and the activity trail. Nothing in a run counts as official until a person promotes it, so you can work freely.</p>
  <h3>Why use more than one run</h3>
  <ul><li><b>Try another approach</b> without touching the first one, for example a different scope or a different set of expectations.</li>
  <li><b>Compare</b> two drafts of the same document side by side, as a shadow run does against an approved document.</li>
  <li><b>Start again from changed inputs</b> (a new BRD revision, a new decision) and keep the earlier run as a record of what was done before.</li>
  <li><b>Keep work apart</b> when different people or modules need their own space, so one person's reviews do not hold up another's.</li>
  <li><b>Rehearse</b> before the run that matters, to find out what the prompts and checks will ask for.</li></ul>
  <h3>How it works</h3>
  <ul><li>Start a run below and say in one line what it is for. That line is saved with the run and shown in the table.</li>
  <li>One run is <b>active</b> at a time. The steps in the left panel (Vision, Expectations, Journeys, Artifact factory, Section review) all work in the active run. Switch with the <i>Active run</i> list in the left panel or by opening a run here.</li>
  <li>Every save is a new revision file inside the run. Earlier revisions are kept, and the run's folder is <code>sia/runs/RUN-nnn/</code>.</li></ul>
  <p class="small muted">A run is not a version of a document, and SMD does not count its documents in official status. It only shows them in its separate SIA lane.</p></details>`;
function vRuns(id) { return id ? vRun(id) : `<h1>Runs</h1><p class="sub">A run is one sandbox workspace. Open a run to make it the active one.</p>` + RUNS_HELP + runsCard(); }
function vRun(id) {
  const r = state.runs.find(x => x.id === id);
  if (!r) return `<div class="card"><p class="muted">Run ${esc(id)} not found. <a href="#/runs">All runs</a></p></div>`;
  const docs = (r.documents || []).map(d => `<div class="card"><h3>${esc(d.code)} <span class="muted small">${esc(d.type)}${d.master_path ? ' · shadow run of ' + esc(d.master_path) : ''}</span></h3>
    <div class="small muted">${esc(d.path)}</div>
    <div class="chunks">${(d.chunks || []).map(c => `<div class="chunk"><b>Chunk ${esc(c.id)} · ${esc(c.sections)}</b>${badge(c.status)}<div class="small muted">${esc((c.reviewers || []).join(', '))}</div>${c.status === 'Validated' ? `<div class="small">Validated on behalf of ${esc(c.on_behalf_of || '—')} by ${esc(c.reviewed_by || '—')}</div>` : ''}${c.stale_reason ? `<div class="small">Needs regeneration: ${esc(c.stale_reason)}</div>` : ''}</div>`).join('') || '<span class="muted small">No review chunks yet</span>'}</div></div>`).join('');
  const was = r.config_rev, chg = S.configChanges(was, state.cfgRev);
  const cfgLine = was ? `<p class="small"><b>Configuration when started:</b> platform ${esc(was.platform)}, project ${esc(was.project)} · ${chg.length ? `<span class="badge b-warn"><span aria-hidden="true">!</span> Changed since: ${esc(chg.join('; '))}</span>` : 'unchanged'}</p>${chg.length ? '<p class="small muted">Prompts built from now on use the latest configuration. Documents already drafted keep what they were built with; regenerate a chunk if the change matters to it.</p>' : ''}` : '<p class="small muted"><b>Configuration when started:</b> not recorded (this run started before revisions were recorded).</p>';
  const evs = state.events.filter(l => l.includes(r.id)).slice(-8).reverse();
  const runEvents = `<div class="card"><h3>Events for ${esc(r.id)}</h3>${evs.length ? evs.map(l => `<div class="ev small">${esc(l)}</div>`).join('') : '<p class="muted small">No events mention this run yet.</p>'}<p class="small"><a href="#/events">All events</a></p></div>`;
  return `<div class="card"><h2>${esc(r.id)} <span class="muted small">${esc(r.status)} · started ${esc(r.started || '—')} · ${counts(r)} chunks validated</span></h2>${r.error ? `<div class="err">${esc(r.error)}</div>` : ''}${r.purpose ? `<p><b>Purpose:</b> ${esc(r.purpose)}</p>` : ''}${cfgLine}<p class="small muted">Sandbox draft. These documents are not counted in official status.</p><p class="small"><a href="../../smd/web/PMS_SMD_Dashboard.html#/sia/run/${encodeURIComponent(r.id)}">See this run in SMD</a></p></div>${docs || '<div class="card"><p class="muted">No documents in this run yet.</p></div>'}${runEvents}<p><a href="#/runs">← All runs</a></p>`;
}
function vStub(id) {
  const s = STEPS.find(x => x.id === id);
  return `<div class="card"><h2>${s.n}. ${s.title}</h2><p>${s.who} → ${s.out}.</p><p class="muted">This screen is built in the next stage of the first slice.</p><p><a href="#/">← Back</a></p></div>`;
}
/* Screens register themselves in SIA.views (js/vision.js, ...). A screen gets its container, the route argument and the shared context. */
S.views = S.views || {};
const ctx = { state, fs: window.SIA_FS, esc, badge, refresh: () => refresh(), render: () => render(),
  domainText: () => S.domainContext(state.profile || S.readProfile(''), state.domainMap || { domains: [], regions: [], data_types: [] }) };
S.ctx = ctx;
function render() {
  const [r0, a] = location.hash.replace(/^#\/?/, '').split('/'), r = r0 === '' ? (isReady() ? 'runs' : 'setup') : r0;
  const v = $('#view'); renderNav();
  if (r === 'admin' && state.cfg && !access().sees('admin')) { v.innerHTML = noAccess('Admin'); return; }
  if (S.views[r]) { v.innerHTML = ''; S.views[r](v, a, ctx); return; }
  if ((r === 'runs' || r === 'run') && a && state.runs.some(x => x.id === a && x.status === 'Active') && state.runId !== a) { state.runId = a; try { sessionStorage.setItem('sia-run', a); } catch (x) { /* optional */ } renderNav(); }
  v.innerHTML = r === 'runs' || r === 'run' ? vRuns(a) : r === 'events' ? eventsPage() : STEPS.some(s => s.id === r) ? vStub(r) : vSetup();
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
  if (a === 'pick-repo') connect('repo'); else if (a === 'pick-sia') connect('sia');
  else if (a === 're-repo') reconnect('repo'); else if (a === 're-sia') reconnect('sia');
  else if (a === 'new-run') newRun();
  else if (a === 'save-title') saveTitle();
  else if (a === 'save-domain') saveDomain();
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'projtitle') { e.preventDefault(); saveTitle(); } });
window.addEventListener('hashchange', render);

(async function boot() {
  if (!window.showDirectoryPicker) { $('#unsupported').hidden = false; $('#view').innerHTML = ''; return; }
  for (const k of ['repo', 'sia']) { const h = await idbGet(k); if (h) { state.saved[k] = h; if (await allowed(h, k, false)) state[k] = h; } }
  await refresh();
})();
})();
