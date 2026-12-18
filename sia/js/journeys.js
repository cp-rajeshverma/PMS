/* SIA screen 3 – Journeys: confirmed non-tech requirements -> prompt (manual mode) -> journeys and screens -> journey index + UX summaries (sandbox draft). */
(function () {
'use strict';
const S = window.SIA;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const REVIEWERS = ['Product owner', 'Business stakeholder'];
const TOOL = /\b(AI|A\.I\.|LLM|ChatGPT|Claude|GPT|assistant|prompt|language model)\b/i;

const J = { loaded: false, fileErr: '', tpl: '', tplIdx: '', tplUx: '', context: null, ctxFile: '', pack: { items: [], rev: null }, existing: '(none)', module: '', clar: [], prompt: '', paste: '', res: null, ack: false, answers: {},
  notice: '', error: '', saved: null };

const names = async (ctx, dir) => (await ctx.fs.list(ctx.state.sia, dir).catch(() => [])).map(x => x.name);
const items = () => S.nonTechForModule(J.pack, J.module);

async function load(ctx) {
  const { state, fs } = ctx, cfg = state.cfg;
  try {
    J.tpl = S.extractPrompt(await fs.readText(state.sia, 'prompt/sia-journey-prompt.md'));
    J.tplIdx = await fs.readText(state.sia, 'templates/ux-journey-index-template.md');
    J.tplUx = await fs.readText(state.sia, 'templates/ux-summary-template.md');
    const n = await names(ctx, 'packs/PMS');
    const cf = S.latestRevisionFile(n, '01-vision-context', '.yaml'); J.ctxFile = cf || '';
    J.context = cf ? S.parseYaml(await fs.readText(state.sia, 'packs/PMS/' + cf)) : null;
    const pf = S.latestRevisionFile(n, '02-nontech-pack', '.yaml');
    J.pack = pf ? S.readPack(await fs.readText(state.sia, 'packs/PMS/' + pf), 'NT') : { items: [], rev: null };
    J.existing = state.repo ? S.existingIndexText(await fs.readText(state.repo, 'docs/01-ux/ux-journey-index.md').catch(() => '')) : '(none)';
    if (!J.module) { const cnt = {}; for (const i of J.pack.items.filter(x => x.status === 'Confirmed')) cnt[i.module || ''] = (cnt[i.module || ''] || 0) + 1; J.module = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0] || (cfg.modules || [])[0] || 'LMS'; }
    J.loaded = true; J.fileErr = '';
  } catch (e) { J.fileErr = 'The journey files could not be read from the sia folder: ' + e.message; }
}
function resetOutput() { J.prompt = ''; J.paste = ''; J.res = null; J.ack = false; J.saved = null; J.error = ''; }

function buildPrompt(ctx) {
  const cfg = ctx.state.cfg, its = items();
  if (!its.length) throw new Error('There are no confirmed business requirements for ' + J.module + ' yet. Confirm some in Expectations first.');
  const c = S.contextSummary(J.context);
  const f = S.fill(J.tpl, { PROJECT_NAME: cfg.project_name, PRJ: cfg.prj, MODULE: J.module, AUTHOR: cfg.author, DATE: S.today(), PERSONAS_AND_FEATURES: c.PERSONAS + '\n' + c.FEATURES, NONTECH_ITEMS: S.nonTechText(its, J.clar),
    EXISTING_INDEX: J.existing, JOURNEY_INDEX_TEMPLATE: J.tplIdx, UX_SUMMARY_TEMPLATE: J.tplUx });
  J.prompt = f.text; J.paste = ''; J.res = null; J.error = f.missing.length ? 'Unfilled placeholders: ' + f.missing.join(', ') : '';
}
function readAnswer() {
  J.error = '';
  const r = S.parseAnswer(J.paste, 'sia-journeys'); if (!r.ok) { J.error = r.error; return false; }
  const x = S.readJourneys(r.data, items()); if (!x.ok) { J.error = x.error; return false; }
  x.text = JSON.stringify(r.data); x.tool = TOOL.test(J.paste.replace(/```sia-journeys|```/g, '')); J.res = x; J.ack = false; J.prompt = '';
  J.notice = `${x.journeys.length} journey(s) and ${x.screens.length} screen(s) read.`; return true;
}

async function save(ctx) {
  const { state, fs } = ctx, cfg = state.cfg, run = state.runs.find(r => r.id === state.runId), R = J.res;
  if (!run) throw new Error('Choose an active run first.');
  if (R.blocking) throw new Error('Fix the problems listed above first; ask again with the corrections.');
  if (R.uncovered.length && !J.ack) throw new Error('Some requirements are not covered by any journey. Tick the box to say you have seen them.');
  const mod = J.module, dir = `runs/${run.id}/docs/01-ux`, nm = await names(ctx, dir);
  const cIdx = `${cfg.prj}-UXJ-${mod}`, cUx = `${cfg.prj}-UXS-${mod}`, rIdx = S.nextRevision(nm, cIdx), rUx = S.nextRevision(nm, cUx);
  const o = { prj: cfg.prj, module: mod, author: cfg.author, date: S.today(), journeys: R.journeys, screens: R.screens, questions: R.questions };
  const fm = (code, mc) => S.frontMatter({ code, type: 'Other', stage: 1, module: mod, author: cfg.author, reviewers: REVIEWERS, version: '1.0', status: 'Draft', run: run.id });
  await fs.writeNew(state.sia, `${dir}/${rIdx.file}`, fm(cIdx) + '\n' + S.journeyIndexMd({ ...o, rev: rIdx.rev, summaryFile: rUx.file }));
  await fs.writeNew(state.sia, `${dir}/${rUx.file}`, fm(cUx) + '\n' + S.uxSummariesMd({ ...o, rev: rUx.rev }));
  const all = [...new Set([...R.journeys, ...R.screens].flatMap(e => e.covers))].sort(), links = S.journeyLinks(R.journeys, R.screens);
  const { id, error, ...rest } = run, docs = (rest.documents || []).slice();
  const put = (code, file, rev, sections) => {
    let d = docs.find(x => x.code === code); if (!d) { d = { code, type: 'Other', path: '', master_path: null, chunks: [] }; docs.push(d); }
    d.path = `sia/${dir}/${file}`; d.links = links;
    d.chunks = [{ id: 'A', sections, reviewers: REVIEWERS, status: 'Draft', rev: rev.n, uses: all }];
  };
  put(cIdx, rIdx.file, rIdx, `Journey index (${R.journeys.length} journeys, ${R.screens.length} screens)`); put(cUx, rUx.file, rUx, `UX summaries (${R.screens.length} screens)`);
  await fs.writeRunFile(state.sia, run.id, { ...rest, run: run.id, documents: docs });
  const pn = await names(ctx, 'packs/PMS'), pr = S.nextRevision(pn, '03-journeys-' + mod.toLowerCase(), '.yaml');
  await fs.writeNew(state.sia, 'packs/PMS/' + pr.file, S.toYaml({ saved: S.today(), run: run.id, module: mod, requirements_used: items().map(i => i.id), uncovered: R.uncovered, journeys: R.journeys, screens: R.screens, questions: R.questions }));
  await fs.appendLine(state.sia, 'events.log', S.eventLine({ agent: 'Journeys', stage: 1, artifact: cIdx, outcome: `Journey draft saved in ${run.id} (${rIdx.file}, ${rUx.file}; ${R.journeys.length} journeys, ${R.screens.length} screens, ${R.uncovered.length} requirement(s) not covered, ${R.questions.length} question(s))` }));
  J.saved = { idx: `sia/${dir}/${rIdx.file}`, ux: `sia/${dir}/${rUx.file}`, run: run.id };
}

const list = a => a.length ? esc(a.join(', ')) : '—';
function inputsView(ctx) {
  const its = items(), mods = ctx.state.cfg.modules || [J.module], c = J.context;
  return `<div class="card"><h3>Inputs</h3>
    <div class="act2"><label class="small muted">Module <select data-j="module">${mods.map(m => `<option ${m === J.module ? 'selected' : ''}>${esc(m)}</option>`).join('')}</select></label></div>
    <p class="small muted pad">${c ? `Vision context ${esc(J.ctxFile)}: ${(c.personas || []).length} persona(s), ${(c.features || []).length} feature(s).` : 'No Vision context yet; personas and features will be missing from the prompt.'}
      Business requirements are read from ${J.pack.rev ? 'nontech-pack r' + esc(J.pack.rev) : 'no pack yet'}. Only confirmed items for ${esc(J.module)} are used.</p>
    ${its.length ? `<table><thead><tr><th>Id</th><th>Requirement</th><th>Persona</th><th>Feature</th></tr></thead><tbody>${its.map(i => `<tr><td>${esc(i.id)}</td><td>${esc(i.statement)}</td><td>${list(i.persona || [])}</td><td>${esc(i.feature || '')}</td></tr>`).join('')}</tbody></table>`
      : `<div class="err">No confirmed business requirements for ${esc(J.module)}. Confirm some in <a href="#/expectations/playback">Expectations</a> first.</div>`}
    ${J.clar.length ? `<div class="small muted pad">Answers added so far: ${esc(J.clar.join(' | '))}</div>` : ''}
    <div class="small muted pad">Journeys and screens already approved elsewhere (for naming and numbering only): ${J.existing === '(none)' ? 'none found' : J.existing.split('\n').length + ' entries from the approved UX index'}.</div>
    <div class="pad"><button class="primary" data-j="build" ${its.length ? '' : 'disabled'}>Build the prompt</button></div></div>`;
}
function promptView() {
  if (!J.prompt) return `<div class="card"><p class="muted">No prompt yet. Choose the module and build it in <a href="#/journeys/inputs">Inputs</a>.${J.res ? ' The last answer is in <a href="#/journeys/draft">Draft and save</a>.' : ''}</p></div>`;
  return `<div class="card"><h3>Journey prompt for ${esc(J.module)}</h3><p class="small muted">1. Copy this. 2. Paste it into your assistant of choice and run it. 3. Paste the whole answer back below.</p>
    <textarea readonly rows="8" id="pr" aria-label="Prompt">${esc(J.prompt)}</textarea><div class="pad"><button data-j="copy">Copy prompt</button> <span id="cpmsg" class="small muted"></span></div>
    <h3 class="pad">Paste the answer here</h3><textarea data-j="paste" rows="8" aria-label="Pasted answer">${esc(J.paste)}</textarea>
    <div class="pad"><button class="primary" data-j="read" ${J.paste.trim() ? '' : 'disabled'}>Read the answer</button></div></div>`;
}
function issueLines(R) {
  const I = R.issues, L = [];
  if (I.badIds.length) L.push(`Ids that do not follow the numbering (UJ-MOD-NN, SCR-MOD-NN): ${I.badIds.join(', ')}.`);
  if (I.duplicates.length) L.push(`Ids used more than once: ${I.duplicates.join(', ')}.`);
  if (I.noCovers.length) L.push(`No requirement id in covers: ${I.noCovers.join(', ')}. Every journey and screen must trace to a confirmed requirement.`);
  if (I.unknownCovers.length) L.push(`Requirement ids that are not confirmed items for ${J.module}: ${I.unknownCovers.join('; ')}.`);
  if (I.missingScreens.length) L.push(`Journeys point to screens that were not described: ${I.missingScreens.join('; ')}.`);
  return L;
}
function draftView(ctx) {
  if (!J.res) return `<div class="card"><p class="muted">No answer read yet. Build the prompt in <a href="#/journeys/inputs">Inputs</a> and paste the answer in <a href="#/journeys/prompt">Prompt and answer</a>.</p></div>`;
  const R = J.res, L = issueLines(R), run = ctx.state.runs.some(r => r.id === ctx.state.runId);
  const byId = Object.fromEntries(items().map(i => [i.id, i]));
  const jt = R.journeys.map(j => `<tr><td>${esc(j.id)}</td><td>${esc(j.name)}</td><td>${esc(j.actor)}</td><td>${esc(j.trigger)}</td><td>${j.screens.length ? esc(j.screens.join(' → ')) : 'n/a (backend)'}</td><td>${esc(j.outcome)}</td><td class="small muted">${list(j.covers)}</td></tr>`).join('');
  const st = R.screens.map(x => `<details class="pad"><summary><b>${esc(x.id)}</b> ${esc(x.name)} <span class="small muted">${esc(x.roles.join(', '))} · covers ${list(x.covers)}</span></summary>
      <div class="small">${esc(x.purpose)}</div>
      ${x.fields.length ? `<div class="small muted pad">Fields: ${x.fields.map(f => `${esc(f.f)} (${esc(f.ctl)}${f.req ? ', required' : ''}${f.src ? ', ' + esc(f.src) : ''})`).join('; ')}</div>` : ''}
      ${x.actions.length ? `<div class="small muted">Actions: ${x.actions.map(a => `${esc(a.a)} by ${esc(a.who)}: ${esc(a.res)}${a.st ? ' [' + esc(a.st) + ']' : ''}`).join('; ')}</div>` : ''}
      ${x.rules.length ? `<div class="small muted">Rules: ${x.rules.map(esc).join('; ')}</div>` : ''}</details>`).join('');
  const qs = R.questions.map((q, k) => `<div class="pad"><b>${esc(q.question)}</b> <span class="small muted">${esc(q.about)}</span><textarea data-j="ans" data-k="${k}" rows="2" aria-label="Answer">${esc(J.answers[q.id + k] == null ? q.recommended : J.answers[q.id + k])}</textarea></div>`).join('');
  return `<div class="card"><h3>Journeys (${R.journeys.length})</h3>${R.journeys.length ? `<table><thead><tr><th>Id</th><th>Journey</th><th>Actor</th><th>Trigger</th><th>Screens</th><th>Outcome</th><th>Covers</th></tr></thead><tbody>${jt}</tbody></table>` : ''}</div>
    <div class="card"><h3>Screens (${R.screens.length})</h3>${st || '<p class="muted">No screens described.</p>'}</div>
    <div class="card"><h3>Checks</h3>
      ${L.length ? L.map(l => `<div class="err">${esc(l)}</div>`).join('') : '<div class="small">✓ Every journey and screen traces to a confirmed requirement, and every screen a journey points to is described.</div>'}
      ${R.issues.orphanScreens.length ? `<div class="small muted">Screens no journey uses: ${esc(R.issues.orphanScreens.join(', '))}.</div>` : ''}
      ${R.uncovered.length ? `<div class="err"><b>Not covered by any journey (${R.uncovered.length}):</b><ul>${R.uncovered.map(id => `<li>${esc(id)} ${esc((byId[id] || {}).statement || '')}</li>`).join('')}</ul>
        <label><input type="checkbox" data-j="ack" ${J.ack ? 'checked' : ''}> I have seen these and want to save the draft anyway</label></div>` : '<div class="small">✓ Every confirmed requirement is covered by at least one journey or screen.</div>'}
      ${R.tool ? '<div class="err">The answer seems to mention an AI tool or prompt. Customer-facing documents must not (PR-03). Check the wording.</div>' : ''}</div>
    ${qs ? `<div class="card"><h3>Questions for the Product owner</h3><p class="small muted">The recommended answer is filled in. Keep it, change it, or clear it to skip. They go to the Product owner before the draft is validated.</p>${qs}<div class="pad"><button data-j="answers">Add my answers and ask again</button></div></div>` : ''}
    <div class="card"><h3>Save</h3><p class="small muted">Two documents are saved as new revisions in the sandbox of ${esc(ctx.state.runId || 'the active run')}: the journey index and the UX summaries. Each is one review chunk for the ${esc(REVIEWERS.join(' and '))}.</p>
      <div class="act2"><button class="primary" data-j="save" ${run ? '' : 'disabled'}>Save draft in ${esc(ctx.state.runId || 'a run')}</button></div>
      ${run ? '' : '<div class="err">There is no active run. <a href="#/runs">Start one under Runs</a>.</div>'}</div>
    ${J.saved ? `<div class="card ok2"><b>Draft saved.</b> ${esc(J.saved.idx)} and ${esc(J.saved.ux)}. See <a href="#/runs/${esc(J.saved.run)}">${esc(J.saved.run)}</a>.</div>` : ''}`;
}
function view(el, arg, ctx) {
  if (!ctx.state.sia || !ctx.state.cfg) { el.innerHTML = `<div class="card"><h2>3. Journeys</h2><p class="muted">Connect the sia folder in <a href="#/">Setup</a> first.</p></div>`; return; }
  const sec = ['inputs', 'prompt', 'draft'].includes(arg) ? arg : 'inputs';
  const draw = () => {
    el.innerHTML = `<h1>3. Journeys</h1><p class="sub">From confirmed business requirements to journeys, screens and UX summaries. Everything is checked against the requirement ids before you can save.</p>
      ${J.notice ? `<div class="small muted pad" role="status">${esc(J.notice)}</div>` : ''}${J.error ? `<div class="err" role="alert">${esc(J.error)}</div>` : ''}
      ${sec === 'inputs' ? inputsView(ctx) : sec === 'prompt' ? promptView() : draftView(ctx)}`;
  };
  const guard = async fn => { J.error = ''; try { await fn(); } catch (e) { J.error = e.message; } draw(); };
  el.onclick = e => {
    const b = e.target.closest('[data-j]'); if (!b || /^(SELECT|TEXTAREA|INPUT)$/.test(b.tagName)) return; const a = b.dataset.j;
    if (a === 'build') { try { buildPrompt(ctx); } catch (x) { J.error = x.message; return draw(); } return S.go('journeys/prompt'); }
    if (a === 'copy') { const t = document.getElementById('pr'); t.select(); (navigator.clipboard ? navigator.clipboard.writeText(J.prompt) : Promise.reject()).catch(() => document.execCommand('copy')).finally(() => { const m = document.getElementById('cpmsg'); if (m) m.textContent = 'Copied.'; }); return; }
    if (a === 'read') return readAnswer() ? S.go('journeys/draft') : draw();
    if (a === 'answers') { const add = J.res.questions.map((q, i) => { const v = (J.answers[q.id + i] == null ? q.recommended : J.answers[q.id + i]).trim(); return v ? `Q: ${q.question} A: ${v}` : ''; }).filter(Boolean); J.clar.push(...add); J.notice = 'Your answers were added. The prompt has been rebuilt; run it again.'; J.answers = {}; try { buildPrompt(ctx); } catch (x) { J.error = x.message; return draw(); } return S.go('journeys/prompt'); }
    if (a === 'save') return guard(async () => { await save(ctx); J.notice = 'Draft saved.'; await ctx.refresh(); });
  };
  el.oninput = e => { const t = e.target, a = t.dataset.j; if (!a) return;
    if (a === 'paste') { J.paste = t.value; const r = el.querySelector('[data-j=read]'); if (r) r.disabled = !t.value.trim(); } else if (a === 'ans') { const q = J.res.questions[+t.dataset.k]; J.answers[q.id + t.dataset.k] = t.value; } };
  el.onchange = e => { const t = e.target, a = t.dataset.j;
    if (a === 'module') { J.module = t.value; J.clar = []; J.answers = {}; resetOutput(); J.notice = ''; draw(); } else if (a === 'ack') J.ack = t.checked; };
  if (J.loaded && sec === 'inputs') load(ctx).then(draw);
  else if (!J.loaded) load(ctx).then(() => { if (J.fileErr) el.innerHTML = `<div class="card"><div class="err">${esc(J.fileErr)}</div></div>`; else draw(); }); else draw();
}
S.views = S.views || {};
S.views.journeys = view;
})();
