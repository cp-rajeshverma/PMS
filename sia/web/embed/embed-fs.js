/* SIA single-file build – built-in folders.
   PMS_SIA.html carries a snapshot of the project repository files and the sia folder (the JSON block with id "sia-data"), so the page needs no folder to be connected and loads nothing from outside.
   This script gives the SIA scripts the same folder interface (File System Access API handles) over that snapshot, so they run unchanged.
   - The repository is read only (writes are refused).
   - What SIA saves in the sia folder is kept in this browser (localStorage) on top of the snapshot, and can be downloaded from "Saved files" in the top bar. */
(function () {
'use strict';
var DATA = JSON.parse(document.getElementById('sia-data').textContent);
var KEY = 'sia-embed-' + DATA.id;
var overlay = {};
try { overlay = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { overlay = {}; }
var persistFail = false;
function persist() { try { localStorage.setItem(KEY, JSON.stringify(overlay)); persistFail = false; } catch (e) { persistFail = true; } }

function err(name, msg) { var e = new Error(msg); e.name = name; return e; }
function node() { return { dirs: new Map(), files: new Map() }; }
function build(flat) {
  var root = node();
  Object.keys(flat).forEach(function (p) { put(root, p, flat[p]); });
  return root;
}
function put(root, path, text) {
  var a = path.split('/').filter(Boolean), n = root;
  for (var i = 0; i < a.length - 1; i++) { if (!n.dirs.has(a[i])) n.dirs.set(a[i], node()); n = n.dirs.get(a[i]); }
  n.files.set(a[a.length - 1], { text: text, path: path });
}
var trees = { repo: build(DATA.repo), sia: build(DATA.sia) };
Object.keys(overlay).forEach(function (p) { put(trees.sia, p, overlay[p]); });

function FileH(owner, name, ro) { this.kind = 'file'; this.name = name; this._o = owner; this._ro = ro; }
FileH.prototype.getFile = async function () {
  var f = this._o.files.get(this.name); if (!f) throw err('NotFoundError', 'File not found: ' + this.name);
  var t = f.text;
  return { name: this.name, size: t.length, lastModified: DATA.builtMs, text: async function () { return t; }, slice: function (a, b) { var s = t.slice(a, b); return { size: s.length, text: async function () { return s; } }; } };
};
FileH.prototype.createWritable = async function (opts) {
  var self = this; if (this._ro) throw err('NotAllowedError', 'The repository is read only.');
  var cur = this._o.files.get(this.name), buf = opts && opts.keepExistingData && cur ? cur.text : '', pos = buf.length;
  return {
    write: async function (d) { d = String(d); buf = buf.slice(0, pos) + d + buf.slice(pos + d.length); pos += d.length; },
    seek: async function (n) { pos = n; },
    close: async function () { var f = self._o.files.get(self.name); if (f) f.text = buf; if (f) { overlay[f.path] = buf; persist(); } }
  };
};
FileH.prototype.queryPermission = FileH.prototype.requestPermission = async function () { return 'granted'; };

function DirH(n, name, path, ro) { this.kind = 'directory'; this.name = name; this._n = n; this._p = path; this._ro = ro; }
DirH.prototype.getDirectoryHandle = async function (name, o) {
  var d = this._n.dirs.get(name);
  if (!d) { if (!(o && o.create)) throw err('NotFoundError', 'Folder not found: ' + name); if (this._ro) throw err('NotAllowedError', 'The repository is read only.'); d = node(); this._n.dirs.set(name, d); }
  return new DirH(d, name, this._p ? this._p + '/' + name : name, this._ro);
};
DirH.prototype.getFileHandle = async function (name, o) {
  if (!this._n.files.has(name)) {
    if (!(o && o.create)) throw err('NotFoundError', 'File not found: ' + name);
    if (this._ro) throw err('NotAllowedError', 'The repository is read only.');
    var path = this._p ? this._p + '/' + name : name; this._n.files.set(name, { text: '', path: path });
  }
  return new FileH(this._n, name, this._ro);
};
DirH.prototype.entries = async function* () {
  var self = this;
  for (var e of this._n.dirs.entries()) yield [e[0], new DirH(e[1], e[0], this._p ? this._p + '/' + e[0] : e[0], this._ro)];
  for (var f of this._n.files.keys()) yield [f, new FileH(this._n, f, this._ro)];
};
DirH.prototype.queryPermission = DirH.prototype.requestPermission = async function () { return 'granted'; };

var roots = {
  repo: new DirH(trees.repo, 'Project repository (built in)', '', true),
  sia: new DirH(trees.sia, 'sia (built in)', '', false)
};
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
var EMBED = {
  root: function (k) { return roots[k]; },
  saved: function () { return Object.keys(overlay).sort(); },
  card: function () {
    var n = Object.keys(overlay).length;
    return '<div class="card"><h2>3. Your data</h2>' +
      '<div class="row"><div><b>Built-in snapshot</b><div class="small muted">This page carries its own copy of the project repository files (read only) and the sia folder, taken on ' + esc(DATA.built) + (DATA.commit ? ' (commit ' + esc(DATA.commit) + ')' : '') + '. There is nothing to connect and nothing is loaded from outside.</div></div>' +
      '<div class="act"><span class="badge b-ok">✓ Ready</span></div></div>' +
      '<div class="row"><div><b>What you save</b><div class="small muted">Drafts, packs and events you save are kept in this browser only, on top of the snapshot. Download them from <b>Saved files</b> and put them in the same place in the sia folder to keep them. ' + (persistFail ? '<span style="color:var(--bad)">This browser blocked local storage, so saved files last only until you close the page.</span>' : '') + '</div></div>' +
      '<div class="act"><button data-emb="saved">Saved files (' + n + ')</button></div></div></div>';
  }
};
window.SIA_EMBED = EMBED;
/* Always use the built-in folders, in any browser. */
window.showDirectoryPicker = async function (o) { return roots[o && o.id === 'pms-repo' ? 'repo' : 'sia']; };

/* ---------- top bar: saved files button ---------- */
function dl(name, text) {
  var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' })); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
function panel() {
  var old = document.getElementById('emb-panel'); if (old) old.remove();
  var files = EMBED.saved(), d = document.createElement('div'); d.id = 'emb-panel';
  d.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.4);z-index:50;display:flex;align-items:flex-start;justify-content:center;padding:40px 16px;overflow:auto';
  d.innerHTML = '<div class="card" style="max-width:760px;width:100%" role="dialog" aria-label="Saved files"><h2>Saved files <span class="muted small">kept in this browser</span></h2>' +
    (files.length ? '<p class="small muted">Download a file and put it at the same path inside the sia folder of the repository (for example <code>' + esc(files[0]) + '</code>). Files from earlier saves are never overwritten.</p>' +
      '<table><thead><tr><th>Path in the sia folder</th><th></th></tr></thead><tbody>' + files.map(function (p, i) { return '<tr><td><code>' + esc(p) + '</code></td><td><button data-emb="dl" data-i="' + i + '">Download</button></td></tr>'; }).join('') + '</tbody></table>'
      : '<p class="muted">Nothing saved yet. Everything you save in SIA appears here.</p>') +
    '<div class="act2 pad">' + (files.length ? '<button data-emb="clear">Forget saved files in this browser</button>' : '') + '<button class="primary" data-emb="close">Close</button></div></div>';
  document.body.appendChild(d);
}
document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-emb]'); if (!b) return; var a = b.dataset.emb;
  if (a === 'saved') panel();
  else if (a === 'close') { var p = document.getElementById('emb-panel'); if (p) p.remove(); }
  else if (a === 'dl') { var f = EMBED.saved()[+b.dataset.i]; if (f) dl(f.split('/').pop(), overlay[f]); }
  else if (a === 'clear') { if (confirm('Forget every file saved in this browser? Download what you need first. The page will reload.')) { overlay = {}; try { localStorage.removeItem(KEY); } catch (x) { /* optional */ } location.reload(); } }
});
var bar = document.querySelector('.tbar');
if (bar) {
  var bt = document.createElement('button'); bt.setAttribute('data-emb', 'saved'); bt.className = 'small'; bt.style.padding = '2px 10px'; bt.style.marginLeft = 'auto'; bt.textContent = 'Saved files';
  var tn = bar.querySelector('.tname'); if (tn) { tn.style.marginLeft = '0'; bar.insertBefore(bt, tn); } else bar.appendChild(bt);
}
})();
