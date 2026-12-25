'use strict';
// ===================== 8.35 — Nombre en el top: nunca un correo, y se puede elegir =====================
// El top enseñaba el nombre de la cuenta tal cual, y hay quien pone su correo. Ahora:
//  · un correo nunca se enseña ni se manda (ni el tuyo ni el de otros): sale solo un trozo, sin la @ ni los números finales;
//  · con cuenta se elige el nombre del top (✏️ en la ventana del top). Se guarda en accList()[id].tn y es solo lo que se ve:
//    la cuenta, la contraseña, las partidas, la nube y la fila del servidor (su clave) son las mismas;
//  · al crear una cuenta se avisa de que ese nombre lo ven los demás y no se deja poner un correo.
const NMT = { ed: false };
const NMT_PROV = ['gmail', 'hotmail', 'outlook', 'yahoo', 'icloud', 'live.', 'proton', 'msn.', 'aol.', 'gmx', 'mail.', 'yandex'];
function nmtMail(s) {   // ¿parece un correo? (también cortado a 16 o 20 letras)
  s = String(s || '').trim(); const i = s.lastIndexOf('@'); if (i < 1) return false; const a = s.slice(i + 1).toLowerCase();
  return /^[a-z0-9-]+\.[a-z]{2,}/.test(a) || NMT_PROV.some(p => a.startsWith(p) || (s.length >= 15 && p.startsWith(a)));
}
function nmtSafe(s) { s = String(s || ''); if (!nmtMail(s)) return s;
  const a = s.trim().slice(0, s.trim().lastIndexOf('@')).split(/[._+\-\d]/).find(x => x.length >= 3) || ''; return a.slice(0, 9) || L2('Jugador', 'Player'); }
function nmtName(acc) { const A = acc && accList()[accId(acc)]; return nmtSafe((A && A.tn) || acc); }
hookAfter('hrsSelfEntry', (e, acc) => { if (e) e.n = cleanStr(acc ? nmtName(acc) : nmtSafe(e.n), 20) || '?'; });
hookAfter('hrsClean', e => { if (e) e.n = nmtSafe(e.n); });
// tu propia fila devuelta por otro jugador (llega con la clave del servidor, w:…): no se añade, y las que ya estaban se quitan
const nmtKey = id => { id = String(id || ''); return id.startsWith('w:') ? id.slice(2) : topKey(id); };
hookAround('hrsMerge', (next, arr) => { if (Array.isArray(arr) && typeof topKey === 'function') { const mine = new Set(hrsMine().map(topKey)); arr = arr.filter(e => !(Array.isArray(e) && mine.has(nmtKey(e[0])))); } return next(arr); });
hookAfter('hrsRows', r => { if (!r || !r.arr) return; const mine = new Set(hrsMine().map(topKey)); let q = 0;
  r.arr = r.arr.filter(e => { if (!e.id.startsWith('w:') || !mine.has(e.id.slice(2))) return true; delete hrsList()[e.id]; q++; return false; }); if (q) hrsStore();
  for (const e of r.arr) e.n = nmtSafe(e.n); });          // filas guardadas de antes
hookAfter('hrsPack', a => { if (Array.isArray(a)) a[1] = nmtSafe(a[1]); });
hookAfter('upsertRemote', (r, p) => { const R = p && G.remote && G.remote.get(p.peer); if (R && R.name && R.name.indexOf('@') > 0) R.name = nmtSafe(R.name); });
function nmtSave(v) {
  if (!ACC) return ''; const L = accList(), A = L[accId(ACC)]; if (!A) return L2('No se pudo guardar.', 'Could not save.');
  v = cleanStr(v, 16).trim(); if (v && v.length < 3) return L2('El nombre necesita al menos 3 letras.', 'The name needs at least 3 letters.');
  if (nmtMail(v)) return L2('No pongas tu correo: este nombre lo ven todos los jugadores.', 'Do not use your email: every player can see this name.');
  if (v) A.tn = v; else delete A.tn; accSave(L); hrsSelfAll();
  try { if (typeof topPush === 'function') topPush(true); if (typeof lkPush === 'function') lkPush(true); } catch (e) { } return '';
}
hookBefore('hrsTopRefresh', () => { if (NMT.ed && document.getElementById('nmtIn')) return HOOK_SKIP; });   // no borrar lo que se está escribiendo
hookBefore('hrsOpenTop', () => { NMT.ed = false; });
hookAfter('hrsTopRefresh', () => { const box = document.getElementById('hrsTop'); if (!box || !ACC || document.getElementById('nmtBox')) return;
  const x = box.querySelector('#hrsX'), row = x && x.parentElement; if (!row) return;
  const hs = [...box.querySelectorAll('p.hint')].find(p => p.querySelector('b') && p.querySelector('b').textContent === ACC); const n = nmtName(ACC);
  const d = document.createElement('div'); d.id = 'nmtBox'; d.style.cssText = 'text-align:center;margin:.2em 0 .5em';
  if (NMT.ed) { d.innerHTML = `<input id="nmtIn" maxlength="16" autocomplete="off" style="font:inherit;font-size:16px;width:11em;text-align:center;padding:.3em;border-radius:.4em;border:2px solid var(--gold);background:#140d0a;color:var(--text)"> <button class="btn gold sm" id="nmtOk">${L2('Guardar nombre', 'Save name')}</button> <button class="btn sm" id="nmtNo">${L2('Cancelar', 'Cancel')}</button><small id="nmtMsg" class="hint" style="display:block">${L2('Solo cambia cómo te ven en el top. Tu cuenta, tu contraseña y tus partidas siguen igual.', 'It only changes how others see you in the top. Your account, password and saves stay the same.')}</small>`;
    if (hs) hs.remove(); }
  else { d.innerHTML = `${L2('Sales en el top como', 'You appear in the top as')} <b>${esc(n)}</b> <button class="btn sm" id="nmtEd">✏️ ${L2('Cambiar nombre', 'Change name')}</button>`; if (hs) hs.remove(); }
  row.before(d);
  const q = id => document.getElementById(id);
  if (NMT.ed) { q('nmtIn').value = n; const fin = () => { NMT.ed = false; d.remove(); hrsTopRefresh(); };
    q('nmtOk').onclick = () => { const m = nmtSave(q('nmtIn').value); if (m) { q('nmtMsg').textContent = m; return; } fin(); toast(L2('Nombre del top cambiado', 'Top name changed'), 'quest'); }; q('nmtNo').onclick = fin; }
  else q('nmtEd').onclick = () => { NMT.ed = true; d.remove(); hrsTopRefresh(); };
});
// crear cuenta: aviso y nada de correos
hookAfter('accWire', () => { if (accUI !== 'new') return; const m = document.getElementById('accMsg'), b = document.getElementById('accGo'); if (!b || b.dataset.nmt) return; b.dataset.nmt = 1;
  if (m) { const s = document.createElement('small'); s.className = 'hint'; s.style.display = 'block'; s.textContent = L2('Este nombre se ve en el top: usa un apodo, no tu correo.', 'This name is shown in the top: use a nickname, not your email.'); m.before(s); }
  const f = b.onclick; b.onclick = function () { const i = document.getElementById('accN'); if (i && nmtMail(i.value)) { if (m) m.textContent = L2('Usa un apodo en vez de tu correo: los demás jugadores ven este nombre.', 'Use a nickname instead of your email: other players can see this name.'); return; } return f && f.apply(this, arguments); }; });
// la lista iba pegada a la izquierda de la ventana
{ const st = document.createElement('style'); st.textContent = '.hrsTop{margin-left:auto;margin-right:auto}'; document.head.appendChild(st); }
