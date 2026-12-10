// ================= v7.86: PAÍSES EN HD (edificios, objetos de la calle, coches y taxis) =================
// Pedido de Sergio: «haz con cada país existente cada casa, cada estructura, objetos, taxis y todo en HD, sin lag».
// Los países (Japón, Lima, Lima Norte, México, España, Trujillo, Cusco, Machu Picchu y sus desiertos) tienen unos
// 70.000 objetos de unos 600 dibujos distintos hechos con rectángulos planos. Ya pasaban por el remasterizador de la
// 7.68 (EPX 2× + bisel), que con rectángulos planos casi no cambia nada. Aquí se sustituye, solo en esos mapas, por un
// pintor de fachadas a 2× que reconoce cada pieza del dibujo (zonas del mismo color) y le da material:
//   · paredes: estuco con grano y luz de arriba, sombra bajo cornisas, toldos, letreros y balcones;
//   · cristales: más oscuros arriba, cielo reflejado abajo y reflejos en diagonal, con marco y alféizar iluminado;
//   · ventanas encendidas: luz cálida que sale del centro; letreros con brillo arriba; tejas y detalles con bisel;
//   · copas de árboles y plantas: el relieve de hojas de la 7.68; contorno suave en todo.
// Coches, taxis, combis, buses, Metropolitano, tren, motos, vochos, vespas y aviones también (sus sprites).
// Sin lag: es la misma cola A8.q de la 7.68 (presupuesto de 1,2-3 ms por fotograma, nada tras cambiar de mapa), el
// mismo único drawImage y la misma memoria vigilada por a7Gc (lo no visto se suelta). Cada dibujo se prepara una vez.
const A86_MAPS = new Set(['japon', 'jp_osore', 'peru', 'lima', 'lima_norte', 'ln_desierto', 'mexico', 'mx_desierto', 'espana', 'trujillo', 'cusco', 'machupicchu', 'brasil']);
const A86 = { on: 1 };
function a86On() { const M = G.map; return A86.on && !!M && A86_MAPS.has(M.id); }
// tipos de pieza
const A86T = { FLAT: 0, WALL: 1, GLASS: 2, LIT: 3, DARK: 4, SIGN: 5, LEAF: 6, DET: 7, SEMI: 8 };
function* a86G(src, seed) {
  const w = src.width, h = src.height; if (w < 3 || h < 3 || w * h > 170000) return null;
  yield; const d = src.getContext('2d').getImageData(0, 0, w, h).data, n = w * h, K = new Int32Array(n), AL = new Uint8Array(n);
  for (let i = 0; i < n; i++) { const a = d[i * 4 + 3]; AL[i] = a; K[i] = a < 40 ? -1 : (d[i * 4] << 16) | (d[i * 4 + 1] << 8) | d[i * 4 + 2]; }
  yield; let ops = 0;
  // piezas: zonas conexas del mismo color
  const lab = new Int32Array(n).fill(-1), st = new Int32Array(n), X0 = [], Y0 = [], X1 = [], Y1 = [], CN = [], CC = [];
  let nc = 0, rows = 0;
  for (let i0 = 0; i0 < n; i0++) { if (K[i0] < 0 || lab[i0] >= 0) continue; const col = K[i0]; let sp = 0, x0 = w, y0 = h, x1 = 0, y1 = 0, cnt = 0; st[sp++] = i0; lab[i0] = nc;
    const cr = (col >> 16) & 255, cg = (col >> 8) & 255, cb = col & 255, same = j => { const k = K[j]; return k >= 0 && lab[j] < 0 && Math.abs(((k >> 16) & 255) - cr) + Math.abs(((k >> 8) & 255) - cg) + Math.abs((k & 255) - cb) <= 16; };
    while (sp) { if (++ops >= 2500) { ops = 0; yield; } const i = st[--sp], x = i % w, y = (i / w) | 0; cnt++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (x > 0 && same(i - 1)) { lab[i - 1] = nc; st[sp++] = i - 1; } if (x < w - 1 && same(i + 1)) { lab[i + 1] = nc; st[sp++] = i + 1; }
      if (y > 0 && same(i - w)) { lab[i - w] = nc; st[sp++] = i - w; } if (y < h - 1 && same(i + w)) { lab[i + w] = nc; st[sp++] = i + w; } }
    X0.push(x0); Y0.push(y0); X1.push(x1); Y1.push(y1); CN.push(cnt); CC.push(col); nc++; if (++rows % 400 === 0) yield; }
  yield;
  // borde contra el aire (las copas y plantas lo tienen; las paredes con ventanas no)
  const ET = new Int32Array(nc); for (let i = 0; i < n; i++) { if (i % 20000 === 19999) yield; const l = lab[i]; if (l < 0) continue; const x = i % w, y = (i / w) | 0;
    if (x === 0 || y === 0 || x === w - 1 || y === h - 1 || K[i - 1] < 0 || K[i + 1] < 0 || K[i - w] < 0 || K[i + w] < 0) ET[l]++; }
  // material de cada pieza
  const TY = new Uint8Array(nc), FR = new Uint8Array(nc); let leafPx = 0, opq = 0;
  for (let c = 0; c < nc; c++) { const k = CC[c], r = (k >> 16) & 255, g = (k >> 8) & 255, b = k & 255, L = r * 0.3 + g * 0.59 + b * 0.11, mx = Math.max(r, g, b), mn = Math.min(r, g, b),
      bw = X1[c] - X0[c] + 1, bh = Y1[c] - Y0[c] + 1, cnt = CN[c], fill = cnt / (bw * bh); let t;
    if (Math.min(bw, bh) <= 1 || cnt <= 3) t = A86T.FLAT;
    else if (((g > r + 12 && g > b + 4 && fill < 0.86) || (fill < 0.7 && cnt >= 30)) && ET[c] > cnt * 0.12 && cnt >= 6 && bw * bh < 4000 && bh >= 5 && bw < bh * 5) t = A86T.LEAF;
    else if (b > r + 14 && b >= g - 12 && cnt * 4 < n && ((L < 150 && cnt < 6000) || (b > r + 30 && L < 205 && cnt < 500))) t = A86T.GLASS;
    else if (r > 205 && g > 175 && b >= 105 && b < 215 && r - b > 35) t = A86T.LIT;
    else if (L < 44) t = A86T.DARK;
    else if (cnt >= 70 && bw >= 8 && bh >= 6 && fill > 0.45) t = (mx - mn) / (mx || 1) > 0.55 && mx > 150 && L < 170 && cnt < 2500 ? A86T.SIGN : A86T.WALL;
    else if ((mx - mn) / (mx || 1) > 0.5 && mx > 150 && cnt >= 16) t = A86T.SIGN;
    else t = A86T.DET;
    TY[c] = t; opq += cnt; FR[c] = t === A86T.GLASS && fill > 0.85 && bw >= 3 && bh >= 3 && bw <= 30 && bh <= 30 && bw < bh * 4 && bh < bw * 4 ? 1 : 0; if (t === A86T.LEAF) leafPx += cnt; }
  // casi todo hojas (árboles, palmeras, arbustos): el relieve de hojas de la 7.68 queda mejor
  if (opq && leafPx / opq > 0.45 && typeof a8RemasterG === 'function') { A86.leafG = (A86.leafG || 0) + 1; return yield* a86Leaf(src); }
  // EPX sobre las piezas (diagonales suaves en tejados, toldos y ruedas sin emborronar)
  const W = w * 2, H = h * 2, E = new Int32Array(W * H), at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? -1 : lab[y * w + x];
  const ry = Math.max(1, Math.floor(1500 / w));
  for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) { const P = at(x, y), A = at(x, y - 1), B = at(x + 1, y), C = at(x - 1, y), D = at(x, y + 1); let p1 = P, p2 = P, p3 = P, p4 = P;
      if (C === A && C !== D && A !== B && C >= 0) p1 = A; if (A === B && A !== C && B !== D && A >= 0) p2 = B; if (D === C && D !== B && C !== A && D >= 0) p3 = C; if (B === D && B !== A && D !== C && B >= 0) p4 = D;
      const o = y * 2 * W + x * 2; E[o] = p1; E[o + 1] = p2; E[o + W] = p3; E[o + W + 1] = p4; } if (y % ry === ry - 1) yield; }
  yield;
  const O = new Uint8ClampedArray(W * H * 4), hh = R7.h, vn = a8vn, sd = seed | 0, RY = Math.max(1, Math.floor(1800 / W)), NZ = a86Nz(), ox = sd & 127, oy = (sd >> 7) & 127;
  for (let Y = 0; Y < H; Y++) { for (let X = 0; X < W; X++) { const q = Y * W + X, c = E[q], si = (Y >> 1) * w + (X >> 1), oi = q * 4;
      if (c < 0) { const a = AL[si]; if (a > 0 && K[si] < 0) { O[oi] = d[si * 4]; O[oi + 1] = d[si * 4 + 1]; O[oi + 2] = d[si * 4 + 2]; O[oi + 3] = a; } continue; }
      const k = K[si] >= 0 && lab[si] === c ? K[si] : CC[c], t = TY[c]; let r = (k >> 16) & 255, g = (k >> 8) & 255, b = k & 255;
      const lx = X - X0[c] * 2, ly = Y - Y0[c] * 2, cw = (X1[c] - X0[c] + 1) * 2, ch = (Y1[c] - Y0[c] + 1) * 2, v = ly / ch;
      let s = 1, mr = 0, mg = 0, mb = 0, mk = 0, HZ = 0.5;   // mezcla con un color (mk = cuánto)
      const u1 = Y >= 1 ? E[q - W] : -1;
      if (t === A86T.WALL) {
        s = 1.05 - 0.1 * v; const nz = ((X + ox) & 127) + (((Y + oy) & 127) << 7); s *= 1 + (NZ[0][nz] - 0.5) * 0.022 + (NZ[1][nz] - 0.5) * 0.03 + ((HZ = hh(X, Y, sd)) - 0.5) * 0.03;
        // sombra bajo lo que sobresale (cornisas, toldos, letreros, balcones); alféizar claro bajo los cristales
        const u2 = Y >= 2 ? E[q - 2 * W] : -1, u3 = Y >= 3 ? E[q - 3 * W] : -1;
        if (u1 >= 0 && u1 !== c && TY[u1] === A86T.GLASS) s *= 1.26; else if (u2 >= 0 && u2 !== c && TY[u2] === A86T.GLASS) s *= 0.8;
        else if (u1 !== c && u1 >= 0) s *= 0.72; else if (u2 !== c && u2 >= 0) s *= 0.84; else if (u3 !== c && u3 >= 0) s *= 0.93;
        const l1 = X >= 1 ? E[q - 1] : -1; if (l1 >= 0 && l1 !== c && TY[l1] === A86T.GLASS) s *= 1.16; else if (l1 >= 0 && l1 !== c && TY[l1] !== A86T.WALL) s *= 0.9;
        const r1 = X + 1 < W ? E[q + 1] : -1; if (r1 >= 0 && r1 !== c && TY[r1] === A86T.GLASS) s *= 0.86;
        if (ch > 16 && ly > ch - 7) s *= 0.8 + (ch - ly) * 0.028;   // contacto con el suelo
        const hz = HZ; if (hz < 0.035) s *= 0.93; else if (hz > 0.975) s *= 1.05;   // grano del estuco
      } else if (t === A86T.GLASS) {
        s = 0.74 + 0.36 * v; mr = 168; mg = 206; mb = 240; mk = Math.max(0, v - 0.45) * 0.38;
        const P = Math.max(10, Math.min(cw, ch) * 1.6), ph = hh(X0[c], Y0[c], sd + 7) * P, dd = ((lx + (ch - ly) * 0.75 + ph) % P + P) % P;
        if (dd < P * 0.16) { mr = 236; mg = 246; mb = 255; mk = 0.34; } else if (dd > P * 0.24 && dd < P * 0.3) { mr = 236; mg = 246; mb = 255; mk = 0.18; }
        if (ly < 2) s *= 0.66; else if (lx < 1) s *= 0.84; if (ly >= ch - 1 && ch > 4) s *= 1.12;
        // ventana con marco claro (solo cristales con forma de ventana)
        if (FR[c] && (lx === 0 || ly === 0 || lx === cw - 1 || ly === ch - 1)) { mk = 0; r = 236; g = 232; b = 222; s = ly === 0 || lx === 0 ? 1.04 : 0.82; }
        else if (FR[c] && (lx === 1 || ly === 1)) s *= 0.72;
      } else if (t === A86T.LIT) {
        const ux = (lx + 0.5) / cw - 0.5, uy = (ly + 0.5) / ch - 0.45, dc = Math.min(1, Math.hypot(ux * 1.6, uy * 1.3) * 1.9); mr = 255; mg = 250; mb = 224; mk = (1 - dc) * 0.55;
        if (ly < 2) s = 0.8; else s = 1 - dc * 0.08;
      } else if (t === A86T.DARK) {
        s = 0.8 + 0.3 * v; if (ly < 2) s *= 0.8;
      } else if (t === A86T.SIGN) {
        s = v < 0.3 ? 1.1 - v * 0.2 : 1.02 - v * 0.08; if (ly === 0) s = 1.22; if (ly >= ch - 1) s = 0.76; if (lx === 0) s *= 1.06; if (lx >= cw - 1) s *= 0.86;
        if (u1 >= 0 && u1 !== c && ly < 3 && TY[u1] !== A86T.SIGN) s *= 0.9;
      } else if (t === A86T.LEAF) {
        s = 0.78 + 0.44 * NZ[1][((X + ox) & 127) + (((Y + oy) & 127) << 7)] + 0.12 * (1 - v); if (s > 1.05) { mr = 230; mg = 240; mb = 150; mk = Math.min(0.25, (s - 1.05) * 0.8); }
      } else if (t === A86T.DET) {
        s = 1 + (hh(X >> 1, Y >> 1, sd) - 0.5) * 0.05; if (ly === 0) s *= 1.16; else if (lx === 0) s *= 1.07; if (ly >= ch - 1) s *= 0.78; else if (lx >= cw - 1) s *= 0.9;
        if (u1 >= 0 && u1 !== c && ly >= 1 && ly < 3) s *= 0.9;
      } else { if (u1 >= 0 && u1 !== c && TY[u1] !== A86T.FLAT && TY[c] === A86T.FLAT && t === A86T.FLAT && (TY[u1] === A86T.WALL || TY[u1] === A86T.DET)) s = 0.92; }
      if (t !== A86T.LIT && t !== A86T.FLAT) s *= 1.035 - 0.07 * X / W;   // volumen: luz desde la izquierda
      if (mk > 0) { r += (mr - r) * mk; g += (mg - g) * mk; b += (mb - b) * mk; }
      if (s < 0.9 && t !== A86T.DARK) { const m = Math.min(0.25, (0.9 - s) * 0.7); r += (38 - r) * m; g += (46 - g) * m; b += (84 - b) * m; }   // sombras frías
      if (s >= 1) { const m = Math.min(1, (s - 1) * 1.3); r += (255 - r) * m; g += (250 - g) * m; b += (238 - b) * m; } else { r *= s; g *= s; b *= s; }
      O[oi] = r; O[oi + 1] = g; O[oi + 2] = b; O[oi + 3] = AL[si] < 230 ? AL[si] : 255; }
    if (Y % RY === 0) yield; }
  yield;
  // contorno suave (oscuro, sin tapar las sombras semitransparentes)
  const O2 = new Uint8ClampedArray(O), RY2 = Math.max(1, Math.floor(5000 / W));
  for (let Y = 0; Y < H; Y++) { for (let X = 0; X < W; X++) { const i = (Y * W + X) * 4; if (O[i + 3] > 40) continue;
      const nb = (X > 0 && O[i - 1] > 200) || (X < W - 1 && O[i + 7] > 200) || (Y > 0 && O[i - W * 4 + 3] > 200) || (Y < H - 1 && O[i + W * 4 + 3] > 200); if (!nb) continue;
      const a0 = O[i + 3] / 255, a = 0.82; O2[i] = (20 * a + O[i] * a0 * (1 - a)) / (a + a0 * (1 - a)); O2[i + 1] = (14 * a + O[i + 1] * a0 * (1 - a)) / (a + a0 * (1 - a)); O2[i + 2] = (22 * a + O[i + 2] * a0 * (1 - a)) / (a + a0 * (1 - a)); O2[i + 3] = (a + a0 * (1 - a)) * 255; }
    if (Y % RY2 === 0) yield; }
  const cv = mkCanvas(W, H), cg = cv.getContext('2d'), im = cg.createImageData(W, H); im.data.set(O2); cg.putImageData(im, 0, 0); A86.made = (A86.made || 0) + 1; return cv;
}
// ruido precalculado (128×128, se repite): antes eran 8 hash por píxel
function a86Nz() { if (A86.nz) return A86.nz; const a = new Float32Array(16384), b = new Float32Array(16384);
  for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { a[y * 128 + x] = a8vn(x, y, 31, 11); b[y * 128 + x] = a8vn(x, y, 37, 3.2); } return (A86.nz = [a, b]); }
const A86_RM = a8RemasterG;   // el de la 7.68 (los ganchos se instalan al final)
function* a86Leaf(src) { return yield* A86_RM(src, 'leaf'); }
function a86Seed(c) { return ((c.width * 73856093) ^ (c.height * 19349663)) & 0xffff; }
// el remasterizador de la 7.68 se sustituye en los países (los árboles siguen con su relieve de hojas)
hookAround('a8RemasterG', (next, src, mat) => { if (!a86On() || (mat && mat !== 'flat')) return next(src, mat); return a86G(src, a86Seed(src)); });
// vehículos: sus sprites se dibujan con un único drawImage de 3 argumentos, así que basta con colgarles el lienzo 2×
function a86Veh(r) { if (!r || !r.c || r.c.h2 || r.c.a8q || HDS < 2 || A8.off || !a86On()) return; const c = r.c, n0 = A8.q.length; a8Need(r, () => a86G(c, a86Seed(c) + 11), 1); if (A8.q.length > n0 && n0) A8.q.splice(1, 0, A8.q.pop()); }   // los vehículos (pequeños) pasan delante de la cola
A86.cars = new Set();
hookAfter('carSprite', (c) => { if (!c) return; if (A86.cars.size < 200) A86.cars.add(c); if (!c.h2 && !c.a8q) a86Veh({ c }); });
// los coches se crean una sola vez: si la memoria HD los soltó, se vuelven a preparar al volver a un país
A86.ct = 0; V33_TICKS.push(dt => { A86.ct += dt || 0; if (A86.ct < 1.5) return; A86.ct = 0; if (!a86On() || A8.q.length > 40) return; for (const c of A86.cars) if (!c.h2 && !c.a8q) a86Veh({ c }); });
for (const f of ['lmCombi', 'lmBusSprite', 'lmTrainSprite', 'lmMoto', 'mxVocho', 'vespaSpr', 'planeSprite']) hookAfter(f, (r) => { a86Veh(r); });
