// ================= 7.27: MOVER MUEBLES, PLATO EN LA MANO Y COCINAR CON AMIGOS (APK original) =================
// Pedido de Sergio:
//  1) «una opción de mover dentro de la casa: mover cualquier objeto y acomodar». Antes solo se movían los muebles de
//     Decorar; ahora también los que trae la casa (encimera, olla, alacena, baúl, escritorio, mesa, sillas, barriles,
//     nevera y horno). Las paredes, puertas, vallas y escaleras siguen fijas. Se guarda en P.hmov[mapa][id] = [x, y].
//  2) «cada plato que hagamos: opción en el inventario de darle a un amigo si estás online o llevarlo; lo vemos en
//     nuestras manos; si presionamos atacar lo comemos o se lo damos a otro jugador si está cerca; todos nos ven
//     cocinando». El plato en la mano se manda en la presencia (o.cy), la cocina abierta también (o.ck) y los regalos
//     van como los golpes de PvP: lista con número de secuencia (o.gv), y el otro solo acepta platos.
//  3) Cocina: con la pantalla entera abierta el mapa de detrás no se dibuja (menos trabajo para el teléfono).

// ---------------------------------------------------------------- 1) mover muebles de la casa
SAVEKEYS.push('hmov');
const HMOV_K = new Set(['hcounter', 'hcauldron', 'hpotshelf', 'hchest', 'hdesk', 'htable', 'hchair', 'hbarrels', 'hfridge', 'hoven']);
function hmovFree(M, k, x, y, self) {
  const b = BK[k], occ = hOcc(M); if (self) for (const [dx, dy] of b.fp || [[0, 0]]) occ.delete((self.x + dx) + ',' + (self.y + dy));
  return (b.fp || [[0, 0]]).every(([dx, dy]) => { const xx = x + dx, yy = y + dy, i = tileAt(M, xx, yy); return i >= 0 && xx > 0 && yy > 0 && xx < M.w - 1 && yy < M.h - 1 && !SOLID_T[M.ter[i]] && !occ.has(xx + ',' + yy) && !(M.exit && xx === M.exit.x && yy >= M.exit.y - 1); });
}
// a cada mueble de la casa se le da un nombre fijo (tipo#n) la primera vez, y se aplica lo que moviste
function hmovApply(M) {
  if (!M || !M.bnew || !M.fixed) return; const P = G.P; if (!P) return; const n = {}, mv = (P.hmov || {})[M.id] || {};
  for (const r of M.fixed.values()) { if (!HMOV_K.has(r.k) || r.tc) continue; if (!r.hm) { n[r.k] = (n[r.k] || 0); while ([...M.fixed.values()].some(q => q.hm === r.k + '#' + n[r.k])) n[r.k]++; r.hm = r.k + '#' + n[r.k]; n[r.k]++; } r.sys = 0; }
  for (const r of [...M.fixed.values()]) { const to = r.hm && mv[r.hm]; if (!to || (to[0] === r.x && to[1] === r.y)) continue; if (!hmovFree(M, r.k, to[0], to[1], r)) continue; M.fixed.delete(bkey(M.id, r.x, r.y, 1)); r.x = to[0]; r.y = to[1]; M.fixed.set(bkey(M.id, r.x, r.y, 1), r); }
}
hookAfter('newHomeMap', M => { try { hmovApply(M); } catch (e) { if (typeof errOnce === 'function') errOnce('v727 casa', e); } });
hookAfter('cocAddOven', () => { try { const M = G.map; hmovApply(M); bldApply(M); } catch (e) { } });
hookAround('bldMove', (next, o, x, y) => {
  const M = G.map; if (!M || !M.bnew || !M.fixed || !o || !o.bk) return next(o, x, y);
  const key = bkey(M.id, o.tx, o.ty, 1), r = M.fixed.get(key); if (!r || !r.hm) return next(o, x, y);
  if (o.tx === x && o.ty === y) return false; if (!bldCanPlace(M, o.bk, x, y, o)) { sfx('hurt'); return false; }
  M.fixed.delete(key); r.x = x; r.y = y; M.fixed.set(bkey(M.id, x, y, 1), r);
  const P = G.P; P.hmov = P.hmov || {}; (P.hmov[M.id] = P.hmov[M.id] || {})[r.hm] = [x, y]; markDirty(true);
  homeChairs(M); bldApply(M); sfx('equip'); burst(x * 16 + 8, y * 16 + 10, 6, { sp: 30, up: 30, g: 80, life: 0.4, c: ['#c8a070', '#ffffff'] }); return true;
});
function hmovOpen() {
  const M = G.map; if (!M || !M.bnew) { toast(L2('Entra en tu casa para mover los muebles', 'Go into your house to move the furniture'), 'info'); return; }
  try { closeModal(); } catch (e) { } BLD.mode = 'move'; BLD.sel = null; bldToggle(true); BLD.mode = 'move'; bldBarRender();
  toast(L2('🪑 Arrastra cualquier mueble con el dedo para moverlo. Las paredes y puertas no se mueven.', '🪑 Drag any furniture with your finger to move it. Walls and doors stay.'), 'info', 4);
}
function hmovReset() {
  const M = G.map, P = G.P; if (!M || !M.bnew) return; const base = M.homeBase, up = homeUpId(base);
  if (P.hmov) { delete P.hmov[base]; delete P.hmov[up]; } markDirty(true); rebuildHome(); toast(L2('Los muebles de la casa vuelven a su sitio', 'The house furniture goes back to its place'), 'info');
}
// botón 🪑 junto al martillo (solo en tu casa) y en Decorar
function hmovTick() {
  const row = $('#tr .trbtns'); if (!row) return; let b = $('#bHmov');
  if (!b) { b = document.createElement('button'); b.className = 'mini'; b.id = 'bHmov'; b.title = L2('Mover muebles', 'Move furniture'); b.textContent = '🪑'; b.onclick = () => { if (BLD.on && BLD.mode === 'move') bldToggle(false); else hmovOpen(); }; row.appendChild(b); }
  const M = G.map, here = !!(M && M.bnew && G.P && !G.P.dead); if (b.hidden === here) b.hidden = !here; b.classList.toggle('on', here && BLD.on && BLD.mode === 'move');
  if (here && G.P && !(G.P.hmov && G.P.hmov._tip)) { G.P.hmov = G.P.hmov || {}; G.P.hmov._tip = 1; markDirty(); setTimeout(() => toast(L2('Nuevo: toca 🪑 (arriba) para mover cualquier mueble de tu casa', 'New: tap 🪑 (top) to move any furniture in your house'), 'info', 5), 1500); }
}
V33_TICKS.push(hmovTick);
hookAfter('openDecor', () => { try { const md = $('#modal'); if (!md || md.querySelector('#hmovGo')) return; const row = document.createElement('div'); row.className = 'row';
  row.innerHTML = `<button class="btn gold" id="hmovGo">🪑 ${L2('Mover muebles', 'Move furniture')}</button><button class="btn" id="hmovRs">↺ ${L2('Muebles de la casa a su sitio', 'House furniture back in place')}</button>`;
  const h = md.querySelector('h2'); (h || md.firstElementChild).after(row); row.querySelector('#hmovGo').onclick = hmovOpen; row.querySelector('#hmovRs').onclick = () => { closeModal(); hmovReset(); };
} catch (e) { } });
// contorno de lo que se puede mover mientras estás en «Mover»
hookAfter('render', () => { try { const M = G.map; if (!BLD.on || BLD.mode !== 'move' || !M || !M.bnew || BLD.drag) return; const cx = Math.round(G.cam.x), cy = Math.round(G.cam.y), a = 0.35 + Math.sin(G.t * 5) * 0.2;
  ctx.save(); ctx.strokeStyle = 'rgba(255,214,90,' + a.toFixed(2) + ')'; ctx.lineWidth = 1; ctx.setLineDash([2, 2]);
  for (const o of M.objs) { if (!o.bk || o.hidden || !o.bmine || o.bsys || o.bremote) continue; const b = BK[o.bk]; if (!b || b.wall || b.fence) continue; for (const [dx, dy] of o.fp || [[0, 0]]) ctx.strokeRect((o.tx + dx) * 16 - cx + 0.5, (o.ty + dy) * 16 - cy + 0.5, 15, 15); }
  ctx.restore(); } catch (e) { } });

// ---------------------------------------------------------------- 2) plato en la mano
const CARRY = { cd: 0, ic: {}, out: [], seq: 0 };
const isDish = id => { const I = ITEMS[id]; return !!(I && I.plato); };
function carryId() { const P = G.P; if (!P || !P.carry) return null; if (!isDish(P.carry) || !countItem(P.carry) || P.dead || P.riding || P.swim) { P.carry = null; return null; } return P.carry; }
function carrySet(id) { const P = G.P; P.carry = id && isDish(id) && countItem(id) ? id : null; sfx('equip'); if (P.carry) toast(L2('Llevas ', 'Carrying ') + ITEMS[id].n + L2(' en la mano · ⚔ para comer (o dárselo a quien esté al lado)', ' in your hand · ⚔ to eat (or give it to whoever is next to you)'), 'info', 4); netPresence(true); uiDirty.inv = true; }
function carryIcon(id) { let c = CARRY.ic[id]; if (!c) { c = mkCanvas(16, 16); try { genIcon(ITEMS[id].icon).toCtx(c.getContext('2d'), 0, 0); } catch (e) { } CARRY.ic[id] = c; } return c; }
function carryNear() { const P = G.P; let best = null, bd = 30 * 30; for (const r of G.remote.values()) { if (r.map !== P.map || r.dead || !r.id) continue; const d = dist2(r.x, r.y, P.x, P.y); if (d < bd) { bd = d; best = r; } } return best; }
function dishGive(r, id) {
  const P = G.P; if (!r || !r.id || !isDish(id) || !countItem(id)) return false; takeItem(id, 1);
  CARRY.out.push({ to: r.id, id, s: ++CARRY.seq }); if (CARRY.out.length > 8) CARRY.out.shift();
  toast('🎁 ' + L2('Le diste ', 'You gave ') + ITEMS[id].n + L2(' a ', ' to ') + r.name, 'quest'); sfx('coin');
  burst(r.x, r.y - 16, 10, { sp: 30, up: 40, g: -10, life: 0.8, c: ['#ffd27a', '#ff9ab0', '#ffffff'] }); if (P.carry === id && !countItem(id)) P.carry = null; netPresence(true); markDirty(); uiDirty.inv = true; return true;
}
// ⚔ con un plato en la mano: si hay un jugador al lado se lo das, si no te lo comes
hookBefore('basicAttack', () => { try {
  const id = carryId(); if (!id) return; const P = G.P; if (G.t < CARRY.cd) return HOOK_SKIP; CARRY.cd = G.t + 0.6;
  const r = typeof netOnline === 'function' && netOnline() ? carryNear() : null;
  if (r) { dishGive(r, id); return HOOK_SKIP; }
  const idx = P.inv.findIndex(s => s && s.id === id); if (idx >= 0) { useItem(idx); setAnim(P, 'atk'); P.loopAnim = false; P.busy = 0.3; floatText(P.x, P.y - 52, '😋', '#ffffff'); }
  if (!countItem(id)) { P.carry = null; netPresence(true); }
  return HOOK_SKIP;
} catch (e) { if (typeof errOnce === 'function') errOnce('v727 plato', e); } });
// dibujo: el plato delante de las manos (de espaldas, detrás del cuerpo)
function carryDraw(e, cx, cy, id) {
  const c = carryIcon(id), d = e.dir || 'down', bob = e.anim === 'walk' ? ((e.af | 0) % 2) : 0;
  const ox = d === 'left' ? -8 : d === 'right' ? 8 : 0, x = Math.round(e.x - cx - 8 + ox), y = Math.round(e.y - cy - 22 + bob);
  ctx.drawImage(c, x, y);
  if (Math.sin(G.t * 3 + e.x) > 0.2) { ctx.fillStyle = 'rgba(255,255,255,.55)'; const t = (G.t * 1.5) % 1; ctx.fillRect(x + 6 + Math.round(Math.sin(G.t * 4) * 1.5), y - 2 - Math.round(t * 6), 1, 2); ctx.fillRect(x + 10 + Math.round(Math.cos(G.t * 4) * 1.5), y - 4 - Math.round(((t + 0.5) % 1) * 6), 1, 2); }
}
// alguien cocinando (lo ven los demás): sartén con vapor sobre la cabeza
function cookingDraw(e, cx, cy) {
  const x = Math.round(e.x - cx), y = Math.round(e.y - cy - 62), sh = Math.round(Math.sin(G.t * 9));
  ctx.fillStyle = 'rgba(255,248,232,.95)'; ctx.fillRect(x - 10, y - 8, 20, 15); ctx.fillRect(x - 11, y - 7, 22, 13); ctx.fillRect(x - 2, y + 7, 4, 2); ctx.fillRect(x - 1, y + 9, 2, 1);
  const R = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + a + sh, y + b, w, h); };
  R('#2a2a32', -7, -2, 10, 6); R('#2a2a32', -6, -3, 8, 8); R('#4a4a56', -6, -2, 8, 1); R('#7a5030', 3, 0, 6, 2); R('#5a3a20', 8, 0, 1, 2);
  R('#ffffff', -5, -1, 6, 3); R('#ffffff', -4, -2, 4, 5); R('#ffc020', -3, -1, 2, 2); R('#ff7a2a', -9, 5, 2, 1); R('#ffb040', -1, 5, 3, 1); R('#ff7a2a', 3, 5, 2, 1);
  ctx.fillStyle = 'rgba(255,255,255,.8)'; for (let k = 0; k < 3; k++) { const t = (G.t * 1.2 + k / 3) % 1; ctx.fillRect(x - 4 + k * 4 + Math.round(Math.sin(G.t * 3 + k)), y - 10 - Math.round(t * 7), 1, 2); }
}
hookAround('drawEnt', (next, e, cx, cy) => {
  let id = null; if (e === G.P) id = carryId(); else if (e && e.type === 'remote' && e.cy && isDish(e.cy)) id = e.cy;
  if (!id) { const r = next(e, cx, cy); if (e && e.type === 'remote' && e.ck) try { cookingDraw(e, cx, cy); } catch (er) { } return r; }
  if (e.dir === 'up') { try { carryDraw(e, cx, cy, id); } catch (er) { } return next(e, cx, cy); }
  const r = next(e, cx, cy); try { carryDraw(e, cx, cy, id); } catch (er) { } return r;
});
// red: plato en la mano, cocina abierta y regalos
hookAfter('socialPresence', (r, o) => { try { const id = carryId(); if (id) o.cy = id; if (CK.on && CK.scr === KIT_SCR) o.ck = 1; if (CARRY.out.length) o.gv = CARRY.out; } catch (e) { } });
hookAfter('socialRecv', (res, r, pr) => { try {
  r.cy = typeof pr.cy === 'string' && isDish(pr.cy) ? pr.cy : null; r.ck = !!pr.ck;
  const first = r.gvSeen === undefined; let mx = r.gvSeen || 0;
  if (Array.isArray(pr.gv)) for (const h of pr.gv.slice(0, 8)) { if (!h || !(h.s > (r.gvSeen || 0))) continue; mx = Math.max(mx, h.s); if (first || h.to !== NET.myId || !isDish(h.id)) continue;
    const I = ITEMS[h.id]; let where = ''; if (!giveItem(h.id, 1, true)) { const F = cocD().fr; F[h.id] = (F[h.id] || 0) + 1; where = L2(' (a tu nevera)', ' (to your fridge)'); }
    toast('🎁 ' + r.name + L2(' te dio ', ' gave you ') + I.n + where, 'quest', 4); sfx('coin'); const P = G.P; burst(P.x, P.y - 16, 12, { sp: 30, up: 40, g: -10, life: 0.8, c: ['#ffd27a', '#ff9ab0', '#ffffff'] }); markDirty(); }
  r.gvSeen = Array.isArray(pr.gv) ? mx : (r.gvSeen === undefined ? 0 : r.gvSeen);
} catch (e) { } });
// inventario: Llevar en la mano / Guardar y Dar a…
function dishGiveMenu(id) {
  const list = [...G.remote.values()].filter(r => r.id && r.name);
  if (!list.length) { toast(L2('No hay nadie conectado ahora', 'Nobody is online right now'), 'info'); return; }
  openModal(`<h2>🎁 ${L2('Dar', 'Give')} ${iconHTML(ITEMS[id].icon, 22)} ${esc(ITEMS[id].n)}</h2><p class="hint">${L2('Le llega al momento, esté donde esté. Tienes ', 'It arrives right away, wherever they are. You have ')}${countItem(id)}.</p>
    <div class="slist">${list.map((r, i) => `<div class="srow"><div class="sn"><b>${esc(r.name)}</b><small>${L2('Nv. ', 'Lv. ')}${r.lv || 1} · ${r.map === G.P.map ? L2('cerca de ti', 'near you') : esc(String(r.map || ''))}</small></div><button class="btn sm gold" data-dgv="${i}">🎁 ${L2('Dar', 'Give')}</button></div>`).join('')}</div>
    <div class="row"><button class="btn" id="mclose">${L2('Cerrar', 'Close')}</button></div>`, 'party');
  $('#mclose').onclick = closeModal; $$('#modal [data-dgv]').forEach(b => b.onclick = () => { if (dishGive(list[+b.dataset.dgv], id) && countItem(id)) dishGiveMenu(id); else closeModal(); });
}
hookAfter('renderInv', (res, B) => { try {
  const root = B || document, P = G.P, s = P.inv[invSel], R = root.querySelector('.invR'); if (!s || !R || !isDish(s.id) || R.querySelector('#v727carry')) return;
  const row = R.querySelector('.row') || R, on = P.carry === s.id, online = typeof netOnline === 'function' && netOnline() && G.remote.size > 0;
  row.insertAdjacentHTML('beforeend', `<button class="btn ${on ? 'gold' : ''}" id="v727carry">${on ? '✋ ' + L2('Guardar', 'Put away') : '🍽 ' + L2('Llevar en la mano', 'Carry in hand')}</button>` + (online ? `<button class="btn" id="v727give">🎁 ${L2('Dar a un amigo', 'Give to a friend')}</button>` : ''));
  R.querySelector('#v727carry').onclick = () => { if (on) { P.carry = null; netPresence(true); sfx('ui'); renderPanel(); } else { carrySet(s.id); closePanel(); } };
  const g = R.querySelector('#v727give'); if (g) g.onclick = () => dishGiveMenu(s.id);
} catch (e) { } });

// ---------------------------------------------------------------- 3) menos trabajo con la cocina abierta
let v727skip = 0;
hookBefore('render', () => { if (CK.on && G.P && (v727skip++ % 20)) return HOOK_SKIP; });
hookBefore('updateHUD', () => { if (CK.on) return HOOK_SKIP; });

// ---------------------------------------------------------------- Lupa y guía del oficio
if (typeof JOB_GUIDE !== 'undefined' && JOB_GUIDE.cocina && Array.isArray(JOB_GUIDE.cocina.how)) {
  JOB_GUIDE.cocina.how = [JOB_GUIDE.cocina.how[0] + ' Los platos se pueden llevar en la mano (Inventario › 🍽 Llevar): ⚔ para comer o dárselo a quien esté al lado.', JOB_GUIDE.cocina.how[1] + ' Dishes can be carried in your hand (Inventory › 🍽 Carry): ⚔ to eat or give it to whoever is next to you.'];
}
if (typeof GSIS !== 'undefined') GSIS.unshift(['v727_casa', '🪑 ' + L2('Mover muebles y platos en la mano (7.27)', 'Move furniture and dishes in hand (7.27)'), () => [
  L2('🪑 En tu casa toca 🪑 (arriba, junto al martillo) o el escritorio › Decorar › «Mover muebles». Arrastra con el dedo cualquier mueble: encimera, olla, alacena, baúl, escritorio, mesa, sillas, barriles, nevera, horno y los de Decorar. El contorno amarillo marca lo que se puede mover. Las paredes, puertas y escaleras no se mueven.', '🪑 In your house tap 🪑 (top, next to the hammer) or the desk › Decorate › "Move furniture". Drag any furniture with your finger: counter, pot, cupboard, chest, desk, table, chairs, barrels, fridge, oven and the Decorate ones. The yellow outline shows what can be moved. Walls, doors and stairs stay.'),
  L2('↺ Escritorio › Decorar › «Muebles de la casa a su sitio» devuelve los muebles de la casa a donde estaban.', '↺ Desk › Decorate › "House furniture back in place" puts the house furniture back where it was.'),
  L2('🍽 Platos en la mano: en el Inventario toca un plato › «Llevar en la mano». Lo ves en tus manos (y los demás jugadores también). ⚔ te lo comes; si hay otro jugador pegado a ti, se lo das.', '🍽 Dishes in hand: in the Inventory tap a dish › "Carry in hand". You see it in your hands (and so do other players). ⚔ eats it; if another player is right next to you, you give it to them.'),
  L2('🎁 Online: «Dar a un amigo» en el Inventario le manda el plato a cualquier jugador conectado, esté donde esté. Si su bolsa está llena, va a su nevera. Solo se pueden regalar platos.', '🎁 Online: "Give to a friend" in the Inventory sends the dish to any online player, wherever they are. If their bag is full, it goes to their fridge. Only dishes can be given.'),
  L2('🍳 Cuando alguien cocina a pantalla entera, los demás ven una sartén sobre su cabeza.', '🍳 When someone cooks full screen, the others see a frying pan over their head.'),
  L2('⭐ La cocina de casa da más experiencia: cada plato da una parte de lo que pide el siguiente nivel (unos 4 a 7 platos por nivel). La barra de Cocina sale al terminar cada plato.', '⭐ The home kitchen gives more XP: each dish gives a share of what the next level needs (about 4 to 7 dishes per level). The Cooking bar shows after each dish.'),
]]);
