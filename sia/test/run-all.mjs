/* Runs every SIA test: node sia/test/run-all.mjs (from the repository root). */
import { spawnSync } from 'node:child_process'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url)); let bad = 0;
for (const f of ['core.test.mjs', 'ui-factory.test.cjs', 'ui-admin.test.cjs']) {
  console.log('\n== ' + f); const r = spawnSync(process.execPath, [path.join(dir, f)], { stdio: 'inherit' }); if (r.status !== 0) { bad++; console.log('FAILED: ' + f); }
}
console.log(bad ? `\n${bad} test file(s) failed` : '\nAll SIA tests passed'); process.exit(bad ? 1 : 0);
