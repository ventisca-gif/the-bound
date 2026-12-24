// ============================================================
// 8.23 (las dos ediciones) · GUARDIÁN ASTADO, jefe nuevo del Bosque Susurrante. Pedido de Sergio: «Me encantó como lo
// hiciste, agrégalo… que no cause lag, por fa animado en ataques y todo».
// Primer enemigo esculpido en 3D y pasado a pixel art con sombreado cuantizado (tools/art/px3d): espalda y perfil de
// verdad, 8 cuadros de caminata y 8 de ataque.
// - PX3: carga de estos dibujos. La imagen (webp sin pérdida, 3 filas; la derecha es el espejo) se descodifica fuera
//   del hilo principal cuando te acercas a su zona y se suelta al alejarte: no pesa al abrir ni por cuadro.
// - Se adapta a tu fuerza como Krampus (unos 70-110 golpes tuyos), así sirve a cualquier nivel.
// - Ataques propios, a tiempo con el dibujo (golpea en el cuadro 4 de 8): Zarpazo del bosque (cono delante),
//   Raíces vivas (línea de raíces hacia ti) y Bramido del claro (dos anillos que frenan). Además embiste.
// ============================================================
const PX3 = { atl: {}, st: {}, mini: {}, keep: 90 };
// miniatura (un cuadro, 4 KB): bestiario, icono del mapa y mientras carga la hoja
for (const id in PX3_SRC) { const S = PX3_SRC[id], I = new Image(); I.onload = () => { const w = S.w >> 1, c = mkCanvas(w * 16, S.h >> 1), g = c.getContext('2d'); g.drawImage(I, 0, 0); g.drawImage(I, w * 15, 0); /* cuadro 0 y reposo */ PX3.mini[id] = c; const A = PX3.atl[id]; if (A && !A.hi) A.img = c; }; I.src = S.mini; }
function px3Atlas(id) {   // el atlas existe siempre; mientras no esté listo solo tiene la miniatura
  if (PX3.atl[id]) return PX3.atl[id]; const S = PX3_SRC[id], e = PX3.mini[id] || mkCanvas(1, 1);
  return PX3.atl[id] = { img: e, hi: null, fw: S.w >> 1, fh: S.h >> 1, idx: { walk: 0, atk: 8, idle: 15, hurt: 19 }, frames: { walk: 8, atk: 8, idle: 4, hurt: 1 }, ax: S.w >> 2, ay: S.ay >> 1, px3: id };
}
function px3Load(id) {
  if (PX3.st[id]) return; PX3.st[id] = 1; const S = PX3_SRC[id], I = new Image(); I.src = S.src;
  (I.decode ? I.decode() : new Promise((ok, no) => { I.onload = ok; I.onerror = no; })).then(() => {
    const A = px3Atlas(id), H = S.h, hi = mkCanvas(I.width, H * 4), x = hi.getContext('2d'), n = I.width / S.w; x.imageSmoothingEnabled = false;
    x.drawImage(I, 0, 0, I.width, H * 2, 0, 0, I.width, H * 2); x.drawImage(I, 0, H * 2, I.width, H, 0, H * 3, I.width, H);
    // derecha: se voltea la fila entera de una vez y se colocan las columnas en su orden
    const m = mkCanvas(I.width, H), mx = m.getContext('2d'); mx.translate(I.width, 0); mx.scale(-1, 1); mx.drawImage(I, 0, H, I.width, H, 0, 0, I.width, H);
    for (let c = 0; c < n; c++) x.drawImage(m, (n - 1 - c) * S.w, 0, S.w, H, c * S.w, H * 2, S.w, H);
    setTimeout(() => { const img = mkCanvas(hi.width >> 1, hi.height >> 1), ix = img.getContext('2d'); ix.imageSmoothingEnabled = true; ix.drawImage(hi, 0, 0, img.width, img.height); A.img = img; A.hi = hi; PX3.st[id] = 2; }, 0);
  }).catch(e => { PX3.st[id] = 0; errOnce('px3 ' + id, e); });
}
function px3Free(id) { const A = PX3.atl[id]; if (PX3.st[id] !== 2) return; A.img = PX3.mini[id] || mkCanvas(1, 1); A.hi = null; PX3.st[id] = 0; }
hookAround('mobAtlasFor', (next, art) => art && art[0] === 'px3' ? (px3Load(art[1]), px3Atlas(art[1])) : next(art));
// mientras carga la hoja se ve la miniatura quieta
hookAround('atlasBlit', (next, c, A, col, row, ...r) => A && A.px3 && !A.hi ? next(c, A, 0, 0, ...r) : next(c, A, col, row, ...r));
setInterval(() => { try { const P = G.P, W = G.world; if (!P || !W || !W.bosses || document.hidden) return;
  for (const id in PX3_SRC) { const b = W.bosses.find(o => (BOSSES[o.id] || {}).art && BOSSES[o.id].art[0] === 'px3' && BOSSES[o.id].art[1] === id); if (!b) continue;
    const d = P.map === 'world' ? Math.abs(b.x - P.x / 16) + Math.abs(b.y - P.y / 16) : 1e9;
    if (d < 60) px3Load(id); else if (d > PX3.keep && !G.ents.some(e => e.atlas && e.atlas.px3 === id)) px3Free(id); } } catch (e) { errOnce('px3t', e); } }, 1500);

// ---------- el jefe ----------
BOSSES.astado = { n: L2('Guardián Astado', 'Antlered Guardian'), lv: 16, art: ['px3', 'astado'], hp: 34, atk: 1.6, def: 1.4, spd: 40, moves: ['as_zarpazo', 'as_raices', 'as_bramido', 'charge'], acc: null, raza: 'planta', drops: [['log3', 1, 6], ['herb5', 1, 4], ['esencia', 0.5, 3], ['diamante', 0.1, 1]], r: 34 };
const X823 = { at: [79, 152], fx: [], spr: {} };
hookAfter('makeCamps', (r, W) => { try { if (!W || W.bosses.some(b => b.id === 'astado')) return; const s = rz8Spot(W, X823.at[0], X823.at[1], 'bosque'); if (!s) return; W.bosses.push({ id: 'astado', x: s[0], y: s[1] });
  const deco = (k, dx, dy, p) => { const x = s[0] + dx, y = s[1] + dy; if (canPlace(W, x, y, 0) && W.townAt[W.I(x, y)] < 0) addObj(W, k, x, y, p || {}); };
  deco('mushroom', -4, -2, { solid: false }); deco('mushroom', 4, -1, { solid: false }); deco('mushroom', -3, 3, { solid: false }); deco('bones', 3, 3, { solid: false }); } catch (e) { errOnce('x823c', e); } });
// nivel = el tuyo (nunca menos de 16); vida y daño según tu fuerza real
hookAround('spawnMob', (next, mid, lv, x, y, L, camp, boss) => { if (mid !== 'astado') return next(mid, lv, x, y, L, camp, boss);
  const P = G.P, e = next(mid, Math.max(16, (P && P.lv) | 0), x, y, L, camp, boss); if (e) { try { if (P && P.S) xkbScale(e); } catch (err) { errOnce('x823s', err); } e.hgt = Math.max(e.hgt || 0, 74); x823Warm(); } return e; });
const x823On = m => m && m.mid === 'astado' && !m.dying && !m.remove;
const x823Low = () => typeof OPT !== 'undefined' && OPT.on;
function x823Atk(m, T) { m.anim = 'atk'; m.af = 0; m.at = 0; m.x8T = G.t; m.x8D = T; }   // T = segundos hasta el golpe (cuadro 4)
const x823Hurt = (m, k, o) => hurtPlayer(m.atk * k, Object.assign({ lv: m.lv, dfPhysical: true }, o || {}));
const x823Name = (m, es, en) => floatText(m.x, m.y - m.hgt - 8, L2(es, en), '#a8e85a', true);
const X823_C = ['#5a3c26', '#7a8a2a', '#a8c84a'];
const x823Mv = {
  as_zarpazo(m, a) { x823Name(m, '¡Zarpazo del bosque!', 'Forest swipe!'); x823Atk(m, 0.7); const x = m.x, y = m.y - 4;
    telegraph({ shape: 'cone', x, y, ang: a, arc: 1.5, r: 82, dur: 0.7, col: 'rgba(140,200,70,.22)', cb: () => { if (!x823On(m)) return; const P = G.P, pa = Math.atan2(P.y - y, P.x - x), da = Math.abs(((pa - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      if (da < 0.78 && dist2(P.x, P.y, x, y) < 82 * 82) x823Hurt(m, 1.5, { slow: 1 });
      for (let i = 0; i < (x823Low() ? 1 : 3); i++) addFx({ type: 'slash', x, y: y - 8, ang: a + (i - 1) * 0.2, arc: 1.5, r: 48 + i * 14, dur: 0.3, col: ['rgba(168,200,74,.85)', 'rgba(255,255,230,.8)', 'rgba(122,90,58,.8)'][i] });
      burst(x + Math.cos(a) * 46, y + Math.sin(a) * 32, x823Low() ? 5 : 12, { sp: 80, up: 40, g: 130, life: 0.6, c: X823_C }); G.shake = Math.max(G.shake, 4); sfx('swing'); } }); m.busyT = 1.05; },
  as_raices(m, a) { x823Name(m, '¡Raíces vivas!', 'Living roots!'); x823Atk(m, 0.6); const x = m.x, y = m.y, n = m.enraged ? 7 : 6;
    for (let i = 1; i <= n; i++) { const rx = x + Math.cos(a) * i * 27, ry = y + Math.sin(a) * i * 27; delayAct(0.05 + i * 0.09, () => { if (!x823On(m)) return;
      telegraph({ shape: 'circle', x: rx, y: ry, r: 19, dur: 0.6, col: 'rgba(120,90,50,.3)', cb: () => { x823Fx(rx, ry); const P = G.P; if (dist2(P.x, P.y, rx, ry) < 19 * 19) { x823Hurt(m, 1.1); P.rootT = Math.max(P.rootT || 0, 0.7); } burst(rx, ry, x823Low() ? 3 : 6, { sp: 60, up: 60, g: 150, life: 0.5, c: X823_C }); if (i === 1) sfx('boom'); } }); }); } m.busyT = 1.05; },
  as_bramido(m) { x823Name(m, '¡Bramido del claro!', 'Glade roar!'); x823Atk(m, 0.8); const x = m.x, y = m.y;
    [62, 116].forEach((r, i) => delayAct(i * 0.5, () => { if (!x823On(m)) return; telegraph({ shape: 'circle', x, y, r, dur: 0.8, col: 'rgba(110,190,90,.16)', cb: () => { if (!x823On(m)) return; const P = G.P, d = Math.hypot(P.x - x, P.y - y); if (d < r && d > (i ? 62 : 0)) x823Hurt(m, 1.25, { slow: 2 });
      addFx({ type: 'ring', x, y, r, dur: 0.45, col: '#a8e85a' }); G.shake = Math.max(G.shake, 5); sfx('boom'); for (let k = 0; k < (x823Low() ? 3 : 8); k++) { const q = k / 8 * 6.28; burst(x + Math.cos(q) * r * 0.8, y + Math.sin(q) * r * 0.55, 2, { sp: 40, up: 50, g: 90, life: 0.8, c: X823_C }); } } }); })); m.busyT = 1.45; } };
hookAround('bossMove', (next, m, mv) => { const f = x823Mv[mv]; if (!f) { next(m, m && m.mid === 'astado' && mv === 'nova' ? 'slam' : mv); if (m && m.mid === 'astado') x823Atk(m, mv === 'charge' ? 0.75 : 0.9); return; }
  const P = G.P; mobFace(m, P.x - m.x, P.y - m.y); f(m, Math.atan2(P.y - m.y, P.x - m.x)); });
// golpe normal de TODOS los jefes: el motor ponía la pose de reposo un cuadro después de empezar el golpe, así que nunca
// se veía la animación. Se muestra entera (carga durante el aviso de 0,45 s, golpe y vuelta). Solo cambia el dibujo.
hookAround('updateBoss', (next, m, dt, ...r) => { const c = m.cd, q = next(m, dt, ...r); if (m.dying || m.state !== 'fight') { m.x9T = 0; return q; }
  if (m.anim === 'atk' && m.cd > c + 0.6 && !(m.busyT > 0)) m.x9T = G.t;
  if (m.x9T) { const t = G.t - m.x9T, n = animN(m, 'atk'), k = Math.max(1, n >> 1); if (t > 0.78 || t < 0 || m.busyT > 0 || m.anim === 'walk') m.x9T = 0;
    else { m.anim = 'atk'; m.at = 0; m.af = t < 0.4 ? Math.min(k - 1, Math.floor(t / 0.4 * k)) : Math.min(n - 1, k + Math.floor((t - 0.4) / 0.38 * (n - k))); } } return q; });
// el cuadro del ataque sale del tiempo hasta el golpe: sube el brazo mientras avisa y pega justo en el cuadro 4
hookAfter('updateMob', (r, m) => { if (!m) return;
  // enemigos normales: lo mismo, el siguiente aviso cortaba el golpe en su primer cuadro si seguías cerca
  if (!m.boss) { if (m.anim === 'atk') { if (!m.x9T || G.t - m.x9T > 0.6) m.x9T = G.t; return; } if (!m.x9T) return; const t = G.t - m.x9T; if (t > 0.36 || t < 0 || m.anim !== 'idle' || m.dying || m.stun > 0 || m.freeze > 0) { m.x9T = 0; return; }
    const n = animN(m, 'atk'); m.anim = 'atk'; m.af = Math.min(n - 1, Math.floor(t / 0.36 * n)); m.at = 0; return; }
  if (m.mid !== 'astado' || m.x8T === undefined || m.dying) return; const t = G.t - m.x8T, D = m.x8D; if (t > D + 0.4 || m.anim !== 'atk') { m.x8T = undefined; return; }
  m.af = t < D ? Math.min(3, Math.floor(t / D * 4)) : Math.min(7, 4 + Math.floor((t - D) / 0.1)); m.at = 0; });
// raíz que brota del suelo (dibujo guardado a 2x)
function x823Spr() { if (X823.spr.r) return X823.spr.r; const c = mkCanvas(52, 60), g = c.getContext('2d');
  const root = (x0, h, k, w) => { for (let i = 0; i < h; i++) { const t = i / h, ww = Math.max(1, Math.round(w * (1 - t * 0.85))), x = Math.round(x0 + Math.sin(t * 2.6) * k); g.fillStyle = '#1e120c'; g.fillRect(x - (ww >> 1) - 2, 54 - i, ww + 4, 2); } for (let i = 0; i < h - 2; i++) { const t = i / h, ww = Math.max(1, Math.round(w * (1 - t * 0.85))), x = Math.round(x0 + Math.sin(t * 2.6) * k), l = x - (ww >> 1);
    g.fillStyle = '#5a3c26'; g.fillRect(l, 54 - i, ww, 1); g.fillStyle = '#8a6440'; g.fillRect(l, 54 - i, Math.max(1, ww * 0.4 | 0), 1); g.fillStyle = '#3a2416'; g.fillRect(l + ww - Math.max(1, ww * 0.25 | 0), 54 - i, Math.max(1, ww * 0.25 | 0), 1); if (i % 7 === 3) { g.fillStyle = '#b48c5a'; g.fillRect(l, 54 - i, 2, 1); } if (i % 9 > 6 && t < 0.6) { g.fillStyle = i % 2 ? '#7a9a2e' : '#a8c84a'; g.fillRect(l, 54 - i, Math.max(2, ww * 0.6 | 0), 1); } } };
  root(13, 30, -8, 8); root(39, 34, 9, 8); root(26, 50, 7, 12); g.fillStyle = '#3a2416'; g.fillRect(4, 54, 44, 3); g.fillStyle = '#5a3c26'; g.fillRect(8, 53, 36, 2); g.fillStyle = '#7a9a2e'; g.fillRect(12, 52, 8, 2); g.fillRect(31, 52, 7, 2); return X823.spr.r = c; }
function x823Warm() { setTimeout(() => { try { x823Spr(); } catch (e) { } }, 50); }
function x823Fx(x, y) { if (X823.fx.length < 24) X823.fx.push({ x, y, t: G.t, map: G.map && G.map.id }); }
WORLD_DRAW.push((cx, cy) => { const F = X823.fx; if (!F.length) return; const s = x823Spr(), id = G.map && G.map.id;
  for (let i = F.length - 1; i >= 0; i--) { const f = F[i], t = (G.t - f.t) / 0.75; if (t >= 1 || t < 0 || f.map !== id) { F.splice(i, 1); continue; } const k = t < 0.15 ? t / 0.15 : t > 0.65 ? (1 - t) / 0.35 : 1, h = Math.max(2, Math.round(58 * k)); ctx.drawImage(s, 0, 0, 52, h, Math.round(f.x - cx - 13), Math.round(f.y - cy + 2 - h / 2), 26, h / 2); } });
