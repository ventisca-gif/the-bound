// ================= v7.55: MUEBLES Y SUELOS NUEVOS PARA LA CASA =================
// - 61 muebles y decoraciones nuevos (Mesa de trabajo › Muebles / Decoración), dibujados con Pix como el resto.
// - 12 suelos nuevos para construir (Mesa de trabajo › Suelos) y 8 de ellos también en Decorar casa › Suelo.
// - Sprites distintos para muebles que se veían iguales (planta y jarrón de flores, secadero/armero/cajas de fruta,
//   espantapájaros, maniquí y ancla, que usaban la misma estatua).
// Todo con ganchos (genFurn2, floorSpr, homeFloorFx, collectLights): sin envolturas nuevas.

const M5_SPR = {}, M5_LIGHT = {};
const m5T = (h, k) => { const c = C(h); return [uMul(c, 0.55), uMul(c, 0.78), c, uMix(c, C('#ffffff'), k || 0.38)]; };
// sprite: ancho, alto, anclaje x/y, dibujo, luz opcional [x, y, radio, color]
function m5S(k, w, h, ax, ay, fn, light) { M5_SPR[k] = () => { const p = new Pix(w, h); fn(p); p.outline(OUTL); return { c: p.canvas(), ax, ay }; }; if (light) M5_LIGHT[k] = light; }
hookAround('genFurn2', (next, kind) => { const f = M5_SPR[kind]; if (f) { try { return f(); } catch (e) { errOnce('m5 ' + kind, e); } } return next(kind); });
hookAfter('collectLights', (out, M, cx, cy, list) => { if (!out || !list) return; for (const d of list) { if (!d || d.k !== 'furn' || d.hidden) continue; const L = M5_LIGHT[d.f]; if (!L) continue; const s = objSprite(d); out.push({ x: d.px - s.ax + L[0], y: d.py - s.ay + L[1], r: L[2], c: L[3] }); } });

const m5W = WOOD, m5Wl = m5T('#c89a68'), m5Wd = m5T('#5a3420');
const m5Leg = (p, x, y, h, P) => { p.vl(x, y, h, P[1]); p.vl(x + 1, y, h, P[0]); };
const m5Leaf = pal(['#1e4a1e', '#2e6e2a', '#46923a', '#7ac05a']);
const m5Pot = (p, x, y, w, h, P) => { p.rect(x, y, w, h, P[2]); p.hl(x - 1, y, w + 2, P[3]); p.hl(x - 1, y + 1, w + 2, P[1]); p.vl(x + w - 1, y + 2, h - 2, P[1]); p.hl(x + 1, y + h - 1, w - 2, P[0]); };

// ---------- sofás, sillones y camas ----------
function m5Sofa(p, P, cush) { p.rect(1, 6, 30, 10, P[1]); p.hl(1, 6, 30, P[2]); p.rect(0, 10, 4, 10, P[2]); p.rect(28, 10, 4, 10, P[2]); p.hl(0, 10, 4, P[3]); p.hl(28, 10, 4, P[3]);
  p.rect(4, 14, 24, 6, P[2]); p.hl(4, 14, 24, P[3]); p.vl(16, 14, 6, P[1]); p.rect(1, 20, 30, 2, P[0]); m5Leg(p, 2, 22, 2, m5W); m5Leg(p, 28, 22, 2, m5W);
  if (cush) { p.rect(6, 8, 6, 5, C(cush)); p.rect(20, 8, 6, 5, C(cush)); p.set(7, 9, C('#ffffff')); p.set(21, 9, C('#ffffff')); } }
m5S('m5_sofa_v', 32, 25, 8, 23, p => m5Sofa(p, m5T('#3a8a5a'), '#f0d070'));
m5S('m5_sofa_r', 32, 25, 8, 23, p => { m5Sofa(p, m5T('#9a1a2a'), '#ffd040'); for (let x = 3; x < 30; x += 4) p.set(x, 8, GOLD[4]); });
m5S('m5_sillon', 18, 26, 9, 24, p => { const P = m5T('#5a6ac0'); p.rect(3, 2, 12, 14, P[1]); p.hl(3, 2, 12, P[2]); p.rect(1, 4, 3, 6, P[2]); p.rect(14, 4, 3, 6, P[2]); p.rect(0, 12, 4, 9, P[2]); p.rect(14, 12, 4, 9, P[2]);
  p.rect(4, 15, 10, 6, P[2]); p.hl(4, 15, 10, P[3]); p.rect(1, 21, 16, 2, P[0]); m5Leg(p, 1, 23, 2, m5W); m5Leg(p, 15, 23, 2, m5W); });
m5S('m5_mecedora', 18, 28, 9, 26, p => { const P = m5Wl; for (let x = 4; x <= 13; x += 3) p.vl(x, 2, 12, P[2]); p.hl(3, 2, 12, P[3]); p.hl(3, 13, 12, P[1]); p.rect(3, 15, 12, 3, P[2]); p.hl(3, 15, 12, P[3]);
  p.vl(4, 18, 6, P[1]); p.vl(13, 18, 6, P[1]); p.line(0, 23, 6, 26, P[0]); p.line(6, 26, 12, 26, P[0]); p.line(12, 26, 17, 23, P[0]); p.rect(5, 11, 8, 4, C('#d84a6a')); });
m5S('m5_litera', 18, 44, 9, 42, p => { const P = m5Wd, S = m5T('#3a6ac0'); m5Leg(p, 0, 0, 44, P); m5Leg(p, 16, 0, 44, P); for (const y of [6, 26]) { p.rect(2, y, 14, 9, C('#f4f0e6')); p.rect(2, y + 4, 14, 5, S[2]); p.hl(2, y + 4, 14, S[3]); p.rect(3, y, 6, 3, C('#ffffff')); p.rect(0, y + 9, 18, 2, P[2]); }
  for (let y = 8; y < 26; y += 4) p.hl(16, y, 2, P[3]); p.rect(0, 40, 18, 2, P[1]); });
m5S('m5_camagato', 16, 14, 8, 12, p => { p.ell(8, 9, 8, 4.5, C('#b05a3a')); p.ell(8, 8, 6, 3, C('#e8c8a0')); p.ball(7, 6, 4, 3, pal(['#a05a20', '#d0802a', '#f0a040', '#ffd090'])); p.set(4, 3, C('#d0802a')); p.set(10, 3, C('#d0802a')); p.hl(5, 6, 1, OUTL); p.hl(8, 6, 1, OUTL); });

// ---------- salón, música y estudio ----------
m5S('m5_piano', 32, 30, 8, 28, p => { const B = pal(['#08080c', '#16161e', '#2a2a36', '#4a4a5a']); p.poly([[2, 4], [24, 2], [31, 10], [30, 18], [2, 18]], B[1]); p.line(2, 4, 24, 2, B[3]); p.rect(2, 14, 28, 5, B[2]);
  p.rect(3, 15, 26, 3, C('#f8f8f0')); for (let x = 4; x < 29; x += 3) p.vl(x, 15, 2, OUTL); m5Leg(p, 3, 19, 9, B); m5Leg(p, 27, 19, 9, B); m5Leg(p, 16, 19, 8, B); p.rect(6, 6, 7, 6, C('#f0e8d0')); p.hl(7, 8, 5, C('#8a8a8a')); p.hl(7, 10, 5, C('#8a8a8a')); p.set(26, 8, B[3]); });
m5S('m5_arpa', 16, 34, 8, 32, p => { const G_ = GOLD; p.line(3, 31, 3, 6, G_[2]); p.line(4, 31, 4, 6, G_[3]); p.line(3, 5, 13, 2, G_[4]); p.line(13, 2, 14, 10, G_[3]); p.line(14, 10, 5, 30, G_[2]);
  for (let i = 0; i < 6; i++) { const x = 5 + i * 1.5, top = 5 - i * 0.5; p.line(x, top + 1, x, 30 - i * 3.5, C('#f0f0e0')); } p.rect(1, 30, 9, 3, m5W[2]); p.hl(1, 30, 9, m5W[4]); p.ball(13, 2, 1.5, 1.5, pal(['#a8731e', '#f0c84a', '#fff0a0'])); });
m5S('m5_gramofono', 16, 28, 8, 26, p => { const W_ = m5W; p.rect(2, 18, 12, 8, W_[2]); p.hl(2, 18, 12, W_[4]); p.rect(3, 21, 10, 3, W_[1]); p.vl(8, 10, 8, GOLD[2]);
  p.poly([[8, 12], [1, 1], [15, 1]], GOLD[3]); p.poly([[8, 12], [4, 2], [12, 2]], GOLD[4]); p.ell(8, 2, 7, 1.5, GOLD[1]); p.ell(8, 2, 5, 1, C('#1a1208')); });
m5S('m5_radio', 16, 18, 8, 16, p => { const W_ = m5Wl; p.rect(1, 4, 14, 12, W_[2]); p.poly([[1, 6], [8, 1], [15, 6]], W_[2]); p.hl(1, 4, 14, W_[3]); p.rect(3, 6, 6, 7, C('#d8c090')); for (let y = 7; y < 13; y += 2) p.hl(3, y, 6, W_[1]);
  p.ball(12, 8, 1.5, 1.5, pal(['#3a2a10', '#c8a040', '#fff0a0'])); p.ball(12, 12, 1.5, 1.5, pal(['#3a2a10', '#c8a040', '#fff0a0'])); });
m5S('m5_reloj', 16, 40, 8, 38, p => { const W_ = m5Wd; p.rect(3, 6, 10, 32, W_[2]); p.vl(3, 6, 32, W_[3]); p.vl(12, 6, 32, W_[1]); p.poly([[2, 7], [8, 0], [14, 7]], W_[2]); p.ell(8, 9, 4, 4, C('#f4ecd8')); p.set(8, 7, OUTL); p.set(8, 8, OUTL); p.set(9, 9, OUTL);
  p.rect(5, 16, 6, 16, C('#2a1a10')); p.vl(8, 17, 9, GOLD[3]); p.ball(8, 27, 2, 2, pal(['#7a4f14', '#d39e2e', '#fff0a0'])); p.rect(2, 36, 12, 2, W_[0]); });
m5S('m5_globo', 16, 26, 8, 24, p => { p.ball(8, 9, 6.5, 6.5, pal(['#1a3a8a', '#2a5ac8', '#4a8ae8', '#9ac8ff'])); p.ell(6, 7, 2.5, 2, C('#4aa040')); p.ell(10, 12, 2, 1.5, C('#4aa040')); p.set(11, 5, C('#4aa040'));
  p.line(1, 9, 8, 1, GOLD[3]); p.vl(8, 16, 6, m5W[3]); p.rect(4, 22, 9, 2, m5W[2]); p.hl(4, 22, 9, m5W[4]); });
m5S('m5_telescopio', 18, 30, 9, 28, p => { const B = m5T('#3a4a8a'); p.line(3, 13, 15, 3, B[1]); p.line(3, 12, 15, 2, B[2]); p.line(4, 14, 16, 4, B[1]); p.rect(14, 1, 3, 4, GOLD[3]); p.rect(2, 12, 3, 3, GOLD[3]);
  p.line(9, 9, 4, 28, m5W[2]); p.line(9, 9, 14, 28, m5W[2]); p.line(9, 9, 9, 28, m5W[3]); });
m5S('m5_caballete', 16, 32, 8, 30, p => { p.line(3, 30, 8, 1, m5Wl[1]); p.line(13, 30, 8, 1, m5Wl[1]); p.vl(8, 4, 26, m5Wl[2]); p.rect(2, 4, 12, 14, C('#f8f4ea')); p.rect(3, 5, 10, 6, C('#7ac0f0')); p.rect(3, 11, 10, 6, C('#5ab04a'));
  p.ball(10, 7, 1.5, 1.5, pal(['#d8a820', '#ffd040', '#ffffff'])); p.ell(6, 12, 3, 1.5, C('#3a8a30')); p.hl(1, 18, 14, m5Wl[3]); p.rect(9, 22, 5, 3, C('#c8a070')); p.set(10, 23, C('#e03a3a')); p.set(12, 23, C('#3a6ae0')); });
m5S('m5_escritorio', 32, 26, 8, 24, p => { const W_ = m5Wd; p.rect(0, 10, 32, 4, W_[3]); p.hl(0, 10, 32, W_[5] || W_[3]); p.rect(1, 14, 9, 10, W_[2]); p.hl(2, 17, 7, W_[1]); p.hl(2, 21, 7, W_[1]); p.set(5, 16, GOLD[4]); p.set(5, 20, GOLD[4]); m5Leg(p, 28, 14, 10, W_);
  p.rect(14, 6, 9, 4, C('#f4f0e6')); p.hl(15, 7, 6, C('#8a8a8a')); p.vl(27, 2, 8, IRON[3]); p.poly([[24, 3], [27, 0], [30, 3]], C('#3a8a5a')); p.rect(25, 9, 5, 1, IRON[2]); p.rect(11, 5, 2, 5, C('#2a5ac8')); });
m5S('m5_maquina', 18, 24, 9, 22, p => { const W_ = m5Wl; p.rect(0, 12, 18, 3, W_[3]); m5Leg(p, 1, 15, 8, IRON); m5Leg(p, 15, 15, 8, IRON); p.line(1, 22, 16, 15, IRON[2]);
  const B = pal(['#08080c', '#1a1a24', '#2e2e3a', '#5a5a6a']); p.rect(3, 4, 4, 8, B[2]); p.rect(3, 3, 12, 3, B[2]); p.hl(3, 3, 12, B[3]); p.vl(13, 6, 5, B[1]); p.hl(4, 4, 6, GOLD[4]); p.ball(16, 5, 2, 2, IRON.slice(2)); p.set(13, 11, C('#e0e0e0')); });
m5S('m5_perchero', 12, 34, 6, 32, p => { const W_ = m5Wd; p.vl(5, 3, 28, W_[2]); p.vl(6, 3, 28, W_[1]); p.line(1, 31, 5, 27, W_[2]); p.line(10, 31, 6, 27, W_[2]); p.line(2, 4, 5, 6, W_[3]); p.line(9, 4, 6, 6, W_[3]);
  p.rect(1, 6, 4, 9, C('#a03a3a')); p.hl(1, 6, 4, C('#d05a5a')); p.ell(9, 6, 2.5, 1.5, C('#3a3a6a')); p.rect(8, 3, 3, 3, C('#3a3a6a')); });

// ---------- cocina, baño y dormitorio ----------
m5S('m5_cocina', 16, 26, 8, 24, p => { const I = m5T('#2a2a32'); p.rect(0, 8, 16, 16, I[1]); p.hl(0, 8, 16, I[3]); p.rect(2, 13, 12, 8, I[0]); p.rect(3, 14, 10, 6, C('#5a2a10')); p.rect(4, 17, 8, 2, C('#ff8a20'));
  p.rect(2, 5, 5, 3, IRON[3]); p.rect(9, 4, 6, 4, C('#c83a3a')); p.hl(9, 4, 6, C('#ff6a5a')); p.set(11, 2, C('#e0e0e0')); p.set(12, 1, C('#e0e0e0')); p.hl(0, 22, 16, I[0]); }, [8, 18, 22, 'rgba(255,140,40,0.45)']);
m5S('m5_nevera', 16, 34, 8, 32, p => { const W_ = m5T('#e8eef4', 0.6); p.rect(1, 2, 14, 30, W_[2]); p.vl(1, 2, 30, W_[3]); p.vl(14, 2, 30, W_[1]); p.hl(1, 12, 14, W_[0]); p.vl(12, 5, 5, IRON[2]); p.vl(12, 15, 8, IRON[2]);
  p.rect(3, 15, 3, 3, C('#ffd040')); p.rect(7, 18, 3, 2, C('#e05a5a')); p.hl(1, 31, 14, W_[0]); });
m5S('m5_fregadero', 16, 26, 8, 24, p => { const W_ = m5Wl; p.rect(0, 10, 16, 14, W_[2]); p.hl(0, 10, 16, C('#e8e8ec')); p.hl(0, 11, 16, C('#b8b8c0')); p.rect(3, 11, 10, 2, C('#8ab8d8'));
  p.vl(8, 4, 6, IRON[4]); p.hl(8, 4, 4, IRON[4]); p.set(11, 5, C('#9ad0f0')); p.vl(7, 14, 9, W_[1]); p.set(5, 18, GOLD[4]); p.set(10, 18, GOLD[4]); });
m5S('m5_banera', 32, 22, 8, 20, p => { const W_ = m5T('#f4f4f8', 0.5); p.rect(1, 6, 30, 11, W_[2]); p.hl(1, 6, 30, W_[3]); p.hl(2, 16, 28, W_[1]); p.rect(3, 7, 26, 4, C('#7ac8f0')); p.hl(4, 7, 22, C('#c8f0ff'));
  for (const x of [8, 14, 21]) p.ball(x, 7, 2, 1.5, pal(['#d0e0f0', '#ffffff', '#ffffff'])); m5Leg(p, 3, 17, 3, GOLD); m5Leg(p, 27, 17, 3, GOLD); p.vl(29, 1, 6, IRON[4]); p.hl(26, 1, 4, IRON[4]); p.ball(12, 6, 1.5, 1.5, pal(['#c8a020', '#ffd040', '#fff0a0'])); });
m5S('m5_tocador', 18, 34, 9, 32, p => { const W_ = m5T('#f0d8e0', 0.5); p.ell(9, 7, 6, 7, GOLD[3]); p.ell(9, 7, 5, 6, C('#bfe0f0')); p.line(6, 3, 8, 6, C('#ffffff')); p.rect(1, 15, 16, 4, W_[3]); p.rect(1, 19, 16, 11, W_[2]);
  p.hl(2, 24, 14, W_[1]); p.set(9, 22, GOLD[4]); p.set(9, 27, GOLD[4]); p.rect(3, 13, 2, 2, C('#e05a8a')); p.rect(13, 12, 2, 3, C('#9a5ad0')); p.hl(1, 30, 16, W_[0]); });
m5S('m5_comoda', 18, 24, 9, 22, p => { const W_ = m5Wl; p.rect(1, 4, 16, 18, W_[2]); p.hl(0, 4, 18, W_[3]); for (const y of [8, 13, 18]) { p.hl(2, y - 1, 14, W_[1]); p.set(6, y + 1, GOLD[4]); p.set(12, y + 1, GOLD[4]); }
  p.rect(3, 1, 3, 3, C('#e05a5a')); p.ball(13, 2, 2, 2, pal(['#2a5a8a', '#4a8ac8', '#9ac8ff'])); });
m5S('m5_vajilla', 32, 36, 8, 34, p => { const W_ = m5Wd; p.rect(1, 2, 30, 32, W_[2]); p.hl(0, 2, 32, W_[3]); p.rect(3, 4, 26, 16, C('#9ad0f0')); p.hl(3, 12, 26, W_[3]); p.vl(16, 4, 16, W_[3]);
  for (const [x, y] of [[5, 6], [10, 6], [19, 6], [24, 6]]) p.ell(x + 1, y + 2, 2, 2.5, C('#f8f8ff')); for (const x of [5, 9, 13, 19, 23, 27]) { p.rect(x, 15, 2, 4, C('#e8f0ff')); p.set(x, 15, C('#ffffff')); }
  p.rect(3, 22, 12, 10, W_[1]); p.rect(17, 22, 12, 10, W_[1]); p.set(13, 27, GOLD[4]); p.set(18, 27, GOLD[4]); for (let i = 0; i < 5; i++) p.set(5 + i, 5 + i, C('#d8f0ff')); });
m5S('m5_mesa_red', 20, 22, 10, 20, p => { const W_ = m5Wl; p.ell(10, 8, 10, 4, W_[1]); p.ell(10, 7, 10, 4, W_[2]); p.ell(9, 6, 7, 2, W_[3]); p.vl(9, 11, 8, W_[1]); p.vl(10, 11, 8, W_[0]); p.hl(5, 19, 10, W_[1]);
  p.ell(14, 6, 2, 1, C('#f8f8ff')); p.rect(6, 3, 2, 3, C('#e8f0ff')); });
m5S('m5_comedor', 32, 26, 8, 24, p => { const W_ = m5Wd; p.rect(0, 9, 32, 6, W_[2]); p.hl(0, 9, 32, W_[4]); p.rect(2, 9, 28, 2, C('#f4f0e6')); m5Leg(p, 1, 15, 9, W_); m5Leg(p, 29, 15, 9, W_);
  for (const x of [6, 25]) { p.ell(x, 9, 3, 1.5, C('#ffffff')); p.set(x, 9, C('#e05a3a')); } p.ell(16, 8, 4, 2, C('#c8a070')); p.ball(15, 6, 2, 2, pal(['#a02a1a', '#e05a3a', '#ff9a6a'])); p.ball(18, 6, 1.5, 1.5, pal(['#2a8a2a', '#5ac04a', '#9ae07a']));
  p.vl(11, 4, 5, C('#f0e8d0')); p.set(11, 3, C('#ffd040')); p.vl(21, 4, 5, C('#f0e8d0')); p.set(21, 3, C('#ffd040')); }, [16, 4, 30, 'rgba(255,200,110,0.4)']);
m5S('m5_taburete', 12, 16, 6, 14, p => { const W_ = m5Wl; p.ell(6, 4, 5, 2, W_[2]); p.ell(6, 3, 4, 1.5, W_[3]); p.line(2, 14, 4, 5, W_[1]); p.line(10, 14, 8, 5, W_[1]); p.vl(6, 6, 8, W_[0]); p.hl(3, 10, 6, W_[1]); });
m5S('m5_banco', 32, 20, 8, 18, p => { const W_ = m5Wl; for (const y of [2, 5]) { p.rect(1, y, 30, 2, W_[2]); p.hl(1, y, 30, W_[3]); } p.rect(1, 10, 30, 3, W_[2]); p.hl(1, 10, 30, W_[3]);
  for (const x of [2, 27]) { p.vl(x, 1, 17, IRON[1]); p.vl(x + 1, 1, 17, IRON[2]); p.line(x, 13, x + (x < 10 ? -2 : 2), 17, IRON[1]); } });
m5S('m5_estufa', 16, 32, 8, 30, p => { const I = m5T('#2a2a32'); p.rect(6, 0, 4, 12, I[1]); p.vl(6, 0, 12, I[3]); p.rect(2, 12, 12, 14, I[1]); p.hl(1, 12, 14, I[3]); p.ell(8, 19, 4, 4, I[0]); p.ell(8, 19, 3, 3, C('#ff7a20')); p.ell(8, 20, 2, 1.5, C('#ffe060'));
  m5Leg(p, 2, 26, 4, I); m5Leg(p, 12, 26, 4, I); p.rect(0, 29, 6, 2, m5W[3]); p.rect(1, 27, 5, 2, m5W[2]); }, [8, 19, 46, 'rgba(255,140,40,0.55)']);

// ---------- plantas y flores ----------
m5S('m5_monstera', 18, 30, 9, 28, p => { const L = m5Leaf; for (const [x, y, rx] of [[5, 8, 5], [13, 6, 5], [9, 3, 4], [4, 15, 4], [14, 14, 4]]) { p.ell(x, y, rx, rx * 0.7, L[1]); p.ell(x - 1, y - 1, rx - 1.5, rx * 0.5, L[2]); p.line(x - rx + 1, y, x + rx - 1, y, L[0]); p.set(x, y - 1, L[3]); }
  p.vl(9, 10, 12, L[0]); m5Pot(p, 4, 21, 10, 8, m5T('#e8e0d0')); });
m5S('m5_cactus', 14, 22, 7, 20, p => { const L = pal(['#1e5a2a', '#2e7a3a', '#4aa04a', '#8ad07a']); p.rect(5, 2, 4, 13, L[2]); p.vl(5, 2, 13, L[3]); p.vl(8, 2, 13, L[1]); p.rect(1, 6, 3, 5, L[2]); p.rect(2, 10, 3, 2, L[2]); p.rect(10, 4, 3, 6, L[2]); p.rect(9, 9, 2, 2, L[2]);
  p.set(6, 1, C('#ff6aa0')); p.set(7, 1, C('#ffb0d0')); for (const [x, y] of [[6, 5], [7, 9], [2, 7], [11, 6]]) p.set(x, y, C('#f0f0d0')); m5Pot(p, 3, 15, 8, 6, m5T('#c86a3a')); });
m5S('m5_helecho', 18, 24, 9, 22, p => { const L = m5Leaf; for (let i = 0; i < 9; i++) { const a = Math.PI * (0.1 + i * 0.1), x2 = 9 + Math.cos(a) * 8 * (i % 2 ? 1 : 0.8), y2 = 13 - Math.sin(a) * 11; p.line(9, 14, x2, y2, L[1 + (i % 3)]); p.line(9, 13, x2, y2 + 1, L[1]); }
  m5Pot(p, 4, 15, 10, 8, m5T('#5a8ad0')); });
m5S('m5_girasoles', 16, 30, 8, 28, p => { p.line(8, 18, 4, 8, m5Leaf[1]); p.line(8, 18, 12, 6, m5Leaf[1]); p.vl(8, 6, 12, m5Leaf[2]); p.ell(6, 13, 2, 1, m5Leaf[2]);
  for (const [x, y] of [[4, 7], [12, 5], [8, 3]]) { p.ell(x, y, 3, 3, C('#ffc820')); p.ell(x, y, 1.5, 1.5, C('#6a3a10')); p.set(x - 1, y - 2, C('#fff0a0')); } p.rect(4, 18, 8, 10, C('#4a7ac8')); p.hl(3, 18, 10, C('#7aa8e8')); p.hl(5, 27, 6, C('#2a4a8a')); p.hl(5, 22, 6, C('#ffffff')); });
m5S('m5_rosas', 16, 28, 8, 26, p => { for (const x of [5, 8, 11]) p.line(8, 18, x, 8, m5Leaf[1]); p.ell(4, 13, 2, 1, m5Leaf[2]); p.ell(12, 12, 2, 1, m5Leaf[2]);
  for (const [x, y] of [[5, 7], [8, 4], [11, 7], [7, 9], [10, 10]]) p.ball(x, y, 2, 2, pal(['#7a0a1a', '#c01a2e', '#ff4a5a', '#ffa0a8'])); p.poly([[5, 17], [11, 17], [12, 26], [4, 26]], C('#e8f0ff')); p.vl(6, 18, 7, C('#ffffff')); p.hl(4, 26, 8, C('#9ab0c8')); });
m5S('m5_flores', 16, 22, 8, 20, p => { for (const [x, y, c] of [[4, 6, '#ff6aa0'], [8, 3, '#ffd040'], [12, 6, '#9a6aff'], [6, 9, '#ffffff'], [10, 9, '#ff8a4a']]) { p.line(8, 13, x, y, m5Leaf[1]); p.ball(x, y, 1.8, 1.8, m5T(c)); p.set(x, y, C('#ffe080')); }
  p.poly([[3, 12], [13, 12], [11, 21], [5, 21]], C('#d05a9a')); p.hl(3, 12, 11, C('#ff9ad0')); p.hl(5, 16, 6, C('#ffd0f0')); });
m5S('m5_bonsai_c', 20, 22, 10, 20, p => { const B = pal(['#3a1e10', '#5a3420', '#7a4c29']); p.line(10, 16, 7, 9, B[1]); p.line(10, 16, 13, 8, B[1]); p.line(9, 16, 9, 11, B[2]);
  for (const [x, y, r] of [[6, 7, 4], [14, 6, 4], [10, 4, 4]]) p.ball(x, y, r, r * 0.75, pal(['#b03a6a', '#e86a9a', '#ffa0c8', '#ffe0f0'])); p.rect(3, 16, 14, 4, C('#3a6a8a')); p.hl(2, 16, 16, C('#5a9ac8')); p.hl(4, 19, 12, C('#1a3a5a')); });

// ---------- luces ----------
m5S('m5_lamp_pie', 14, 38, 7, 36, p => { p.vl(7, 10, 25, IRON[3]); p.vl(6, 10, 25, IRON[2]); p.ell(7, 36, 5, 1.5, IRON[2]); p.poly([[2, 11], [12, 11], [10, 2], [4, 2]], C('#f0e0b0')); p.hl(2, 11, 11, C('#c8a870')); p.vl(5, 3, 8, C('#fff4d8')); }, [7, 8, 56, 'rgba(255,215,140,0.5)']);
m5S('m5_candelabro', 16, 26, 8, 24, p => { p.vl(8, 6, 16, GOLD[3]); p.line(3, 8, 8, 13, GOLD[3]); p.line(13, 8, 8, 13, GOLD[3]); p.ell(8, 23, 5, 1.5, GOLD[2]);
  for (const x of [3, 8, 13]) { p.rect(x - 1, 3, 2, 5, C('#f8f0e0')); p.set(x - 1, 1, C('#ffd040')); p.set(x - 1, 2, C('#ff8a20')); } }, [8, 3, 50, 'rgba(255,190,90,0.55)']);
m5S('m5_farol_papel', 14, 30, 7, 28, p => { p.vl(7, 0, 4, IRON[2]); p.ball(7, 12, 6, 8, pal(['#a02020', '#d03a2a', '#ff6a4a', '#ffc0a0'])); for (const y of [7, 12, 17]) p.hl(2, y, 11, C('#8a1a1a')); p.rect(4, 3, 7, 2, OUTL); p.rect(4, 20, 7, 2, OUTL); p.vl(7, 22, 6, C('#ffd040')); }, [7, 12, 46, 'rgba(255,120,80,0.5)']);
m5S('m5_lucesarbol', 20, 36, 10, 34, p => { const L = pal(['#0e3a1e', '#1a5a2a', '#2e7a3a', '#5aa04a']); for (let i = 0; i < 4; i++) { const y = 4 + i * 7, w = 3 + i * 2.5; p.poly([[10, y - 3], [10 + w, y + 6], [10 - w, y + 6]], L[1 + (i % 2)]); }
  for (const [x, y, c] of [[9, 6, '#ff4a4a'], [12, 11, '#ffd040'], [6, 14, '#4ac0ff'], [13, 18, '#ff6aff'], [7, 21, '#ffd040'], [15, 24, '#ff4a4a'], [5, 27, '#4ac0ff'], [11, 26, '#ffffff']]) p.set(x, y, C(c));
  p.poly([[10, 0], [11, 2], [9, 2]], C('#ffe060')); p.rect(8, 31, 4, 3, m5W[2]); p.rect(6, 33, 8, 2, C('#c83a3a')); }, [10, 16, 50, 'rgba(255,220,140,0.45)']);
m5S('m5_fuente', 18, 28, 9, 26, p => { const S = m5T('#9a9aa8'); p.ell(9, 22, 9, 4, S[1]); p.ell(9, 21, 8, 3, C('#5ab0e0')); p.ell(8, 20, 5, 1.5, C('#a0e0ff')); p.rect(7, 8, 4, 12, S[2]); p.vl(7, 8, 12, S[3]); p.ell(9, 8, 5, 2, S[2]); p.ell(9, 7, 4, 1.2, C('#5ab0e0'));
  for (const x of [4, 14]) p.line(9, 4, x, 12, C('#c0ecff')); p.vl(9, 2, 4, C('#e0f8ff')); }, [9, 14, 28, 'rgba(140,210,255,0.35)']);

// ---------- alfombras, cuadros y pared ----------
m5S('m5_alf_redonda', 32, 22, 16, 16, p => { p.ell(16, 11, 16, 10, C('#2a6a5a')); p.ell(16, 11, 13, 8, C('#e8d8a0')); p.ell(16, 11, 10, 6, C('#3a8a7a')); p.ell(16, 11, 5, 3, C('#e8d8a0')); for (let a = 0; a < 8; a++) p.set(16 + Math.cos(a * 0.785) * 11.5, 11 + Math.sin(a * 0.785) * 7, C('#c83a5a')); });
m5S('m5_alf_persa', 48, 30, 16, 22, p => { p.rect(0, 0, 48, 30, C('#5a1020')); p.rect(2, 2, 44, 26, C('#c8a050')); p.rect(4, 4, 40, 22, C('#8a1a2a')); p.poly([[24, 6], [36, 15], [24, 24], [12, 15]], C('#1a2a5a')); p.poly([[24, 9], [32, 15], [24, 21], [16, 15]], C('#e8c070'));
  p.ell(24, 15, 3, 2, C('#8a1a2a')); for (const [x, y] of [[7, 7], [40, 7], [7, 22], [40, 22]]) p.rect(x, y, 2, 2, C('#e8c070')); for (let x = 0; x < 48; x += 3) { p.set(x, 0, C('#f0e0c0')); p.set(x, 29, C('#f0e0c0')); } });
m5S('m5_alf_rayas', 48, 30, 16, 22, p => { const cs = ['#e8e0d0', '#3a6ac0', '#e8e0d0', '#e8a040', '#e8e0d0', '#c84a4a']; p.rect(0, 0, 48, 30, C('#2a2a3a')); for (let i = 0; i < 6; i++) p.rect(2, 2 + i * 4.4 | 0, 44, 5, C(cs[i])); });
m5S('m5_cojines', 30, 20, 15, 16, p => { for (const [x, y, c] of [[7, 11, '#e05a8a'], [16, 9, '#5a8ad0'], [24, 12, '#ffc040'], [13, 14, '#7ac05a']]) { const P = m5T(c); p.ell(x, y, 6, 4, P[1]); p.ell(x - 1, y - 1, 5, 3, P[2]); p.set(x - 2, y - 2, P[3]); p.set(x, y, P[0]); } });
function m5Frame(p, w, h, G_) { p.rect(0, 0, w, h, G_[2]); p.rect(1, 1, w - 2, h - 2, G_[4]); p.hl(1, h - 2, w - 2, G_[1]); p.vl(w - 2, 1, h - 2, G_[1]); }
m5S('m5_cuadro_mar', 30, 22, 15, 21, p => { m5Frame(p, 30, 22, GOLD); p.rect(3, 3, 24, 8, C('#f8b070')); p.rect(3, 6, 24, 3, C('#f88a8a')); p.ball(15, 11, 3, 3, pal(['#ff8a20', '#ffc040', '#fff0a0'])); p.rect(3, 11, 24, 8, C('#2a6ac0')); for (const [x, y] of [[5, 13], [14, 15], [21, 13], [9, 17]]) p.hl(x, y, 4, C('#9ad0ff')); p.poly([[19, 10], [21, 5], [23, 10]], C('#ffffff')); p.hl(18, 11, 6, C('#5a3420')); });
m5S('m5_cuadro_luna', 30, 22, 15, 21, p => { m5Frame(p, 30, 22, m5T('#7a7a8a').concat([C('#c8c8d8')])); p.rect(3, 3, 24, 16, C('#101a40')); p.ball(21, 7, 3, 3, pal(['#c8c0a0', '#f0e8c8', '#ffffff'])); for (const [x, y] of [[5, 5], [9, 8], [13, 4], [7, 11], [26, 12]]) p.set(x, y, C('#ffffd0'));
  p.poly([[3, 19], [9, 12], [14, 16], [20, 11], [27, 19]], C('#2a2a50')); p.poly([[17, 19], [20, 14], [23, 19]], C('#1a1a38')); });
m5S('m5_cuadro_flor', 26, 26, 13, 25, p => { m5Frame(p, 26, 26, m5Wd.concat([m5Wd[3]])); p.rect(3, 3, 20, 20, C('#e8dcc0')); p.rect(9, 14, 8, 8, C('#3a6ac0')); p.hl(8, 14, 10, C('#6a9ae8'));
  for (const [x, y, c] of [[9, 9, '#e03a4a'], [13, 7, '#ffd040'], [17, 10, '#ff8ac0'], [11, 12, '#ffffff'], [16, 13, '#9a5ad0']]) p.ball(x, y, 2, 2, m5T(c)); p.hl(3, 22, 20, C('#b8a888')); });
m5S('m5_tapiz', 22, 34, 11, 33, p => { p.hl(0, 0, 22, m5W[3]); p.rect(2, 1, 18, 28, C('#7a1a2a')); p.rect(3, 2, 16, 26, C('#a02a3a')); p.rect(4, 3, 14, 24, C('#7a1a2a'));
  const G_ = GOLD[4]; p.line(6, 22, 9, 10, G_); p.line(9, 10, 14, 8, G_); p.line(14, 8, 16, 12, G_); p.line(16, 12, 12, 14, G_); p.line(12, 14, 15, 20, G_); p.set(15, 9, C('#ff4a2a')); p.line(7, 12, 5, 7, G_); p.line(11, 12, 13, 5, G_);
  for (let x = 3; x < 20; x += 3) p.poly([[x, 29], [x + 3, 29], [x + 1.5, 32]], C('#a02a3a')); });
m5S('m5_mapa', 32, 22, 16, 21, p => { p.rect(0, 0, 32, 22, C('#c8a870')); p.rect(1, 1, 30, 20, C('#f0e0b8')); p.ell(9, 9, 6, 5, C('#8ac070')); p.ell(23, 12, 5, 6, C('#8ac070')); p.ell(17, 17, 3, 2, C('#8ac070')); p.rect(1, 1, 30, 1, C('#a08050'));
  for (let i = 0; i < 5; i++) p.set(11 + i * 2, 11 + (i % 2), C('#c83a3a')); p.line(26, 4, 26, 8, C('#5a3420')); p.line(24, 6, 28, 6, C('#5a3420')); p.set(20, 12, C('#e03a3a')); p.set(21, 13, C('#e03a3a')); p.set(20, 13, C('#e03a3a')); p.set(21, 12, C('#e03a3a')); });
m5S('m5_espadas', 30, 26, 15, 25, p => { p.poly([[15, 4], [24, 10], [24, 19], [15, 25], [6, 19], [6, 10]], C('#2a4a8a')); p.poly([[15, 7], [21, 11], [21, 18], [15, 22], [9, 18], [9, 11]], C('#c83a3a')); p.set(15, 14, GOLD[4]);
  for (const s of [1, -1]) { const x0 = s > 0 ? 3 : 27, x1 = s > 0 ? 26 : 4; p.line(x0, 2, x1, 23, IRON[4]); p.line(x0 + s, 2, x1 + s, 23, IRON[3]); p.line(x1 - 3 * s, 18, x1 + 2 * s, 21, GOLD[3]); } });

// ---------- decoración variada ----------
m5S('m5_acuario', 32, 28, 8, 26, p => { const W_ = m5Wd; p.rect(1, 2, 30, 16, C('#2a7ab0')); p.rect(2, 3, 28, 14, C('#5ab8e8')); p.hl(2, 3, 28, C('#a0e0ff')); p.rect(2, 14, 28, 3, C('#e8d8a0'));
  p.vl(7, 9, 6, m5Leaf[2]); p.vl(8, 7, 8, m5Leaf[1]); p.vl(24, 8, 7, m5Leaf[2]); p.ell(14, 8, 2, 1, C('#ff8a20')); p.set(16, 8, C('#ff8a20')); p.ell(21, 11, 2, 1, C('#ffd040')); p.set(19, 11, C('#ffd040')); p.set(12, 5, C('#e0f8ff')); p.set(13, 4, C('#e0f8ff'));
  p.rect(0, 1, 32, 2, IRON[2]); p.rect(1, 18, 30, 8, W_[2]); p.hl(1, 18, 30, W_[4]); p.vl(16, 19, 7, W_[1]); }, [16, 10, 34, 'rgba(120,200,255,0.4)']);
m5S('m5_pecera', 14, 18, 7, 16, p => { p.ell(7, 9, 6.5, 6, C('#7ac8f0')); p.ell(7, 5, 5, 1.5, C('#c8f0ff')); p.ell(7, 13, 4, 1.5, C('#e8d8a0')); p.ell(7, 9, 2, 1.2, C('#ff8a20')); p.set(5, 9, C('#ff8a20')); p.set(10, 6, C('#ffffff')); p.rect(3, 15, 8, 2, m5W[3]); });
m5S('m5_estatua_gato', 16, 28, 8, 26, p => { const S = m5T('#e8e0d0'); p.rect(2, 20, 12, 7, C('#6a6a76')); p.hl(2, 20, 12, C('#9a9aa6')); p.ball(8, 14, 4.5, 6, S); p.ball(8, 6, 3.5, 3.5, S); p.poly([[5, 4], [5, 0], [7, 3]], S[2]); p.poly([[11, 4], [11, 0], [9, 3]], S[2]);
  p.set(7, 6, OUTL); p.set(9, 6, OUTL); p.line(12, 18, 14, 12, S[1]); p.vl(12, 9, 4, S[1]); p.set(12, 8, S[2]); });
m5S('m5_jarron', 14, 24, 7, 22, p => { const W_ = m5T('#f4f4fa', 0.5), B = C('#2a4ab0'); p.ell(7, 15, 6, 7, W_[2]); p.rect(5, 2, 4, 6, W_[2]); p.hl(4, 2, 6, W_[3]); p.vl(3, 12, 6, W_[3]);
  for (const [x, y] of [[5, 12], [9, 14], [6, 17], [8, 10]]) { p.set(x, y, B); p.set(x + 1, y, B); p.set(x, y + 1, B); } p.hl(2, 9, 10, B); p.hl(3, 20, 8, B); p.hl(5, 4, 4, B); });
m5S('m5_libros', 16, 16, 8, 14, p => { const cs = ['#c83a3a', '#3a6ac0', '#3a8a5a', '#e8a040', '#7a3ac0']; let y = 13; cs.forEach((c, i) => { const P = m5T(c), w = 12 - (i % 2) * 2, x = 2 + (i % 3); p.rect(x, y, w, 2, P[2]); p.hl(x, y, w, P[3]); p.vl(x + w - 1, y, 2, C('#f0e8d0')); y -= 2; });
  p.rect(6, 1, 5, 2, C('#f0e8d0')); p.vl(10, 1, 2, C('#c83a3a')); });
m5S('m5_cesta', 16, 16, 8, 14, p => { const W_ = m5T('#c8a060'); p.poly([[1, 7], [15, 7], [13, 15], [3, 15]], W_[2]); for (let y = 8; y < 15; y += 2) p.hl(2, y, 12, W_[1]); for (let x = 3; x < 14; x += 3) p.vl(x, 8, 7, W_[3]);
  for (const [x, c] of [[4, '#e05a8a'], [8, '#5a8ad0'], [12, '#ffd040']]) { p.ball(x, 6, 2.5, 2.5, m5T(c)); p.set(x - 1, 5, C('#ffffff')); } p.line(12, 5, 15, 1, C('#c8c8d0')); p.line(13, 5, 16, 2, C('#c8c8d0')); });
m5S('m5_baul_viaje', 18, 18, 9, 16, p => { const B = m5T('#3a5a8a'); p.rect(1, 6, 16, 10, B[2]); p.rect(1, 3, 16, 4, B[3]); p.hl(1, 3, 16, C('#9ac0f0')); for (const x of [4, 13]) p.vl(x, 3, 13, m5W[3]); p.rect(8, 6, 2, 3, GOLD[4]);
  p.rect(3, 9, 4, 3, C('#e8e0c0')); p.rect(11, 11, 4, 3, C('#e05a5a')); p.hl(1, 15, 16, B[0]); });
m5S('m5_armadura_d', 16, 36, 8, 34, p => { const S = m5T('#a8acc0'); p.rect(4, 30, 8, 5, C('#5a5a66')); p.vl(5, 20, 10, S[1]); p.vl(10, 20, 10, S[1]); p.rect(4, 9, 8, 12, S[2]); p.vl(4, 9, 12, S[3]); p.ball(8, 5, 3.5, 4, S); p.hl(6, 5, 4, OUTL);
  p.rect(1, 9, 3, 9, S[1]); p.rect(12, 9, 3, 9, S[1]); p.set(8, 0, C('#c83a3a')); p.vl(8, 0, 2, C('#c83a3a')); p.rect(6, 12, 4, 4, C('#c83a3a')); p.vl(15, 4, 26, IRON[3]); p.poly([[14, 4], [15, 0], [16, 4]], IRON[4]); });
m5S('m5_pizarra', 30, 24, 15, 23, p => { p.rect(0, 0, 30, 20, m5W[3]); p.rect(2, 2, 26, 16, C('#1e3a2a')); p.line(5, 6, 12, 6, C('#e8e8e0')); p.line(5, 9, 15, 9, C('#e8e8e0')); p.line(18, 5, 24, 13, C('#ffd0e0')); p.line(24, 5, 18, 13, C('#ffd0e0')); p.line(5, 13, 10, 13, C('#a0d0ff'));
  p.rect(2, 18, 26, 2, m5W[2]); p.rect(20, 17, 3, 1, C('#ffffff')); p.vl(4, 20, 4, m5W[2]); p.vl(25, 20, 4, m5W[2]); });
m5S('m5_trofeo', 14, 22, 7, 20, p => { const G_ = GOLD; p.poly([[2, 2], [12, 2], [10, 9], [4, 9]], G_[3]); p.vl(3, 3, 5, G_[5]); p.line(1, 3, 1, 6, G_[2]); p.line(13, 3, 13, 6, G_[2]); p.rect(6, 9, 2, 4, G_[2]); p.rect(3, 13, 8, 2, G_[3]); p.rect(2, 15, 10, 5, m5Wd[2]); p.rect(4, 16, 6, 2, G_[4]); });
m5S('m5_maceta_hierbas', 30, 18, 8, 16, p => { const W_ = m5Wl; p.rect(0, 9, 30, 8, W_[2]); p.hl(0, 9, 30, W_[3]); p.hl(1, 16, 28, W_[0]); for (let x = 2; x < 28; x += 3) { const c = x % 2 ? m5Leaf[2] : m5Leaf[3]; p.line(x, 9, x - 1, 3 + (x % 4), c); p.line(x + 1, 9, x + 2, 4 + (x % 3), m5Leaf[1]); }
  p.set(6, 3, C('#c08aff')); p.set(17, 4, C('#ffffff')); p.set(24, 3, C('#c08aff')); });

// ---------- muebles que se veían iguales: sprites propios ----------
M5_SPR.flowers = M5_SPR.m5_flores;
m5S('of_of_secadero', 32, 30, 8, 28, p => { const W_ = m5Wl; m5Leg(p, 1, 2, 26, W_); m5Leg(p, 29, 2, 26, W_); p.hl(0, 3, 32, W_[3]); p.hl(0, 4, 32, W_[1]); p.hl(0, 14, 32, W_[3]);
  for (let x = 4; x < 29; x += 5) { const c = x % 2 ? m5Leaf : pal(['#5a4a10', '#8a7a2a', '#b8a848', '#e0d070']); p.vl(x, 5, 2, C('#c8a070')); p.ell(x, 9, 2, 3, c[1]); p.set(x - 1, 8, c[3]); p.vl(x + 2, 15, 2, C('#c8a070')); p.ell(x + 2, 19, 1.5, 2.5, c[2]); }
  p.rect(2, 24, 28, 3, W_[2]); p.ell(9, 24, 3, 1.5, C('#5ab04a')); p.ell(22, 24, 3, 1.5, C('#c8a070')); });
m5S('of_of_armero', 32, 28, 8, 26, p => { const W_ = m5Wd; p.rect(0, 2, 32, 3, W_[3]); p.rect(0, 20, 32, 6, W_[2]); p.hl(0, 20, 32, W_[4]); for (const x of [0, 30]) p.rect(x, 2, 2, 24, W_[2]);
  for (const [x, c] of [[5, '#a3a2ac'], [11, '#c8c8d0'], [17, '#a3a2ac']]) { p.vl(x, 4, 14, C(c)); p.vl(x + 1, 4, 14, uMul(C(c), 0.7)); p.hl(x - 2, 17, 6, GOLD[3]); p.rect(x, 18, 2, 3, C('#5a3420')); }
  p.vl(23, 1, 20, m5W[2]); p.poly([[21, 4], [23, 0], [25, 4]], IRON[4]); p.ell(27, 13, 3.5, 5, C('#c83a3a')); p.ell(27, 13, 2, 3, C('#a3a2ac')); });
m5S('of_of_cajas_fruta', 32, 24, 8, 22, p => { const W_ = m5Wl; for (const [x, y, c] of [[1, 12, '#e03a3a'], [16, 12, '#ff9a20'], [8, 2, '#5ac04a']]) { p.rect(x, y, 15, 10, W_[2]); p.hl(x, y, 15, W_[3]); p.hl(x, y + 5, 15, W_[1]); p.vl(x, y, 10, W_[1]); p.vl(x + 14, y, 10, W_[1]);
  for (let i = 0; i < 4; i++) p.ball(x + 3 + i * 3, y + 1, 1.8, 1.8, m5T(c)); } });
m5S('of_of_surf_a', 32, 34, 8, 32, p => { for (const [x, c, s] of [[6, '#ff6a4a', '#ffffff'], [16, '#3ac0e0', '#ffd040'], [26, '#ffd040', '#3a6ac0']]) { const P = m5T(c); p.ell(x, 16, 4, 15, P[2]); p.ell(x - 1, 14, 2, 11, P[3]); p.vl(x, 3, 26, C(s)); }
  p.rect(0, 30, 32, 3, m5W[2]); p.hl(0, 30, 32, m5W[4]); });
m5S('of_of_espantapajaros', 18, 34, 9, 32, p => { const W_ = m5Wl; p.vl(8, 10, 23, W_[1]); p.vl(9, 10, 23, W_[0]); p.hl(0, 13, 18, W_[2]); p.rect(4, 12, 10, 11, C('#c83a3a')); for (let y = 13; y < 23; y += 3) p.hl(4, y, 10, C('#8a1a1a')); p.vl(8, 12, 11, C('#e8c070'));
  p.ball(9, 7, 4, 4, pal(['#a08040', '#d0b060', '#f0d888'])); p.set(7, 7, OUTL); p.set(11, 7, OUTL); p.hl(8, 9, 3, OUTL); p.rect(3, 3, 12, 2, C('#8a6a2a')); p.rect(6, 0, 6, 3, C('#8a6a2a')); for (const x of [0, 17]) p.set(x, 14, C('#e8c070')); p.set(4, 23, C('#e8c070')); p.set(13, 23, C('#e8c070')); });
m5S('of_of_maniqui', 16, 34, 8, 32, p => { const S = m5T('#f0d8b8'), D = m5T('#5a8ad0'); p.vl(7, 24, 7, IRON[2]); p.vl(8, 24, 7, IRON[3]); p.ell(8, 32, 5, 1.5, IRON[2]); p.ball(8, 4, 3, 3.5, S);
  p.rect(5, 8, 6, 3, S[2]); p.poly([[3, 10], [13, 10], [12, 18], [14, 25], [2, 25], [4, 18]], D[2]); p.vl(4, 11, 13, D[3]); p.hl(4, 17, 8, D[1]); for (const y of [12, 15, 21]) p.set(8, y, C('#ffffff')); p.line(3, 11, 1, 18, S[2]); p.line(13, 11, 15, 18, S[2]); });
m5S('of_of_ancla', 18, 30, 9, 28, p => { const I = m5T('#424149'), G_ = GOLD; p.rect(2, 24, 14, 5, m5Wd[2]); p.hl(2, 24, 14, m5Wd[4]); p.vl(8, 3, 18, I[2]); p.vl(9, 3, 18, I[1]); p.hl(4, 6, 10, I[2]);
  p.ell(8.5, 2.5, 2, 2, G_[3]); p.ell(8.5, 2.5, 1, 1, OUTL); p.line(2, 15, 6, 21, I[2]); p.line(6, 21, 12, 21, I[2]); p.line(12, 21, 16, 15, I[2]); p.poly([[1, 14], [4, 15], [2, 17]], I[3]); p.poly([[17, 14], [14, 15], [16, 17]], I[3]); });

// ---------- catálogo: Mesa de trabajo ----------
// [clave, es, en, ancho (1 o 2), cat, coste, oro, plano (no choca)]
const M5_LIST = [
  ['sofa_v', 'Sofá verde', 'Green sofa', 2, 'mueble', [['log', 4]], 900], ['sofa_r', 'Sofá de terciopelo', 'Velvet sofa', 2, 'mueble', [['log', 4], ['tela_fina', 2]], 2200],
  ['sillon', 'Sillón orejero', 'Wingback armchair', 1, 'mueble', [['log', 3]], 700], ['mecedora', 'Mecedora', 'Rocking chair', 1, 'mueble', [['log', 4]], 650],
  ['litera', 'Litera', 'Bunk bed', 1, 'mueble', [['log', 8]], 1600], ['camagato', 'Cama de mascota', 'Pet bed', 1, 'mueble', [['log', 1]], 350],
  ['piano', 'Piano de cola', 'Grand piano', 2, 'mueble', [['log4', 6], ['ore2', 2]], 9000], ['arpa', 'Arpa dorada', 'Golden harp', 1, 'mueble', [['log', 3], ['ore3', 2]], 4500],
  ['gramofono', 'Gramófono', 'Gramophone', 1, 'deco', [['log', 2], ['ore1', 2]], 2400], ['radio', 'Radio antigua', 'Vintage radio', 1, 'deco', [['log', 2]], 900],
  ['reloj', 'Reloj de pie', 'Grandfather clock', 1, 'mueble', [['log', 6], ['ore1', 1]], 2600], ['globo', 'Globo terráqueo', 'Globe', 1, 'deco', [['log', 2]], 1100],
  ['telescopio', 'Telescopio', 'Telescope', 1, 'deco', [['log', 3], ['ore2', 2]], 3200], ['caballete', 'Caballete de pintor', "Painter's easel", 1, 'deco', [['log', 3]], 800],
  ['escritorio', 'Escritorio de estudio', 'Study desk', 2, 'mueble', [['log', 5]], 1200], ['maquina', 'Máquina de coser', 'Sewing machine', 1, 'mueble', [['ore1', 3], ['log', 2]], 1800],
  ['perchero', 'Perchero', 'Coat rack', 1, 'mueble', [['log', 2]], 300], ['cocina', 'Cocina de hierro', 'Iron stove', 1, 'mueble', [['ore1', 4], ['piedra', 2]], 1500],
  ['nevera', 'Nevera', 'Fridge', 1, 'mueble', [['ore2', 3]], 2500], ['fregadero', 'Fregadero', 'Kitchen sink', 1, 'mueble', [['piedra', 3], ['log', 2]], 900],
  ['banera', 'Bañera con patas', 'Clawfoot bathtub', 2, 'mueble', [['piedra', 6], ['ore1', 2]], 3500], ['tocador', 'Tocador con espejo', 'Vanity with mirror', 1, 'mueble', [['log', 3], ['piedra', 1]], 1800],
  ['comoda', 'Cómoda', 'Chest of drawers', 1, 'mueble', [['log', 4]], 800], ['vajilla', 'Vitrina de vajilla', 'China cabinet', 2, 'mueble', [['log', 6], ['piedra', 2]], 2800],
  ['mesa_red', 'Mesa redonda', 'Round table', 1, 'mueble', [['log', 3]], 500], ['comedor', 'Mesa de comedor servida', 'Set dining table', 2, 'mueble', [['log', 6]], 2000],
  ['taburete', 'Taburete', 'Stool', 1, 'mueble', [['log', 1]], 120], ['banco', 'Banco de jardín', 'Garden bench', 2, 'mueble', [['log', 3], ['ore1', 1]], 700],
  ['estufa', 'Estufa de leña', 'Wood stove', 1, 'mueble', [['ore1', 4]], 1900],
  ['monstera', 'Monstera', 'Monstera plant', 1, 'deco', [], 450], ['cactus', 'Cactus en flor', 'Flowering cactus', 1, 'deco', [], 300], ['helecho', 'Helecho', 'Fern', 1, 'deco', [], 350],
  ['girasoles', 'Jarrón de girasoles', 'Vase of sunflowers', 1, 'deco', [], 500], ['rosas', 'Jarrón de rosas', 'Vase of roses', 1, 'deco', [], 650], ['bonsai_c', 'Bonsái de cerezo', 'Cherry bonsai', 1, 'deco', [['piedra', 1]], 1400],
  ['maceta_hierbas', 'Jardinera de hierbas', 'Herb planter', 2, 'deco', [['log', 2]], 500],
  ['lamp_pie', 'Lámpara de pie', 'Floor lamp', 1, 'deco', [['ore1', 1]], 600], ['candelabro', 'Candelabro', 'Candelabra', 1, 'deco', [['ore1', 1]], 900], ['farol_papel', 'Farol de papel', 'Paper lantern', 1, 'deco', [], 450],
  ['lucesarbol', 'Árbol de luces', 'Tree of lights', 1, 'deco', [['log', 2]], 1500], ['fuente', 'Fuente de interior', 'Indoor fountain', 1, 'deco', [['piedra', 6]], 2600],
  ['alf_redonda', 'Alfombra redonda', 'Round rug', 1, 'deco', [], 400, 1], ['alf_persa', 'Alfombra persa', 'Persian rug', 1, 'deco', [['tela_fina', 2]], 1600, 1], ['alf_rayas', 'Alfombra de rayas', 'Striped rug', 1, 'deco', [], 450, 1],
  ['cojines', 'Cojines de suelo', 'Floor cushions', 1, 'deco', [], 350, 1], ['cuadro_mar', 'Cuadro del atardecer', 'Sunset painting', 1, 'deco', [], 900, 1], ['cuadro_luna', 'Cuadro de la luna', 'Moon painting', 1, 'deco', [], 900, 1],
  ['cuadro_flor', 'Bodegón de flores', 'Flower still life', 1, 'deco', [], 800, 1], ['tapiz', 'Tapiz del dragón', 'Dragon tapestry', 1, 'deco', [['tela_fina', 2]], 1800, 1], ['mapa', 'Mapa del mundo', 'World map', 1, 'deco', [], 700, 1],
  ['espadas', 'Escudo con espadas', 'Shield and swords', 1, 'deco', [['ore2', 2]], 2200, 1],
  ['acuario', 'Acuario', 'Aquarium', 2, 'mueble', [['piedra', 4], ['log', 2]], 3800], ['pecera', 'Pecera', 'Fishbowl', 1, 'deco', [['piedra', 1]], 500], ['estatua_gato', 'Estatua del gato', 'Cat statue', 1, 'deco', [['piedra', 5]], 2000],
  ['jarron', 'Jarrón de porcelana', 'Porcelain vase', 1, 'deco', [['piedra', 2]], 1200], ['libros', 'Pila de libros', 'Stack of books', 1, 'deco', [], 200], ['cesta', 'Cesta de lana', 'Yarn basket', 1, 'deco', [], 250],
  ['baul_viaje', 'Baúl de viaje', 'Travel trunk', 1, 'mueble', [['log', 3]], 600], ['armadura_d', 'Armadura de adorno', 'Display armour', 1, 'deco', [['ore2', 4]], 4000], ['pizarra', 'Pizarra', 'Chalkboard', 1, 'deco', [['log', 2]], 400, 1],
  ['trofeo', 'Copa de campeón', "Champion's cup", 1, 'deco', [['ore3', 1]], 2500],
];
for (const [k0, es, en, w, cat, cost, gold, flat] of M5_LIST) { const k = 'm5_' + k0, tool = cost.some(c => /^ore|^piedra/.test(c[0])) && !cost.some(c => /^log/.test(c[0])) ? 'mineria' : 'tala';
  BK[k] = { n: L2(es, en), f: k, fp: w === 2 ? [[0, 0], [1, 0]] : [[0, 0]], cost, gold, tool, tier: 1, cat, L: 1, solid: flat ? false : undefined };
  if (k0 === 'litera') BK[k].fp = [[0, 0], [0, 1]];
  BK_KEYS.push(k); it('bk_' + k, { n: BK[k].n, t: 'mat', bk: k, stack: true, tier: 1, price: 5, icon: ['bk', k] }); }

// ---------- suelos nuevos ----------
const FL5 = {
  fl5_espiga: [L2('Parqué en espiga', 'Herringbone parquet'), ['#7a4a22', '#a06a38', '#c08a50', '#dcac72'], [['log', 2]], 40],
  fl5_cerezo: [L2('Tarima de cerezo', 'Cherry floorboards'), ['#5a2414', '#84381e', '#a8502c', '#c87048'], [['log', 2]], 60],
  fl5_marmol: [L2('Mármol blanco', 'White marble'), ['#a8a4b0', '#d8d4dc', '#eeeaf0', '#ffffff'], [['piedra', 2]], 120],
  fl5_ajedrez: [L2('Baldosa de ajedrez', 'Checkerboard tile'), ['#14141a', '#2a2a34', '#e8e4dc', '#ffffff'], [['piedra', 2]], 80],
  fl5_terracota: [L2('Terracota', 'Terracotta'), ['#7a3a1a', '#a85a30', '#c87a48', '#e0a070'], [['piedra', 2]], 50],
  fl5_pizarra: [L2('Losa de pizarra', 'Slate slab'), ['#22262e', '#363c46', '#4c5460', '#6a7480'], [['piedra', 2]], 50],
  fl5_mosaico: [L2('Mosaico azul', 'Blue mosaic'), ['#0e2a5a', '#1e4a9a', '#3a7ad0', '#e8e0c8'], [['piedra', 3]], 150],
  fl5_tatami: [L2('Tatami', 'Tatami'), ['#6a7a3a', '#9aa85a', '#bcc478', '#2a3a1a'], [['log', 1]], 90],
  fl5_cesped: [L2('Césped', 'Lawn'), ['#2a6a2a', '#3a8a34', '#56a844', '#8ad06a'], [], 30],
  fl5_arena: [L2('Arena de playa', 'Beach sand'), ['#b89a5a', '#d8bc7a', '#ead29a', '#fff0c8'], [], 30],
  fl5_rosa: [L2('Moqueta rosa', 'Pink carpet'), ['#a04a6a', '#d0709a', '#e898b8', '#ffd0e0'], [], 90],
  fl5_estrellas: [L2('Suelo estrellado', 'Starry floor'), ['#0a0a24', '#141840', '#22285a', '#fff4b0'], [['ore3', 1]], 400],
};
for (const k in FL5) { const [n, , cost, gold] = FL5[k]; BK[k] = { n, L: 0, cost, gold, tool: cost.some(c => c[0] === 'piedra' || /^ore/.test(c[0])) ? 'mineria' : 'tala', tier: 1, cat: 'suelo' };
  BK_KEYS.push(k); it('bk_' + k, { n, t: 'mat', bk: k, stack: true, tier: 1, price: 5, icon: ['bk', k] }); }
function fl5Draw(k, v) { const p = new Pix(16, 16), P = FL5[k][1].map(h => C(h)), h = (a, b, s) => hash2(a, b, s);
  switch (k) {
    case 'fl5_espiga': for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const col = x >> 3, lx = x & 7, t = y + (col ? lx : 7 - lx) + v * 2, m = t % 4; p.set(x, y, m === 0 ? P[1] : ((t >> 2) + col) % 2 ? P[2] : P[3]); } p.vl(7, 0, 16, P[0]); p.vl(15, 0, 16, P[0]); break;
    case 'fl5_cerezo': p.rect(0, 0, 16, 16, P[2]); for (let y = 0; y < 16; y += 4) { p.hl(0, y, 16, P[0]); p.hl(0, y + 1, 16, P[3]); const sx = ((y >> 2) * 7 + v * 5) % 16; p.vl(sx, y + 1, 3, P[0]); p.set((sx + 6) % 16, y + 2, P[1]); } break;
    case 'fl5_marmol': p.rect(0, 0, 16, 16, P[2]); p.line(0, 3 + v * 4, 7, 9, P[1]); p.line(7, 9, 16, 6 + v * 3, P[1]); p.line(4, 16, 9, 11, P[0]); p.set(12, 3, P[3]); p.set(3, 12, P[3]); p.hl(0, 0, 16, P[1]); p.vl(0, 0, 16, P[1]); break;
    case 'fl5_ajedrez': for (let y = 0; y < 16; y += 8) for (let x = 0; x < 16; x += 8) { const w = ((x + y) >> 3) % 2; p.rect(x, y, 8, 8, w ? P[1] : P[2]); p.set(x + 1, y + 1, w ? P[2] : P[3]); } break;
    case 'fl5_terracota': p.rect(0, 0, 16, 16, P[2]); p.hl(0, 0, 16, P[0]); p.hl(0, 8, 16, P[0]); p.vl(0, 0, 8, P[0]); p.vl(8, 8, 8, P[0]); p.hl(1, 1, 7, P[3]); p.hl(9, 9, 6, P[3]); p.set(5, 5, P[1]); p.set(12, 3, P[1]); p.set(3, 12, P[1]); break;
    case 'fl5_pizarra': p.rect(0, 0, 16, 16, P[2]); p.hl(0, 0, 16, P[0]); p.vl(0, 0, 16, P[0]); p.line(0, 9, 9, 7, P[0]); p.line(9, 7, 9, 16, P[0]); p.set(4, 3, P[3]); p.set(12, 12, P[3]); p.set(13, 4, P[1]); break;
    case 'fl5_mosaico': p.rect(0, 0, 16, 16, P[3]); for (let y = 0; y < 16; y += 4) for (let x = 0; x < 16; x += 4) p.rect(x + 1, y + 1, 3, 3, P[(Math.floor(h(x + v * 7, y, 41) * 3)) % 3]); break;
    case 'fl5_tatami': p.rect(0, 0, 16, 16, P[2]); for (let y = 1; y < 16; y += 2) p.hl(0, y, 16, P[1]); if (v) { p.rect(0, 0, 16, 2, P[3]); p.rect(0, 14, 16, 2, P[3]); } else { p.rect(0, 0, 2, 16, P[3]); p.rect(14, 0, 2, 16, P[3]); } break;
    case 'fl5_cesped': p.rect(0, 0, 16, 16, P[1]); for (let n = 0; n < 22; n++) { const x = Math.floor(h(n, v, 11) * 16), y = Math.floor(h(v, n, 12) * 16); p.set(x, y, n % 3 ? P[2] : P[3]); p.set(x, y + 1, P[0]); } break;
    case 'fl5_arena': p.rect(0, 0, 16, 16, P[2]); for (let n = 0; n < 18; n++) p.set(Math.floor(h(n, v, 21) * 16), Math.floor(h(v, n, 22) * 16), n % 2 ? P[1] : P[3]); if (v) { p.set(10, 11, C('#ffb0a0')); p.set(11, 11, C('#ffb0a0')); } break;
    case 'fl5_rosa': p.rect(0, 0, 16, 16, P[1]); for (let y = 1; y < 16; y += 3) for (let x = (y % 2); x < 16; x += 3) p.set(x, y, P[2]); p.set(7, 7, P[3]); p.set(8, 8, P[3]); p.set(7, 8, P[3]); p.set(8, 7, P[3]); break;
    case 'fl5_estrellas': p.rect(0, 0, 16, 16, P[1]); for (let n = 0; n < 7; n++) p.set(Math.floor(h(n, v, 31) * 16), Math.floor(h(v, n, 32) * 16), n < 2 ? P[3] : P[2]); p.set(v ? 4 : 11, v ? 11 : 4, P[3]); p.set(v ? 3 : 10, v ? 11 : 4, P[2]); p.set(v ? 5 : 12, v ? 11 : 4, P[2]); break;
  }
  return p.canvas(); }
hookAround('floorSpr', (next, k, v) => { if (!FL5[k]) return next(k, v); const key = k + v; return BFL[key] || (BFL[key] = fl5Draw(k, v)); });

// suelos de Decorar casa: se dibujan con la textura del suelo de construcción
const FL5_HOME = ['fl5_espiga', 'fl5_cerezo', 'fl5_marmol', 'fl5_ajedrez', 'fl5_terracota', 'fl5_mosaico', 'fl5_tatami', 'fl5_estrellas'];
for (const k of FL5_HOME) FLOORS.push([FL5[k][0], 'FLOOR', 'bf:' + k]);
// se dibuja una vez en un lienzo del tamaño del mapa (se rehace al cambiar el suelo o las construcciones)
hookAfter('homeFloorFx', (r, M, cx, cy) => { const cfg = homeCfg(M.homeBase), fl = cfg && FLOORS[cfg.floor || 0]; if (!fl || typeof fl[2] !== 'string' || fl[2].slice(0, 3) !== 'bf:') return; const k = fl[2].slice(3);
  const key = k + '|' + BLD.ver + '|' + (M.bfl ? M.bfl.length : 0) + '|' + M.w + 'x' + M.h; let C5 = M._fl5;
  if (!C5 || C5.key !== key) { const [cv, g] = XC(M.w * 16, M.h * 16), bf = M.bfl && M.bfl.length ? new Set(M.bfl.map(q => q.x + ',' + q.y)) : null;
    for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) { const i = M.I(x, y); if (!M.inMask[i] || M.ter[i] === T.IWALL || (bf && bf.has(x + ',' + y))) continue; g.drawImage(floorSpr(k, (x * 7 + y * 3) % 2), x * 16, y * 16); }
    C5 = M._fl5 = { key, cv }; }
  ctx.drawImage(C5.cv, -cx, -cy); });

if (typeof GSIS !== 'undefined') GSIS.unshift(['m5muebles', '🛋 ' + L2('Muebles y suelos nuevos', 'New furniture and floors'), () => [
  L2('En la Mesa de trabajo hay 61 muebles y decoraciones nuevos: sofás, sillón, mecedora, litera, piano de cola, arpa, gramófono, reloj de pie, telescopio, cocina, nevera, fregadero, bañera, tocador, vitrina de vajilla, acuario, plantas, lámparas con luz, alfombras, cuadros, tapiz y más.', 'The Workbench has 61 new furniture and decorations: sofas, armchair, rocking chair, bunk bed, grand piano, harp, gramophone, grandfather clock, telescope, stove, fridge, sink, bathtub, vanity, china cabinet, aquarium, plants, lamps that glow, rugs, paintings, tapestry and more.'),
  L2('12 suelos nuevos para construir (parqué en espiga, cerezo, mármol, ajedrez, terracota, pizarra, mosaico, tatami, césped, arena, moqueta rosa y suelo estrellado). 8 de ellos también se eligen en Decorar casa › Suelo.', '12 new floors to build (herringbone parquet, cherry, marble, checkerboard, terracotta, slate, mosaic, tatami, lawn, sand, pink carpet and starry floor). 8 of them can also be picked in Decorate house › Floor.')], () => null]);
