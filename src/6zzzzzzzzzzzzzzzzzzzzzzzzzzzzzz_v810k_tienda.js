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
const XM_SEC_SRC = { xm_sec_galleta: L2('Se gana en la misión de Papá Noel (envolver regalos) y está en su tienda', 'Earned in Santa\'s quest (wrapping gifts) and sold in his shop'), xm_sec_lanza: L2('10 % en los regalos de Navidad; también en la tienda de Santa', '10% in Christmas gifts; also in Santa\'s shop') };
for (const id of ['xm_sec_galleta', 'xm_sec_lanza']) { const D = RZ9_SEC[id]; it(id, { n: D.n, t: 'cons', lv: 1, price: 2000, icon: ['xmi', id === 'xm_sec_lanza' ? 'seclanza' : 'secgal'], rar: D.rar, rz9sec: 1,
  d: '🗡 ' + L2('Arma secundaria', 'Secondary weapon') + ' · ' + D.d + ' ' + L2('No se usa en PvP. «Usar» la pone en la casilla secundaria. Se puede intercambiar. ', 'Not usable in PvP. «Use» puts it in the secondary slot. Tradeable. ') + XM_SEC_SRC[id] + '.' }); }
SEC6_LOOK.xmlanza = { k: 'staff', orb: ['#7a1018', '#c81e2a', '#ff5a64', '#ffd23a', '#ffffff'] };
// galleta: se come al tocar la casilla (no se «activa» como las de ataque)
function xmEatCookie() { const P = G.P, left = RZ9.cd - G.t; if (left > 0) { toast(ITEMS.xm_sec_galleta.n + ': ' + Math.ceil(left) + ' s', 'info'); return; }
  if (P.hp >= P.S.maxhp) { toast(L2('Ya tienes toda la vida.', 'Your HP is already full.'), 'info'); return; }
  const h = Math.round(P.S.maxhp * 0.4); P.hp = Math.min(P.S.maxhp, P.hp + h); floatText(P.x, P.y - 44, '🍪 +' + fmt(h), '#6aff7a', true);
  setAnim(P, 'cast'); P.loopAnim = false; P.busy = 0.3; burst(P.x, P.y - 22, 14, { sp: 40, up: 40, g: 60, life: 0.7, c: ['#d88a44', '#ffffff', '#c81e2a'], s: 2 }); addFx({ type: 'ring', x: P.x, y: P.y, r: 26, dur: 0.5, col: '#6aff7a' }); sfx('buff');
  RZ9.cd = G.t + 60; RZ9.cdMax = 60; rz9SecRefresh(true); }
RZ9_FX.xmgal = () => false;   // el ataque nunca la gasta: solo se come tocando la casilla
hookBefore('rz9SecUse', () => { const P = G.P, S = P && P.rz9; if (!S || S.sec !== 'xm_sec_galleta' || P.dead || G.paused) return; if (rz9Pvp()) { toast(L2('El arma secundaria no se usa en PvP', 'Secondary weapons can\'t be used in PvP'), 'warn'); return HOOK_SKIP; }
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
  d: L2('Un regalo del encargo de Santa: 10 % Lanzador de Regalos, 5 % algo único de Navidad que te falte; si no, dulces y cascabeles. Ábrelo con «Usar».', 'A gift from Santa\'s errand: 10% Gift Launcher, 5% a unique Christmas item you lack; otherwise sweets and bells. Open it with «Use».') });
function xmGiftBanner(txt) { const P = G.P; burst(P.x, P.y - 20, 26, { sp: 80, up: 70, g: 80, life: 1.1, c: ['#ff3a4a', '#ffd23a', '#3ad06a', '#ffffff', '#7a3ae0'] }); sfx('level'); banner('🎁 ' + L2('¡Regalo abierto!', 'Gift opened!'), txt); uiDirty.inv = true; markDirty(true); }
hookBefore('useItem', (idx) => { const P = G.P, s = P && P.inv[idx], I = s && ITEMS[s.id]; if (!I || !I.xmGift2) return;
  if (P.inv.length >= INV_MAX && (s.q || 1) > 1) { toast(L2('Haz sitio en el inventario para abrir el regalo.', 'Make room in your inventory to open the gift.'), 'warn'); return HOOK_SKIP; }
  if (s.q > 1) s.q--; else P.inv.splice(idx, 1); const R = Math.random(), miss = XM_UNI.filter(id => !xmHas(id)); let txt;
  if (R < 0.10) { giveItem('xm_sec_lanza', 1, true); txt = '🗡 ' + ITEMS.xm_sec_lanza.n + ' (10 %)'; }
  else if (R < 0.15 && miss.length) { const id = miss[(Math.random() * miss.length) | 0]; giveItem(id, 1, true); txt = ITEMS[id].n + ' (5 %)'; }
  else { const b = 8 + ((Math.random() * 10) | 0); giveItem('xm_cascabel', b); giveItem('xm_galleta', 1); txt = b + ' 🔔 ' + L2('y una galleta', 'and a cookie'); }
  xmGiftBanner(txt); if (typeof renderPanel === 'function' && !$('#panel').hidden) renderPanel(); return HOOK_SKIP; });
// el Regalo de Papá Noel: además de lo de siempre, 10 % de Lanzador de Regalos
hookAfter('xmOpenGift', (txt) => { if (Math.random() >= 0.10) return; giveItem('xm_sec_lanza', 1, true); toast('🗡 ' + L2('¡Y dentro venía un ', 'And inside there was a ') + ITEMS.xm_sec_lanza.n + '! (10 %)', 'ok'); });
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
function xmCarShop() { const rows = []; const pr = id => { const I = ITEMS[id]; if (id === 'xm_regalo2') return 20; if (id === 'xm_regalo') return 60; if (id === 'xm_sec_galleta') return 80; if (id === 'xm_sec_lanza') return 400;
    if (I.xsk) return I.xsk === 'canon' ? 280 : 250; return 150; };
  return ['xm_regalo2', 'xm_regalo', 'xm_sec_galleta', 'xm_sec_lanza'].concat(XM_UNI).filter(id => ITEMS[id]).map(id => [id, pr(id)]); }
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
hookAfter('dodgeRoll', () => { const P = G.P; if (P && _xmDcd <= 0 && P.dashCd > 0 && P.dashCd < 1.5) P.dashCd = 1.5; });
