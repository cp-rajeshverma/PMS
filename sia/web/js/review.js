/* SIA screen 6 – Section review: validate or send back each review chunk, on behalf of a reviewer role. Recorded as person + role. */
(function () {
'use strict';
const S = window.SIA;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const R = { doc: '', show: 'open', text: {}, side: {}, form: {}, notice: '', error: '' };
const key = (d, c) => d.code + '|' + c.id + '|' + c.rev;
const form = (ctx, k) => R.form[k] || (R.form[k] = { role: '', by: (ctx.state.cfg.review_on_behalf_of || {}).person || ctx.state.cfg.author || '', comment: '', ack: false });
const OPEN = ['Draft', 'In-review', 'Rework', 'Needs-regeneration', 'Not started'];

async function loadText(ctx, d, c) {
  const k = key(d, c); if (R.text[k] != null) return;
  const rel = String(d.path).replace(/^sia\//, '');
  const txt = await ctx.fs.readText(ctx.state.sia, rel), parts = S.splitChunks(txt);
  R.text[k] = parts[c.id] ? parts[c.id].text : S.stripFrontMatter ? S.stripFrontMatter(txt) : txt;
  try { const sc = rel.replace(/-r(0\.\d+)\.md$/, '-sources-r$1.yaml'); if (sc !== rel && await ctx.fs.exists(ctx.state.sia, sc)) R.side[k] = ((S.parseYaml(await ctx.fs.readText(ctx.state.sia, sc)).chunks || {})[c.id] || {}).open_items || []; } catch (e) { /* optional */ }
}
function chunkCard(ctx, d, c) {
  const k = key(d, c), f = form(ctx, k), due = S.pendingRoles(c), st = c.status, canAct = ['Draft', 'In-review'].includes(st), open = R.text[k] != null;
  const done = (c.reviews || []).map(r => `<div class="small">${r.decision === 'Validated' ? '✓' : '↺'} ${esc(r.decision)} on behalf of <b>${esc(r.role)}</b> by ${esc(r.by)}, ${esc(r.date)}${r.rev != null ? ` (revision ${esc(r.rev)})` : ''}${r.comment ? `<div class="muted">“${esc(r.comment)}”</div>` : ''}</div>`).join('');
  if (!f.role || !due.includes(f.role)) f.role = due[0] || '';
  const block = st === 'Needs-regeneration' ? `<div class="err">Needs regeneration: ${esc(c.stale_reason || 'a requirement it used has changed')}. Draft it again in the factory.</div>`
    : st === 'Not started' ? '<div class="small muted">Not drafted yet.</div>'
    : st === 'Rework' ? '<div class="small muted">Sent back. Draft a new revision (the factory or the screen that made it); the new revision comes back here as a draft.</div>'
    : st === 'Validated' ? `<div class="small">Validated on behalf of ${esc(c.on_behalf_of || '—')} by ${esc(c.reviewed_by || '—')}.</div>` : '';
  const act = canAct ? `${c.coverage === 'Fail' ? '<div class="err">Coverage does not pass for this chunk, so it cannot be validated yet.</div>' : ''}
    <div class="act2 pad"><label class="small muted">On behalf of <select data-r="role" data-k="${esc(k)}" aria-label="Role">${due.map(x => `<option ${x === f.role ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></label>
      <label class="small muted">Person <input data-r="by" data-k="${esc(k)}" value="${esc(f.by)}" aria-label="Person"></label></div>
    <textarea data-r="comment" data-k="${esc(k)}" rows="2" placeholder="Comment (needed to send back)" aria-label="Comment">${esc(f.comment)}</textarea>
    <label class="small pad"><input type="checkbox" data-r="ack" data-k="${esc(k)}" ${f.ack ? 'checked' : ''}> I have read this chunk and I am reviewing it on behalf of the role above.</label>
    <div class="act2"><button class="primary" data-r="validate" data-d="${esc(d.code)}" data-c="${c.id}" data-k="${esc(k)}" ${f.ack && c.coverage !== 'Fail' ? '' : 'disabled'}>Validate</button>
      <button data-r="send-back" data-d="${esc(d.code)}" data-c="${c.id}" data-k="${esc(k)}" ${f.ack ? '' : 'disabled'}>Send back</button></div>` : '';
  const oi = R.side[k] || [];
  return `<div class="chunk"><b>Chunk ${esc(c.id)} · ${esc(c.sections)}</b> ${ctx.badge(st)}<div class="small muted">Reviewers: ${esc((c.reviewers || []).join(', '))}${due.length && ['Draft', 'In-review'].includes(st) ? ` · still due: ${esc(due.join(', '))}` : ''}</div>
    ${done}${block}
    ${st === 'Not started' ? '' : open ? `<details class="pad" open><summary>Chunk text (${R.text[k].length} characters)</summary>${oi.length ? `<div class="small muted">Open items: ${oi.map(o => esc(o.id + ' ' + o.question)).join(' · ')}</div>` : ''}<pre class="pre">${esc(R.text[k])}</pre></details>` : `<div class="pad"><button data-r="read" data-d="${esc(d.code)}" data-c="${c.id}">Read the chunk</button></div>`}
    ${act}</div>`;
}
function view(el, arg, ctx) {
  if (!ctx.state.sia || !ctx.state.cfg) { el.innerHTML = '<div class="card"><h2>6. Section review</h2><p class="muted">Connect the sia folder in <a href="#/setup">Setup</a> first.</p></div>'; return; }
  const cur = () => ctx.state.runs.find(r => r.id === ctx.state.runId);
  const draw = () => {
    const run = cur();
    if (!run) { el.innerHTML = '<h1>6. Section review</h1><div class="card"><p class="muted">There is no active run. <a href="#/runs">Start one under Runs</a>.</p></div>'; return; }
    const docs = (run.documents || []).filter(d => !R.doc || d.code === R.doc);
    const cnt = (run.documents || []).flatMap(d => d.chunks || []).reduce((m, c) => (m[c.status] = (m[c.status] || 0) + 1, m), {});
    const body = docs.map(d => { const ch = (d.chunks || []).filter(c => R.show === 'all' || OPEN.includes(c.status)); return `<div class="card"><h3>${esc(d.code)} <span class="small muted">${esc(d.type)} · revision ${esc(d.revision || (String(d.path).match(/-r(\d+\.\d+)\.md$/) || [])[1] || '')}</span></h3>
      <div class="small muted">${esc(d.path)}</div>${ch.length ? ch.map(c => chunkCard(ctx, d, c)).join('') : `<div class="small pad">${(d.chunks || []).length && (d.chunks || []).every(c => c.status === 'Validated') ? '✓ Every chunk is validated.' : 'Nothing to review here.'}</div>`}</div>`; }).join('');
    el.innerHTML = `<h1>6. Section review</h1><p class="sub">Validate or send back each review chunk in ${esc(run.id)}. Each action is recorded as a person and the role they review on behalf of. Nothing here changes an official document.</p>
      ${R.notice ? `<div class="small muted pad" role="status">${esc(R.notice)}</div>` : ''}${R.error ? `<div class="err" role="alert">${esc(R.error)}</div>` : ''}
      <div class="card"><div class="act2"><label class="small muted">Document <select data-r="doc"><option value="">All</option>${(run.documents || []).map(d => `<option ${d.code === R.doc ? 'selected' : ''}>${esc(d.code)}</option>`).join('')}</select></label>
        <label class="small muted"><input type="checkbox" data-r="show" ${R.show === 'all' ? 'checked' : ''}> show validated chunks</label>
        <span class="small muted">${Object.entries(cnt).map(([k, v]) => `${v} ${esc(k)}`).join(' · ')}</span></div></div>${body}`;
  };
  const guard = async fn => { R.error = ''; try { await fn(); } catch (e) { R.error = e.message; } draw(); };
  el.onclick = e => { const b = e.target.closest('[data-r]'); if (!b || /^(SELECT|TEXTAREA|INPUT)$/.test(b.tagName)) return; const run = cur(), a = b.dataset.r, d = run && run.documents.find(x => x.code === b.dataset.d), c = d && d.chunks.find(x => x.id === b.dataset.c);
    if (a === 'read') return guard(() => loadText(ctx, d, c));
    if (a === 'validate' || a === 'send-back') return guard(async () => {
      const f = R.form[b.dataset.k], r = S.applyReview(run, { doc: d.code, chunk: c.id, role: f.role, decision: a, by: f.by, comment: f.comment }); if (r.error) throw new Error(r.error);
      const { id, error, ...rest } = r.run;
      await ctx.fs.writeRunFile(ctx.state.sia, run.id, { ...rest, run: run.id });
      const word = a === 'validate' ? 'validated' : 'sent back';
      await ctx.fs.appendLine(ctx.state.sia, 'events.log', S.eventLine({ agent: 'Review', stage: r.stage, artifact: d.code, outcome: `Chunk ${c.id} ${word} on behalf of ${f.role} by ${f.by} in ${run.id} (revision ${c.rev}${r.status === 'Validated' ? '; chunk validated' : r.status === 'In-review' ? '; still due: ' + r.left.join(', ') : '; reason: ' + f.comment.trim()})` }));
      delete R.form[b.dataset.k]; R.notice = `Chunk ${c.id} ${word} on behalf of ${f.role}. Status: ${r.status}.`; await ctx.refresh(); }); };
  el.oninput = e => { const t = e.target, a = t.dataset.r; if (a === 'by' || a === 'comment') form(ctx, t.dataset.k)[a] = t.value; };
  el.onchange = e => { const t = e.target, a = t.dataset.r; if (!a) return;
    if (a === 'doc') { R.doc = t.value; draw(); } else if (a === 'show') { R.show = t.checked ? 'all' : 'open'; draw(); }
    else if (a === 'role') form(ctx, t.dataset.k).role = t.value; else if (a === 'ack') { form(ctx, t.dataset.k).ack = t.checked; draw(); } };
  R.notice = R.notice; draw();
}
S.views = S.views || {};
S.views.review = view;
})();
