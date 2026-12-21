/* Builds a throw-away copy of the repository in the system temp folder, in the state it had when the LMS HLD was first registered (revisions r0.1 and r0.2 only,
   no HLD document in the run record). The UI tests write into the copy, never into the repository. */
const fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.resolve(__dirname, '..', '..');
function copy(from, to, filter) {
  const st = fs.statSync(from);
  if (st.isDirectory()) { fs.mkdirSync(to, { recursive: true }); for (const n of fs.readdirSync(from)) copy(path.join(from, n), path.join(to, n), filter); }
  else if (!filter || filter(from)) { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(from, to); }
}
function build() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sia-ui-')), SIA = path.join(tmp, 'sia'), REPO = path.join(tmp, 'repo');
  const hldLater = f => /PMS-HLD-Part02-M3-LMS-Functional(-sources)?-r0\.(\d+)\.(md|yaml)$/.test(f) && +/-r0\.(\d+)\./.exec(f)[1] > 2;
  copy(path.join(ROOT, 'sia'), SIA, f => !/[\\/]sia[\\/](test|runs[\\/]RUN-002)[\\/]/.test(f) && !hldLater(f) && !/[\\/]sia[\\/]admin[\\/](project-profile|llm-routing)-/.test(f));
  fs.writeFileSync(path.join(SIA, 'events.log'), '');
  const C = require(path.join(SIA, 'web', 'js', 'core.js')), ry = path.join(SIA, 'runs', 'RUN-001', 'run.yaml'), run = C.parseYaml(fs.readFileSync(ry, 'utf8'));
  run.documents = (run.documents || []).filter(d => d.type !== 'HLD'); fs.writeFileSync(ry, C.toYaml(run));
  for (const f of ['docs/03-hld/PMS-HLD-Part02-Functional.md', 'docs/03-hld/PMS-HLD-Part03-Datamodel.md', 'docs/02-brd/PMS-BRD.md']) copy(path.join(ROOT, f), path.join(REPO, f));
  copy(path.join(ROOT, 'templates'), path.join(REPO, 'templates'));
  return { tmp, SIA, REPO };
}
const clean = tmp => fs.rmSync(tmp, { recursive: true, force: true });
module.exports = { build, clean, ROOT };
