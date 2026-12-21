/* SIA screen 1 – Vision canvas: guided questions, volume table, prompts (manual mode), draft saved as a sandbox revision. */
(function () {
'use strict';
const S = window.SIA;
const CHUNKS = [
  { id: 'A', sections: '§1–§4', reviewers: ['Sponsor', 'Product owner'] },
  { id: 'B', sections: '§5–§7', reviewers: ['Sponsor', 'Product owner'] },
  { id: 'C', sections: '§8–§9', reviewers: ['Product owner'] },
  { id: 'D', sections: '§10', reviewers: ['Product owner', 'Enterprise architect'] },
  { id: 'E', sections: '§11–§16', reviewers: ['Product owner', 'Enterprise architect'] }
];
const VOLS = [['VOL-01', 'Registered users'], ['VOL-02', 'Concurrent users'], ['VOL-03', 'Customer base served'], ['VOL-04', 'Products / services count'],
  ['VOL-05', 'Transactions per day'], ['VOL-06', 'Transactions per week'], ['VOL-07', 'Transactions per month']];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtDate = () => { const d = new Date(); return `${String(d.getDate()).padStart(2, '0')}-${MON[d.getMonth()]}-${d.getFullYear()}`; };
const TOOLWORDS = { test: t => !!S.toolHits(t) };

const V = { loaded: false, files: null, fileErr: '', i: 0, phase: 'canvas', runId: '', answers: {}, growth: 15,
  vol: VOLS.map(([id, type]) => ({ id, type, who: '', normal: '', peak: '', period: '', source: 'user' })),
  gaps: {}, mode: '', prompt: '', paste: '', gapQs: null, doc: null, notice: '', error: '', saved: null };

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const seq = () => { const out = []; for (const st of V.files.canvas.steps) for (const q of st.questions) { out.push({ q, st }); if (q.id === 'Q17') out.push({ vol: true, st, q: { id: 'VOL', ask: 'Now put your numbers in the table.' } }); } return out; };
const allQs = () => V.files.canvas.steps.flatMap(s => s.questions);
const missingRequired = () => allQs().filter(q => q.required && !String(V.answers[q.id] || '').trim() && !(q.id === 'Q13' && V.vol.some(r => r.id === 'VOL-01' && r.normal !== '')));

async function load(ctx) {
  const { state, fs } = ctx;
  try {
    const [c, t, p] = await Promise.all([fs.readText(state.sia, 'prompt/sia-vision-canvas-questions.yaml'), fs.readText(state.sia, 'templates/vision-objective-template.md'), fs.readText(state.sia, 'prompt/sia-vision-prompt.md')]);
    V.files = { canvas: S.parseYaml(c), template: t, prompt: S.extractPrompt(p) };
    V.growth = V.files.canvas.growth_default_pct || 15;
    const names = (await fs.list(state.sia, 'packs/PMS').catch(() => [])).map(x => x.name);
    const latest = S.latestRevisionFile(names, '01-vision-answers', '.yaml');
    if (latest) {
      const y = S.parseYaml(await fs.readText(state.sia, 'packs/PMS/' + latest)) || {};
      V.answers = Object.fromEntries(Object.entries(y.answers || {}).map(([k, v]) => [k, v == null ? '' : String(v)]));
      if (Array.isArray(y.volumes) && y.volumes.length) V.vol = y.volumes.map(r => ({ id: r.id, type: r.type || '', who: r.who || '', normal: r.normal == null ? '' : String(r.normal), peak: r.peak == null ? '' : String(r.peak), period: r.period || '', source: r.source || 'user' }));
      if (y.growth_pct != null) V.growth = Number(y.growth_pct);
      V.gaps = y.gap_answers || {};
      V.notice = `Your earlier answers (${latest}) were loaded.`;
    }
    V.loaded = true; V.fileErr = '';
  } catch (e) { V.fileErr = 'The vision files could not be read from the sia folder: ' + e.message; }
}

function runPicker(ctx) {
  V.runId = ctx.state.runId || '';
  if (!V.runId) return `<div class="err">There is no active run yet. <a href="#/runs">Start one under Runs</a> before saving a draft. You can still answer the questions.</div>`;
  return `<div class="small muted">Saving into <b>${esc(V.runId)}</b> (change the active run in the left panel).</div>`;
}

/* ---------- canvas ---------- */
function volGrid() {
  const rows = V.vol.map((r, k) => `<tr><td>${esc(r.id)}</td><td><input data-v="vol" data-k="${k}" data-f="type" value="${esc(r.type)}"></td><td><input data-v="vol" data-k="${k}" data-f="who" value="${esc(r.who)}" placeholder="who / what"></td>
    <td><input data-v="vol" data-k="${k}" data-f="normal" type="number" min="0" value="${esc(r.normal)}"></td><td><input data-v="vol" data-k="${k}" data-f="peak" type="number" min="0" value="${esc(r.peak)}"></td>
    <td><input data-v="vol" data-k="${k}" data-f="period" value="${esc(r.period)}" placeholder="e.g. month-end"></td><td><button data-v="delrow" data-k="${k}" aria-label="Remove ${esc(r.id)}">✕</button></td></tr>`).join('');
  const pv = V.vol.filter(r => r.normal !== '').slice(0, 3).map(r => `${esc(r.type)}: ${S.projection(r.normal, V.growth, 5).join(' → ')}`).join(' · ');
  return `<p class="muted">Rough figures are fine. Leave a row empty if it does not apply. These numbers are used exactly as you type them.</p>
    <table class="vol"><thead><tr><th>Id</th><th>What</th><th>Who / which</th><th>Year 1 normal</th><th>Year 1 busiest</th><th>When is it busiest?</th><th></th></tr></thead><tbody>${rows}</tbody></table>
    <div class="pad"><button data-v="addrow">Add a row</button> &nbsp; Growth per year <input data-v="growth" type="number" min="0" max="500" value="${esc(V.growth)}" style="width:5em"> %</div>
    ${pv ? `<div class="small muted pad">Five-year view at ${esc(V.growth)}% a year: ${pv}</div>` : ''}`;
}
function canvasView(ctx) {
  const s = seq(), it = s[V.i], total = s.length, n = V.i + 1;
  const stepNo = V.files.canvas.steps.findIndex(x => x.id === it.st.id) + 1;
  const q = it.q, val = V.answers[q.id] || '';
  const body = it.vol ? volGrid() : `${q.example ? `<p class="muted">For example: ${esc(q.example)}</p>` : ''}
    <textarea data-v="ans" data-q="${esc(q.id)}" rows="${q.repeatable ? 5 : 3}" placeholder="${esc(q.default ? 'Default: ' + q.default : '')}" aria-label="${esc(q.ask)}">${esc(val)}</textarea>
    ${q.repeatable ? '<div class="small muted">One item per line is fine.</div>' : ''}${q.default ? `<div class="small muted">If you have no view, leave this empty and the default is used: ${esc(q.default)}.</div>` : ''}`;
  const stepper = `<ol class="stepper" aria-label="Vision canvas steps">${V.files.canvas.steps.map((st, k) => {
    const cur = k + 1 === stepNo, done = st.questions.some(x => String(V.answers[x.id] || '').trim() !== '');
    return `<li><button type="button" data-v="goto" data-q="${esc(st.questions[0].id)}" class="stp${cur ? ' cur' : ''}${done ? ' done' : ''}"${cur ? ' aria-current="step"' : ''} title="${esc(st.title)}${done ? ' (has answers)' : ''}"><span class="num">${done && !cur ? '✓' : k + 1}</span><span class="nm">${esc(st.title)}</span></button></li>`;
  }).join('')}</ol>`;
  return `<div class="card">${stepper}<div class="small muted">Step ${stepNo} of ${V.files.canvas.steps.length} · ${esc(it.st.title)} · ${n} of ${total}</div><progress value="${n}" max="${total}" style="width:100%"></progress>
    ${it.st.note && !it.vol ? `<p class="small muted">${esc(it.st.note)}</p>` : ''}
    <h2>${esc(q.ask)}${q.required ? ' <span class="small muted">(needed)</span>' : ''}</h2>${body}
    <div class="pad act2"><button data-v="back" ${V.i === 0 ? 'disabled' : ''}>Back</button>
      ${q.allow_not_applicable ? '<button data-v="na">Not applicable</button>' : ''}
      <button class="primary" data-v="next">${n === total ? 'Review my answers' : 'Next'}</button> <button data-v="review">Go to review</button></div></div>`;
}

/* ---------- prompts and draft ---------- */
function answersYaml() { const o = {}; for (const q of allQs()) { const v = String(V.answers[q.id] || '').trim(); if (v) o[q.id] = v; } return Object.keys(o).length ? S.toYaml(o).trim() : '(none)'; }
function gapYaml() { return Object.keys(V.gaps).length ? S.toYaml(V.gaps).trim() : '(none)'; }
async function buildPrompt(ctx, mode) {
  const { state, fs } = ctx, cfg = state.cfg, run = state.runs.find(r => r.id === V.runId);
  const names = run ? (await fs.list(state.sia, `runs/${run.id}/docs/00-vision`).catch(() => [])).map(x => x.name) : [];
  const f = S.fill(V.files.prompt, { PROJECT_NAME: cfg.project_name, PRJ: cfg.prj, DOMAIN_CONTEXT: ctx.domainText(), AUTHOR: cfg.author, DATE: fmtDate(), MODE: mode, VISION_ANSWERS_YAML: answersYaml(),
    GROWTH_PCT: V.growth, VOLUME_TABLE: S.volumeTables(V.vol, V.growth, cfg.projection_years || 5), GAP_ANSWERS_YAML: gapYaml(), TEMPLATE_TEXT: V.files.template,
    REVISION: S.nextRevision(names, `${cfg.prj}-VISION-001`).rev });
  V.mode = mode; V.prompt = f.text; V.paste = ''; V.gapQs = null; V.doc = null; V.error = f.missing.length ? 'Unfilled placeholders: ' + f.missing.join(', ') : '';
}
function readAnswer() {
  V.error = '';
  if (V.mode === 'GAPS') {
    const r = S.parseAnswer(V.paste, 'sia-gaps');
    if (!r.ok) { V.error = r.error; return; }
    const qs = (r.data && r.data.questions) || [];
    V.gapQs = qs.slice(0, 4).map(g => ({ id: g.id, section: g.section, question: g.question, why: g.why, answer: g.recommended == null ? '' : String(g.recommended) }));
    V.notice = qs.length ? '' : 'No questions came back. You can draft now.';
  } else {
    const body = S.extractFence(V.paste, 'sia-doc');
    if (body === null || !body.trim()) { V.error = 'The answer has no ```sia-doc block. Paste the whole answer, including the fenced block.'; return; }
    const doc = S.stripFrontMatter(body).trim() + '\n';
    V.doc = { text: doc, missing: S.missingSections(doc), volumes: S.checkVolumes(doc, V.vol.filter(r => r.normal !== '' || r.peak !== '')), tool: TOOLWORDS.test(doc) };
  }
}
async function saveAnswers(ctx) {
  const { state, fs } = ctx, names = (await fs.list(state.sia, 'packs/PMS').catch(() => [])).map(x => x.name), rev = S.nextRevision(names, '01-vision-answers', '.yaml');
  await fs.writeNew(state.sia, 'packs/PMS/' + rev.file, S.toYaml({ saved: S.today(), author: state.cfg.author, growth_pct: V.growth, answers: Object.fromEntries(allQs().map(q => [q.id, V.answers[q.id] || ''])), volumes: V.vol, gap_answers: V.gaps }));
  await fs.appendLine(state.sia, 'events.log', S.eventLine({ agent: 'Vision', stage: 0, artifact: 'vision-answers', outcome: `Vision canvas answers saved (${rev.file})` }));
  return rev.file;
}
async function saveDraft(ctx) {
  const { state, fs } = ctx, cfg = state.cfg, run = state.runs.find(r => r.id === V.runId);
  if (!run) throw new Error('Choose an active run first.');
  const code = `${cfg.prj}-VISION-001`, dirPath = `runs/${run.id}/docs/00-vision`;
  const names = (await fs.list(state.sia, dirPath).catch(() => [])).map(x => x.name), rev = S.nextRevision(names, code);
  const fm = S.frontMatter({ code, type: 'Vision', stage: 0, author: cfg.author, reviewers: ['Sponsor', 'Product owner', 'Enterprise architect'], version: '1.0', status: 'Draft', run: run.id });
  await fs.writeNew(state.sia, `${dirPath}/${rev.file}`, fm + '\n' + V.doc.text);
  const { id, error, ...rest } = run, docs = (rest.documents || []).slice();
  let d = docs.find(x => x.code === code); if (!d) { d = { code, type: 'Vision', path: '', master_path: null, chunks: [] }; docs.push(d); }
  d.path = `sia/${dirPath}/${rev.file}`; d.chunks = CHUNKS.map(c => ({ id: c.id, sections: c.sections, reviewers: c.reviewers, status: 'Draft', rev: rev.n }));
  await fs.writeRunFile(state.sia, run.id, { ...rest, run: run.id, documents: docs });
  const pn = (await fs.list(state.sia, 'packs/PMS').catch(() => [])).map(x => x.name), pr = S.nextRevision(pn, '01-vision-context', '.yaml');
  await fs.writeNew(state.sia, 'packs/PMS/' + pr.file, S.toYaml({ source: d.path, run: run.id, ...S.visionContext(V.doc.text) }));
  await fs.appendLine(state.sia, 'events.log', S.eventLine({ agent: 'Vision', stage: 0, artifact: code, outcome: `Vision draft ${rev.rev} saved in ${run.id} (${CHUNKS.length} review chunks, context ${pr.file})` }));
  return { file: d.path, rev: rev.rev, context: pr.file };
}

function buildView(ctx) {
  const miss = missingRequired(), answered = allQs().filter(q => String(V.answers[q.id] || '').trim()).length;
  const prompt = V.prompt ? `<div class="card"><h3>${V.mode === 'GAPS' ? 'Questions prompt' : 'Draft prompt'}</h3>
    <p class="small muted">1. Copy this. 2. Paste it into your assistant of choice and run it. 3. Paste the whole answer back below.</p>
    <textarea readonly rows="8" id="pr" aria-label="Prompt">${esc(V.prompt)}</textarea>
    <div class="pad"><button data-v="copy">Copy prompt</button> <span id="cpmsg" class="small muted"></span></div>
    <h3 class="pad">Paste the answer here</h3><textarea data-v="paste" rows="8" aria-label="Pasted answer">${esc(V.paste)}</textarea>
    <div class="pad"><button class="primary" data-v="read" ${V.paste.trim() ? '' : 'disabled'}>Read the answer</button></div></div>` : '';
  const gaps = V.gapQs && V.gapQs.length ? `<div class="card"><h3>A few questions back</h3><p class="small muted">The recommended answer is filled in. Keep it, change it, or clear it to skip.</p>
    ${V.gapQs.map((g, k) => `<div class="pad"><b>${esc(g.question)}</b> <span class="small muted">${esc(g.section || '')}${g.why ? ' · ' + esc(g.why) : ''}</span><textarea data-v="gap" data-k="${k}" rows="2">${esc(g.answer)}</textarea></div>`).join('')}
    <div class="pad"><button class="primary" data-v="usegaps">Use these answers</button></div></div>` : '';
  const dr = V.doc ? `<div class="card"><h3>Draft received</h3>
    ${V.doc.missing.length ? `<div class="err">Sections missing from the draft: ${V.doc.missing.join(', ')}.</div>` : '<div class="small">✓ All 16 sections are present.</div>'}
    ${V.doc.volumes.length ? `<div class="err">These volumes differ from the numbers you gave: ${V.doc.volumes.join(', ')}. The draft must copy them exactly.</div>` : '<div class="small">✓ The volume numbers match what you entered.</div>'}
    ${V.doc.tool ? '<div class="err">The draft seems to mention an AI tool or prompt. Customer-facing documents must not (PR-03). Check the wording.</div>' : ''}
    <details class="pad"><summary>Preview the draft (${V.doc.text.length} characters)</summary><pre class="pre">${esc(V.doc.text)}</pre></details>
    <div class="pad"><button class="primary" data-v="savedraft" ${ctx.state.runs.some(r => r.id === V.runId) ? '' : 'disabled'}>Save draft in ${esc(V.runId || 'a run')}</button></div></div>` : '';
  const saved = V.saved ? `<div class="card ok2"><b>Draft saved.</b> ${esc(V.saved.file)} (revision ${esc(V.saved.rev)}). Its five review chunks are in <a href="#/run/${esc(V.runId)}">${esc(V.runId)}</a>; the context for the translator is in ${esc(V.saved.context)}.</div>` : '';
  return `<div class="card"><h2>Review and build</h2>
    <p>${answered} of ${allQs().length} questions answered. ${miss.length ? `Still needed: ${miss.map(q => `<a href="#" data-v="goto" data-q="${q.id}">${q.id}</a>`).join(', ')}.` : '<span class="badge b-ok">✓ Everything needed is answered</span>'}</p>
    <div class="act2"><button data-v="edit">Back to the questions</button> <button data-v="saveans">Save my answers</button>
      <button data-v="gaps">1. Ask me what is missing</button> <button class="primary" data-v="draft" ${miss.length ? 'disabled' : ''}>2. Write the draft</button></div>
    <div class="small muted pad">${Object.keys(V.gaps).length} earlier gap answer(s) will be included. You can ask for gaps more than once.</div>
    ${V.error ? `<div class="err" role="alert">${esc(V.error)}</div>` : ''}</div>${prompt}${gaps}${dr}${saved}`;
}

function view(el, arg, ctx) {
  if (!ctx.state.sia || !ctx.state.cfg) { el.innerHTML = `<div class="card"><h2>1. Vision canvas</h2><p class="muted">Connect the sia folder in <a href="#/setup">Setup</a> first.</p></div>`; return; }
  if (arg === 'canvas' || arg === 'build') V.phase = arg;
  const setPhase = p => { V.phase = p; S.go('vision/' + p); };
  const draw = () => {
    el.innerHTML = `<h1>1. Vision canvas</h1><p class="sub">Answer in your own words. No technical knowledge needed.</p>${V.notice ? `<div class="small muted pad">${esc(V.notice)}</div>` : ''}${runPicker(ctx)}${V.phase === 'canvas' ? canvasView(ctx) : buildView(ctx)}`;
  };
  const guard = async fn => { V.error = ''; try { await fn(); } catch (e) { V.error = e.message; } draw(); };
  const go = () => { if (!V.loaded) return load(ctx).then(() => { if (V.fileErr) el.innerHTML = `<div class="card"><div class="err">${esc(V.fileErr)}</div></div>`; else draw(); }); draw(); };
  el.onclick = e => {
    const b = e.target.closest('[data-v]'); if (!b || b.tagName === 'SELECT' || b.tagName === 'TEXTAREA' || b.tagName === 'INPUT') return;
    const a = b.dataset.v, k = +b.dataset.k;
    if (a === 'goto') { e.preventDefault(); const n = seq().findIndex(x => x.q.id === b.dataset.q); V.i = Math.max(0, n); return setPhase('canvas'); }
    if (a === 'next') { if (V.i >= seq().length - 1) return setPhase('build'); V.i++; return draw(); }
    if (a === 'back') { V.i = Math.max(0, V.i - 1); return draw(); }
    if (a === 'review') return setPhase('build');
    if (a === 'edit') return setPhase('canvas');
    if (a === 'na') { V.answers[seq()[V.i].q.id] = 'Not applicable'; V.i = Math.min(V.i + 1, seq().length - 1); return draw(); }
    if (a === 'addrow') { V.vol.push({ id: S.nextId('VOL-', V.vol.map(r => r.id), 2), type: '', who: '', normal: '', peak: '', period: '', source: 'user' }); return draw(); }
    if (a === 'delrow') { V.vol.splice(k, 1); return draw(); }
    if (a === 'copy') { const t = $('pr'); t.select(); (navigator.clipboard ? navigator.clipboard.writeText(V.prompt) : Promise.reject()).catch(() => document.execCommand('copy')).finally(() => { const m = document.getElementById('cpmsg'); if (m) m.textContent = 'Copied.'; }); return; }
    if (a === 'saveans') return guard(async () => { V.notice = 'Answers saved as ' + await saveAnswers(ctx) + '.'; await ctx.refresh(); });
    if (a === 'gaps') return guard(() => buildPrompt(ctx, 'GAPS'));
    if (a === 'draft') return guard(() => buildPrompt(ctx, 'DRAFT'));
    if (a === 'read') { readAnswer(); return draw(); }
    if (a === 'usegaps') { V.gapQs.forEach(g => { if (g.answer.trim()) V.gaps[g.id + '_' + (Object.keys(V.gaps).length + 1)] = { section: g.section || '', question: g.question, answer: g.answer.trim() }; }); V.notice = `${V.gapQs.length} answer(s) added. Ask again for more gaps, or write the draft.`; V.gapQs = null; V.prompt = ''; return draw(); }
    if (a === 'savedraft') return guard(async () => { V.saved = await saveDraft(ctx); V.doc = null; V.prompt = ''; await ctx.refresh(); });
  };
  const $ = id => document.getElementById(id);
  el.oninput = e => {
    const t = e.target, a = t.dataset.v; if (!a) return;
    if (a === 'ans') V.answers[t.dataset.q] = t.value;
    else if (a === 'vol') V.vol[+t.dataset.k][t.dataset.f] = t.value;
    else if (a === 'growth') V.growth = t.value === '' ? 15 : Number(t.value);
    else if (a === 'paste') { V.paste = t.value; const r = el.querySelector('[data-v=read]'); if (r) r.disabled = !t.value.trim(); }
    else if (a === 'gap') V.gapQs[+t.dataset.k].answer = t.value;
  };
  go();
}
S.views = S.views || {};
S.views.vision = view;
})();
