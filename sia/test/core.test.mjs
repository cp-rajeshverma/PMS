// Tests for sia/web/js/core.js. Run: node sia/test/core.test.mjs
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const C = require('../web/js/core.js');
let n = 0;
const t = (name, fn) => { fn(); n++; console.log('ok  ' + name); };

t('run.yaml shape from the SMD conventions parses', () => {
  const y = `run: RUN-001
app: PMS
status: Active                 # Active | Closed
started: 2026-12-16
documents:
  - code: PMS-BRD-M3-LMS
    type: BRD
    path: sia/runs/RUN-001/docs/02-brd/PMS-BRD-M3-LMS-r0.2.md
    master_path: docs/02-brd/PMS-BRD-M3-LMS.md     # read-only comparison target, may be null
    chunks:
      - { id: A, sections: "§1–§6", reviewers: [Product owner, Business analyst], status: Validated, rev: 1,
          reviewed_by: Rajesh Verma, on_behalf_of: Product owner, date: 2026-12-16, sources: [NT-0008, UJ-LMS-01] }
      - { id: C, sections: "§8–§9", status: Needs-regeneration, rev: 1, stale_reason: "NT-0007 changed" }
coverage: { total: 6, covered: 6, orphans: 0 }
`;
  // the multi-line flow map in the convention example is joined by the writer; the reader needs it on one line
  const one = y.replace(/rev: 1,\n\s+reviewed_by/, 'rev: 1, reviewed_by');
  const r = C.parseYaml(one);
  assert.equal(r.run, 'RUN-001'); assert.equal(r.status, 'Active'); assert.equal(r.started, '2026-12-16');
  assert.equal(r.documents[0].chunks[0].sections, '§1–§6');
  assert.deepEqual(r.documents[0].chunks[0].reviewers, ['Product owner', 'Business analyst']);
  assert.equal(r.documents[0].chunks[1].stale_reason, 'NT-0007 changed');
  assert.deepEqual(r.coverage, { total: 6, covered: 6, orphans: 0 });
});

t('round trip keeps every value', () => {
  const o = { run: 'RUN-002', app: 'PMS', status: 'Active', started: '2026-12-17', documents: [
    { code: 'PMS-VISION-001', type: 'Vision', path: 'sia/runs/RUN-002/docs/00-vision/PMS-VISION-001-r0.1.md', master_path: null,
      chunks: [{ id: 'A', sections: '§1–§4', reviewers: ['Sponsor', 'Product owner'], status: 'Draft', rev: 1 },
               { id: 'B', sections: '§5–§7', reviewers: [], status: 'Needs-regeneration', rev: 2, stale_reason: 'NT-0007: changed, see "note"' }] }],
    coverage: { total: 0, covered: 0, orphans: 0 }, note: 'a: b', num: '0.1', yes: 'yes', empty: '', list: [], map: {} };
  const y = C.toYaml(o);
  assert.deepEqual(C.parseYaml(y), o);
  assert.match(y, /^documents:\n  - code: PMS-VISION-001/m);
  assert.match(y, /^coverage: \{ total: 0, covered: 0, orphans: 0 \}$/m);
});

t('lists of maps, nested lists and literal blocks', () => {
  const o = { items: [{ id: 'NT-0001', statement: 'A manager can approve leave.', persona: ['PER-02'], status: 'Confirmed', long: 'x'.repeat(130) }],
              doc: '# Title\n\nText: with colon\n  indented\n', plain: 'one line' };
  assert.deepEqual(C.parseYaml(C.toYaml(o)), o);
});

t('sia-chunk answer with a literal document block', () => {
  const ans = 'Here you go\n```sia-chunk\nchunk: B\nrevision: "0.1"\ndocument: |\n  ## 7. Functional requirements\n\n  | Id | Text |\n  | --- | --- |\n  | FR-LMS-001 | Apply for leave |\nsources:\n  - { id: FR-LMS-001, section: "§7.2", pack: [NT-0008], journey: [UJ-LMS-01], screen: [SCR-LMS-02] }\nopen_items:\n  - { id: OI-01, question: Which calendar applies?, owner: Product owner }\nquestions: []\n```\n';
  const r = C.parseAnswer(ans, 'sia-chunk');
  assert.ok(r.ok, r.error);
  assert.equal(r.data.chunk, 'B'); assert.equal(r.data.revision, '0.1');
  assert.match(r.data.document, /^## 7\. Functional requirements\n\n\| Id \| Text \|/);
  assert.deepEqual(r.data.sources[0].pack, ['NT-0008']);
  assert.deepEqual(r.data.questions, []);
});

t('answer errors are readable', () => {
  assert.equal(C.parseAnswer('no fence here', 'sia-gaps').ok, false);
  assert.match(C.parseAnswer('```sia-gaps\nquestions: [unclosed\n```', 'sia-gaps').error, /could not be read/);
});

t('sia-doc keeps inner code fences', () => {
  const ans = '```sia-doc\n# Doc\n\n```text\ninner\n```\n\nEnd\n```\n';
  assert.equal(C.extractFence(ans, 'sia-doc'), '# Doc\n\n```text\ninner\n```\n\nEnd');
});

t('prompt extraction from a prompt file (outer fence closes after the example fence)', () => {
  const md = '# Prompt\n\nintro\n\n```text\nLine 1\n{{A}} and {{B}}\nOUTPUT\n\n```sia-gaps\nquestions: []\n```\n```\n\n## SIA handling (for the page)\n\n| a | b |\n';
  const p = C.extractPrompt(md);
  assert.equal(p, 'Line 1\n{{A}} and {{B}}\nOUTPUT\n\n```sia-gaps\nquestions: []\n```');
  const f = C.fill(p, { A: 'one' });
  assert.deepEqual(f.missing, ['B']); assert.match(f.text, /one and \{\{B\}\}/);
});

t('volume projection: Year n = Year 1 x (1+g)^(n-1)', () => {
  assert.deepEqual(C.projection(300, 15, 5), [300, 345, 397, 456, 525]);
  assert.deepEqual(C.projection(10, 0, 3), [10, 10, 10]);
});

t('ids and revisions', () => {
  assert.equal(C.nextId('RUN-', [], 3), 'RUN-001');
  assert.equal(C.nextId('RUN-', ['RUN-001', 'RUN-009', 'X'], 3), 'RUN-010');
  assert.equal(C.nextId('NT-', ['NT-0012'], 4), 'NT-0013');
  assert.deepEqual(C.nextRevision(['a-r0.1.md', 'a-r0.2.md', 'b-r0.9.md'], 'a'), { n: 3, rev: '0.3', file: 'a-r0.3.md' });
  assert.equal(C.nextRevision([], 'PMS-VISION-001').file, 'PMS-VISION-001-r0.1.md');
  assert.equal(C.latestRevisionFile(['nontech-pack-r0.1.yaml', 'nontech-pack-r0.10.yaml', 'nontech-pack-r0.2.yaml'], 'nontech-pack', '.yaml'), 'nontech-pack-r0.10.yaml');
});

t('event line follows smd-conventions section 8', () => {
  assert.equal(C.eventLine({ date: '2026-12-17', agent: 'Setup', stage: 0, artifact: 'RUN-001', outcome: 'Run started' }),
    'Session: 2026-12-17 · Agent: SIA-Setup · Stage: 0 · Story/Artifact: RUN-001 · Outcome: Run started');
});

t('front-matter matches the SMD conventions, with origin and run', () => {
  const f = C.frontMatter({ code: 'PMS-VISION-001', type: 'Vision', stage: 0, author: 'Rajesh Verma', run: 'RUN-001' });
  assert.match(f, /^---\nsmd:\n  code: PMS-VISION-001\n  type: Vision\n  stage: 0\n/);
  assert.match(f, /  version: 1\.0\n/); assert.match(f, /  origin: sia\n  run: RUN-001\n---\n$/);
  const back = C.parseYaml(f.replace(/^---\n|---\n$/g, ''));
  assert.equal(back.smd.origin, 'sia'); assert.equal(back.smd.version, 1);
});

const DOC = `# PMS – Vision & Objective

## 1. Document control

### 1.1 Version / revision history

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 17-Dec-2026 | Rajesh Verma | Draft from vision canvas |

## 8. Users of the application (personas)

### 8.1 Persona catalogue

| Id | Persona | Who they are | Main goals | Pain points today | Comfort | How often | Device(s) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PER-01 | Employee | Staff | Apply leave | Paper forms | medium | daily | Mobile |
| PER-02 | | | | | | | |

### 8.2 Persona × key feature map

| Feature id | Feature | PER-01 |
| --- | --- | --- |

## 9. Key features

| Id | Feature | Plain words | Persona | Objective | Priority | Phase |
| --- | --- | --- | --- | --- | --- | --- |
| FEAT-01 | Apply for leave | Ask for time off | PER-01 | OBJ-01 | Must | POC |

## 10. Volumes and growth

### 10.1 Baseline volumes (Year 1)

| Id | Volume type | Persona | Year 1 – normal | Year 1 – peak | Peak period | Source |
| --- | --- | --- | --- | --- | --- | --- |
| VOL-01 | Registered users | Employee | 300 | 300 | | user |
| VOL-02 | Concurrent users | Employee | 40 | 200 | month-end | user |

### 10.2 Five-year projection

| Id | Volume type | Year 1 |
| --- | --- | --- |
| VOL-01 | Registered users | 300 |

## 12. Constraints and givens

### 12.2 Technical givens

| Id | Statement | Area | HLD |
| --- | --- | --- | --- |
| TG-01 | Must run on Azure | cloud | |
`;
t('markdown tables and sections', () => {
  const s = C.mdSections(DOC);
  assert.ok(s['8'] && s['8.1'] && s['10.1'] && s['12.2']);
  assert.match(s['8'].text, /8\.2 Persona/); assert.doesNotMatch(s['8.1'].text, /## 9\./);
  assert.deepEqual(C.missingSections(DOC), [2, 3, 4, 5, 6, 7, 11, 13, 14, 15, 16]);
  assert.equal(C.mdTables(s['9'].text)[0].rows.length, 1);
});
t('vision context is read from §8.1, §9, §10.1 and §12.2; empty template rows are dropped', () => {
  const c = C.visionContext(DOC);
  assert.deepEqual(c.personas.map(p => p.id), ['PER-01']); assert.equal(c.personas[0].devices, 'Mobile');
  assert.equal(c.features[0].name, 'Apply for leave'); assert.equal(c.volumes.length, 2); assert.equal(c.tech_givens[0].statement, 'Must run on Azure');
});
t('volume tables are computed, empty cells stay empty', () => {
  const md = C.volumeTables([{ id: 'VOL-01', type: 'Registered users', who: 'Employee', normal: 300, peak: 300, period: '', source: 'user' }, { id: 'VOL-03', type: 'Customer base', who: '', normal: '', peak: '', period: '', source: 'user' }], 15, 5);
  assert.match(md, /\| VOL-01 \| Registered users \| 300 \| 345 \| 397 \| 456 \| 525 \| 525 \|/);
  assert.match(md, /\| VOL-03 \| Customer base \|(\s*\|){6}\s*$/m);
  assert.match(md, /Growth rate used: 15% per year/);
});
t('volume check finds numbers that were changed or dropped', () => {
  const rows = [{ id: 'VOL-01', normal: 300, peak: 300 }, { id: 'VOL-02', normal: 40, peak: 200 }, { id: 'VOL-03', normal: 5, peak: '' }];
  assert.deepEqual(C.checkVolumes(DOC, rows), ['VOL-03']);
  assert.deepEqual(C.checkVolumes(DOC, [{ id: 'VOL-02', normal: 41, peak: 200 }]), ['VOL-02']);
});
t('front-matter is stripped when the answer carries its own', () => {
  assert.equal(C.stripFrontMatter('---\nsmd:\n  code: X\n---\n# Title\n'), '# Title\n');
  assert.equal(C.stripFrontMatter('# Title'), '# Title');
});

const TR = `Sure
\`\`\`sia-translation
expectations:
  - exp: EXP-001
    playback: "Here's what I understood: managers approve leave from their phone."
    items:
      - temp_id: N1
        pack: NT
        statement: A manager can approve or reject a leave request from a mobile phone.
        persona: [PER-02]
        feature: FEAT-04
        module: LMS
        targets: ["BRD module §7", "UX journey"]
        assumed: false
        note: ""
      - temp_id: T1
        pack: T
        statement: The approval screen must work on mobile browsers.
        persona: [PER-02]
        feature: FEAT-04
        module: LMS
        targets: ["HLD Part01 §6"]
        assumed: false
        note: ""
    changes:
      - existing: NT-0001
        relation: refines
        proposal: A manager can approve a leave request within one tap.
  - exp: EXP-099
    playback: "ignored"
    items: []
questions:
  - id: Q1
    about: EXP-001
    question: Should HR see the request too?
    recommended: Yes, read only.
\`\`\`
`;
const PFX = { NT: 'NT-', T: 'T-' };
t('translator answer is read, cleaned, and unknown expectations are skipped', () => {
  const r = C.parseAnswer(TR, 'sia-translation'); assert.ok(r.ok);
  const x = C.readTranslation(r.data, ['EXP-001']);
  assert.ok(x.ok); assert.equal(x.expectations.length, 1); assert.deepEqual(x.skipped, ['EXP-099']);
  const e = x.expectations[0]; assert.equal(e.items.length, 2); assert.equal(e.items[0].pack, 'NT'); assert.deepEqual(e.items[0].targets, ['BRD module §7', 'UX journey']);
  assert.equal(e.changes[0].existing, 'NT-0001'); assert.equal(e.questions[0].recommended, 'Yes, read only.');
  assert.equal(C.readTranslation({ expectations: [] }, ['EXP-001']).ok, false);
});
t('confirming assigns NT-/T- ids, records who and the role, and keeps old items', () => {
  const packs = { NT: { items: [{ id: 'NT-0001', status: 'Confirmed', statement: 'Old', persona: [], targets: [] }] }, T: { items: [] } };
  const e = C.readTranslation(C.parseAnswer(TR, 'sia-translation').data, ['EXP-001']).expectations[0];
  const r = C.confirmItems(packs, e, 'Rajesh Verma', 'Product owner', '2026-12-17', PFX, 4);
  assert.deepEqual(r.ids, ['NT-0002', 'T-0001']); assert.deepEqual(r.touched.sort(), ['NT', 'T']);
  assert.equal(packs.NT.items[1].confirmed_by, 'Rajesh Verma (for Product owner)'); assert.equal(packs.NT.items.length, 2);
});
t('accepting a change marks the old item Changed and links both ways', () => {
  const packs = { NT: { items: [{ id: 'NT-0001', status: 'Confirmed', statement: 'Old', persona: ['PER-02'], feature: 'FEAT-04', module: 'LMS', targets: ['BRD module §7'] }] }, T: { items: [] } };
  const r = C.acceptChange(packs, { existing: 'NT-0001', proposal: 'New' }, { exp: 'EXP-002' }, 'RV', 'Product owner', '2026-12-17', PFX, 4);
  assert.ok(r.ok); assert.equal(packs.NT.items[0].status, 'Changed'); assert.equal(packs.NT.items[0].superseded_by, 'NT-0002');
  assert.equal(packs.NT.items[1].supersedes, 'NT-0001'); assert.equal(packs.NT.items[1].module, 'LMS');
  assert.equal(C.acceptChange(packs, { existing: 'NT-0001', proposal: 'Again' }, { exp: 'EXP-003' }, 'RV', 'PO', 'd', PFX, 4).ok, false);
  assert.equal(C.acceptChange(packs, { existing: 'NT-0042', proposal: 'x' }, { exp: 'EXP-003' }, 'RV', 'PO', 'd', PFX, 4).ok, false);
});
t('a pack file round-trips and counts by status', () => {
  const packs = { NT: { items: [{ id: 'NT-0001', status: 'Confirmed', statement: 'A: with colon, and "quotes"', exp: 'EXP-001', persona: ['PER-02'], feature: 'FEAT-04', module: 'LMS', targets: ['BRD module §7', 'UX journey'], assumed: false, note: '', confirmed_by: 'RV (for Product owner)', confirmed: '2026-12-17' },
    { id: 'NT-0002', status: 'Changed', statement: 'x', persona: [], targets: [] }] } };
  const back = C.readPack(C.packFile('NT', packs, '0.2', 'PMS', '2026-12-17'), 'NT');
  assert.equal(back.rev, '0.2'); assert.equal(back.items[0].statement, 'A: with colon, and "quotes"'); assert.deepEqual(back.items[0].targets, ['BRD module §7', 'UX journey']); assert.equal(back.items[0].assumed, false);
  assert.deepEqual(C.packCounts(back), { confirmed: 1, proposed: 0, changed: 1 });
});
t('changed items send the review chunks that used them back for regeneration', () => {
  const run = { run: 'RUN-001', documents: [{ code: 'D', chunks: [{ id: 'A', status: 'Validated', uses: ['NT-0001'] }, { id: 'B', status: 'Draft', uses: ['NT-0009'] }, { id: 'C', status: 'Draft' }] }] };
  const r = C.markStale(run, ['NT-0001'], 'Requirement NT-0001 changed');
  assert.equal(r.count, 1); assert.equal(r.run.documents[0].chunks[0].status, 'Needs-regeneration'); assert.equal(r.run.documents[0].chunks[1].status, 'Draft');
});
t('prompt inputs: context summary, pack index and expectation list', () => {
  const c = C.contextSummary({ personas: [{ id: 'PER-01', name: 'Employee', goals: 'Apply leave' }], features: [{ id: 'FEAT-01', name: 'Leave', personas: 'PER-01', priority: 'Must' }], volumes: [{ type: 'Users', normal: '300', peak: '' }], tech_givens: [{ id: 'TG-01', statement: 'Must run on Azure' }] });
  assert.match(c.PERSONAS, /PER-01: Employee – Apply leave/); assert.match(c.VOLUMES_SUMMARY, /Users: normal 300/); assert.equal(C.contextSummary({}).FEATURES, '(none)');
  assert.equal(C.packIndex({ NT: { items: [] }, T: { items: [] } }), '(none yet)');
  assert.match(C.expectationsText([{ exp: 'EXP-001', by: 'Asha', text: 'Managers\napprove', clarifications: ['Q: x A: y'] }]), /EXP-001 \| raised by Asha \| "Managers approve"\n  Clarifications: Q: x A: y/);
});

const JR = `\`\`\`sia-journeys
journeys:
  - id: UJ-LMS-01
    name: Decide a leave request
    module: LMS
    actor: Manager
    trigger: A request is waiting
    screens: [SCR-LMS-01, SCR-LMS-02]
    outcome: Request approved or rejected
    covers: [NT-0001, NT-0002]
  - id: UJ-SYS-01
    name: Nightly balance update
    module: LMS
    actor: System (scheduled job)
    trigger: Every night
    screens: []
    outcome: Balances updated
    covers: [NT-0001]
screens:
  - id: SCR-LMS-01
    name: Pending requests
    roles: [Manager]
    purpose: Shows the requests waiting for a decision.
    fields:
      - { f: Employee, ctl: Text, req: false, src: Employee.name }
    actions: []
    rules: []
    covers: [NT-0001]
  - id: SCR-LMS-02
    name: Decide request
    roles: [Manager]
    purpose: Lets a manager approve or reject.
    fields: []
    actions:
      - { a: Approve, who: Manager, res: Request approved, st: "Submitted → Approved", msg: "Leave approved." }
    rules:
      - A rejection needs a reason | really.
    covers: [NT-0001, NT-0002]
questions:
  - id: Q1
    about: SCR-LMS-02
    question: Who is told after a decision?
    recommended: The employee.
\`\`\``;
const ITEMS = [{ id: 'NT-0001', statement: 'A manager can approve a leave request.', persona: ['PER-02'], feature: 'FEAT-04' }, { id: 'NT-0002', statement: 'A manager can reject a leave request.', persona: ['PER-02'], feature: 'FEAT-04' }, { id: 'NT-0003', statement: 'Balances are shown.', persona: [], feature: 'FEAT-05' }];
t('journeys answer is checked against confirmed requirements and coverage', () => {
  const r = C.readJourneys(C.parseAnswer(JR, 'sia-journeys').data, ITEMS);
  assert.ok(r.ok); assert.equal(r.journeys.length, 2); assert.equal(r.screens.length, 2); assert.equal(r.blocking, 0); assert.deepEqual(r.uncovered, ['NT-0003']); assert.deepEqual(r.issues.orphanScreens, []);
  const bad = C.readJourneys({ journeys: [{ id: 'J1', name: 'x', screens: ['SCR-X-09'], covers: ['NT-9999'] }, { id: 'UJ-A-01', name: 'y', screens: [], covers: [] }], screens: [{ id: 'SCR-A-01', name: 'z', covers: ['NT-0001'] }] }, ITEMS);
  assert.ok(bad.blocking >= 4); assert.deepEqual(bad.issues.badIds, ['J1']); assert.deepEqual(bad.issues.unknownCovers, ['J1: NT-9999']); assert.deepEqual(bad.issues.noCovers, ['UJ-A-01']); assert.deepEqual(bad.issues.orphanScreens, ['SCR-A-01']);
  assert.equal(C.readJourneys({ journeys: [] }, ITEMS).ok, false);
});
t('only confirmed items of the module are offered; existing index lines are listed', () => {
  const pack = { items: [{ id: 'NT-0001', status: 'Confirmed', module: 'LMS' }, { id: 'NT-0002', status: 'Changed', module: 'LMS' }, { id: 'NT-0003', status: 'Confirmed', module: 'AMS' }, { id: 'NT-0004', status: 'Confirmed', module: 'ALL' }] };
  assert.deepEqual(C.nonTechForModule(pack, 'LMS').map(i => i.id), ['NT-0001', 'NT-0004']);
  assert.match(C.nonTechText(ITEMS.slice(0, 1), ['Q: x A: y']), /NT-0001 \| A manager can approve a leave request\. \| PER-02 \| FEAT-04\n\nCLARIFICATIONS[^\n]*\n- Q: x A: y/);
  assert.equal(C.existingIndexText('| UJ-<MOD>-01 | <e.g. x> |\n| UJ-LMS-01 | Apply for leave | Employee |\n| SCR-LMS-02 | Apply | LMS |'), 'UJ-LMS-01 Apply for leave\nSCR-LMS-02 Apply');
});
t('journey index and UX summaries are assembled from the structured answer', () => {
  const r = C.readJourneys(C.parseAnswer(JR, 'sia-journeys').data, ITEMS), o = { prj: 'PMS', module: 'LMS', author: 'Rajesh Verma', date: '2026-12-17', rev: '0.1', summaryFile: 'PMS-UXS-LMS-r0.1.md', journeys: r.journeys, screens: r.screens, questions: r.questions };
  const idx = C.journeyIndexMd(o);
  assert.match(idx, /\| UJ-LMS-01 \| Decide a leave request \| LMS \| Manager \| A request is waiting \| SCR-LMS-01 → SCR-LMS-02 \| Request approved or rejected \|/);
  assert.match(idx, /\| UJ-SYS-01 \| .* \| n\/a \(backend\) \|/); assert.match(idx, /\| SCR-LMS-02 \| Decide request \| LMS \| Manager \| \(not yet produced\) \| PMS-UXS-LMS-r0\.1\.md \|/);
  assert.match(idx, /\| UJ-LMS-01 \| NT-0001, NT-0002 \|/);
  const ux = C.uxSummariesMd(o);
  assert.match(ux, /# UX Summary – SCR-LMS-02 Decide request/); assert.match(ux, /\| Approve \| Manager \| Request approved \| Submitted → Approved \| Leave approved\. \|/);
  assert.match(ux, /\| R1 \| A rejection needs a reason \/ really\. \|/); assert.match(ux, /\| SCR-LMS-01 \| \(end of journey\) \| Step in UJ-LMS-01 \|/); assert.match(ux, /Who is told after a decision\? \(suggested: The employee\.\)/);
  assert.ok(!/\bAI\b|assistant|prompt/i.test(idx + ux));
  assert.deepEqual(C.journeyLinks(r.journeys, r.screens)['SCR-LMS-02'], ['NT-0001', 'NT-0002']);
});

const CH = `\`\`\`sia-chunk
chunk: B
revision: "0.1"
document: |
  ## 7. Functional requirements

  | Id | Requirement | Source |
  | --- | --- | --- |
  | FR-LMS-001 | A manager can approve a leave request. | NT-0001 |
  | FR-LMS-002 | A manager can reject a leave request. | NT-0002 |

  ### 7.1 SCR-LMS-01 – Pending requests
sources:
  - { id: FR-LMS-001, section: "§7.1", pack: [NT-0001], journey: [UJ-LMS-01], screen: [SCR-LMS-01] }
  - { id: FR-LMS-002, section: "§7.1", pack: [NT-0002], journey: [UJ-LMS-01], screen: [SCR-LMS-01] }
open_items:
  - { id: OI-01, question: Who is told after a decision?, owner: Product owner }
questions:
  - { id: Q1, section: "§7", question: Should HR see requests too?, recommended: Yes }
\`\`\``;
t('a BRD chunk answer is read with its sections, sources and questions', () => {
  const def = C.BRD_CHUNKS[1], items = [{ id: 'NT-0001' }, { id: 'NT-0002' }, { id: 'NT-0003' }];
  const r = C.readChunk(C.parseAnswer(CH, 'sia-chunk').data, { def, mod: 'LMS', items, others: [] });
  assert.ok(r.ok); assert.equal(r.sources.length, 2); assert.equal(r.blocking, 0); assert.deepEqual(r.sec, { missing: [], extra: [] }); assert.match(r.text, /^## 7\. Functional requirements/); assert.equal(r.questions.length, 1); assert.equal(r.open_items[0].id, 'OI-01');
  const w = C.readChunk(C.parseAnswer(CH, 'sia-chunk').data, { def: C.BRD_CHUNKS[2], mod: 'LMS', items, others: [] }); assert.equal(w.ok, false);
  const wrong = C.readChunk({ ...C.parseAnswer(CH, 'sia-chunk').data, chunk: 'C' }, { def, mod: 'LMS', items, others: [] }); assert.equal(wrong.ok, false);
});
t('chunk problems are found: missing or extra sections, unknown pack ids, no pack id, repeated ids', () => {
  const base = { document: '## 6. Status\n\ntext FR-LMS-001 FR-LMS-001', sources: [{ id: 'FR-LMS-001', pack: ['NT-9'] }, { id: 'FR-LMS-001', pack: [] }, { id: 'XX', pack: ['NT-0001'] }] };
  const r = C.readChunk(base, { def: C.BRD_CHUNKS[1], mod: 'LMS', items: [{ id: 'NT-0001' }], others: ['FR-LMS-001'] });
  assert.deepEqual(r.sec, { missing: ['7'], extra: ['6'] }); assert.deepEqual(r.issues.unknownPack, ['FR-LMS-001: NT-9']); assert.deepEqual(r.issues.duplicates, ['FR-LMS-001']); assert.ok(r.issues.crossDup.length >= 1); assert.deepEqual(r.issues.noPack, ['FR-LMS-001']); assert.deepEqual(r.issues.badIds, ['XX']); assert.deepEqual(r.issues.notInText, ['XX']); assert.ok(r.blocking > 4);
});
t('chunks merge in section order and split back out; a regenerated chunk replaces only itself', () => {
  const m = C.mergeChunks({ B: { rev: '0.2', text: '## 7. X\n\nb' }, A: { rev: '0.1', text: '## 1. Doc\n\na' } });
  assert.ok(m.indexOf('sia-chunk A') < m.indexOf('sia-chunk B')); const s = C.splitChunks(m); assert.deepEqual(Object.keys(s), ['A', 'B']); assert.equal(s.B.rev, '0.2'); assert.equal(s.A.text, '## 1. Doc\n\na');
  const m2 = C.mergeChunks({ ...s, B: { rev: '0.3', text: '## 7. Y' } }); assert.equal(C.splitChunks(m2).A.text, '## 1. Doc\n\na'); assert.equal(C.splitChunks(m2).B.rev, '0.3');
});
t('coverage: every confirmed item is named, every entry names a confirmed item', () => {
  const items = [{ id: 'NT-0001' }, { id: 'NT-0002' }];
  const r = C.coverageReport(items, { B: { sources: [{ id: 'FR-LMS-001', pack: ['NT-0001'] }, { id: 'BR-LMS-001', pack: ['NT-0099'] }] } });
  assert.deepEqual(r.uncovered, ['NT-0002']); assert.deepEqual(r.unlinked, ['BR-LMS-001']); assert.equal(r.pass, false);
  assert.equal(C.coverageReport(items, { B: { sources: [{ id: 'FR-LMS-001', pack: ['NT-0001', 'NT-0002'] }] } }).pass, true); assert.equal(C.coverageReport(items, {}).pass, false);
});
t('anchor extract and shadow counts use headings and ids only', () => {
  const md = '# T\n\n## 2. Introduction\n\n### Glossary\n\ng\n\n## 4. Stakeholders and roles\n\nr\n\n## 5. Other\n\no\n\n## 6. Cross-module business rules\n\nx\n';
  const e = C.extractTopSections(md, ['4', '6'], /glossary/i); assert.match(e, /## 4\. Stakeholders/); assert.match(e, /## 6\. Cross-module/); assert.ok(!/## 5\./.test(e));
  const n = C.docCounts('## 1. A\n### 1.1 B\n## 7. C\nFR-LMS-001 FR-LMS-002 FR-LMS-001 BR-LMS-001 SCR-LMS-02 SCR-LMS-02', 'LMS');
  assert.deepEqual(n, { sections: 2, subsections: 1, ids: { FR: 2, BR: 1, SCR: 1 }, screens: ['SCR-LMS-02'] });
});
t('review: validate per role, send back needs a comment, blocked states', () => {
  const run = { documents: [{ code: 'D', path: 'sia/runs/RUN-001/docs/02-brd/D-r0.1.md', chunks: [
    { id: 'A', reviewers: ['PO', 'BA'], status: 'Draft', rev: 1 }, { id: 'B', reviewers: ['BA'], status: 'Draft', rev: 1, coverage: 'Fail' },
    { id: 'C', reviewers: ['BA'], status: 'Needs-regeneration', rev: 1, stale_reason: 'NT-1 changed' }, { id: 'N', reviewers: ['BA'], status: 'Not started', rev: null } ] }] };
  const a = { doc: 'D', by: 'Rajesh Verma', date: '2026-12-18' };
  const r1 = C.applyReview(run, { ...a, chunk: 'A', role: 'PO', decision: 'validate' }); assert.equal(r1.status, 'In-review'); assert.deepEqual(r1.left, ['BA']); assert.equal(r1.stage, 2);
  assert.ok(C.applyReview(r1.run, { ...a, chunk: 'A', role: 'PO', decision: 'validate' }).error);
  const r2 = C.applyReview(r1.run, { ...a, chunk: 'A', role: 'BA', decision: 'validate' }); assert.equal(r2.status, 'Validated'); assert.equal(r2.run.documents[0].chunks[0].on_behalf_of, 'PO, BA');
  assert.ok(C.applyReview(r2.run, { ...a, chunk: 'A', role: 'BA', decision: 'validate' }).error);
  assert.match(C.applyReview(run, { ...a, chunk: 'B', role: 'BA', decision: 'validate' }).error, /Coverage/);
  assert.match(C.applyReview(run, { ...a, chunk: 'C', role: 'BA', decision: 'validate' }).error, /regeneration/);
  assert.ok(C.applyReview(run, { ...a, chunk: 'N', role: 'BA', decision: 'validate' }).error);
  assert.ok(C.applyReview(run, { ...a, chunk: 'A', role: 'Sponsor', decision: 'validate' }).error);
  assert.ok(C.applyReview(run, { ...a, by: ' ', chunk: 'A', role: 'PO', decision: 'validate' }).error);
  assert.ok(C.applyReview(run, { ...a, chunk: 'A', role: 'PO', decision: 'send-back' }).error);
  const sb = C.applyReview(r1.run, { ...a, chunk: 'A', role: 'BA', decision: 'send-back', comment: 'Fix §3' }); assert.equal(sb.status, 'Rework'); assert.equal(sb.run.documents[0].chunks[0].reviews.length, 1);
  assert.ok(C.applyReview(sb.run, { ...a, chunk: 'A', role: 'PO', decision: 'validate' }).error);
  assert.equal(run.documents[0].chunks[0].status, 'Draft');
});
t('chunk D may cite ids from earlier chunks; other chunks may not repeat them', () => {
  const items = [{ id: 'NT-0001' }], doc = '## 10. N\n\nx\n\n## 11. J\n\nx\n\n## 12. R\n\nx\n\n## 13. V\n\nx\n\n## 14. A\n\nx\n\n## 15. T\n\nFR-LMS-001\n\n## 16. O\n\nx\n\n## 17. P\n\nx';
  const d = C.readChunk({ document: doc, sources: [{ id: 'FR-LMS-001', section: '15', pack: ['NT-0001'] }] }, { def: C.BRD_CHUNKS.find(x => x.id === 'D'), mod: 'LMS', items, others: ['FR-LMS-001'] });
  assert.deepEqual(d.issues.crossRef, ['FR-LMS-001']); assert.equal(d.issues.crossDup.length, 0); assert.equal(d.blocking, 0);
  const c = C.readChunk({ document: '## 8. A\n\nFR-LMS-001\n\n## 9. B\n\nx', sources: [{ id: 'FR-LMS-001', section: '8', pack: ['NT-0001'] }] }, { def: C.BRD_CHUNKS.find(x => x.id === 'C'), mod: 'LMS', items, others: ['FR-LMS-001'] });
  assert.deepEqual(c.issues.crossDup, ['FR-LMS-001']); assert.ok(c.blocking > 0);
});
t('tool words: names of tools are flagged with context, ordinary words are not', () => {
  assert.equal(C.toolHits('The employee is prompted to refresh. A prompt message is shown after saving.'), false);
  assert.ok(C.toolHits('Drafted by an AI tool for the team')[0].includes('AI'));
  assert.ok(C.toolHits('Run this prompt again')[0].includes('this prompt'));
  assert.equal(C.toolHits('Leave is recorded. Please contact the manager.'), false);
});

/* ---------- HLD Part02 in the artifact factory ---------- */
const FA = `## 1. Document control

### 1.1 Version / revision history

| Version | Revision | Date | Author | Change remark |
| --- | --- | --- | --- | --- |
| 1.0 | 0.1 | 18-Dec-2026 | Rajesh Verma | first |

### 1.2 Review and approval

| Role | Name |
| --- | --- |

## 2. Introduction

### 2.1 Reference documents

## 3. Module

### 3.1 Preread

#### 3.1.5 System function index

| Function id | System function | Type |
| --- | --- | --- |
| LMS0010 | View leave summary | Screen |
| LMS0020 | Cancel a waiting leave request | Screen |
| LMS0030 | Submit | Screen |

Text mentioning | LMS0099 | not in the index table.`;
const F1 = `### 3.2 Leave system functions\n\nIntro text.\n\n#### 3.2.1 LMS0010 – View leave summary (Module: LMS, Draft)\n\nBody one.`;
const F2 = `#### 3.2.2 LMS0020 – Cancel a waiting leave request (Module: LMS, Draft)\n\nBody two.`;
t('HLD chunk ids like F-A are split and merged in order', () => {
  const doc = C.mergeChunks({ 'F-B': { rev: '0.2', text: F1 }, 'F-A': { rev: '0.1', text: FA } }, C.HLD2_CHUNKS);
  assert.ok(doc.indexOf('sia-chunk F-A rev 0.1') < doc.indexOf('sia-chunk F-B rev 0.2'));
  const back = C.splitChunks(doc);
  assert.deepEqual(Object.keys(back), ['F-A', 'F-B']); assert.equal(back['F-B'].rev, '0.2'); assert.equal(back['F-A'].text, FA);
  assert.deepEqual(Object.keys(C.splitChunks(C.mergeChunks({ A: { rev: '0.1', text: '## 1. x' } }))), ['A']);
});
t('function index is read from §3.1.5 only, in order', () => {
  assert.deepEqual(C.functionIndex(FA, 'LMS').map(f => f.id + ':' + f.n), ['LMS0010:1', 'LMS0020:2', 'LMS0030:3']);
  assert.deepEqual(C.functionIndex('no index here', 'LMS'), []);
});
t('F-B grows one function per run and a redo replaces the chapter', () => {
  assert.deepEqual(C.splitFunctions(F1).funcs.map(f => f.id), ['LMS0010']);
  const two = C.addFunction(F1, F2); assert.deepEqual(C.splitFunctions(two).funcs.map(f => f.id), ['LMS0010', 'LMS0020']); assert.ok(two.startsWith('### 3.2 Leave'));
  const redo = C.addFunction(two, F2.replace('Body two', 'Body two again')); const f = C.splitFunctions(redo).funcs;
  assert.equal(f.length, 2); assert.ok(f[1].text.includes('again')); assert.ok(redo.includes('Intro text.'));
  assert.ok(C.addFunction('', F1).includes('### 3.2'));
});
t('HLD section check: F-A needs §1, §2, §3.1 and rejects §3.2; F-B needs a function chapter', () => {
  const [A, B, Cc] = C.HLD2_CHUNKS;
  assert.deepEqual(C.checkHldChunk(A, FA, false), { missing: [], extra: [] });
  assert.deepEqual(C.checkHldChunk(A, FA + '\n\n### 3.2 Functions', false).extra, ['3.2']);
  assert.deepEqual(C.checkHldChunk(A, '## 1. x\n\n## 2. y', false).missing, ['3.1']);
  assert.deepEqual(C.checkHldChunk(B, F1, false), { missing: [], extra: [] });
  assert.deepEqual(C.checkHldChunk(B, F2, true), { missing: [], extra: [] });
  assert.equal(C.checkHldChunk(B, F2, false).missing[0], '3.2');
  assert.equal(C.checkHldChunk(B, '### 3.2 Functions\n\nnothing', false).missing.length, 1);
  assert.deepEqual(C.checkHldChunk(Cc, '## 4. NFR\n\n### 4.1 NFR summary\n\n## 5. Appendix', false), { missing: [], extra: [] });
});
const BRDTXT = `## 7\n| FR-LMS-001 | x |\n| FR-LMS-002 | y |\nBR-LMS-001 NFR-LMS-01 NOT-LMS-01 JOB-LMS-01 DEP-LMS-01 US-LMS-001\n\n## 13. NFR\n\n| Volume type | Year 1 | Growth % per year | Peak |\n| --- | --- | --- | --- |\n| Registered users (VOL-01) | 100 | 15% | |\n\nafter`;
t('BRD ids and the volumes table are read from the BRD draft', () => {
  assert.deepEqual(C.brdRequirementIds(BRDTXT, 'LMS'), ['BR-LMS-001', 'FR-LMS-001', 'FR-LMS-002', 'NFR-LMS-01']);
  assert.ok(C.brdIdSet(BRDTXT, 'LMS').has('NOT-LMS-01')); assert.ok(!C.brdIdSet(BRDTXT, 'AMS').has('FR-LMS-001'));
  assert.equal(C.volumeTableFromBrd(BRDTXT).split('\n').length, 3); assert.equal(C.volumeTableFromBrd('none'), '');
});
const ans = o => ({ part: 'Part02', chunk: 'F-B', document: F2, sources: [{ id: 'LMS0020', kind: 'function', section: '§3.2.2', brd: ['FR-LMS-001'], ux: ['SCR-LMS-01'], pack: ['T-0001'] }, { id: 'API-LMS-03', kind: 'api', section: '§3.2.2.5.5', brd: ['FR-LMS-001'] }], open_items: [], questions: [], anchor_changes: [{ document: 'Part02 anchor', change: 'add x', reason: 'y' }], ...o });
const rc = o => ({ def: C.HLD2_CHUNKS[1], mod: 'LMS', brd: C.brdIdSet(BRDTXT, 'LMS'), others: [{ id: 'LMS0010', kind: 'function' }, { id: 'API-LMS-01', kind: 'api' }], prevText: F1, ...o });
t('an HLD answer that follows the contract is accepted', () => {
  const r = C.readHldChunk(ans({ document: F2 + '\nAPI-LMS-03' }), rc());
  assert.ok(r.ok); assert.equal(r.blocking, 0); assert.equal(r.sources.length, 2); assert.equal(r.anchor_changes.length, 1); assert.equal(r.sources[1].ux.length, 0);
});
t('HLD answers are blocked for unknown BRD ids, missing trace, wrong kind, clashing API ids and wrong chunk or part', () => {
  const r = C.readHldChunk(ans({ sources: [
    { id: 'LMS0020', kind: 'function', brd: ['FR-LMS-999'] }, { id: 'API-LMS-01', kind: 'api', brd: ['FR-LMS-001'] }, { id: 'API-LMS-04', kind: 'api', brd: [] }, { id: 'X', kind: 'widget', brd: ['FR-LMS-001'] }, { id: 'API-LMS-05', kind: 'api', brd: [], cross_cutting: true }] }), rc());
  assert.deepEqual(r.issues.unknownBrd, ['LMS0020: FR-LMS-999']); assert.deepEqual(r.issues.crossDup, ['API-LMS-01']); assert.deepEqual(r.issues.noTrace, ['API-LMS-04']); assert.deepEqual(r.issues.badKind, ['X']);
  assert.ok(r.blocking >= 4);
  assert.ok(!C.readHldChunk(ans({ chunk: 'F-A' }), rc()).ok); assert.ok(!C.readHldChunk(ans({ part: 'Part03' }), rc()).ok); assert.ok(!C.readHldChunk(ans({ document: '' }), rc()).ok);
});
t('a function already in the index is a reference, not a clash; sections are checked', () => {
  const r = C.readHldChunk(ans({ document: F1, sources: [{ id: 'LMS0010', kind: 'function', brd: ['FR-LMS-001'] }] }), rc({ prevText: '' }));
  assert.deepEqual(r.issues.crossRef, ['LMS0010']); assert.equal(r.blocking, 0);
  const x = C.readHldChunk(ans({ document: '## 4. NFR\n\n' + F2 }), rc()); assert.deepEqual(x.sec.extra, ['4']); assert.ok(x.blocking > 0);
});
t('HLD coverage counts BRD ids named by any entry and flags entries without a BRD id', () => {
  const req = ['FR-LMS-001', 'FR-LMS-002', 'BR-LMS-001'];
  const c = C.hldCoverage(req, { 'F-A': { sources: [{ id: 'LMS0010', kind: 'function', brd: ['FR-LMS-001', 'BR-LMS-001'] }] }, 'F-B': { sources: [{ id: 'API-LMS-01', kind: 'api', brd: [] }, { id: 'LMS0100', kind: 'function', brd: [], cross_cutting: true }, { id: 'EV', kind: 'event', brd: [] }] } });
  assert.deepEqual(c.uncovered, ['FR-LMS-002']); assert.deepEqual(c.orphans, ['API-LMS-01']); assert.equal(c.covered, 2); assert.equal(c.pass, false);
  assert.equal(C.hldCoverage(req, { x: { sources: [{ id: 'L', kind: 'function', brd: req }] } }).pass, true);
});
t('the F-B sidecar entry accumulates across runs and keeps closed items', () => {
  const prev = { rev: '0.2', sources: [{ id: 'LMS0010', kind: 'function' }, { id: 'API-LMS-01', kind: 'api' }], open_items: [{ id: 'OI-D10', question: 'q', owner: 'o' }], closed_items: [{ id: 'OI-D11', decision: 'd' }], anchor_changes: [{ document: 'd', change: 'c1', reason: 'r' }] };
  const m = C.mergeHldSide(prev, { sources: [{ id: 'LMS0020', kind: 'function' }, { id: 'LMS0010', kind: 'function', section: 'new' }], open_items: [{ id: 'OI-D12', question: 'q', owner: 'o' }], questions: [], anchor_changes: [{ document: 'd', change: 'c2', reason: 'r' }] }, '0.3');
  assert.deepEqual(m.sources.map(x => x.id), ['API-LMS-01', 'LMS0020', 'LMS0010']); assert.equal(m.rev, '0.3');
  assert.deepEqual(m.open_items.map(o => o.id), ['OI-D10', 'OI-D12']); assert.equal(m.closed_items.length, 1); assert.equal(m.anchor_changes.length, 2);
  assert.equal(C.mergeHldSide(null, { sources: [], open_items: [], questions: [], anchor_changes: [] }, '0.1').closed_items, undefined);
});
t('every revision adds one row to the §1.1 table; carry text lists open and closed items', () => {
  const out = C.addRevisionRow(FA, { version: '1.0', rev: '0.2', date: C.docDate('2026-12-18'), author: 'Rajesh Verma', remark: 'F-B' });
  const rows = out.split('\n').filter(l => /^\| 1\.0 \|/.test(l)); assert.equal(rows.length, 2); assert.equal(rows[1], '| 1.0 | 0.2 | 18-Dec-2026 | Rajesh Verma | F-B |');
  assert.ok(out.indexOf(rows[1]) < out.indexOf('### 1.2')); assert.equal(C.addRevisionRow('no heading', { version: '1', rev: '1', date: 'd', author: 'a', remark: 'r' }), 'no heading');
  const t2 = C.carryText({ 'F-B': { open_items: [{ id: 'OI-D01', question: 'q1', owner: 'EA' }, { id: 'OI-D10', question: 'q2', owner: 'DBA' }], closed_items: [{ id: 'OI-D10', decision: 'done' }] } });
  assert.ok(/OPEN ITEMS[\s\S]*OI-D01/.test(t2) && !/- OI-D10: q2/.test(t2) && /CLOSED ITEMS[\s\S]*OI-D10: done/.test(t2));
});

t('a repeated opening fence is read from the last one', () => {
  const ans = 'Here it is.\n```sia-chunk\n```sia-chunk\npart: Part02\nchunk: F-B\n```\n```\n';
  assert.equal(C.parseAnswer(ans, 'sia-chunk').data.chunk, 'F-B');
  assert.equal(C.extractFence('```sia-chunk\na: 1\n```', 'sia-chunk'), 'a: 1');
});

t('an answer that lost the indent under document, or used * bullets, is mended and read', () => {
  const ans = '```sia-chunk\npart: Part02\nchunk: F-B\ndocument: |\n  #### 3.2.2 X\n\n  ```mermaid\n  graph TD\n\n```\n\nText at column 0.\nsources:\n\n* { id: LMS0020, kind: function, brd: [FR-LMS-001] }\nopen_items: []\n```\n\n```\n';
  const r = C.parseAnswer(ans, 'sia-chunk');
  assert.ok(r.ok && r.repaired); assert.ok(r.data.document.includes('Text at column 0.')); assert.equal(r.data.sources[0].id, 'LMS0020');
  assert.equal(C.parseAnswer('```sia-chunk\na: 1\n```', 'sia-chunk').repaired, undefined);
});

t('an event listed in the F-A catalogue is a reference when a function chapter emits it; clashes with other chapters still block', () => {
  const [, B] = C.HLD2_CHUNKS, base = { def: B, mod: 'LMS', brd: new Set(['FR-LMS-001']), prevText: F1 };
  const a = o => ans({ document: F2 + '\nlms.leave-request.cancelled', sources: [{ id: 'LMS0020', kind: 'function', brd: ['FR-LMS-001'] }, { id: 'lms.leave-request.cancelled', kind: 'event', brd: ['FR-LMS-001'] }], ...o });
  const ok = C.readHldChunk(a(), { ...base, others: [{ id: 'lms.leave-request.cancelled', kind: 'event', chunk: 'F-A' }] });
  assert.deepEqual(ok.issues.crossRef, ['lms.leave-request.cancelled']); assert.deepEqual(ok.issues.crossDup, []); assert.equal(ok.blocking, 0);
  const bad = C.readHldChunk(a(), { ...base, others: [{ id: 'lms.leave-request.cancelled', kind: 'event', chunk: 'F-B' }] });
  assert.deepEqual(bad.issues.crossDup, ['lms.leave-request.cancelled']);
});

t('F-C sources named by section number are read as sections, checked against the headings, and need no BRD id', () => {
  const [, , Cc] = C.HLD2_CHUNKS, doc = '## 4. NFR\n\n### 4.1 Performance\n\ntext\n\n### 4.2 Inventory\n\n## 5. Appendix\n\n### 5.1 Glossary\n';
  const mk = src => C.readHldChunk({ part: 'Part02', chunk: 'F-C', document: doc, sources: src }, { def: Cc, mod: 'LMS', brd: new Set(['NFR-LMS-01']), others: [], prevText: '' });
  const r = mk([{ id: '§4.1', brd: ['NFR-LMS-01'] }, { id: '4.2' }, { id: '§5.1', kind: 'section' }]);
  assert.equal(r.blocking, 0); assert.deepEqual(r.sources.map(x => x.id + ':' + x.kind), ['§4.1:section', '§4.2:section', '§5.1:section']);
  assert.deepEqual(mk([{ id: '§4.9', brd: [] }]).issues.notInText, ['§4.9']);
  assert.deepEqual(C.hldCoverage(['NFR-LMS-01'], { 'F-C': { sources: r.sources } }).uncovered, []);
  assert.deepEqual(C.readHldChunk({ part: 'Part02', chunk: 'F-C', document: doc, sources: [{ id: 'LMS0010' }] }, { def: Cc, mod: 'LMS', brd: new Set(), others: [], prevText: '' }).issues.badKind, ['LMS0010']);
});

const PACK = `id: TST
name: Test pack
domain: it
standard: A standard
status: Starter
rules:
  - id: TST-01
    title: "First"
    statement: "Do the first thing."
    stages: [2, 3]
    artifacts: [BRD, HLD]
  - id: TST-02
    title: "Second"
    statement: "Do the second thing."
    stages: [3]
    artifacts: [HLD]
`;
t('a compliance pack is read, checked and filtered by stage and artifact', () => {
  const p = C.readCompliancePack(PACK); assert.equal(p.id, 'TST'); assert.equal(p.domain, 'it'); assert.equal(p.rules.length, 2); assert.deepEqual(p.rules[0].stages, [2, 3]);
  assert.throws(() => C.readCompliancePack('name: x'), /no id/); assert.throws(() => C.readCompliancePack('id: A\nrules: []'), /no rules/);
  assert.throws(() => C.readCompliancePack(PACK.replace('TST-02', 'TST-01')), /used twice/);
  const prof = { compliance: ['TST'] };
  assert.deepEqual(C.activeCompliance(prof, [p], 3, 'HLD').map(x => x.rules.length), [2]);
  assert.deepEqual(C.activeCompliance(prof, [p], 2, 'BRD')[0].rules.map(r => r.id), ['TST-01']);
  assert.deepEqual(C.activeCompliance(prof, [p], 2, 'HLD')[0].rules.map(r => r.id).length, 1);
  assert.deepEqual(C.activeCompliance({ compliance: [] }, [p], 3, 'HLD'), []); assert.deepEqual(C.activeCompliance(null, [p], 3, 'HLD'), []);
  assert.deepEqual(C.activeCompliance(prof, [p], 4, 'STORY'), []);
});
t('the compliance text lists the rules and is empty when none apply', () => {
  const p = C.readCompliancePack(PACK), txt = C.complianceText(C.activeCompliance({ compliance: ['TST'] }, [p], 3, 'HLD'));
  assert.ok(txt.includes('COMPLIANCE RULES TO APPLY') && txt.includes('- TST-02 Second: Do the second thing.') && txt.includes('Test pack (TST) – A standard'));
  assert.equal(C.complianceText([]), '');
});
t('the profile round-trips and a template outline skips fenced lines and front matter', () => {
  const y = C.profileYaml({ project: 'PMS', saved_by: 'R', date: '2026-12-19', compliance: ['TOGAF', 'SAFE'] }), r = C.readProfile(y);
  assert.deepEqual(r.compliance, ['SAFE', 'TOGAF']); assert.equal(r.project, 'PMS'); assert.deepEqual(C.readProfile(C.profileYaml({ compliance: ['A'] })).compliance, ['A']);
  const o = C.templateOutline('---\ntype: x\n---\n# Title\n\n## 1. One\n\n```\n## not a heading\n```\n### 1.1 Sub\n#### 1.1.1 Deep\n##### too deep');
  assert.deepEqual(o.map(h => h.lvl + h.text), ['2' + '1. One', '3' + '1.1 Sub', '4' + '1.1.1 Deep']);
});

const LLM = { profiles: [
  { id: 'long-g', provider: 'google', model: 'm1', purpose: 'long', max_prompt_chars: 900000, key_env: 'GOOGLE_API_KEY' },
  { id: 'main-a', provider: 'anthropic', model: 'm2', purpose: 'drafting', max_prompt_chars: 200000, key_env: 'ANTHROPIC_API_KEY' },
  { id: 'local', provider: 'ollama', model: 'm3', purpose: 'summaries', max_prompt_chars: 30000, key_env: '' }],
  rules: [
  { id: 'R1', when: { prompt_type: 'HLD', stage: '3', chunk: 'F-B', min_chars: 0, max_chars: 0 }, use: ['main-a', 'long-g'] },
  { id: 'R2', when: { prompt_type: '', stage: '', chunk: '', min_chars: 100000, max_chars: 0 }, use: ['long-g'] },
  { id: 'R3', when: { prompt_type: 'vision', stage: '', chunk: '', min_chars: 0, max_chars: 0 }, use: ['local', 'main-a'] }] };
t('a model configuration round-trips, is checked, and never holds a key', () => {
  const back = C.readLlmConfig(C.llmYaml(LLM)); assert.deepEqual(back, LLM); assert.deepEqual(C.checkLlmConfig(LLM), []);
  const bad = C.checkLlmConfig({ profiles: [{ id: 'manual', provider: 'openai', model: '', purpose: '', max_prompt_chars: 0, key_env: 'sk-abc123' }, { id: 'x', provider: 'openai', model: 'm', purpose: '', max_prompt_chars: 0, key_env: '' }], rules: [{ id: 'R', when: { prompt_type: 'XYZ', stage: '', chunk: '', min_chars: 5, max_chars: 2 }, use: ['nope'] }] });
  assert.ok(bad.some(x => /reserved/.test(x)) && bad.some(x => /never the key itself/.test(x)) && bad.some(x => /name the model/.test(x)) && bad.some(x => /Profile x: name the environment variable/.test(x)) && bad.some(x => /unknown prompt type/.test(x)) && bad.some(x => /below the smallest/.test(x)) && bad.some(x => /nope is not a profile/.test(x)));
  assert.equal(C.readLlmConfig('profiles: []\nrules: []').profiles.length, 0);
});
t('routing picks the first matching rule, skips a model that is too small and always ends with manual mode', () => {
  const r1 = C.resolveRoute(LLM, { type: 'HLD', stage: 3, chunk: 'F-B', chars: 215000 });
  assert.equal(r1.rule, 'R1'); assert.deepEqual(r1.order.map(o => o.id + ':' + o.ok), ['main-a:false', 'long-g:true', 'manual:true']); assert.equal(r1.first, 'long-g'); assert.ok(/above its limit/.test(r1.order[0].why));
  assert.equal(C.resolveRoute(LLM, { type: 'HLD', stage: 3, chunk: 'F-B', chars: 50000 }).first, 'main-a');
  const r2 = C.resolveRoute(LLM, { type: 'BRD', stage: 2, chunk: 'A', chars: 150000 }); assert.equal(r2.rule, 'R2'); assert.equal(r2.first, 'long-g');
  const r3 = C.resolveRoute(LLM, { type: 'vision', stage: 0, chunk: '', chars: 5000 }); assert.deepEqual(r3.order.map(o => o.id), ['local', 'main-a', 'manual']);
  const none = C.resolveRoute(LLM, { type: 'journeys', stage: 1, chunk: '', chars: 5000 }); assert.equal(none.rule, ''); assert.deepEqual(none.order.map(o => o.id), ['manual']); assert.equal(none.first, 'manual');
  assert.equal(C.resolveRoute(C.emptyLlm(), { type: 'HLD', stage: 3, chunk: 'F-A', chars: 1 }).first, 'manual');
});

const fsx = require('node:fs'), DM = C.readDomainMap(fsx.readFileSync(new URL('../admin/domains.yaml', import.meta.url), 'utf8'));
const PK = fsx.readdirSync(new URL('../admin/compliance/', import.meta.url)).map(f => C.readCompliancePack(fsx.readFileSync(new URL('../admin/compliance/' + f, import.meta.url), 'utf8')));
const SUG = p => C.suggestPacks({ domain: '', subdomains: [], regions: [], data: [], compliance: [], ...p }, DM, PK);
t('every pack named in domains.yaml exists and every pack file parses with rules', () => {
  const ids = new Set(PK.map(p => p.id)); for (const m of DM.packs) assert.ok(ids.has(m.id), 'no pack file for ' + m.id);
  for (const id of DM.general) assert.ok(ids.has(id), 'no pack file for ' + id); for (const p of PK) assert.ok(p.rules.length >= 5, p.id);
  for (const m of DM.packs) { for (const d of m.domains) assert.ok(DM.domains.some(x => x.id === d), m.id + ' domain ' + d); for (const r of m.regions) assert.ok(DM.regions.some(x => x.id === r), m.id + ' region ' + r); for (const x of m.data) assert.ok(DM.data_types.some(y => y.id === x), m.id + ' data ' + x); }
});
t('suggestions follow domain, region and data; a missing region is flagged, a wrong region excludes', () => {
  assert.deepEqual(SUG({ domain: 'hr', regions: ['IN'], data: ['personal'] }).suggested.map(x => x.id), ['DPDP']);
  assert.deepEqual(SUG({ domain: 'healthcare', regions: ['US'], data: ['health'] }).suggested.map(x => x.id), ['HIPAA', 'WCAG']);
  assert.deepEqual(SUG({ domain: 'healthcare', regions: ['IN'], data: ['health'] }).suggested.map(x => x.id), ['WCAG']);
  const b = SUG({ domain: 'banking', data: ['cards', 'personal'] }); assert.ok(b.suggested.find(x => x.id === 'PCIDSS') && !b.suggested.find(x => x.id === 'PCIDSS').checkRegion); assert.ok(b.suggested.find(x => x.id === 'GDPR').checkRegion);
  assert.deepEqual(SUG({}).suggested, []); assert.ok(SUG({ domain: 'banking' }).gaps.length >= 1); assert.deepEqual(SUG({}).general.map(x => x.id), ['ISO27001', 'TOGAF', 'SAFE']);
  assert.deepEqual(SUG({ domain: 'hr', regions: ['IN'], data: ['personal'], compliance: ['HIPAA', 'SAFE'] }).earlier.map(x => x.id), ['HIPAA']);
});
t('the profile keeps domain fields through a round trip and an old profile still reads', () => {
  const p = { project: 'X', saved_by: 'R', date: '2026-12-20', domain: 'hr', domain_other: '', subdomains: ['Payroll', 'Leave'], regions: ['IN'], data: ['personal'], compliance: ['DPDP'] };
  assert.deepEqual(C.readProfile(C.profileYaml(p)), p);
  const old = C.readProfile(C.profileYaml({ project: 'PMS', compliance: ['TOGAF'] })); assert.equal(old.domain, ''); assert.deepEqual(old.regions, []); assert.deepEqual(C.readProfile(''), { project: '', saved_by: '', date: '', domain: '', domain_other: '', subdomains: [], regions: [], data: [], compliance: [] });
});
t('the domain line for prompts is readable and says "not stated" when empty', () => {
  assert.equal(C.domainContext(C.readProfile(''), DM), 'not stated');
  assert.equal(C.domainContext({ domain: 'hr', subdomains: ['Payroll'], regions: ['IN'], data: ['personal'], domain_other: '' }, DM), 'HR and payroll; sub-domains: Payroll; regions: India; sensitive data: Personal data of people (names, contact, identifiers, pay)');
});

t('roles decide which Configuration items are seen', () => {
  const a = C.accessFor({}, '');
  assert.equal(a.role.id, 'platform-admin'); assert.ok(a.sees('admin') && a.sees('setup'));
  const p = C.accessFor({}, 'project-admin'); assert.ok(p.sees('setup') && !p.sees('admin'));
  const m = C.accessFor({}, 'team-member'); assert.ok(!m.sees('admin') && !m.sees('setup'));
  assert.equal(C.accessFor({}, 'nobody').role.id, 'platform-admin');
  const cfg = C.parseYaml('access:\n  roles:\n    - { id: viewer, label: Viewer, sees: [] }\n    - { id: boss, label: Boss, sees: [admin] }\n  default_role: viewer\n');
  assert.equal(C.accessFor(cfg, '').role.id, 'viewer'); assert.ok(C.accessFor(cfg, 'boss').sees('admin'));
});
t('configuration revisions in force', () => {
  assert.deepEqual(C.configRev([]), { platform: 'none', project: 'none' });
  assert.deepEqual(C.configRev(['domains.yaml', 'project-profile-r0.2.yaml', 'project-profile-r0.10.yaml', 'llm-routing-r0.1.yaml']), { platform: 'r0.1', project: 'r0.10' });
});
t('configuration changes since a run started', () => {
  assert.deepEqual(C.configChanges(null, { platform: 'r0.1', project: 'r0.1' }), []);
  assert.deepEqual(C.configChanges({ platform: 'r0.1', project: 'r0.2' }, { platform: 'r0.1', project: 'r0.2' }), []);
  const c = C.configChanges({ platform: 'none', project: 'r0.2' }, { platform: 'r0.1', project: 'r0.3' });
  assert.equal(c.length, 2); assert.ok(c[0].includes('none → r0.1') && c[1].includes('r0.2 → r0.3'));
});

console.log(`\n${n} tests passed`);
