/* Builds sia/web/PMS_SIA.html: one file that runs with no other file, like smd/web/PMS_SMD_Dashboard.html.
   It takes sia/web/index.html, inlines every script it loads, adds embed/embed-fs.js (built-in folders) and a JSON snapshot of the files the SIA scripts read.
   Run from anywhere:  node sia/web/embed/build-single.mjs      (writes sia/web/PMS_SIA.html; the sources are only read)
   Rebuild after any change to sia/web/index.html, sia/web/js/*.js, or the files below, because the page holds a copy taken at build time. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';

const WEB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), SIA = path.resolve(WEB, '..'), REPO = path.resolve(SIA, '..');
const rd = f => fs.readFileSync(f, 'utf8');
const walk = (base, rel = '') => fs.readdirSync(path.join(base, rel), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(base, path.posix.join(rel, e.name)) : [path.posix.join(rel, e.name)]);
const TEXT = /\.(md|ya?ml|json|txt|log|csv|html|gitkeep)$|^events\.log$|\.gitkeep$/;

/* sia folder: everything the scripts read or list (not sia/web, the tests or this build). */
const sia = {};
for (const top of ['prompt', 'templates', 'packs', 'runs', 'admin']) if (fs.existsSync(path.join(SIA, top))) for (const f of walk(SIA, top)) if (TEXT.test(f)) sia[f] = rd(path.join(SIA, f));
for (const f of ['sia-config.yaml', 'events.log']) if (fs.existsSync(path.join(SIA, f))) sia[f] = rd(path.join(SIA, f));

/* repository (read only): templates, BRDs, the two HLD anchors, the UX journey index, and the SMD stage names. */
const repo = {};
for (const f of walk(REPO, 'templates')) if (TEXT.test(f)) repo['templates/' + f.slice('templates/'.length)] = rd(path.join(REPO, f));
for (const f of fs.readdirSync(path.join(REPO, 'docs/02-brd'))) if (/\.md$/.test(f)) repo['docs/02-brd/' + f] = rd(path.join(REPO, 'docs/02-brd', f));
for (const f of ['docs/03-hld/PMS-HLD-Part02-Functional.md', 'docs/03-hld/PMS-HLD-Part03-Datamodel.md', 'docs/01-ux/ux-journey-index.md']) if (fs.existsSync(path.join(REPO, f))) repo[f] = rd(path.join(REPO, f));
try { const d = JSON.parse(rd(path.join(REPO, 'smd/smd-data.json'))); repo['smd/smd-data.json'] = JSON.stringify({ pipelines: [{ stages: ((d.pipelines || [])[0] || {}).stages ? d.pipelines[0].stages.map(s => ({ id: s.id, name: s.name })) : [] }] }); } catch (e) { /* stage names are optional */ }

let commit = ''; try { commit = execSync('git rev-parse --short HEAD', { cwd: REPO }).toString().trim(); } catch (e) { /* optional */ }
const now = new Date(), data = { id: now.toISOString().replace(/\D/g, '').slice(0, 14), built: now.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }), builtMs: now.getTime(), commit, sia, repo };
const json = JSON.stringify(data).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

const src = rd(path.join(WEB, 'index.html')).replace(/\r\n/g, '\n');
const scripts = [...src.matchAll(/<script src="(js\/[^"?]+)(?:\?[^"]*)?"><\/script>\n?/g)].map(m => m[1]);
if (!scripts.length) throw new Error('No scripts found in index.html');
const patch = (code, from, to, name) => { if (!code.includes(from)) throw new Error('Build stopped: ' + name + ' changed, update the patch in build-single.mjs'); return code.replace(from, () => to); };
let js = '';
for (const s of scripts) {
  let code = rd(path.join(WEB, s)).replace(/\r\n/g, '\n').replace(/\n+$/, '\n');
  if (/<\/script/i.test(code)) throw new Error(s + ' contains a closing script tag');
  if (s === 'js/app.js') {
    code = patch(code, "for (const k of ['repo', 'sia']) { const h = await idbGet(k); if (h) { state.saved[k] = h; if (await allowed(h, k, false)) state[k] = h; } }", "state.repo = window.SIA_EMBED.root('repo'); state.sia = window.SIA_EMBED.root('sia');", 'app.js boot');
    code = patch(code, 'function connectCard() {', 'function connectCard() {\n  if (window.SIA_EMBED) return window.SIA_EMBED.card();', 'app.js connectCard');
    code = patch(code, " Name the project, say what kind of business it is and connect your folders once. ", " Name the project and say what kind of business it is. ", 'app.js Setup text');
    code = patch(code, "'<p class=\"muted\">Connect both folders to start. The project repository is read only; everything SIA creates is saved in the sia folder.</p>'", "'<p class=\"muted\">The built-in data could not be read.</p>'", 'app.js Setup status');
  }
  js += `/* ===== ${s} ===== */\n${code}\n`;
}
const embed = rd(path.join(WEB, 'embed/embed-fs.js')).replace(/\r\n/g, '\n');
const first = src.indexOf('<script src="js/'), last = src.lastIndexOf('</script>', src.indexOf('</body>')) + '</script>'.length;
/* embed-fs.js must run before app.js; core.js comes first, so the built-in folders go after it. */
const core = js.indexOf('/* ===== js/app.js ===== */');
let out = src.slice(0, first) + '<script type="application/json" id="sia-data">' + json + '</script>\n<script>\n' + js.slice(0, core) + '</script>\n<script>\n' + embed + '</script>\n<script>\n' + js.slice(core) + '</script>' + src.slice(last);
out = out.replace('<title>SIA – SDLC in Action</title>', '<title>SIA – SDLC in Action</title>');
out = out.replace('<!DOCTYPE html>', '<!DOCTYPE html>\n<!-- PMS_SIA.html: SIA as one file with its data built in (no other file is needed to open it). Generated by sia/web/embed/build-single.mjs from sia/web/index.html, sia/web/js/*.js and a snapshot of the PMS files; do not edit, rebuild instead. -->');
out = out.replace(/<div id="unsupported"[^>]*>[^<]*<\/div>\n?/, '');
fs.writeFileSync(path.join(WEB, 'PMS_SIA.html'), out, 'utf8');
const n = o => Object.keys(o).length;
console.log(`PMS_SIA.html written: ${(out.length / 1048576).toFixed(2)} MB, ${n(sia)} sia files, ${n(repo)} repository files, snapshot ${data.built}${commit ? ' commit ' + commit : ''}`);
