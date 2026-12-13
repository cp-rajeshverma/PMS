/* PMS mockup shared behaviour: role switcher, user menu, toast. Mockup-only. */
const USERS = {
  employee: { name: 'Anita Sharma', initials: 'AS', meta: 'Employee · EMP0007', pending: 0 },
  manager:  { name: 'Rahul Mehta',  initials: 'RM', meta: 'Manager · EMP0002', pending: 9 },
  admin:    { name: 'PMS Administrator', initials: 'PA', meta: 'Administrator',   pending: 6 }
};
let ROLE = 'employee';
function applyRole(role) {
  ROLE = role;
  document.querySelectorAll('[data-roles]').forEach(el => {
    el.style.display = el.dataset.roles.split(' ').includes(role) ? '' : 'none';
  });
  const u = USERS[role];
  document.getElementById('userName').textContent = u.name;
  document.getElementById('avatar').textContent = u.initials;
  document.getElementById('userRole').textContent = u.meta;
  const p = document.getElementById('pending');
  if (p) { p.textContent = u.pending; p.style.display = u.pending ? '' : 'none'; }
  const e = document.getElementById('empLink'); if (e) e.firstChild.textContent = role === 'manager' ? 'My Team' : 'Employees';
  if (typeof onRole === 'function') onRole(role);
}
document.querySelectorAll('input[name=role]').forEach(r => r.addEventListener('change', e => applyRole(e.target.value)));
const ub = document.getElementById('userBtn'), um = document.getElementById('userMenu');
if (ub) {
  ub.addEventListener('click', () => { const o = um.classList.toggle('open'); ub.setAttribute('aria-expanded', o); });
  document.addEventListener('click', e => { if (!ub.contains(e.target)) { um.classList.remove('open'); ub.setAttribute('aria-expanded', false); } });
}
/* Accessibility (QF-099): link each field error to its input; keep focus inside an open dialog, Esc closes it, focus returns on close. */
document.querySelectorAll('.field').forEach((f, i) => { const inp = f.querySelector('input, select, textarea'), er = f.querySelector('.err-text');
  if (inp && er) { if (!er.id) er.id = 'err-' + (inp.id || i); const d = inp.getAttribute('aria-describedby'); inp.setAttribute('aria-describedby', (d ? d + ' ' : '') + er.id); } });
let lastFocus = null;
new MutationObserver(ms => ms.forEach(m => { const bg = m.target; if (!bg.classList || !bg.classList.contains('modal-bg')) return;
  if (bg.classList.contains('open')) { if (!bg.contains(document.activeElement)) { lastFocus = document.activeElement; const f = bg.querySelector('textarea, input, button'); if (f) f.focus(); } }
  else if (lastFocus && document.body.contains(lastFocus)) { lastFocus.focus(); lastFocus = null; } }))
  .observe(document.body, { attributes: true, attributeFilter: ['class'], subtree: true });
document.addEventListener('keydown', e => { const bg = document.querySelector('.modal-bg.open'); if (!bg) return;
  if (e.key === 'Escape') { bg.classList.remove('open'); return; }
  if (e.key !== 'Tab') return;
  const els = [...bg.querySelectorAll('button, [href], input, select, textarea')].filter(x => !x.disabled && x.offsetParent !== null); if (!els.length) return;
  const first = els[0], last = els[els.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } });
function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600); }
