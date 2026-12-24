// ============================================================
// 8.10 (pedido de Sergio, 23 dic): tienda de Santa con caramelos, armas secundarias de Navidad y dash de 1,5 s.
//  · Caramelos (xm_caramelo): moneda de la tienda de Santa. Cada 3 misiones de Santa (de la historia, minijuegos ganados,
//    reparto del día, Krampus o el encargo repetible) dan XM_CAR_N caramelos. En la tienda sale todo lo que se puede
//    conseguir en el Polo Norte (es el «pity»): precios pensados para que cueste horas, sin exagerar.
//  · Armas secundarias (van a la casilla cuadrada de la barra como las demás: «Usar» en el inventario y luego tocar la
//    casilla). Galleta Navideña: infinita, recarga 60 s, cura el 40 % de la vida (se come al tocar la casilla).
//    Lanzador de Regalos: a distancia, daño según tu poder. Las dos se pueden intercambiar.
//  · Regalo sorpresa (encargo repetible de Santa): 10 % Lanzador de Regalos, 5 % algo único que te falte.
//  · El Regalo de Papá Noel también tiene un 10 % de traer el Lanzador.
// ============================================================
const XM_CAR_N = 5;   // caramelos cada 3 misiones
it('xm_caramelo', { n: L2('Caramelo de Santa', 'Santa\'s candy'), t: 'mat', stack: true, price: 3, rar: 4, icon: ['xmi', 'candy'],
  d: L2('Moneda de la tienda de Papá Noel. Cada 3 misiones de Santa (de la historia, minijuegos ganados, reparto, Krampus o encargos) dan ', 'Currency of Santa\'s shop. Every 3 Santa quests (story, won minigames, deliveries, Krampus or errands) give ') + XM_CAR_N + '.' });
XM_ICON_EXTRA.candy = (g, r, el, poly, ln) => { el(32, 54, 18, 4, 'rgba(0,0,0,.22)');
  poly([18, 32, 6, 20, 4, 30, 6, 40], '#b01828'); poly([18, 32, 8, 23, 7, 30, 9, 37], '#ff5a64'); poly([46, 32, 58, 20, 60, 30, 58, 44], '#b01828'); poly([46, 32, 56, 23, 57, 30, 55, 39], '#ff5a64');
  el(32, 32, 15, 13, '#a01420'); el(32, 31, 14, 12, '#e8283a'); for (let i = -2; i <= 2; i++) ln(26 + i * 6, 20, 32 + i * 6, 44, '#ffffff', 3);
  el(27, 26, 5, 3, 'rgba(255,255,255,.7)'); xmSpark(r, 50, 14, 3, '#fffbe0'); };
XM_ICON_EXTRA.gift2 = (g, r, el, poly, ln) => { xmGiftBox(r, 10, 22, 44, 34, '#7a3ae0', '#4a1a9a', '#ffd23a'); for (let i = 0; i < 5; i++) r(14 + i * 8, 40 + (i % 2) * 6, 3, 3, '#ffd8ff');
  r(24, 8, 16, 4, '#ffd23a'); g.fillStyle = '#ffffff'; g.font = 'bold 22px sans-serif'; g.textAlign = 'center'; g.fillText('?', 32, 46); xmSpark(r, 52, 12, 3, '#ffffff'); xmSpark(r, 12, 14, 2, '#ffe8a0'); };
// iconos HD de las dos armas secundarias
XM_ICON_EXTRA.secgal = (g, r, el, poly, ln) => { el(32, 56, 20, 4, 'rgba(0,0,0,.22)');
  // galleta en forma de estrella con glaseado, una gragea roja y un lazo de cinta para colgarla
  const star = (s, c, dy) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? s * 0.5 : s; g.lineTo(32 + Math.cos(a) * rr, 34 + dy + Math.sin(a) * rr); } g.closePath(); g.fill(); };
  star(25, '#7a4216', 1); star(24, '#b8692c', 0); star(20, '#d88a44', -1); star(12, '#e8a85a', -2);
  g.strokeStyle = '#ffffff'; g.lineWidth = 2.2; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 9 : 17; g.lineTo(32 + Math.cos(a) * rr, 33 + Math.sin(a) * rr); } g.closePath(); g.stroke();
  el(32, 33, 4, 4, '#c81e2a'); el(31, 32, 2, 2, '#ff8a90'); for (const [x, y] of [[22, 30], [42, 30], [26, 44], [38, 44]]) el(x, y, 1.6, 1.6, '#3ad06a');
  r(30, 4, 4, 8, '#c81e2a'); el(26, 6, 5, 3, '#e8283a'); el(38, 6, 5, 3, '#e8283a'); el(32, 6, 2.5, 2.5, '#a01420'); el(24, 26, 3, 2, 'rgba(255,255,255,.55)'); xmSpark(r, 52, 46, 3, '#fffbe0'); };
XM_ICON_EXTRA.seclanza = (g, r, el, poly, ln) => { el(32, 56, 24, 4, 'rgba(0,0,0,.22)');
  g.save(); g.translate(30, 36); g.rotate(-0.5);
  r(-22, -8, 40, 16, '#7a1018'); r(-22, -8, 40, 5, '#e8364a'); r(-22, -3, 40, 6, '#c81e2a'); r(-22, 3, 40, 5, '#8a1420'); for (const x of [-16, -2, 10]) { r(x, -9, 4, 18, '#b08a10'); r(x + 1, -9, 2, 18, '#ffd23a'); }
  r(18, -11, 6, 22, '#b08a10'); r(19, -11, 4, 22, '#ffd23a'); r(-26, -6, 5, 12, '#3a2410'); r(-8, 8, 6, 10, '#3a2410'); r(-7, 8, 4, 9, '#6a4420'); g.restore();
  xmGiftBox(r, 44, 6, 14, 13, '#2a8a4a', '#1a5a2a', '#ffd23a'); for (let i = 0; i < 4; i++) r(38 - i * 3, 22 + i * 2, 2, 2, ['#ff3a4a', '#ffd23a', '#3ad06a', '#4aa8ff'][i]); xmSpark(r, 14, 14, 3, '#ffffff'); };
// las armas (nivel 1: crecen con tu poder)
RZ9_SEC.xm_sec_galleta = { lv: 1, cd: 60, k: 'xmgal', rar: 5, src: 'xm', n: L2('Galleta Navideña', 'Christmas Cookie'), d: L2('Apoyo: al tocar la casilla te la comes y te cura el 40 % de la vida. Nunca se gasta. Recarga 60 s.', 'Support: tap the slot to eat it and heal 40% of your HP. It never runs out. Cooldown 60 s.') };
RZ9_SEC.xm_sec_lanza = { lv: 1, cd: 4, k: 'xmlanza', rar: 6, src: 'xm', dmg: 1, n: L2('Lanzador de Regalos', 'Gift Launcher'), d: L2('Daño a distancia: dispara un regalo que estalla en confeti sobre el enemigo y daña a los de alrededor. Pega según tu poder. Recarga 4 s.', 'Ranged damage: fires a gift that bursts into confetti on the enemy and hurts those around it. It hits according to your power. Cooldown 4 s.') };
RZ9_SEC.xm_sec_canon = { lv: 1, cd: 10, k: 'xmcanon', rar: 6, src: 'xm', dmg: 1, n: L2('Cañón de Bolas de Nieve', 'Snowball Cannon'), d: L2('Daño a distancia: dispara 6 bolas de nieve gigantes seguidas; cada una pega y enfría al enemigo y con 4 impactos se queda congelado (los jefes, menos tiempo). Pega según tu poder. Recarga 10 s.', 'Ranged damage: fires 6 giant snowballs in a row; each one hits and chills the enemy, and after 4 hits it freezes solid (bosses for less time). It hits according to your power. Cooldown 10 s.') };
const XM_SEC_SRC = { xm_sec_galleta: L2('Se gana en la misión de Papá Noel (envolver regalos) y está en su tienda', 'Earned in Santa\'s quest (wrapping gifts) and sold in his shop'), xm_sec_lanza: L2('10 % en los regalos de Navidad; también en la tienda de Santa', '10% in Christmas gifts; also in Santa\'s shop'), xm_sec_canon: L2('10 % en los regalos de Navidad; también en la tienda de Santa', '10% in Christmas gifts; also in Santa\'s shop') };
for (const id of ['xm_sec_galleta', 'xm_sec_lanza', 'xm_sec_canon']) { const D = RZ9_SEC[id]; it(id, { n: D.n, t: 'cons', lv: 1, price: 2000, icon: ['xmi', { xm_sec_lanza: 'seclanza', xm_sec_canon: 'seccanon' }[id] || 'secgal'], rar: D.rar, rz9sec: 1,
  d: '🗡 ' + L2('Arma secundaria', 'Secondary weapon') + ' · ' + D.d + ' ' + L2('También sirve en PvP (menos daño y recarga más larga). «Usar» la pone en la casilla secundaria. Se puede intercambiar. ', 'Also works in PvP (less damage and a longer cooldown). «Use» puts it in the secondary slot. It can be traded. ') + XM_SEC_SRC[id] + '.' }); }
SEC6_LOOK.xmcanon = { k: 'staff', orb: ['#1a2a4a', '#3a5a8a', '#8ac8ff', '#e4f2ff', '#ffffff'] };
XM_ICON_EXTRA.seccanon = (g, r, el, poly, ln) => { el(32, 56, 24, 4, 'rgba(0,0,0,.22)'); ln(14, 50, 26, 42, '#5a3a1a', 5); ln(50, 50, 38, 42, '#5a3a1a', 5);
  g.save(); g.translate(30, 36); g.rotate(-0.55); r(-18, -9, 36, 18, '#1a2438'); r(-18, -9, 36, 5, '#5a6e92'); r(-18, -4, 36, 7, '#34466a'); r(-18, 4, 36, 5, '#141c2c'); for (const x of [-12, 2]) { r(x, -10, 4, 20, '#b08a10'); r(x + 1, -10, 2, 20, '#ffd23a'); } r(16, -11, 7, 22, '#c8a020'); r(17, -11, 5, 22, '#ffe080'); r(-21, -6, 4, 12, '#c81e2a'); g.restore();
  for (const [x, y, w] of [[24, 54, 7], [40, 54, 7]]) { el(x, y, w, w, '#3a2410'); el(x, y, w - 2.5, w - 2.5, '#8a5a2a'); el(x, y, 2, 2, '#3a2410'); }
  for (let i = 0; i < 3; i++) { const x = 46 + i * 5, y = 18 - i * 5, rr = 5.5 - i; el(x, y, rr, rr, '#9ab0cc'); el(x - 0.7, y - 0.7, rr - 1, rr - 1, '#f4f8ff'); }
  for (let a = 0; a < 6; a++) ln(14 + Math.cos(a) * 2, 14 + Math.sin(a) * 2, 14 + Math.cos(a) * 7, 14 + Math.sin(a) * 7, '#bff0ff', 1.6); xmSpark(r, 56, 34, 2, '#ffffff'); };
RZ9_FX.xmcanon = (P) => { if (!nearestMob(P.x, P.y, 240)) return false; const dmg = P.S.atk * (0.42 + Math.min(700, P.lv) / 700 * 0.22);
  for (let i = 0; i < 6; i++) delayAct(i * 0.16, () => { const m = nearestMob(P.x, P.y, 240), a = m ? Math.atan2(m.y - P.y, m.x - P.x) : Math.atan2(DIRV[P.dir][1], DIRV[P.dir][0]);
    XSKC.push({ x: P.x + Math.cos(a) * 10, y: P.y - 6 + Math.sin(a) * 8, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, t: 0, map: G.map.id, dmg }); burst(P.x + Math.cos(a) * 14, P.y - 8 + Math.sin(a) * 10, 5, { sp: 40, up: 10, g: 0, life: 0.3, c: ['#ffffff', '#e4f2ff'], s: 2 }); sfx('swing'); }); };
// 8.11: el cañón era una habilidad de temporada en la 8.10; quien la tuviera (objeto o ya activada) recibe el arma
it('xsk_canon', { n: L2('Cañón de Bolas de Nieve', 'Snowball Cannon'), t: 'cons', price: 0, rar: 6, icon: ['xmi', 'seccanon'], d: L2('Se convierte en el arma secundaria.', 'It turns into the secondary weapon.') });
sk('xs_canon', 'temporada', 0, 0, RZ9_SEC.xm_sec_canon.n, 'act', 1, null, { mp: 28, cd: 14, icon: ['xmi', 'seccanon'], eff: { k: 'xmsk', m: 1 }, max: 1, xs: 'canon', d: RZ9_SEC.xm_sec_canon.d });   // solo para partidas de la 8.10 (no sale en la lista)
function xmCanonMigrate() { const P = G.P; if (!P || !P.inv) return; let ch = 0;
  for (const s of P.inv) if (s && s.id === 'xsk_canon') { s.id = 'xm_sec_canon'; ch = 1; }
  if (P.xm && P.xm.sk && P.xm.sk.canon) { delete P.xm.sk.canon; giveItem('xm_sec_canon', 1, true); ch = 1; }
  if (P.skills && P.skills.xs_canon) { delete P.skills.xs_canon; ch = 1; } if (P.slots && P.slots.includes('xs_canon')) { P.slots = P.slots.map(x => x === 'xs_canon' ? null : x); uiDirty.hud = true; ch = 1; }
  if (ch) { uiDirty.inv = true; markDirty(true); } }
hookAfter('startGame', () => { try { xmCanonMigrate(); } catch (e) { errOnce('xmcanon', e); } });
{ let acc = 0; V33_TICKS.push(dt => { acc += dt || 0.016; if (acc < 2) return; acc = 0; xmCanonMigrate(); }); }
SEC6_LOOK.xmlanza = { k: 'staff', orb: ['#7a1018', '#c81e2a', '#ff5a64', '#ffd23a', '#ffffff'] };
// galleta: se come al tocar la casilla (no se «activa» como las de ataque)
function xmEatCookie() { const P = G.P, left = RZ9.cd - G.t; if (left > 0) { toast(ITEMS.xm_sec_galleta.n + ': ' + Math.ceil(left) + ' s', 'info'); return; }
  if (P.hp >= P.S.maxhp) { toast(L2('Ya tienes toda la vida.', 'Your HP is already full.'), 'info'); return; }
  const pv = rz9Pvp(), h = Math.round(P.S.maxhp * 0.4 * (pv ? PVP_HEAL : 1)); P.hp = Math.min(P.S.maxhp, P.hp + h); floatText(P.x, P.y - 44, '🍪 +' + fmt(h), '#6aff7a', true);
  setAnim(P, 'cast'); P.loopAnim = false; P.busy = 0.3; burst(P.x, P.y - 22, 14, { sp: 40, up: 40, g: 60, life: 0.7, c: ['#d88a44', '#ffffff', '#c81e2a'], s: 2 }); addFx({ type: 'ring', x: P.x, y: P.y, r: 26, dur: 0.5, col: '#6aff7a' }); sfx('buff');
  const cd = pv ? 90 : 60; RZ9.cd = G.t + cd; RZ9.cdMax = cd; rz9SecRefresh(true); }   // 8.11: en PvP cura el 16 % y recarga 90 s
RZ9_FX.xmgal = () => false;   // el ataque nunca la gasta: solo se come tocando la casilla
hookBefore('rz9SecUse', () => { const P = G.P, S = P && P.rz9; if (!S || S.sec !== 'xm_sec_galleta' || P.dead || G.paused) return;
  if (S.on) sec6Set(false); xmEatCookie(); return HOOK_SKIP; });
// lanzador: un regalo que vuela hasta el enemigo y estalla en área
const XMLZ = [];
RZ9_FX.xmlanza = (P) => { const m = nearestMob(P.x, P.y, 240); if (!m) return false; const a = Math.atan2(m.y - P.y, m.x - P.x), dmg = P.S.atk * (1.35 + Math.min(700, P.lv) / 700 * 0.55);
  XMLZ.push({ x: P.x + Math.cos(a) * 12, y: P.y - 8 + Math.sin(a) * 8, vx: Math.cos(a) * 230, vy: Math.sin(a) * 230, t: 0, spin: 0, map: G.map.id, dmg, c: ['#d8283a', '#2a8a4a', '#3a7ae0', '#ffd23a'][(Math.random() * 4) | 0] });
  burst(P.x + Math.cos(a) * 16, P.y - 10 + Math.sin(a) * 10, 6, { sp: 50, up: 20, g: 40, life: 0.35, c: ['#ffd23a', '#ffffff'], s: 2 }); sfx('swing'); };
function xmLzBoom(b) { b.dead = 1; for (const o of G.ents) { if (o.type !== 'mob' || o.dying || o.hp <= 0 || o.map !== G.map.id || o.friendly) continue; if (Math.hypot(o.x - b.x, o.y - b.y) > 34 + (o.rad || 8)) continue; hitMob(o, b.dmg, { rz9: 1 }); }
  burst(b.x, b.y - 6, 22, { sp: 90, up: 60, g: 100, life: 0.8, c: ['#ff3a4a', '#ffd23a', '#3ad06a', '#4aa8ff', '#ff7ad0', '#ffffff'], s: 2 }); addFx({ type: 'ring', x: b.x, y: b.y, r: 34, dur: 0.4, col: '#ffd23a' }); G.shake = Math.max(G.shake || 0, 2); sfx('hit'); }
V33_TICKS.push(dt => { if (!XMLZ.length) return; dt = dt || 0.016; const M = G.map; for (const b of XMLZ) { if (b.map !== M.id) { b.dead = 1; continue; } b.t += dt; b.spin += dt * 9; b.x += b.vx * dt; b.y += b.vy * dt;
    const ti = tileAt(M, Math.floor(b.x / 16), Math.floor(b.y / 16)); if (b.t > 1.1 || ti < 0 || M.solidO[ti] || SOLID_T[M.ter[ti]]) { xmLzBoom(b); continue; }
    for (const m of G.ents) if (m.type === 'mob' && !m.dying && m.hp > 0 && m.map === M.id && !m.friendly && Math.hypot(m.x - b.x, m.y - 6 - b.y) < 10 + (m.rad || 8)) { xmLzBoom(b); break; } }
  for (let i = XMLZ.length - 1; i >= 0; i--) if (XMLZ[i].dead) XMLZ.splice(i, 1); });
{ const box = {}; const gb = c => box[c] || (box[c] = xmArt(8, 8, (g, r) => xmGiftBox(r, 2, 3, 12, 11, c, xmK(c, 0.6), '#ffd23a')));
  WORLD_DRAW.push((cx, cy) => { if (!XMLZ.length) return; for (const b of XMLZ) if (b.map === G.map.id) { const x = Math.round(b.x - cx), y = Math.round(b.y - cy); ctx.fillStyle = 'rgba(40,30,20,.25)'; ctx.fillRect(x - 5, y + 6, 10, 2);
    ctx.save(); ctx.translate(x, y - 4); ctx.rotate(Math.sin(b.spin) * 0.5); ctx.drawImage(gb(b.c), -7, -7, 14, 14); ctx.restore(); } }); }

// ---------------- caramelos: cada 3 misiones de Santa ----------------
function xmMis() { const S = xmS(); S.mc = (S.mc | 0) + 1; if (S.mc >= 3) { S.mc = 0; giveItem('xm_caramelo', XM_CAR_N); const P = G.P; floatText(P.x, P.y - 50, '🍬 +' + XM_CAR_N, '#ff9ab0', true);
    toast('🍬 +' + XM_CAR_N + ' ' + ITEMS.xm_caramelo.n + ' · ' + L2('3 misiones de Santa', '3 Santa quests'), 'ok'); } else toast('🍬 ' + L2('Misión de Santa ', 'Santa quest ') + S.mc + '/3', 'info'); markDirty(true); }
hookAfter('xmPrize', (r, k, bells, best) => { if (k === 'wrap' ? (best | 0) >= 3 : (best | 0) > 0) xmMis(); });

// ---------------- encargo repetible de Santa (envolver 4 regalos → regalo sorpresa) ----------------
it('xm_regalo2', { n: L2('Regalo sorpresa', 'Surprise gift'), t: 'cons', stack: true, price: 60, rar: 4, icon: ['xmi', 'gift2'], xmGift2: 1,
  d: L2('Un regalo del encargo de Santa: 5 % Lanzador de Regalos, 5 % Cañón de Bolas de Nieve, 5 % una prenda navideña que te falte, 30 % cascabeles; si no, Carbón. Ábrelo con «Usar».', 'A gift from Santa\'s errand: 5% Gift Launcher, 5% Snowball Cannon, 5% a Christmas outfit piece you lack, 30% bells; otherwise Coal. Open it with «Use».') });
function xmGiftBanner(txt) { const P = G.P; burst(P.x, P.y - 20, 26, { sp: 80, up: 70, g: 80, life: 1.1, c: ['#ff3a4a', '#ffd23a', '#3ad06a', '#ffffff', '#7a3ae0'] }); sfx('level'); banner('🎁 ' + L2('¡Regalo abierto!', 'Gift opened!'), txt); uiDirty.inv = true; markDirty(true); }
hookBefore('useItem', (idx) => { const P = G.P, s = P && P.inv[idx], I = s && ITEMS[s.id]; if (!I || !I.xmGift2) return;
  if (P.inv.length >= INV_MAX && (s.q || 1) > 1) { toast(L2('Haz sitio en el inventario para abrir el regalo.', 'Make room in your inventory to open the gift.'), 'warn'); return HOOK_SKIP; }
  if (s.q > 1) s.q--; else P.inv.splice(idx, 1); const R = Math.random(), miss = XM_UNI.filter(id => !xmHas(id)); let txt;
  const outfits = miss.filter(id => !ITEMS[id].xsk);   // 8.15: sin habilidades (las suelta Krampus) y casi siempre Carbón
  if (R < 0.05) { giveItem('xm_sec_lanza', 1, true); txt = '🗡 ' + ITEMS.xm_sec_lanza.n + ' (5 %)'; }
  else if (R < 0.10) { giveItem('xm_sec_canon', 1, true); txt = '🗡 ' + ITEMS.xm_sec_canon.n + ' (5 %)'; }
  else if (R < 0.15 && outfits.length) { const id = outfits[(Math.random() * outfits.length) | 0]; giveItem(id, 1, true); txt = ITEMS[id].n + ' (5 %)'; }
  else if (R < 0.45) { const b = 4 + ((Math.random() * 6) | 0); giveItem('xm_cascabel', b); txt = b + ' 🔔'; }
  else { giveItem('xm_carbon', 1); txt = '🪨 ' + L2('Carbón... ¡otra vez será!', 'Coal... better luck next time!'); }
  xmGiftBanner(txt); if (typeof renderPanel === 'function' && !$('#panel').hidden) renderPanel(); return HOOK_SKIP; });
// el Regalo de Papá Noel: además de lo de siempre, 10 % de Lanzador de Regalos
hookAfter('xmOpenGift', (txt) => { for (const id of []) { if (Math.random() >= 0.10) continue;   // 8.15: las armas ya van dentro del reparto del regalo
 giveItem(id, 1, true); toast('🗡 ' + L2('¡Y dentro venía un ', 'And inside there was a ') + ITEMS[id].n + '! (10 %)', 'ok'); } });
hookAfter('xmPrize', (r, k, bells, best) => { const S = xmS(); if (k !== 'wrap' || !S.enc) return; S.encN = (S.encN | 0) + (best | 0);
  if (S.encN >= 4) { S.enc = 0; S.encN = 0; giveItem('xm_regalo2', 1, true); banner('🎁 ' + L2('¡Encargo de Santa listo!', 'Santa\'s errand done!'), L2('Te llevas un Regalo sorpresa. Puedes pedir otro encargo cuando quieras.', 'You get a Surprise gift. You can ask for another errand any time.')); xmMis(); }
  else toast('🎁 ' + L2('Encargo: ', 'Errand: ') + S.encN + '/4', 'quest'); markDirty(true); });
function xmErrand() { const S = xmS(); closeDialog(); const santa = G.ents.find(e => e.id === 'xm_santa' && e.map === G.map.id), PN = XM_NPC.xm_santa[0];
  if (S.enc) { xmCine([{ say: santa, n: PN, tx: L2('Te faltan ', 'You still need ') + Math.max(0, 4 - (S.encN | 0)) + L2(' regalos envueltos en la fábrica. ¡Ánimo!', ' wrapped gifts in the factory. Go for it!') }]); return; }
  xmCine([{ say: santa, n: PN, tx: L2('¡Jo, jo! Siempre hay más regalos que envolver. Envuelve 4 en la fábrica y te daré un Regalo sorpresa. ¡Puedes repetirlo las veces que quieras!', 'Ho, ho! There are always more gifts to wrap. Wrap 4 in the factory and I\'ll give you a Surprise gift. You can repeat it as often as you like!') },
    { fn: () => { S.enc = 1; S.encN = 0; markDirty(true); } }], () => xmHudSet()); }

// ---------------- la Galleta Navideña se gana en la misión de envolver ----------------
{ let acc = 0; V33_TICKS.push(dt => { acc += dt || 0.016; if (acc < 1) return; acc = 0; const P = G.P; if (!P || !P.xm || svOn()) return; const S = xmS(); if (S.st < 2 || S.gal) return;
  S.gal = 1; giveItem('xm_sec_galleta', 1, true); markDirty(true); banner('🍪 ' + ITEMS.xm_sec_galleta.n, L2('Ramita te la regala por envolver. Úsala en el inventario y toca la casilla cuadrada para curarte.', 'Twig gives it to you for wrapping. Use it in the inventory and tap the square slot to heal.')); }); }

// ---------------- tienda de Santa (caramelos) ----------------
function xmCarShop() { const rows = []; const pr = id => { const I = ITEMS[id]; if (id === 'xm_regalo2') return 40; if (id === 'xm_regalo') return 120; if (id === 'xm_sec_galleta') return 80; if (id === 'xm_sec_lanza') return 600; if (id === 'xm_sec_canon') return 550;
    return 450; };   // 8.15: más caro (antes ropa 150, regalos 60/20)
  return ['xm_regalo2', 'xm_regalo', 'xm_sec_galleta', 'xm_sec_lanza', 'xm_sec_canon'].concat(XM_UNI).filter(id => ITEMS[id] && !ITEMS[id].xsk).map(id => [id, pr(id)]); }
function xmSantaShop() { const P = G.P, S = xmS(), have = countItem('xm_caramelo');
  const rows = xmCarShop().map(([id, c]) => { const own = ITEMS[id].xmUni && xmHas(id);
    return `<button class="btn xmcb" data-i="${id}" data-c="${c}" ${have < c ? 'disabled' : ''} style="display:flex;align-items:center;gap:.5em;width:100%;margin:.25em 0">${iconHTML(ITEMS[id].icon, 32)}<span style="flex:1;text-align:left">${esc(ITEMS[id].n)}${own ? ' <small style="opacity:.7">✓ ' + L2('ya la tienes', 'owned') + '</small>' : ''}</span><b>${c} 🍬</b></button>`; }).join('');
  xMsg('🍬 ' + L2('Tienda de Santa', 'Santa\'s shop'), `<p>${L2('Tienes', 'You have')} <b>${have}</b> 🍬 ${esc(ITEMS.xm_caramelo.n)} · ${L2('misiones para los próximos', 'quests for the next')} ${XM_CAR_N}: <b>${S.mc | 0}/3</b></p>${rows}<p style="opacity:.75;font-size:.85em">${L2('Aquí está todo lo que se puede conseguir en el Polo Norte. Todo se puede intercambiar.', 'Everything you can get at the North Pole is here. Everything is tradeable.')}</p>`);
  for (const b of document.querySelectorAll('.xmcb')) b.onclick = () => { const c = +b.dataset.c, id = b.dataset.i; if (countItem('xm_caramelo') < c) return; if (P.inv.length >= INV_MAX && !countItem(id)) { toast(L2('Inventario lleno', 'Inventory full'), 'warn'); return; }
    takeItem('xm_caramelo', c); giveItem(id, 1, true); sfx('coin'); markDirty(true); xmSantaShop(); }; }
DLG_HOOKS.push((npc, opts) => { if (!xmLive() || npc.id !== 'xm_santa') return; const S = xmS();
  opts.push({ label: '🍬 ' + L2('Tienda de Santa (caramelos)', 'Santa\'s shop (candies)'), fn: () => { closeDialog(); xmSantaShop(); } });
  if (S.st >= 2) opts.push({ label: '🎁 ' + L2('Encargo repetible: envolver 4 regalos', 'Repeatable errand: wrap 4 gifts') + (S.enc ? ' (' + (S.encN | 0) + '/4)' : ''), cls: 'quest', fn: xmErrand }); });

// ---------------- dash: recarga de 1,5 s ----------------
let _xmDcd = 0;
hookBefore('dodgeRoll', () => { _xmDcd = G.P ? (G.P.dashCd || 0) : 0; });
// 8.15 (Sergio: «el dash ya no tenga cooldown, solo en PvP»); 8.16 («mejor 0,5 s de cooldown, sin nada es muy OP»): fuera de un duelo 0,5 s
hookAfter('dodgeRoll', () => { const P = G.P; if (!P || _xmDcd > 0 || !(P.dashCd > 0)) return; if (typeof pvpActive === 'function' && pvpActive()) { if (P.dashCd < 1.5) P.dashCd = 1.5; } else P.dashCd = Math.min(P.dashCd, 0.5); });

// ---------------- 8.11 (Sergio: «cuando pase la habilidad salga en el brazo el cañón o las otras armas secundarias por unos
// segundos»): al usar un arma secundaria el personaje la saca en la mano con su dibujo (el del icono) durante 1,5 s.
// Coste: un drawImage de una imagen ya hecha mientras dura; nada si no se usa.
const XMHOLD = { id: null, t: 0, img: {} };
function xmHoldImg(id) { if (XMHOLD.img[id]) return XMHOLD.img[id]; const sp = ITEMS[id] && ITEMS[id].icon; let c = null;
  try { if (sp && sp[0] === 'xmi') c = xmIconCanvas(sp[1]); else if (sp && sp[0] === 'rz9s' && typeof rz9IconSec === 'function') { c = mkCanvas(16, 16); rz9IconSec(sp[1]).toCtx(c.getContext('2d'), 0, 0); } } catch (e) { c = null; }
  return (XMHOLD.img[id] = c); }
function xmHoldSet(id) { if (!id || !ITEMS[id]) return; XMHOLD.id = id; XMHOLD.t = G.t + 1.5; }
for (const k in RZ9_FX) { const f = RZ9_FX[k]; if (f.xmh) continue; const w = function (P, D, id) { const r = f.apply(this, arguments); if (r !== false) xmHoldSet(id || (P && P.rz9 && P.rz9.sec)); return r; }; w.xmh = 1; RZ9_FX[k] = w; }
hookAfter('xmEatCookie', () => { const P = G.P; if (P && RZ9.cd > G.t + 58) xmHoldSet('xm_sec_galleta'); });
WORLD_DRAW.push((cx, cy) => { if (!XMHOLD.id) return; const P = G.P, left = XMHOLD.t - G.t; if (!P || left <= 0 || P.dead) { XMHOLD.id = null; return; } const img = xmHoldImg(XMHOLD.id); if (!img) return;
  const d = P.dir || 'down', sx = d === 'left' ? -1 : 1, hx = Math.round(P.x - cx + (d === 'left' ? -7 : d === 'up' ? 6 : 7)), hy = Math.round(P.y - cy - (d === 'up' ? 15 : 12)), S = 20;
  ctx.save(); ctx.globalAlpha = Math.min(1, left / 0.25) * (d === 'up' ? 0.85 : 1); ctx.imageSmoothingEnabled = false; ctx.translate(hx, hy); ctx.scale(sx, 1); ctx.rotate(d === 'down' ? 0.25 : d === 'up' ? -0.5 : -0.15);
  ctx.drawImage(img, -S / 2, -S / 2, S, S); ctx.restore(); });
