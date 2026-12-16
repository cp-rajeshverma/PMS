// Tests for smd/metrics.mjs  –  run:  node --test smd/metrics.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseYaml, frontMatter, parseCsv, evalCond, checkCond, statusOf, compute, loadCatalog, CALC } from './metrics.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REAL_CATALOG = path.join(HERE, 'metrics', 'MET-CATALOG.yaml');

/* ───────── YAML ───────── */
test('yaml: maps, lists, flow collections, comments, quotes', () => {
  const y = parseYaml(`
a: 1            # trailing comment
b: "x # not a comment"
c: [1, "two", three]
d: { p: 1, q: "a, b", r: [1, 2] }
e:
  - id: X
    n: 2
  - { id: Y, n: 3 }
f:
  - plain
  - "quoted: yes"
g: null
h: true
i: it's fine
`);
  assert.deepEqual(y, { a: 1, b: 'x # not a comment', c: [1, 'two', 'three'], d: { p: 1, q: 'a, b', r: [1, 2] }, e: [{ id: 'X', n: 2 }, { id: 'Y', n: 3 }], f: ['plain', 'quoted: yes'], g: null, h: true, i: "it's fine" });
});
test('yaml: rejects unsupported constructs', () => {
  assert.throws(() => parseYaml('a: |\n  text'), /multi-line scalars/);
  assert.throws(() => parseYaml('a: [1,\n  2]'), /multi-line flow/);
});
test('yaml: front-matter of a metrics record', () => {
  const md = `---
smd-metrics:
  id: MR-004
  catalog: MET-CATALOG@1.0
  period: { from: 2026-12-02, to: 2026-12-16 }
  metrics:
    - { id: MET-X-01, actual: 0.91, unit: ratio, status: Amber, trend: "↓", by_module: { EIMS: 100 } }
    - { id: MET-3-03, actual: { critical: 0, high: 1 }, status: Red }
  actions:
    - { id: MA-007, metric: MET-X-01, due: 2026-12-23, status: Open }
  confirmed_by: null
---
# body`;
  const fm = frontMatter(md)['smd-metrics'];
  assert.equal(fm.id, 'MR-004'); assert.equal(fm.period.to, '2026-12-16');
  assert.equal(fm.metrics[0].trend, '↓'); assert.deepEqual(fm.metrics[1].actual, { critical: 0, high: 1 });
  assert.equal(fm.confirmed_by, null);
});
test('the real catalogue parses and validates', () => {
  const cat = loadCatalog(fs.readFileSync(REAL_CATALOG, 'utf8'));
  assert.equal(cat.metrics.length, 34);
  for (const m of cat.metrics) assert.ok(CALC[m.id], m.id);
});

/* ───────── CSV ───────── */
test('csv: quotes, CRLF, BOM, header-only', () => {
  const t = parseCsv('﻿a,b\r\n1,"x, y"\r\n2,"say ""hi"""\r\n');
  assert.deepEqual(t.rows, [{ a: '1', b: 'x, y' }, { a: '2', b: 'say "hi"' }]);
  assert.deepEqual(parseCsv('a,b\n').rows, []);
});

/* ───────── conditions and status ───────── */
test('conditions: every form used in the catalogue', () => {
  assert.equal(evalCond('>= 0.95', { actual: 0.95 }), true);
  assert.equal(evalCond('>= 0.95', { actual: 0.94 }), false);
  assert.equal(evalCond('<= 10', { actual: 10 }), true);
  assert.equal(evalCond('== 0', { actual: 0 }), true);
  assert.equal(evalCond('abs <= 15', { actual: -14 }), true);
  assert.equal(evalCond('abs <= 15', { actual: -16 }), false);
  assert.equal(evalCond('critical == 0 and high <= 3', { critical: 0, high: 3 }), true);
  assert.equal(evalCond('critical == 0 and high <= 3', { critical: 1, high: 0 }), false);
  assert.equal(evalCond('critical == 0 and high <= 2 and all_high_waived', { critical: 0, high: 2, all_high_waived: true }), true);
  assert.equal(evalCond('critical == 0 and high <= 2 and all_high_waived', { critical: 0, high: 2, all_high_waived: false }), false);
  assert.equal(evalCond('>= 95 and critical_nfr_failed == 0', { actual: 96, critical_nfr_failed: 1 }), false);
  assert.equal(evalCond('a == 1 or b == 1', { a: 0, b: 1 }), true);
  assert.equal(evalCond('>= 1', { actual: null }), false);
});
test('conditions: errors, no eval', () => {
  assert.throws(() => checkCond('process.exit()'), /Cannot read condition/);
  assert.throws(() => checkCond('>= abc'), /Cannot read condition/);
  assert.throws(() => evalCond('foo >= 1', { actual: 1 }), /needs "foo"/);
});
test('status: higher / lower / abs-lower / no amber / target-not-set', () => {
  const hi = { target: 95, green: '>= 95', amber: '>= 85' };
  assert.equal(statusOf(hi, 95), 'Green'); assert.equal(statusOf(hi, 90), 'Amber'); assert.equal(statusOf(hi, 80), 'Red');
  const lo = { target: 5, green: '<= 5', amber: '<= 10' };
  assert.equal(statusOf(lo, 5), 'Green'); assert.equal(statusOf(lo, 7), 'Amber'); assert.equal(statusOf(lo, 11), 'Red');
  const ab = { target: 15, green: 'abs <= 15', amber: 'abs <= 25' };
  assert.equal(statusOf(ab, -10), 'Green'); assert.equal(statusOf(ab, 20), 'Amber'); assert.equal(statusOf(ab, -30), 'Red');
  const noAmber = { target: 100, green: '>= 100', amber: null };
  assert.equal(statusOf(noAmber, 99), 'Red'); assert.equal(statusOf(noAmber, 100), 'Green');
  assert.equal(statusOf({ target: null, green: null, amber: null }, 3), 'target-not-set');
  const pair = { target: '0 / 0', green: 'critical == 0 and high == 0', amber: 'critical == 0 and high <= 2 and all_high_waived' };
  assert.equal(statusOf(pair, { critical: 0, high: 0 }), 'Green');
  assert.equal(statusOf(pair, { critical: 0, high: 2 }, { all_high_waived: true }), 'Amber');
  assert.equal(statusOf(pair, { critical: 0, high: 2 }, { all_high_waived: false }), 'Red');
});

/* ───────── fixture repo ───────── */
function git(dir, ...a) { return execFileSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { encoding: 'utf8' }); }
function write(root, rel, text) { const p = path.join(root, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, text); }
const csv = (...lines) => lines.join('\n') + '\n';

function makeRepo({ stage = 4, inputs = {}, dataPatch = {}, brdAfter = null } = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'smdm-'));
  git(root, 'init', '-q');
  write(root, 'smd/metrics/MET-CATALOG.yaml', fs.readFileSync(REAL_CATALOG, 'utf8'));
  // BRD baseline (4 requirements) committed, then changed in the working tree
  const row = (id, txt) => `| ${id} | ${txt} | Must |`;
  write(root, 'docs/02-brd/PMS-BRD-M3-LMS.md', ['# LMS', row('FR-LMS-001', 'tiles'), row('FR-LMS-002', 'note'), row('BR-LMS-01', 'rule'), row('NFR-01', 'perf'), ''].join('\n'));
  git(root, 'add', '-A'); git(root, 'commit', '-q', '-m', 'baseline');
  const sha = git(root, 'rev-parse', 'HEAD').trim();
  write(root, 'docs/02-brd/PMS-BRD-M3-LMS.md', brdAfter ?? ['# LMS', row('FR-LMS-001', 'tiles CHANGED'), row('FR-LMS-002', 'note'), row('FR-LMS-003', 'new one'), row('NFR-01', 'perf'), ''].join('\n'));
  // (BR-LMS-01 deleted, FR-LMS-001 changed, FR-LMS-003 added)
  const data = {
    meta: { generated_at: '2026-12-16T09:00:00Z' },
    pipelines: [{ id: 'PMS-TX-01', type: 'TRANSFORMATION', current_stage: stage, stages: [
      { seq: 0, actual_start: '2026-11-15', milestones: [{ id: 'M1', planned: '2026-12-05', actual: '2026-12-04' }, { id: 'M2', planned: '2026-12-10', actual: '2026-12-12' }, { id: 'M3', planned: null, actual: null }] }] }],
    findings: [
      { id: 'F1', review: 'QR-015', source: 'PMS-BRD', target: 'PMS-HLD', severity: 'High', status: 'Open', due: '2026-12-10' },
      { id: 'F2', review: null, source: 'PMS-BRD', target: 'PMS-BRD', severity: 'Critical', status: 'Resolved', due: '2026-12-08' },
      { id: 'F3', review: null, source: 'x', target: 'y', severity: 'High', status: 'Open', due: 'before sign-off' },
      { id: 'F4', review: 'QR-014', source: 'a', target: 'b', severity: 'Critical', status: 'Open', due: '2026-12-20' },
    ],
    risks: [{ id: 'R1', status: 'Open', impact: 'High', owner: 'Architect' }, { id: 'R2', status: 'Open', impact: 'High', owner: '' }, { id: 'R3', status: 'Open', impact: 'Low', owner: '' }],
    quality_scores: [
      { id: 'QR-005', kind: 'gap', rubric: 'GAP-UX-BRD', pair: 'UX→BRD', date: '2026-12-13', components: { coverage: 97.9 }, stale: false },
      { id: 'QR-006', kind: 'gap', rubric: 'GAP-BRD-HLD', pair: 'BRD→HLD', date: '2026-12-13', components: { coverage: 99.3 }, stale: false },
      { id: 'QR-014', kind: 'gap', rubric: 'GAP-BRD-HLD', pair: 'BRD→HLD', date: '2026-12-15', components: { coverage: 96.69 }, stale: false },
      { id: 'QR-015', kind: 'gap', rubric: 'GAP-BRD-HLD', pair: 'BRD→HLD', date: '2026-12-15', components: { coverage: 98.87 }, stale: false },
    ],
    coverage: [{ review: 'QR-005', from: 'UX', to: 'BRD', by_module: { LMS: { total: 10, covered: 9, partial: 1, missing: 0 }, AMS: { total: 4, covered: 4 } } }],
    stories: [], ...dataPatch,
  };
  write(root, 'smd/smd-data.json', JSON.stringify(data));
  write(root, 'memory/metrics/inputs/baseline.csv', csv('set,commit,path', `BRD,${sha},docs/02-brd`));
  for (const [k, v] of Object.entries(inputs)) write(root, `memory/metrics/inputs/${k}.csv`, v);
  return { root, sha };
}
const run = (root, extra = {}) => compute({ root, from: '2026-12-01', to: '2026-12-16', today: '2026-12-16', ...extra });
const get = (out, id) => out.metrics.find(m => m.id === id);

/* ───────── metrics from smd-data and git ───────── */
test('requirements baseline: scope creep and RSI (added / changed / deleted, per module)', () => {
  const { root } = makeRepo();
  const out = run(root);
  const x3 = get(out, 'MET-X-03'), r1 = get(out, 'MET-1-01');
  assert.equal(x3.actual, 25);                       // 1 added of 4
  assert.equal(x3.status, 'Red');                    // > 15
  assert.equal(r1.actual, 25);                       // 1 added + 1 changed + 1 deleted of 4 → 1 − 3/4
  assert.equal(r1.status, 'Red');
  assert.deepEqual(r1.drivers.sort(), ['added: FR-LMS-003', 'changed: FR-LMS-001', 'deleted: BR-LMS-01']);
  assert.equal(x3.by_module.LMS, 33.3);              // 1 added of 3 LMS ids at baseline (NFR is ALL)
});
test('requirements baseline: missing or bad baseline → no-data, not an error', () => {
  const { root } = makeRepo();
  fs.rmSync(path.join(root, 'memory/metrics/inputs/baseline.csv'));
  assert.equal(get(run(root), 'MET-X-03').status, 'no-data');
  const r2 = makeRepo();
  write(r2.root, 'memory/metrics/inputs/baseline.csv', csv('set,commit,path', 'BRD,deadbeef,docs/02-brd'));
  const m = get(run(r2.root), 'MET-X-03');
  assert.equal(m.status, 'no-data'); assert.match(m.reason, /not readable/);
});
test('gap coverage: latest record per rubric, lowest wins, by module, stale flag', () => {
  const { root } = makeRepo();
  const m = get(run(root), 'MET-2-01');
  assert.equal(m.actual, 97.9); assert.equal(m.source_ref, 'QR-005'); assert.equal(m.status, 'Amber');
  assert.equal(m.by_module.LMS, 95); assert.equal(m.by_module.AMS, 100);
  assert.ok(m.drivers.some(d => d.startsWith('GAP-BRD-HLD QR-015')));          // QR-015 beats QR-014 and QR-006
  const s = makeRepo({ dataPatch: { quality_scores: [{ id: 'QR-006', kind: 'gap', rubric: 'GAP-BRD-HLD', pair: 'BRD→HLD', date: '2026-12-13', components: { coverage: 100 }, stale: true }] } });
  const ms = get(run(s.root), 'MET-2-01');
  assert.equal(ms.status, 'stale'); assert.equal(ms.value_status, 'Green');
});
test('HLD blockers and majors count only open HLD findings', () => {
  const { root } = makeRepo();
  const m = get(run(root), 'MET-2-02');
  assert.deepEqual(m.actual, { critical: 1, high: 1 });      // F4 (QR-014 is GAP-BRD-HLD), F1 (target HLD)
  assert.equal(m.status, 'Red');
});
test('burn-down: ISO due dates only, non-ISO listed as a warning', () => {
  const { root } = makeRepo();
  const out = run(root); const m = get(out, 'MET-X-04');
  assert.equal(m.actual, 50);                                 // F1 open, F2 resolved (F4 due 20 Dec is outside the period)
  assert.ok(out.warnings.some(w => /no ISO due date.*F3/.test(w)));
});
test('milestone hit rate ignores milestones without a planned date', () => {
  const { root } = makeRepo(); const out = run(root);
  assert.equal(get(out, 'MET-X-05').actual, 50);              // M1 met, M2 late
  assert.ok(out.warnings.some(w => /1 milestones have no planned date/.test(w)));
});
test('risk exposure: open High-impact risks with no owner', () => {
  const { root } = makeRepo(); const m = get(run(root), 'MET-1-02');
  assert.equal(m.actual, 1); assert.equal(m.status, 'Amber');   // amber band is "== 1"
});

/* ───────── metrics from CSV inputs ───────── */
test('SPI and CPI from plan.csv and effort.csv', () => {
  const { root } = makeRepo({ inputs: {
    plan: csv('item_id,kind,stage,module,planned_start,planned_end,weight,actual_end', 'S0,stage,0,ALL,2026-11-15,2026-11-20,40,2026-11-20', 'S1,stage,1,ALL,2026-11-21,2026-12-05,40,2026-12-08', 'S2,stage,2,ALL,2026-12-06,2026-12-14,20,', 'S9,stage,9,ALL,2027-01-01,2027-01-10,50,'),
    effort: csv('date,stage,item_id,person_role,hours', '2026-11-16,0,S0,BA,50', '2026-12-02,1,S1,BA,40') } });
  const out = run(root);
  assert.equal(get(out, 'MET-X-01').actual, 0.8);             // EV 80 ÷ PV 100 (S9 not due)
  assert.equal(get(out, 'MET-X-01').status, 'Red');            // 0.8 < 0.85
  assert.deepEqual(get(out, 'MET-X-01').drivers, ['plan.csv: S2 due, not complete']);
  assert.equal(get(out, 'MET-X-02').actual, 0.889);           // 80 ÷ 90
  assert.equal(get(out, 'MET-X-02').status, 'Amber');
});
test('estimation variance (abs) and DoR no-data without stories', () => {
  const { root } = makeRepo({ inputs: { sprints: csv('sprint,start,end,committed_points,completed_points,initial_estimate,refined_estimate', 'S1,2026-12-01,2026-12-08,20,18,100,130') } });
  const out = run(root);
  assert.equal(get(out, 'MET-1-03').actual, 30); assert.equal(get(out, 'MET-1-03').status, 'Red');
  assert.equal(get(out, 'MET-2-03').status, 'no-data');
});
test('later-stage metrics are not-applicable before their stage, and applicable after', () => {
  const early = run(makeRepo({ stage: 4 }).root);
  assert.equal(get(early, 'MET-3-01').status, 'not-applicable'); assert.match(get(early, 'MET-3-01').reason, /Stage 5/);
  assert.equal(get(early, 'MET-1-04').status, 'not-applicable');
  assert.equal(get(early, 'MET-6-01').reason, 'Not applicable until Stage 8');
  const later = run(makeRepo({ stage: 5, inputs: { sprints: csv('sprint,start,end,committed_points,completed_points,initial_estimate,refined_estimate', 'S1,2026-12-01,2026-12-10,20,18,0,0', 'S2,2026-12-11,2026-12-15,20,20,0,0') } }).root);
  assert.equal(get(later, 'MET-3-01').actual, 95); assert.equal(get(later, 'MET-3-01').status, 'Green');
});
test('build, coverage, vulnerabilities, quality gate, PR time', () => {
  const { root } = makeRepo({ stage: 5, inputs: {
    'ci-runs': csv('run_id,date,branch,result,coverage_pct,module', 'r1,2026-12-02,main,pass,70,LMS', 'r2,2026-12-05,main,fail,72,LMS', 'r3,2026-12-09,main,pass,78,LMS', 'r4,2026-12-09,main,pass,85,AMS', 'r5,2026-12-10,feature,fail,10,LMS'),
    scans: csv('scan_id,date,tool_kind,critical,high,high_waived,gate_result', 's1,2026-12-03,sast,0,1,0,', 's2,2026-12-09,sast,0,2,2,', 's3,2026-12-09,sca,0,0,0,', 'q1,2026-12-04,quality-gate,0,0,0,pass', 'q2,2026-12-09,quality-gate,0,0,0,fail'),
    'pull-requests': csv('pr,opened_at,merged_at,first_commit_at', 'p1,2026-12-02T08:00:00Z,2026-12-03T08:00:00Z,2026-12-01T08:00:00Z', 'p2,2026-12-05T08:00:00Z,2026-12-05T20:00:00Z,2026-12-05T07:00:00Z', 'p3,2026-12-06T08:00:00Z,2026-12-09T08:00:00Z,2026-12-06T07:00:00Z') } });
  const out = run(root);
  assert.equal(get(out, 'MET-3-02b').actual, 75);             // 3 of 4 main runs green
  assert.equal(get(out, 'MET-3-02a').actual, 85);             // latest run overall on main (r3 and r4 same day: later row wins ties)
  assert.deepEqual(get(out, 'MET-3-02a').by_module, { AMS: 85, LMS: 78 });
  const v = get(out, 'MET-3-03');
  assert.deepEqual(v.actual, { critical: 0, high: 2 }); assert.equal(v.status, 'Amber');   // all High waived
  assert.equal(get(out, 'MET-3-04').actual, 50);
  assert.equal(get(out, 'MET-3-05').actual, 24);              // median of 24, 12, 72
});
test('testing metrics: latest cycle, open defects, DRE, reopen, NFR, regression', () => {
  const { root } = makeRepo({ stage: 6, inputs: {
    'test-runs': csv('cycle,date,module,planned,executed,passed,automated', 'SIT,2026-12-05,LMS,50,50,45,0', 'SIT,2026-12-05,AMS,50,40,38,0', 'SIT,2026-12-01,LMS,50,10,9,0', 'REG,2026-12-09,ALL,100,100,100,60'),
    defects: csv('defect_id,raised,phase_found,severity,module,status,closed,reopened_count', 'D1,2026-12-02,SIT,Critical,LMS,Open,,0', 'D2,2026-12-03,SIT,Major,AMS,Closed,2026-12-08,1', 'D3,2026-12-04,dev,Minor,LMS,Closed,2026-12-05,0', 'D4,2026-12-06,UAT,Blocker,LMS,Open,,0', 'D5,2026-12-07,prod,Sev 2,LMS,Open,,0'),
    'nfr-results': csv('nfr_id,date,target,measured,result,critical', 'NFR-01,2026-12-03,2s,3s,fail,y', 'NFR-01,2026-12-10,2s,1.8s,pass,y', 'NFR-02,2026-12-10,99,97,fail,n', 'NFR-03,2026-12-10,1,1,pass,n') } });
  const out = run(root);
  assert.equal(get(out, 'MET-4-01a').actual, 90);             // latest SIT run 5 Dec: 90 of 100 executed
  assert.deepEqual(get(out, 'MET-4-01a').by_module, { AMS: 80, LMS: 100 });
  assert.equal(get(out, 'MET-4-01b').actual, 92.2);           // 83 of 90
  const d = get(out, 'MET-4-02');
  assert.deepEqual(d.actual, { blocker: 1, critical: 1, major: 0 }); assert.equal(d.status, 'Red');
  assert.equal(get(out, 'MET-4-03').actual, 60);              // dev+SIT: D1 D2 D3 of 5
  assert.equal(get(out, 'MET-4-05').actual, 50);              // closed D2 D3; D2 reopened
  const n = get(out, 'MET-4-04');
  assert.equal(n.actual, 66.7); assert.equal(n.status, 'Red'); assert.deepEqual(n.drivers, ['NFR-02 97 vs 99']);
  assert.equal(get(out, 'MET-4-06').actual, 60);
});
test('release and operations metrics', () => {
  const { root } = makeRepo({ stage: 8, inputs: {
    releases: csv('release,date,env,checklist_required,checklist_done,rolled_back,hotfix', 'R1,2026-12-03,stage,10,10,n,n', 'R1,2026-12-04,prod,10,9,y,n', 'R2,2026-12-12,prod,10,10,n,y'),
    'pull-requests': csv('pr,opened_at,merged_at,first_commit_at', 'p1,2026-12-01T00:00:00Z,2026-12-02T00:00:00Z,2026-12-01T00:00:00Z'),
    'migration-recon': csv('entity,source_count,target_count,checksum_match', 'Employee,100,100,y', 'Leave,50,49,y'),
    incidents: csv('incident_id,severity,start,restored,module', 'I1,Sev 1,2026-12-05T10:00:00Z,2026-12-05T11:30:00Z,LMS', 'I2,Sev 2,2026-12-06T10:00:00Z,2026-12-06T10:30:00Z,AMS', 'I3,Sev 3,2026-12-07T10:00:00Z,2026-12-07T20:00:00Z,AMS'),
    uptime: csv('date,minutes_total,unplanned_downtime_min', '2026-12-05,1440,90', '2026-12-06,1440,0'),
    defects: csv('defect_id,raised,phase_found,severity,module,status,closed,reopened_count', 'D1,2026-12-05,prod,Sev 1,LMS,Closed,2026-12-05,0', 'D2,2026-12-06,prod,Sev 2,AMS,Closed,2026-12-06,0') } });
  const out = run(root);
  assert.equal(get(out, 'MET-5-01').actual, 100);             // latest prod release R2: 10 of 10
  assert.equal(get(out, 'MET-5-02').actual, 50); assert.equal(get(out, 'MET-5-02').status, 'Red');
  assert.equal(get(out, 'MET-5-03').actual, 50);              // prod deployments: R1 rolled back, R2 ok
  assert.equal(get(out, 'MET-5-04').actual, 3);               // first commit 1 Dec → next prod release after the 2 Dec merge is 4 Dec
  assert.equal(get(out, 'MET-5-04').status, 'target-not-set');
  assert.equal(get(out, 'MET-6-01').actual, 96.875);
  assert.equal(get(out, 'MET-6-01').status, 'Red');
  assert.deepEqual(get(out, 'MET-6-02').actual, { sev1: 1, sev2: 1 }); assert.equal(get(out, 'MET-6-02').status, 'Red');
  assert.equal(get(out, 'MET-6-03').actual, 60);              // (90 + 30) ÷ 2
  assert.equal(get(out, 'MET-6-04').actual, 100);             // prod R1 rolled back, prod R2 hotfix → 2 of 2
});

/* ───────── scope, overall RAG, trend, records ───────── */
test('overall RAG rules and counts', () => {
  const { root } = makeRepo();
  const out = run(root);
  assert.equal(out.overall_rag, 'Red');                       // MET-X-03 / 2-02 mandatory Red
  const sum = Object.values(out.counts).reduce((a, b) => a + b, 0);
  assert.equal(sum, out.metrics.length);
  assert.ok(out.mandatory_without_data.includes('MET-X-01'));
});
test('partial scope: --ids and --stages', () => {
  const { root } = makeRepo();
  const a = run(root, { ids: ['MET-X-03'] });
  assert.equal(a.metrics.length, 1); assert.equal(a.scope.partial, true);
  const b = run(root, { stages: ['1'] });
  assert.ok(b.metrics.every(m => m.stage === '1'));
  assert.throws(() => run(root, { ids: ['MET-NOPE'] }), /Unknown metric id/);
});
test('trend and default period come from the previous record; catalogue change blocks trending', () => {
  const { root } = makeRepo();
  const rec = v => `---\nsmd-metrics:\n  id: MR-001\n  catalog: MET-CATALOG@${v}\n  period: { from: 2026-11-15, to: 2026-12-01 }\n  partial: false\n  metrics:\n    - { id: MET-X-03, actual: 10, status: Amber }\n    - { id: MET-2-01, actual: 90, status: Red }\n    - { id: MET-1-02, actual: 1, status: Amber }\n  actions:\n    - { id: MA-001, metric: MET-X-04, due: 2026-12-09, status: Closed }\n---\n`;
  write(root, 'memory/metrics/MR-001_2026-12-01.md', rec('1.0'));
  const out = compute({ root, to: '2026-12-16', today: '2026-12-16' });
  assert.equal(out.period.from, '2026-12-02');
  assert.equal(get(out, 'MET-X-03').trend, '↓');             // 10 → 25, lower is better
  assert.equal(get(out, 'MET-2-01').trend, '↑');             // 90 → 97.9
  assert.equal(get(out, 'MET-1-02').trend, '→');             // 1 → 1: unchanged
  assert.equal(get(out, 'MET-X-04').actual, 66.7);            // carried-forward action MA-001 (closed, due 9 Dec) joins F1 and F2
  write(root, 'memory/metrics/MR-001_2026-12-01.md', rec('0.9'));
  const out2 = compute({ root, to: '2026-12-16', today: '2026-12-16' });
  assert.equal(get(out2, 'MET-X-03').trend, null); assert.match(get(out2, 'MET-X-03').trend_note, /not trended/);
});
test('inputs are listed with row counts and hashes; nothing is written', () => {
  const { root } = makeRepo({ inputs: { plan: csv('item_id,kind,stage,module,planned_start,planned_end,weight,actual_end', 'S0,stage,0,ALL,2026-11-15,2026-11-20,10,2026-11-20') } });
  const before = fs.readdirSync(root, { recursive: true }).sort().join('|');
  const out = run(root);
  const p = out.inputs.find(i => i.path.endsWith('plan.csv'));
  assert.equal(p.rows, 1); assert.match(p.sha256, /^[0-9a-f]{64}$/); assert.deepEqual(p.used_by.includes('MET-X-01'), true);
  assert.equal(fs.readdirSync(root, { recursive: true }).sort().join('|'), before);
});
test('catalogue problems fail loudly', () => {
  const { root } = makeRepo();
  const p = path.join(root, 'smd/metrics/MET-CATALOG.yaml');
  fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace('green: ">= 0.95"', 'green: ">= banana"'));
  assert.throws(() => run(root), /Cannot read condition/);
  fs.writeFileSync(p, fs.readFileSync(REAL_CATALOG, 'utf8').replace('id: MET-X-02', 'id: MET-X-01'));
  assert.throws(() => run(root), /duplicate id/);
});
test('missing data file and unapproved catalogue are warnings, not failures', () => {
  const { root } = makeRepo(); fs.rmSync(path.join(root, 'smd/smd-data.json'));
  const p = path.join(root, 'smd/metrics/MET-CATALOG.yaml');
  fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(/status: approved/, 'status: draft'));
  const out = run(root);
  assert.ok(out.warnings.some(w => /smd-data.json not found/.test(w)));
  assert.ok(out.warnings.some(w => /is "draft"/.test(w)));
});
test('an approved catalogue gives no draft warning', () => {
  const { root } = makeRepo();
  assert.ok(!run(root).warnings.some(w => /is "draft"/.test(w)));
});
