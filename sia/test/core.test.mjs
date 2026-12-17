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

console.log(`\n${n} tests passed`);
