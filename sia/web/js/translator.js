/* SIA screen 2 – Expectations and translator: plain-language expectations -> prompt (manual mode) -> playback -> confirmed requirement packs. */
(function () {
'use strict';
const S = window.SIA;
const PACKS = { NT: { base: '02-nontech-pack', label: 'Non-tech pack' }, T: { base: '02-tech-pack', label: 'Tech pack' } };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const X = { loaded: false, fileErr: '', tpl: '', context: null, ctxFile: '', packs: { NT: { items: [], rev: null }, T: { items: [], rev: null } }, exps: [], tr: {},
  by: '', who: '', role: 'Product owner', newText: '', prompt: '', asked: [], paste: '', notice: '', error: '', loose: [], answers: {}, fix: {} };

const names = async (ctx, dir) => (await ctx.fs.list(ctx.state.sia, dir).catch(() => [])).map(x => x.name);
const prefixes = cfg => ({ NT: (cfg.pack_ids && cfg.pack_ids.nontech) || 'NT-', T: (cfg.pack_ids && cfg.pack_ids.tech) || 'T-' });
const width = cfg => (cfg.pack_ids && cfg.pack_ids.width) || 4;
const nextExp = () => S.nextId('EXP-', X.exps.map(e => e.exp), 3);

async function load(ctx) {
  const { state, fs } = ctx, cfg = state.cfg;
  try {
    X.tpl = S.extractPrompt(await fs.readText(state.sia, 'prompt/sia-translator-prompt.md'));
    const n = await names(ctx, 'packs/PMS');
    const cf = S.latestRevisionFile(n, '01-vision-context', '.yaml'); X.ctxFile = cf || '';
    X.context = cf ? S.parseYaml(await fs.readText(state.sia, 'packs/PMS/' + cf)) : null;
    for (const k of ['NT', 'T']) {
      const f = S.latestRevisionFile(n, PACKS[k].base, '.yaml');
      X.packs[k] = f ? S.readPack(await fs.readText(state.sia, 'packs/PMS/' + f), k) : { items: [], rev: null, kind: k };
    }
    const ef = S.latestRevisionFile(n, '02-expectations', '.yaml');
    if (ef) { const y = S.parseYaml(await fs.readText(state.sia, 'packs/PMS/' + ef)) || {}; X.exps = (Array.isArray(y.expectations) ? y.expectations : []).map(e => ({ exp: e.exp, by: e.by || '', text: String(e.text || ''), status: e.status || 'Draft', clarifications: Array.isArray(e.clarifications) ? e.clarifications.map(String) : [], ids: Array.isArray(e.ids) ? e.ids : [] })); X.notice = `Your earlier expectations (${ef}) were loaded.`; }
    X.who = X.who || (cfg.review_on_behalf_of && cfg.review_on_behalf_of.person) || cfg.author || ''; X.by = X.by || cfg.author || '';
    X.loaded = true; X.fileErr = '';
  } catch (e) { X.fileErr = 'The translator files could not be read from the sia folder: ' + e.message; }
}

async function saveExps(ctx) {
  const { state, fs } = ctx, rev = S.nextRevision(await names(ctx, 'packs/PMS'), '02-expectations', '.yaml');
  const list = X.exps.map(e => ({ exp: e.exp, by: e.by, text: e.text, status: e.status === 'Translated' ? 'Draft' : e.status, clarifications: e.clarifications, ids: e.ids }));
  await fs.writeNew(state.sia, 'packs/PMS/' + rev.file, S.toYaml({ saved: S.today(), author: state.cfg.author, expectations: list }));
  return rev.file;
}
async function writePack(ctx, kind) {
  const { state, fs } = ctx, rev = S.nextRevision(await names(ctx, 'packs/PMS'), PACKS[kind].base, '.yaml');
  await fs.writeNew(state.sia, 'packs/PMS/' + rev.file, S.packFile(kind, X.packs, rev.rev, state.cfg.app, S.today()));
  X.packs[kind].rev = rev.rev; return rev.file;
}
const clonePacks = () => ({ NT: { ...X.packs.NT, items: X.packs.NT.items.map(i => ({ ...i })) }, T: { ...X.packs.T, items: X.packs.T.items.map(i => ({ ...i })) } });

function buildPrompt(ctx) {
  const cfg = ctx.state.cfg, ask = X.exps.filter(e => e.status === 'Draft');
  if (!ask.length) throw new Error('There is nothing new to translate. Add an expectation first.');
  const c = S.contextSummary(X.context);
  const f = S.fill(X.tpl, { PROJECT_NAME: cfg.project_name, PRJ: cfg.prj, DOMAIN_CONTEXT: ctx.domainText(), MODULE_LIST: (cfg.modules || []).join(', ') || 'EIMS, AMS, LMS, SMS, SUP', ...c, PACK_INDEX: S.packIndex(X.packs), EXPECTATIONS: S.expectationsText(ask) });
  X.prompt = f.text; X.asked = ask.map(e => e.exp); X.paste = ''; X.error = f.missing.length ? 'Unfilled placeholders: ' + f.missing.join(', ') : '';
}
function readAnswer() {
  X.error = '';
  const r = S.parseAnswer(X.paste, 'sia-translation'); if (!r.ok) { X.error = r.error; return; }
  const t = S.readTranslation(r.data, X.asked); if (!t.ok) { X.error = t.error; return; }
  for (const e of t.expectations) { X.tr[e.exp] = { ...e, changes: e.changes.map(c => ({ ...c, done: '' })) }; const ex = X.exps.find(x => x.exp === e.exp); if (ex) ex.status = 'Translated'; }
  X.loose = t.loose; X.prompt = ''; X.paste = '';
  X.notice = `${t.expectations.length} expectation(s) translated.` + (t.missing.length ? ` No answer came back for ${t.missing.join(', ')}; they stay as drafts.` : '') + (t.skipped.length ? ` Ignored: ${t.skipped.join(', ')} (not asked for).` : '');
}

async function confirm(ctx, expId) {
  const { state, fs } = ctx, cfg = state.cfg, ex = X.exps.find(e => e.exp === expId), tr = X.tr[expId];
  if (!ex || !tr) throw new Error('Nothing to confirm for ' + expId + '.');
  if (!X.who.trim()) throw new Error('Say who is confirming.');
  if (!tr.items.length) throw new Error('No items came back for this expectation. Correct it or ask again.');
  if (tr.items.some(i => i.feature === 'new') && X.role !== 'Product owner') throw new Error('This expectation adds a feature that is not in the Vision. The Product owner has to confirm it; choose that role.');
  const copy = clonePacks(), r = S.confirmItems(copy, tr, X.who.trim(), X.role, S.today(), prefixes(cfg), width(cfg));
  X.packs.NT.items = copy.NT.items; X.packs.T.items = copy.T.items;
  const files = []; for (const k of r.touched) files.push(await writePack(ctx, k));
  ex.status = 'Confirmed'; ex.ids = r.ids; delete X.tr[expId];
  const ef = await saveExps(ctx);
  await fs.appendLine(state.sia, 'events.log', S.eventLine({ agent: 'Translator', stage: 'X', artifact: expId, outcome: `${r.ids.length} requirement(s) confirmed from ${expId} (${r.ids.join(', ')}) by ${X.who.trim()} for ${X.role}; ${files.join(', ')}` }));
  X.notice = `${expId} confirmed: ${r.ids.join(', ')}. Saved ${files.join(' and ')}.`; void ef; await ctx.refresh();
}
async function change(ctx, expId, k, accept) {
  const { state, fs } = ctx, cfg = state.cfg, tr = X.tr[expId], ch = tr && tr.changes[k];
  if (!ch) return;
  if (!accept) { ch.done = 'Dismissed'; return; }
  if (!X.who.trim()) throw new Error('Say who is confirming.');
  const copy = clonePacks(), r = S.acceptChange(copy, ch, { exp: expId }, X.who.trim(), X.role, S.today(), prefixes(cfg), width(cfg));
  if (!r.ok) throw new Error(r.error);
  X.packs[r.kind].items = copy[r.kind].items; const file = await writePack(ctx, r.kind);
  ch.done = 'Accepted'; ch.newId = r.id;
  let stale = 0, ran = [];
  for (const run of state.runs.filter(x => x.status === 'Active')) {
    const { id, error, ...rest } = run, m = S.markStale(rest, [r.old], `Requirement ${r.old} changed (now ${r.id})`);
    if (m.count) { await fs.writeRunFile(state.sia, run.id, { ...m.run, run: run.id }); stale += m.count; ran.push(run.id); }
  }
  await fs.appendLine(state.sia, 'events.log', S.eventLine({ agent: 'Translator', stage: 'X', artifact: expId, outcome: `${r.old} changed to ${r.id} (${file})${stale ? `; ${stale} review chunk(s) need regeneration in ${ran.join(', ')}` : ''}` }));
  X.notice = `${r.old} is now marked Changed; ${r.id} replaces it.` + (stale ? ` ${stale} review chunk(s) need regeneration.` : ' No review chunk used it.'); await ctx.refresh();
}
function reask(expId, extra) {
  const ex = X.exps.find(e => e.exp === expId); if (!ex) return;
  ex.clarifications.push(...extra); ex.status = 'Draft'; delete X.tr[expId]; X.prompt = '';
  X.notice = `${expId} is back in the list as a draft. Build the prompt again when you are ready.`;
}

const bd = st => `<span class="badge ${st === 'Confirmed' ? 'b-ok' : st === 'Translated' ? 'b-info' : 'b-warn'}">${esc(st)}</span>`;
function packCard() {
  const one = k => { const c = S.packCounts(X.packs[k]); return `<tr><td>${PACKS[k].label}</td><td>${c.confirmed}</td><td>${c.proposed}</td><td>${c.changed}</td><td>${X.packs[k].rev ? 'r' + esc(X.packs[k].rev) : '—'}</td></tr>`; };
  const all = ['NT', 'T'].flatMap(k => X.packs[k].items);
  return `<div class="card"><h3>Requirement packs</h3><table><thead><tr><th>Pack</th><th>Confirmed</th><th>Proposed</th><th>Changed</th><th>Revision</th></tr></thead><tbody>${one('NT')}${one('T')}</tbody></table>
    ${all.length ? `<details class="pad"><summary>Show all ${all.length} item(s)</summary>${all.map(i => `<div class="small pad"><b>${esc(i.id)}</b> ${bd(i.status === 'Changed' ? 'Draft' : i.status).replace('Draft', esc(i.status))} ${esc(i.statement)}<div class="muted">${esc(i.exp || '')}${i.module ? ' · ' + esc(i.module) : ''}${i.supersedes ? ' · replaces ' + esc(i.supersedes) : ''}${i.superseded_by ? ' · replaced by ' + esc(i.superseded_by) : ''}${i.confirmed_by ? ' · ' + esc(i.confirmed_by) : ''}</div></div>`).join('')}</details>` : '<p class="small muted">No items yet. They appear here once you confirm a playback.</p>'}</div>`;
}
function listCard() {
  const rows = X.exps.map((e, k) => `<div class="row"><div style="flex:1"><b>${esc(e.exp)}</b> ${bd(e.status)} <span class="small muted">raised by ${esc(e.by || 'unknown')}${e.ids.length ? ' · ' + esc(e.ids.join(', ')) : ''}</span>
    ${e.status === 'Draft' ? `<textarea data-x="etext" data-k="${k}" rows="2" aria-label="${esc(e.exp)} in your words">${esc(e.text)}</textarea>` : `<div class="small">${esc(e.text)}</div>`}
    ${e.clarifications.length ? `<div class="small muted">Added: ${esc(e.clarifications.join(' | '))}</div>` : ''}</div>
    ${e.status === 'Draft' ? `<button data-x="del" data-k="${k}" aria-label="Remove ${esc(e.exp)}">✕</button>` : ''}</div>`).join('');
  const drafts = X.exps.filter(e => e.status === 'Draft').length;
  return `<div class="card"><h3>Expectations</h3><p class="small muted">Write what someone wants, in their own words. One idea per box is easiest; the translator splits it up for you.</p>${rows || '<p class="muted">No expectations yet.</p>'}
    <div class="pad"><label class="small muted">Raised by <input data-x="by" value="${esc(X.by)}" style="width:12em"></label>
    <textarea data-x="newtext" rows="2" placeholder="For example: Managers should be able to approve leave from their phone." aria-label="New expectation">${esc(X.newText)}</textarea></div>
    <div class="pad act2"><button data-x="add" ${X.newText.trim() ? '' : 'disabled'}>Add expectation</button> <button data-x="save">Save my expectations</button> <button class="primary" data-x="build" ${drafts ? '' : 'disabled'}>Build the prompt (${drafts} new)</button></div></div>`;
}
function promptCard() {
  if (!X.prompt) return '';
  return `<div class="card"><h3>Translator prompt</h3><p class="small muted">1. Copy this. 2. Paste it into your assistant of choice and run it. 3. Paste the whole answer back below.</p>
    <textarea readonly rows="8" id="pr" aria-label="Prompt">${esc(X.prompt)}</textarea><div class="pad"><button data-x="copy">Copy prompt</button> <span id="cpmsg" class="small muted"></span></div>
    <h3 class="pad">Paste the answer here</h3><textarea data-x="paste" rows="8" aria-label="Pasted answer">${esc(X.paste)}</textarea>
    <div class="pad"><button class="primary" data-x="read" ${X.paste.trim() ? '' : 'disabled'}>Read the answer</button></div></div>`;
}
function playCard(tr) {
  const ex = X.exps.find(e => e.exp === tr.exp) || {}, isNew = tr.items.some(i => i.feature === 'new');
  const items = tr.items.map(i => `<tr><td><span class="badge ${i.pack === 'NT' ? 'b-info' : 'b-warn'}">${i.pack === 'NT' ? 'Business' : 'Technical'}</span></td><td>${esc(i.statement)}${i.assumed ? ` <span class="badge b-bad">assumed</span> <span class="small muted">${esc(i.note)}</span>` : ''}</td>
    <td class="small muted">${esc(i.module || '')} ${esc(i.persona.join(', '))} ${i.feature === 'new' ? '<b>new feature</b>' : esc(i.feature)}</td></tr>`).join('');
  const chs = tr.changes.map((c, k) => { const old = ['NT', 'T'].flatMap(p => X.packs[p].items).find(i => i.id === c.existing);
    return `<div class="card"><div class="small"><b>${esc(c.existing)}</b> · ${esc(c.relation)}${c.done ? ' · <b>' + esc(c.done) + (c.newId ? ' → ' + esc(c.newId) : '') + '</b>' : ''}</div>
      <div class="grid g2"><div><div class="small muted">Today</div>${esc(old ? old.statement : '(not found in the packs)')}</div><div><div class="small muted">Proposed</div>${esc(c.proposal)}</div></div>
      ${c.done ? '' : `<div class="pad act2"><button class="primary" data-x="accept" data-e="${esc(tr.exp)}" data-k="${k}" ${old ? '' : 'disabled'}>Accept change</button> <button data-x="dismiss" data-e="${esc(tr.exp)}" data-k="${k}">Keep as it is</button></div>`}</div>`; }).join('');
  const qs = tr.questions.map((q, k) => `<div class="pad"><b>${esc(q.question)}</b><textarea data-x="ans" data-e="${esc(tr.exp)}" data-k="${k}" rows="2" aria-label="Answer">${esc(X.answers[tr.exp + k] == null ? q.recommended : X.answers[tr.exp + k])}</textarea><div class="small muted">Recommended answer is filled in. Keep it, change it, or clear it to skip.</div></div>`).join('');
  return `<div class="card"><h3>${esc(tr.exp)} <span class="small muted">${esc(ex.text ? '"' + ex.text.slice(0, 80) + (ex.text.length > 80 ? '…' : '') + '"' : '')}</span></h3>
    <p>${esc(tr.playback || '(no playback came back)')}</p>
    ${items ? `<table><thead><tr><th>Kind</th><th>Requirement</th><th>Links</th></tr></thead><tbody>${items}</tbody></table>` : '<p class="muted">No requirement items came back.</p>'}
    ${isNew ? '<div class="small muted pad">This adds a feature that is not in the Vision. The Product owner has to confirm it.</div>' : ''}
    ${chs ? `<h4>Changes to what is already confirmed</h4>${chs}` : ''}
    ${qs ? `<h4>Questions</h4>${qs}<div class="pad"><button data-x="answers" data-e="${esc(tr.exp)}">Add my answers and ask again</button></div>` : ''}
    <h4>Is this what you meant?</h4><div class="act2"><button class="primary" data-x="confirm" data-e="${esc(tr.exp)}" ${tr.items.length ? '' : 'disabled'}>Yes, confirm</button></div>
    <div class="pad"><textarea data-x="fix" data-e="${esc(tr.exp)}" rows="2" placeholder="Not quite? Say what to correct." aria-label="Correction">${esc(X.fix[tr.exp] || '')}</textarea><div class="pad"><button data-x="correct" data-e="${esc(tr.exp)}">Correct and ask again</button></div></div></div>`;
}
function view(el, arg, ctx) {
  if (!ctx.state.sia || !ctx.state.cfg) { el.innerHTML = `<div class="card"><h2>2. Expectations and translator</h2><p class="muted">Connect the sia folder in <a href="#/setup">Setup</a> first.</p></div>`; return; }
  const sec = ['list', 'playback', 'packs'].includes(arg) ? arg : 'list';
  const draw = () => {
    const roles = ctx.state.cfg.roles || ['Product owner'];
    const trs = Object.values(X.tr).filter(t => (X.exps.find(e => e.exp === t.exp) || {}).status === 'Translated');
    el.innerHTML = `<h1>2. Expectations and translator</h1><p class="sub">Say what you expect in your own words. You get a playback to confirm before anything becomes a requirement.</p>
      ${X.context ? `<div class="small muted pad">Using the Vision context ${esc(X.ctxFile)}: ${X.context.personas ? X.context.personas.length : 0} persona(s), ${X.context.features ? X.context.features.length : 0} feature(s).</div>` : '<div class="err">No Vision context yet. Finish <a href="#/vision">screen 1</a> and save a draft first, or carry on; personas and features will then show as unknown.</div>'}
      ${X.notice ? `<div class="small muted pad" role="status">${esc(X.notice)}</div>` : ''}${X.error ? `<div class="err" role="alert">${esc(X.error)}</div>` : ''}
      ${sec === 'packs' ? '' : `<div class="small muted pad">Confirming as <input data-x="who" value="${esc(X.who)}" style="width:12em"> for the role <select data-x="role">${roles.map(r => `<option ${r === X.role ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select></div>`}
      ${sec === 'list' ? listCard() + promptCard() + (X.loose.length ? `<div class="card"><h3>Other questions</h3>${X.loose.map(q => `<div class="small">${esc(q.question)} <span class="muted">(suggested: ${esc(q.recommended)})</span></div>`).join('')}</div>` : '') : ''}
      ${sec === 'playback' ? (trs.length ? trs.map(playCard).join('') : '<div class="card"><p class="muted">Nothing to confirm yet. Add an expectation, build the prompt and paste the answer back in <a href="#/expectations/list">Expectations</a>.</p></div>') : ''}
      ${sec === 'packs' ? packCard() : ''}`;
  };
  const guard = async fn => { X.error = ''; try { await fn(); } catch (e) { X.error = e.message; } draw(); };
  el.onclick = e => {
    const b = e.target.closest('[data-x]'); if (!b || /^(SELECT|TEXTAREA|INPUT)$/.test(b.tagName)) return;
    const a = b.dataset.x, k = +b.dataset.k, id = b.dataset.e;
    if (a === 'add') { X.exps.push({ exp: nextExp(), by: X.by.trim(), text: X.newText.trim(), status: 'Draft', clarifications: [], ids: [] }); X.newText = ''; return draw(); }
    if (a === 'del') { X.exps.splice(k, 1); return draw(); }
    if (a === 'save') return guard(async () => { X.notice = 'Saved as ' + await saveExps(ctx) + '.'; await ctx.refresh(); });
    if (a === 'build') return guard(async () => { buildPrompt(ctx); });
    if (a === 'copy') { const t = document.getElementById('pr'); t.select(); (navigator.clipboard ? navigator.clipboard.writeText(X.prompt) : Promise.reject()).catch(() => document.execCommand('copy')).finally(() => { const m = document.getElementById('cpmsg'); if (m) m.textContent = 'Copied.'; }); return; }
    if (a === 'read') { readAnswer(); return X.error ? draw() : S.go('expectations/playback'); }
    if (a === 'confirm') return guard(() => confirm(ctx, id));
    if (a === 'accept') return guard(() => change(ctx, id, k, true));
    if (a === 'dismiss') return guard(() => change(ctx, id, k, false));
    if (a === 'correct') { const t = (X.fix[id] || '').trim(); if (!t) { X.error = 'Write the correction first.'; return draw(); } reask(id, ['Correction: ' + t]); delete X.fix[id]; return S.go('expectations/list'); }
    if (a === 'answers') { const tr = X.tr[id], add = tr.questions.map((q, i) => { const v = (X.answers[id + i] == null ? q.recommended : X.answers[id + i]).trim(); return v ? `Q: ${q.question} A: ${v}` : ''; }).filter(Boolean); reask(id, add); return S.go('expectations/list'); }
  };
  el.oninput = e => {
    const t = e.target, a = t.dataset.x; if (!a) return;
    if (a === 'newtext') { X.newText = t.value; const b = el.querySelector('[data-x=add]'); if (b) b.disabled = !t.value.trim(); }
    else if (a === 'by') X.by = t.value; else if (a === 'who') X.who = t.value;
    else if (a === 'etext') X.exps[+t.dataset.k].text = t.value;
    else if (a === 'paste') { X.paste = t.value; const r = el.querySelector('[data-x=read]'); if (r) r.disabled = !t.value.trim(); }
    else if (a === 'ans') X.answers[t.dataset.e + t.dataset.k] = t.value;
    else if (a === 'fix') X.fix[t.dataset.e] = t.value;
  };
  el.onchange = e => { if (e.target.dataset.x === 'role') X.role = e.target.value; };
  if (!X.loaded) load(ctx).then(() => { if (X.fileErr) el.innerHTML = `<div class="card"><div class="err">${esc(X.fileErr)}</div></div>`; else draw(); }); else draw();
}
S.views = S.views || {};
S.views.expectations = view;
})();
