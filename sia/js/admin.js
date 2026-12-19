/* SIA Admin – templates (read from the repository) and compliance packs (sia/admin/compliance). The project profile records which packs apply;
   the rules of the chosen packs are added to the end of the prompts SIA builds. Profile saves are new revisions; nothing is overwritten. */
(function () {
'use strict';
const S = window.SIA;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const A = { loaded: false, packs: [], bad: [], profile: { compliance: [] }, profFile: '', pick: new Set(), tpl: null, outline: {}, notice: '', error: '' };
const STAGE_NAME = { 0: 'S0', 1: 'S1', 2: 'S2', 3: 'S3', 4: 'S4', 5: 'S5', 6: 'S6', 7: 'S7', 8: 'S8' };

async function loadAdmin(ctx) {
  const { fs, state } = ctx; A.packs = []; A.bad = []; A.profile = { compliance: [] }; A.profFile = '';
  const files = (await fs.list(state.sia, 'admin/compliance').catch(() => [])).filter(x => x.kind === 'file' && /\.yaml$/.test(x.name));
  for (const f of files) { try { A.packs.push(S.readCompliancePack(await fs.readText(state.sia, 'admin/compliance/' + f.name))); } catch (e) { A.bad.push(f.name + ': ' + e.message); } }
  const names = (await fs.list(state.sia, 'admin').catch(() => [])).map(x => x.name), last = S.latestRevisionFile(names, 'project-profile', '.yaml');
  if (last) { A.profFile = last; A.profile = S.readProfile(await fs.readText(state.sia, 'admin/' + last)); }
  A.pick = new Set(A.profile.compliance); A.loaded = true;
}
/* Used by the factory: the compliance text for one stage and artifact type ('' when nothing is chosen or the admin files are missing). */
S.adminCompliance = async function (ctx, stage, artifact) {
  try { if (!A.loaded) await loadAdmin(ctx); } catch (e) { return ''; }
  return S.complianceText(S.activeCompliance(A.profile, A.packs, stage, artifact));
};
S.adminReload = () => { A.loaded = false; };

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
  const sec = arg === 'compliance' ? 'compliance' : 'templates';
  const draw = () => { el.innerHTML = `<h1>Admin</h1><p class="sub">Templates and compliance for this project.</p>
    ${A.notice ? `<div class="small muted pad" role="status">${esc(A.notice)}</div>` : ''}${A.error ? `<div class="err" role="alert">${esc(A.error)}</div>` : ''}
    ${!A.loaded && sec === 'compliance' ? '<div class="card"><p class="muted">Loading…</p></div>' : sec === 'templates' ? tplView() : compView()}`; };
  const guard = async fn => { A.error = ''; try { await fn(); } catch (e) { A.error = e.message; } draw(); };
  el.onchange = e => { const t = e.target; if (t.dataset.ad === 'pick') { t.checked ? A.pick.add(t.dataset.id) : A.pick.delete(t.dataset.id); A.notice = ''; draw(); } };
  el.onclick = e => { const b = e.target.closest('button[data-ad]'); if (!b) return;
    if (b.dataset.ad === 'outline') return guard(async () => { const p = b.dataset.p; if (A.outline[p]) delete A.outline[p]; else A.outline[p] = S.templateOutline(await ctx.fs.readText(ctx.state.repo, 'templates/' + p)); });
    if (b.dataset.ad === 'save') return guard(async () => {
      const names = (await ctx.fs.list(ctx.state.sia, 'admin').catch(() => [])).map(x => x.name), rev = S.nextRevision(names, 'project-profile', '.yaml');
      const who = (ctx.state.cfg.review_on_behalf_of || {}).person || ctx.state.cfg.author || '';
      await ctx.fs.writeNew(ctx.state.sia, 'admin/' + rev.file, S.profileYaml({ project: ctx.state.cfg.project_name || ctx.state.cfg.prj, saved_by: who, date: S.today(), compliance: [...A.pick] }));
      await ctx.fs.appendLine(ctx.state.sia, 'events.log', S.eventLine({ agent: 'Admin', stage: 0, artifact: 'project-profile', outcome: `Compliance packs chosen: ${[...A.pick].sort().join(', ') || 'none'} (${rev.file})` }));
      A.loaded = false; await loadAdmin(ctx); A.notice = `Saved as ${rev.file}. The rules of the chosen packs are added to the prompts built from now on.`; await ctx.refresh();
    });
  };
  const start = async () => { try { if (!A.loaded) await loadAdmin(ctx); if (sec === 'templates' && !A.tpl) await loadTemplates(ctx); } catch (e) { A.error = e.message; } draw(); };
  draw(); start();
}
S.views.admin = view;
})();
