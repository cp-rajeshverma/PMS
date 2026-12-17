// Tests for sia/js/core.js. Run: node sia/test/core.test.mjs
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const C = require('../js/core.js');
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

console.log(`\n${n} tests passed`);
