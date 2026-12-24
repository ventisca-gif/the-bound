// ============================================================
// 8.10 · NAVIDAD (f): HABILIDADES DE TEMPORADA
// Cada una es un objeto único e intercambiable (sale en los regalos de Papá Noel). Al usarlo se activa: pasa a
// Habilidades › Habilidades de temporada, se equipa en una de las 4 casillas como cualquier habilidad y ya no se
// intercambia. No gasta puntos ni depende de la clase. Su fuerza y su icono crecen con tu nivel (1-700): 7 marcos
// (madera, bronce, plata, oro, cristal, rubí y arcoíris) y el dibujo gana brillos y detalles en cada uno.
// En los duelos PvP no hacen daño a jugadores (no tocan el equilibrio de PvP).
// ============================================================
const XSK_TIER = [1, 50, 120, 220, 350, 500, 650];
const XSK_FRAME = [['#6a4428', '#a8764a', '#3a2210'], ['#8a5a2a', '#d8954a', '#4a2a10'], ['#8a92a4', '#e4e8f0', '#4a5060'], ['#b8860e', '#ffd84a', '#6a4a08'], ['#3a9ad8', '#bff0ff', '#1a4a7a'], ['#a8182e', '#ff6a7a', '#5a0a18'], ['#ff4a6a', '#ffe84a', '#4a2a8a']];
const xskTier = (lv) => { let t = 0; for (let i = 0; i < XSK_TIER.length; i++) if ((lv | 0) >= XSK_TIER[i]) t = i; return t; };
const xskPow = (lv) => 1 + Math.min(700, lv | 0) / 700 * 1.6;   // de ×1 a ×2,6 según el nivel
const XSK = {
  nevada: { n: L2('Tormenta de Nieve', 'Snowstorm'), mp: 30, cd: 16, d: () => L2('Un remolino de nieve gira a tu alrededor 4 s: golpea 6 veces a los enemigos cercanos y los ralentiza.', 'A snow whirl spins around you for 4 s: it hits nearby enemies 6 times and slows them.') },
  trineo: { n: L2('Trineo Fugaz', 'Comet Sleigh'), mp: 24, cd: 12, d: () => L2('Cruzas en un trineo dorado hacia delante y arrollas a todos los enemigos del camino.', 'You dash forward on a golden sleigh and run over every enemy in your path.') },
  regalos: { n: L2('Lluvia de Regalos', 'Gift Shower'), mp: 36, cd: 20, d: () => L2('Caen 8 regalos sobre los enemigos cercanos y estallan en confeti.', '8 gifts fall on nearby enemies and burst into confetti.') },
  estrella: { n: L2('Estrella de Navidad', 'Christmas Star'), mp: 40, cd: 40, d: () => L2('Una estrella te cura un 30 % de la vida y te da +25 % de ataque y defensa durante 15 s.', 'A star heals 30% of your HP and gives +25% attack and defence for 15 s.') },
  canon: { n: L2('Cañón de Bolas de Nieve', 'Snowball Cannon'), mp: 28, cd: 14, d: () => L2('Disparas 6 bolas de nieve gigantes seguidas: cada una pega y enfría al enemigo; con 4 impactos se queda congelado (los jefes, menos tiempo).', 'You fire 6 giant snowballs in a row: each one hits and chills the enemy; after 4 hits it freezes solid (bosses for less time).') }
};
// dibujos de los iconos (32×32 a 2×): cada nivel de marco añade detalles
function xskIconArt(k, t) { return (g, r, el, poly, ln) => { const F = XSK_FRAME[t];
  // marco redondeado con bisel; a partir de oro lleva gemas en las esquinas y en el arcoíris un anillo de colores
  r(1, 1, 62, 62, F[2]); r(3, 3, 58, 58, F[0]); r(3, 3, 58, 3, F[1]); r(3, 3, 3, 58, F[1]); r(8, 8, 48, 48, '#14202e');
  if (t === 6) { const C = ['#ff4a6a', '#ffa83a', '#ffe84a', '#4ad86a', '#4aa8ff', '#a86aff']; for (let i = 0; i < 24; i++) { const c = C[i % 6], p = i * 2.5; r(3 + p, 3, 3, 3, c); r(3 + p, 58, 3, 3, c); r(3, 3 + p, 3, 3, c); r(58, 3 + p, 3, 3, c); } }
  if (t >= 3) for (const [x, y] of [[4, 4], [56, 4], [4, 56], [56, 56]]) { el(x + 2, y + 2, 3, 3, F[1]); el(x + 1.5, y + 1.5, 1.2, 1.2, '#ffffff'); }
  // fondo: azul noche con nieve (más copos con el nivel)
  r(8, 8, 48, 48, ['#1a2a3a', '#1e2e40', '#203448', '#2a2a48', '#1a3a5a', '#3a1a2e', '#2a1a4a'][t]); for (let i = 0; i < 6 + t * 3; i++) r(9 + ((i * 37) % 46), 9 + ((i * 23) % 46), 1 + (i % 3 === 0), 1 + (i % 3 === 0), 'rgba(255,255,255,.55)');
  const glow = t >= 2; if (glow) for (let i = 0; i < 4; i++) el(32, 32, 20 - i * 3, 20 - i * 3, `rgba(${['200,230,255', '255,220,120', '255,180,200'][t % 3]},${0.05 + i * 0.03})`);
  if (k === 'nevada') { for (let i = 0; i < 3 + (t >> 1); i++) { g.strokeStyle = ['#ffffff', '#bfe6ff', '#8ac8ff', '#e4f2ff'][i % 4]; g.lineWidth = 3 - (i % 2); g.beginPath(); g.arc(32, 32, 7 + i * 4, i, i + 4.2); g.stroke(); }
    for (let a = 0; a < 6; a++) { const x = 32 + Math.cos(a * 1.047) * 6, y = 32 + Math.sin(a * 1.047) * 6; ln(32, 32, x * 2 - 32, y * 2 - 32, '#ffffff', 2); } el(32, 32, 3, 3, '#ffffff'); if (t >= 4) for (let a = 0; a < 6; a++) el(32 + Math.cos(a * 1.047 + 0.5) * 19, 32 + Math.sin(a * 1.047 + 0.5) * 19, 2, 2, '#bff0ff'); }
  if (k === 'trineo') { for (let i = 0; i < 4 + t; i++) r(10 + i * 2, 24 + i * 3, 14 - i, 2, i % 2 ? '#ffe8a0' : '#ffd84a');
    poly([18, 30, 46, 30, 52, 22, 54, 24, 48, 36, 18, 36], t >= 3 ? '#ffd84a' : '#c81e2a'); poly([20, 31, 44, 31, 48, 26, 46, 34, 20, 34], t >= 3 ? '#fff2b0' : '#e8404a'); r(22, 26, 18, 5, '#2a6a3a'); xmGiftBox(r, 24, 18, 8, 8, '#ffd23a', '#b08a10', '#d8283a'); xmGiftBox(r, 32, 20, 7, 6, '#3a7ae0', '#1a4a9a', '#ffffff');
    ln(16, 42, 50, 42, '#c8c8d4', 2.5); ln(50, 42, 54, 38, '#c8c8d4', 2.5); for (const x of [22, 42]) ln(x, 36, x, 42, '#8a8a96', 2); if (t >= 5) for (let i = 0; i < 5; i++) xmSpark(r, 12 + i * 9, 48 - (i % 2) * 4, 1, '#ffffff'); }
  if (k === 'regalos') { const B = [[14, 14, '#d8283a', '#ffd23a'], [34, 12, '#2a8a4a', '#ffffff'], [24, 30, '#3a7ae0', '#ffd23a'], [40, 34, '#ffd23a', '#d8283a']]; for (let i = 0; i < Math.min(4, 2 + (t >> 1)); i++) { const [x, y, c, rb] = B[i]; xmGiftBox(r, x, y, 12, 11, c, xmK(c, 0.6), rb); }
    for (let i = 0; i < 8 + t * 2; i++) r(10 + ((i * 29) % 44), 46 + ((i * 7) % 8), 2, 2, ['#ff3a4a', '#ffd23a', '#3ad06a', '#4aa8ff', '#ff7ad0'][i % 5]); }
  if (k === 'estrella') { const s = 13 + t; g.fillStyle = '#b8860e'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? s * 0.45 : s; g.lineTo(32 + Math.cos(a) * rr, 33 + Math.sin(a) * rr); } g.fill();
    g.fillStyle = '#ffd84a'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? s * 0.34 : s - 2.5; g.lineTo(32 + Math.cos(a) * rr, 33 + Math.sin(a) * rr); } g.fill(); el(29, 29, 3, 2, '#fff8d0');
    for (let i = 0; i < 2 + t; i++) { const a = i * (6.283 / (2 + t)); xmSpark(r, 32 + Math.cos(a) * 21, 33 + Math.sin(a) * 21, 1 + (t >= 4), '#ffffff'); } }
  if (k === 'canon') { ln(14, 46, 26, 40, '#5a3a1a', 5); ln(50, 46, 38, 40, '#5a3a1a', 5); el(22, 48, 6, 6, '#3a2410'); el(22, 48, 4, 4, '#8a5a2a'); el(42, 48, 6, 6, '#3a2410'); el(42, 48, 4, 4, '#8a5a2a');
    g.save(); g.translate(30, 36); g.rotate(-0.55); r(-14, -7, 30, 14, '#24324a'); r(-14, -7, 30, 4, t >= 3 ? '#ffd84a' : '#5a6e92'); r(-14, 3, 30, 4, '#141c2c'); r(12, -9, 6, 18, t >= 3 ? '#c8a020' : '#3a4a6a'); r(-16, -5, 3, 10, '#c81e2a'); g.restore();
    for (let i = 0; i < 2 + (t >> 1); i++) { const x = 44 + i * 5, y = 20 - i * 4; el(x, y, 5 - i * 0.6, 5 - i * 0.6, '#9ab0cc'); el(x - 0.6, y - 0.6, 4 - i * 0.6, 4 - i * 0.6, '#f4f8ff'); }
    if (t >= 2) for (let a = 0; a < 6; a++) ln(18 + Math.cos(a) * 2, 16 + Math.sin(a) * 2, 18 + Math.cos(a) * 6, 16 + Math.sin(a) * 6, '#bff0ff', 1.5); }
  // número romano del nivel de marco abajo a la derecha (pequeño)
  for (let i = 0; i <= t; i++) r(52 - i * 3, 52, 2, 4, F[1]); }; }
// icono: ['xmi', 'xsk_<k>_<t>'] se dibuja bajo demanda y se guarda (7 marcos × 4 habilidades como mucho)
for (const k in XSK) for (let t = 0; t < 7; t++) XM_ICON_EXTRA['xsk_' + k + '_' + t] = xskIconArt(k, t);
// las habilidades (no son de ninguna clase: solo salen en la sección de temporada)
for (const k in XSK) { const D = XSK[k]; sk('xs_' + k, 'temporada', 0, 0, D.n, 'act', 1, null, { mp: D.mp, cd: D.cd, icon: ['xmi', 'xsk_' + k + '_0'], eff: { k: 'xmsk', m: 1 }, max: 1, xs: k, d: D.d() });
  xmUni('xsk_' + k, { n: '✨ ' + D.n, icon: ['xmi', 'xsk_' + k + '_0'], xsk: k, d: D.d() + ' ' + L2('Habilidad de temporada: crece con tu nivel.', 'Seasonal skill: it grows with your level.') }); }
// mantener P.skills al día con lo activado y el icono según el nivel
function xmSkSync() { const P = G.P; if (!P || !P.skills) return; const S = xmS(), t = xskTier(P.lv); for (const k in XSK) { const id = 'xs_' + k; SK[id].icon = ['xmi', 'xsk_' + k + '_' + t]; if (ITEMS['xsk_' + k]) ITEMS['xsk_' + k].icon = SK[id].icon;
    if (S.sk[k] && !svOn()) P.skills[id] = 1; else if (P.skills[id]) { delete P.skills[id]; P.slots = P.slots.map(s => s === id ? null : s); } }
  if (xskSync.t !== t) { xskSync.t = t; $$('.sk').forEach(b => { if (/^xs_/.test(b.dataset.id || '')) b.dataset.id = '~'; }); uiDirty.hud = true; } }
const xskSync = { t: -1 };
function xmSkLearn(k) { xmSkSync(); const P = G.P, id = 'xs_' + k, i = P.slots.indexOf(null); if (i >= 0 && !P.slots.includes(id)) P.slots[i] = id; uiDirty.hud = true; }
{ let acc = 0; V33_TICKS.push(dt => { acc += dt || 0.016; if (acc < 1) return; acc = 0; xmSkSync(); }); }
// lanzarlas
hookBefore('useSkill', (slot) => { const P = G.P, id = P && P.slots[slot], s = id && SK[id]; if (!s || !s.xs) return; if (!P.skills[id] || P.dead || P.busy > 0 || P.job || P.fishing) return HOOK_SKIP;
  if ((P.cds[id] || 0) > 0) return HOOK_SKIP; if (P.mp < s.mp) { toast(L2('Maná insuficiente', 'Not enough mana'), 'warn'); return HOOK_SKIP; }
  P.mp -= s.mp; P.cds[id] = s.cd; xskCast(s.xs); return HOOK_SKIP; });
// daño solo a monstruos (en PvP no cuenta)
function xskHit(x, y, r, dmg, o) { let n = 0; for (const m of G.ents) { if (m.type !== 'mob' || m.dying || m.hp <= 0 || m.map !== G.map.id || m.friendly) continue; if (Math.hypot(m.x - x, m.y - y) > r + (m.rad || 8)) continue; hitMob(m, dmg, Object.assign({}, o || {})); n++; } return n; }
function xskCast(k) { const P = G.P, pw = xskPow(P.lv), atk = P.S.atk * (1 + (P.S.skillP || 0) / 100), t = xskTier(P.lv);
  const tgt = nearestMob(P.x, P.y, 170), ang = tgt ? Math.atan2(tgt.y - P.y, tgt.x - P.x) : Math.atan2(DIRV[P.dir][1], DIRV[P.dir][0]); if (tgt) P.dir = dirFromVec(tgt.x - P.x, tgt.y - P.y);
  setAnim(P, k === 'trineo' ? 'dash' : 'cast'); P.busy = 0.32; P.loopAnim = false;
  if (k === 'nevada') { for (let i = 0; i < 6; i++) delayAct(0.1 + i * 0.6, () => { xskHit(P.x, P.y, 52, atk * 0.55 * pw, { slow: 0.5 }); for (const m of G.ents) if (m.type === 'mob' && Math.hypot(m.x - P.x, m.y - P.y) < 60) m.slow = Math.max(m.slow || 0, 1.2);
      addFx({ type: 'ring', x: P.x, y: P.y, r: 52, dur: 0.5, col: 'rgba(220,240,255,0.8)' }); burst(P.x, P.y - 8, 14 + t * 2, { sp: 90, up: 20, g: 10, life: 0.7, c: ['#ffffff', '#e4f2ff', '#bfe6ff'], s: 2 }); }); sfx('buff'); }
  if (k === 'trineo') { const L = 120, x0 = P.x, y0 = P.y, ex = x0 + Math.cos(ang) * L, ey = y0 + Math.sin(ang) * L * 0.8; let tx = ex, ty = ey;
    for (let d = 0; d <= L; d += 6) { const xx = x0 + Math.cos(ang) * d, yy = y0 + Math.sin(ang) * d * 0.8; if (blockedFor(G.map, Math.floor(xx / 16), Math.floor(yy / 16), P.L)) break; tx = xx; ty = yy; }
    for (let d = 0; d <= 1; d += 0.2) { const xx = x0 + (tx - x0) * d, yy = y0 + (ty - y0) * d; delayAct(d * 0.25, () => { xskHit(xx, yy, 26, atk * 1.2 * pw * 0.34, { kb: 70 }); burst(xx, yy - 6, 4 + t, { sp: 30, up: 30, g: 60, life: 0.6, c: ['#ffd84a', '#ffffff', '#ff3a4a'], s: 2 }); }); }
    P.x = tx; P.y = ty; P.inv0 = Math.max(P.inv0 || 0, 0.4); G.shake = 3; sfx('swing'); }
  if (k === 'regalos') { const T = G.ents.filter(m => m.type === 'mob' && !m.dying && m.map === G.map.id && Math.hypot(m.x - P.x, m.y - P.y) < 150).slice(0, 8);
    for (let i = 0; i < 8; i++) { const m = T[i % Math.max(1, T.length)], x = m ? m.x : P.x + Math.cos(i * 0.785) * 50, y = m ? m.y : P.y + Math.sin(i * 0.785) * 40; XSKG.push({ x, y, z: 120 + i * 18, c: ['#d8283a', '#2a8a4a', '#3a7ae0', '#ffd23a'][i % 4], map: G.map.id, dmg: atk * 0.6 * pw }); } sfx('buff'); }
  if (k === 'canon') { for (let i = 0; i < 6; i++) delayAct(i * 0.16, () => { const m = nearestMob(P.x, P.y, 220), a = m ? Math.atan2(m.y - P.y, m.x - P.x) : ang;
      XSKC.push({ x: P.x + Math.cos(a) * 10, y: P.y - 6 + Math.sin(a) * 8, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, t: 0, map: G.map.id, dmg: atk * 0.42 * pw }); burst(P.x + Math.cos(a) * 14, P.y - 8 + Math.sin(a) * 10, 5, { sp: 40, up: 10, g: 0, life: 0.3, c: ['#ffffff', '#e4f2ff'], s: 2 }); sfx('swing'); }); }
  if (k === 'estrella') { const h = Math.round(P.S.maxhp * 0.3); P.hp = Math.min(P.S.maxhp, P.hp + h); floatText(P.x, P.y - 40, '+' + h, '#6aff7a'); addBuff(P, 'xs_estrella', { atkP: 25, defP: 25 }, 15);
    addFx({ type: 'ring', x: P.x, y: P.y, r: 34, dur: 0.6, col: 'rgba(255,220,90,0.9)' }); burst(P.x, P.y - 30, 24 + t * 3, { sp: 50, up: 40, g: -20, life: 1.1, c: ['#ffd84a', '#ffffff', '#fff2b0'], s: 2 }); sfx('buff'); } }
// las bolas del cañón: congelan poco a poco (4 impactos = congelado, con el hielo del motor: m.freeze)
const XSKC = [];
function xskChill(m) { m.xmFr = (m.xmFr || 0) + 1; m.slow = Math.max(m.slow || 0, 0.8 + m.xmFr * 0.5); if (m.xmFr >= 4) { m.xmFr = 0; m.freeze = Math.max(m.freeze || 0, m.boss ? 0.7 : 2.2);
    floatText(m.x, m.y - (m.hgt || 30) - 6, '❄ ' + L2('¡Congelado!', 'Frozen!'), '#bff0ff', true); addFx({ type: 'ring', x: m.x, y: m.y, r: 20, dur: 0.6, col: '#bff0ff' }); burst(m.x, m.y - 10, 16, { sp: 50, up: 30, g: 60, life: 0.8, c: ['#ffffff', '#bff0ff', '#8ad0ff'], s: 2 }); }
  else floatText(m.x, m.y - (m.hgt || 30) - 6, '❄'.repeat(m.xmFr), '#bfe6ff'); }
V33_TICKS.push(dt => { if (!XSKC.length) return; dt = dt || 0.016; const M = G.map; for (const b of XSKC) { if (b.map !== M.id) { b.dead = 1; continue; } b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt;
    const ti = tileAt(M, Math.floor(b.x / 16), Math.floor(b.y / 16)); if (b.t > 0.9 || ti < 0 || M.solidO[ti] || SOLID_T[M.ter[ti]]) { b.dead = 1; burst(b.x, b.y - 4, 8, { sp: 50, up: 30, g: 100, life: 0.45, c: ['#ffffff', '#e4eefa'], s: 2 }); continue; }
    for (const m of G.ents) { if (m.type !== 'mob' || m.dying || m.hp <= 0 || m.map !== M.id || m.friendly) continue; if (Math.hypot(m.x - b.x, m.y - 6 - b.y) > 12 + (m.rad || 8)) continue;
      b.dead = 1; hitMob(m, b.dmg, {}); xskChill(m); burst(b.x, b.y - 4, 12, { sp: 70, up: 40, g: 100, life: 0.5, c: ['#ffffff', '#e4eefa', '#bfe6ff'], s: 2 }); sfx('hit'); break; } }
  for (let i = XSKC.length - 1; i >= 0; i--) if (XSKC[i].dead) XSKC.splice(i, 1); });
WORLD_DRAW.push((cx, cy) => { if (!XSKC.length || typeof xmBallSpr !== 'function') return; const s = xmBallSpr(); for (const b of XSKC) if (b.map === G.map.id) { const x = Math.round(b.x - cx), y = Math.round(b.y - cy); ctx.fillStyle = 'rgba(60,80,110,.25)'; ctx.fillRect(x - 5, y + 5, 10, 2); ctx.drawImage(s, x - 7, y - 7, 14, 14); } });
// los regalos que caen
const XSKG = [];
V33_TICKS.push(dt => { if (!XSKG.length) return; dt = dt || 0.016; for (const g of XSKG) { if (g.map !== G.map.id) { g.dead = 1; continue; } g.z -= 260 * dt; if (g.z <= 0) { g.dead = 1; xskHit(g.x, g.y, 30, g.dmg); burst(g.x, g.y - 6, 16, { sp: 70, up: 60, g: 90, life: 0.8, c: ['#ff3a4a', '#ffd23a', '#3ad06a', '#4aa8ff', '#ffffff'], s: 2 }); sfx('hit'); } }
  for (let i = XSKG.length - 1; i >= 0; i--) if (XSKG[i].dead) XSKG.splice(i, 1); });
{ const box = {}; const gb = c => box[c] || (box[c] = xmArt(8, 8, (g, r) => xmGiftBox(r, 2, 3, 12, 11, c, xmK(c, 0.6), '#ffffff'))); WORLD_DRAW.push((cx, cy) => { if (!XSKG.length) return; for (const g of XSKG) if (g.map === G.map.id) { const s = gb(g.c); ctx.drawImage(s, Math.round(g.x - cx - 8), Math.round(g.y - cy - g.z - 14), 16, 16); } }); }
// sección en Habilidades
hookAfter('renderSkills', (r, B) => { const P = G.P, S = xmS(); if (!P || svOn()) return; const own = Object.keys(XSK).filter(k => S.sk[k]); const t = xskTier(P.lv), nx = XSK_TIER[t + 1];
  const rows = Object.keys(XSK).map(k => { const id = 'xs_' + k, s = SK[id], has = !!S.sk[k];
    return `<div class="gsrc" style="${has ? '' : 'opacity:.55'}"><span>${iconHTML(s.icon, 34)} <b>${esc(s.n)}</b> · ${s.cd} s · ${s.mp} ${L2('maná', 'mana')}<br><small>${esc(XSK[k].d())}</small>${has ? `<div class="row">${[0, 1, 2, 3].map(i => `<button class="btn sm" data-xsq="${id}" data-i="${i}">${i + 1}${P.slots[i] === id ? ' ✓' : ''}</button>`).join('')}</div>` : `<br><small>🔒 ${L2('Consíguela en los regalos de Papá Noel (o intercámbiala).', 'Get it from Santa\'s gifts (or trade for it).')}</small>`}</span></div>`; }).join('');
  const h = `<div class="cqsk xsk"><h3>🎄 ${L2('Habilidades de temporada', 'Seasonal skills')} · ${own.length}/${Object.keys(XSK).length}</h3><p class="hint">${L2('Fuerza ×', 'Power ×')}${xskPow(P.lv).toFixed(2)} · ${L2('marco ', 'frame ')}${t + 1}/7${nx ? ' · ' + L2('el siguiente, a nivel ', 'next one at level ') + nx : ''}</p>${rows}</div>`;
  const R = B.querySelector('.skR') || B; R.insertAdjacentHTML('beforeend', h);
  B.querySelectorAll('[data-xsq]').forEach(b => b.onclick = () => { const id = b.dataset.xsq, i = +b.dataset.i, prev = P.slots.indexOf(id); if (prev >= 0) P.slots[prev] = null; P.slots[i] = id; uiDirty.hud = true; sfx('equip'); renderPanel(); }); });
