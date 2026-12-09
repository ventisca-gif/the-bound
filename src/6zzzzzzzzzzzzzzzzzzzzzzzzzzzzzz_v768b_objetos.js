// ================= 7.68 OBJETOS HD de las aldeas y del mundo =================
// Mismo sistema que las casas (v768): cada objeto conserva su sprite (medidas, colisión, luces) y se le cuelga
// el dibujo a 2× (A8_OBJ). Los animados (fuentes, fogatas, braseros, forja, estandartes, piedras de viaje,
// faro) tienen fotogramas propios. Todo se pinta una vez, en ratos libres.
const A8K = h => a8rgb(h);
function a8Sh(b, k) { return k >= 1 ? a8mix(b, [255, 250, 238], Math.min(1, (k - 1) * 1.3)) : a8mul(b, Math.max(0, k)); }
function a8Cyl(B, x, y, w, h, b, f) { B.fill(x, y, w, h, (lx, ly, X, Y) => { const u = (lx + 0.5) / w; let k = 0.6 + 0.56 * Math.pow(Math.sin(Math.PI * u), 0.7) - 0.22 * u; if (f) k = f(k, lx, ly, X, Y); return k == null ? null : a8Sh(b, k); }); }
function a8Sph(B, cx, cy, rx, ry, b, f) { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, q = nx * nx + ny * ny; if (q > 1) continue; const nz = Math.sqrt(1 - q);
    let k = 0.42 + 0.78 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.7 * nz); if (q > 0.86) k *= 0.82; if (f) k = f(k, x, y, nx, ny); if (k != null) B.px(x, y, a8Sh(b, k)); } }
function a8Box(B, x, y, w, h, b, f) { B.fill(x, y, w, h, (lx, ly, X, Y) => { let k = 1; if (ly === 0) k = 1.28; else if (ly === 1) k = 1.1; else if (ly === h - 1) k = 0.6; else if (ly === h - 2) k = 0.8; if (lx === 0) k *= 1.1; else if (lx === w - 1) k *= 0.72; if (f) k = f(k, lx, ly, X, Y); return k == null ? null : a8Sh(b, k); }); }
function a8Wood(B, x, y, w, h, b, vert, pw, sd, f) { pw = pw || 5; B.fill(x, y, w, h, (lx, ly, X, Y) => { const a = vert ? lx : ly, l = vert ? ly : lx, pi = Math.floor(a / pw), pa = a % pw;
    let k = 0.9 + R7.h(pi, 3, sd || 1) * 0.2 + (a8vn(vert ? X * 3 : X * 0.28, vert ? Y * 0.28 : Y * 3, (sd || 1) + pi, 3) - 0.5) * 0.24; if (pa === pw - 1) k = 0.52; else if (pa === 0) k += 0.14;
    if (R7.h(pi, Math.floor(l / 9), (sd || 1) + 7) < 0.05 && Math.abs((l % 9) - 4) < 2 && Math.abs(pa - pw / 2) < 1.5) k *= 0.7; if (f) k = f(k, lx, ly, X, Y); return k == null ? null : a8Sh(b, k); }); }
function a8Stone(B, x, y, w, h, b, bw, bh, sd, f) { bw = bw || 12; bh = bh || 7; const M = a8mul(b, 0.45); B.fill(x, y, w, h, (lx, ly, X, Y) => { const row = Math.floor(ly / bh), off = (row % 2) * (bw >> 1), bx = Math.floor((lx + off) / bw), bl = (lx + off) % bw, by = ly % bh;
    if (by === bh - 1 || bl === 0) return f ? (f(-1, lx, ly, X, Y) == null ? null : M) : M; let k = 0.86 + R7.h(bx, row, sd || 2) * 0.24 + (by === 0 ? 0.16 : by === bh - 2 ? -0.14 : 0) + (bl === 1 ? 0.07 : bl === bw - 1 ? -0.1 : 0) + (R7.h(X, Y, (sd || 2) + 1) - 0.5) * 0.07;
    if (f) k = f(k, lx, ly, X, Y); return k == null ? null : a8Sh(b, k); }); }
function a8Poly(B, pts, f) { let y0 = 1e9, y1 = -1e9; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) { const xs = [], yc = y + 0.5; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
    xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) { const c = f(x, y); if (c) B.px(x, y, c, c[3]); } } }
function a8Glow(B, cx, cy, r, col, a) { const c = A8K(col); for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) { const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / r; if (d < 1) B.px(x, y, c, a * (1 - d) * (1 - d)); } }
const A8_FIRE = ['#a8200e', '#e0501a', '#ff8a1e', '#ffc23a', '#fff0b0'].map(a8rgb);
function a8Fire(B, cx, by, w, h, f, sd) { for (let y = Math.floor(by - h); y < by; y++) for (let x = Math.floor(cx - w / 2); x < cx + w / 2; x++) {
    const t = (by - y) / h, n = a8vn(x * 0.55, y * 0.45 + f * 2.7, (sd || 51), 3), n2 = a8vn(x * 1.3, y * 0.9 + f * 4.1, (sd || 51) + 9, 2), wd = (1 - Math.pow(t, 1.2)) * (0.75 + 0.45 * n), dx = Math.abs(x + 0.5 - cx - (n2 - 0.5) * 3 * t) / (w / 2);
    if (dx >= wd) continue; const i = (1 - dx / wd) * (1 - t * 0.7) + (n2 - 0.5) * 0.3; const ci = i > 0.8 ? 4 : i > 0.58 ? 3 : i > 0.36 ? 2 : i > 0.16 ? 1 : 0; B.px(x, y, A8_FIRE[ci], ci === 0 ? 0.8 : 1); } }
function a8Done(B, col) { B.outline(col || '#24160f'); return B.canvas(); }
const A8W = { wd: A8K('#7a4c29'), wdD: A8K('#5a3620'), wdL: A8K('#9a6a3e'), ir: A8K('#46454e'), irD: A8K('#2a2930'), st: A8K('#9a9284'), stD: A8K('#6e675c'), gd: A8K('#d8a83a'), grn: A8K('#4a8a3a'), grnD: A8K('#2e6a2a') };
const A8_FLOW = ['#ff5a7a', '#ffd040', '#c070ff', '#ffffff', '#ff8a2a', '#7ad8ff'].map(a8rgb);
function a8Flowers(B, x0, y0, w, h, sd, n) { for (let i = 0; i < (n || w / 2.4); i++) { const x = x0 + R7.h(i, 1, sd) * w, y = y0 + R7.h(i, 2, sd) * h; B.line(x, y + 1, x + (R7.h(i, 3, sd) - 0.5) * 2, y + 5, A8W.grnD, 1); }
  for (let i = 0; i < (n || w / 2.4); i++) { const x = x0 + R7.h(i, 1, sd) * w, y = y0 + R7.h(i, 2, sd) * h, c = A8_FLOW[Math.floor(R7.h(i, 4, sd) * A8_FLOW.length)];
    B.ell(x + 1, y + 2, 2, 1, A8W.grn); B.rect(x, y, 2, 2, c); B.px(x - 1, y + 1, a8mul(c, 0.8)); B.px(x + 2, y + 1, a8mul(c, 0.8)); B.px(x, y - 1, a8mul(c, 0.85)); B.px(x, y, a8mix(c, [255, 255, 255], 0.55)); B.px(x + 1, y + 1, A8K('#ffe060')); } }

// ---------- calles de las aldeas ----------
A8_OBJ.fountain = { n: 3, fps: 6, p: (o, s, f) => { const B = a8Buf(88, 72), cx = 44, cy = 50, rx = 42, ry = 14;
  // pared frontal del pilón
  for (let x = cx - rx; x < cx + rx; x++) { const dx = (x + 0.5 - cx) / rx, ye = cy + ry * Math.sqrt(Math.max(0, 1 - dx * dx)); for (let y = Math.floor(cy); y < ye + 7; y++) { if (y < ye - 1) continue; const seg = Math.floor((Math.asin(dx) + 2) / 0.3), lyb = Math.floor(y - ye + 1);
      let k = 0.98 + R7.h(seg, 1, 3) * 0.16 - Math.abs(dx) * 0.2 - dx * 0.1; if ((Math.asin(dx) + 2) / 0.3 % 1 < 0.08) k = 0.55; if (lyb === 0) k = 1.25; if (lyb >= 6) k *= 0.7; B.px(x, y, a8Sh(A8W.st, k)); } }
  // borde
  for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x < cx + rx; x++) { const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, q = nx * nx + ny * ny; if (q > 1) continue;
    const qi = ((x + 0.5 - cx) / (rx - 6)) ** 2 + ((y + 0.5 - cy) / (ry - 3.5)) ** 2; if (qi <= 1) { const rr = Math.sqrt(qi), ph = (rr * 3 - f / 3) % 1; let c = a8mix(A8K('#7ad0f0'), A8K('#2a7ab8'), Math.min(1, 0.25 + rr * 0.6 + (ny < 0 ? 0.15 : -0.05)));
      if (ph < 0.12 && rr > 0.2) c = a8mix(c, [255, 255, 255], 0.35); if (R7.h(x, y, 40 + f) < 0.012) c = [255, 255, 255]; B.px(x, y, c); continue; }
    const ang = Math.atan2(ny, nx), seg = Math.floor((ang + 4) / 0.28); let k = 1.08 + R7.h(seg, 2, 3) * 0.14 + (ny < 0 ? -0.1 : 0.06) - nx * 0.06; if (((ang + 4) / 0.28) % 1 < 0.1) k = 0.62; if (qi < 1.25) k *= 0.8; B.px(x, y, a8Sh(A8W.st, k)); }
  // columna, taza y surtidores
  a8Cyl(B, 39, 20, 10, 32, A8W.st, (k, lx, ly) => ly % 8 === 7 ? k * 0.7 : k); a8Sph(B, cx, 26, 13, 4.5, A8W.st); B.ell(cx, 25, 10, 3, A8K('#5ab8e8')); B.ell(cx - 2, 24, 4, 1, A8K('#c8f0ff'));
  a8Cyl(B, 41, 12, 6, 13, A8W.st); a8Sph(B, cx, 11, 5, 3, A8W.st);
  for (let k = 0; k < 2; k++) for (let i = 0; i < 14; i++) { const t = ((i / 14) + f / 3 / 14 * 3) % 1, sx = k ? 1 : -1; B.px(cx + sx * t * 12, 9 - Math.sin(t * Math.PI) * 6 + t * 14, A8K('#c8f0ff'), 0.9); }
  for (const sx of [-1, 1]) for (let i = 0; i < 12; i++) { const t = ((i / 12) + f / 9) % 1; B.px(cx + sx * (13 + t * 8), 27 + t * t * 22, A8K('#a8e4ff'), 0.85); B.px(cx + sx * (13 + t * 8) + sx, 27 + t * t * 22, A8K('#ffffff'), 0.5); }
  return a8Done(B); } };
A8_OBJ.well = { p: () => { const B = a8Buf(52, 68), cx = 26;
  a8Stone(B, 6, 40, 40, 24, A8W.st, 10, 6, 5, (k, lx) => k < 0 ? k : k * (0.8 + 0.4 * Math.sin(Math.PI * (lx + 0.5) / 40) - 0.15 * lx / 40));
  for (let y = 34; y < 47; y++) for (let x = 6; x < 46; x++) { const q = ((x + 0.5 - cx) / 20) ** 2 + ((y + 0.5 - 40) / 6) ** 2; if (q > 1) continue; const qi = ((x + 0.5 - cx) / 15) ** 2 + ((y + 0.5 - 40.5) / 4) ** 2;
    B.px(x, y, qi <= 1 ? a8mix(A8K('#0e1a26'), A8K('#2a5a7a'), Math.max(0, (y - 38) / 5)) : a8Sh(A8W.st, 1.15 + (y < 40 ? -0.15 : 0.05))); }
  for (const x of [8, 40]) a8Wood(B, x, 12, 5, 30, A8W.wd, 1, 5, 4);
  a8Cyl(B, 9, 20, 34, 3, A8W.wdD, (k, lx, ly) => ly === 0 ? 1.3 : k); B.rect(44, 18, 2, 8, A8W.ir); B.rect(44, 25, 6, 2, A8W.ir);
  B.rect(cx - 1, 23, 1, 9, A8K('#c8a870')); a8Cyl(B, cx - 4, 31, 9, 7, A8W.wdL, (k, lx, ly) => ly === 2 ? 0.6 : k); B.rect(cx - 5, 31, 11, 1, A8W.ir);
  a8Poly(B, [[0, 15], [26, 1], [52, 15], [48, 17], [26, 5], [4, 17]], (x, y) => { const r = Math.floor((y - 1) / 3), lx = (x + (r % 2) * 3) % 6; let k = 0.9 + R7.h(Math.floor((x + (r % 2) * 3) / 6), r, 6) * 0.2 + (lx === 0 ? -0.3 : 0) + ((y - 1) % 3 === 0 ? 0.14 : 0); if (x > 26) k *= 0.82; return a8Sh(A8K('#a8442e'), k); });
  a8Poly(B, [[4, 17], [26, 5], [48, 17], [44, 17], [26, 8], [8, 17]], (x, y) => a8Sh(A8W.wdD, x < 26 ? 1 : 0.8));
  return a8Done(B); } };
A8_OBJ.bench = { p: () => { const B = a8Buf(44, 28);
  for (const x of [5, 37]) { B.fill(x, 4, 3, 22, (lx) => a8Sh(A8W.ir, lx === 0 ? 1.4 : lx === 2 ? 0.6 : 1)); B.rect(x - 1, 24, 5, 2, A8W.irD); }
  a8Wood(B, 2, 2, 40, 8, A8W.wdL, 0, 4, 8); a8Wood(B, 1, 12, 42, 7, A8W.wd, 0, 3, 9, (k, lx, ly) => ly === 0 ? k * 1.2 : k); B.rect(1, 19, 42, 1, A8W.wdD);
  for (const x of [5, 37]) { B.px(x + 1, 4, A8W.gd); B.px(x + 1, 14, A8W.gd); }
  return a8Done(B); } };
A8_OBJ.pot = { v: o => o.col, p: (o) => { const B = a8Buf(24, 28), T = A8K('#b8602e'), col = A8K(o.col || '#ff6080');
  a8Poly(B, [[5, 15], [19, 15], [17, 27], [7, 27]], (x, y) => { const u = (x - 5) / 14; return a8Sh(T, 0.66 + 0.56 * Math.sin(Math.PI * u) - 0.2 * u - (y > 24 ? 0.12 : 0)); });
  a8Box(B, 4, 13, 16, 4, T); B.rect(6, 19, 12, 1, a8mul(T, 0.78));
  a8Sph(B, 12, 10, 9, 6, A8W.grn, (k, x, y) => k * (0.86 + R7.h(x >> 1, y >> 1, 7) * 0.28));
  for (let i = 0; i < 6; i++) { const x = 5 + R7.h(i, 1, 9) * 14, y = 5 + R7.h(i, 2, 9) * 7; B.rect(x, y, 3, 3, a8mul(col, 0.8)); B.rect(x, y, 2, 2, col); B.px(x, y, a8mix(col, [255, 255, 255], 0.6)); B.px(x + 1, y + 1, A8K('#ffe060')); }
  return a8Done(B); } };
A8_OBJ.hay = { p: () => { const B = a8Buf(44, 36), H = A8K('#d8b04a');
  a8Sph(B, 22, 21, 20, 13, H, (k, x, y) => k * (0.82 + a8vn(x * 1.6, y * 0.35, 12, 3) * 0.3 + (R7.h(x, y, 13) < 0.08 ? 0.2 : 0)));
  for (let i = 0; i < 26; i++) { const x = 4 + R7.h(i, 1, 14) * 36, y = 10 + R7.h(i, 2, 14) * 20; B.line(x, y, x + (R7.h(i, 3, 14) - 0.5) * 6, y + 4, a8mix(H, [255, 240, 180], 0.5), 1, 0.7); }
  for (let x = 6; x < 38; x += 3) B.line(x, 32, x + (R7.h(x, 4, 14) - 0.5) * 4, 35, a8mul(H, 0.7), 1);
  return a8Done(B); } };
A8_OBJ.cart = { p: () => { const B = a8Buf(60, 44);
  B.line(46, 26, 59, 30, A8W.wdD, 2); B.line(46, 22, 59, 26, A8W.wd, 2);
  a8Sph(B, 27, 12, 21, 9, A8K('#d8b04a'), (k, x, y) => k * (0.82 + a8vn(x * 1.4, y * 0.4, 15, 3) * 0.3));
  a8Wood(B, 4, 14, 44, 14, A8W.wd, 0, 5, 16); B.rect(4, 14, 44, 2, A8W.wdL); for (const x of [4, 24, 45]) B.fill(x, 14, 3, 14, (lx) => a8Sh(A8W.wdD, lx === 0 ? 1.3 : 1));
  for (const wx of [15, 39]) { const cy = 33; for (let y = cy - 10; y <= cy + 10; y++) for (let x = wx - 10; x <= wx + 10; x++) { const d = Math.hypot(x + 0.5 - wx, y + 0.5 - cy); if (d > 10) continue;
      if (d > 7.5) { B.px(x, y, a8Sh(A8W.wdD, 1.1 - (y - cy) / 20 + (d > 9.2 ? -0.35 : 0))); continue; } const a = Math.atan2(y + 0.5 - cy, x + 0.5 - wx); if (Math.abs(((a / (Math.PI / 4)) % 1 + 1) % 1 - 0.5) > 0.36 || d < 2.5) B.px(x, y, a8Sh(A8W.wd, d < 2.5 ? 1.25 : 1)); }
    B.rect(wx - 1, cy - 1, 2, 2, A8W.ir); }
  return a8Done(B); } };
A8_OBJ.fence = { v: o => o.o, p: (o) => { if (o.o === 'h') { const B = a8Buf(32, 28); for (const x of [2, 24]) { a8Wood(B, x, 5, 6, 22, A8W.wd, 1, 6, 17); a8Poly(B, [[x, 5], [x + 3, 1], [x + 6, 5]], () => A8W.wdL); }
      a8Wood(B, 0, 9, 32, 4, A8W.wdL, 0, 4, 18, (k, lx, ly) => ly === 0 ? 1.3 : k); a8Wood(B, 0, 17, 32, 4, A8W.wd, 0, 4, 19, (k, lx, ly) => ly === 0 ? 1.25 : k); return a8Done(B); }
    const B = a8Buf(16, 44); a8Wood(B, 4, 3, 2, 34, A8W.wdD, 1, 2, 20); a8Wood(B, 6, 5, 6, 38, A8W.wd, 1, 6, 21); a8Poly(B, [[6, 5], [9, 1], [12, 5]], () => A8W.wdL); return a8Done(B); } };
A8_OBJ.barrel = { p: () => { const B = a8Buf(28, 32);
  for (let y = 6; y < 30; y++) { const t = (y - 6) / 24, bul = Math.sin(t * Math.PI) * 2.2, x0 = 4 - bul, x1 = 24 + bul; for (let x = Math.floor(x0); x < Math.ceil(x1); x++) { const u = (x + 0.5 - x0) / (x1 - x0), st = Math.floor(u * 7);
      let k = 0.6 + 0.56 * Math.pow(Math.sin(Math.PI * u), 0.7) - 0.22 * u + (R7.h(st, 1, 22) - 0.5) * 0.12; if ((u * 7) % 1 < 0.1) k *= 0.72; const hoop = Math.abs(y - 10) < 1.5 || Math.abs(y - 25) < 1.5;
      B.px(x, y, hoop ? a8Sh(A8W.ir, k * (Math.abs(y - 10) < 0.6 || Math.abs(y - 25) < 0.6 ? 1.3 : 1)) : a8Sh(A8W.wd, k)); } }
  B.ell(14, 6, 10, 4, a8mul(A8W.wd, 1.05)); B.ell(14, 6, 8, 3, a8Sh(A8W.wdL, 1.05)); for (let x = 7; x < 22; x += 3) B.rect(x, 4, 1, 5, a8mul(A8W.wd, 0.8)); B.ell(14, 6, 10, 4, A8W.ir, 0.0);
  return a8Done(B); } };
A8_OBJ.crate = { p: () => { const B = a8Buf(32, 32);
  a8Poly(B, [[3, 7], [8, 2], [30, 2], [29, 7]], (x, y) => a8Sh(A8W.wdL, 1.1 + ((x + y) % 6 === 0 ? -0.2 : 0)));
  a8Wood(B, 2, 8, 28, 22, A8W.wd, 0, 5, 23); for (const [x, y, w, h] of [[2, 8, 28, 3], [2, 27, 28, 3], [2, 8, 3, 22], [27, 8, 3, 22]]) a8Box(B, x, y, w, h, A8W.wdL);
  B.line(5, 27, 27, 11, A8W.wdL, 3); B.line(6, 28, 28, 12, A8W.wdD, 1);
  for (const [x, y] of [[3, 9], [28, 9], [3, 28], [28, 28]]) B.px(x, y, A8K('#c8c4b8'));
  return a8Done(B); } };
A8_OBJ.sack = { p: () => { const B = a8Buf(24, 24), S = A8K('#c0a070');
  a8Sph(B, 12, 15, 10, 8, S, (k, x, y) => k * (0.9 + ((x + y) % 3 === 0 ? -0.08 : 0) + ((x - y) % 4 === 0 ? 0.05 : 0)));
  a8Poly(B, [[8, 8], [16, 8], [14, 4], [10, 4]], (x, y) => a8Sh(S, x < 12 ? 1.1 : 0.85)); B.rect(8, 7, 8, 2, A8K('#7a5a30')); B.rect(9, 2, 2, 3, a8mul(S, 0.9)); B.rect(13, 2, 2, 3, a8mul(S, 0.8));
  return a8Done(B); } };
A8_OBJ.sign = { p: () => { const B = a8Buf(44, 52);
  a8Wood(B, 18, 8, 7, 44, A8W.wd, 1, 7, 24); B.rect(16, 48, 11, 4, A8W.stD);
  a8Poly(B, [[6, 6], [36, 6], [42, 11], [36, 17], [6, 17]], (x, y) => a8Sh(A8W.wdL, (y === 6 ? 1.3 : y >= 16 ? 0.65 : 0.95 + a8vn(x * 0.3, y * 3, 25, 3) * 0.15) * (x > 36 ? 0.9 : 1)));
  a8Poly(B, [[38, 21], [8, 21], [2, 26], [8, 31], [38, 31]], (x, y) => a8Sh(A8W.wd, (y === 21 ? 1.3 : y >= 30 ? 0.65 : 0.95 + a8vn(x * 0.3, y * 3, 26, 3) * 0.15)));
  for (const [y, x0] of [[11, 10], [26, 12]]) for (let x = x0; x < x0 + 22; x += 3) B.rect(x, y, 2, 1, A8W.wdD);
  for (const [x, y] of [[21, 11], [21, 26]]) B.rect(x, y, 2, 2, A8K('#c8c4b8'));
  return a8Done(B); } };
A8_OBJ.banner = { n: 2, fps: 2, v: o => o.col, p: (o, s, f) => { const B = a8Buf(32, 68), C_ = A8K(o.col || '#8a1626');
  a8Cyl(B, 4, 6, 4, 62, A8W.wdD); B.rect(2, 64, 8, 4, A8W.irD); a8Sph(B, 6, 4, 3, 3, A8W.gd); B.rect(3, 8, 24, 2, A8W.gd);
  for (let y = 10; y < 54; y++) for (let x = 8; x < 30; x++) { const w = Math.sin((x - 8) / 22 * Math.PI * 1.5 + f * Math.PI) * 1.6 * (x - 8) / 22, yy = y + Math.round(w); const tail = y > 46 && Math.abs(x - 19) < (y - 46) * 1.4; if (tail) continue;
    let k = 0.94 + Math.cos((x - 8) / 22 * Math.PI * 1.5 + f * Math.PI) * 0.14 * (x - 8) / 22; if (x === 8 || x === 29) k *= 0.8; let c = a8Sh(C_, k);
    const ex = x - 19, ey = y - 26; if ((Math.abs(ex) <= 1 && ey > -10 && ey < 12) || (Math.abs(ey + 3) <= 1 && Math.abs(ex) < 7)) c = a8Sh(A8K('#f0e6d0'), k); if (y < 13 || x === 9 || x === 28) c = a8Sh(A8W.gd, k * 0.9); B.px(x, yy, c); }
  return a8Done(B); } };
A8_OBJ.statue = { p: () => { const B = a8Buf(48, 92), S = A8K('#a8a8b0');
  a8Stone(B, 8, 66, 32, 24, A8W.st, 16, 8, 30); a8Box(B, 5, 62, 38, 5, A8W.st); a8Box(B, 6, 88, 36, 4, A8W.stD); B.rect(16, 74, 16, 7, a8mul(A8W.st, 0.75)); B.rect(17, 75, 14, 5, a8mul(A8W.st, 0.95)); for (let x = 18; x < 30; x += 3) B.rect(x, 77, 2, 1, A8W.stD);
  const sk = (k, lx, ly, X, Y) => k * (0.9 + R7.h(X >> 1, Y >> 1, 31) * 0.14);
  a8Cyl(B, 16, 46, 6, 17, S, sk); a8Cyl(B, 25, 46, 6, 17, S, sk); a8Poly(B, [[13, 26], [35, 26], [33, 48], [15, 48]], (x, y) => a8Sh(S, (0.7 + 0.5 * Math.sin(Math.PI * (x - 13) / 22) - 0.2 * (x - 13) / 22) * (y === 40 ? 0.7 : 1)));
  a8Sph(B, 24, 18, 7, 8, S, sk); B.rect(19, 18, 10, 2, a8mul(S, 0.4)); B.rect(23, 8, 2, 4, a8mul(S, 1.1));
  a8Sph(B, 13, 38, 7, 10, a8mul(S, 0.92), (k, x, y) => Math.abs(x + 0.5 - 13) < 1 || Math.abs(y + 0.5 - 37) < 1 ? k * 1.2 : k);
  a8Cyl(B, 37, 14, 3, 48, A8K('#c8ccd8')); B.rect(32, 40, 13, 3, a8mul(S, 0.85)); a8Sph(B, 38, 42, 3, 3, S);
  for (let i = 0; i < 18; i++) B.px(8 + R7.h(i, 1, 32) * 32, 66 + R7.h(i, 2, 32) * 24, A8K('#5a7a3a'), 0.7);
  return a8Done(B); } };
A8_OBJ.stall = { v: o => o.col, p: (o) => { const B = a8Buf(88, 80), C_ = A8K(o.col || '#c0302a'), CR = A8K('#f4ecdc');
  for (const x of [7, 77]) a8Cyl(B, x, 14, 5, 62, A8W.wd);
  a8Wood(B, 4, 46, 80, 30, A8W.wd, 1, 8, 33); a8Box(B, 2, 42, 84, 6, A8W.wdL); B.rect(4, 74, 80, 2, A8W.wdD);
  const fr = [['#d82a2a', 4], ['#ff9a1a', 4], ['#7ac83a', 5], ['#ffd040', 4], ['#a83ad8', 3]];
  for (let i = 0; i < 5; i++) { const bx = 8 + i * 15; a8Box(B, bx, 36, 13, 7, A8W.wdL); const [c, r] = fr[i]; for (let j = 0; j < 5; j++) a8Sph(B, bx + 2 + (j % 3) * 4 + (j > 2 ? 2 : 0), 34 - (j > 2 ? 3 : 0), r * 0.6 + 0.6, r * 0.6 + 0.6, A8K(c)); }
  for (let x = 0; x < 88; x++) { const st = Math.floor(x / 11) % 2, lx = x % 11, sc = Math.sqrt(Math.max(0, 1 - ((lx - 5) / 5.5) ** 2)) * 3.5;
    for (let y = 2; y < 22 + sc; y++) { const k = (y < 6 ? 1.12 : y < 17 ? 0.9 + (y - 6) * 0.012 : 1.02 - (y - 17) * 0.05) * (lx === 0 ? 0.85 : 1); B.px(x, y, a8Sh(st ? C_ : CR, k)); } }
  B.rect(0, 2, 88, 2, a8mul(C_, 0.7)); for (let y = 26; y < 30; y++) for (let x = 4; x < 84; x++) B.mul(x, y, 0.75);
  return a8Done(B); } };
A8_OBJ.nets = { p: () => { const B = a8Buf(52, 44), N = A8K('#e8dcc0');
  for (const x of [2, 46]) a8Wood(B, x, 2, 5, 42, A8W.wd, 1, 5, 34); a8Cyl(B, 0, 4, 52, 4, A8W.wdD, (k, lx, ly) => ly === 0 ? 1.3 : k);
  for (let y = 8; y < 40; y++) for (let x = 7; x < 46; x++) { const sag = Math.sin((x - 7) / 39 * Math.PI) * 4, yy = y - sag; if (((x + yy) % 5 < 0.9) || ((x - yy + 200) % 5 < 0.9)) B.px(x, y, a8Sh(N, 0.85 + (y / 40) * 0.2)); }
  for (const [x, y] of [[12, 12], [24, 15], [36, 12]]) { a8Sph(B, x, y, 2.5, 2, A8K('#e86a2a')); }
  a8Poly(B, [[20, 26], [30, 24], [33, 28], [30, 32], [20, 30], [16, 33], [16, 23]], (x, y) => a8Sh(A8K('#8ab0c8'), 1.15 - (y - 23) * 0.04)); B.px(29, 27, [20, 20, 20]);
  return a8Done(B); } };
A8_OBJ.campfire = { n: 4, fps: 8, p: (o, s, f) => { const B = a8Buf(36, 44);
  a8Glow(B, 18, 30, 17, '#ff9a3a', 0.3);
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, x = 18 + Math.cos(a) * 13, y = 37 + Math.sin(a) * 4.5; a8Sph(B, x, y, 3.4, 2.6, A8W.st); }
  B.line(7, 38, 29, 32, A8W.wdD, 3); B.line(8, 32, 28, 38, A8W.wd, 3); B.ell(18, 36, 6, 2, A8K('#ff6a1a'));
  a8Fire(B, 18, 37, 18, 30, f, 52 + 0);
  return a8Done(B); } };
A8_OBJ.totem = { p: () => { const B = a8Buf(32, 72), T = A8K('#8a5a32');
  a8Cyl(B, 9, 18, 14, 54, T, (k, lx, ly) => (ly % 18 === 17 ? 0.6 : k) * (0.92 + a8vn(lx * 3, ly * 0.3, 35, 3) * 0.16));
  const pal3 = ['#c83a2a', '#2a8a7a', '#e0b030'].map(a8rgb);
  for (let s = 0; s < 3; s++) { const y = 22 + s * 18, c = pal3[s]; B.rect(11, y, 4, 3, [20, 14, 10]); B.rect(17, y, 4, 3, [20, 14, 10]); B.px(12, y, [255, 255, 255]); B.px(18, y, [255, 255, 255]); B.rect(12, y + 7, 8, 2, c); B.rect(10, y - 3, 12, 2, a8mul(c, 0.9)); B.rect(14, y + 3, 4, 3, a8mul(T, 1.25)); }
  a8Sph(B, 16, 12, 8, 8, A8K('#ece4d0')); B.rect(12, 11, 3, 3, [30, 20, 14]); B.rect(17, 11, 3, 3, [30, 20, 14]); B.rect(14, 16, 4, 1, [60, 50, 40]);
  for (const sx of [-1, 1]) B.line(16 + sx * 7, 8, 16 + sx * 14, 1, A8K('#ece4d0'), 2);
  return a8Done(B); } };
A8_OBJ.tent = { v: o => o.col, p: (o) => { const B = a8Buf(72, 60), C_ = A8K(o.col || '#2a7a3a');
  a8Poly(B, [[36, 4], [70, 56], [2, 56]], (x, y) => { const t = (y - 4) / 52, half = t * 34, u = (x - (36 - half)) / Math.max(1, 2 * half); let k = 0.75 + 0.4 * (1 - u) + (Math.abs(x - 36) < 1 ? -0.2 : 0) + ((y - 4) % 12 === 0 ? -0.08 : 0); return a8Sh(C_, k); });
  a8Poly(B, [[36, 18], [46, 56], [26, 56]], (x, y) => a8mix(A8K('#120c08'), A8K('#3a2618'), (y - 18) / 50)); a8Poly(B, [[36, 18], [26, 56], [22, 56], [34, 22]], (x, y) => a8Sh(C_, 1.15)); a8Poly(B, [[36, 18], [46, 56], [50, 56], [38, 22]], (x, y) => a8Sh(C_, 0.7));
  B.rect(35, 0, 2, 6, A8W.wdD); B.rect(0, 55, 72, 2, a8mul(C_, 0.5)); B.line(2, 56, 0, 58, A8W.wdD, 1); B.line(70, 56, 72, 58, A8W.wdD, 1);
  return a8Done(B); } };
A8_OBJ.gatetower = { p: () => { const B = a8Buf(80, 144), S = A8K('#8e9098');
  a8Stone(B, 6, 22, 68, 116, S, 16, 10, 36, (k, lx) => k < 0 ? k : k * (lx < 6 ? 1.15 : lx > 60 ? 0.78 : 1)); a8Stone(B, 2, 130, 76, 14, A8W.stD, 19, 7, 37);
  for (let i = 0; i < 5; i++) { const x = 2 + i * 16; a8Stone(B, x, 6, 12, 18, S, 12, 9, 38 + i, (k, lx) => k < 0 ? k : k * (lx < 2 ? 1.2 : lx > 9 ? 0.8 : 1)); }
  a8Box(B, 2, 20, 76, 5, a8mul(S, 1.1));
  B.rect(32, 56, 16, 22, A8W.wdD); B.fill(34, 58, 12, 18, (lx, ly) => a8mix(A8K('#fff1b8'), A8K('#e88c3c'), ly / 18)); B.rect(39, 58, 2, 18, A8W.wdD); B.rect(34, 66, 12, 2, A8W.wdD); a8Box(B, 30, 78, 20, 3, A8W.st);
  B.rect(38, 100, 4, 16, [20, 18, 22]); B.rect(39, 101, 1, 14, [60, 56, 64]);
  for (let i = 0; i < 26; i++) B.px(8 + R7.h(i, 1, 39) * 64, 90 + R7.h(i, 2, 39) * 40, A8K('#5a7a3a'), 0.6);
  return a8Done(B); } };
A8_OBJ.waystone = { n: 2, fps: 1.5, p: (o, s, f) => { const B = a8Buf(44, 80), S = A8K('#4a5068'), R = A8K('#7af0ff');
  a8Box(B, 4, 66, 36, 12, A8W.st); a8Box(B, 8, 62, 28, 5, A8W.st);
  a8Poly(B, [[14, 62], [30, 62], [27, 12], [22, 2], [17, 12]], (x, y) => { const t = (y - 2) / 60, half = 3 + t * 5, u = (x - (22 - half)) / (2 * half); return a8Sh(S, 0.65 + 0.6 * (1 - u) - (y < 12 ? 0.05 : 0)); });
  const gl = f ? 1 : 0.6; a8Glow(B, 22, 34, 18, '#7af0ff', 0.2 * gl);
  for (let i = 0; i < 6; i++) { const y = 18 + i * 7, x = 20 + (i % 2) * 2; B.rect(x, y, 3, 1, R, gl); B.rect(x + 1, y + 1, 1, 3, R, gl); B.px(x + 1, y + 1, [255, 255, 255], gl); }
  return a8Done(B, '#141824'); } };
A8_OBJ.flowerbed = { v: o => o.v % 3, p: (o) => { const B = a8Buf(36, 24);
  a8Wood(B, 2, 12, 32, 10, A8W.wd, 0, 5, 40 + (o.v % 3)); a8Box(B, 1, 10, 34, 3, A8W.wdL); B.ell(18, 11, 15, 3, A8K('#3a2618'));
  a8Flowers(B, 4, 2, 28, 7, 41 + (o.v % 3), 13); return a8Done(B); } };
A8_OBJ.anchor = { p: () => { const B = a8Buf(36, 40), I = A8K('#5a5c68');
  a8Cyl(B, 16, 6, 5, 28, I); B.fill(8, 10, 21, 4, (lx, ly) => a8Sh(I, ly === 0 ? 1.4 : 0.9)); for (let i = 0; i < 360; i += 6) { const a = i * Math.PI / 180; B.px(18.5 + Math.cos(a) * 3.5, 4 + Math.sin(a) * 3, a8Sh(I, 1.2 - Math.sin(a) * 0.4)); }
  for (let x = 3; x <= 33; x++) { const y = 33 - Math.sqrt(Math.max(0, 15.5 ** 2 - (x - 18.5) ** 2)) * 0.55; B.rect(x, y, 1, 3, a8Sh(I, 1.15 - (x - 3) / 40)); }
  a8Poly(B, [[1, 26], [7, 26], [3, 32]], () => a8Sh(I, 1.2)); a8Poly(B, [[29, 26], [35, 26], [33, 32]], () => a8Sh(I, 0.9));
  for (let i = 0; i < 14; i++) B.px(20 + Math.sin(i * 0.9) * 2, 8 + i * 1.6, A8K('#c8a870'));
  return a8Done(B); } };
A8_OBJ.brazier = { n: 3, fps: 8, v: o => o.lit === 0 ? 'off' : 'on', p: (o, s, f) => { const B = a8Buf(32, 48), I = A8K('#4a4950');
  for (const [x0, x1] of [[9, 4], [23, 28], [16, 16]]) B.line(x0, 26, x1, 46, a8Sh(I, x0 < 16 ? 1.25 : 0.85), 2);
  a8Poly(B, [[3, 20], [29, 20], [24, 29], [8, 29]], (x, y) => a8Sh(I, (0.7 + 0.6 * Math.sin(Math.PI * (x - 3) / 26) - 0.2 * (x - 3) / 26) * (y === 20 ? 1.3 : 1)));
  for (let x = 5; x < 28; x += 4) B.rect(x, 22, 1, 5, a8mul(I, 0.6));
  if (o.lit !== 0) { a8Glow(B, 16, 14, 15, '#ff9a3a', 0.28); B.ell(16, 20, 12, 2, A8K('#ff6a1a')); a8Fire(B, 16, 21, 20, 20, f, 53); }
  return a8Done(B); } };
A8_OBJ.rug = { v: o => o.v % 3, p: (o) => { const B = a8Buf(60, 28), P3 = [['#8a1a1a', '#e0a020', '#2a4a8a'], ['#2a4a8a', '#e8d8a8', '#8a1a1a'], ['#1a6a4a', '#e0a020', '#6a1a4a']][o.v % 3].map(a8rgb);
  a8Poly(B, [[4, 6], [56, 2], [56, 22], [4, 26]], (x, y) => { const u = (x - 4) / 52, top = 6 - u * 4, bot = 26 - u * 4, v = (y - top) / (bot - top); const bd = Math.min(u * 52, (1 - u) * 52, v * 20, (1 - v) * 20);
    let c = bd < 2 ? P3[2] : bd < 4 ? P3[1] : P3[0]; if (bd >= 4) { const px = Math.floor(u * 52), py = Math.floor(v * 20); if ((Math.abs((px % 10) - 5) + Math.abs(py - 10)) % 7 === 0) c = P3[1]; } return a8Sh(c, 0.95 + (R7.h(x, y, 42) - 0.5) * 0.1); });
  for (let y = 0; y < 21; y += 2) { B.rect(1, 7 + y - 0, 3, 1, A8K('#e8dcc0')); B.rect(56, 3 + y, 3, 1, A8K('#e8dcc0')); }
  return a8Done(B); } };
A8_OBJ.forge = { n: 3, fps: 6, p: (o, s, f) => { const B = a8Buf(56, 60), BR = A8K('#9a4634');
  a8Stone(B, 2, 20, 52, 38, BR, 10, 5, 43, (k, lx) => k < 0 ? k : k * (lx < 4 ? 1.15 : lx > 47 ? 0.78 : 1)); a8Box(B, 0, 18, 56, 4, A8W.st);
  a8Stone(B, 18, 2, 20, 18, BR, 10, 5, 44, (k, lx) => k < 0 ? k : k * (lx < 3 ? 1.15 : lx > 16 ? 0.8 : 1)); a8Box(B, 16, 0, 24, 3, A8W.stD);
  for (let y = 30; y < 54; y++) for (let x = 12; x < 44; x++) { const dy = y - 40, dx = x + 0.5 - 28; if (y < 40 && dx * dx + dy * dy * 1.4 > 256) continue; B.px(x, y, a8mix(A8K('#1a0806'), A8K('#5a1a0a'), (y - 30) / 24)); }
  a8Glow(B, 28, 46, 16, '#ff7a1a', 0.45); for (let i = 0; i < 14; i++) a8Sph(B, 16 + R7.h(i, 1, 45) * 24, 49 + R7.h(i, 2, 45) * 4, 2.4, 1.8, A8K(R7.h(i, f, 46) < 0.5 ? '#ff6a1a' : '#3a1a10'));
  a8Fire(B, 28, 50, 20, 16, f, 54); return a8Done(B); } };
A8_OBJ.anvil = { p: () => { const B = a8Buf(36, 24), I = A8K('#5d5c66');
  a8Wood(B, 10, 14, 16, 10, A8W.wd, 1, 4, 47); B.ell(18, 14, 8, 2, A8W.wdL);
  a8Poly(B, [[2, 3], [26, 3], [34, 5], [26, 9], [22, 9], [20, 14], [16, 14], [14, 9], [8, 9]], (x, y) => a8Sh(I, (y <= 4 ? 1.45 : y <= 6 ? 1.05 : 0.8) * (x > 26 ? 0.92 : 1)));
  return a8Done(B, '#141418'); } };
A8_OBJ['furn:horas_reloj'] = { p: () => { const B = a8Buf(52, 80), I = A8K('#3a3a44'), GD = A8W.gd;
  a8Cyl(B, 22, 40, 8, 36, I, (k, lx, ly) => ly % 10 === 0 ? k * 1.3 : k); a8Box(B, 16, 74, 20, 6, I); B.rect(18, 70, 16, 4, a8mul(I, 1.2));
  for (let i = 0; i < 4; i++) B.line(26, 44, 26 + (i < 2 ? -1 : 1) * (6 + (i % 2) * 4), 50 + (i % 2) * 6, a8Sh(I, 1.2), 1);
  const cx = 26, cy = 22, R = 19; for (let y = cy - R - 2; y <= cy + R + 2; y++) for (let x = cx - R - 2; x <= cx + R + 2; x++) { const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy); if (d > R + 2) continue;
    if (d > R - 2) { B.px(x, y, a8Sh(GD, 1.2 - (y - cy) / R * 0.4 + (d > R + 1 ? -0.3 : 0))); continue; } B.px(x, y, a8Sh(A8K('#f6f0e0'), 1.02 - d / R * 0.12 - (y - cy) / R * 0.04)); }
  for (let h = 0; h < 12; h++) { const a = h / 12 * Math.PI * 2, r0 = h % 3 === 0 ? 12.5 : 14.5; B.line(cx + Math.sin(a) * r0, cy - Math.cos(a) * r0, cx + Math.sin(a) * 16, cy - Math.cos(a) * 16, A8K('#2a2a3a'), h % 3 === 0 ? 2 : 1); }
  B.line(cx, cy, cx - 7, cy - 6, A8K('#1a1a2a'), 2); B.line(cx, cy, cx + 10, cy - 9, A8K('#1a1a2a'), 1); B.ell(cx, cy, 2, 2, GD);
  a8Poly(B, [[14, 4], [26, -2], [38, 4]], (x) => a8Sh(GD, x < 26 ? 1.2 : 0.85));
  return a8Done(B, '#141418'); } };
A8_OBJ['furn:workbench'] = { p: () => { const B = a8Buf(64, 48);
  for (const x of [4, 54]) a8Wood(B, x, 20, 6, 28, A8W.wd, 1, 6, 48); B.rect(4, 36, 56, 3, A8W.wdD);
  a8Wood(B, 0, 14, 64, 8, A8W.wdL, 0, 4, 49, (k, lx, ly) => ly === 0 ? 1.3 : k);
  a8Box(B, 6, 6, 12, 8, A8K('#5d5c66')); B.rect(9, 3, 6, 3, A8K('#7c7b86'));
  B.line(24, 12, 42, 10, A8K('#c8ccd8'), 3); for (let x = 25; x < 42; x += 2) B.px(x, 13 - (x - 24) / 9, A8K('#6a6a72')); B.rect(42, 8, 6, 5, A8W.wdD);
  B.line(50, 12, 58, 6, A8W.wd, 2); B.rect(56, 3, 6, 4, A8K('#7c7b86'));
  return a8Done(B); } };
A8_OBJ['furn:pv_tablon'] = { p: () => { const B = a8Buf(60, 76);
  for (const x of [6, 48]) a8Wood(B, x, 14, 6, 62, A8W.wd, 1, 6, 50);
  a8Wood(B, 4, 18, 52, 40, A8W.wdD, 0, 6, 51); B.fill(8, 22, 44, 32, (lx, ly, X, Y) => a8Sh(A8K('#b88a58'), 0.92 + R7.h(X, Y, 52) * 0.16));
  const P3 = ['#f6f0e0', '#fff4c0', '#e8f0ff', '#ffe0e0'].map(a8rgb);
  [[11, 25, 13, 16], [27, 24, 11, 12], [40, 26, 10, 14], [27, 38, 12, 13], [12, 43, 12, 9]].forEach(([x, y, w, h], i) => { B.rect(x + 1, y + 1, w, h, [0, 0, 0], 0.25); B.rect(x, y, w, h, P3[i % 4]); for (let yy = y + 3; yy < y + h - 2; yy += 2) B.rect(x + 2, yy, w - 4 - (yy % 3), 1, A8K('#8a8070')); B.ell(x + (w >> 1), y + 1, 1, 1, A8K(['#d82a2a', '#2a6ad8', '#2aa84a'][i % 3])); });
  a8Poly(B, [[0, 18], [30, 2], [60, 18], [54, 18], [30, 7], [6, 18]], (x, y) => a8Sh(A8K('#a8442e'), (x < 30 ? 1.1 : 0.82) * (((x + y) >> 1) % 4 === 0 ? 0.85 : 1)));
  return a8Done(B); } };
A8_OBJ['furn:ofi_hoguera'] = { n: 3, fps: 6, p: (o, s, f) => { const B = a8Buf(60, 60);
  a8Glow(B, 30, 46, 22, '#ff9a3a', 0.25);
  for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2, x = 30 + Math.cos(a) * 20, y = 50 + Math.sin(a) * 6; a8Sph(B, x, y, 4.5, 3.4, A8W.st); }
  B.line(14, 50, 46, 44, A8W.wdD, 3); B.line(14, 44, 46, 50, A8W.wd, 3); a8Fire(B, 30, 50, 22, 18, f, 55);
  for (const [x0, x1] of [[8, 20], [52, 40]]) B.line(x0, 56, x1, 8, A8W.irD, 2); B.line(30, 6, 30, 22, A8W.irD, 1);
  a8Sph(B, 30, 28, 13, 10, A8K('#2a2a30')); B.ell(30, 20, 11, 3, A8K('#3a3a44')); B.ell(30, 20, 9, 2, A8K('#c87a3a')); B.rect(17, 19, 26, 1, a8mul(A8K('#2a2a30'), 1.6));
  for (let i = 0; i < 3; i++) B.px(26 + i * 4, 16 - ((f + i) % 3) * 2, A8K('#f0e8d8'), 0.7);
  return a8Done(B); } };
A8_OBJ.lighthouse = { n: 2, fps: 1, p: (o, s, f) => { const B = a8Buf(68, 192), RD = A8K('#c8322a'), WH = A8K('#f2ece0');
  a8Stone(B, 8, 176, 52, 16, A8W.st, 13, 8, 56);
  for (let y = 46; y < 178; y++) { const t = (y - 46) / 132, hw = 15 + t * 9; for (let x = Math.round(34 - hw); x < Math.round(34 + hw); x++) { const u = (x + 0.5 - (34 - hw)) / (2 * hw), band = Math.floor((y - 46) / 22) % 2;
      let k = 0.6 + 0.56 * Math.pow(Math.sin(Math.PI * u), 0.7) - 0.22 * u; if ((y - 46) % 22 === 0) k *= 0.85; B.px(x, y, a8Sh(band ? WH : RD, k)); } }
  B.rect(29, 158, 10, 18, A8W.wdD); B.rect(30, 159, 8, 17, A8W.wd); for (const y of [80, 120]) { B.rect(31, y, 6, 8, A8K('#1a1a22')); B.rect(32, y + 1, 4, 6, A8K('#ffe08a')); }
  a8Box(B, 12, 42, 44, 5, A8K('#3a3a44')); for (let x = 13; x < 56; x += 4) B.rect(x, 36, 1, 6, A8K('#3a3a44')); B.rect(12, 35, 44, 2, A8K('#3a3a44'));
  B.rect(20, 18, 28, 20, A8K('#2a2a30')); B.fill(22, 20, 24, 16, (lx, ly) => a8mix(A8K('#fff8d0'), A8K(f ? '#ffd040' : '#ffb030'), Math.hypot(lx - 12, ly - 8) / 14)); for (const x of [29, 37]) B.rect(x, 20, 2, 16, A8K('#2a2a30'));
  if (f) a8Glow(B, 34, 28, 30, '#fff0a0', 0.35);
  a8Poly(B, [[16, 18], [34, 2], [52, 18]], (x) => a8Sh(RD, x < 34 ? 1.1 : 0.75)); a8Sph(B, 34, 3, 2.5, 2.5, A8W.gd);
  return a8Done(B); } };

// ---------- remasterizador HD para todo lo que no tiene pintor propio ----------
// Escala el sprite a 2× con bordes suaves (EPX), quita el contorno grueso, le da relieve con un campo de distancias
// (rocas abombadas, hojas en racimos, objetos con bisel) y luz de arriba a la izquierda; respeta lo que brilla.
const A8_MAT = { rock: 'rock', ore: 'rock', mound: 'rock', bones: 'flat', obsidian: 'rock', cave: 'rock', grave: 'rock', mine: 'rock', bush: 'leaf', herb: 'leaf', cactus: 'flat', crystal: 'gem', 'furn:cm_cipres': 'leaf', 'furn:past_tree': 'leaf' };
const A8_SKIP = new Set(['tree', 'rail', 'plot', 'bld', 'furn:terr_flag', 'furn:rs7_inv', 'furn:sd7_inv']);
function* a8RemasterG(src, mat) {
  const w = src.width, h = src.height; if (w < 3 || h < 3 || w * h > 140000) return null;
  const RY1 = Math.max(1, Math.floor(3000 / w)), RY = Math.max(1, Math.floor(4000 / (w * 2))); yield; const d = src.getContext('2d').getImageData(0, 0, w, h).data, n = w * h, K = new Int32Array(n);
  for (let i = 0; i < n; i++) K[i] = d[i * 4 + 3] < 40 ? -1 : (d[i * 4] << 16) | (d[i * 4 + 1] << 8) | d[i * 4 + 2];
  const lum = k => ((k >> 16) & 255) * 0.3 + ((k >> 8) & 255) * 0.59 + (k & 255) * 0.11;
  // contorno oscuro -> color vecino oscurecido (mantiene la silueta)
  const K2 = K.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, k = K[i]; if (k < 0 || lum(k) > 46) continue;
    let edge = false, best = -1; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h || K[yy * w + xx] < 0) { edge = true; continue; } const kk = K[yy * w + xx]; if (lum(kk) > 46) best = kk; }
    if (edge && best >= 0) K2[i] = (((best >> 16) & 255) * 0.62) << 16 | (((best >> 8) & 255) * 0.62) << 8 | ((best & 255) * 0.62); }
  yield;
  // EPX
  const W = w * 2, H = h * 2, E = new Int32Array(W * H), at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? -1 : K2[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const P = at(x, y), A = at(x, y - 1), Bq = at(x + 1, y), C_ = at(x - 1, y), D = at(x, y + 1); let p1 = P, p2 = P, p3 = P, p4 = P;
    if (C_ === A && C_ !== D && A !== Bq) p1 = A; if (A === Bq && A !== C_ && Bq !== D) p2 = Bq; if (D === C_ && D !== Bq && C_ !== A) p3 = C_; if (Bq === D && Bq !== A && D !== C_) p4 = D;
    const o = y * 2 * W + x * 2; E[o] = p1; E[o + 1] = p2; E[o + W] = p3; E[o + W + 1] = p4; if (x === w - 1 && y % RY1 === RY1 - 1) yield; }
  yield;
  // distancia al borde (chaflán)
  const DS = new Float32Array(W * H); for (let i = 0; i < W * H; i++) DS[i] = E[i] < 0 ? 0 : 1e4;
  for (let y = 0; y < H; y++) { for (let x = 0; x < W; x++) { const i = y * W + x; if (!DS[i]) continue; let v = DS[i]; if (x > 0) v = Math.min(v, DS[i - 1] + 1); if (y > 0) v = Math.min(v, DS[i - W] + 1); if (x > 0 && y > 0) v = Math.min(v, DS[i - W - 1] + 1.41); if (x < W - 1 && y > 0) v = Math.min(v, DS[i - W + 1] + 1.41); if (x === 0 || y === 0 || x === W - 1 || y === H - 1) v = Math.min(v, 1); DS[i] = v; } if (y % RY === 0) yield; }
  for (let y = H - 1; y >= 0; y--) { for (let x = W - 1; x >= 0; x--) { const i = y * W + x; if (!DS[i]) continue; let v = DS[i]; if (x < W - 1) v = Math.min(v, DS[i + 1] + 1); if (y < H - 1) v = Math.min(v, DS[i + W] + 1); if (x < W - 1 && y < H - 1) v = Math.min(v, DS[i + W + 1] + 1.41); if (x > 0 && y < H - 1) v = Math.min(v, DS[i + W - 1] + 1.41); DS[i] = v; } if (y % RY === 0) yield; }
  yield;
  const Rr = mat === 'rock' ? Math.max(4, Math.min(14, Math.min(W, H) * 0.3)) : mat === 'leaf' ? 5 : 2.5, HT = new Float32Array(W * H), sd = (w * 31 + h * 17) | 0;
  for (let i = 0; i < W * H; i++) { if (i % (W * RY) === 0) yield; if (E[i] < 0) continue; const x = i % W, y = (i / W) | 0; let t = Math.min(1, DS[i] / Rr); t = Math.sqrt(t * (2 - t));
    if (mat === 'leaf') t = t * 0.55 + a8vn(x, y, sd, 3.2) * 0.6; else if (mat === 'rock') t = t + (a8vn(x, y, sd, 6) - 0.5) * 0.25; HT[i] = t * Rr; }
  const B = a8Buf(W, H), L = [-0.5, -0.62, 0.6];
  for (let y = 0; y < H; y++) { for (let x = 0; x < W; x++) { const i = y * W + x, k = E[i]; if (k < 0) continue;
      const r = (k >> 16) & 255, g = (k >> 8) & 255, b = k & 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), glow = mx > 200 && mx - mn > 80;
      const hx = (x > 0 && E[i - 1] >= 0 ? HT[i - 1] : 0) - (x < W - 1 && E[i + 1] >= 0 ? HT[i + 1] : 0), hy = (y > 0 && E[i - W] >= 0 ? HT[i - W] : 0) - (y < H - 1 && E[i + W] >= 0 ? HT[i + W] : 0);
      const nl = Math.hypot(hx, hy, 2), dot = (hx * L[0] + hy * L[1] + 2 * L[2]) / nl;
      let s = mat === 'flat' || mat === 'gem' ? 0.86 + 0.3 * dot : mat === 'leaf' ? 0.6 + 0.62 * Math.max(0, dot) : 0.52 + 0.72 * Math.max(0, dot);
      if (mat === 'rock') s *= 0.94 + (R7.h(x >> 1, y >> 1, sd) - 0.5) * 0.12; else if (mat === 'leaf') s *= 0.92 + (R7.h(x, y, sd) - 0.5) * 0.1; else s *= 1 + (R7.h(x >> 1, y >> 1, sd) - 0.5) * 0.04;
      let c = [r, g, b]; if (glow) s = Math.max(1, s); c = a8Sh(c, s);
      if (mat === 'leaf') c = s > 1.02 ? a8mix(c, [230, 240, 140], Math.min(0.3, (s - 1) * 0.8)) : a8mix(c, [10, 30, 30], Math.min(0.35, (1 - s) * 0.6));
      if (mat === 'gem' && dot > 0.75 && R7.h(x, y, sd + 1) < 0.15) c = [255, 255, 255];
      B.px(x, y, c); } if (y % RY === 0) yield; }
  yield* B.outlineG('#120c10'); yield; return B.canvas();
}

// ---------- interiores de Tierra Vínculo: suelo y paredes HD (casillas de la sede, v766) ----------
function a8Interior(M) { try { if (!M || M.rs7 || M.sd7 || M.isWorld) return; const ok = new Set([T.FLOOR, T.IWALL, T.CARPET, T.COBBLE]);
    for (let i = 0; i < M.ter.length; i++) if (!ok.has(M.ter[i])) return; M.sd7 = 1; if (M.chunks) M.chunks.clear(); } catch (e) {} }
hookAfter('makeInterior', M => { a8Interior(M); });
hookAfter('makeHome', M => { a8Interior(M); });

// ---------- muebles de interior pintados a mano ----------
A8_OBJ['furn:counter'] = { p: () => { const B = a8Buf(128, 44);
  a8Wood(B, 2, 12, 124, 28, A8W.wd, 1, 6, 60); for (let x = 8; x < 120; x += 24) { a8Box(B, x, 18, 18, 16, a8mul(A8W.wd, 0.85)); B.rect(x + 3, 21, 12, 10, a8mul(A8W.wd, 1.08)); }
  a8Wood(B, 0, 4, 128, 9, A8W.wdL, 0, 4, 61, (k, lx, ly) => ly === 0 ? 1.35 : ly === 8 ? 0.6 : k); B.rect(2, 40, 124, 3, A8W.wdD);
  B.rect(16, 0, 7, 5, A8K('#e8e4d8')); B.rect(17, 1, 5, 3, A8K('#c87a3a')); a8Cyl(B, 92, 0, 6, 5, A8K('#7a8a9a')); B.rect(104, 1, 10, 3, A8K('#f0e0b0'));
  return a8Done(B); } };
function a8Shelf(kind) { const B = a8Buf(64, 80);
  a8Wood(B, 2, 4, 60, 74, A8W.wdD, 1, 8, 62); a8Box(B, 0, 0, 64, 6, A8W.wdL); for (const x of [2, 58]) a8Wood(B, x, 4, 4, 74, A8W.wd, 1, 4, 63);
  for (let s = 0; s < 3; s++) { const y = 8 + s * 24; B.fill(6, y, 52, 18, (lx, ly) => a8mul(A8K('#2a1810'), 0.8 + ly * 0.02)); a8Box(B, 4, y + 18, 56, 4, A8W.wdL);
    for (let k = 0; k < 8; k++) { const x = 8 + k * 6, R = R7.h(k, s, kind.length);
      if (kind === 'potshelf') { const c = A8K(['#d02a3a', '#3a6ad8', '#3ac04a', '#c040e0', '#e8a020'][(k + s) % 5]); a8Sph(B, x + 2.5, y + 13, 3, 4, c); B.rect(x + 1, y + 6, 3, 4, A8K('#d8e8f0')); B.rect(x + 1, y + 5, 3, 1, A8K('#8a6a40')); }
      else if (kind === 'bookshelf') { const c = A8K(['#8a2a2a', '#2a4a8a', '#2a6a3a', '#8a6a2a', '#5a2a6a', '#3a3a3a'][Math.floor(R * 6)]), hh = 12 + Math.floor(R * 5); B.fill(x, y + 18 - hh, 5, hh, (lx, ly) => a8Sh(c, lx === 0 ? 1.3 : lx === 4 ? 0.7 : 1)); B.rect(x + 1, y + 20 - hh, 3, 1, A8W.gd); B.rect(x + 1, y + 14, 3, 1, A8W.gd); }
      else if (kind === 'weaprack') { B.fill(x + 2, y, 2, 16, (lx) => a8Sh(A8K('#b8bcc8'), lx ? 0.8 : 1.4)); B.rect(x, y + 12, 6, 2, A8W.gd); B.rect(x + 2, y + 14, 2, 4, A8W.wdD); }
      else { const c = A8K(['#c8a060', '#a06a3a', '#e0d0b0', '#7a8a9a'][(k * 3 + s) % 4]); a8Box(B, x, y + 8, 5, 10, c); } } }
  return a8Done(B); }
for (const k of ['shelf', 'potshelf', 'bookshelf', 'weaprack']) A8_OBJ['furn:' + k] = { p: () => a8Shelf(k) };
A8_OBJ['furn:fireplace'] = { n: 3, fps: 6, p: (o, s, f) => { const B = a8Buf(72, 72);
  a8Stone(B, 2, 4, 68, 64, A8W.st, 12, 8, 64, (k, lx) => k < 0 ? k : k * (lx < 4 ? 1.15 : lx > 63 ? 0.78 : 1));
  B.fill(16, 28, 40, 38, (lx, ly) => a8mix(A8K('#0e0604'), A8K('#3a1206'), ly / 38)); a8Glow(B, 36, 56, 22, '#ff8a2a', 0.45);
  B.line(20, 62, 52, 58, A8W.wdD, 3); B.line(22, 58, 50, 62, A8W.wd, 3); a8Fire(B, 36, 62, 28, 28, f, 65);
  a8Wood(B, 0, 20, 72, 8, A8W.wdL, 0, 4, 66, (k, lx, ly) => ly === 0 ? 1.35 : ly === 7 ? 0.6 : k);
  B.rect(10, 14, 6, 6, A8K('#c8a060')); a8Cyl(B, 52, 12, 6, 8, A8K('#7a5a8a')); B.rect(30, 15, 12, 5, A8K('#e8dcc0'));
  return a8Done(B); } };
A8_OBJ['furn:table'] = { p: () => { const B = a8Buf(64, 44);
  for (const x of [5, 55]) a8Wood(B, x, 22, 4, 20, A8W.wdD, 1, 4, 67);
  a8Wood(B, 1, 8, 62, 16, A8W.wd, 0, 4, 68, (k, lx, ly) => ly === 0 ? 1.3 : ly >= 14 ? 0.62 : k); B.rect(1, 22, 62, 2, A8W.wdD);
  B.ell(18, 8, 7, 3, A8K('#d8d4c8')); B.ell(18, 7, 5, 2, A8K('#f6f2e8')); B.ell(18, 7, 3, 1, A8K('#c87a3a')); a8Cyl(B, 38, 0, 6, 8, A8K('#a05a2a')); B.ell(41, 0, 3, 1, A8K('#fff0c0'));
  a8Cyl(B, 48, 3, 4, 5, A8K('#e0b040'));
  return a8Done(B); } };
A8_OBJ['furn:chair'] = { p: () => { const B = a8Buf(24, 32);
  a8Wood(B, 4, 2, 16, 14, A8W.wd, 1, 4, 69, (k, lx, ly) => ly === 0 ? 1.3 : k); a8Box(B, 3, 16, 18, 6, A8W.wdL); for (const x of [4, 17]) a8Wood(B, x, 22, 3, 10, A8W.wdD, 1, 3, 70);
  return a8Done(B); } };
A8_OBJ['furn:bed'] = { p: () => { const B = a8Buf(48, 72), RD = A8K('#a0283a');
  a8Wood(B, 2, 4, 44, 66, A8W.wd, 1, 6, 71); a8Box(B, 0, 0, 48, 8, A8W.wdL);
  B.fill(6, 8, 36, 58, (lx, ly) => a8Sh(A8K('#f2ece0'), 1 - lx * 0.004)); a8Sph(B, 24, 16, 14, 6, A8K('#ffffff'));
  B.fill(5, 26, 38, 40, (lx, ly) => { let k = 0.92 + 0.22 * Math.sin(Math.PI * (lx + 0.5) / 38) - 0.08 * lx / 38; if (ly === 0) k = 1.3; if ((lx + ly) % 10 === 0 || (lx - ly + 100) % 10 === 0) k *= 0.88; return a8Sh(RD, k); });
  B.rect(5, 29, 38, 2, A8K('#f2ece0')); a8Box(B, 0, 64, 48, 8, A8W.wdL);
  return a8Done(B); } };
A8_OBJ['furn:rug'] = { p: () => { const B = a8Buf(96, 60), C3 = ['#8a1a2a', '#e0b040', '#2a3a6a'].map(a8rgb);
  B.fill(4, 6, 88, 50, (lx, ly, X, Y) => { const bd = Math.min(lx, 87 - lx, ly, 49 - ly); let c = bd < 3 ? C3[2] : bd < 6 ? C3[1] : C3[0]; const cx = lx - 44, cy = ly - 25;
    if (bd >= 6 && (Math.abs(Math.abs(cx) * 0.55 + Math.abs(cy)) < 12 && Math.abs(Math.abs(cx) * 0.55 + Math.abs(cy)) > 9)) c = C3[1]; if (bd >= 6 && Math.abs(cx) * 0.55 + Math.abs(cy) < 5) c = C3[2];
    if (bd >= 8 && (lx % 12 === 0 || ly % 12 === 0) && Math.abs(cx) * 0.55 + Math.abs(cy) > 14) c = a8mix(c, C3[1], 0.4); return a8Sh(c, 0.95 + (R7.h(X, Y, 72) - 0.5) * 0.1); });
  for (let y = 7; y < 55; y += 2) { B.rect(0, y, 4, 1, A8K('#e8dcc0')); B.rect(92, y, 4, 1, A8K('#e8dcc0')); }
  return a8Done(B); } };
A8_OBJ['furn:plant'] = { p: () => { const B = a8Buf(24, 28), T = A8K('#a85a2a');
  a8Poly(B, [[5, 16], [19, 16], [17, 27], [7, 27]], (x) => a8Sh(T, 0.66 + 0.56 * Math.sin(Math.PI * (x - 5) / 14))); a8Box(B, 4, 14, 16, 3, T);
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.38, l = 9 + R7.h(i, 1, 73) * 4; for (let t = 0; t < l; t++) { const w = Math.sin(t / l * Math.PI) * 2.2; B.rect(12 + Math.cos(a) * t - w / 2, 14 + Math.sin(a) * t, Math.max(1, w), 1.5, a8Sh(A8W.grn, 0.8 + t / l * 0.5)); } }
  return a8Done(B); } };
A8_OBJ['furn:armorstand'] = { p: () => { const B = a8Buf(36, 68), S = A8K('#a8acb8');
  a8Cyl(B, 16, 40, 4, 22, A8W.wd); a8Box(B, 8, 62, 20, 6, A8W.wdD);
  a8Poly(B, [[6, 18], [30, 18], [27, 44], [9, 44]], (x, y) => a8Sh(S, (0.7 + 0.55 * Math.sin(Math.PI * (x - 6) / 24) - 0.22 * (x - 6) / 24) * (y === 30 ? 0.75 : 1)));
  a8Sph(B, 6, 20, 5, 4, S); a8Sph(B, 30, 20, 5, 4, a8mul(S, 0.9)); a8Sph(B, 18, 10, 7, 8, S); B.rect(13, 10, 10, 2, a8mul(S, 0.3)); B.rect(17, 2, 2, 4, A8K('#a01a2a')); B.rect(9, 33, 18, 3, A8K('#7a4c29')); B.rect(16, 33, 4, 3, A8W.gd);
  return a8Done(B, '#141418'); } };
A8_OBJ['furn:chest'] = { p: () => { const B = a8Buf(36, 28);
  a8Wood(B, 2, 12, 32, 14, A8W.wd, 0, 4, 74); a8Poly(B, [[2, 12], [2, 6], [6, 2], [30, 2], [34, 6], [34, 12]], (x, y) => a8Sh(A8W.wdL, 1.2 - (y - 2) * 0.04 - (x > 30 ? 0.2 : 0)));
  for (const x of [6, 28]) B.fill(x, 2, 3, 24, (lx) => a8Sh(A8W.gd, lx === 0 ? 1.3 : 0.85)); B.rect(2, 12, 32, 2, A8W.gd); B.rect(15, 11, 6, 7, A8W.gd); B.rect(17, 14, 2, 2, [40, 30, 10]);
  return a8Done(B); } };
A8_OBJ['furn:barrels'] = { p: () => { const B = a8Buf(56, 36);
  for (const [bx, by] of [[2, 8], [28, 8]]) for (let y = 0; y < 26; y++) { const t = y / 25, bul = Math.sin(t * Math.PI) * 2, x0 = bx + 2 - bul, x1 = bx + 24 + bul; for (let x = Math.floor(x0); x < x1; x++) { const u = (x + 0.5 - x0) / (x1 - x0); let k = 0.6 + 0.56 * Math.pow(Math.sin(Math.PI * u), 0.7) - 0.22 * u; if ((u * 7) % 1 < 0.1) k *= 0.75; const hoop = y === 4 || y === 5 || y === 20 || y === 21; B.px(x, by + y, hoop ? a8Sh(A8W.ir, k * (y === 4 || y === 20 ? 1.3 : 1)) : a8Sh(A8W.wd, k)); } }
  for (const bx of [2, 28]) { B.ell(bx + 13, 8, 11, 4, A8W.wd); B.ell(bx + 13, 8, 9, 3, A8W.wdL); }
  return a8Done(B); } };
A8_OBJ['furn:cauldron'] = { n: 3, fps: 6, p: (o, s, f) => { const B = a8Buf(48, 44);
  a8Glow(B, 24, 38, 14, '#ff8a2a', 0.3); B.ell(24, 40, 10, 2, A8K('#ff6a1a')); a8Fire(B, 24, 42, 16, 10, f, 75);
  a8Sph(B, 24, 24, 20, 15, A8K('#3a3a44')); B.ell(24, 14, 17, 5, A8K('#2a2a30')); B.ell(24, 14, 15, 4, A8K('#3ac04a')); B.ell(20, 13, 6, 1, A8K('#9aff9a'));
  for (let i = 0; i < 4; i++) a8Sph(B, 14 + i * 7, 12 - ((f + i) % 3) * 3, 2, 2, A8K('#a0ffa0'));
  return a8Done(B, '#141418'); } };
A8_OBJ['furn:board'] = { p: () => { const B = a8Buf(72, 60);
  for (const x of [6, 60]) a8Wood(B, x, 6, 6, 54, A8W.wd, 1, 6, 76); a8Wood(B, 2, 4, 68, 42, A8W.wdD, 0, 6, 77);
  B.fill(6, 8, 60, 34, (lx, ly, X, Y) => a8Sh(A8K('#b88a58'), 0.92 + R7.h(X, Y, 78) * 0.16));
  [[10, 11, 14, 18], [27, 10, 13, 13], [43, 12, 18, 12], [27, 26, 14, 13], [45, 27, 15, 12]].forEach(([x, y, w, h], i) => { B.rect(x + 1, y + 1, w, h, [0, 0, 0], 0.25); B.rect(x, y, w, h, A8K(['#f6f0e0', '#fff4c0', '#ffe0e0'][i % 3])); for (let yy = y + 3; yy < y + h - 2; yy += 2) B.rect(x + 2, yy, w - 4, 1, A8K('#8a8070')); B.ell(x + (w >> 1), y + 1, 1, 1, A8K('#d82a2a')); });
  return a8Done(B); } };
A8_OBJ['furn:throne'] = { p: () => { const B = a8Buf(68, 92), GD = A8W.gd, RD = A8K('#8a1626');
  a8Box(B, 10, 2, 48, 62, GD); B.fill(16, 10, 36, 48, (lx, ly) => a8Sh(RD, 0.85 + 0.3 * Math.sin(Math.PI * (lx + 0.5) / 36) + ((lx + ly) % 8 === 0 ? 0.1 : 0)));
  a8Sph(B, 34, 4, 6, 6, GD); a8Sph(B, 12, 6, 4, 4, GD); a8Sph(B, 56, 6, 4, 4, GD); a8Sph(B, 34, 4, 2, 2, A8K('#d82a4a'));
  a8Box(B, 4, 52, 60, 14, GD); B.fill(10, 58, 48, 10, (lx, ly) => a8Sh(RD, 1.1 - ly * 0.03)); a8Box(B, 4, 68, 60, 20, GD); for (const x of [8, 54]) a8Cyl(B, x, 52, 6, 36, GD);
  return a8Done(B); } };
A8_OBJ['furn:pillar'] = { p: () => { const B = a8Buf(32, 88), S = A8K('#a8a4a0');
  a8Box(B, 0, 0, 32, 8, S); a8Box(B, 2, 8, 28, 4, S); a8Cyl(B, 6, 12, 20, 64, S, (k, lx) => (lx % 5 === 0 ? 0.8 : 1) * k); a8Box(B, 2, 76, 28, 4, S); a8Box(B, 0, 80, 32, 8, S);
  return a8Done(B); } };
