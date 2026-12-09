// ================= 7.68 ALDEAS HD (primero Aldea Albor) =================
// Casas, molino, fachada del restaurante y faroles a doble resolución (pixel art moderno), como el restaurante de la 7.66.
// El sprite de siempre sigue mandando en medidas, colisión, luces y puertas: solo se le cuelga su versión HD (c.h2)
// y el lienzo principal la dibuja a la mitad (misma posición y tamaño). Se pinta en ratos libres (cola A8.q, ~4 ms por
// fotograma), nunca de golpe al entrar; sin HDS 2 no se usa.
const A8 = { q: [], wm: [], warm: 0, live: new Set(), fr: 0, off: false };
const A8_STYLE = new Set(['albor', 'smith', 'puerto', 'arxar', 'sahrim', 'yarakai', 'brasa']);
function a8On() { return HDS > 1; }
const a8rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const a8mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const a8mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
function a8vn(x, y, s, g) { const gx = x / g, gy = y / g, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), h = R7.h;
  const a = h(x0, y0, s), b = h(x0 + 1, y0, s), c = h(x0, y0 + 1, s), d = h(x0 + 1, y0 + 1, s); return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy; }
// lienzo de píxeles propio (sin getImageData): px con mezcla, rect, fill(f), elipse, línea gruesa y contorno
function a8Buf(w, h) {
  const d = new Uint8ClampedArray(w * h * 4);
  const px = (x, y, c, a) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= w || y >= h || !c) return; const i = (y * w + x) * 4;
    if (a === undefined || a >= 1) { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; return; } if (a <= 0) return;
    const da = d[i + 3] / 255, oa = a + da * (1 - a), q = da * (1 - a); d[i] = (c[0] * a + d[i] * q) / oa; d[i + 1] = (c[1] * a + d[i + 1] * q) / oa; d[i + 2] = (c[2] * a + d[i + 2] * q) / oa; d[i + 3] = oa * 255; };
  const mul = (x, y, k) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= w || y >= h) return; const i = (y * w + x) * 4; if (!d[i + 3]) return; d[i] *= k; d[i + 1] *= k; d[i + 2] *= k; };
  const has = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0;
  const rect = (x, y, ww, hh, c, a) => { for (let yy = 0; yy < hh; yy++) for (let xx = 0; xx < ww; xx++) px(x + xx, y + yy, c, a); };
  const fill = (x, y, ww, hh, f) => { for (let yy = 0; yy < hh; yy++) for (let xx = 0; xx < ww; xx++) { const c = f(xx, yy, x + xx, y + yy); if (c) px(x + xx, y + yy, c, c[3]); } };
  const ell = (cx, cy, rx, ry, c, a) => { for (let y = -ry; y <= ry; y++) { const hw = rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry || 1))); for (let x = Math.round(cx - hw); x < Math.round(cx + hw); x++) px(x, cy + y, c, a); } };
  const line = (x0, y0, x1, y1, c, t, a) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); t = t || 1; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; rect(Math.round(x - t / 2), Math.round(y - t / 2), t, t, c, a); } };
  const outline = col => { const o = new Uint8ClampedArray(d), c = a8rgb(col); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (d[i + 3] > 40) continue;
      if ((x > 0 && d[i - 1] > 40) || (x < w - 1 && d[i + 7] > 40) || (y > 0 && d[i - w * 4 + 3] > 40) || (y < h - 1 && d[i + w * 4 + 3] > 40)) { o[i] = c[0]; o[i + 1] = c[1]; o[i + 2] = c[2]; o[i + 3] = 255; } } d.set(o); };
  const outlineG = function* (col) { const o = new Uint8ClampedArray(d), c = a8rgb(col), ry = Math.max(1, Math.floor(5000 / w)); for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (d[i + 3] > 40) continue;
      if ((x > 0 && d[i - 1] > 40) || (x < w - 1 && d[i + 7] > 40) || (y > 0 && d[i - w * 4 + 3] > 40) || (y < h - 1 && d[i + w * 4 + 3] > 40)) { o[i] = c[0]; o[i + 1] = c[1]; o[i + 2] = c[2]; o[i + 3] = 255; } } if (y % ry === 0) yield; } d.set(o); };
  const canvas = () => { const c = mkCanvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h); im.data.set(d); g.putImageData(im, 0, 0); return c; };
  return { w, h, d, px, mul, has, rect, fill, ell, line, outline, outlineG, canvas };
}
// ---------- paletas ----------
const A8_ROOF = { red: { k: 'clay', c: ['#4e1a12', '#7e2e20', '#a8442e', '#cc6644', '#eb9a6c'] }, brown: { k: 'clay', c: ['#2e1c12', '#4e3220', '#6e4a2e', '#92683e', '#b88a58'] },
  sand: { k: 'clay', c: ['#5a2a10', '#84461f', '#a8622f', '#cc8648', '#e8b072'] }, green: { k: 'slate', c: ['#122a1c', '#1e4430', '#2e6044', '#46805a', '#72aa84'] },
  blue: { k: 'slate', c: ['#101e36', '#1c3460', '#2a4c86', '#3e68aa', '#6a96d2'] }, slate: { k: 'slate', c: ['#161a28', '#262e44', '#38445e', '#52617e', '#7a8aa8'] },
  purple: { k: 'slate', c: ['#1e1030', '#34204e', '#4c3070', '#684a92', '#9478c0'] }, thatch: { k: 'thatch', c: ['#3e2c10', '#634a1c', '#8a6a2c', '#b08e44', '#d8bc72'] },
  terra: { k: 'clay', c: ['#5e2410', '#8e3c1c', '#b4562a', '#d47a44', '#eea46a'] }, moss: { k: 'clay', c: ['#2e2414', '#4a3a22', '#665234', '#86704a', '#a8946a'], moss: 0.16 },
  teal: { k: 'slate', c: ['#0e2a2e', '#184448', '#246064', '#3a8084', '#64aaa8'] }, thatch2: { k: 'thatch', c: ['#2e2010', '#4a3418', '#6a4c24', '#8a6834', '#ac8a50'] },
  thatch3: { k: 'thatch', c: ['#4a2a10', '#70401a', '#965a28', '#ba7a3c', '#dca060'] }, lava: { k: 'slate', c: ['#120606', '#24100c', '#3a1a14', '#54281e', '#74402e'], lava: 1 } };
const A8_WALL = { albor: { k: 'plaster', c: '#ecdfbe', tim: ['#24160e', '#3e2818', '#5a3a24', '#74502f', '#8e663c'], sh: ['#4e7a4c', '#3e6a8a', '#8a3a30'] },
  puerto: { k: 'plaster', c: '#eef0ec', tim: ['#0e1a2e', '#1a2e4e', '#28467a', '#3a5e98', '#5a7eb8'], sh: ['#2a5a8a', '#2a7a7a', '#8a3a30'] },
  sahrim: { k: 'plaster', c: '#e6c896', sh: ['#2a7a8a', '#a8642a', '#7a3a5a'] }, smith: { k: 'stone', c: '#8a7c6c', m: '#3e3630', sh: ['#5a4a3a'] },
  arxar: { k: 'stone', c: '#868a98', m: '#33353f', sh: ['#2a4a8a', '#8a2a2a'] }, yarakai: { k: 'log', c: '#a07646', sh: ['#5a3a1a'] },
  brasa: { k: 'stone', c: '#5e4038', m: '#24120e', sh: ['#3a2a26'], lava: 1 } };
// variantes para que las casas iguales no se repitan (solo viviendas: las tiendas con letrero conservan su color)
const A8_VAR = { albor: { roof: ['red', 'brown', 'terra', 'moss', 'slate', 'red'], wall: ['#ecdfbe', '#f3eee2', '#e9d3a9', '#efdcd0', '#e4e0c8'] },
  puerto: { roof: ['blue', 'teal', 'slate', 'red', 'blue'], wall: ['#eef0ec', '#e2ecf2', '#f2ecd6', '#f4e4e0'] },
  sahrim: { roof: ['sand', 'terra', 'red', 'sand'], wall: ['#e6c896', '#ecd6aa', '#dcb486', '#f0dcc0'] },
  arxar: { roof: ['slate', 'blue', 'red', 'teal', 'slate'], wall: ['#868a98', '#8e8a84', '#7c8290', '#94949c'] },
  yarakai: { roof: ['thatch', 'moss', 'thatch2', 'brown', 'thatch3', 'green'], wall: ['#a07646', '#8e6a3e', '#b0844e'] },
  brasa: { roof: ['lava'], wall: ['#5e4038', '#54403a', '#664436'] } };
function a8Hid(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h >>> 0; }
const A8_STONE = a8rgb('#8e877a'), A8_MORT = a8rgb('#4a453e');
// ---------- casas (mismo plano que genBuilding: ancho, alto, puerta, ventanas y luces en el mismo sitio) ----------
function a8House(spec, src, vs) { const it = a8HouseG(spec, src, vs); let r; while (!(r = it.next()).done); return r.value; }
function* a8HouseG(spec, src, vs, ri) {
  const W = spec.w * 16, extra = spec.extra != null ? spec.extra : 14, H = spec.h * 16 + extra, OV = 4, SW = W + OV * 2, wallH = spec.wallH || 34, wallTop = H - wallH, roofBot = wallTop + 4, rinset = Math.min(10, W * 0.08);
  let ws = A8_WALL[spec.style] || A8_WALL.albor, roofK = spec.roof, brM = 0, shI = -1; const VR = A8_VAR[spec.style];
  if (vs != null && VR && (!spec.sign || spec.style === 'yarakai') && spec.roof !== 'purple') { roofK = VR.roof[(ri != null ? ri : vs) % VR.roof.length]; ws = Object.assign({}, ws, { c: VR.wall[(vs >>> 4) % VR.wall.length] }); brM = (vs >>> 8) % 4; shI = (vs >>> 12) % 3; }
  const B = a8Buf(SW * 2, H * 2), hs = R7.h, seed = ((spec.v || 0) * 131 + spec.w * 17 + spec.h * 7 + spec.style.length + (vs || 0) % 997) | 0;
  const X0 = OV * 2, X1 = (OV + W) * 2, WT = wallTop * 2, HB = H * 2, RB = roofBot * 2, base = a8rgb(ws.c), tim = ws.tim && ws.tim.map(a8rgb);
  const wallPx = (x, y) => {
    const lx = x - X0, ly = y - WT; let k, c;
    if (ws.k === 'stone') { const row = Math.floor(ly / 10), off = (row % 2) * 11, bw = 22, bx = Math.floor((lx + off) / bw), bl = (lx + off) % bw, by = ly % 10;
      if (by === 9 || bl === 0) { if (ws.lava && hs(bx, row, seed + 5) < 0.09) return a8mix(a8rgb('#ff5a14'), a8rgb('#ffc040'), hs(x, y, seed) * 0.6); return a8mix(a8rgb(ws.m), base, 0.25 + hs(x, y, seed) * 0.1); }
      k = 0.86 + hs(bx, row, seed) * 0.24; if (by === 0) k += 0.16; else if (by === 1) k += 0.06; if (bl === 1) k += 0.08; if (by === 8) k -= 0.14; if (bl === bw - 1) k -= 0.1;
      k += (hs(x, y, seed + 1) - 0.5) * 0.08 + (a8vn(x, y, seed + 2, 5) - 0.5) * 0.1; c = a8mul(base, k); if (hs(bx, row, seed + 3) < 0.12) c = a8mix(c, [96, 112, 70], 0.18); }
    else if (ws.k === 'log') { const by = ly % 9, t = by / 8; if (by === 8) return a8mul(base, 0.42); k = 0.66 + 0.46 * Math.sin(Math.PI * Math.min(1, t * 1.1)) + (a8vn(x * 0.25, y * 2, seed + Math.floor(ly / 9), 3) - 0.5) * 0.2; c = a8mul(base, k); }
    else { k = 1 + (a8vn(x, y, seed, 9) - 0.5) * 0.09 + (hs(x, y, seed) - 0.5) * 0.04; c = a8mul(base, k); if (hs(x >> 2, y >> 2, seed + 7) < 0.05) c = a8mul(c, 0.94); }
    const u = lx / (X1 - X0); if (u < 0.06) c = a8mul(c, 1 + (0.06 - u) * 1.5); else if (u > 0.92) c = a8mul(c, 1 - (u - 0.92) * 2.4);
    const gy = HB - y; if (gy < 24) { c = a8mul(c, 1 - (24 - gy) / 24 * 0.12); if (hs(x >> 1, y >> 1, seed + 3) < 0.22) c = a8mix(c, [110, 104, 76], 0.14); }
    return c;
  };
  // 1) paredes
  for (let y0 = WT; y0 < HB; y0 += 6) { B.fill(X0, y0, X1 - X0, Math.min(6, HB - y0), (lx, ly, x, y) => wallPx(x, y)); yield; }
  // 2) entramado de madera (albor / puerto)
  if (tim && ws.k === 'plaster') {
    const beam = (x, y, w, h, vert) => B.fill(x, y, w, h, (lx, ly, X, Y) => { const a = vert ? lx : ly, n = vert ? w : h, t = a / (n - 1);
      let c = tim[t < 0.22 ? 4 : t < 0.5 ? 3 : t < 0.8 ? 2 : 1]; if (a === n - 1) c = tim[0];
      const g = vert ? a8vn(X * 3, Y * 0.3, seed + 5, 4) : a8vn(X * 0.3, Y * 3, seed + 5, 4); return a8mul(c, 0.88 + g * 0.24); });
    const brace = (x0, y0, x1, y1) => { for (let k = 0; k < 5; k++) B.line(x0 + k, y0, x1 + k, y1, tim[k === 0 ? 4 : k < 3 ? 3 : k < 4 ? 2 : 0], 1); };
    const peg = (x, y) => { B.rect(x, y, 2, 2, tim[0]); B.px(x, y, tim[4]); };
    const nPost = Math.max(1, Math.round(W / 30)), posts = [];
    for (let k = 1; k < nPost + 1; k++) posts.push((OV + Math.round(k * W / (nPost + 1)) - 1) * 2);
    // tornapuntas en los paneles altos (\ /) y en cruz en los bajos libres
    const dcx = (OV + (W >> 1) + (spec.doorOff || 0) * 16) * 2;
    const bx = brM === 3 ? [X0, ...posts] : posts;
    bx.forEach((x, k) => { if (brM === 0 && k % 2 === 0) { brace(x + 6, WT + 6, x + 22, WT + 29); brace(x - 5, WT + 6, x - 21, WT + 29); }
      else if (brM === 1 && Math.abs(x - dcx) > 44) { brace(x + 6, WT + 36, x + 18, HB - 10); brace(x + 18, WT + 36, x + 6, HB - 10); }
      else if (brM === 3) { brace(x + 6, WT + 29, x + 20, WT + 6); } });
    if (brM === 2) for (let x = X0 + 16; x < X1 - 16; x += 16) if (Math.abs(x - dcx) > 30) B.fill(x, WT + 35, 3, HB - WT - 43, (lx) => tim[lx === 0 ? 3 : 1]);
    beam(X0, WT, X1 - X0, 6, 0); beam(X0, WT + 30, X1 - X0, 5, 0);
    for (const x of [X0, X1 - 6, ...posts]) beam(x, WT, 6, HB - WT - 8, 1);
    for (const x of [X0, X1 - 6, ...posts]) { peg(x + 2, WT + 2); peg(x + 2, WT + 31); peg(x + 2, HB - 12); }
    yield;
  } else if (ws.k === 'stone') { // esquinas de sillería clara
    for (const x of [X0, X1 - 8]) for (let y = WT; y < HB - 8; y += 10) { const wq = ((y - WT) / 10) % 2 ? 8 : 12, xx = x === X0 ? X0 : X1 - wq; B.fill(xx, y, wq, 9, (lx, ly, X, Y) => a8mul(base, 1.18 + (ly === 0 ? 0.12 : ly === 8 ? -0.16 : 0) + (hs(X, Y, seed) - 0.5) * 0.06)); B.rect(xx, y + 9, wq, 1, a8rgb(ws.m)); }
  }
  // 3) zócalo de piedra
  { let x = X0; while (x < X1) { const sw = 9 + Math.floor(hs(x, 3, seed) * 9), tone = 0.85 + hs(x, 4, seed) * 0.28, xe = Math.min(X1, x + sw);
      B.fill(x, HB - 8, xe - x, 8, (lx, ly, X, Y) => { const w = xe - x; if ((lx === 0 || lx === w - 1) && (ly === 0 || ly === 7)) return A8_MORT; if (lx === w - 1) return A8_MORT;
        let k = tone + (ly <= 1 ? 0.16 : ly >= 6 ? -0.18 : 0) + (lx === 0 ? 0.08 : 0) + (hs(X, Y, seed + 9) - 0.5) * 0.08; return a8mul(A8_STONE, k); }); x = xe; }
    B.rect(X0, HB - 9, X1 - X0, 1, A8_MORT); }
  // 4) puerta y ventanas
  const dcx1 = OV + (W >> 1) + (spec.doorOff || 0) * 16, dw1 = spec.big ? 16 : 12, dh1 = spec.big ? 22 : 18;
  const winY1 = wallTop + 6, wins = []; for (let x = OV + 10; x + 10 < OV + W - 6; x += 22) { if (Math.abs(x + 5 - dcx1) < 16) continue; wins.push(x); }
  const shC = a8rgb(ws.sh[shI >= 0 ? shI % ws.sh.length : Math.floor(hs(spec.w, spec.v || 0, 77) * ws.sh.length)]), WD = [a8rgb('#2a180e'), a8rgb('#4a2c18'), a8rgb('#6e4426'), a8rgb('#946036'), a8rgb('#b8834e')];
  const doorL = (dcx1 - (dw1 >> 1) - 3) * 2, doorR = (dcx1 + (dw1 >> 1) + 3) * 2;
  const shutter = (x, y, w, h) => B.fill(x, y, w, h, (lx, ly) => { if (lx === w - 1 || ly === 0 || ly === h - 1) return a8mul(shC, 0.55); let k = 1 + (lx % 4 === 0 ? -0.18 : lx % 4 === 1 ? 0.1 : 0) + (ly < 2 ? 0.1 : 0);
    if (Math.abs(ly - (h >> 1)) < 1 || Math.abs(ly - lx * h / w) < 1) k -= 0.12; if ((ly === 3 || ly === h - 4) && lx === 1) return [40, 40, 44]; return a8mul(shC, k); });
  const win = (x1, y1, w1, h1, box, sid) => {
    const x = x1 * 2, y = y1 * 2, w = w1 * 2, h = h1 * 2, frm = WD;
    if (ws.k !== 'log') for (const [sx, side] of [[x - 13, -1], [x + w + 3, 1]]) { const sx1 = side < 0 ? sx : sx + 10; if (sx < X0 + 6 || sx + 10 > X1 - 6) continue; if (sx1 > doorL - 2 && sx < doorR + 2) continue; shutter(sx, y - 2, 10, h + 4); }
    B.rect(x - 3, y - 3, w + 6, h + 6, frm[0]); B.rect(x - 2, y - 2, w + 4, h + 4, frm[2]); B.rect(x - 2, y - 2, w + 4, 1, frm[4]); B.rect(x - 2, y - 2, 1, h + 4, frm[3]);
    const gt = a8rgb('#fff1b8'), gb = a8rgb('#e88c3c');
    B.fill(x, y, w, h, (lx, ly) => { const t = ly / (h - 1); let c = a8mix(gt, gb, t * 0.9); const cx = Math.abs(lx - (w - 1) / 2) / (w / 2); c = a8mul(c, 1.04 - cx * 0.2);
      const cw = 3 + (ly > h * 0.45 ? (ly - h * 0.45) / (h * 0.55) * 2.5 : 0); if (lx < cw || lx >= w - cw) { const f = (lx + (lx >= w - cw ? 1 : 0)) % 2; c = a8mix(a8rgb(sid ? '#b8384a' : '#f2e6d0'), [0, 0, 0], f ? 0.18 : 0); } return c; });
    for (let i = 0; i < w - 6; i++) { B.px(x + 3 + i, y + h - 5 - i, [255, 255, 255], 0.28); B.px(x + 4 + i, y + h - 5 - i, [255, 255, 255], 0.16); }
    B.rect(x + (w >> 1) - 1, y, 2, h, frm[1]); B.rect(x, y + (h >> 1) - 1, w, 2, frm[1]); B.rect(x + (w >> 1) - 1, y, 1, h, frm[3]);
    B.fill(x - 5, y + h + 2, w + 10, 4, (lx, ly) => a8mul(A8_STONE, ly === 0 ? 1.3 : ly === 3 ? 0.62 : 1.05 - lx / (w + 10) * 0.12)); B.rect(x - 4, y + h + 6, w + 8, 1, [0, 0, 0], 0.22);
    if (box) { B.fill(x - 4, y + h + 6, w + 8, 6, (lx, ly) => a8mul(frm[3], (ly === 0 ? 1.2 : ly === 5 ? 0.6 : 1) * (lx % 6 === 0 ? 0.8 : 1)));
      const fc = ['#ff5a7a', '#ffd040', '#c070ff', '#ffffff', '#ff8a3a'].map(a8rgb);
      for (let i = 0; i < w + 6; i += 3) { const yy = y + h + 5 - Math.floor(hs(i, x, seed) * 3); B.ell(x - 3 + i, yy, 2, 2, a8rgb(i % 2 ? '#3e7a34' : '#5a9a40')); if (i % 2 === 0) { const f = fc[Math.floor(hs(i, y, seed) * fc.length)]; B.rect(x - 3 + i, yy - 2, 2, 2, f); B.px(x - 3 + i, yy - 2, a8mix(f, [255, 255, 255], 0.5)); } } }
  };
  for (const x of wins) win(x, winY1, 10, 10, spec.box || (vs != null && (vs >>> 14) % 3 === 0), hs(x, 1, seed) < 0.4);
  yield;
  // puerta en arco con dovelas
  { const cx = dcx1 * 2, by = (H - 2) * 2, dw = dw1 * 2, dh = dh1 * 2, x0 = cx - dw / 2, y0 = by - dh, r = dw / 2, ac = y0 + r, ring = ws.k === 'log' ? 3 : 5;
    B.fill(x0 - ring, y0 - ring, dw + ring * 2, dh + ring, (lx, ly, X, Y) => {
      const dx = X + 0.5 - cx, dy = Y + 0.5 - ac, inA = Y < ac, dd = Math.sqrt(dx * dx + dy * dy);
      const inside = inA ? dd <= r : X >= x0 && X < x0 + dw, inRing = inA ? dd <= r + ring : X >= x0 - ring && X < x0 + dw + ring;
      if (inside) { const pl = Math.floor((X - x0) / 5), pxl = (X - x0) % 5; let k = 0.9 + hs(pl, 1, seed) * 0.18 + (a8vn(X * 2.5, Y * 0.3, seed + pl, 4) - 0.5) * 0.22; if (pxl === 0) k = 0.55; else if (pxl === 1) k += 0.12;
        if (inA) k *= 0.78 + 0.22 * Math.min(1, (Y - y0) / r); if (spec.big && Math.abs(X + 0.5 - cx) < 1) k = 0.45;
        const strap = Math.abs(Y - (ac + 3)) <= 1 || Math.abs(Y - (by - 9)) <= 1; if (strap) return a8mul([66, 64, 70], (Y === ac + 2 || Y === by - 10 ? 1.4 : 1) * ((X - x0) % 6 === 2 ? 1.6 : 1));
        return a8mul(WD[3], k); }
      if (inRing && ws.k !== 'log') { const ang = inA ? Math.atan2(dy, dx) : 0, seg = inA ? Math.floor((ang + Math.PI) / 0.42) : Math.floor((Y - ac) / 8), edge = inA ? Math.abs(((ang + Math.PI) / 0.42) % 1 - 0.5) > 0.42 : (Y - ac) % 8 === 7;
        if (edge) return A8_MORT; return a8mul(A8_STONE, 1.02 + hs(seg, X > cx ? 1 : 0, seed) * 0.2 + (dd > r + ring - 1.5 || (!inA && (X === x0 - ring || X === x0 + dw + ring - 1)) ? -0.2 : 0) + (inA && dy < -r ? 0.1 : 0)); }
      if (inRing) return WD[1];
      return null; });
    const hx = spec.big ? cx + 5 : x0 + dw - 6, hy = ac + Math.round(dh * 0.25); B.ell(hx, hy, 2, 2, a8rgb('#c89a3a')); B.px(hx - 1, hy - 1, a8rgb('#ffe9a0'));
    if (spec.big) { B.ell(cx - 5, hy, 2, 2, a8rgb('#c89a3a')); B.px(cx - 6, hy - 1, a8rgb('#ffe9a0')); }
    B.fill(x0 - 6, by, dw + 12, 4, (lx, ly) => a8mul(A8_STONE, ly === 0 ? 1.32 : ly === 3 ? 0.66 : 1.06 - (lx % 9 === 0 ? 0.25 : 0))); }
  // sombra del alero sobre la pared
  for (let y = RB + 2; y < RB + 18; y++) { const k = 0.6 + 0.4 * (y - RB - 2) / 16; for (let x = X0; x < X1; x++) B.mul(x, y, k); }
  // 5) tejado a cuatro aguas
  yield;
  const RS = A8_ROOF[roofK] || A8_ROOF.red, rp = RS.c.map(a8rgb), RK = RS.k, mossP = RS.moss || 0.025;
  const tone = k => k >= 1 ? a8mix(rp[2], rp[4], Math.min(1, (k - 1) * 2.6)) : a8mix(rp[0], rp[2], Math.max(0, (k - 0.45) / 0.55));
  const roofPx = (x, y, x0, x1) => {
    const ry = RB - 1 - y; let k;
    if (RK === 'clay') { const row = Math.floor(ry / 10), ly = ry % 10, off = (row % 2) * 7, tx = x + off, ti = Math.floor(tx / 14), lx = tx % 14, u = (lx + 0.5) / 14;
      k = (0.8 + 0.34 * Math.sin(Math.PI * u) - 0.14 * u) * (0.9 + hs(ti, row, seed + 9) * 0.18);
      if (ly >= 8) k *= ly === 9 ? 0.6 : 0.74; else if (ly === 0) k *= (u < 0.14 || u > 0.86) ? 0.55 : 0.8; else if (ly === 1) k *= 1.1;
      if (lx === 0) k *= 0.66; else if (lx === 13) k *= 0.8;
      var moss = hs(ti, row, seed + 4) < mossP; }
    else if (RK === 'slate') { const row = Math.floor(ry / 8), ly = ry % 8, off = (row % 2) * 6, tx = x + off, ti = Math.floor(tx / 12), lx = tx % 12;
      k = 0.86 + hs(ti, row, seed + 9) * 0.24 + (a8vn(x, y, seed, 6) - 0.5) * 0.06; if (ly === 7) k *= 0.62; else if (ly === 6) k *= 0.82; else if (ly === 0) k *= 1.16; if (lx === 0) k *= 0.66; else if (lx === 1) k *= 1.06;
      var moss = hs(ti, row, seed + 4) < 0.025; }
    else { const row = Math.floor(ry / 12), ly = ry % 12; k = 0.72 + 0.46 * a8vn(x * 1.7, y * 0.22, seed + row, 3) + (hs(x, y, seed) - 0.5) * 0.1; if (ly < 3) k *= 0.72 + ly * 0.08; if (ly >= 10) k *= 1.12; var moss = false; }
    let c = tone(k); if (moss) c = a8mix(c, [100, 128, 64], RS.moss ? 0.34 : 0.2);
    if (RS.lava && RK === 'slate') { const row = Math.floor(ry / 8), ly = ry % 8, ti = Math.floor((x + (row % 2) * 6) / 12); if ((ly === 7 || (x + (row % 2) * 6) % 12 === 0) && hs(ti, row, seed + 6) < 0.07) c = a8mix(a8rgb('#e04010'), a8rgb('#ffa030'), hs(x, y, 3) * 0.6); }
    const ux = (x - x0) / Math.max(1, x1 - x0); c = a8mul(c, 1.07 - ux * 0.14);
    const dl = x - x0, dr = x1 - 1 - x;
    if (y >= 6 && (dl < 6 || dr < 6)) { const left = dl < 6, e = left ? dl : dr, seg = (y + (left ? 0 : 3)) % 8; let kk = left ? 1.14 : 0.8; if (e === 0) kk = 0.5; else if (e === 5) kk *= 0.82; if (seg === 0) kk *= 0.7; else if (seg === 1) kk *= 1.08; c = tone(kk * (RK === 'thatch' ? 0.95 : 1)); }
    if (y < 6) { const seg = x % 12; let kk = y === 0 ? 1.2 : y < 3 ? 1.08 : y === 5 ? 0.62 : 0.92; if (seg === 0) kk *= 0.7; c = tone(kk); }
    return c;
  };
  for (let y = 0; y < RB; y++) { const t = y / RB, ins = Math.round(rinset * 2 * (1 - t)), x0 = ins, x1 = SW * 2 - ins; for (let x = x0; x < x1; x++) B.px(x, y, roofPx(x, y, x0, x1)); if (y % 6 === 5) yield; }
  B.rect(0, RB, SW * 2, 2, rp[0]); B.rect(0, RB, SW * 2, 1, a8mul(rp[1], 0.9));
  if (RK === 'thatch') for (let x = 0; x < SW * 2; x += 2) B.rect(x, RB + 1, 1, 1 + Math.floor(hs(x, 9, seed) * 3), rp[1]);
  // buhardilla frontal
  if (spec.gable) { const gw1 = Math.min(W - 12, 40), gx1 = OV + (W >> 1) - (gw1 >> 1), gh1 = Math.round(gw1 * 0.55), gb1 = roofBot + 1;
    const gx = gx1 * 2, gw = gw1 * 2, gh = gh1 * 2, gb = gb1 * 2, gc = gx + gw / 2;
    for (let y = 0; y < gh; y++) { const half = (y / gh) * (gw / 2); for (let x = Math.round(gc - half); x <= Math.round(gc + half); x++) B.px(x, gb - gh + y, a8mul(wallPx(x, gb + y), 0.95)); }
    if (tim) { B.fill(gc - 2, gb - gh + 6, 5, gh - 6, (lx) => tim[lx === 0 ? 4 : lx < 3 ? 3 : 1]); }
    for (let k = 0; k < 7; k++) { const kk = k < 2 ? 1.2 : k < 5 ? 1 : 0.6; B.line(gx - 6 + k, gb + 2, gc, gb - gh - 4 + k, tone(kk), 1); B.line(gx + gw + 6 - k, gb + 2, gc, gb - gh - 4 + k, tone(kk * 0.8), 1); }
    win(gc / 2 - 4, gb1 - gh1 + Math.round(gh1 * 0.45), 8, 7, false, false); }
  // chimenea de ladrillo
  if (spec.chimney) { const cx = (OV + Math.round(W * 0.74)) * 2, cy = Math.round(roofBot * 0.18) * 2, BR = a8rgb('#9a4634'), MO = a8rgb('#5a3a30');
    B.fill(cx, cy, 16, 32, (lx, ly, X, Y) => { const row = Math.floor(ly / 4), off = (row % 2) * 4; if (ly % 4 === 3 || (lx + off) % 8 === 0) return MO; let k = 0.88 + hs(Math.floor((lx + off) / 8), row, seed) * 0.24; if (lx < 2) k += 0.18; else if (lx > 12) k -= 0.18; if (ly < 8) k *= 0.72 + ly * 0.035; return a8mul(BR, k); });
    B.rect(cx, cy + 32, 16, 3, [0, 0, 0], 0.25);
    B.fill(cx - 2, cy - 5, 20, 6, (lx, ly) => a8mul(A8_STONE, ly === 0 ? 1.34 : ly === 5 ? 0.6 : 1.04 - lx * 0.012)); B.rect(cx + 3, cy - 6, 10, 1, a8rgb('#1a1412')); }
  // letrero colgante
  if (spec.sign) { const sx = (dcx1 + (spec.big ? 12 : 10)) * 2, sy = (wallTop + 18) * 2, IR = a8rgb('#2e2c34');
    B.rect(sx - 2, sy - 5, 28, 3, IR); B.rect(sx - 2, sy - 5, 28, 1, a8rgb('#6e6c78')); B.rect(sx - 4, sy - 7, 4, 7, IR); B.ell(sx + 24, sy - 1, 2, 2, IR);
    B.line(sx + 5, sy - 2, sx + 5, sy + 2, IR, 1); B.line(sx + 19, sy - 2, sx + 19, sy + 2, IR, 1);
    B.fill(sx, sy + 2, 26, 22, (lx, ly, X, Y) => { if (lx < 2 || lx > 23 || ly < 2 || ly > 19) return a8mul(WD[1], lx < 1 || ly < 1 ? 1.4 : 1); return a8mul(WD[3], 0.92 + (a8vn(X * 0.4, Y * 2.2, seed + 11, 3) - 0.5) * 0.3 + (ly === 2 ? 0.2 : 0)); });
    if (A8_ICON[spec.sign]) A8_ICON[spec.sign](B, sx + 13, sy + 13); else spec._a8sg = [sx, sy]; }
  // toldo a rayas
  if (spec.awning) { const ay = (wallTop + 2) * 2, ac = a8rgb(spec.awning), cr = a8rgb('#f4ecdc');
    for (let x = X0 - 2; x < X1 + 2; x++) { const st = Math.floor((x - X0 + 2) / 12) % 2, lx = (x - X0 + 2) % 12, sc = Math.sqrt(Math.max(0, 1 - ((lx - 5.5) / 6) ** 2)) * 3;
      for (let y = 0; y < 17 + sc; y++) { let c = st ? ac : cr; const k = y < 12 ? 0.82 + y * 0.016 : 1.04 - (y - 12) * 0.05; c = a8mul(c, k * (lx === 0 ? 0.86 : 1)); B.px(x, ay + y, c); } }
    for (let y = ay + 18; y < ay + 26; y++) for (let x = X0; x < X1; x++) B.mul(x, y, 0.66 + (y - ay - 18) * 0.042); }
  if (spec.banner) for (const bx1 of [OV + 6, OV + W - 12]) { const bx = bx1 * 2, by = (wallTop + 3) * 2, R_ = a8rgb('#8a1626');
    B.fill(bx, by, 12, 30, (lx, ly) => { if (ly > 25 && Math.abs(lx - 5.5) < (ly - 25) * 1.2) return null; let c = a8mul(R_, 1 + (lx < 2 ? 0.18 : lx > 9 ? -0.2 : 0)); if ((lx === 5 || lx === 6) && ly > 4 && ly < 22) c = a8rgb('#ece4d2'); if (ly > 9 && ly < 12 && lx > 1 && lx < 10) c = a8rgb('#ece4d2'); return c; });
    B.rect(bx - 1, by - 2, 14, 2, a8rgb('#e0b040')); }
  yield* B.outlineG('#24160f'); yield;
  const cv = B.canvas(); if (spec._a8sg && src) { const g = cv.getContext('2d'), [sx, sy] = spec._a8sg; g.imageSmoothingEnabled = false; g.drawImage(src, sx / 2 + 1, sy / 2 + 2, 11, 9, sx + 2, sy + 4, 22, 18); }
  return cv;
}
// iconos de letrero a 2× (centro cx, cy)
const A8_ICON = {
  inn: (B, cx, cy) => { const A = a8rgb('#e0a030'); B.fill(cx - 6, cy - 3, 10, 11, (lx) => a8mul(A, lx < 2 ? 1.25 : lx > 7 ? 0.75 : 1)); B.rect(cx - 4, cy - 1, 1, 7, [255, 240, 190]); B.ell(cx - 1, cy - 4, 6, 3, [250, 248, 240]); B.ell(cx - 3, cy - 5, 2, 2, [255, 255, 255]);
    for (let a = -1.4; a <= 1.4; a += 0.2) B.px(cx + 5 + Math.cos(a) * 3, cy + 2 + Math.sin(a) * 3, a8mul(A, 0.8)); B.rect(cx - 7, cy + 8, 12, 1, [60, 30, 10], 0.5); },
  store: (B, cx, cy) => { const S = a8rgb('#b88848'); B.ell(cx, cy + 2, 7, 6, a8mul(S, 0.8)); B.ell(cx - 1, cy + 1, 6, 5, S); B.ell(cx - 3, cy - 1, 2, 2, a8mul(S, 1.3)); B.rect(cx - 3, cy - 6, 6, 3, a8mul(S, 0.85)); B.rect(cx - 4, cy - 4, 8, 1, a8rgb('#5a3a18'));
    B.ell(cx + 1, cy + 3, 3, 3, a8rgb('#e8b830')); B.px(cx, cy + 2, a8rgb('#fff0a0')); },
  smith: (B, cx, cy) => { const I = a8rgb('#7c7b86'); B.fill(cx - 8, cy - 1, 16, 4, (lx, ly) => a8mul(I, ly === 0 ? 1.4 : 1)); B.rect(cx - 3, cy + 3, 6, 3, a8mul(I, 0.8)); B.rect(cx - 6, cy + 6, 12, 2, a8mul(I, 0.7));
    B.line(cx - 6, cy - 8, cx + 4, cy - 2, a8rgb('#946036'), 2); B.rect(cx - 9, cy - 10, 6, 4, a8rgb('#a3a2ac')); },
  alchemy: (B, cx, cy) => { B.ell(cx, cy + 3, 6, 5, a8rgb('#7a2a9a')); B.ell(cx - 1, cy + 2, 5, 4, a8rgb('#b050d8')); B.ell(cx - 3, cy, 1, 1, [255, 220, 255]); B.rect(cx - 2, cy - 7, 4, 6, a8rgb('#c8e0f0')); B.rect(cx - 3, cy - 8, 6, 2, a8rgb('#8a6a40')); },
  guild: (B, cx, cy) => { B.fill(cx - 7, cy - 7, 14, 15, (lx, ly) => { if (ly > 8 && Math.abs(lx - 6.5) > (14 - ly) * 1.1) return null; return a8mul(a8rgb('#a01a2a'), lx < 3 ? 1.2 : 1); }); B.rect(cx - 1, cy - 5, 2, 11, a8rgb('#f0c040')); B.rect(cx - 5, cy - 2, 10, 2, a8rgb('#f0c040')); },
  magic: (B, cx, cy) => { const C_ = a8rgb('#a0e0ff'); for (let i = -7; i <= 7; i++) { B.px(cx + i, cy, C_, 1 - Math.abs(i) / 8); B.px(cx, cy + i, C_, 1 - Math.abs(i) / 8); } B.ell(cx, cy, 2, 2, [255, 255, 255]); },
};
// ---------- molino (torre fija + aspas con 12 posiciones, giro suave) ----------
function a8MillTower() {
  const B = a8Buf(112, 152), cx = 56, ST = a8rgb('#d6cab2'), RF = ['#4a160e', '#7a2818', '#a83a24', '#cc5a38', '#ec8a5a'].map(a8rgb);
  for (let y = 60; y < 152; y++) { const hw = 18 + (y - 60) * 0.14; for (let x = Math.round(cx - hw); x < Math.round(cx + hw); x++) {
      const u = (x + 0.5 - (cx - hw)) / (2 * hw), th = Math.asin(Math.max(-1, Math.min(1, (x + 0.5 - cx) / hw))), row = Math.floor((y - 60) / 8), bi = Math.floor((th + row * 0.21) / 0.34), ly = (y - 60) % 8, edge = Math.abs(((th + row * 0.21) / 0.34) % 1) < 0.08;
      let k = 0.62 + 0.5 * Math.pow(Math.sin(Math.PI * u), 0.7) - 0.2 * u + (R7.h(bi, row, 5) - 0.5) * 0.12; if (ly === 7 || edge) k *= 0.72; else if (ly === 0) k *= 1.1;
      let c = a8mul(ST, k); if (y > 140) c = a8mul(c, 0.92); B.px(x, y, c); } }
  for (let x = 36; x < 77; x++) for (let y = 144; y < 152; y++) { const s = Math.floor((x + (y > 147 ? 5 : 0)) / 9); B.px(x, y, (x + (y > 147 ? 5 : 0)) % 9 === 0 || y === 147 ? A8_MORT : a8mul(A8_STONE, 0.9 + R7.h(s, y > 147 ? 1 : 0, 3) * 0.25 + (y === 144 || y === 148 ? 0.15 : 0))); }
  // puerta, ventanas
  { const x0 = 49, y0 = 120, dw = 14, r = 7; B.fill(x0 - 3, y0 - 3, dw + 6, 34, (lx, ly, X, Y) => { const dx = X + 0.5 - (x0 + r), dy = Y + 0.5 - (y0 + r), inA = Y < y0 + r, d = Math.sqrt(dx * dx + dy * dy), ins = inA ? d <= r : X >= x0 && X < x0 + dw, ring = inA ? d <= r + 3 : X >= x0 - 3 && X < x0 + dw + 3; if (Y > 144) return null;
      if (ins) { const p = (X - x0) % 5; return a8mul(a8rgb('#74502f'), (p === 0 ? 0.55 : p === 1 ? 1.15 : 1) * (inA ? 0.85 : 1) * (Math.abs(Y - 134) <= 1 ? 0.6 : 1)); } if (ring) return a8mul(A8_STONE, 0.95 + (inA ? 0.1 : 0)); return null; });
    B.ell(59, 133, 1, 1, a8rgb('#e0b040')); }
  for (const [wx, wy, w, h] of [[51, 94, 10, 12], [53, 72, 6, 8]]) { B.rect(wx - 2, wy - 2, w + 4, h + 4, a8rgb('#3e2818')); B.fill(wx, wy, w, h, (lx, ly) => a8mix(a8rgb('#fff1b8'), a8rgb('#e88c3c'), ly / h)); B.rect(wx + w / 2 - 1, wy, 1, h, a8rgb('#3e2818')); B.rect(wx - 3, wy + h + 2, w + 6, 2, a8mul(A8_STONE, 1.2)); }
  // galería de madera y tejado cónico
  B.fill(30, 60, 52, 6, (lx, ly) => a8mul(a8rgb('#6e4426'), ly === 0 ? 1.4 : ly === 5 ? 0.55 : 1 - (lx % 6 === 0 ? 0.25 : 0)));
  for (let y = 30; y < 62; y++) { const t = (y - 30) / 32, hw = 2 + t * 25; for (let x = Math.round(cx - hw); x < Math.round(cx + hw); x++) { const u = (x + 0.5 - (cx - hw)) / (2 * hw), row = Math.floor((y - 30) / 5), ly = (y - 30) % 5, ti = Math.floor((u * (6 + row * 2)) + (row % 2) * 0.5);
      let k = 0.6 + 0.55 * Math.pow(Math.sin(Math.PI * u), 0.8) - 0.25 * u + (R7.h(ti, row, 8) - 0.5) * 0.14; if (ly === 4) k *= 0.66; else if (ly === 0) k *= 1.1;
      B.px(x, y, k >= 1 ? a8mix(RF[2], RF[4], Math.min(1, (k - 1) * 2.4)) : a8mix(RF[0], RF[2], Math.max(0, (k - 0.4) / 0.6))); } }
  B.rect(55, 22, 2, 9, a8rgb('#3a3a40')); B.ell(56, 22, 2, 2, a8rgb('#e0b040'));
  return B;
}
function a8MillFrame(f, T) {
  const B = a8Buf(112, 152); B.d.set(T.d); const hx = 56, hy = 62, SA = a8rgb('#efe4cc'), WDc = a8rgb('#7a4c29');
  const arms = [0, 1, 2, 3].map(k => k * Math.PI / 2 + f * Math.PI / 24);
  for (let y = hy - 52; y < hy + 52; y++) for (let x = hx - 52; x < hx + 52; x++) { const dx = x + 0.5 - hx, dy = y + 0.5 - hy; if (dx * dx + dy * dy > 51 * 51) continue;
    for (const a of arms) { const ca = Math.cos(a), sa = Math.sin(a), al = dx * ca + dy * sa, ac = -dx * sa + dy * ca; if (al < 3 || al > 50) continue;
      if (Math.abs(ac) <= 1.3) { B.px(x, y, a8mul(WDc, ac < 0 ? 1.25 : 0.85)); break; }
      if (ac > 1.3 && ac <= 13 && al >= 12 && al <= 48) { const bar = (al - 12) % 6 < 1 || ac > 12 || al > 47 || Math.abs(ac - 7) < 0.6; if (bar) { B.px(x, y, a8mul(WDc, 1.05)); break; }
        const sh = 0.86 + 0.18 * Math.sin((ac - 1.3) / 11.7 * Math.PI) + Math.cos(a + 0.8) * 0.05; B.px(x, y, a8mul(SA, sh), 0.94); break; } } }
  B.ell(hx, hy, 5, 5, a8rgb('#5e381e')); B.ell(hx - 1, hy - 1, 4, 4, a8rgb('#946036')); B.ell(hx, hy, 2, 2, a8rgb('#424149')); B.px(hx - 1, hy - 1, a8rgb('#a3a2ac'));
  B.outline('#24160f'); return B.canvas();
}
// ---------- fachada del restaurante (rs_door, 48×50) ----------
function a8Resto() {
  const B = a8Buf(96, 100), PL = a8rgb('#efe2c2'), RF = A8_ROOF.red.c.map(a8rgb), TM = A8_WALL.albor.tim.map(a8rgb), GR = a8rgb('#2c5e4a');
  B.fill(4, 28, 88, 72, (lx, ly, X, Y) => { let k = 1 + (a8vn(X, Y, 41, 8) - 0.5) * 0.08 + (R7.h(X, Y, 42) - 0.5) * 0.04; if (lx < 4) k += 0.08; if (lx > 82) k -= 0.14; if (ly < 14) k *= 0.62 + ly * 0.027; return a8mul(PL, k); });
  for (const x of [4, 86]) B.fill(x, 30, 6, 62, (lx) => TM[lx === 0 ? 4 : lx < 3 ? 3 : lx < 5 ? 2 : 0]);
  for (let y = 0; y < 32; y++) { const half = 6 + (y / 32) * 42; for (let x = Math.round(48 - half); x < Math.round(48 + half); x++) { const row = Math.floor((31 - y) / 8), ly = (31 - y) % 8, tx = x + (row % 2) * 6, lx = tx % 12, u = (lx + 0.5) / 12;
      let k = (0.82 + 0.3 * Math.sin(Math.PI * u) - 0.12 * u) * (0.9 + R7.h(Math.floor(tx / 12), row, 43) * 0.18); if (ly >= 6) k *= 0.68; else if (ly === 1) k *= 1.1; if (lx === 0) k *= 0.7; k *= 1.06 - (x / 96) * 0.12;
      const e = Math.min(x - (48 - half), 48 + half - x); if (e < 3) k = e < 1 ? 0.55 : 1.25;
      B.px(x, y, k >= 1 ? a8mix(RF[2], RF[4], Math.min(1, (k - 1) * 2.6)) : a8mix(RF[0], RF[2], Math.max(0, (k - 0.45) / 0.55))); } }
  B.rect(0, 31, 96, 2, RF[0]); B.ell(48, 2, 3, 3, a8rgb('#e0b040')); B.px(47, 1, a8rgb('#fff0a0'));
  // letrero dorado
  B.fill(10, 34, 76, 15, (lx, ly) => { if (lx < 2 || lx > 73 || ly < 2 || ly > 12) return a8mul(a8rgb('#c89a3a'), ly < 1 || lx < 1 ? 1.4 : ly > 13 ? 0.7 : 1); return a8mul(a8rgb('#3a2214'), 0.9 + (R7.h(lx >> 2, ly, 44) - 0.5) * 0.15 + (ly === 2 ? 0.25 : 0)); });
  // toldo
  const AW = a8rgb('#b8283a'), CR = a8rgb('#f6eedd');
  for (let x = 6; x < 90; x++) { const st = Math.floor((x - 6) / 10) % 2, lx = (x - 6) % 10, sc = Math.sqrt(Math.max(0, 1 - ((lx - 4.5) / 5) ** 2)) * 3; for (let y = 0; y < 12 + sc; y++) B.px(x, 51 + y, a8mul(st ? AW : CR, (y < 8 ? 0.84 + y * 0.02 : 1.02 - (y - 8) * 0.05) * (lx === 0 ? 0.85 : 1))); }
  for (let y = 66; y < 72; y++) for (let x = 6; x < 90; x++) B.mul(x, y, 0.7 + (y - 66) * 0.05);
  // ventanas grandes
  for (const wx of [12, 66]) { B.rect(wx - 3, 67, 24, 22, TM[1]); B.rect(wx - 2, 68, 22, 20, TM[3]);
    B.fill(wx, 70, 18, 16, (lx, ly) => { let c = a8mix(a8rgb('#fff2c0'), a8rgb('#e8903c'), ly / 16); if (ly > 9 && lx > 2 && lx < 15) c = a8mix(c, a8rgb('#f7f2e8'), ly === 10 ? 0.9 : 0.55); if (ly === 9 && (lx === 6 || lx === 12)) c = a8rgb('#fff8d0'); return c; });
    for (let i = 0; i < 10; i++) B.px(wx + 3 + i, wy(i), [255, 255, 255], 0.3); B.rect(wx + 8, 70, 2, 16, TM[2]);
    B.fill(wx - 4, 88, 26, 3, (lx, ly) => a8mul(A8_STONE, ly === 0 ? 1.3 : 0.9));
    B.fill(wx - 2, 91, 22, 4, (lx, ly) => a8mul(TM[3], ly === 0 ? 1.25 : 0.85)); for (let i = 0; i < 20; i += 3) { B.ell(wx + i, 90, 2, 2, a8rgb(i % 2 ? '#3e7a34' : '#5a9a40')); B.rect(wx + i, 88, 2, 2, a8rgb(['#ff5a7a', '#ffd040', '#ffffff'][(i / 3) % 3 | 0])); } }
  function wy(i) { return 83 - i; }
  // puerta acristalada en arco
  { const x0 = 38, y0 = 64, dw = 20, r = 10; B.fill(x0 - 4, y0 - 4, dw + 8, 40, (lx, ly, X, Y) => { const dx = X + 0.5 - 48, dy = Y + 0.5 - (y0 + r), inA = Y < y0 + r, d = Math.sqrt(dx * dx + dy * dy), ins = inA ? d <= r : X >= x0 && X < x0 + dw, ring = inA ? d <= r + 4 : X >= x0 - 4 && X < x0 + dw + 4; if (Y >= 98) return null;
      if (ins) { const glass = Y < 84 && Math.abs(X + 0.5 - 48) > 1.5 && X > x0 + 2 && X < x0 + dw - 3 && (!inA || d < r - 2.5); if (glass) return a8mix(a8rgb('#fff0b8'), a8rgb('#f0a050'), (Y - y0) / 20); return a8mul(GR, (X === x0 || X === x0 + dw - 1 ? 0.6 : 1) * (Math.abs(X + 0.5 - 48) < 1 ? 0.6 : 1) * (Y > 86 && (X - x0) % 5 === 0 ? 0.75 : 1)); }
      if (ring) return a8mul(a8rgb('#c89a3a'), inA ? 0.9 + (dy < 0 ? 0.25 : 0) : (X < 48 ? 1.1 : 0.8)); return null; });
    B.ell(45, 88, 1, 1, a8rgb('#ffe080')); B.ell(51, 88, 1, 1, a8rgb('#ffe080')); B.fill(32, 97, 32, 3, (lx, ly) => a8mul(A8_STONE, ly === 0 ? 1.3 : 0.85)); }
  // faroles de pared y macetas
  for (const lx of [31, 65]) { B.rect(lx - 1, 70, 2, 3, a8rgb('#2e2c34')); B.fill(lx - 3, 73, 6, 8, (x, y) => x === 0 || x === 5 || y === 0 || y === 7 ? a8rgb('#2e2c34') : a8mix(a8rgb('#fff6c8'), a8rgb('#ffb040'), y / 7)); B.rect(lx - 4, 72, 8, 1, a8rgb('#2e2c34')); }
  for (const px of [6, 82]) { B.fill(px, 90, 10, 8, (lx, ly) => a8mul(a8rgb('#a8562a'), (lx < 2 ? 1.2 : lx > 7 ? 0.75 : 1) * (ly === 0 ? 1.3 : 1))); B.ell(px + 5, 84, 6, 6, a8rgb('#2e6a30')); B.ell(px + 4, 83, 5, 5, a8rgb('#3e8a3a')); B.ell(px + 3, 81, 2, 2, a8rgb('#6ab85a')); }
  B.outline('#24160f');
  const c = B.canvas(), g = c.getContext('2d'); g.font = 'bold 11px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const t = L2('RESTAURANTE', 'RESTAURANT'); g.fillStyle = '#1a0e08'; g.fillText(t, 48, 42.5, 70); g.fillStyle = '#ffd860'; g.fillText(t, 48, 41.5, 70);
  return c;
}
// ---------- farol de calle (18×36) ----------
function a8Lamp(kind) {
  const B = a8Buf(36, 72), IR = a8rgb('#2e2c34'), IH = a8rgb('#6e6c78'), GL = a => a8mix(a8rgb('#fff8d8'), a8rgb('#ffb848'), a);
  if (kind === 'iron') { B.fill(16, 18, 4, 50, (lx) => lx === 0 ? IH : lx === 3 ? a8mul(IR, 0.6) : IR); B.fill(11, 62, 14, 6, (lx, ly) => a8mul(IR, ly === 0 ? 1.6 : 1)); B.fill(13, 58, 10, 4, (lx, ly) => a8mul(IR, ly === 0 ? 1.5 : 1));
    B.fill(10, 6, 16, 3, (lx, ly) => a8mul(IR, ly === 0 ? 1.7 : 1)); B.ell(18, 4, 3, 2, IR); B.px(17, 2, IH);
    B.fill(11, 9, 14, 12, (lx, ly) => { if (lx === 0 || lx === 13 || lx === 6 || lx === 7) return lx === 0 ? IH : IR; const d = Math.hypot(lx - 6.5, ly - 6) / 8; return GL(Math.min(1, d)); }); B.fill(10, 21, 16, 2, () => IR); }
  else { B.fill(6, 12, 6, 56, (lx, ly, X, Y) => a8mul(a8rgb('#7a4c29'), (lx === 0 ? 1.3 : lx === 5 ? 0.6 : 1) * (0.92 + a8vn(X * 3, Y * 0.3, 7, 3) * 0.16))); B.fill(2, 64, 14, 5, (lx, ly) => a8mul(A8_STONE, ly === 0 ? 1.3 : 0.9));
    B.fill(6, 12, 22, 4, (lx, ly) => a8mul(a8rgb('#7a4c29'), ly === 0 ? 1.3 : ly === 3 ? 0.6 : 1)); B.line(9, 16, 15, 12, a8rgb('#5e381e'), 2); B.rect(22, 16, 2, 4, IR);
    B.fill(17, 20, 12, 3, (lx, ly) => a8mul(IR, ly === 0 ? 1.6 : 1)); B.fill(18, 23, 10, 12, (lx, ly) => { if (lx === 0 || lx === 9 || lx === 4 || lx === 5) return lx === 0 ? IH : IR; return GL(Math.min(1, Math.hypot(lx - 4.5, ly - 6) / 7)); }); B.fill(17, 35, 12, 2, () => IR); B.rect(21, 37, 4, 1, IR); }
  B.outline('#1a1418'); return B.canvas();
}
// ---------- enganche: sprite normal + su HD colgada ----------
// A8_OBJ[clave] = { p(o, src, f) -> lienzo 2×, n: fotogramas (animados), fps, v(o) -> variante } (se rellena en v768b)
const A8_OBJ = {};
function a8Job(it) { A8.q.push(it); }
function a8Need(r, f, gen) { const c = r && r.c; if (!c || c.h2 || c.a8q) return; c.a8q = 1;
  a8Job((function* () { if (A8.off) { c.a8q = 0; return; } if (gen) { const it = f(); let x; while (!(x = it.next()).done) { yield; if (A8.off) { c.a8q = 0; return; } } c.h2 = x.value; } else c.h2 = f(); c.h2u = A8.fr; A8.live.add(c); })()); }
// animados: fotogramas propios (se devuelven en lugar del sprite normal cuando están todos listos)
function a8Anim(key, r, n, fps, paint) { let A = A8.an[key]; const t = G.t;
  if (A && A.ok) { A.u = A8.fr; return A.fr[Math.floor(t * fps) % n]; }
  if (!A) { A = A8.an[key] = { fr: [], ok: 0, n, fps, u: A8.fr }; const src = r.c, extra = r;
    for (let f = 0; f < n; f++) a8Job((function* () { if (A.dead || A8.off) return; const c1 = mkCanvas(src.width, src.height); c1.getContext('2d').drawImage(src, 0, 0); const pv = paint(f); if (pv && typeof pv.next === 'function') { let st; while (!(st = pv.next()).done) yield; c1.h2 = st.value; } else c1.h2 = pv; if (A.dead) return; A.fr[f] = Object.assign({}, extra, { c: c1 }); if (A.fr.filter(Boolean).length === n) A.ok = 1; })()); }
  return r; }
A8.an = {};
function a8Mill(r) { return a8Anim('windmill', r, 12, 9, f => { if (!A8.wmT) A8.wmT = a8MillTower(); return a8MillFrame(f, A8.wmT); }); }
// techo por orden dentro de cada estilo (los vecinos nunca repiten el mismo, cosa que el hash sí podía hacer)
function a8Rank(o) { const M = G.map; if (!M || !M.objs) return null; if (A8.rkM !== M) { A8.rkM = M; A8.rk = {}; const n = {};
    for (const b of M.objs.filter(b => b.k === 'bld' && b.spec && A8_VAR[b.spec.style]).sort((a, b) => a.ty - b.ty || a.tx - b.tx)) { const st = b.spec.style; A8.rk[b.id] = n[st] = (n[st] == null ? (a8Hid(st) % 7) : n[st] + 1); } }
  return A8.rk[o.id] != null ? A8.rk[o.id] : null; }
hookAfter('objSprite', (r, o) => {
  if (!r || !o || HDS < 2 || A8.off) return;
  // 7.70: camino rápido (cada objeto visible pasa por aquí en cada fotograma): animación ya lista o dibujo ya hecho/en cola
  const a = o._a8a; if (a) { if (!a.dead) { a.u = A8.fr; return a.fr[Math.floor(G.t * a.fps) % a.n]; } o._a8a = null; }
  const c0 = r.c; if (c0 && (c0.h2 || c0.a8q)) return;
  const k = o.k;
  if (k === 'bld') { if (o.spec && A8_STYLE.has(o.spec.style)) a8Need(r, () => a8HouseG(o.spec, r.c, a8Hid(String(o.id) + ':' + o.tx + ':' + o.ty), a8Rank(o)), 1); return; }
  if (k === 'windmill') { const res = a8Mill(r), A = A8.an.windmill; if (A && A.ok) o._a8a = A; return res; }
  if (k === 'lantern') { a8Need(r, () => a8Lamp(o.kind)); return; }
  const key = k === 'furn' ? 'furn:' + o.f : k, D = A8_OBJ[key];
  if (D) { const v = D.v ? D.v(o) : ''; if (D.n) { const kk = key + '|' + v, res = a8Anim(kk, r, D.n, D.fps, f => D.p(o, r.c, f)), A = A8.an[kk]; if (A && A.ok) o._a8a = A; return res; } a8Need(r, () => D.g ? D.g(o, r.c) : D.p(o, r.c, 0), !!D.g); return; }
  if (key === 'furn:rs_door') { a8Need(r, a8Resto); return; }
  if (r.c && !r.trunk && !A8_SKIP.has(key) && !/_inv$/.test(key)) a8Need(r, () => a8RemasterG(r.c, A8_MAT[key] || 'flat'), 1);
});
{ const D = ctx.drawImage; ctx.drawImage = function (i, a, b, c, d, e, f, g, h) { const n = arguments.length;   // 7.70: sin `arguments.apply` (cada drawImage del juego pasa por aquí)
    if (n === 3) { if (i && i.h2 && HDS > 1 && !A8.off) { i.h2u = A8.fr; return D.call(this, i.h2, a, b, i.width, i.height); } return D.call(this, i, a, b); }
    return n === 5 ? D.call(this, i, a, b, c, d) : D.call(this, i, a, b, c, d, e, f, g, h); }; }
V33_TICKS.push(() => { if (!A8.q.length) return; const t0 = performance.now(), bud = OPT.on || (typeof A7 !== 'undefined' && A7.fps.v && A7.fps.v < 40) ? 1.2 : 3;
  while (A8.q.length && performance.now() - t0 < bud) { const j = A8.q[0]; let d = true; try { d = j.next().done; } catch (e) { if (typeof errOnce === 'function') errOnce('a8', e); } if (d) A8.q.shift(); } });
// en ratos libres: prepara lo de la aldea antes de llegar
function a8Warm() { const W = G.world; if (!W || !G.map || !G.map.isWorld || HDS < 2 || A8.q.length) return; const P = G.P, d = t => Math.hypot((t.x0 + t.x1) * 8 - P.x, (t.y0 + t.y1) * 8 - P.y), t = TOWNS.filter(t => !A8.wd[t.k] && d(t) < 1400).sort((a, b) => d(a) - d(b))[0]; if (!t) return; A8.wd[t.k] = 1;
  // 7.69: un objeto por paso de la cola (antes todos en el mismo fotograma: ~0,2 s a CPU×4 al acercarse a un pueblo)
  const L = W.objs.filter(o => o.tx >= t.x0 - 4 && o.tx <= t.x1 + 4 && o.ty >= t.y0 - 4 && o.ty <= t.y1 + 4 && (o.k === 'bld' || o.k === 'windmill' || o.k === 'lantern' || A8_OBJ[o.k === 'furn' ? 'furn:' + o.f : o.k] || (o.k === 'furn' && o.f === 'rs_door')));
  a8Job((function* () { for (const o of L) { if (G.map !== W) return; objSprite(o); yield; } })()); }
A8.wd = {}; A8.wt = 0; V33_TICKS.push(dt => { A8.wt += dt || 0; if (A8.wt < 2.5) return; A8.wt = 0; if (G.t > 6) try { a8Warm(); } catch (e) {} });

// ---------------------------------------------------------------------------------------------------------------
// Tirones: la montura de forma (Lobo de Escarcha / Draco de Brasa) construía su atlas entero dentro del render la
// primera vez que se veía (≈0,2 s en un teléfono rápido, casi 1 s en uno lento). Ahora, si quien la lleva no eres
// tú, se ve un caballo un momento y el atlas se prepara cuando estás quieto; las tuyas se preparan al cargar.
// ---------------------------------------------------------------------------------------------------------------
const A8_SRM = { want: new Set() };
function a8SrmReady(k) { return !!srmAtlas['_srm' + k]; }
// 7.69: el atlas se arma a trozos en la cola A8.q y solo con lo que usa genMount (caminar, 3 direcciones × 4
// fotogramas), con el mismo aspecto que srmAtlas. Hasta que está listo se ve un caballo (también la tuya, que se
// prepara al cargar la partida).
function* a8SrmG(k) { const P = G.P; if (!P) return; let L; try { L = heroLook(P.cls, P.app, { weapon: 1, sr: k === 'lobo_escarcha' ? 'lobo' : 'dragon', sf: 2 }); } catch (e) { return; }
  const wolf = k === 'lobo_escarcha', FW = wolf ? 48 : 80, FH = wolf ? 48 : 64, idx = {}; let col = 0; for (const a of HERO_ANIMS) { idx[a] = col; col += (ANIMS[a] || [0, 1])[1]; }
  let Q; if (wolf) { L.srFur = MNT_ICE.map(c => C(c)); L.eyes = 'celeste'; } else { L.hair = MNT_FIRE.map(c => C(c)); Q = drgPal(L); }
  const lo = mkCanvas(FW * col, FH * 4), lx = lo.getContext('2d'); lx.imageSmoothingEnabled = false; yield;
  for (const di of [0, 1, 3]) { const dir = DIRS[di]; for (let f = 0; f < 4; f++) { const x = (idx.walk + f) * FW, y = di * FH;
      if (wolf) { const p = new Pix(FW * 2, FH * 2); drawWolf(p, L, dir, 'walk', f); p.outline(OUTL, false); lx.drawImage(p.canvas(), x, y, FW, FH); }
      else lx.drawImage(drgForm(dir, DRG_A.walk || 'idle', f, Q).canvas(), x, y);
      yield; } }
  srmAtlas['_srm' + k] = { img: lo, fw: FW, fh: FH, idx, ax: FW >> 1, ay: FH - (wolf ? 4 : 5) };}
hookAround('genMount', (next, k, dir, f) => {
  if ((k !== 'lobo_escarcha' && k !== 'draco_brasa') || typeof srmAtlas !== 'function' || a8SrmReady(k)) return next(k, dir, f);
  if (!A8_SRM.q) A8_SRM.q = {}; if (!A8_SRM.q[k] && G.P) { A8_SRM.q[k] = 1; a8Job(a8SrmG(k)); }
  return next('caballo', dir, f); });
V33_TICKS.push(() => { const P = G.P; if (!P || G.t < 4 || A8_SRM.init) return; A8_SRM.init = 1; A8_SRM.q = A8_SRM.q || {};
  for (const k of ['lobo_escarcha', 'draco_brasa']) if ((P.mounts || []).includes(k) && !A8_SRM.q[k] && !a8SrmReady(k)) { A8_SRM.q[k] = 1; a8Job(a8SrmG(k)); } });
