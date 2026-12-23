// ============================================================
// 8.08 · Eliminar cuenta y datos (las dos ediciones, solo ganchos)
// Google Play rechazó la 1.0.78: «Datos de usuario: requisito de eliminación de cuenta». El juego deja crear una cuenta,
// así que debe dejar borrarla desde dentro del juego y desde una página web (DEL_URL). Sergio: «hazlo todo».
// Qué borra (de la cuenta abierta, o de los datos de invitado de este móvil si no hay cuenta):
//  - En el móvil: la cuenta, todos sus héroes, su código de nube guardado y su fila del top local.
//  - En la nube (Supabase): la copia del código creado en este móvil (tb_save_delete, ver tools/nube/supabase.sql).
//  - En Firebase: top mundial (top, lk), eventos semanales (ev/*/semana/jugador), Torre (ev/ti), restaurante propio
//    y su plaza en el de otro (ev/rs), buzón (ml) y su plaza en el gremio (cm/cr; si era el último, el gremio entero).
//    top/lk y los eventos que solo se escribían una vez necesitan las reglas nuevas de docs/firebase_rules.json.
// Si algo de internet falla (sin conexión, o el servidor aún sin la función/las reglas nuevas), lo de este móvil se borra
// igual y lo pendiente se guarda en 'thebound.delq' para reintentarlo al abrir el juego (hasta 30 días).
// Las compras de Google Play son de la cuenta de Google, no de la del juego: no se borran ni se pierden.
// ============================================================
const DEL_URL = 'https://ventisca-gif.github.io/the-bound/eliminar-cuenta.html';
const DEL8 = { busy: false, ok: false };
// identificador de jugador en Firebase de una cuenta ('' = invitado de este móvil); igual que hrsCurrent()
function del8Id(name) { if (!name) return 'g:' + hrsDevice(); const A = accList()[accId(name)] || {}; return 'a:' + accId(name) + ':' + hrsShort(A.s); }
// gremios y restaurantes de los héroes de la cuenta (también los guardados en el otro modo de juego)
function del8Refs(slots) { const cl = {}, rs = new Set();
  const look = o => { if (!o || typeof o !== 'object') return; if (o.clan && o.clan.id) cl[o.clan.id] = cl[o.clan.id] || !!o.clan.own; if (o.rest && o.rest.o) rs.add(String(o.rest.o)); };
  for (const s of slots) { if (!s) continue; try { const o = JSON.parse(s); look(o); if (o.gmStash) for (const k in o.gmStash) look(o.gmStash[k]); } catch (e) { } }
  return { cl, rs: [...rs] }; }
const del8Fb = (path, m, b, q) => fetch(TOP_URL + '/' + path + '.json' + (q ? '?' + q : ''), m ? { method: m, body: b === undefined ? undefined : JSON.stringify(b) } : { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); });
// varias rutas a null en una sola petición; si el servidor no la acepta entera, una por una
async function del8Null(paths) { if (!paths.length) return true;
  const body = {}; for (const p of paths) body[p] = null;
  try { await del8Fb('', 'PATCH', body); return true; } catch (e) { }
  let ok = true; for (let i = 0; i < paths.length; i += 8) { const r = await Promise.allSettled(paths.slice(i, i + 8).map(p => del8Fb(p, 'DELETE'))); if (r.some(x => x.status !== 'fulfilled')) ok = false; }
  return ok; }
const DEL8_EV = ['wb', 'tt', 'fw', 'fe', 'ln', 'rl', 'dr', 'sa', 'sav', 'tiw'];
// borra en Firebase todo lo de un jugador; devuelve true si no quedó nada pendiente
async function del8Firebase(job) { if (typeof TOP_URL !== 'string' || !TOP_URL) return true;
  const me = topKey(job.id); let ok = true;
  if (!await del8Null(['top/' + me, 'lk/' + me, 'ev/ti/' + me, 'ev/rs/' + me])) ok = false;
  for (const o of job.rs || []) if (o && o !== me && !await del8Null(['ev/rs/' + topKey(o) + '/m/' + me])) ok = false;
  // eventos con semana/temporada: se miran las claves que existen (lectura ligera) y se borra la fila del jugador en cada una
  for (const k of DEL8_EV) { try { const ws = Object.keys(await del8Fb('ev/' + k, null, undefined, 'shallow=true') || {}); if (!await del8Null(ws.map(w => 'ev/' + k + '/' + w + '/' + me))) ok = false; } catch (e) { ok = false; } }
  try { const ml = Object.keys(await del8Fb('ml/' + me, null, undefined, 'shallow=true') || {}); if (!await del8Null(ml.map(x => 'ml/' + me + '/' + x))) ok = false; } catch (e) { ok = false; }
  for (const cid in job.cl || {}) { try {
    await del8Null(['cr/' + cid + '/' + me]); await del8Fb('cm/' + cid + '/' + me, 'DELETE');
    const left = Object.keys(await del8Fb('cm/' + cid, null, undefined, 'shallow=true') || {});
    if (!left.length) { await del8Fb('cl/' + cid, 'DELETE'); await del8Fb('cc/' + cid, 'DELETE'); await del8Fb('cg/' + cid, 'DELETE').catch(() => { }); }
    else { const upd = { m: left.length }; if (job.cl[cid]) upd.o = left[0]; await del8Fb('cl/' + cid, 'PATCH', upd); }
  } catch (e) { ok = false; } }
  return ok; }
// copia de la nube creada en este móvil (con su secreto)
async function del8Cloud(job) { if (!job.code || !job.secret) return true;
  try { const r = await nubeRpc('tb_save_delete', { p_code: job.code, p_secret: job.secret }); return r === 'ok' || r === 'none'; } catch (e) { return false; } }
function del8Queue() { try { const q = JSON.parse(storage.get('thebound.delq') || '[]'); return Array.isArray(q) ? q : []; } catch (e) { return []; } }
function del8QueueSet(q) { if (q.length) storage.set('thebound.delq', JSON.stringify(q)); else storage.del('thebound.delq'); }
async function del8Run(job) { const fb = job.fb ? true : await del8Firebase(job).catch(() => false); if (fb) job.fb = 1;
  const cd = job.cd ? true : await del8Cloud(job); if (cd) job.cd = 1; return fb && cd; }
// borra todo lo de este móvil (no necesita internet)
function del8Local(name) { const pre = name ? 'thebound.acc.' + accId(name) + '.' : null, kill = [];
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (pre && k && k.indexOf(pre) === 0) kill.push(k); } } catch (e) { }
  for (const k of kill) storage.del(k);
  for (let i = 0; i < NSLOTS; i++) storage.del(name ? 'thebound.acc.' + accId(name) + '.s' + i : (i ? SAVE_KEY + '.s' + i : SAVE_KEY));
  storage.del('thebound.nube.' + (name ? accId(name) : '_guest'));
  if (name) { const L = accList(); delete L[accId(name)]; accSave(L); } else storage.del('thebound.lastSlot');
  try { const R = hrsList(), id = del8Id(name); delete R[id]; storage.set('thebound.rank', JSON.stringify(R)); } catch (e) { }
  if (name) accLogin(''); }
async function del8Account(name) {
  const slots = accSlots(name || ''), refs = del8Refs(slots), nb = (() => { try { return JSON.parse(storage.get('thebound.nube.' + (name ? accId(name) : '_guest')) || 'null'); } catch (e) { return null; } })();
  const job = { id: del8Id(name), cl: refs.cl, rs: refs.rs, code: nb && nb.code || '', secret: nb && nb.secret || '', at: Date.now() };
  const heroes = slots.filter(Boolean).length;
  del8Local(name);                    // primero lo del móvil: aunque no haya internet, la cuenta deja de existir aquí
  const done = await del8Run(job);
  if (!done) { const q = del8Queue(); q.push(job); del8QueueSet(q); }
  return { heroes, done, code: job.code }; }
// reintento al abrir el juego de lo que quedó pendiente
setTimeout(() => { const q = del8Queue(); if (!q.length || (typeof navigator !== 'undefined' && navigator.onLine === false)) return;
  (async () => { const rest = []; for (const j of q) { let ok = false; try { ok = await del8Run(j); } catch (e) { } if (!ok && Date.now() - (j.at || 0) < 30 * 864e5) rest.push(j); } del8QueueSet(rest); })().catch(e => errOnce('del8q', e)); }, 8000);

// ---------- título: botón en la barra de cuenta y formulario ----------
const del8Lines = name => [
  name ? L2('La cuenta y todos sus héroes de este móvil.', 'The account and all its heroes on this phone.') : L2('Todos los héroes de invitado de este móvil.', 'All guest heroes on this phone.'),
  L2('La copia en la nube creada en este móvil (su código deja de servir).', 'The cloud backup created on this phone (its code stops working).'),
  L2('Tu nombre y récords en el top mundial, eventos, Torre, restaurante, buzón y tu plaza en el gremio.', 'Your name and records in the world ranking, events, Tower, restaurant, mailbox and your place in the guild.'),
  L2('Las compras de Google Play no se borran: son de tu cuenta de Google y vuelven con «Restaurar compras».', 'Google Play purchases are not deleted: they belong to your Google account and come back with “Restore purchases”.')];
hookAround('accBarHTML', next => {
  if (accUI === 'del8') { const name = ACC, has = name || accSlots('').some(Boolean);
    return `<div class="accForm del8"><b>🗑 ${name ? L2('Eliminar cuenta', 'Delete account') + ' «' + esc(name) + '»' : L2('Borrar mis datos', 'Delete my data')}</b>
      <small class="hint">${L2('Se borra para siempre, sin forma de recuperarlo:', 'Deleted forever, with no way to recover it:')}</small>
      <ul class="del8l">${del8Lines(name).map(t => '<li>' + esc(t) + '</li>').join('')}</ul>
      ${name ? `<input id="del8P" type="password" maxlength="40" placeholder="${L2('Contraseña de la cuenta', 'Account password')}" autocomplete="current-password">` : ''}
      <label class="tg"><input type="checkbox" id="del8C"> ${L2('Entiendo que no se puede deshacer.', 'I understand this cannot be undone.')}</label>
      <div class="row"><button class="btn danger sm" id="del8Go"${has || name ? '' : ' disabled'}>${L2('Eliminar para siempre', 'Delete forever')}</button><button class="btn sm" id="accX">${L2('Cancelar', 'Cancel')}</button></div>
      <small id="accMsg" class="hint">${L2('También puedes pedir el borrado sin el juego en: ', 'You can also request deletion without the game at: ')}<a href="${DEL_URL}" target="_blank" rel="noopener">${DEL_URL.replace('https://', '')}</a></small></div>`; }
  const h = next();
  if (accUI) return h;
  return h.replace(/<\/div>\s*$/, `<button class="btn sm" id="del8Open">🗑 ${ACC ? L2('Eliminar cuenta', 'Delete account') : L2('Borrar mis datos', 'Delete my data')}</button></div>`);
});
hookAfter('accWire', () => {
  const msg = t => { const m = $('#accMsg'); if (m) m.textContent = t; };
  const on = (id, f) => { const b = $(id); if (b) b.onclick = f; };
  on('#del8Open', () => { accUI = 'del8'; refreshTitle(); });
  on('#accX', () => { accUI = null; refreshTitle(); });
  on('#del8Go', () => { if (DEL8.busy) return; const name = ACC;
    if (!($('#del8C') || {}).checked) { msg(L2('Marca la casilla para confirmar.', 'Tick the box to confirm.')); return; }
    if (name) { const A = accList()[accId(name)], pass = ($('#del8P') || {}).value || ''; if (!A || accHash(pass, A.s) !== A.h) { msg(L2('Contraseña incorrecta.', 'Wrong password.')); return; } }
    DEL8.busy = true; msg(L2('Borrando…', 'Deleting…'));
    del8Account(name).then(r => { DEL8.busy = false; accUI = null; refreshTitle();
      toast(name ? L2('Cuenta eliminada.', 'Account deleted.') : L2('Datos borrados.', 'Data deleted.'), 'quest', 6);
      if (!r.done) setTimeout(() => { try { xMsg('🗑 ' + L2('Casi listo', 'Almost done'), esc(L2('Lo de este móvil ya está borrado. Lo de internet no se pudo borrar ahora (sin conexión o servidor ocupado): se volverá a intentar solo al abrir el juego. Si quieres, pídelo también en la página de borrado.', 'Everything on this phone is deleted. The online data could not be deleted right now (no connection or server busy): it will retry by itself when you open the game. You can also request it on the deletion page.')) + (r.code ? '<br><br>' + esc(L2('Tu código de nube: ', 'Your cloud code: ')) + '<b>' + nubeFmt(r.code) + '</b>' : '') + '<br><br><a href="' + DEL_URL + '" target="_blank" rel="noopener">' + DEL_URL.replace('https://', '') + '</a>', [[L2('Cerrar', 'Close'), () => { }]]); } catch (e) { errOnce('del8m', e); } }, 300);
    }).catch(e => { DEL8.busy = false; errOnce('del8', e); msg(L2('Algo falló. Inténtalo otra vez.', 'Something went wrong. Try again.')); }); });
});
// al venir desde Ajustes, abrir el formulario directamente
hookAfter('refreshTitle', () => { try { if (storage.get('thebound.del8open')) { storage.del('thebound.del8open'); if (!accUI) { accUI = 'del8'; refreshTitle(); } } } catch (e) { errOnce('del8t', e); } });

// ---------- en partida: Ajustes › Partida ----------
hookAfter('renderOpts', (_r, B) => { try {
  const w = B && B.querySelector && B.querySelector('#oWipe'); if (!w || B.querySelector('#oDel8')) return;
  const box = document.createElement('div'); box.className = 'del8o';
  box.innerHTML = `<h3>🗑 ${L2('Eliminar cuenta y datos', 'Delete account and data')}</h3><p class="hint">${esc(L2('Borra para siempre tu cuenta, todos sus héroes, la copia en la nube y tus datos en el top y los eventos en línea. Te pedirá confirmar en la pantalla de título.', 'Permanently deletes your account, all its heroes, the cloud backup and your data in the online ranking and events. You will confirm it on the title screen.'))}</p><div class="row"><button class="btn danger" id="oDel8">${L2('Eliminar cuenta y datos', 'Delete account and data')}</button></div>`;
  w.parentNode.parentNode.appendChild(box);
  box.querySelector('#oDel8').onclick = () => { try { saveGame(true); } catch (e) { } storage.set('thebound.del8open', '1'); location.reload(); };
} catch (e) { errOnce('del8o', e); } });
{ const st = document.createElement('style'); st.textContent = '.del8l{margin:.2em 0 .4em 1.2em;padding:0;font-size:.85em;opacity:.9}.del8l li{margin:.15em 0}.del8 label.tg{display:flex;align-items:center;justify-content:center;gap:.5em;margin:.45em 0}.del8 label.tg input{width:auto;margin:0;flex:none}.del8 a{color:inherit;word-break:break-all}.del8o{margin-top:.6em}'; document.head.appendChild(st); }
// Lupa
if (typeof GSIS !== 'undefined') GSIS.push(['del8', L2('Eliminar cuenta y datos', 'Delete account and data'), () => [
  L2('En el título: barra de la cuenta › «🗑 Eliminar cuenta» (o «Borrar mis datos» si juegas como invitado). En partida: Ajustes › «Eliminar cuenta y datos».', 'On the title screen: account bar › “🗑 Delete account” (or “Delete my data” if you play as a guest). In game: Settings › “Delete account and data”.')]
  .concat(del8Lines(ACC)).concat([L2('Sin el juego también se puede pedir en la página de borrado de la ficha de Google Play.', 'Without the game you can also request it on the deletion page linked from the Google Play listing.')])]);
