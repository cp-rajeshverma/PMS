/* SIA screen 4 – Artifact factory: the module BRD, one review chunk at a time (manual mode), with a coverage check and a shadow run. */
(function () {
'use strict';
const S = window.SIA;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CH = S.BRD_CHUNKS, DOC_REVIEWERS = ['Product owner', 'Business analyst', 'Module SME'];

const F = { loaded: false, fileErr: '', tpl: '', tplBrd: '', ctx: null, growth: 15, ntPack: { items: [] }, tPack: { items: [] }, ux: { idx: '', sum: '', idxFile: '', sumFile: '' }, anchor: '', masterPath: '', masterOk: false,
  mod: '', runId: '', chunks: {}, side: {}, clar: [], docRev: 0, runDoc: null, shadow: true, over: {}, chunk: '', prompt: '', paste: '', res: null, answers: {}, notice: '', error: '', saved: null };

const names = async (ctx, dir) => (await ctx.fs.list(ctx.state.sia, dir).catch(() => [])).map(x => x.name);
const code = ctx => `${ctx.state.cfg.prj}-BRD-M${(ctx.state.cfg.module_numbers || {})[F.mod] || '?'}-${F.mod}`;
const items = () => S.nonTechForModule(F.ntPack, F.mod);
const techItems = () => (F.tPack.items || []).filter(i => i.status === 'Confirmed' && (!i.module || i.module === F.mod || i.module === 'ALL'));
const stat = id => { const c = F.runDoc && (F.runDoc.chunks || []).find(x => x.id === id); return c ? c.status : 'Not started'; };
const hasText = id => !!F.chunks[id];
/* Sources of the other chunks that are still current: a chunk waiting for regeneration names requirements that have since changed, so it is left out. */
const liveSide = () => Object.fromEntries(Object.entries(F.side).filter(([k]) => stat(k) !== 'Needs-regeneration'));
const sideChunks = except => Object.fromEntries(Object.entries(liveSide()).filter(([k]) => k !== except));

async function loadBase(ctx) {
  const { state, fs } = ctx, cfg = state.cfg;
  try {
    F.tpl = S.extractPrompt(await fs.readText(state.sia, 'prompt/sia-brd-module-factory-prompt.md'));
    F.tplBrd = await fs.readText(state.sia, 'templates/brd-module-template.md');
    const n = await names(ctx, 'packs/PMS'), rd = async (base) => { const f = S.latestRevisionFile(n, base, '.yaml'); return f ? { f, y: S.parseYaml(await fs.readText(state.sia, 'packs/PMS/' + f)) } : null; };
    const vc = await rd('01-vision-context'), va = await rd('01-vision-answers'); F.ctx = vc ? vc.y : null; F.growth = va && va.y && va.y.growth_pct != null ? va.y.growth_pct : (cfg.growth_default_pct || 15);
    const nt = S.latestRevisionFile(n, '02-nontech-pack', '.yaml'), tp = S.latestRevisionFile(n, '02-tech-pack', '.yaml');
    F.ntPack = nt ? S.readPack(await fs.readText(state.sia, 'packs/PMS/' + nt), 'NT') : { items: [] }; F.tPack = tp ? S.readPack(await fs.readText(state.sia, 'packs/PMS/' + tp), 'T') : { items: [] };
    if (!F.mod) { const cnt = {}; for (const i of F.ntPack.items.filter(x => x.status === 'Confirmed')) cnt[i.module || ''] = (cnt[i.module || ''] || 0) + 1; F.mod = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0] || (cfg.modules || [])[0] || 'LMS'; }
    F.runId = state.runId; F.chunks = {}; F.side = {}; F.ux = { idx: '', sum: '', idxFile: '', sumFile: '' }; F.docRev = 0; F.runDoc = null;
    const run = state.runs.find(r => r.id === F.runId), c = code(ctx);
    if (run) {
      F.runDoc = (run.documents || []).find(d => d.code === c) || null;
      const un = await names(ctx, `runs/${run.id}/docs/01-ux`), j = S.latestRevisionFile(un, `${cfg.prj}-UXJ-${F.mod}`), u = S.latestRevisionFile(un, `${cfg.prj}-UXS-${F.mod}`);
      if (j) F.ux.idx = S.stripFrontMatter(await fs.readText(state.sia, `runs/${run.id}/docs/01-ux/${j}`)); if (u) F.ux.sum = S.stripFrontMatter(await fs.readText(state.sia, `runs/${run.id}/docs/01-ux/${u}`)); F.ux.idxFile = j || ''; F.ux.sumFile = u || '';
      const bn = await names(ctx, `runs/${run.id}/docs/02-brd`), df = S.latestRevisionFile(bn, c);
      F.docRev = bn.reduce((m, x) => { const k = new RegExp('^' + c.replace(/[.*+?^${}()|[\]\\-]/g, '\\$&') + '-r0\\.(\\d+)\\.md$').exec(x); return k ? Math.max(m, +k[1]) : m; }, 0);
      if (df) F.chunks = S.splitChunks(await fs.readText(state.sia, `runs/${run.id}/docs/02-brd/${df}`));
      const sf = S.latestRevisionFile(bn, c + '-sources', '.yaml');
      if (sf) { const y = S.parseYaml(await fs.readText(state.sia, `runs/${run.id}/docs/02-brd/${sf}`)) || {}; F.side = y.chunks || {}; if (!F.clar.length && Array.isArray(y.clarifications)) F.clar = y.clarifications.map(String); }
    }
    F.masterPath = `docs/02-brd/${cfg.prj}-BRD-M${(cfg.module_numbers || {})[F.mod] || '?'}-${F.mod}.md`;
    F.masterOk = !!(state.repo && await fs.exists(state.repo, F.masterPath).catch(() => false));
    F.anchor = state.repo ? S.extractTopSections(await fs.readText(state.repo, `docs/02-brd/${cfg.prj}-BRD.md`).catch(() => ''), ['4', '6', '8'], /glossary/i) : '';
    F.loaded = true; F.fileErr = '';
  } catch (e) { F.fileErr = 'The factory files could not be read from the sia folder: ' + e.message; }
}

function buildPrompt(ctx, id) {
  const { state } = ctx, cfg = state.cfg, def = CH.find(d => d.id === id), its = items();
  if (!state.runs.some(r => r.id === state.runId)) throw new Error('There is no active run. Start one under Runs.');
  if (!its.length) throw new Error('There are no confirmed business requirements for ' + F.mod + '. Confirm some in Expectations first.');
  const prev = CH[CH.indexOf(def) - 1];
  if (prev && stat(prev.id) !== 'Validated' && !F.over[id]) throw new Error(`Chunk ${prev.id} is not validated yet. Validate it first, or tick "continue anyway".`);
  const c = S.contextSummary(F.ctx), c0 = code(ctx), rev = '0.' + (F.docRev + 1);
  const vol = S.volumeTables((F.ctx && F.ctx.volumes || []).map(v => ({ ...v, normal: v.normal, peak: v.peak })), F.growth, cfg.projection_years || 5);
  const valid = CH.filter(d => stat(d.id) === 'Validated' && hasText(d.id) && d.id !== id).map(d => `--- Chunk ${d.id} (${d.sections}) ---\n${F.chunks[d.id].text}`).join('\n\n') || '(none yet)';
  const f = S.fill(F.tpl, { PROJECT_NAME: cfg.project_name, RUN: state.runId, DOC_PATH: `sia/runs/${state.runId}/docs/02-brd/${c0}-r${rev}.md`, REVISION: rev, MODULE: F.mod, CHUNK: id, CHUNK_SECTIONS: def.sections, BRD_MODULE_TEMPLATE_TEXT: F.tplBrd,
    NONTECH_ITEMS: S.nonTechText(its, F.clar), TECH_ITEMS_FOR_AWARENESS: techItems().map(i => `${i.id} | ${i.statement}`).join('\n') || '(none)',
    UX_INDEX_AND_SUMMARIES: (F.ux.idx || F.ux.sum) ? F.ux.idx + '\n\n' + F.ux.sum : '(no UX journey index or summaries found for this module)', VOLUME_TABLE: vol, ANCHOR_EXTRACT: F.anchor || '(not available)', VALIDATED_CHUNKS: valid, AUTHOR: cfg.author });
  F.prompt = f.text; F.chunk = id; F.paste = ''; F.res = null; F.saved = null; F.error = f.missing.length ? 'Unfilled placeholders: ' + f.missing.join(', ') : '';
}
function readAnswer(id) {
  F.error = '';
  const r = S.parseAnswer(F.paste, 'sia-chunk'); if (!r.ok) { F.error = r.error; return false; }
  /* Source ids of other chunks that are still current. Chunks waiting for regeneration are ignored, and chunk D only cites ids defined in A to C, so it does not count as a definition for them. */
  const others = Object.entries(sideChunks(id)).filter(([k]) => stat(k) !== 'Needs-regeneration' && (id === 'D' || k !== 'D')).flatMap(([, c]) => (c.sources || []).map(x => x.id));
  const x = S.readChunk(r.data, { def: CH.find(d => d.id === id), mod: F.mod, items: items(), others }); if (!x.ok) { F.error = x.error; return false; }
  x.cov = S.coverageReport(items(), { ...sideChunks(id), [id]: { sources: x.sources } }); F.res = x; F.chunk = id; F.prompt = ''; F.notice = `Chunk ${id} read: ${x.sources.length} source link(s).`; return true;
}

async function save(ctx, id) {
  const { state, fs } = ctx, cfg = state.cfg, run = state.runs.find(r => r.id === state.runId), R = F.res, def = CH.find(d => d.id === id);
  if (!run) throw new Error('Choose an active run first.');
  if (!R || F.chunk !== id) throw new Error('Read an answer for this chunk first.');
  if (R.blocking) throw new Error('Fix the problems listed above first; ask again with the corrections.');
  const c = code(ctx), dir = `runs/${run.id}/docs/02-brd`, nm = await names(ctx, dir), rev = S.nextRevision(nm, c);
  const chunks = { ...F.chunks, [id]: { rev: rev.rev, text: R.text } };
  const fm = S.frontMatter({ code: c, type: 'BRD', stage: 2, module: F.mod, author: cfg.author, reviewers: DOC_REVIEWERS, version: '1.0', status: 'Draft', run: run.id });
  await fs.writeNew(state.sia, `${dir}/${rev.file}`, fm + '\n' + S.mergeChunks(chunks));
  const side = { ...F.side, [id]: { rev: rev.rev, sources: R.sources, open_items: R.open_items, questions: R.questions } };
  await fs.writeNew(state.sia, `${dir}/${c}-sources-r0.${rev.n}.yaml`, S.toYaml({ saved: S.today(), run: run.id, document: c, revision: rev.rev, clarifications: F.clar, chunks: side }));
  const cov = S.coverageReport(items(), Object.fromEntries(Object.entries(side).filter(([k]) => k === id || stat(k) !== 'Needs-regeneration').map(([k, v]) => [k, { sources: v.sources || [] }])));
  const { id: _i, error: _e, ...rest } = run, docs = (rest.documents || []).slice();
  let d = docs.find(x => x.code === c); if (!d) { d = { code: c, type: 'BRD', path: '', master_path: null, chunks: [] }; docs.push(d); }
  d.path = `sia/${dir}/${rev.file}`; d.master_path = F.shadow && F.masterOk ? F.masterPath : null;
  const old = Object.fromEntries((d.chunks || []).map(x => [x.id, x]));
  d.chunks = CH.map(df => {
    /* Coverage is judged over the whole document, so chunk B's flag is refreshed whenever any chunk is saved. */
    if (df.id !== id) return df.id === 'B' && old.B && old.B.status !== 'Not started' ? { ...old.B, coverage: cov.pass ? 'Pass' : 'Fail' } : old[df.id] || { id: df.id, sections: df.sections, reviewers: df.reviewers, status: 'Not started', rev: null };
    const uses = [...new Set(R.sources.flatMap(x => x.pack))].sort(), links = Object.fromEntries(R.sources.map(x => [x.id, x.pack]));
    return { id: id, sections: df.sections, reviewers: df.reviewers, status: 'Draft', rev: rev.n, uses, links, ...(id === 'B' ? { coverage: cov.pass ? 'Pass' : 'Fail' } : {}) };
  });
  const total = items().length; rest.coverage = { total, covered: total - cov.uncovered.length, orphans: cov.unlinked.length };
  await fs.writeRunFile(state.sia, run.id, { ...rest, run: run.id, documents: docs });
  await fs.appendLine(state.sia, 'events.log', S.eventLine({ agent: 'Factory', stage: 2, artifact: c, outcome: `Chunk ${id} (${def.sections}) saved in ${run.id} (${rev.file}; ${R.sources.length} source links, ${R.open_items.length} open item(s), ${R.questions.length} question(s)${id === 'B' ? '; coverage ' + (cov.pass ? 'passes' : 'fails') : ''})` }));
  F.saved = { chunk: id, file: `sia/${dir}/${rev.file}`, run: run.id, pass: cov.pass }; F.res = null; F.prompt = '';
}

const badge = st => `<span class="badge ${st === 'Validated' ? 'b-ok' : st === 'Not started' ? 'b-none' : st === 'Needs-regeneration' || st === 'Rework' ? 'b-bad' : 'b-warn'}">${esc(st === 'Needs-regeneration' ? 'Needs regeneration' : st)}</span>`;
const list = a => a && a.length ? esc(a.join(', ')) : '—';
function chunkTable() {
  return `<table><thead><tr><th>Chunk</th><th>Sections</th><th>Reviewers</th><th>Status</th><th>Revision</th><th></th></tr></thead><tbody>${CH.map(d => `<tr><td>${d.id}</td><td>${d.sections}</td><td>${esc(d.reviewers.join(', '))}</td><td>${badge(stat(d.id))}</td><td>${F.chunks[d.id] ? 'r' + esc(F.chunks[d.id].rev) : '—'}</td><td><a href="#/factory/${d.id}">${hasText(d.id) ? 'Open' : 'Start'}</a></td></tr>`).join('')}</tbody></table>`;
}
function inputsView(ctx) {
  const mods = ctx.state.cfg.modules || [F.mod], ok = b => b ? '<span class="badge b-ok">✓</span>' : '<span class="badge b-bad">✗</span>', its = items();
  return `<div class="card"><h3>Module BRD</h3><div class="act2"><label class="small muted">Module <select data-f="module">${mods.map(m => `<option ${m === F.mod ? 'selected' : ''}>${esc(m)}</option>`).join('')}</select></label>
    <span class="small muted">Document ${esc(code(ctx))} in ${esc(ctx.state.runId || 'no active run')}</span></div>
    <table class="pad"><tbody>
      <tr><td>${ok(its.length)}</td><td>Confirmed business requirements for ${esc(F.mod)}</td><td>${its.length}</td></tr>
      <tr><td>${ok(F.ux.idxFile)}</td><td>UX journey index in this run</td><td class="small muted">${esc(F.ux.idxFile || 'not found; build screen 3 first')}</td></tr>
      <tr><td>${ok(F.ux.sumFile)}</td><td>UX summaries in this run</td><td class="small muted">${esc(F.ux.sumFile || 'not found; build screen 3 first')}</td></tr>
      <tr><td>${ok(F.ctx)}</td><td>Vision context (volumes, personas)</td><td class="small muted">${F.ctx ? 'found' : 'not found'}</td></tr>
      <tr><td>${ok(F.anchor)}</td><td>BRD anchor extract (read only)</td><td class="small muted">${F.anchor ? 'found in the repository' : 'repository not connected or anchor not found'}</td></tr>
      <tr><td>${ok(techItems().length)}</td><td>Confirmed technical items (awareness only)</td><td>${techItems().length}</td></tr></tbody></table>
    ${F.masterOk ? `<label class="small pad"><input type="checkbox" data-f="shadow" ${F.shadow ? 'checked' : ''}> Shadow run: compare with the approved BRD (<code>${esc(F.masterPath)}</code>, read only)</label>` : '<div class="small muted pad">No approved BRD found for this module, so no shadow run.</div>'}</div>
    <div class="card"><h3>Chunks</h3>${chunkTable()}<p class="small muted">Chunks are drafted in order. A chunk starts after the one before it is validated in <a href="#/review/">Section review</a>, unless you choose to continue.</p></div>`;
}
function chunkView(ctx, id) {
  const def = CH.find(d => d.id === id), prev = CH[CH.indexOf(def) - 1], gate = prev && stat(prev.id) !== 'Validated', R = F.res && F.chunk === id ? F.res : null, sd = F.side[id];
  const head = `<div class="card"><h3>Chunk ${id} · ${def.sections} ${badge(stat(id))}</h3><div class="small muted">Reviewers: ${esc(def.reviewers.join(', '))} · Document ${esc(code(ctx))}</div>
    ${stat(id) === 'Needs-regeneration' ? `<div class="err">${esc(((F.runDoc.chunks || []).find(x => x.id === id) || {}).stale_reason || 'A requirement it used has changed.')} Regenerate this chunk.</div>` : ''}
    ${gate ? `<div class="err">Chunk ${prev.id} is ${esc(stat(prev.id))}. <label><input type="checkbox" data-f="over" ${F.over[id] ? 'checked' : ''}> continue anyway</label></div>` : ''}
    <div class="pad"><button class="primary" data-f="build" data-c="${id}" ${(gate && !F.over[id]) || !ctx.state.runId ? 'disabled' : ''}>${hasText(id) ? 'Rebuild the prompt (new revision)' : 'Build the prompt'}</button></div>
    ${F.clar.length ? `<div class="small muted">Answers added so far: ${esc(F.clar.join(' | '))}</div>` : ''}</div>`;
  const prompt = F.prompt && F.chunk === id ? `<div class="card"><h3>Chunk ${id} prompt</h3><p class="small muted">1. Copy this. 2. Paste it into your assistant of choice and run it. 3. Paste the whole answer back below.</p>
    <textarea readonly rows="8" id="pr" aria-label="Prompt">${esc(F.prompt)}</textarea><div class="pad"><button data-f="copy">Copy prompt</button> <span id="cpmsg" class="small muted"></span></div>
    <h3 class="pad">Paste the answer here</h3><textarea data-f="paste" rows="8" aria-label="Pasted answer">${esc(F.paste)}</textarea>
    <div class="pad"><button class="primary" data-f="read" data-c="${id}" ${F.paste.trim() ? '' : 'disabled'}>Read the answer</button></div></div>` : '';
  let res = '';
  if (R) {
    const I = R.issues, L = [];
    if (R.sec.missing.length) L.push(`Sections missing from the draft: ${R.sec.missing.map(n => '§' + n).join(', ')}.`);
    if (R.sec.extra.length) L.push(`Sections that belong to other chunks: ${R.sec.extra.map(n => '§' + n).join(', ')}. This chunk covers ${def.sections} only.`);
    if (I.duplicates.length) L.push(`Ids listed twice: ${I.duplicates.join(', ')}.`);
    if (I.crossDup.length) L.push(`Ids already used in another chunk: ${I.crossDup.join(', ')}.`);
    if (I.noPack.length) L.push(`No requirement item named for: ${I.noPack.join(', ')}.`);
    if (I.unknownPack.length) L.push(`Not confirmed items for ${F.mod}: ${I.unknownPack.join('; ')}.`);
    const warn = []; if (I.crossRef.length) warn.push(`Ids defined in earlier chunks and cited here (fine in the traceability matrix): ${I.crossRef.join(', ')}.`); if (I.badIds.length) warn.push(`Ids that do not follow the pattern XX-${F.mod}-NN: ${I.badIds.join(', ')}.`); if (I.notInText.length) warn.push(`Listed as sources but not found in the text: ${I.notInText.join(', ')}.`);
    const qs = R.questions.map((q, k) => `<div class="pad"><b>${esc(q.question)}</b> <span class="small muted">${esc(q.section)}</span><textarea data-f="ans" data-k="${k}" rows="2" aria-label="Answer">${esc(F.answers[id + q.id + k] == null ? q.recommended : F.answers[id + q.id + k])}</textarea></div>`).join('');
    res = `<div class="card"><h3>Draft received</h3>
      ${L.length ? L.map(l => `<div class="err">${esc(l)}</div>`).join('') : '<div class="small">✓ All sections of this chunk are present and every source names a confirmed item.</div>'}
      ${warn.map(w => `<div class="small muted">${esc(w)}</div>`).join('')}
      ${R.tool ? `<div class="err">The draft seems to mention an AI tool or prompt (PR-03: customer-facing documents must not). Found: ${R.tool.map(t => '“…' + esc(t) + '…”').join(' ')}. If these are ordinary business words, you can continue; otherwise change the wording and ask again.</div>` : ''}
      <div class="small pad">${R.sources.length} source link(s) · ${R.open_items.length} open item(s) · ${R.questions.length} question(s)</div>
      ${id === 'B' || R.cov.entries ? `<div class="small ${R.cov.pass ? '' : 'muted'}">Coverage so far: ${R.cov.pass ? '✓ passes' : `${R.cov.uncovered.length} confirmed item(s) not yet named${R.cov.unlinked.length ? `, ${R.cov.unlinked.length} entr${R.cov.unlinked.length > 1 ? 'ies' : 'y'} without a confirmed item` : ''}`}. <a href="#/factory/coverage">Details</a></div>` : ''}
      <details class="pad"><summary>Preview the chunk (${R.text.length} characters)</summary><pre class="pre">${esc(R.text)}</pre></details></div>
      ${qs ? `<div class="card"><h3>Questions for the Business analyst</h3><p class="small muted">The recommended answer is filled in. Keep it, change it, or clear it to skip.</p>${qs}<div class="pad"><button data-f="answers" data-c="${id}">Add my answers and ask again</button></div></div>` : ''}
      ${R.open_items.length ? `<div class="card"><h3>Open items</h3>${R.open_items.map(o => `<div class="small">${esc(o.id)} ${esc(o.question)} <span class="muted">(${esc(o.owner)})</span></div>`).join('')}</div>` : ''}
      <div class="card"><h3>Save</h3><p class="small muted">Saved as a new revision of the sandbox document in ${esc(ctx.state.runId || 'the active run')}. Only this chunk changes; the other chunks are copied as they are.</p>
        <div class="act2"><button class="primary" data-f="save" data-c="${id}" ${R.blocking ? 'disabled' : ''}>Save chunk ${id}</button></div></div>`;
  }
  const saved = F.saved && F.saved.chunk === id ? `<div class="card ok2"><b>Chunk ${id} saved.</b> ${esc(F.saved.file)}. ${id === 'B' ? `Coverage ${F.saved.pass ? 'passes' : 'does not pass yet'}. ` : ''}Review it in <a href="#/review/">Section review</a> or see <a href="#/runs/${esc(F.saved.run)}">${esc(F.saved.run)}</a>.</div>` : '';
  const cur = hasText(id) && !R ? `<div class="card"><h3>Saved chunk ${id} (r${esc(F.chunks[id].rev)})</h3><div class="small muted">${sd ? `${(sd.sources || []).length} source link(s) · ${(sd.open_items || []).length} open item(s)` : ''}</div><details class="pad"><summary>Show the text</summary><pre class="pre">${esc(F.chunks[id].text)}</pre></details></div>` : '';
  return head + prompt + res + saved + cur;
}
function coverageView() {
  const its = items(), cov = S.coverageReport(its, Object.fromEntries(Object.entries(liveSide()).map(([k, v]) => [k, { sources: v.sources || [] }]))), byId = Object.fromEntries(its.map(i => [i.id, i]));
  if (!Object.keys(F.side).length) return `<div class="card"><p class="muted">No chunk has been saved yet, so there is nothing to check. Start with <a href="#/factory/A">chunk A</a>.</p></div>`;
  return `<div class="card"><h3>Coverage ${cov.pass ? '<span class="badge b-ok">passes</span>' : '<span class="badge b-bad">does not pass yet</span>'}</h3>
    <p class="small muted">Each confirmed business requirement for ${esc(F.mod)} must be named by at least one requirement, rule or attribute, and each of those must name a confirmed requirement. Chunk B cannot be validated while this fails. Saved chunks: ${Object.keys(F.side).sort().join(', ')}.</p>
    <table><thead><tr><th>Requirement</th><th></th><th>Named by</th></tr></thead><tbody>${its.map(i => `<tr><td>${esc(i.id)}</td><td>${esc(i.statement)}</td><td>${cov.by[i.id] ? esc(cov.by[i.id].join(', ')) : '<span class="badge b-bad">not covered</span>'}</td></tr>`).join('')}</tbody></table>
    ${cov.unlinked.length ? `<div class="err pad">Entries that name no confirmed requirement: ${esc(cov.unlinked.join(', '))}.</div>` : '<div class="small pad">✓ Every entry names a confirmed requirement.</div>'}
    <div class="small muted pad">${cov.entries} entr${cov.entries === 1 ? 'y' : 'ies'} in total · ${its.length - cov.uncovered.length} of ${its.length} requirements covered.</div></div>`;
}
const shadow = { text: '', loading: false };
function shadowView(ctx) {
  if (!F.masterOk) return `<div class="card"><p class="muted">No approved BRD was found for ${esc(F.mod)} (${esc(F.masterPath)}), or the repository is not connected, so there is nothing to compare with.</p></div>`;
  const text = S.mergeChunks(F.chunks), a = S.docCounts(text, F.mod), m = shadow.text ? S.docCounts(shadow.text, F.mod) : null;
  if (!Object.keys(F.chunks).length) return `<div class="card"><p class="muted">No chunk has been saved yet. Draft at least one chunk, then compare.</p></div>`;
  if (!m) return `<div class="card"><h3>Shadow run</h3><p class="small muted">Compares counts only (sections, ids, screens) with the approved BRD. The approved text is read for counting and is never shown, copied or sent to the assistant.</p><div class="pad"><button class="primary" data-f="compare">Compare with the approved BRD</button></div></div>`;
  const prefixes = [...new Set([...Object.keys(a.ids), ...Object.keys(m.ids)])].filter(p => p !== 'SCR').sort(), onlyM = m.screens.filter(x => !a.screens.includes(x)), onlyD = a.screens.filter(x => !m.screens.includes(x));
  const row = (l, x, y) => `<tr><td>${esc(l)}</td><td>${x}</td><td>${y}</td></tr>`;
  return `<div class="card"><h3>Shadow run against ${esc(F.masterPath)}</h3><p class="small muted">Counts only. The draft holds chunks ${Object.keys(F.chunks).sort().join(', ')}; sections of chunks not yet drafted show as missing. A quality score comes only from a separate review session.</p>
    <table><thead><tr><th></th><th>SIA draft</th><th>Approved BRD</th></tr></thead><tbody>${row('Sections (top level)', a.sections, m.sections)}${row('Subsections', a.subsections, m.subsections)}${prefixes.map(p => row(p + ' ids', a.ids[p] || 0, m.ids[p] || 0)).join('')}${row('Screens referenced', a.screens.length, m.screens.length)}</tbody></table>
    <div class="small pad">Screens referenced only in the approved BRD: ${list(onlyM)}.</div><div class="small">Screens referenced only in the SIA draft: ${list(onlyD)}.</div></div>`;
}

function view(el, arg, ctx) {
  if (!ctx.state.sia || !ctx.state.cfg) { el.innerHTML = `<div class="card"><h2>4. Artifact factory</h2><p class="muted">Connect the sia folder in <a href="#/">Setup</a> first.</p></div>`; return; }
  const sec = ['inputs', 'A', 'B', 'C', 'D', 'coverage', 'shadow'].includes(arg) ? arg : 'inputs';
  const draw = () => {
    el.innerHTML = `<h1>4. Artifact factory</h1><p class="sub">The module BRD, one review chunk at a time. Each chunk is checked against the confirmed requirements before you can save it.</p>
      ${F.notice ? `<div class="small muted pad" role="status">${esc(F.notice)}</div>` : ''}${F.error ? `<div class="err" role="alert">${esc(F.error)}</div>` : ''}
      ${sec === 'inputs' ? inputsView(ctx) : sec === 'coverage' ? coverageView() : sec === 'shadow' ? shadowView(ctx) : chunkView(ctx, sec)}`;
  };
  const reload = () => loadBase(ctx).then(() => { if (F.fileErr) el.innerHTML = `<div class="card"><div class="err">${esc(F.fileErr)}</div></div>`; else draw(); });
  const guard = async fn => { F.error = ''; try { await fn(); } catch (e) { F.error = e.message; } draw(); };
  el.onclick = e => {
    const b = e.target.closest('[data-f]'); if (!b || /^(SELECT|TEXTAREA|INPUT)$/.test(b.tagName)) return; const a = b.dataset.f, id = b.dataset.c;
    if (a === 'build') return guard(async () => { await loadBase(ctx); buildPrompt(ctx, id); });
    if (a === 'copy') { const t = document.getElementById('pr'); t.select(); (navigator.clipboard ? navigator.clipboard.writeText(F.prompt) : Promise.reject()).catch(() => document.execCommand('copy')).finally(() => { const m = document.getElementById('cpmsg'); if (m) m.textContent = 'Copied.'; }); return; }
    if (a === 'read') { readAnswer(id); return draw(); }
    if (a === 'answers') { const add = F.res.questions.map((q, i) => { const v = (F.answers[id + q.id + i] == null ? q.recommended : F.answers[id + q.id + i]).trim(); return v ? `Q: ${q.question} A: ${v}` : ''; }).filter(Boolean); F.clar.push(...add); F.answers = {}; F.notice = 'Your answers were added and the prompt was rebuilt; run it again.'; return guard(async () => { buildPrompt(ctx, id); }); }
    if (a === 'save') return guard(async () => { await save(ctx, id); F.notice = `Chunk ${id} saved.`; await ctx.refresh(); await loadBase(ctx); });
    if (a === 'compare') return guard(async () => { shadow.text = await ctx.fs.readText(ctx.state.repo, F.masterPath); });
  };
  el.oninput = e => { const t = e.target, a = t.dataset.f; if (!a) return;
    if (a === 'paste') { F.paste = t.value; const r = el.querySelector('[data-f=read]'); if (r) r.disabled = !t.value.trim(); }
    else if (a === 'ans') { const q = F.res.questions[+t.dataset.k]; F.answers[F.chunk + q.id + t.dataset.k] = t.value; } };
  el.onchange = e => { const t = e.target, a = t.dataset.f;
    if (a === 'module') { F.mod = t.value; F.clar = []; F.prompt = ''; F.res = null; F.saved = null; shadow.text = ''; reload(); }
    else if (a === 'shadow') F.shadow = t.checked; else if (a === 'over') { F.over[sec] = t.checked; draw(); } };
  if (!F.loaded || ['inputs', 'coverage', 'shadow'].includes(sec) || F.runId !== ctx.state.runId || !(F.chunk === sec && (F.prompt || F.res))) reload(); else draw();
}
S.views = S.views || {};
S.views.factory = view;
})();
