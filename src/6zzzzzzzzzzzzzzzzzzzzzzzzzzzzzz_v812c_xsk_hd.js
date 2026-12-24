// ============================================================
// 8.12 · Habilidades navideñas: que hagan lo que dicen y con efectos HD (Sergio: «mejora que hagan lo que dicen,
// buenos efectos HD»).
// - Tormenta de Nieve: ahora sí es un remolino que gira a tu alrededor y te sigue 4 s (copos HD en dos anillos y
//   estela); golpea 6 veces repartidas en esos 4 s y ralentiza (antes eran solo anillos).
// - Trineo Fugaz: se ve el trineo dorado con regalos y estela de chispas, y cruzas deslizándote (antes saltabas sin
//   trineo); arrolla lo que pilla en el camino.
// - Lluvia de Regalos: cada regalo marca su sombra en el suelo, gira al caer y estalla en confeti.
// - Estrella de Navidad: una estrella baja sobre ti al usarla y, mientras dura el +25 %, te rodean estrellitas.
// Todo con dibujos guardados en lienzos (sin degradados ni texto en cada fotograma) y respetando el modo optimizado.
// ============================================================
const XSKH = { whirl: null, sled: null, star: 0, starT: 0 };
const XSKH_SPR = {};
function xskhSpr(k) { if (XSKH_SPR[k]) return XSKH_SPR[k]; let c;
  if (k === 'flake' || k === 'flake2') { const big = k === 'flake'; c = xmArt(8, 8, (g, r, el, poly, ln) => { const R = big ? 6.5 : 4.5; for (let a = 0; a < 6; a++) { const ca = Math.cos(a * 1.047), sa = Math.sin(a * 1.047); ln(8, 8, 8 + ca * R, 8 + sa * R, '#bfe6ff', 2.2); ln(8, 8, 8 + ca * R, 8 + sa * R, '#ffffff', 1.1); if (big) { const mx = 8 + ca * R * 0.6, my = 8 + sa * R * 0.6; ln(mx, my, mx + Math.cos(a * 1.047 + 0.7) * 2, my + Math.sin(a * 1.047 + 0.7) * 2, '#ffffff', 1); ln(mx, my, mx + Math.cos(a * 1.047 - 0.7) * 2, my + Math.sin(a * 1.047 - 0.7) * 2, '#ffffff', 1); } } el(8, 8, 1.6, 1.6, '#ffffff'); }); }
  else if (k === 'swirl') { c = mkCanvas(128, 128); const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(220,240,255,0.2)'); gr.addColorStop(1, 'rgba(220,240,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.lineCap = 'round';
    for (let i = 0; i < 4; i++) { g.strokeStyle = ['rgba(255,255,255,0.7)', 'rgba(191,230,255,0.55)', 'rgba(140,200,255,0.45)', 'rgba(255,255,255,0.4)'][i]; g.lineWidth = 4 - i * 0.7; g.beginPath(); g.arc(64, 64, 58 - i * 11, i * 1.6, i * 1.6 + 2.4); g.stroke(); g.beginPath(); g.arc(64, 64, 58 - i * 11, i * 1.6 + 3.14, i * 1.6 + 4.6); g.stroke(); } }
  else if (k === 'sled') c = xmArt(26, 16, (g, r, el, poly, ln) => {
    el(26, 30, 22, 2.5, 'rgba(0,0,0,.25)');
    // patines dorados con rizo delante
    ln(4, 27, 44, 27, '#8a6408', 3); ln(4, 26, 44, 26, '#ffd84a', 1.5); g.strokeStyle = '#8a6408'; g.lineWidth = 3; g.beginPath(); g.arc(44, 21, 6, Math.PI / 2, -Math.PI / 2, true); g.stroke(); g.strokeStyle = '#ffe890'; g.lineWidth = 1.3; g.beginPath(); g.arc(44, 21, 6, Math.PI / 2, -Math.PI / 2, true); g.stroke();
    for (const x of [12, 34]) { ln(x, 20, x, 27, '#8a6408', 2.5); ln(x, 20, x, 27, '#e8b830', 1); }
    // caja del trineo (rojo con ribete dorado y respaldo curvo)
    poly([6, 10, 8, 21, 40, 21, 46, 13, 40, 12, 14, 12, 12, 4, 6, 4], '#6a0e1a'); poly([8, 11, 9, 19, 39, 19, 43, 14, 38, 13.5, 14, 13.5, 12, 6, 8, 6], '#c82434');
    poly([9, 12, 10, 14, 38, 14, 40, 13.5], '#ec4c56'); ln(8, 20.5, 40, 20.5, '#ffd84a', 1.6); ln(6, 4, 12, 4, '#ffd84a', 1.6); ln(12, 4, 14, 12, '#ffd84a', 1.2);
    for (const x of [18, 26, 34]) { el(x, 17, 2.2, 1.6, '#ffd84a'); el(x - 0.5, 16.5, 0.8, 0.6, '#fff8d0'); }
    // regalos detrás del asiento
    xmGiftBox(r, 15, 4, 9, 8, '#2a8a4a', '#16502a', '#ffd23a'); xmGiftBox(r, 24, 6, 8, 7, '#3a7ae0', '#1a4a9a', '#ffffff'); xmGiftBox(r, 31, 8, 7, 5, '#ffd23a', '#b08a10', '#d8283a'); });
  else if (k === 'star') c = xmArt(16, 16, (g, r, el) => { for (const [s, col] of [[15, '#b8860e'], [13, '#ffd84a'], [7, '#fff2b0']]) { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? s * 0.42 : s; g.lineTo(16 + Math.cos(a) * rr, 17 + Math.sin(a) * rr); } g.fill(); } el(13, 13, 2.5, 1.6, '#ffffff'); });
  else if (k === 'starglow') { c = mkCanvas(64, 64); const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(255,240,170,0.75)'); gr.addColorStop(0.4, 'rgba(255,210,90,0.3)'); gr.addColorStop(1, 'rgba(255,210,90,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
  else if (k === 'mini') c = xmArt(5, 5, (g, r, el) => { g.fillStyle = '#ffd84a'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 2 : 4.6; g.lineTo(5 + Math.cos(a) * rr, 5.3 + Math.sin(a) * rr); } g.fill(); el(5, 5, 1.2, 1.2, '#ffffff'); });
  else if (k === 'shadow') { c = mkCanvas(32, 12); const g = c.getContext('2d'); g.fillStyle = 'rgba(20,30,50,0.32)'; g.beginPath(); g.ellipse(16, 6, 15, 5, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,80,90,0.6)'; g.setLineDash([3, 2]); g.beginPath(); g.ellipse(16, 6, 14, 4.5, 0, 0, 7); g.stroke(); }
  return (XSKH_SPR[k] = c); }
// Tormenta de Nieve y Trineo Fugaz: se reescriben; Lluvia de Regalos y Estrella usan las de siempre con más efectos
hookAround('xskCast', (next, k) => { const P = G.P; if (!P) return next(k);
  if (k === 'nevada' || k === 'trineo') { const pw = xskPow(P.lv), atk = P.S.atk * (1 + (P.S.skillP || 0) / 100), t = xskTier(P.lv);
    const tgt = nearestMob(P.x, P.y, 170) || (typeof sec11Foe === 'function' ? sec11Foe(170) : null), ang = tgt ? Math.atan2(tgt.y - P.y, tgt.x - P.x) : Math.atan2(DIRV[P.dir][1], DIRV[P.dir][0]); if (tgt) P.dir = dirFromVec(tgt.x - P.x, tgt.y - P.y);
    setAnim(P, k === 'trineo' ? 'dash' : 'cast'); P.busy = 0.32; P.loopAnim = false;
    if (k === 'nevada') { XSKH.whirl = { t: 0, dur: 4, n: 0, dmg: atk * 0.55 * pw, tier: t, map: G.map.id }; G.shake = Math.max(G.shake || 0, 2); sfx('buff'); }
    else { const L = 120, x0 = P.x, y0 = P.y; let tx = x0, ty = y0;
      for (let d = 0; d <= L; d += 6) { const xx = x0 + Math.cos(ang) * d, yy = y0 + Math.sin(ang) * d * 0.8; if (blockedFor(G.map, Math.floor(xx / 16), Math.floor(yy / 16), P.L)) break; tx = xx; ty = yy; }
      XSKH.sled = { t: 0, dur: 0.32, x0, y0, tx, ty, flip: Math.cos(ang) < 0, hit: new Set(), dmg: atk * 1.2 * pw * 0.34 * 2.2, tier: t, map: G.map.id, trail: [] };
      P.inv0 = Math.max(P.inv0 || 0, 0.5); G.shake = Math.max(G.shake || 0, 3); sfx('swing'); }
    return; }
  const r = next(k);
  if (k === 'estrella') { XSKH.star = G.t; XSKH.starT = G.t + 15; }
  return r; });
V33_TICKS.push(dt => { dt = dt || 0.016; const P = G.P; if (!P) return; const W = XSKH.whirl, S = XSKH.sled;
  if (W) { if (W.map !== G.map.id || P.dead) XSKH.whirl = null; else { W.t += dt;
      // 6 golpes repartidos en los 4 s
      while (W.n < 6 && W.t >= 0.25 + W.n * 0.7) { W.n++; xskHit(P.x, P.y, 56, W.dmg, { slow: 0.5 }); for (const m of G.ents) if (m.type === 'mob' && !m.dying && m.map === G.map.id && Math.hypot(m.x - P.x, m.y - P.y) < 64) { m.slow = Math.max(m.slow || 0, 1.2); if (typeof xskChill === 'function' && W.n % 3 === 0) xskChill(m); }
        if (!OPT.on) burst(P.x, P.y - 10, 8 + W.tier, { sp: 80, up: 20, g: 10, life: 0.6, c: ['#ffffff', '#e4f2ff', '#bfe6ff'], s: 2 }); sfx('swing'); }
      if (W.t >= W.dur) XSKH.whirl = null; } }
  if (S) { if (S.map !== G.map.id) { XSKH.sled = null; return; } S.t += dt; const k = Math.min(1, S.t / S.dur), e = 1 - (1 - k) * (1 - k);
    P.x = S.x0 + (S.tx - S.x0) * e; P.y = S.y0 + (S.ty - S.y0) * e; P.vx = P.vy = 0;
    for (const m of G.ents) { if (m.type !== 'mob' || m.dying || m.map !== G.map.id || m.friendly || S.hit.has(m)) continue; if (Math.hypot(m.x - P.x, m.y - P.y) > 24 + (m.rad || 8)) continue; S.hit.add(m); hitMob(m, S.dmg, { kb: 70 }); burst(m.x, m.y - 8, 8, { sp: 60, up: 40, g: 80, life: 0.5, c: ['#ffd84a', '#ffffff', '#ff3a4a'], s: 2 }); }
    // PvP: como en la 8.11 (xskHit), arrolla también al rival con ×0,7, una vez por pasada
    if (typeof rz9Pvp === 'function' && rz9Pvp() && typeof pvpTargets === 'function') for (const t of pvpTargets()) { if (S.hit.has(t) || Math.hypot(t.x - P.x, t.y - P.y) > 26) continue; S.hit.add(t); sec11Hit(t, S.dmg * XSK_PVP, false); }
    if (!OPT.on || S.trail.length < 6) S.trail.push({ x: P.x, y: P.y, t: G.t }); if (S.trail.length > 14) S.trail.shift();
    if (S.t >= S.dur + 0.18) XSKH.sled = null; } });
WORLD_DRAW.push((cx, cy) => { const P = G.P; if (!P) return; const W = XSKH.whirl, S = XSKH.sled, st = XSKH.starT > G.t; if (!W && !S && !st) return; ctx.imageSmoothingEnabled = false;
  if (W) { const a = Math.min(1, W.t / 0.3, (W.dur - W.t) / 0.4), x = P.x - cx, y = P.y - cy - 6; ctx.globalAlpha = a;
    // remolino: el lienzo gira (dos capas en sentidos opuestos) y los copos orbitan en dos anillos
    const sw = xskhSpr('swirl'); for (const [sp, sc] of OPT.on ? [[3.2, 1]] : [[3.2, 1], [-2.2, 0.7]]) { ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(sc, sc * 0.45); ctx.rotate(W.t * sp); ctx.drawImage(sw, -60, -60, 120, 120); ctx.restore(); }
    const fl = xskhSpr('flake'), f2 = xskhSpr('flake2'), n = OPT.on ? 8 : 14 + W.tier;
    for (let i = 0; i < n; i++) { const ring = i % 2, ang = W.t * (ring ? -3.4 : 4.6) + i * (6.283 / n) * 2, R = ring ? 34 : 52, fx = x + Math.cos(ang) * R, fy = y + Math.sin(ang) * R * 0.45 - (ring ? 10 : 4) + Math.sin(W.t * 6 + i) * 3, s = ring ? f2 : fl, w = ring ? 8 : 12;
      ctx.drawImage(s, Math.round(fx - w / 2), Math.round(fy - w / 2), w, w); }
    ctx.globalAlpha = 1; }
  if (S) { const a = Math.min(1, (S.dur + 0.18 - S.t) / 0.18);
    for (let i = 0; i < S.trail.length; i++) { const p = S.trail[i], k = i / S.trail.length; ctx.globalAlpha = a * k * 0.8; ctx.fillStyle = i % 2 ? '#ffd84a' : '#ffffff'; ctx.fillRect(Math.round(p.x - cx - 12 + Math.sin(i * 2.1) * 6), Math.round(p.y - cy + 2 - (i % 3)), 2, 2); ctx.fillStyle = '#fff2b0'; ctx.fillRect(Math.round(p.x - cx + 8), Math.round(p.y - cy + 3), 2, 1); }
    ctx.globalAlpha = a; const sp = xskhSpr('sled'), x = Math.round(P.x - cx), y = Math.round(P.y - cy); ctx.save(); ctx.translate(x, y); if (S.flip) ctx.scale(-1, 1); ctx.drawImage(sp, -26, -12, 52, 32); ctx.restore(); ctx.globalAlpha = 1; }
  if (st) { const t0 = G.t - XSKH.star, x = P.x - cx, y = P.y - cy;
    if (t0 < 0.7) { const k = t0 / 0.7, sy = y - 90 + k * 60, s = xskhSpr('star'), w = 32 * (1.4 - k * 0.6); ctx.globalAlpha = Math.min(1, (0.7 - t0) / 0.2 + 0.2); ctx.drawImage(xskhSpr('starglow'), Math.round(x - 32), Math.round(sy - 32), 64, 64); ctx.drawImage(s, Math.round(x - w / 2), Math.round(sy - w / 2), w, w); ctx.globalAlpha = 1; }
    const left = XSKH.starT - G.t, a = Math.min(1, left / 1); ctx.globalAlpha = a * 0.9; const mi = xskhSpr('mini'), n = OPT.on ? 3 : 5;
    for (let i = 0; i < n; i++) { const an = G.t * 2.2 + i * 6.283 / n, mx = x + Math.cos(an) * 16, my = y - 16 + Math.sin(an) * 6; ctx.drawImage(mi, Math.round(mx - 5), Math.round(my - 5 + Math.sin(G.t * 5 + i) * 1.5), 10, 10); }
    ctx.globalAlpha = 1; } });
// regalos que caen: sombra en el suelo que crece al acercarse
WORLD_DRAW.unshift((cx, cy) => { if (typeof XSKG === 'undefined' || !XSKG.length) return; const s = xskhSpr('shadow'); for (const g of XSKG) if (g.map === G.map.id) { const k = Math.max(0.35, 1 - g.z / 280); ctx.globalAlpha = 0.5 + k * 0.5; ctx.drawImage(s, Math.round(g.x - cx - 16 * k), Math.round(g.y - cy - 6 * k), Math.round(32 * k), Math.round(12 * k)); } ctx.globalAlpha = 1; });
// la estrella se cancela al cambiar de mapa o morir
hookAfter('setMap', () => { XSKH.whirl = null; XSKH.sled = null; });
