// ================= 7.71 EL CONTINENTE DEL VELO ROTO EN HD =================
// Pedido de Sergio: «velo roto sus edificios, sus estructuras, sus casas». Pintado a mano a doble resolución con el kit
// de la 7.68/7.69 (a8Buf, a8Cyl, a8Sph, a9Wall, a9Cone…): árboles muertos retorcidos (3 variantes), sauces con ramas
// colgantes, lápidas talladas (3), tumbas, faroles y velas con fuego verde animado, el campanario con la campana de
// bronce verdoso, el castillo de la Luna Sonriente, el portal del Velo con remolino y columnas de mármol.
// La Aldea de las Campanas Muertas no tenía casas: ahora tiene casas en ruinas (vr_casa) pintadas en HD.
// Mismo sistema que las aldeas (A8_OBJ): el sprite de siempre manda en medidas y colisión; el HD se pinta en ratos libres.
const A9V = { st: A8K('#57536e'), stD: A8K('#3a3650'), bk: A8K('#2e2638'), gr: A8K('#5aff8a'), grD: A8K('#1a8a4a'), mo: A8K('#4a5a3a'), wd: A8K('#4a3428'), br: A8K('#3e8a6a') };
const A9V_FIRE = ['#0a5a2a', '#1aa04a', '#5aff8a', '#b8ffcc', '#f0fff4'].map(a8rgb);
function a9vFire(B, cx, by, w, h, f, sd) { for (let y = Math.floor(by - h); y < by; y++) for (let x = Math.floor(cx - w / 2); x < cx + w / 2; x++) {
    const t = (by - y) / h, n = a8vn(x * 0.6, y * 0.5 + f * 2.7, sd || 61, 3), n2 = a8vn(x * 1.3, y * 0.9 + f * 4.1, (sd || 61) + 9, 2), wd = (1 - Math.pow(t, 1.15)) * (0.75 + 0.45 * n), dx = Math.abs(x + 0.5 - cx - (n2 - 0.5) * 2.4 * t) / (w / 2);
    if (dx >= wd) continue; const i = (1 - dx / wd) * (1 - t * 0.65) + (n2 - 0.5) * 0.3, ci = i > 0.8 ? 4 : i > 0.58 ? 3 : i > 0.36 ? 2 : i > 0.16 ? 1 : 0; B.px(x, y, A9V_FIRE[ci], ci === 0 ? 0.8 : 1); } }
// rama gruesa: discos con luz de luna por la izquierda
function a9vLimb(B, x0, y0, x1, y1, w0, w1, base) { const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
  for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, r = (w0 + (w1 - w0) * t) / 2;
    for (let yy = Math.floor(y - r); yy <= y + r; yy++) for (let xx = Math.floor(x - r); xx <= x + r; xx++) { const dx = (xx + 0.5 - x) / Math.max(0.6, r), dy = (yy + 0.5 - y) / Math.max(0.6, r); if (dx * dx + dy * dy > 1) continue;
      B.px(xx, yy, a8Sh(base, (0.78 - dx * 0.34 - dy * 0.08) * (0.92 + R7.h(xx >> 1, yy, 7) * 0.16))); } } }
function a9vTree(v) { const B = a8Buf(80, 108), sd = 300 + v * 17;
  const grow = (x, y, a, l, w, d) => { if (d > 5 || l < 3) return; const x1 = x + Math.cos(a) * l, y1 = y + Math.sin(a) * l; a9vLimb(B, x, y, x1, y1, w, w * 0.62, A9V.bk);
    const k = d < 2 ? 3 : 2; for (let i = 0; i < k; i++) { const s = (i - (k - 1) / 2) * 0.75 + (R7.h(d * 7 + i, v, sd) - 0.5) * 0.6; grow(x1, y1, a + s, l * (0.66 + R7.h(i, d, sd) * 0.14), w * 0.62, d + 1); }
    if (d >= 3 && R7.h(d, Math.round(x1), sd) < 0.35) for (let j = 0; j < 3 + (R7.h(j, d, sd) * 6 | 0); j++) B.px(x1 + (j % 2), y1 + j, a8Sh(A9V.mo, 1 - j * 0.06), 0.85); };
  // raíces y tronco retorcido
  for (const [dx, a] of [[-10, 2.7], [9, 0.4], [-4, 2.2], [5, 0.9]]) a9vLimb(B, 40 + dx * 0.3, 100, 40 + dx, 106, 6, 2, A9V.bk);
  let x = 40, y = 104; for (let s = 0; s < 4; s++) { const nx = 40 + Math.sin(s * 1.7 + v) * 4, ny = y - 12; a9vLimb(B, x, y, nx, ny, 12 - s * 1.3, 11 - s * 1.5, A9V.bk); x = nx; y = ny; }
  grow(x, y, -Math.PI / 2 - 0.5, 20, 7, 1); grow(x, y, -Math.PI / 2 + 0.55, 19, 7, 1); grow(x, y, -Math.PI / 2 + (v - 1) * 0.2, 16, 6, 2);
  // hueco y vetas de la corteza
  B.ell(41, 76, 3, 4, a8mul(A9V.bk, 0.35)); B.px(40, 74, A9V.gr, 0.6); B.px(42, 74, A9V.gr, 0.6);
  for (let i = 0; i < 9; i++) { const yy = 60 + i * 5, xx = 38 + Math.sin(i + v) * 3; B.px(xx, yy, a8mul(A9V.bk, 0.55)); B.px(xx, yy + 1, a8mul(A9V.bk, 0.55)); }
  return a8Done(B, '#0a0610'); }
function a9vWillow(v) { const B = a8Buf(80, 104), TL = A8K('#1e3a5e'), sd = 330 + v * 9;
  a9vLimb(B, 40, 102, 40, 52, 8, 6, A9V.bk); for (const [dx] of [[-8], [8]]) a9vLimb(B, 40, 98, 40 + dx, 103, 5, 2, A9V.bk);
  a8Sph(B, 40, 38, 30, 24, TL, (k, x, y) => k * (0.86 + a8vn(x, y, sd, 4) * 0.28));
  for (let i = 0; i < 26; i++) { const sx = 12 + i * 2.2 + (R7.h(i, 1, sd) - 0.5) * 2, top = 38 + Math.abs(sx - 40) * 0.25, len = 30 + R7.h(i, 2, sd) * 26; if (Math.abs(sx - 40) < 4 && i % 2) continue;
    for (let j = 0; j < len; j++) { const xx = sx + Math.sin(j * 0.16 + i) * 1.2 * (j / len), k = 0.62 + 0.4 * (1 - j / len) - (sx > 40 ? 0.12 : 0); B.px(xx, top + j, a8Sh(TL, k * (j % 7 === 0 ? 1.25 : 1))); } }
  for (let i = 0; i < 6; i++) B.px(18 + R7.h(i, 3, sd) * 44, 30 + R7.h(i, 4, sd) * 40, A9V.gr, 0.8);   // luciérnagas
  return a8Done(B, '#05080f'); }
function a9vStone(w, h, v, cross) { const B = a8Buf(w, h), S = A9V.st, cx = w / 2, r = w / 2 - 3, top = 4;
  B.fill(3, top, w - 6, h - 9, (lx, ly, X, Y) => { const dy = Y + 0.5 - (top + r); if (dy < 0 && Math.hypot(X + 0.5 - cx, dy) > r) return null; if (v === 2 && Y < top + r * 0.9 && X > cx + (Y - top) * 0.4 - 2) return null;
    let k = (X < cx - r + 3 ? 1.25 : X > cx + r - 3 ? 0.68 : 1) * (0.88 + a8vn(X, Y, 41 + v, 3) * 0.24); if (Y > h - 14 && a8vn(X, Y, 43, 4) > 0.55) return a8Sh(A9V.mo, k); return a8Sh(S, k); });
  if (cross) { const yy = top + 6; for (let y = yy; y < yy + 13; y++) { B.px(cx - 1, y, a8mul(S, 0.45)); B.px(cx, y, a8mul(S, 0.45)); B.px(cx + 1, y, a8Sh(S, 1.3)); } for (let x = cx - 5; x < cx + 5; x++) { B.px(x, yy + 4, a8mul(S, 0.45)); B.px(x, yy + 5, a8Sh(S, 1.3)); } }
  else for (let i = 0; i < 3; i++) for (let x = cx - 6; x < cx + 6; x++) if (R7.h(x, i, 44 + v) < 0.75) B.px(x, top + 7 + i * 4, a8mul(S, 0.5));
  for (let i = 0; i < 9; i++) B.px(cx + 3 + (i % 3) - (i >> 1), top + 10 + i * 2, a8mul(S, 0.4));   // grieta
  a8Box(B, 1, h - 7, w - 2, 5, A9V.stD); for (let i = 0; i < 5; i++) { const gx = 2 + R7.h(i, 5, 45 + v) * (w - 4); for (let j = 0; j < 3; j++) B.px(gx + (j - 1), h - 8 - (j === 1 ? 2 : 1), A8K('#3a4a2a')); }
  return a8Done(B, '#0c0a14'); }
function a9vLamp(f) { const B = a8Buf(20, 60), I = A8K('#2c2838');
  a8Box(B, 5, 54, 10, 5, I); a8Cyl(B, 8, 18, 4, 37, I); for (const y of [26, 40]) a8Box(B, 6, y, 8, 2, I);
  a8Box(B, 3, 4, 14, 2, I); a8Box(B, 4, 16, 12, 2, I); for (const x of [4, 9, 15]) B.rect(x, 6, 1, 10, I);
  B.rect(5, 6, 10, 10, a8mul(A9V.grD, 0.6)); a9vFire(B, 10, 15, 7, 10, f, 62); a8Glow(B, 10, 11, 10, '#5aff8a', 0.35);
  B.px(10, 2, I); B.px(9, 3, I); B.px(11, 3, I); return a8Done(B, '#05030a'); }
function a9vCandles(f) { const B = a8Buf(20, 44), W = A8K('#ddd4e6');
  a8Box(B, 1, 37, 18, 6, A9V.stD);
  for (const [x, h, s] of [[4, 18, 0], [10, 26, 1], [15, 13, 2]]) { a8Cyl(B, x - 2, 38 - h, 5, h, W); for (let j = 0; j < 3; j++) B.rect(x - 2 + j * 2, 38 - h, 1, 2 + ((j + s) * 3) % 5, W); B.px(x, 37 - h, A8K('#20182a'));
    a9vFire(B, x + 0.5, 37 - h, 4, 8, f + s, 63 + s); a8Glow(B, x + 0.5, 32 - h, 6, '#5aff8a', 0.3); }
  return a8Done(B, '#05030a'); }
function a9vBell() { const B = a8Buf(96, 100), S = A9V.st, BZ = A9V.br;
  for (const x of [8, 78]) { a8Box(B, x - 3, 90, 16, 8, A9V.stD); B.fill(x, 14, 10, 78, (lx, ly, X, Y) => a8Sh(S, (lx < 2 ? 1.22 : lx > 7 ? 0.7 : 1) * ((Y % 12) === 0 ? 0.6 : 0.9 + R7.h(lx >> 2, Y / 12 | 0, 51) * 0.2))); }
  a8Wood(B, 2, 8, 92, 8, A9V.wd, false, 4, 52); a8Box(B, 0, 4, 96, 5, A9V.stD);
  B.rect(47, 16, 2, 12, A8K('#8a7650'));
  a8Sph(B, 48, 50, 22, 24, BZ, (k, x, y, nx, ny) => y < 34 ? (Math.abs(nx) > 0.62 ? null : k) : y > 70 ? null : Math.abs(nx) > 0.62 + (y - 34) / 60 ? null : k * (0.9 + a8vn(x, y, 53, 3) * 0.2));
  a8Box(B, 24, 70, 48, 4, a8Sh(BZ, 0.9)); for (let x = 30; x < 66; x += 6) B.px(x, 44, A8K('#c8ffe0'), 0.7);
  a8Sph(B, 48, 78, 5, 5, a8Sh(BZ, 0.7)); a8Glow(B, 48, 60, 30, '#5aff8a', 0.12);
  return a8Done(B, '#05030a'); }
function* a9vCastleG() { const B = a8Buf(240, 220), S = A8K('#2c2c52'), RF = A8K('#1e1c3a'), GL = ['#c0ffd0', '#1a8a4a'];
  yield* a9Wall(B, 20, 100, 200, 118, S, { bw: 16, bh: 10, sd: 71, shade: X => X < 26 ? 1.2 : X > 212 ? 0.7 : 1, moss: 190 });
  for (let x = 20; x < 220; x += 14) a8Box(B, x, 92, 9, 9, S);
  for (const [cx, top, r, rh] of [[30, 40, 16, 40], [210, 40, 16, 40], [120, 14, 20, 52], [76, 60, 13, 30], [164, 60, 13, 30]]) {
    const sh = a9CylShade(cx, r); yield* a9Wall(B, cx - r, top, 2 * r, 218 - top - (cx === 120 ? 0 : 0), S, { bw: 14, bh: 9, sd: 72 + cx, shade: X => sh(X), xm: a9CylMap(cx, r) });
    yield* a9Cone(B, cx, top, r + 5, rh, RF, 73 + cx); for (let k = 0; k < 3; k++) { const wy = top + 18 + k * 34; if (wy + 14 < 200) a9Win(B, cx - 4, wy, 8, 13, A8K('#3a3a5e'), GL); } }
  // portón con rastrillo y medialunas
  for (let Y = 160; Y < 218; Y++) for (let X = 104; X < 136; X++) if (a9InArch(X, Y, 104, 160, 32, 58)) B.px(X, Y, (X - 104) % 6 === 2 || (Y - 160) % 7 === 3 ? A8K('#3a3446') : A8K('#06040c'));
  for (const x of [88, 148]) { a8Glow(B, x, 150, 7, '#5aff8a', 0.4); B.ell(x, 150, 4, 4, A8K('#f0d070')); B.ell(x + 2, 149, 3, 4, S); }
  yield; return a8Done(B, '#04030a'); }
function a9vPortal(f) { const B = a8Buf(68, 92), S = A9V.st, cx = 34, t = f / 4 * Math.PI * 2;
  for (let Y = 4; Y < 90; Y++) for (let X = 2; X < 66; X++) { if (!a9InArch(X, Y, 2, 4, 64, 86) || a9InArch(X, Y, 12, 14, 44, 76)) continue; const seg = Math.floor(Math.atan2(Y - 36, X - cx) * 3) + (Y > 36 ? Math.floor(Y / 9) : 0);
    B.px(X, Y, R7.h(seg, 1, 81) < 0.08 || ((Y > 36) && Y % 9 === 0) ? a8mul(S, 0.5) : a8Sh(S, (X < 10 ? 1.2 : X > 58 ? 0.7 : 1) * (0.86 + R7.h(seg, 2, 81) * 0.24))); }
  for (let Y = 14; Y < 90; Y++) for (let X = 12; X < 56; X++) { if (!a9InArch(X, Y, 12, 14, 44, 76)) continue; const nx = (X + 0.5 - cx) / 22, ny = (Y + 0.5 - 52) / 38, r = Math.hypot(nx, ny), th = Math.atan2(ny, nx);
    const sw = Math.sin(th * 3 - r * 8 + t * 2) * 0.5 + 0.5; let c = a8mix(A8K('#e0ffe8'), A8K('#1aa04a'), Math.min(1, r * 1.2)); c = a8mix(c, A8K('#0a3a2a'), Math.max(0, r - 0.6) * sw * 1.5); B.px(X, Y, c); }
  for (let k = 0; k < 6; k++) { const y = 20 + k * 12, on = (k + f) % 3 === 0; for (const x of [7, 60]) { B.px(x, y, on ? A8K('#c0ffd0') : A9V.gr); B.px(x, y + 1, A9V.grD); } }
  a8Glow(B, cx, 52, 34, '#5aff8a', 0.18); return a8Done(B, '#05030a'); }
function a9vColumn() { const B = a8Buf(36, 92), M = A8K('#cfc6b4');
  a8Box(B, 2, 82, 32, 9, a8Sh(M, 0.85)); a8Box(B, 5, 76, 26, 6, M);
  a8Cyl(B, 8, 16, 20, 60, M, (k, lx) => k * (lx % 4 === 0 ? 0.78 : lx % 4 === 1 ? 1.08 : 1));
  for (let i = 0; i < 6; i++) B.px(10 + R7.h(i, 1, 91) * 16, 30 + R7.h(i, 2, 91) * 40, a8mul(M, 0.6));
  a8Box(B, 4, 10, 28, 6, M); a8Box(B, 1, 4, 34, 6, a8Sh(M, 1.05)); for (const x of [3, 31]) a8Sph(B, x, 13, 3, 3, M);
  return a8Done(B, '#2a2620'); }
// casa en ruinas de la Aldea de las Campanas Muertas (64×64 → 128×128)
function* a9vHouseG(v) { const B = a8Buf(128, 128), ST = A8K('#4c4860'), PL = A8K('#6a6276'), WD = A8K('#3e2e26'), RF = A8K('#2a2438'), sd = 400 + v * 11;
  yield* a9Wall(B, 10, 70, 108, 56, ST, { bw: 14, bh: 9, sd, shade: X => X < 16 ? 1.2 : X > 112 ? 0.72 : 1, moss: 104 });
  // piso de arriba: yeso viejo con vigas
  B.fill(14, 44, 100, 28, (lx, ly, X, Y) => { const beam = lx % 24 < 4 || ly < 3; const k = (0.86 + a8vn(X, Y, sd + 1, 5) * 0.26) * (X > 104 ? 0.75 : 1); return beam ? a8Sh(WD, k * (lx % 24 === 0 ? 1.2 : 1)) : a8Sh(PL, k * (a8vn(X, Y, sd + 2, 9) > 0.7 ? 0.8 : 1)); });
  yield;
  // tejado hundido con un agujero
  a8Poly(B, [[4, 46], [64, 6], [124, 46]], (X, Y) => { const hole = v % 2 === 0 && Math.hypot(X - 84, Y - 30) < 9 + a8vn(X, Y, sd, 3) * 4; if (hole) return Y > 34 ? a8mul(RF, 0.3) : null;
    const row = Math.floor(Y / 5), lx = (X + (row % 2) * 4) % 8; return a8Sh(RF, (X < 64 ? 1.1 : 0.78) * (Y % 5 === 0 ? 0.6 : 1) * (lx === 0 ? 0.75 : 0.9 + R7.h(X >> 3, row, sd) * 0.2)); });
  for (let x = 4; x < 124; x++) B.px(x, 6 + Math.abs(x - 64) * 0.67 + 0.5, a8Sh(WD, 1.1));
  if (v % 2 === 0) for (const [x0, y0, x1, y1] of [[78, 24, 92, 40], [86, 22, 80, 40]]) B.line(x0, y0, x1, y1, a8mul(WD, 0.8), 2);
  // chimenea torcida
  B.fill(90, 12, 10, 22, (lx, ly, X, Y) => a8Sh(ST, (lx < 2 ? 1.2 : lx > 7 ? 0.7 : 1) * (Y % 6 === 0 ? 0.6 : 0.95)));
  // puerta y ventanas tapiadas con luz verde
  for (let Y = 92; Y < 126; Y++) for (let X = 54; X < 74; X++) if (a9InArch(X, Y, 54, 92, 20, 34)) B.px(X, Y, a8Sh(WD, (X - 54) % 5 === 0 ? 0.6 : 0.9 + R7.h(X, 1, sd) * 0.15));
  B.px(70, 110, A8K('#c8b070')); B.px(70, 111, A8K('#8a7650'));
  for (const [x, y] of [[24, 52], [86, 52], [22, 92], [92, 92]]) { B.rect(x, y, 16, 14, a8mul(A9V.grD, 0.55)); a8Glow(B, x + 8, y + 7, 10, '#5aff8a', 0.25);
    for (const [a, b] of [[0, 3], [0, 9]]) a8Wood(B, x - 2, y + b + a, 20, 3, WD, false, 3, sd + y); a8Box(B, x - 2, y + 14, 20, 2, ST); }
  // telarañas y campanita colgada
  for (let i = 0; i < 7; i++) { B.px(14 + i, 72 + i, A8K('#c8c8d8'), 0.5); B.px(14, 72 + i * 1.5, A8K('#c8c8d8'), 0.4); }
  B.rect(46, 78, 1, 8, A8K('#8a7650')); a8Sph(B, 46, 89, 3, 3, A9V.br);
  yield; return a8Done(B, '#06040c'); }
// --- registro ---
const a9vVar = (o, n) => String(((o.tx | 0) * 7 + (o.ty | 0) * 13) % n);
A8_OBJ['furn:vr_arbol'] = { n: 1, fps: 1, v: o => a9vVar(o, 3), p: o => a9vTree(+a9vVar(o, 3)) };
A8_OBJ['furn:vr_sauce'] = { n: 1, fps: 1, v: o => a9vVar(o, 2), p: o => a9vWillow(+a9vVar(o, 2)) };
A8_OBJ['furn:vr_lapida'] = { n: 1, fps: 1, v: o => a9vVar(o, 3), p: o => a9vStone(28, 40, +a9vVar(o, 3), a9vVar(o, 3) !== '1') };
A8_OBJ.grave = { n: 1, fps: 1, v: o => a9vVar(o, 2), p: o => a9vStone(24, 32, +a9vVar(o, 2) * 2, a9vVar(o, 2) === '0') };
A8_OBJ['furn:vr_farol'] = { n: 3, fps: 7, p: (o, s, f) => a9vLamp(f) };
A8_OBJ['furn:vr_vela'] = { n: 3, fps: 7, p: (o, s, f) => a9vCandles(f) };
A8_OBJ['furn:vr_campana'] = { p: () => a9vBell() };
A8_OBJ['furn:vr_castillo'] = { g: () => a9vCastleG() };
A8_OBJ['furn:vr_portal'] = { n: 4, fps: 6, p: (o, s, f) => a9vPortal(f) };
A8_OBJ.pillar = { p: () => a9vColumn() };
A8_OBJ['furn:vr_casa'] = { n: 1, fps: 1, v: o => a9vVar(o, 3), p: o => a9vHouseG(+a9vVar(o, 3)) };
// sprite normal (1×) de la casa: el HD reducido a la mitad (así coinciden siempre)
const A9V_HOUSE1 = {};
hookAround('genFurn2', (next, kind) => { if (kind !== 'vr_casa') return next(kind); if (!A9V_HOUSE1.c) { const it = a9vHouseG(0); let r; while (!(r = it.next()).done); const h = r.value, c = mkCanvas(64, 64), g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.drawImage(h, 0, 0, 64, 64); A9V_HOUSE1.c = c; }
  return { c: A9V_HOUSE1.c, ax: 32, ay: 62 }; });
// casas en la Aldea de las Campanas Muertas (sitios libres, lejos de los campamentos y del camino)
hookAfter('makeVelo', M => { try { if (!M || M._vrCasas) return; M._vrCasas = 1; const Z = VR_ZONES[1], R = new RNG(SEED + 7711); let n = 0;
  const ok = (x, y) => { for (let dy = -3; dy <= 1; dy++) for (let dx = -3; dx <= 3; dx++) { const i = M.I(x + dx, y + dy); if (i < 0 || M.objAt[i] >= 0 || M.ter[i] === T.VOID || M.ter[i] === T.WATER || M.ter[i] === T.COBBLE) return false; }
    if (M.camps.some(c => Math.abs(c.x - x) < 6 && Math.abs(c.y - y) < 5) || (M.bossAt || []).some(b => Math.abs(b.x - x) < 7 && Math.abs(b.y - y) < 6)) return false;
    return !G.ents.some(e => e.map === M.id && Math.abs(e.x / 16 - x) < 4 && Math.abs(e.y / 16 - y) < 4); };
  for (let t = 0; t < 400 && n < 8; t++) { const x = Z.c[0] + R.int(-Z.r[0] + 6, Z.r[0] - 6), y = Z.c[1] + R.int(-Z.r[1] + 6, Z.r[1] - 4); if (!ok(x, y)) continue;
    addObj(M, 'furn', x, y, { f: 'vr_casa', fp: [[-1, 0], [0, 0], [1, 0], [-1, -1], [0, -1], [1, -1]] }); n++; }
  M.chunks = new Map(); } catch (e) { errOnce('vr casas', e); } });
