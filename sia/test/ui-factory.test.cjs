/* UI test: the factory screen, HLD Part02 flow, against a temporary copy of the repository (see fixture.cjs). Run: node sia/test/ui-factory.test.cjs */
const fs = require('fs'), path = require('path'), vm = require('vm');
const fx = require('./fixture.cjs').build(), SIA = fx.SIA, REPO = fx.REPO;
global.window = global; process.on('exit', () => require('./fixture.cjs').clean(fx.tmp)); global.document = { getElementById: () => null };
const C = require(SIA + '/web/js/core.js'); global.SIA_FS = null;
vm.runInThisContext(fs.readFileSync(SIA + '/web/js/factory.js', 'utf8'), { filename: 'factory.js' });
const abs = (h, p) => path.join(h, p);
const FS = {
  list: async (h, d) => fs.readdirSync(abs(h, d), { withFileTypes: true }).map(e => ({ name: e.name, kind: e.isDirectory() ? 'directory' : 'file' })),
  readText: async (h, p) => fs.readFileSync(abs(h, p), 'utf8'), exists: async (h, p) => fs.existsSync(abs(h, p)),
  writeNew: async (h, p, t) => { if (fs.existsSync(abs(h, p))) throw new Error('exists ' + p); fs.mkdirSync(path.dirname(abs(h, p)), { recursive: true }); fs.writeFileSync(abs(h, p), t); },
  writeRunFile: async (h, id, o) => fs.writeFileSync(abs(h, `runs/${id}/run.yaml`), C.toYaml(o)),
  appendLine: async (h, p, l) => fs.appendFileSync(abs(h, p), l + '\n')
};
const state = { sia: SIA, repo: REPO, runId: 'RUN-001', runs: [], cfg: C.parseYaml(fs.readFileSync(SIA + '/sia-config.yaml', 'utf8')) };
const loadRuns = () => { state.runs = [Object.assign({ id: 'RUN-001' }, C.parseYaml(fs.readFileSync(SIA + '/runs/RUN-001/run.yaml', 'utf8')))]; };
loadRuns();
const ctx = { state, fs: FS, refresh: async () => loadRuns(), badge: s => s };
const el = { innerHTML: '', querySelector: () => null }; const tick = () => new Promise(r => setTimeout(r, 60));
const click = async (f, extra = {}) => { el.onclick({ target: { closest: () => ({ dataset: { f, ...extra }, tagName: 'BUTTON' }) } }); await tick(); };
const change = async (f, v, checked) => { el.onchange({ target: { dataset: { f }, value: v, checked } }); await tick(); };
const input = async (f, v) => { el.oninput({ target: { dataset: { f }, value: v } }); await tick(); };
const view = async arg => { C.views.factory(el, arg, ctx); await tick(); await tick(); };
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
(async () => {
  await view('hld');
  ok(/Register it as Draft/.test(el.innerHTML), 'inputs page offers to register the existing r0.2 draft');
  ok(/to do/.test(el.innerHTML) && /designed/.test(el.innerHTML), 'function table shows designed and to-do functions');
  await click('adopt'); await view('hld');
  const run = C.parseYaml(fs.readFileSync(SIA + '/runs/RUN-001/run.yaml', 'utf8')), d = run.documents.find(x => x.type === 'HLD');
  ok(d && d.chunks.map(c => c.id + ':' + c.status).join() === 'F-A:Draft,F-B:Draft,F-C:Not started', 'adopt registers F-A, F-B as Draft, F-C not started: ' + (d && d.chunks.map(c => c.id + ':' + c.status).join()));
  await view('F-B'); await change('over', '', true);
  await click('build', { c: 'F-B' }); await change('fn', 'LMS0020');
  await click('build', { c: 'F-B' });
  const pr = (/<textarea readonly[^>]*>([\s\S]*?)<\/textarea>/.exec(el.innerHTML) || [])[1] || '';
  const dec = pr.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  ok(pr.length > 20000, 'prompt built (' + pr.length + ' chars)');
  ok(!/\{\{[A-Z_]+\}\}/.test(dec), 'no unfilled placeholders: ' + (dec.match(/\{\{[A-Z_]+\}\}/g) || []).join());
  ok(/function LMS0020 \(§3\.2\.2\) only/.test(dec), 'CHUNK_SECTIONS names LMS0020 / §3.2.2');
  ok(/Rajesh Verma \(Enterprise Architect\)/.test(dec) && /sia\/runs\/RUN-001\/docs\/03-hld\/PMS-HLD-Part02-M3-LMS-Functional-r0\.3\.md/.test(dec), 'author and DOC_PATH r0.3');
  ok(/CLOSED ITEMS/.test(dec) && /OI-D10/.test(dec) && /OPEN ITEMS/.test(dec), 'open and closed items are carried into the prompt');
  ok(/#### 3\.2\.1 LMS0010/.test(dec), 'earlier function chapter is passed as context');
  ok(!/\| Volume type \| Year 1/.test(dec) === false, 'volumes table copied from the BRD');
  // a deliberately bad answer first
  const bad = 'x```sia-chunk\npart: Part02\nchunk: F-B\nrevision: "0.3"\ndocument: |\n  #### 3.2.2 LMS0020 – Cancel a waiting leave request (Module: LMS, Draft)\n  Text with API-LMS-03.\nsources:\n  - { id: LMS0020, kind: function, section: "§3.2.2", brd: [FR-LMS-007, FR-LMS-999], ux: [SCR-LMS-01], pack: [] }\n  - { id: API-LMS-01, kind: api, section: "§3.2.2.5.5", brd: [FR-LMS-007], ux: [], pack: [] }\n  - { id: API-LMS-03, kind: api, section: "§3.2.2.5.5", brd: [], ux: [], pack: [] }\nopen_items: []\nquestions: []\nanchor_changes: []\n```\n'.replace(/^x/, '');
  await input('paste', bad); await click('read', { c: 'F-B' });
  ok(/does not define/.test(el.innerHTML) && /FR-LMS-999/.test(el.innerHTML), 'unknown BRD id is blocked');
  ok(/API-LMS-01/.test(el.innerHTML) && /Ids already used in another chunk/.test(el.innerHTML), 'API id already used by LMS0010 is blocked');
  ok(/No BRD id named/.test(el.innerHTML) && /API-LMS-03/.test(el.innerHTML), 'API without BRD id is blocked');
  ok(/data-f="save"[^>]*disabled/.test(el.innerHTML), 'save is disabled while blocking problems exist');
  const good = '```sia-chunk\npart: Part02\nchunk: F-B\nrevision: "0.3"\ndocument: |\n  #### 3.2.2 LMS0020 – Cancel a waiting leave request (Module: LMS, Draft)\n\n  ##### 3.2.2.1 Purpose, trigger and conditions\n\n  Cancel via [API-LMS-03 : POST /api/lms/v1/leave-requests/{id}/cancel (Purpose : Cancel)].\nsources:\n  - { id: LMS0020, kind: function, section: "§3.2.2", brd: [FR-LMS-007, FR-LMS-008, BR-LMS-011], ux: [UJ-LMS-03, SCR-LMS-01], pack: [T-0001] }\n  - { id: API-LMS-03, kind: api, section: "§3.2.2.5.5", brd: [FR-LMS-007], ux: [SCR-LMS-01], pack: [] }\nopen_items:\n  - { id: OI-D16, question: "Test question", owner: Product owner }\nquestions: []\nanchor_changes:\n  - { document: Part02 anchor, change: "Add cancel event", reason: "test" }\n```\n';
  await input('paste', good); await click('read', { c: 'F-B' });
  ok(!/class="err"[^>]*>Sections missing|class="err"[^>]*>BRD ids|class="err"[^>]*>Ids already/.test(el.innerHTML) && !/data-f="save"[^>]*disabled/.test(el.innerHTML), 'good answer is accepted');
  ok(/BRD coverage so far: 59 of 59/.test(el.innerHTML), 'coverage line shown');
  await click('save', { c: 'F-B' });
  const dir = SIA + '/runs/RUN-001/docs/03-hld/', files = fs.readdirSync(dir).filter(f => /r0\.3/.test(f));
  ok(files.length === 2, 'r0.3 document and sidecar written: ' + files.join());
  const doc = fs.readFileSync(dir + 'PMS-HLD-Part02-M3-LMS-Functional-r0.3.md', 'utf8'), ch = C.splitChunks(doc);
  const fn = C.splitFunctions(ch['F-B'].text).funcs.map(f => f.id);
  ok(fn.join() === 'LMS0010,LMS0020', 'F-B holds both functions in order: ' + fn.join());
  ok(/\| 1\.0 \| 0\.3 \| \d\d-Dec-2026 \| Rajesh Verma \| Review chunk F-B: §3\.2\.2 \(LMS0020\) added \|/.test(ch['F-A'].text), 'revision row added to §1.1');
  const old = fs.readFileSync(dir + 'PMS-HLD-Part02-M3-LMS-Functional-r0.2.md', 'utf8'), oa = C.splitChunks(old)['F-A'].text;
  ok(ch['F-A'].text.replace(/\n\| 1\.0 \| 0\.3 [^\n]*/, '') === oa, 'F-A text otherwise unchanged');
  ok(/^---\n[\s\S]*type: HLD[\s\S]*stage: 3/.test(doc), 'front matter type HLD stage 3');
  const side = C.parseYaml(fs.readFileSync(dir + 'PMS-HLD-Part02-M3-LMS-Functional-sources-r0.3.yaml', 'utf8'));
  ok(side.chunks['F-B'].sources.map(x => x.id).join() === 'LMS0010,API-LMS-01,API-LMS-02,LMS0020,API-LMS-03', 'sidecar F-B accumulates sources: ' + side.chunks['F-B'].sources.map(x => x.id).join());
  ok((side.chunks['F-B'].closed_items || []).length === 6 && side.chunks['F-B'].open_items.some(o => o.id === 'OI-D16'), 'closed items kept, new open item added');
  ok(side.chunks['F-B'].anchor_changes.length === 3, 'anchor changes accumulate: ' + side.chunks['F-B'].anchor_changes.length);
  ok(side.chunks['F-A'].sources.length === 17, 'F-A sidecar entry copied');
  const r2 = C.parseYaml(fs.readFileSync(SIA + '/runs/RUN-001/run.yaml', 'utf8')), d2 = r2.documents.find(x => x.type === 'HLD');
  ok(d2.path.endsWith('r0.3.md') && d2.chunks.find(c => c.id === 'F-B').rev === 3, 'run.yaml points to r0.3 with F-B at rev 3');
  ok(/Stage: 3 · Story\/Artifact: PMS-HLD-Part02-M3-LMS-Functional/.test(fs.readFileSync(SIA + '/events.log', 'utf8').split('\n').filter(Boolean).pop()), 'events.log line written (stage 3)');
  // same function again replaces it
  const redo = good.replace('Cancel via', 'REDONE via').replace('"Test question"', '"Other"').replace('OI-D16', 'OI-D17');
  await view('F-B'); await click('build', { c: 'F-B' }); await change('fn', 'LMS0020'); await click('build', { c: 'F-B' });
  await input('paste', redo); await click('read', { c: 'F-B' });
  ok(!/Ids already used in another chunk/.test(el.innerHTML), 'redoing the same function does not clash with its own earlier APIs');
  await click('save', { c: 'F-B' });
  const d4 = fs.readFileSync(dir + 'PMS-HLD-Part02-M3-LMS-Functional-r0.4.md', 'utf8'), f4 = C.splitFunctions(C.splitChunks(d4)['F-B'].text).funcs;
  ok(f4.length === 2 && /REDONE/.test(f4[1].text), 'redo replaces the chapter, still two functions');
  await view('coverage'); ok(/Coverage of/.test(el.innerHTML) && /passes/.test(el.innerHTML), 'coverage page for the HLD');
  // BRD side still works
  await view('inputs'); ok(/Module BRD/.test(el.innerHTML) && /Chunks/.test(el.innerHTML), 'BRD inputs page still renders');
})().catch(e => { console.error('ERR', e); process.exitCode = 1; });
