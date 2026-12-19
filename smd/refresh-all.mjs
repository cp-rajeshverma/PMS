// One command to bring SMD up to date with SIA: node smd/refresh-all.mjs [--commit]
// Runs smd/refresh-sia.mjs and then smd/build.mjs from the repository root. With --commit it commits only the files they change
// (smd-data.json, CHANGELOG.md, snapshots, web) with a "chore(smd)" message, which the next refresh does not list as activity. It never pushes.
import { execSync } from 'node:child_process'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), sh = c => execSync(c, { cwd: ROOT, stdio: 'inherit' });
sh('node smd/refresh-sia.mjs'); sh('node smd/build.mjs');
if (process.argv.includes('--commit')) {
  sh('git add smd/smd-data.json smd/CHANGELOG.md smd/snapshots smd/web');
  try { execSync('git diff --cached --quiet', { cwd: ROOT }); console.log('Nothing changed; no commit made.'); }
  catch { sh('git commit -m "chore(smd): refresh SIA lane" -- smd/smd-data.json smd/CHANGELOG.md smd/snapshots smd/web'); }
} else console.log('\nDone. Commit with: git add smd/smd-data.json smd/CHANGELOG.md smd/snapshots smd/web && git commit -m "chore(smd): refresh SIA lane"');
