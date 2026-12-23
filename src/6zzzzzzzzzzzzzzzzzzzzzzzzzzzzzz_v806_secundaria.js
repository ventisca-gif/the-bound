// ================= 8.06: ARMA SECUNDARIA QUE SE ACTIVA Y DESACTIVA CON UN TOQUE =================
// Pedido de Sergio (13 dic): «agregar que presionar se seleccione aunque tengas una espada equipada en la arma principal y
// al presionar otra vez ya usas tu arma normal osea la desequipas… y revisa que no hay bug».
// - Tocar la casilla cuadrada (o la tecla G) la ACTIVA: el personaje la lleva en la mano y el botón de ataque la usa cada vez
//   que está lista. Mientras recarga, el ataque sigue siendo el del arma principal, para no quedarse quieto.
// - Tocarla otra vez la DESACTIVA: vuelves a tu arma normal. Mantener pulsado sigue abriendo la lista para cambiarla.
// - Se recuerda al guardar (P.rz9.on). Se apaga sola si te la quitas, si empieza un duelo o PvP, o si ya no tienes nivel.
// - Se ve online: viaja en gear.sec (cleanGear solo deja pasar los tipos de RZ9_SEC).
// Coste: nada por fotograma salvo una comprobación; el atlas del personaje solo se rehace al activar o desactivar.
const SEC6_LOOK = { red: { k: 'rod' }, burbuja: { k: 'staff', orb: ['#2a3a6a', '#5a8ad0', '#9ad0ff', '#ffc8e6', '#ffffff'] }, cuerno: { k: 'club' }, hachas: { k: 'axe' },
  yoyo: { k: 'rod' }, tambor: { k: 'club' }, espejo: { k: 'staff', orb: ['#1a4a44', '#3a8a7a', '#62c8b4', '#a8ffe8', '#ffffff'] }, latigo: { k: 'rod' },
  bomba: { k: 'staff', orb: ['#5a1a3a', '#a03a70', '#ff70b0', '#ffc0e0', '#ffffff'] } };
const sec6On = () => { const P = G.P, S = P && P.rz9; return !!(S && S.on && S.sec && RZ9_SEC[S.sec]); };
function sec6Look() { const P = G.P; P.atlas = playerAtlas(P); try { if (typeof netHero === 'function') netHero(); } catch (e) { } uiDirty.hud = true; if (typeof netPresence === 'function') netPresence(true); }
function sec6Set(on, why) { const S = rz9P(); on = !!on; if (!!S.on === on) return; S.on = on; markDirty(); rz9SecRefresh(true); sec6Look();
  if (why) toast(why, on ? 'ok' : 'info'); }
// Tocar la casilla o pulsar G: activar / desactivar (antes la usaba al momento).
hookAround('rz9SecUse', (next) => { const P = G.P; if (!P || G.paused) return; const S = rz9P(), D = S.sec && RZ9_SEC[S.sec];
  if (!D) { if (S.on) sec6Set(false); rz9SecPick(); return; }
  if (S.on) { const w = P.equip && P.equip.weapon && ITEMS[P.equip.weapon.id]; sec6Set(false, '⚔ ' + L2('Vuelves a tu arma principal', 'Back to your main weapon') + (w ? ' · ' + w.n : '')); return; }
  if (rz9Pvp()) { toast(L2('El arma secundaria no se usa en PvP', 'Secondary weapons can\'t be used in PvP'), 'warn'); return; }
  if (P.lv < D.lv) { toast(L2('Requiere nivel ', 'Requires level ') + D.lv, 'warn'); return; }
  sec6Set(true, '🗡 ' + ITEMS[S.sec].n + ' · ' + L2('activa: tu ataque la usa cada vez que está lista', 'active: your attack uses it whenever it is ready')); });
// El botón de ataque usa la secundaria cuando está lista; si recarga o no hay a quién, ataca con el arma principal.
hookAround('basicAttack', (next) => { const P = G.P; if (!P || !sec6On()) return next();
  if (P.dead || P.busy > 0 || P.atkCd > 0 || P.job || P.fishing || G.paused) return next();
  const S = P.rz9, id = S.sec, D = RZ9_SEC[id]; if (rz9Pvp() || P.lv < D.lv || RZ9.cd > G.t) return next();
  const m = nearestMob(P.x, P.y, 220); if (m) { P.dir = dirFromVec(m.x - P.x, m.y - P.y); P.target = m; }
  if (RZ9_FX[D.k](P, D, id) === false) return next();
  setAnim(P, 'atk'); P.loopAnim = false; P.atkCd = P.S.aspd; P.busy = Math.min(0.28, P.S.aspd * 0.8); P.combatT = G.t;
  RZ9.cd = G.t + D.cd; RZ9.cdMax = D.cd; rz9SecRefresh(true); });
// Quitarla o cambiarla: se apaga o cambia el dibujo en la mano.
hookAfter('rz9SecOff', () => { if (!rz9P().sec) sec6Set(false); });
hookAfter('rz9SecEquip', () => { if (sec6On()) sec6Look(); });
// Se apaga sola en PvP, sin arma o sin nivel (también al cargar una partida vieja).
let sec6T = 0; V33_TICKS.push(dt => { sec6T += dt || 0; if (sec6T < 0.5) return; sec6T = 0; const P = G.P, S = P && P.rz9; if (!S || !S.on) return;
  const D = S.sec && RZ9_SEC[S.sec]; if (!D) sec6Set(false); else if (rz9Pvp()) sec6Set(false, L2('Arma secundaria desactivada: en PvP se usa el arma principal', 'Secondary weapon off: PvP uses your main weapon')); else if (P.lv < D.lv) sec6Set(false); });
// Dibujo: con la secundaria activa el personaje la lleva en la mano (también lo ven los demás jugadores).
hookAfter('gearTiers', (g, P) => { if (!g || !P || P !== G.P || !sec6On()) return; const k = RZ9_SEC[P.rz9.sec].k; if (SEC6_LOOK[k]) { g.sec = k; g.secLv = RZ9_SEC[P.rz9.sec].lv; } });
hookAfter('cleanGear', (o, g) => { if (o && g && typeof g.sec === 'string' && SEC6_LOOK[g.sec]) { o.sec = g.sec; o.secLv = clamp(+g.secLv | 0, 1, 999); } });
hookAfter('heroLook', (L, cls, app, gear) => { if (!L || !gear || !SEC6_LOOK[gear.sec]) return; const A = SEC6_LOOK[gear.sec];
  L.weapon = { k: A.k, tier: clamp(Math.round((gear.secLv || 150) / 30), 1, 15), ws: null, orb: A.orb || null }; });
// La casilla se ilumina en verde con «ON» mientras está activa.
{ const st = document.createElement('style'); st.textContent = '#hotbar #bSec.on{border-color:#7dff8a;box-shadow:0 0 0 2px var(--ink),0 0 .6em .2em rgba(125,255,138,.7),inset 0 0 0 2px #7dff8a}#bSec s{position:absolute;left:.12em;top:.05em;font-size:.55em;font-weight:700;text-decoration:none;color:#7dff8a;text-shadow:0 0 2px #000,0 0 2px #000;pointer-events:none}';
  document.head.appendChild(st); }
const SEC6_TIP = L2('Arma secundaria (G): tócala para usarla en vez de tu arma y otra vez para volver · mantén pulsado para cambiarla', 'Secondary weapon (G): tap to use it instead of your weapon, tap again to go back · long-press to change it');
hookAfter('rz9SecRefresh', () => { const b = $('#bSec'); if (!b || b.hidden) return; const on = sec6On(); if (b.title !== SEC6_TIP) { b.title = SEC6_TIP; b.setAttribute('aria-label', SEC6_TIP); }
  if (b.classList.contains('on') !== on) b.classList.toggle('on', on); const s = b.querySelector(':scope > s'); if (on && !s) { const n = document.createElement('s'); n.textContent = 'ON'; b.appendChild(n); } else if (!on && s) s.remove(); });
hookAfter('rz9SecPick', () => { const h = $('#modal .hint'); if (h) h.textContent = L2('Tócala (o pulsa G) para activarla: tu ataque la usa cada vez que está lista. Tócala otra vez para volver a tu arma. Mantén pulsado para cambiarla. Unas sujetan al enemigo o dan un buff corto; otras pegan como un arma de su nivel. Solo contra monstruos.', 'Tap it (or press G) to turn it on: your attack uses it whenever it is ready. Tap again to go back to your weapon. Long-press to change it. Some hold the enemy or give a short buff; others hit like a weapon of their level. Monsters only.'); });
if (typeof GSIS !== 'undefined') GSIS.unshift(['sec806', '🗡 ' + L2('Arma secundaria: activar y desactivar', 'Secondary weapon: on and off'), () => [
  L2('Toca la casilla cuadrada del arma secundaria (a la izquierda de la barra de abajo) o pulsa G para activarla: se ilumina en verde con «ON», tu personaje la lleva en la mano y el botón de ataque la usa cada vez que está lista.', 'Tap the square secondary weapon slot (left of the bottom bar) or press G to turn it on: it glows green with «ON», your character holds it and the attack button uses it whenever it is ready.'),
  L2('Mientras recarga, tu ataque sigue siendo el de tu arma principal. Tócala otra vez para volver a tu arma normal. Mantén pulsado para cambiarla o quitarla.', 'While it recharges, your attack is still your main weapon. Tap it again to go back to your normal weapon. Long-press to change or remove it.'),
  L2('Se recuerda al guardar y los demás jugadores la ven en tu mano. En duelos y PvP se apaga sola: ahí se usa el arma principal.', 'It is remembered when you save and other players see it in your hand. In duels and PvP it turns off by itself: there your main weapon is used.')
]]);
