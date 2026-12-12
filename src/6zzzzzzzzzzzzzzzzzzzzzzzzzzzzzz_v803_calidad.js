'use strict';
// ================= v8.03: CALIDAD Y SHINY PARA EL BOTÍN DE LAS TRIBUS =================
// Pedido de Sergio: «si te da tiempo tenga su calidad, busca ese sistema, versión shiny etc, son sistemas existentes,
// y todo se puede tradear en el online».
// · Las armas y accesorios de la 8.00-8.02 (armas de gel, armas reales de las tribus, collares de tribu y anillos de
//   zona: ids rz8_/rz9_ de tipo arma o accesorio) entran en la tabla de calidades de la 6.35 (ARMQ): Mala, Normal,
//   Buena, Excelente y Shiny, con las mismas probabilidades que las armaduras.
// · Mismo tope que la 7.88/7.91: ninguna calidad pasa al arma siguiente de su clase (o al accesorio siguiente de su
//   ranura); se engancha a armqCap, así armqK, el detalle y el intercambio dan el % real sin tocar esos archivos.
// · Arma: la calidad sube su ataque. Accesorio: ataque, defensa y vida.
// · PvP: la parte del ataque que viene de la calidad cuenta solo el 30 % en los duelos (src/6zyb_pvp.js).
// · Shiny: aviso especial, icono con el giro de color de la 7.92 y, en el arma, su dibujo en el personaje con la
//   paleta girada (gearTiers `shw`, viaja al online por cleanGear). El botón «🎨 Color Shiny» la apaga como a la ropa.
//   La pasiva Resplandor sigue siendo solo de las armaduras (no cambia el equilibrio).
// · Intercambio: la calidad y la fecha viajan como en las armaduras (t81Give las recupera) y el detalle dice el %.
// · Las armas secundarias no tienen calidad (se equipan por tipo, no por objeto).
function rqIs(it) { if (typeof it === 'string') it = ITEMS[it]; return !!it && !it.stack && typeof it.id === 'string' && /^rz[89]_/.test(it.id) && (it.t === 'weapon' || it.t === 'acc'); }
const RQ_NX = {};
function rqCap(it, st) { if (it.t === 'weapon') st = 'atk'; const v = it[st] || 0, key = it.id + ':' + st; if (key in RQ_NX) return RQ_NX[key]; let cap = 0;
  if (v > 0) { const vals = [...new Set(Object.values(ITEMS).filter(o => o && !o.stack && o.t === it.t && (it.t === 'weapon' ? o.cls === it.cls : o.slot === it.slot)).map(o => o[st] || 0))].sort((a, b) => a - b), i = vals.indexOf(v), nx = vals[i + 1];
    cap = nx ? nx / v - 1 : (i > 0 ? v / vals[i - 1] - 1 : 0.25); }
  return (RQ_NX[key] = Math.min(0.25, Math.max(0, cap))); }
hookAround('armqCap', (next, it, st) => rqIs(it) ? rqCap(it, st) : next(it, st));
const rqPc = (ql, it) => { const pc = armqK(ql, it, it.t === 'weapon' ? 'atk' : 'def') * 100; return (pc > 0 ? '+' : '') + (pc < 10 && pc > -10 ? pc.toFixed(1).replace(/\.0$/, '') : Math.round(pc)) + ' %'; };
const rqWhat = it => it.t === 'weapon' ? L2('ataque', 'attack') : L2('ataque, defensa y vida', 'attack, defence and HP');
function rqTag(ql, it) { const q = armqOf(ql); if (q[0] === 'normal') return `<span class="arq">${L2('Calidad Normal', 'Normal quality')}</span>`;
  return `<span class="arq${ql === 'shiny' ? ' shq' : ''}" style="color:${q[4]}">${ql === 'shiny' ? '✦ ' : ''}${q[3]} ${rqPc(ql, it)} ${rqWhat(it)}</span>`; }
// botín de jefe (v798): esa ventana ya anotó el objeto sin calidad; se le pone la que salió
function rqBot(id, ql) { try { if (typeof BOT97 === 'undefined' || !BOT97.by) return; const e = BOT97.by.get('i:' + id + ':'); if (!e || e.ql) return; e.ql = ql; if (BOT97.open && typeof bot97Render === 'function') bot97Render(); } catch (e) { } }
function rqTell(s, it) {
  if (s.ql === 'shiny') banner('✦ ' + (it.t === 'weapon' ? L2('¡Arma Shiny!', 'Shiny weapon!') : L2('¡Accesorio Shiny!', 'Shiny accessory!')), it.n + ' · ' + rqPc('shiny', it) + ' ' + rqWhat(it));
  else { const q = armqOf(s.ql); toast((q[2] > 1 ? '✨ ' : '') + it.n + ' · ' + L2('calidad ', 'quality ') + q[3] + ' (' + rqPc(s.ql, it) + ')', q[2] > 1 ? 'quest' : 'info', 4); } }
// al conseguir una: las casillas nuevas sin calidad la reciben
hookBefore('giveItem', id => { if (G.P && rqIs(ITEMS[id])) G.P.__rqN = G.P.inv.length; });
hookAfter('giveItem', (r, id) => { const P = G.P, it = ITEMS[id]; if (!P || P.__rqN === undefined) return; const from = P.__rqN; delete P.__rqN; if (!r || !rqIs(it)) return;
  for (let i = from; i < P.inv.length; i++) { const s = P.inv[i]; if (!s || s.id !== id || s.ql) continue; s.ql = armqRoll(); if (s.ql === 'normal') continue; s.dt = Date.now(); rqBot(id, s.ql); rqTell(s, it); } });
// intercambio: t81Give solo devolvía la calidad de las armaduras
hookBefore('t81Give', id => { if (G.P && rqIs(ITEMS[id])) G.P.__rqT = G.P.inv.length; });
hookAfter('t81Give', (r, id, q, up, ql, dt) => { const P = G.P; if (!P || P.__rqT === undefined) return; const from = P.__rqT; delete P.__rqT; if (!rqIs(ITEMS[id])) return;
  const ok = typeof t81QlOk === 'function' && t81QlOk(ql);
  for (let i = from; i < P.inv.length; i++) { const s = P.inv[i]; if (!s || s.id !== id || s.ql) continue; s.ql = ok ? ql : 'normal'; if (ok) s.dt = (typeof t81DtOk === 'function' && t81DtOk(dt)) || Date.now(); } });
hookAfter('t81Info', (r, id, up, ql, dt) => { const I = ITEMS[id]; if (r || !rqIs(I)) return; const out = [], ok = typeof t81QlOk === 'function' && t81QlOk(ql);
  try { if (ok) out.push(`<span style="color:${armqOf(ql)[4]}">${rqPc(ql, I)}</span>`);
    const k = st => ok ? 1 + armqK(ql, I, st) : 1;
    if (I.atk) out.push('⚔ ' + fmt(Math.round(I.atk * k('atk')))); if (I.def) out.push('🛡 ' + fmt(Math.round(I.def * k('def')))); if (I.hpB) out.push('❤ ' + fmt(Math.round(I.hpB * k('hpB'))));
    if (ok && t81DtOk(dt)) out.push('📅 ' + new Date(t81DtOk(dt)).toLocaleDateString()); } catch (e) { }
  return out.length ? ' · ' + out.join(' · ') : ''; });
// efecto en las estadísticas (P._rqAtk: la parte del ataque que es calidad, para el PvP)
hookAfter('calcStats', (r, P) => { if (!P || !P.S || !P.equip) return; let da = 0, dd = 0, dh = 0;
  for (const sl in P.equip) { const e = P.equip[sl]; if (!e || !e.ql || e.ql === 'normal') continue; const it = ITEMS[e.id]; if (!rqIs(it)) continue; const up = 1 + 0.08 * (e.up || 0);
    da += (it.atk || 0) * up * armqK(e.ql, it, 'atk'); if (it.t === 'acc') { dd += (it.def || 0) * up * armqK(e.ql, it, 'def'); dh += (it.hpB || 0) * up * armqK(e.ql, it, 'hpB'); } }
  P._rqAtk = Math.round(da);
  if (da) P.S.atk = Math.max(1, Math.round(P.S.atk + da)); if (dd) P.S.def = Math.max(0, Math.round(P.S.def + dd));
  if (dh) { P.S.maxhp = Math.max(1, Math.round(P.S.maxhp + dh)); if (P.hp > P.S.maxhp) P.hp = P.S.maxhp; } });
// ---------- Shiny: arma con su paleta girada en el personaje (local y online) ----------
hookAfter('gearTiers', (g, P) => { if (!g || !P || !P.equip || P.shvOff) return; const w = P.equip.weapon; if (w && w.ql === 'shiny' && rqIs(ITEMS[w.id])) g.shw = 1; });
hookAfter('cleanGear', (o, g) => { if (o && g && g.shw === 1) o.shw = 1; });
hookAfter('heroLook', (L, cls, app, gear) => { if (L && L.weapon && gear && gear.shw === 1) L.weapon.shv = shvHue(L.weapon.tier || 1); });
// las armas se dibujan con su sprite HD (drawSpriteRot) o a mano con la paleta del tier (TIERP): mientras se dibuja
// un arma Shiny, los dos salen con el tono girado (copias guardadas, se crean una vez por sprite y tono)
const RQ_PAL = new Map(), RQ_SPR = new WeakMap(); let RQ_DEG = 0;
hookAround('drawWeapon', (next, p, W, ...a) => { if (!W || !W.shv) return next(p, W, ...a);
  const t = TIERP[W.tier] ? W.tier : 3, key = t + ':' + W.shv; let np = RQ_PAL.get(key); if (!np) { np = shvPal(TIERP[t], c => shvRGB(c, W.shv)); RQ_PAL.set(key, np); }
  const o = TIERP[t], d0 = RQ_DEG; TIERP[t] = np; RQ_DEG = W.shv; try { return next(p, W, ...a); } finally { TIERP[t] = o; RQ_DEG = d0; } });
hookAround('drawSpriteRot', (next, p, src, ...a) => { if (!RQ_DEG || !src || !src.d) return next(p, src, ...a);
  let m = RQ_SPR.get(src); if (!m) { m = new Map(); RQ_SPR.set(src, m); } let q = m.get(RQ_DEG);
  if (!q) { q = new Pix(src.w, src.h); const deg = RQ_DEG; q.d = Uint32Array.from(src.d, c => shvRGB(c, deg)); m.set(deg, q); }
  return next(p, q, ...a); });
// ---------- inventario: icono Shiny y calidad en el detalle ----------
hookAfter('renderPanel', () => { try { const P = G.P, B = typeof panelTab !== 'undefined' && panelTab === 'inv' ? $('#panel') : null; if (!B || !P) return;
  for (const b of B.querySelectorAll('.slot[data-i]')) { const s = P.inv[+b.dataset.i], ic = b.querySelector('.ico'); if (ic && s && s.ql === 'shiny' && rqIs(ITEMS[s.id])) ic.style.filter = shvCss(s.id); }
  const s = typeof invSel !== 'undefined' && P.inv[invSel], it = s && ITEMS[s.id]; if (!rqIs(it)) return;
  const hi = B.querySelector('.ihead .ico'); if (hi && s.ql === 'shiny') hi.style.filter = shvCss(s.id);
  const h = B.querySelector('.ihead small'); if (!h || h.querySelector('.arq')) return;
  h.insertAdjacentHTML('beforeend', ' · ' + rqTag(s.ql || 'normal', it) + (s.dt ? ` · <span class="arq">📅 ${L2('Conseguida el ', 'Obtained on ')}${new Date(s.dt).toLocaleDateString()}</span>` : '')
    + (s.ql === 'shiny' && it.t === 'weapon' ? `<br><button class="btn sm shvb" style="margin-top:.3em">🎨 ${P.shvOff ? L2('Ver color Shiny', 'Show Shiny colour') : L2('Ver color normal', 'Show normal colour')}</button>` : ''));
  const bt = h.querySelector('.shvb'); if (bt) bt.onclick = e => { e.stopPropagation(); shvToggle(); };
} catch (e) { errOnce('rq803inv', e); } });
// Lupa › Sistemas
if (typeof GSIS !== 'undefined') GSIS.unshift(['rq803', '✦ ' + L2('Calidad de las armas y accesorios de las tribus', 'Quality of tribe weapons and accessories'), () => [
  L2('Desde la 8.03 las armas y los accesorios de las tribus y de la Reina Slime (armas de gel, armas reales, collares de tribu y anillos de zona) también salen con calidad: Mala, Normal, Buena, Excelente o Shiny, igual que las armaduras.', 'Since 8.03 the weapons and accessories of the tribes and the Slime Queen (gel weapons, royal weapons, tribe necklaces and zone rings) also roll a quality: Poor, Normal, Good, Excellent or Shiny, like armour.'),
  L2('En un arma la calidad sube el ataque; en un accesorio, el ataque, la defensa y la vida. Nunca pasa al arma siguiente de tu clase ni al accesorio siguiente de su ranura. El detalle del inventario dice el % real.', 'On a weapon the quality raises attack; on an accessory, attack, defence and HP. It never goes above the next weapon of your class or the next accessory of its slot. The bag details show the real %.'),
  L2('En PvP, el ataque extra que da la calidad cuenta solo el 30 %.', 'In PvP, the extra attack from quality only counts 30%.'),
  L2('Un arma Shiny se ve con otro color en tu personaje (también en el online) y su icono cambia de color; «🎨 Ver color normal» la deja con su color. La pasiva Resplandor sigue siendo de las armaduras.', 'A Shiny weapon shows a different colour on your character (also online) and its icon changes colour; «🎨 Show normal colour» keeps its normal colour. The Radiance passive is still for armour.'),
  L2('Se pueden intercambiar en el online: el intercambio muestra la calidad, el % y la fecha en que la conseguiste, y se conservan al pasar de mano.', 'They can be traded online: the trade shows the quality, the % and the date you got it, and they are kept when they change hands.')
]]);
