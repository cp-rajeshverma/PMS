/* SIA Admin – templates (read from the repository) and compliance packs (sia/admin/compliance). The project profile records which packs apply;
   the rules of the chosen packs are added to the end of the prompts SIA builds. Profile saves are new revisions; nothing is overwritten. */
(function () {
'use strict';
const S = window.SIA;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const A = { llm: null, llmSaved: '', llmFile: '', q: { type: 'HLD', stage: '3', chunk: 'F-B', chars: 215000 }, loaded: false, packs: [], bad: [], profile: { compliance: [] }, profFile: '', pick: new Set(), tpl: null, outline: {}, notice: '', error: '' };
const STAGE_NAME = { 0: 'S0', 1: 'S1', 2: 'S2', 3: 'S3', 4: 'S4', 5: 'S5', 6: 'S6', 7: 'S7', 8: 'S8' };

async function loadAdmin(ctx) {
  const { fs, state } = ctx; A.packs = []; A.bad = []; A.profile = { compliance: [] }; A.profFile = '';
  const files = (await fs.list(state.sia, 'admin/compliance').catch(() => [])).filter(x => x.kind === 'file' && /\.yaml$/.test(x.name));
  for (const f of files) { try { A.packs.push(S.readCompliancePack(await fs.readText(state.sia, 'admin/compliance/' + f.name))); } catch (e) { A.bad.push(f.name + ': ' + e.message); } }
  const names = (await fs.list(state.sia, 'admin').catch(() => [])).map(x => x.name), last = S.latestRevisionFile(names, 'project-profile', '.yaml');
  if (last) { A.profFile = last; A.profile = S.readProfile(await fs.readText(state.sia, 'admin/' + last)); }
  const lf = S.latestRevisionFile(names, 'llm-routing', '.yaml'); A.llmFile = lf || '';
  A.llm = lf ? S.readLlmConfig(await fs.readText(state.sia, 'admin/' + lf)) : S.emptyLlm(); A.llmSaved = S.llmYaml(A.llm);
  A.pick = new Set(A.profile.compliance); A.loaded = true;
}
/* Used by the factory: the compliance text for one stage and artifact type ('' when nothing is chosen or the admin files are missing). */
S.adminCompliance = async function (ctx, stage, artifact) {
  try { if (!A.loaded) await loadAdmin(ctx); } catch (e) { return ''; }
  return S.complianceText(S.activeCompliance(A.profile, A.packs, stage, artifact));
};
S.adminReload = () => { A.loaded = false; };
/* The suggested model order for one prompt (profiles are names only; nothing is called). */
S.adminRoute = async function (ctx, q) {
  try { if (!A.loaded) await loadAdmin(ctx); } catch (e) { return null; }
  return S.resolveRoute(A.llm || S.emptyLlm(), q);
};

async function loadTemplates(ctx) {
  A.tpl = []; if (!ctx.state.repo) return;
  for (const d of (await ctx.fs.list(ctx.state.repo, 'templates').catch(() => [])).filter(x => x.kind === 'directory')) {
    const files = (await ctx.fs.list(ctx.state.repo, 'templates/' + d.name).catch(() => [])).filter(x => x.kind === 'file' && /\.md$/.test(x.name));
    A.tpl.push({ dir: d.name, files: files.map(f => f.name) });
  }
}
const tplView = () => {
  if (!A.tpl) return '<div class="card"><p class="muted">Loading…</p></div>';
  if (!A.tpl.length) return '<div class="card"><p class="muted">Connect the repository folder in <a href="#/">Setup</a> to list the templates.</p></div>';
  return `<div class="card"><h3>Templates in the repository (read only)</h3><p class="small muted">Each document SIA drafts follows one of these templates. To change a template, change the file in the repository and review it there. Open one to see its structure.</p>
    ${A.tpl.map(d => `<h4>templates/${esc(d.dir)}</h4>${d.dir === '00-prompt' ? `<div class="small muted">${d.files.length} prompt templates (not listed).</div>` : `<table><thead><tr><th>File</th><th></th></tr></thead><tbody>${d.files.map(f => `<tr><td>${esc(f)}</td><td><button data-ad="outline" data-p="${esc(d.dir + '/' + f)}">${A.outline[d.dir + '/' + f] ? 'Hide structure' : 'Show structure'}</button></td></tr>${A.outline[d.dir + '/' + f] ? `<tr><td colspan="2">${A.outline[d.dir + '/' + f].length ? A.outline[d.dir + '/' + f].map(h => `<div class="small" style="margin-left:${(h.lvl - 2) * 16}px">${esc(h.text)}</div>`).join('') : '<span class="small muted">No headings found.</span>'}</td></tr>` : ''}`).join('')}</tbody></table>`}`).join('')}</div>`;
};
const packCard = p => `<div class="chunk"><label><input type="checkbox" data-ad="pick" data-id="${esc(p.id)}" ${A.pick.has(p.id) ? 'checked' : ''}> <b>${esc(p.name)}</b></label> <span class="small muted">${esc(p.id)} · ${p.domain === 'it' ? 'IT industry' : 'Industry'} · ${esc(p.status)} · owner ${esc(p.owner || '—')}</span>
  <div class="small muted">${esc(p.standard)}${p.scope ? '. ' + esc(p.scope) : ''}</div>
  <details class="pad"><summary>${p.rules.length} rules</summary>${p.note ? `<div class="small muted">${esc(p.note)}</div>` : ''}<table><thead><tr><th>Rule</th><th>What the reviewer looks for</th><th>Stages</th><th>Artifacts</th></tr></thead><tbody>${p.rules.map(r => `<tr><td>${esc(r.id)}<div class="small muted">${esc(r.title)}</div></td><td class="small">${esc(r.statement)}</td><td class="small">${esc(r.stages.map(n => STAGE_NAME[n] || n).join(', '))}</td><td class="small">${esc(r.artifacts.join(', '))}</td></tr>`).join('')}</tbody></table></details></div>`;
const sel = (opts, v, attrs) => `<select ${attrs}>${opts.map(o => `<option value="${esc(o[0])}" ${String(o[0]) === String(v) ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select>`;
const TYPES = [['', 'any prompt'], ...S.LLM_PROMPT_TYPES.map(x => [x, x])], STAGES = [['', 'any stage'], ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(n => [String(n), 'S' + n])];
const llmView = () => {
  const c = A.llm, probs = S.checkLlmConfig(c), changed = S.llmYaml(c) !== A.llmSaved, r = S.resolveRoute(c, { type: A.q.type, stage: A.q.stage, chunk: A.q.chunk, chars: Number(A.q.chars) || 0 });
  const pf = (p, i, f, w) => `<input data-ad="pf" data-i="${i}" data-f="${f}" value="${esc(p[f] || '')}" style="width:${w}" aria-label="${f}">`;
  return `<div class="card"><h3>Model profiles</h3><p class="small muted">Design only for now: SIA does not call any model yet, so manual mode (copy the prompt, run it, paste the answer) stays in use. The routing below tells you which model to use for each prompt, and a later helper will use the same settings. <b>Never type a key here</b>: give only the name of the environment variable that will hold it.</p>
    <table><thead><tr><th>Id</th><th>Provider</th><th>Model</th><th>Purpose</th><th>Largest prompt (characters)</th><th>Key variable</th><th></th></tr></thead><tbody>
    ${c.profiles.map((p, i) => `<tr><td>${pf(p, i, 'id', '8em')}</td><td>${sel(S.LLM_PROVIDERS.map(x => [x, x]).concat(p.provider ? [] : [['', 'choose']]), p.provider, `data-ad="pf" data-i="${i}" data-f="provider"`)}</td><td>${pf(p, i, 'model', '11em')}</td><td>${pf(p, i, 'purpose', '12em')}</td><td>${pf(p, i, 'max_prompt_chars', '7em')}</td><td>${pf(p, i, 'key_env', '11em')}</td><td><button data-ad="pdel" data-i="${i}">Remove</button></td></tr>`).join('') || '<tr><td colspan="7" class="small muted">No profiles yet. Manual mode is always available.</td></tr>'}</tbody></table>
    <div class="act2 pad"><button data-ad="padd">Add profile</button></div>
    <h3>Routing rules</h3><p class="small muted">The first rule whose conditions all hold decides. "Use" lists profile ids in the order to try; a profile whose largest prompt is smaller than the prompt is skipped; manual mode is always last. Size 0 means no limit.</p>
    <table><thead><tr><th>Rule</th><th>Prompt type</th><th>Stage</th><th>Chunk</th><th>Smallest</th><th>Largest</th><th>Use, in order (ids, comma separated)</th><th></th></tr></thead><tbody>
    ${c.rules.map((r, i) => { const rf = (f, w, v) => `<input data-ad="rf" data-i="${i}" data-f="${f}" value="${esc(v == null ? r[f] : v)}" style="width:${w}" aria-label="${f}">`; return `<tr><td>${rf('id', '5em')}</td><td>${sel(TYPES, r.when.prompt_type, `data-ad="rf" data-i="${i}" data-f="prompt_type"`)}</td><td>${sel(STAGES, r.when.stage, `data-ad="rf" data-i="${i}" data-f="stage"`)}</td><td>${rf('chunk', '5em', r.when.chunk)}</td><td>${rf('min_chars', '6em', r.when.min_chars)}</td><td>${rf('max_chars', '6em', r.when.max_chars)}</td><td>${rf('use', '14em', r.use.join(', '))}</td><td><button data-ad="rup" data-i="${i}" aria-label="Move up">▲</button><button data-ad="rdn" data-i="${i}" aria-label="Move down">▼</button><button data-ad="rdel" data-i="${i}">Remove</button></td></tr>`; }).join('') || '<tr><td colspan="8" class="small muted">No rules yet. Every prompt uses manual mode.</td></tr>'}</tbody></table>
    <div class="act2 pad"><button data-ad="radd">Add rule</button></div>
    ${probs.length ? `<div class="err" role="alert">${probs.map(esc).join('<br>')}</div>` : ''}
    <div class="act2 pad"><button class="primary" data-ad="lsave" ${changed && !probs.length ? '' : 'disabled'}>Save settings</button><span class="small muted">${A.llmFile ? 'In force: ' + esc(A.llmFile) : 'Nothing saved yet.'}</span></div>
    <h3>Try a prompt</h3><div class="act2"><label class="small muted">Type ${sel(TYPES.slice(1), A.q.type, 'data-ad="q" data-f="type"')}</label><label class="small muted">Stage ${sel(STAGES.slice(1), A.q.stage, 'data-ad="q" data-f="stage"')}</label>
      <label class="small muted">Chunk <input data-ad="q" data-f="chunk" value="${esc(A.q.chunk)}" style="width:5em"></label><label class="small muted">Size <input data-ad="q" data-f="chars" value="${esc(A.q.chars)}" style="width:7em"> characters</label></div>
    <div class="pad small">${r.rule ? `Rule ${esc(r.rule)} applies. ` : 'No rule applies. '}Use: ${r.order.map(o => o.ok ? `<b>${esc(o.id)}</b>` : `<s>${esc(o.id)}</s> (${esc(o.why)})`).join(' → ')}</div></div>`;
};
const compView = () => {
  const cur = new Set(A.profile.compliance), changed = cur.size !== A.pick.size || [...A.pick].some(x => !cur.has(x));
  return `<div class="card"><h3>Compliance packs</h3><p class="small muted">Tick the packs that apply to this project. The rules of the ticked packs are added to the end of the prompts for the stages and artifacts they name. Packs are starter checklists for the POC; the owner confirms them before they are relied on.</p>
    ${A.bad.length ? `<div class="err" role="alert">Packs that could not be read: ${esc(A.bad.join('; '))}</div>` : ''}
    ${['industry', 'it'].map(dm => `<h4>${dm === 'it' ? 'IT industry (architecture, governance, delivery)' : 'Industry (domain compliance)'}</h4>${A.packs.filter(p => p.domain === dm).map(packCard).join('') || '<div class="small muted">None.</div>'}`).join('')}
    <div class="act2 pad"><button class="primary" data-ad="save" ${changed ? '' : 'disabled'}>Save choices</button>
      <span class="small muted">${A.profFile ? `In force: ${esc(A.profFile)} (${A.profile.compliance.length ? esc(A.profile.compliance.join(', ')) : 'no packs'})` : 'No choices saved yet.'}</span></div></div>`;
};
function view(el, arg, ctx) {
  if (!ctx.state.sia || !ctx.state.cfg) { el.innerHTML = '<div class="card"><h2>Admin</h2><p class="muted">Connect the sia folder in <a href="#/">Setup</a> first.</p></div>'; return; }
  const sec = arg === 'compliance' ? 'compliance' : arg === 'llm' ? 'llm' : 'templates';
  const draw = () => { el.innerHTML = `<h1>Admin</h1><p class="sub">Templates and compliance for this project.</p>
    ${A.notice ? `<div class="small muted pad" role="status">${esc(A.notice)}</div>` : ''}${A.error ? `<div class="err" role="alert">${esc(A.error)}</div>` : ''}
    ${!A.loaded && sec !== 'templates' ? '<div class="card"><p class="muted">Loading…</p></div>' : sec === 'templates' ? tplView() : sec === 'llm' ? (A.llm ? llmView() : '<div class="card"><p class="muted">Loading…</p></div>') : compView()}`; };
  const guard = async fn => { A.error = ''; try { await fn(); } catch (e) { A.error = e.message; } draw(); };
  const num = new Set(['max_prompt_chars', 'min_chars', 'max_chars']);
  const onLlm = t => { const d = t.dataset, c = A.llm; if (!c) return false;
    if (d.ad === 'pf') { const p = c.profiles[+d.i]; p[d.f] = num.has(d.f) ? (Number(t.value) || 0) : t.value.trim(); return true; }
    if (d.ad === 'rf') { const r = c.rules[+d.i]; if (d.f === 'use') r.use = t.value.split(',').map(x => x.trim()).filter(Boolean); else if (['prompt_type', 'stage', 'chunk', 'min_chars', 'max_chars'].includes(d.f)) r.when[d.f] = num.has(d.f) ? (Number(t.value) || 0) : t.value.trim(); else r[d.f] = t.value.trim(); return true; }
    if (d.ad === 'q') { A.q[d.f] = t.value; return true; }
    return false; };
  el.onchange = e => { const t = e.target; if (onLlm(t)) { A.notice = ''; draw(); return; } if (t.dataset.ad === 'pick') { t.checked ? A.pick.add(t.dataset.id) : A.pick.delete(t.dataset.id); A.notice = ''; draw(); } };
  el.onclick = e => { const b = e.target.closest('button[data-ad]'); if (!b) return;
    const ad = b.dataset.ad, i = +b.dataset.i;
    if (ad === 'padd') { A.llm.profiles.push({ id: '', provider: '', model: '', purpose: '', max_prompt_chars: 0, key_env: '' }); return draw(); }
    if (ad === 'pdel') { A.llm.profiles.splice(i, 1); return draw(); }
    if (ad === 'radd') { A.llm.rules.push({ id: 'R' + (A.llm.rules.length + 1), when: { prompt_type: '', stage: '', chunk: '', min_chars: 0, max_chars: 0 }, use: [] }); return draw(); }
    if (ad === 'rdel') { A.llm.rules.splice(i, 1); return draw(); }
    if (ad === 'rup' || ad === 'rdn') { const j = ad === 'rup' ? i - 1 : i + 1; if (j >= 0 && j < A.llm.rules.length) [A.llm.rules[i], A.llm.rules[j]] = [A.llm.rules[j], A.llm.rules[i]]; return draw(); }
    if (ad === 'lsave') return guard(async () => {
      const probs = S.checkLlmConfig(A.llm); if (probs.length) throw new Error(probs[0]);
      const names = (await ctx.fs.list(ctx.state.sia, 'admin').catch(() => [])).map(x => x.name), rev = S.nextRevision(names, 'llm-routing', '.yaml');
      await ctx.fs.writeNew(ctx.state.sia, 'admin/' + rev.file, S.llmYaml(A.llm));
      await ctx.fs.appendLine(ctx.state.sia, 'events.log', S.eventLine({ agent: 'Admin', stage: 0, artifact: 'llm-routing', outcome: `Model profiles and routing saved: ${A.llm.profiles.length} profile(s), ${A.llm.rules.length} rule(s) (${rev.file})` }));
      A.loaded = false; await loadAdmin(ctx); A.notice = `Saved as ${rev.file}. SIA still works in manual mode; the suggestion is shown beside each prompt.`; await ctx.refresh();
    });
    if (b.dataset.ad === 'outline') return guard(async () => { const p = b.dataset.p; if (A.outline[p]) delete A.outline[p]; else A.outline[p] = S.templateOutline(await ctx.fs.readText(ctx.state.repo, 'templates/' + p)); });
    if (b.dataset.ad === 'save') return guard(async () => {
      const names = (await ctx.fs.list(ctx.state.sia, 'admin').catch(() => [])).map(x => x.name), rev = S.nextRevision(names, 'project-profile', '.yaml');
      const who = (ctx.state.cfg.review_on_behalf_of || {}).person || ctx.state.cfg.author || '';
      await ctx.fs.writeNew(ctx.state.sia, 'admin/' + rev.file, S.profileYaml({ ...A.profile, project: ctx.state.cfg.project_name || ctx.state.cfg.prj, saved_by: who, date: S.today(), compliance: [...A.pick] }));
      await ctx.fs.appendLine(ctx.state.sia, 'events.log', S.eventLine({ agent: 'Admin', stage: 0, artifact: 'project-profile', outcome: `Compliance packs chosen: ${[...A.pick].sort().join(', ') || 'none'} (${rev.file})` }));
      A.loaded = false; await loadAdmin(ctx); A.notice = `Saved as ${rev.file}. The rules of the chosen packs are added to the prompts built from now on.`; await ctx.refresh();
    });
  };
  const start = async () => { try { if (!A.loaded) await loadAdmin(ctx); if (sec === 'templates' && !A.tpl) await loadTemplates(ctx); } catch (e) { A.error = e.message; } draw(); };
  draw(); start();
}
S.views.admin = view;
})();
