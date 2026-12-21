// SMD refresh for the SIA lane (v1.3). Run from the repository root: node smd/refresh-sia.mjs && node smd/build.mjs
// Reads sia/runs/*/run.yaml, the latest 02-nontech-pack / 02-tech-pack files and sia/events.log, then updates ONLY the sia block, SIA repo_files,
// activity (new commits), changes_since_last, data_quality.sia_*, meta, a snapshot and CHANGELOG. It stops if any official block would change.
// It uses sia/web/js/core.js for the YAML reader and the pending-role rule. Commit the result with: git add smd/smd-data.json smd/CHANGELOG.md smd/snapshots smd/web
import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process'; import { createRequire } from 'node:module';
const ROOT = process.cwd(); const require = createRequire(import.meta.url);
const SIA = require(path.join(ROOT, 'sia/web/js/core.js'));
const sh = c => execSync(c, { cwd: ROOT, encoding: 'utf8' }).trim();
const J = p => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const data = J('smd/smd-data.json');
const OFFICIAL = ['artifacts','coverage','findings','quality_scores','pipelines','stories','decisions'];
const before = Object.fromEntries(OFFICIAL.map(k => [k, JSON.stringify(data[k])]));
const old = data.sia; const oldRuns = old.runs.length, oldCh = old.runs.reduce((n,r)=>n+r.documents.reduce((m,d)=>m+d.chunks.length,0),0), oldDocs = old.runs.reduce((n,r)=>n+r.documents.length,0), oldPend = old.pending_reviews.length, oldEv = old.events, oldPack = old.packs.revision;
const now = new Date(); const ist = new Date(now.getTime() + 330*60000); const iso = ist.toISOString();
const date = iso.slice(0,10), hm = iso.slice(11,16), stamp = `${date}_${hm.replace(':','')}`;
// runs
const runs = [], pending = []; let stale = 0;
for (const dir of fs.readdirSync(path.join(ROOT,'sia/runs')).filter(d=>/^RUN-/.test(d)).sort()) {
  const y = SIA.parseYaml(fs.readFileSync(path.join(ROOT,'sia/runs',dir,'run.yaml'),'utf8'));
  const docs = (y.documents||[]).map(d => ({ code:d.code, type:d.type, path:d.path, revision:(d.path.match(/-r(\d+\.\d+)\.md$/)||[])[1]||'', master_path:d.master_path||null,
    chunks:(d.chunks||[]).map(c => ({ id:c.id, sections:c.sections, reviewers:c.reviewers||[], status:c.status, rev:c.rev==null?null:String(c.rev), _due:SIA.pendingRoles(c) })) }));
  for (const d of docs) for (const c of d.chunks) {
    if (['Draft','In-review','Rework'].includes(c.status)) for (const r of c._due) pending.push({ run:y.run, document:d.code, chunk:c.id, role:r });
    if (c.status === 'Needs-regeneration') stale++;
  }
  for (const d of docs) for (const c of d.chunks) delete c._due;
  const cov = y.coverage || {};
  runs.push({ id:y.run, status:y.status, started:String(y.started), path:`sia/runs/${dir}/run.yaml`, coverage:{ total:cov.total||0, covered:cov.covered||0, orphans:cov.orphans||0 }, config_rev: y.config_rev ? { platform:String(y.config_rev.platform), project:String(y.config_rev.project) } : null, documents:docs });
}
const latest = pre => { const d = path.join(ROOT,'sia/packs/PMS'); const f = fs.existsSync(d)? fs.readdirSync(d).filter(n=>n.startsWith(pre+'-r')).sort((a,b)=>Number(a.match(/r0\.(\d+)/)[1])-Number(b.match(/r0\.(\d+)/)[1])).pop():null; return f? [f, SIA.parseYaml(fs.readFileSync(path.join(d,f),'utf8'))]:null; };
const cnt = p => { const c={confirmed:0,proposed:0,changed:0}; if(p) for (const i of p[1].items||[]) { if (i.superseded_by) continue; const s=String(i.status).toLowerCase(); if (s==='confirmed') c.confirmed++; else if (s==='changed') c.changed++; else c.proposed++; } return c; };
const nt = latest('02-nontech-pack'), t = latest('02-tech-pack');
const rev = [nt&&'non-tech r'+nt[0].match(/r(0\.\d+)/)[1], t&&'tech r'+t[0].match(/r(0\.\d+)/)[1]].filter(Boolean).join(', ')||'none yet';
const evLines = fs.readFileSync(path.join(ROOT,'sia/events.log'),'utf8').split(/\r?\n/).filter(l=>l.startsWith('Session:')), events = evLines.length, configEvents = evLines.filter(l=>/Agent: SIA-(Admin|Setup)\b/.test(l)).length; // v1.4
data.sia = { ...old, packs:{ nontech:cnt(nt), tech:cnt(t), revision:rev }, runs, pending_reviews:pending, stale_chunks:stale, events, config_events:configEvents };
// compliance packs and the project profile chosen in SIA Admin (sia/admin/)
const compliance = { present: false, profile: { file: '', saved_by: '', date: '', compliance: [] }, packs: [], unreadable: [] };
{
  const ad = path.join(ROOT, 'sia/admin'), cd = path.join(ad, 'compliance');
  if (fs.existsSync(ad)) {
    compliance.present = true;
    const pf = SIA.latestRevisionFile(fs.readdirSync(ad), 'project-profile', '.yaml');
    if (pf) { try { compliance.profile = { file: pf, ...SIA.readProfile(fs.readFileSync(path.join(ad, pf), 'utf8')) }; delete compliance.profile.project; } catch (e) { compliance.unreadable.push(pf + ': ' + e.message); } }
    const on = new Set(compliance.profile.compliance);
    if (fs.existsSync(cd)) for (const f of fs.readdirSync(cd).filter(n => /\.yaml$/.test(n)).sort()) {
      try { const p = SIA.readCompliancePack(fs.readFileSync(path.join(cd, f), 'utf8')); compliance.packs.push({ id: p.id, name: p.name, domain: p.domain, standard: p.standard, status: p.status, owner: p.owner, scope: p.scope, applied: on.has(p.id), rules: p.rules.map(r => ({ id: r.id, title: r.title, statement: r.statement, stages: r.stages, artifacts: r.artifacts })) }); }
      catch (e) { compliance.unreadable.push(f + ': ' + e.message); }
    }
    for (const id of on) if (!compliance.packs.some(p => p.id === id)) compliance.unreadable.push('profile names pack ' + id + ' but no readable pack file has that id');
  }
}
data.sia.compliance = compliance;
const nDocs = runs.reduce((n,r)=>n+r.documents.length,0), nCh = runs.reduce((n,r)=>n+r.documents.reduce((m,d)=>m+d.chunks.length,0),0);
// data quality
data.data_quality.sia_config_rev_read = runs.filter(r=>r.config_rev).length; data.meta.smd_version = '1.4';
data.data_quality.sia_runs_read = runs.length; data.data_quality.sia_chunks_read = nCh;
// repo_files for sia/
const files = sh('git ls-files sia').split('\n').filter(f=>f && !/node_modules/.test(f));
const prev = Object.fromEntries(data.repo_files.map(f=>[f.path,f]));
data.repo_files = data.repo_files.filter(f=>!f.path.startsWith('sia/'));
for (const f of files) { const p = prev[f]; const st = fs.statSync(path.join(ROOT,f)); let last=date, who='cp-rajeshverma';
  try { const l = sh(`git log -1 --format="%as|%an" -- "${f}"`).split('|'); if (l[0]) { last=l[0]; who=p?.last_author||'cp-rajeshverma'; } } catch {}
  const ext = path.extname(f); data.repo_files.push({ path:f, folder:path.dirname(f), kind:p?.kind||(['.md','.yaml','.log','.txt'].includes(ext)?'doc':ext==='.html'?'page':'code'), ext, size:st.size, created:p?.created||last, last_updated:last, last_author:who, module:'ALL', links:[] }); }
// activity
const lastRef = data.activity[0].ref;
const commits = sh(`git log ${lastRef}..HEAD --format="%h|%as|%an|%s"`).split('\n').filter(Boolean).map(l=>l.split('|')).filter(c=>!/^chore\(smd\)/.test(c[3]));
const prefix = s => s.replace(/^\w+\(([^)]+)\):\s*/, (m,a)=>a.toUpperCase()+': ');
const newAct = commits.map(c=>({ date:c[1], actor:c[2], kind:'human', type:'commit', summary:prefix(c.slice(3).join('|')), ref:c[0] }));
data.activity = [...newAct, ...data.activity];
// meta
const head = sh('git rev-parse --short HEAD');
data.meta.generated_at = `${date}T${hm}+05:30`; data.meta.repo_commit = head; data.meta.previous_snapshot = `snapshots/${fs.readdirSync(path.join(ROOT,'smd/snapshots')).sort().pop()}`;
data.meta.working_tree_note = `Refreshed from commit ${head}; SIA files only (no official figure changed).`;
const to = `${runs.length} runs, ${nDocs} sandbox documents, ${nCh} review chunks (${pending.length} reviews pending, ${stale} needing regeneration); packs: ${rev}; ${events} events; compliance: ${compliance.packs.length} pack(s) read, ${compliance.profile.compliance.length ? compliance.profile.compliance.join(', ') : 'none'} in force.`;
data.changes_since_last = [ { entity:'sia', id:'lane', change:'Runs, documents and packs read', from:`${oldRuns} runs, ${oldDocs} sandbox documents, ${oldCh} review chunks (${oldPend} reviews pending); packs: ${oldPack}; ${oldEv} events`, to },
  { entity:'repo_files', id:'sia', change:'Updated', from:'indexed earlier', to:`${files.length} SIA files indexed` } ];
// checks
for (const k of OFFICIAL) if (JSON.stringify(data[k]) !== before[k]) { console.error('OFFICIAL BLOCK CHANGED:', k); process.exit(1); }
fs.writeFileSync(path.join(ROOT,'smd/smd-data.json'), JSON.stringify(data,null,2)+'\n');
fs.writeFileSync(path.join(ROOT,'smd/snapshots',`${stamp}.json`), JSON.stringify(data,null,2)+'\n');
let cl = fs.readFileSync(path.join(ROOT,'smd/CHANGELOG.md'),'utf8').replace(/\r\n/g,'\n');
const entry = `## ${date} ${hm} IST – refresh (SIA: BRD module drafts; no official figure changed)\n\n- Refreshed from commit \`${head}\`. SIA lane: ${to}\n- SIA data is read from \`sia/runs/*/run.yaml\`, the latest \`nontech-pack\` and \`tech-pack\` files and \`sia/events.log\` only; it is not counted in stages, gates, artifacts, coverage, findings, scores or health.\n\n`;
cl = cl.replace('# SMD changelog\n\n', '# SMD changelog\n\n'+entry); fs.writeFileSync(path.join(ROOT,'smd/CHANGELOG.md'), cl);
console.log(to);
