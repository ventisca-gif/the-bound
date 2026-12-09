// ================= 7.71 EL MAR HUNDIDO Y NEREA EN HD =================
// Pedido de Sergio: «los mares hundidos, esa ciudad hundida, sus casas, su textura de suelo, su agua». Las casas de Nerea ya
// salen en HD (estilos puerto y arxar de la 7.68) y el suelo con relieve y cáusticas (v771b); aquí se pintan a mano a doble
// resolución los objetos del fondo del mar (Nerea, el mar profundo y el archipiélago): algas que se mecen, corales con
// pólipos, anémonas que ondulan, coral luminoso, chimeneas con burbujas, rocas con percebes y la cuerda con su boya.
const A9M = { cor: [['#8a1a3a', '#d03a5a', '#ff7a9a'], ['#8a4a0a', '#e08a2a', '#ffb050'], ['#3a1a6a', '#7a3ab0', '#b07ae8']].map(a => a.map(A8K)) };
function a9mKelp(f) { const B = a8Buf(28, 88), G0 = A8K('#1a6a2a');
  for (const [bx, ph, h, w] of [[10, 0, 84, 5], [18, 1.7, 64, 4]]) { 
    for (let y = 87; y > 87 - h; y--) { const t = (87 - y) / h, x = bx + Math.sin(y * 0.11 + ph) * 2.2 * t + Math.sin(f / 4 * 6.283 + y * 0.05 + ph) * 3.2 * t * t, ww = w * (1 - t * 0.45);
      for (let xx = Math.floor(x - ww / 2); xx < x + ww / 2; xx++) { const u = (xx + 0.5 - (x - ww / 2)) / ww; B.px(xx, y, a8Sh(G0, (0.68 + 0.6 * Math.sin(Math.PI * u) - 0.25 * u) * (y % 9 === 0 ? 0.85 : 1))); }
      if (y % 11 === 0) { const s = (y / 11) % 2 ? 1 : -1; for (let k = 0; k < 9; k++) { const lx = x + s * (2 + k * 0.9), ly = y - k * 0.5 + Math.sin(k * 0.5) * 1.2; for (let j = -1; j <= 1; j++) B.px(lx, ly + j, a8Sh(G0, 1.15 - Math.abs(j) * 0.3 - k * 0.03)); } }
      if (y % 17 === 5) { B.ell(x, y, 2, 2, a8Sh(A8K('#8a7a2a'), 1)); B.px(x - 1, y - 1, A8K('#e8e090')); } } }
  return a8Done(B, '#04140a'); }
function a9mCoral(v) { const B = a8Buf(44, 44), [d, m, l] = A9M.cor[v % 3], sd = 520 + v;
  a8Sph(B, 22, 40, 16, 5, A8K('#5a5a6a'));
  const br = (x, y, a, len, w, dep) => { if (dep > 4) return; let cx = x, cy = y; for (let s = 0; s < len; s++) { cx += Math.cos(a); cy += Math.sin(a); a += (R7.h(s, dep, sd) - 0.5) * 0.3;
      for (let k = -w; k <= w; k++) B.px(cx + k * 0.6, cy, a8Sh(m, 0.8 + (k < 0 ? 0.35 : -0.1) * Math.abs(k) / Math.max(1, w) + R7.h(cx | 0, cy | 0, sd) * 0.15)); }
    if (dep >= 2) { B.ell(cx, cy, 2, 2, l); B.px(cx - 1, cy - 1, A8K('#fff0f4')); }
    br(cx, cy, a - 0.5, len * 0.7, Math.max(0, w - 1), dep + 1); br(cx, cy, a + 0.55, len * 0.66, Math.max(0, w - 1), dep + 1); };
  br(22, 38, -Math.PI / 2, 10, 2, 0); br(16, 38, -Math.PI / 2 - 0.6, 7, 1, 1); br(29, 38, -Math.PI / 2 + 0.6, 7, 1, 1);
  return a8Done(B, '#140410'); }
function a9mAnemone(f) { const B = a8Buf(36, 28), P = A8K('#c02a8a'), T = A8K('#ff6ac0');
  a8Sph(B, 18, 22, 11, 5, a8Sh(P, 0.75));
  for (let k = 0; k < 13; k++) { const a = -Math.PI + 0.15 + k * (Math.PI - 0.3) / 12; let x = 18 + Math.cos(a) * 6, y = 20 + Math.sin(a) * 2;
    for (let s = 0; s < 11; s++) { const ang = a + Math.sin(f / 4 * 6.283 + k * 0.7 + s * 0.3) * 0.28; x += Math.cos(ang) * 1; y += Math.sin(ang) * 1; B.px(x, y, a8Sh(T, 0.7 + s * 0.04)); B.px(x + 1, y, a8Sh(T, 0.55 + s * 0.03)); }
    B.px(x, y, A8K('#ffe0f4')); }
  B.ell(18, 20, 3, 1, A8K('#5a0a3a')); return a8Done(B, '#200416'); }
function a9mGCoral(f) { const B = a8Buf(32, 40), C1 = A8K('#1a6ac0'), C2 = A8K('#4ad0ff');
  a8Glow(B, 16, 18, 18, '#4ad0ff', 0.22 + (f % 2) * 0.08);
  for (let k = 0; k < 5; k++) { const x = 5 + k * 5.4, top = 8 + (k % 2) * 8 + (k === 2 ? -4 : 0); a8Cyl(B, x - 2, top, 4, 39 - top, C1);
    a8Sph(B, x, top, 3, 3, C2, (kk) => kk * (1.05 + 0.1 * ((f + k) % 2))); B.px(x - 1, top - 1, A8K('#f0ffff')); }
  a8Box(B, 2, 36, 28, 4, A8K('#2a3a4a')); return a8Done(B, '#02101e'); }
function a9mVent(f) { const B = a8Buf(44, 28), R = A8K('#3a3a44');
  a8Sph(B, 22, 18, 20, 9, R, (k, x, y) => k * (0.86 + a8vn(x, y, 541, 4) * 0.28));
  a8Sph(B, 22, 14, 9, 5, a8Sh(R, 1.05), (k, x, y) => k * (0.86 + a8vn(x, y, 542, 3) * 0.28));
  B.ell(22, 13, 5, 2, A8K('#0a0a10')); for (let x = 18; x < 27; x++) B.px(x, 12, A8K('#ff8a3a'), 0.35 + 0.15 * (f % 2));
  for (let i = 0; i < 3; i++) { const y = 11 - ((i * 4 + f * 3) % 11), x = 22 + Math.sin(i * 1.7 + y * 0.4) * 2; B.ell(x, y, 1, 1, A8K('#bfe8ff'), 0.7); B.px(x, y - 1, A8K('#ffffff'), 0.8); }
  for (let i = 0; i < 6; i++) B.px(7 + i * 6, 23 + (i % 2), A8K('#c8c0a0'));   // percebes
  return a8Done(B, '#08080e'); }
function a9mRope() { const B = a8Buf(28, 120), A = A8K('#c8a060');
  for (let y = 0; y < 104; y++) { const x = 14 + Math.sin(y * 0.15) * 2; for (let k = -1; k <= 1; k++) B.px(x + k, y, a8Sh(A, (k < 0 ? 1.2 : k > 0 ? 0.72 : 1) * (((y + k * 2) % 6) < 3 ? 1.05 : 0.8))); }
  a8Sph(B, 14, 108, 12, 10, A8K('#d03a3a'), (k, x, y) => Math.abs(y - 108) < 2 ? k * 1.2 + 0.2 : k);
  for (let x = 3; x < 26; x++) B.px(x, 107, A8K('#f4f0e8')); for (let x = 3; x < 26; x++) B.px(x, 108, A8K('#c8c0b0'));
  return a8Done(B, '#140804'); }
function a9mRock(v) { const B = a8Buf(52, 40), R = A8K('#42596a'), sd = 560 + v;
  a8Sph(B, 26, 24, 24, 15, R, (k, x, y) => k * (0.84 + a8vn(x, y, sd, 5) * 0.3)); a8Sph(B, 16 + v * 16, 17, 10, 8, a8Sh(R, 1.12), (k, x, y) => k * (0.86 + a8vn(x, y, sd + 1, 4) * 0.26));
  for (let i = 0; i < 30; i++) { const x = 6 + R7.h(i, 1, sd) * 40, y = 10 + R7.h(i, 2, sd) * 12; if (B.has(x | 0, y | 0)) B.px(x, y, A8K('#3a8a5a'), 0.85); }
  for (let i = 0; i < 5; i++) { const x = 10 + i * 8, y = 30 + (i % 2) * 2; B.ell(x, y, 1, 1, A8K('#d8d0b8')); }
  return a8Done(B, '#061016'); }
const a9mV = (o, n) => String(((o.tx | 0) * 5 + (o.ty | 0) * 11) % n);
A8_OBJ['furn:s_kelp'] = { n: 4, fps: 3, p: (o, s, f) => a9mKelp(f) };
for (let i = 0; i < 3; i++) A8_OBJ['furn:s_coral' + i] = { p: () => a9mCoral(i) };
A8_OBJ['furn:s_anemone'] = { n: 4, fps: 4, p: (o, s, f) => a9mAnemone(f) };
A8_OBJ['furn:s_gcoral'] = { n: 2, fps: 2, p: (o, s, f) => a9mGCoral(f) };
A8_OBJ['furn:s_vent'] = { n: 4, fps: 6, p: (o, s, f) => a9mVent(f) };
A8_OBJ['furn:s_rope'] = { p: () => a9mRope() };
for (let i = 0; i < 2; i++) A8_OBJ['furn:s_rockb' + i] = { p: () => a9mRock(i) };
