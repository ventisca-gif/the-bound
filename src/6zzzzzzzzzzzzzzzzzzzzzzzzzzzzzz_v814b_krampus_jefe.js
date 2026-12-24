// ============================================================
// 8.14 · KRAMPUS, JEFE DIFÍCIL (pedido de Sergio: «que se adapte el nivel a la vida y daño, que tenga animación de
// caminata y ataques que alce el brazo, y habilidades y pasivas únicas para que sea difícil»).
// - Vida y daño según TU fuerza real (ataque, crítico, vida y defensa con el equipo), no solo el nivel: unos 100 golpes
//   tuyos para vencerlo a nivel bajo y 150 al máximo; cada golpe suyo quita del 11 % al 16 % de tu vida.
// - Habilidades propias (sustituyen a las de jefe genérico): Azote de abedul (cono delante), Cadena (te atrae),
//   ¡Al saco! (te mete en el saco: esquiva para salir), Lluvia de carbón (quema), Cencerros (dos anillos de ondas),
//   y con poca vida Noche de Krampus (la pantalla se oscurece y los cencerros suenan dos veces).
// - Pasivas: Castigo (cada golpe que te da sube su daño un 6 %, hasta 5 veces; se pierde si pasa 6 s sin darte) y
//   Pelaje de la noche (si dejas de pegarle 4 s se cura un 2 % por segundo).
// - Pose de ataque: alza los dos brazos mientras avisa y los baja al golpear (fotogramas atk 0 y 1 del atlas).
// Sin degradados ni texto por fotograma: la viñeta y el saco son lienzos guardados.
// ============================================================
BOSSES.xm_krampus.moves = ['birch', 'chain', 'sack', 'coal', 'bells', 'charge', 'slam'];
const XKB = { hits: [70, 110], dmg: [0.075, 0.11], night: 0, chain: null };   // 8.15: antes 100-150 golpes y 11-16 %
const xkbOn = m => m && m.mid === 'xm_krampus' && !m.dying && !m.remove;
function xkbScale(m) { const P = G.P, S = P && P.S; if (!S) return; const t = clamp(((P.lv | 0) - 1) / ((MAXLV || 700) - 1), 0, 1);
  const crit = 1 + Math.min(100, S.crit || 0) / 100 * Math.max(0, ((S.critD || 150) - 100) / 100), hit = Math.max(1, S.atk * dmgRedM(m.df, m.lv) * crit);
  m.hp = m.maxhp = Math.max(300, Math.round(hit * (XKB.hits[0] + (XKB.hits[1] - XKB.hits[0]) * t)));
  m.atk = m.kAtk0 = Math.max(8, Math.round(S.maxhp * (XKB.dmg[0] + (XKB.dmg[1] - XKB.dmg[0]) * t) / Math.max(0.05, dmgRedP(S.def, m.lv))));
  m.kSt = 0; m.kStT = 0; m.kSackCd = 0; m.lastHit = G.t; }
hookAfter('spawnMob', (e, mid, lv, x, y, L, camp, boss) => { if (boss && mid === 'xm_krampus' && e) { xkbScale(e); xkbWarm();
  setTimeout(() => { if (xkbOn(e)) toast('😈 ' + L2('Pasivas de Krampus: Castigo (cada golpe que te da sube su daño) y Pelaje de la noche (se cura si dejas de pegarle).', 'Krampus passives: Punishment (each hit on you raises his damage) and Night Fur (he heals if you stop hitting him).'), 'info', 6); }, 400); } });
// --- pose: alza los brazos al avisar, los baja al golpear ---
function xkbPose(m, wind) { m.kRaise = G.t + wind; m.kStrike = G.t + wind + 0.22; m.anim = 'atk'; m.af = 0; m.at = 0; }
const xkbName = (m, es, en) => floatText(m.x, m.y - (m.hgt || 70) - 8, L2(es, en), '#ff6a5a', true);
const xkbHurt = (m, mult, extra) => hurtPlayer(m.atk * mult, Object.assign({ lv: m.lv, dfPhysical: true }, extra || {}));
const xkbLow = () => typeof OPT !== 'undefined' && OPT.on;
const xkbDust = (x, y, c) => burst(x, y, xkbLow() ? 4 : 7, { sp: 80, up: 30, g: 120, life: 0.5, c: c || ['#2a2226', '#5a4a4e', '#e4eefa'] });
const XKB_MV = {
  birch(m, a) { xkbName(m, '¡Azote de abedul!', 'Birch lash!'); xkbPose(m, 0.6); const x = m.x, y = m.y - 4;
    telegraph({ shape: 'cone', x, y, ang: a, arc: 1.3, r: 78, dur: 0.6, cb: () => { const P = G.P, pa = Math.atan2(P.y - y, P.x - x), da = Math.abs(((pa - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      if (da < 0.68 && dist2(P.x, P.y, x, y) < 78 * 78) xkbHurt(m, 1.5, { slow: 1.5 }); for (let i = 0; i < (xkbLow() ? 1 : 3); i++) addFx({ type: 'slash', x, y: y - 6, ang: a + (i - 1) * 0.25, arc: 1.4, r: 50 + i * 14, dur: 0.32, col: ['rgba(168,118,60,.85)', 'rgba(255,255,255,.8)', 'rgba(106,74,42,.8)'][i] }); xkbFx('twig', x + Math.cos(a) * 40, y + Math.sin(a) * 26, 0.6); G.shake = Math.max(G.shake, 4); for (let k = 0; k < 3; k++) xkbDust(x + Math.cos(a + (k - 1) * 0.4) * 50, y + Math.sin(a + (k - 2) * 0.28) * 34, ['#6a4a2a', '#a8763c', '#e4eefa']); sfx('swing'); } }); m.busyT = 0.85; },
  chain(m, a) { xkbName(m, '¡Cadena!', 'Chain!'); xkbPose(m, 0.7); const x = m.x, y = m.y - 6;
    telegraph({ shape: 'line', x, y, ang: a, len: 175, w: 14, dur: 0.7, cb: () => { const P = G.P, dx = P.x - x, dy = P.y - y, along = dx * Math.cos(a) + dy * Math.sin(a), side = Math.abs(-dx * Math.sin(a) + dy * Math.cos(a));
      XKB.chain = { m, a, t: G.t, len: 175 }; sfx('swing'); burst(x + Math.cos(a) * 170, y + Math.sin(a) * 170, 10, { sp: 90, up: 30, g: 120, life: 0.4, c: ['#ffffff', '#c8c8d4', '#ffd84a'], s: 2 });
      if (along > 0 && along < 182 && side < 12 && !(P.ifr > 0)) { xkbHurt(m, 1.0); const tx = m.x + Math.cos(a) * 26, ty = m.y + Math.sin(a) * 18; if (!blockedFor(G.map, Math.floor(tx / 16), Math.floor(ty / 16), P.L)) { P.x = tx; P.y = ty; } P.rootT = Math.max(P.rootT || 0, 0.5); floatText(P.x, P.y - 36, L2('¡ATRAPADO!', 'CAUGHT!'), '#c8c8d4'); } } }); m.busyT = 1.0; },
  sack(m) { const P = G.P, x = P.x, y = P.y; xkbName(m, '¡Al saco!', 'Into the sack!'); xkbPose(m, 0.95); m.kSackCd = G.t + 11;
    xkbFx('sackfall', x, y, 0.95); telegraph({ shape: 'circle', x, y, r: 30, dur: 0.95, col: 'rgba(120,70,30,0.25)', cb: () => { const P = G.P; xkbDust(x, y, ['#7a5428', '#a8763c', '#d8a868']); addFx({ type: 'ring', x, y, r: 40, dur: 0.4, col: '#d8a868' }); G.shake = Math.max(G.shake, 3);
      if (dist2(P.x, P.y, x, y) < 30 * 30 && !(P.ifr > 0)) { P.rootT = Math.max(P.rootT || 0, 1.8); P.kSack = G.t + 1.8; floatText(P.x, P.y - 44, L2('¡EN EL SACO!', 'IN THE SACK!'), '#ffd86a', true); floatText(P.x, P.y - 30, L2('Esquiva para salir', 'Dodge to escape'), '#ffffff');
        let n = 0; const tick = () => { const P = G.P; if (!(P.kSack > G.t) || P.dead || !xkbOn(m)) { P.kSack = 0; return; } xkbHurt(m, 0.3); m.hp = Math.min(m.maxhp, m.hp + m.maxhp * 0.015); if (++n < 3) setTimeout(tick, 550); }; setTimeout(tick, 450); } } }); m.busyT = 1.1; },
  coal(m) { xkbName(m, '¡Lluvia de carbón!', 'Coal shower!'); xkbPose(m, 0.5); const n = m.enraged ? 9 : 7;
    for (let k = 0; k < n; k++) setTimeout(() => { if (!xkbOn(m)) return; const P = G.P, x = P.x + (Math.random() - 0.5) * 100, y = P.y + (Math.random() - 0.5) * 66;
      xkbFx('coal', x, y, 0.8); telegraph({ shape: 'circle', x, y, r: 22, dur: 0.8, col: 'rgba(40,30,30,0.3)', cb: () => { const P = G.P; if (dist2(P.x, P.y, x, y) < 22 * 22) xkbHurt(m, 0.9, { burn: 1 }); xkbDust(x, y, ['#1a1214', '#3a2e30', '#ff8a2a']); addFx({ type: 'boom', x, y, r: 16, dur: 0.35, col: '#ff7a2a' }); if (!xkbLow()) burst(x, y - 4, 5, { sp: 50, up: 70, g: 60, life: 0.7, c: ['#ffd84a', '#ff8a2a', '#ff4a1a'], s: 1 }); xkbFx('scorch', x, y, 2.2); } }); }, k * 140); m.busyT = 0.9; },
  bells(m, a, big) { xkbName(m, big ? '¡Noche de Krampus!' : '¡Cencerros!', big ? 'Krampus Night!' : 'Cowbells!'); xkbPose(m, 0.7); const x = m.x, y = m.y, rings = big ? [60, 105, 150] : [64, 118];
    rings.forEach((R, i) => setTimeout(() => { if (!xkbOn(m)) return; const n = Math.round(R / (xkbLow() ? 16 : 12)); for (let k = 0; k < n; k++) { const an = (k + (i % 2) * 0.5) / n * Math.PI * 2, px = x + Math.cos(an) * R, py = y + Math.sin(an) * R * 0.62;
      telegraph({ shape: 'circle', x: px, y: py, r: 15, dur: 0.75, col: 'rgba(255,210,80,0.18)', cb: () => { const P = G.P; if (dist2(P.x, P.y, px, py) < 15 * 15) xkbHurt(m, 1.1, { slow: 1 }); if (k % 4 === 0) xkbDust(px, py, ['#ffd84a', '#b8860e', '#ffffff']); } }); xkbFx('bell', px, py, 0.75); } addFx({ type: 'ring', x, y, r: R * 2, dur: 0.75, col: '#ffd84a' }); addFx({ type: 'ring', x, y, r: R * 1.6, dur: 0.6, col: '#fff2b0' }); sfx('coin'); }, i * 380)); m.busyT = 0.8 + rings.length * 0.2;
    if (big) { XKB.night = G.t + 8; G.shake = 8; } }
};
hookBefore('bossMove', (m, mv) => { if (!xkbOn(m)) return; const P = G.P, a = Math.atan2(P.y - m.y, P.x - m.x); mobFace(m, P.x - m.x, P.y - m.y);
  if (mv === 'nova') { XKB_MV.bells(m, a, true); return HOOK_SKIP; }
  if (XKB_MV[mv]) { XKB_MV[mv](m, a); return HOOK_SKIP; }
  xkbPose(m, mv === 'charge' ? 0.75 : 0.85); if (mv === 'slam') setTimeout(() => { if (!xkbOn(m)) return; xkbFx('crack', m.x, m.y, 2.5); addFx({ type: 'ring', x: m.x, y: m.y, r: (m.range || 28) + 40, dur: 0.5, col: '#e4eefa' }); burst(m.x, m.y, xkbLow() ? 8 : 14, { sp: 110, up: 50, g: 140, life: 0.7, c: ['#e4eefa', '#ffffff', '#5a4a4e'] }); }, 880); });
hookAround('pickBossMove', (next, m, d) => { if (!xkbOn(m)) return next(m, d);
  let pool = d > 95 ? ['chain', 'coal', 'charge', 'sack'] : ['birch', 'slam', 'bells', 'sack', 'birch'];
  if (m.farT > 3.5) pool = ['chain', 'charge']; if (m.kSackCd > G.t) pool = pool.filter(x => x !== 'sack');
  if (pool.length > 1) pool = pool.filter(x => x !== m.lastMv); return pool[Math.floor(Math.random() * pool.length)] || 'birch'; });
// --- pasivas ---
hookAfter('hurtPlayer', () => { const m = XMK_ST.m, P = G.P; if (!xkbOn(m) || P.lastHurt !== G.t || P.map !== m.map) return;
  m.kSt = Math.min(4, (m.kSt | 0) + 1); m.kStT = G.t; m.atk = Math.round(m.kAtk0 * (1 + 0.04 * m.kSt)); if (m.kSt > 1) floatText(m.x, m.y - (m.hgt || 70) + 4, L2('Castigo ×', 'Punishment ×') + m.kSt, '#ff9a5a'); });
{ let acc = 0; V33_TICKS.push(dt => { const m = XMK_ST.m; if (!xkbOn(m)) return; dt = dt || 0.016;
  // pose de ataque sostenida
  if (m.kRaise > G.t) { m.anim = 'atk'; m.af = 0; m.at = 0; } else if (m.kStrike > G.t) { m.anim = 'atk'; m.af = 1; m.at = 0; }
  if (m.kSt && G.t - m.kStT > 6) { m.kSt = 0; m.atk = m.kAtk0; }
  acc += dt; if (acc < 0.5) return; acc = 0;
  if (m.state === 'fight' && m.hp < m.maxhp && G.t - (m.lastHit || 0) > 5) { const h = Math.round(m.maxhp * 0.005); m.hp = Math.min(m.maxhp, m.hp + h); floatText(m.x, m.y - (m.hgt || 70), '+' + h, '#7aff8a'); } }); }
// --- dibujos: cadena lanzada, saco sobre el jugador y viñeta de la Noche de Krampus ---
const XKB_ART = {};
function xkbSackSpr() { return XKB_ART.sack || (XKB_ART.sack = xmArt(20, 22, (g, r, el, poly) => { el(20, 26, 15, 16, '#5a3a1a'); el(19, 25, 13, 14, '#7a5428'); el(15, 21, 6, 7, '#a8763c'); r(12, 8, 16, 6, '#6a4a2a'); r(10, 12, 20, 3, '#c8a050');
  for (let k = 0; k < 4; k++) r(11 + k * 5, 2 + (k % 2) * 2, 3, 8, '#7a5428'); r(14, 30, 2, 6, '#4a2e12'); r(24, 28, 2, 7, '#4a2e12'); })); }
function xkbVig() { if (XKB_ART.vig) return XKB_ART.vig; const c = mkCanvas(256, 256), g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 30, 128, 128, 128);
  gr.addColorStop(0, 'rgba(6,2,10,0)'); gr.addColorStop(0.55, 'rgba(6,2,10,.55)'); gr.addColorStop(1, 'rgba(6,2,10,.88)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return (XKB_ART.vig = c); }
WORLD_DRAW.push((cx, cy) => { const P = G.P, m = XMK_ST.m;
  const C = XKB.chain; if (C && xkbOn(C.m) && G.t - C.t < 0.35) { const k = (G.t - C.t) / 0.35, L = C.len * (k < 0.5 ? k * 2 : 2 - k * 2), n = Math.max(1, Math.floor(L / 6));
    for (let i = 0; i < n; i++) { const x = Math.round(C.m.x - cx + Math.cos(C.a) * i * 6), y = Math.round(C.m.y - 10 - cy + Math.sin(C.a) * i * 6); ctx.fillStyle = '#5a5a66'; ctx.fillRect(x - 2, y - 1, 4, 3); ctx.fillStyle = '#c8c8d4'; ctx.fillRect(x - 1, y - 1, 2, 1); } } else if (C) XKB.chain = null;
  if (P.kSack > G.t) { const s = xkbSackSpr(); ctx.drawImage(s, Math.round(P.x - cx - 10), Math.round(P.y - cy - 24), 20, 22); }
  if (XKB.night > G.t && xkbOn(m) && P.map === m.map) { const v = xkbVig(), R = Math.max(VW, VH) * 0.95, x = Math.round(P.x - cx - R / 2), y = Math.round(P.y - 12 - cy - R / 2);
    ctx.drawImage(v, x, y, R, R); ctx.fillStyle = 'rgba(6,2,10,.88)'; if (x > 0) ctx.fillRect(0, 0, x, VH); if (x + R < VW) ctx.fillRect(x + R, 0, VW - x - R, VH); if (y > 0) ctx.fillRect(0, 0, VW, y); if (y + R < VH) ctx.fillRect(0, y + R, VW, VH - y - R); } });
// efectos propios de Krampus: carbón que cae ardiendo, saco que cae, cencerros, grieta, quemadura y ramitas
XKB.fx = [];
function xkbFx(k, x, y, dur) { if (XKB.fx.length < 60) XKB.fx.push({ k, x, y, t0: G.t, dur, map: G.map && G.map.id }); }
function xkbSpr(k) { if (XKB_ART[k]) return XKB_ART[k]; let c;
  if (k === 'coal') c = xmArt(10, 10, (g, r, el, poly) => { el(10, 11, 7, 6, '#1a1214'); el(9, 10, 6, 5, '#2e2428'); r(6, 7, 3, 2, '#5a4a4e'); r(12, 12, 2, 2, '#ff8a2a'); r(7, 13, 2, 1, '#ffd84a'); r(13, 8, 1, 2, '#ff4a1a'); });
  else if (k === 'bell') c = xmArt(10, 12, (g, r, el, poly) => { r(9, 1, 2, 3, '#8a6a20'); poly([6, 4, 14, 4, 17, 18, 3, 18], '#b8860e'); poly([7, 5, 10, 5, 8, 17, 5, 17], '#ffd84a'); r(2, 17, 16, 3, '#8a6a20'); el(10, 21, 2, 2, '#3a2a10'); r(7, 6, 1, 6, '#fff2b0'); });
  else if (k === 'crack') c = xmArt(48, 24, (g, r, el, poly, ln) => { el(48, 26, 40, 16, 'rgba(60,70,90,.25)'); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + 0.3, L = 24 + (i % 3) * 10; ln(48, 26, 48 + Math.cos(a) * L, 26 + Math.sin(a) * L * 0.5, '#3a4458', 2); ln(48 + Math.cos(a) * L * 0.5, 26 + Math.sin(a) * L * 0.25, 48 + Math.cos(a + 0.4) * L * 0.8, 26 + Math.sin(a + 0.4) * L * 0.4, '#5a6478', 1); } el(48, 26, 8, 4, '#2a3040'); }, false);
  else if (k === 'scorch') c = xmArt(20, 10, (g, r, el) => { el(20, 10, 16, 7, 'rgba(20,12,14,.55)'); el(20, 10, 9, 4, 'rgba(10,6,8,.7)'); r(14, 8, 2, 1, '#ff8a2a'); r(24, 11, 2, 1, '#ffd84a'); }, false);
  else if (k === 'twig') c = xmArt(24, 16, (g, r, el, poly, ln) => { for (let i = 0; i < 7; i++) ln(8 + i * 5, 26 - (i % 2) * 6, 14 + i * 5, 6 + (i % 3) * 4, i % 2 ? '#6a4a2a' : '#a8763c', 2); }, false);
  return (XKB_ART[k] = c); }
WORLD_DRAW.push((cx, cy) => { const L = XKB.fx; if (!L.length) return; const id = G.map && G.map.id;
  for (let i = L.length - 1; i >= 0; i--) { const f = L[i], k = (G.t - f.t0) / f.dur; if (k >= 1 || f.map !== id) { L.splice(i, 1); continue; } const x = Math.round(f.x - cx), y = Math.round(f.y - cy);
    if (f.k === 'coal') { const h = Math.round(100 * (1 - k) * (1 - k)), s = xkbSpr('coal'); ctx.globalAlpha = 0.35; ctx.fillStyle = '#1a1214'; ctx.fillRect(x - 4, y - 1, 8, 2); ctx.globalAlpha = 1; ctx.drawImage(s, x - 5, y - 10 - h, 10, 10); if ((f.t0 * 10 | 0) % 2) { ctx.fillStyle = '#ff8a2a'; ctx.fillRect(x - 1, y - 14 - h + ((G.t * 40) | 0) % 6, 2, 2); } }
    else if (f.k === 'sackfall') { const h = Math.round(120 * (1 - k) * (1 - k)), s = xkbSackSpr(); ctx.globalAlpha = 0.25 + k * 0.3; ctx.fillStyle = '#2a1a0c'; ctx.fillRect(x - 8 * k - 2, y - 2, 16 * k + 4, 3); ctx.globalAlpha = 1; ctx.drawImage(s, x - 10, y - 24 - h, 20, 22); }
    else if (f.k === 'bell') { const s = xkbSpr('bell'), sw = Math.round(Math.sin(G.t * 18 + f.x) * 2); ctx.globalAlpha = Math.min(1, (1 - k) * 2); ctx.drawImage(s, x - 5 + sw, y - 16 - Math.round(k * 6), 10, 12); ctx.globalAlpha = 1; }
    else if (f.k === 'twig') { const s = xkbSpr('twig'); ctx.globalAlpha = 1 - k; ctx.drawImage(s, x - 12, y - 14 - Math.round(k * 10), 24, 16); ctx.globalAlpha = 1; }
    else { const s = xkbSpr(f.k), w = s.width >> 1, hh = s.height >> 1; ctx.globalAlpha = Math.min(1, (1 - k) * 2); ctx.drawImage(s, x - (w >> 1), y - (hh >> 1), w, hh); ctx.globalAlpha = 1; } } });
// los lienzos de los efectos se preparan al aparecer Krampus, uno cada 80 ms (sin tirón en el primer ataque)
function xkbWarm() { ['coal', 'bell', 'crack', 'scorch', 'twig', 'sack', 'vig'].forEach((k, i) => setTimeout(() => { try { k === 'sack' ? xkbSackSpr() : k === 'vig' ? xkbVig() : xkbSpr(k); } catch (e) { } }, 60 + i * 80)); }
// salir del saco al morir Krampus o al cambiar de mapa
hookAfter('killMob', (r, m) => { if (m && m.mid === 'xm_krampus') { XKB.night = 0; XKB.chain = null; XKB.fx.length = 0; if (G.P) { G.P.kSack = 0; } } });
hookBefore('setMap', () => { XKB.night = 0; XKB.chain = null; if (XKB.fx) XKB.fx.length = 0; if (G.P) G.P.kSack = 0; });
