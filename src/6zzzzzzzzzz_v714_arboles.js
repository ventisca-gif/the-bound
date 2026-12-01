// ================= 7.14: ÁRBOLES, ROCAS Y FRUTAS =================
// Sergio mandó una captura retocada de su juego (árboles con matas de hojas marcadas, rocas suaves) y pidió ese
// estilo y que los árboles den fruta. Solo se retocan los dibujos que ya genera el motor (genTree/genRock con
// hookAfter), así vale para todas las especies, países y variantes:
//  · v714Rim: brillo en el borde de arriba de cada mata de hojas, sombra debajo y algo más de color (en pinos y
//    rocas solo el contorno, porque su textura se confundiría con bordes).
//  · Rocas: luz suave arriba a la izquierda, sombra abajo y matas de pasto al pie (no en nieve ni obsidiana).
//  · Frutales (3 de cada 4 variantes): manzano (roble), limonero (abedul), naranjo (caoba) y platanera (palma), con
//    la fruta en la copa y una o dos caídas al pie. Al talarlos dan esa fruta (V714_FRUTA[sp][0]).
const v714lum = (d, i) => d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;
const v714mix = (d, i, c, k) => { d[i] += (c[0] - d[i]) * k; d[i + 1] += (c[1] - d[i + 1]) * k; d[i + 2] += (c[2] - d[i + 2]) * k; };
const v714hh = (x, y, s) => { let n = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
// frutas que dan los árboles (objeto del juego y colores [oscuro, base, brillo])
const V714_FRUTA = { roble: ['manzana_roja', [120, 20, 22], [208, 44, 38], [255, 140, 110]], abedul: ['ig_limon', [150, 120, 20], [232, 206, 52], [255, 248, 170]],
  caoba: ['naranja_nieve', [160, 70, 10], [240, 132, 30], [255, 205, 120]], palma: ['ig_platano', [150, 110, 20], [236, 200, 60], [255, 240, 150]] };
// brillo en los bordes de arriba de cada mata y sombra abajo, sin tocar el contorno
function v714Rim(cv, warm, steps = true) {
  const W = cv.width, H = cv.height, x = cv.getContext('2d'), im = x.getImageData(0, 0, W, H), d = im.data, A = i => d[i + 3] > 0, src = new Uint8ClampedArray(d);
  const at = (X, Y) => (Y * W + X) * 4, out = (X, Y) => X < 0 || Y < 0 || X >= W || Y >= H || src[at(X, Y) + 3] === 0;
  const edge = (X, Y) => out(X - 1, Y) || out(X + 1, Y) || out(X, Y - 1) || out(X, Y + 1);   // contorno
  const hi = warm ? [235, 255, 150] : [235, 245, 255];
  const L = new Float32Array(W * H); for (let k = 0; k < W * H; k++) L[k] = src[k * 4 + 3] ? v714lum(src, k * 4) : -1;
  const isE = new Uint8Array(W * H); for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) if (src[at(X, Y) + 3] && edge(X, Y)) isE[Y * W + X] = 1;
  for (let Y = 1; Y < H - 1; Y++) for (let X = 1; X < W - 1; X++) { const k = Y * W + X, i = k * 4; if (!src[i + 3] || isE[k]) continue;
    // saturación algo mayor (colores más vivos, como la referencia)
    if (steps) { const m = (d[i] + d[i + 1] + d[i + 2]) / 3; for (let c = 0; c < 3; c++) d[i + c] = m + (d[i + c] - m) * 1.18; }
    const t1 = isE[k - W] || isE[k - 1] || isE[k - W - 1], t2 = !t1 && (isE[k - 2 * W] || isE[k - 2]);
    const st = steps && ((L[k - W] >= 0 && L[k - W] < L[k] - 18) || (L[k - 1] >= 0 && L[k - 1] < L[k] - 18)), st2 = steps && !st && Y > 1 && L[k - 2 * W] >= 0 && L[k - 2 * W] < L[k] - 18;
    if (t1 || st) v714mix(d, i, hi, 0.45); else if (t2 || st2) v714mix(d, i, hi, 0.2);
    else if (isE[k + W] || isE[k + 1]) v714mix(d, i, [10, 20, 30], 0.25);
    else if (steps && (L[k + W] >= 0 && L[k + W] > L[k] + 18)) v714mix(d, i, [10, 20, 30], 0.18);   // sombra bajo cada mata
  }
  x.putImageData(im, 0, 0);
}
function v714Fruits(cv, F, seed, n) {
  const W = cv.width, H = cv.height, x = cv.getContext('2d'), im = x.getImageData(0, 0, W, H), d = im.data, at = (X, Y) => (Y * W + X) * 4;
  const ok = (X, Y) => X > 1 && Y > 1 && X < W - 3 && Y < H - 3 && d[at(X, Y) + 3] && d[at(X + 1, Y + 1) + 3] && d[at(X - 1, Y - 1) + 3] && d[at(X + 2, Y + 2) + 3];
  let put = 0;
  for (let k = 0; k < 60 && put < n; k++) { const X = Math.floor(W * (0.18 + 0.64 * v714hh(k, 1, seed))), Y = Math.floor(H * (0.2 + 0.45 * v714hh(k, 2, seed))); if (!ok(X, Y)) continue;
    const p = (a, b, c) => { const i = at(X + a, Y + b); d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; };
    p(0, 0, F[2]); p(1, 0, F[2]); p(0, 1, F[2]); p(1, 1, F[1]); p(0, 0, F[3]); p(2, 1, F[1]); p(1, 2, F[1]); p(2, 2, F[1]); p(0, 2, F[1]); p(2, 0, F[2]); put++; }
  x.putImageData(im, 0, 0);
}
function v714Fallen(cv, F, ax, ay, seed) {   // una o dos frutas caídas al pie del árbol
  const x = cv.getContext('2d'); for (let k = 0; k < 1 + (v714hh(seed, 3, 9) < 0.5 ? 1 : 0); k++) { const X = Math.round(ax + (v714hh(seed, k, 4) < 0.5 ? -1 : 1) * (7 + v714hh(seed, k, 5) * 7)), Y = ay - 1;
    x.fillStyle = `rgb(${F[1]})`; x.fillRect(X, Y - 1, 3, 2); x.fillStyle = `rgb(${F[2]})`; x.fillRect(X, Y - 2, 2, 2); x.fillStyle = `rgb(${F[3]})`; x.fillRect(X, Y - 2, 1, 1); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(X - 1, Y + 1, 5, 1); }
}
function v714Bananas(cv, F) {   // los cocos marrones de la palmera pasan a ser un racimo de plátanos
  const x = cv.getContext('2d'), im = x.getImageData(0, 0, cv.width, cv.height), d = im.data;
  for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const r = d[i], g = d[i + 1], b = d[i + 2]; if (r > g + 15 && g > b && r < 140 && r > 45) { const c = r > 100 ? F[3] : r > 75 ? F[2] : F[1]; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; } }
  x.putImageData(im, 0, 0);
}
const V714_TREE = (r, sp, v) => { if (!r || !r.canopy) return r;
  const con = sp !== 'pino' && sp !== 'pinonev'; v714Rim(r.canopy, con, con); v714Rim(r.trunk, true, false);
  const F = V714_FRUTA[sp]; if (F && v % 4 !== 3) { if (sp === 'palma') v714Bananas(r.canopy, F); else v714Fruits(r.canopy, F, 77 + v * 13 + sp.length, 7 + (v % 3) * 2); v714Fallen(r.trunk, F, r.ax, r.ay, v + sp.length); }
  return r; };
function v714RockShade(cv) {   // luz suave arriba a la izquierda y sombra abajo
  const W = cv.width, H = cv.height, x = cv.getContext('2d'), im = x.getImageData(0, 0, W, H), d = im.data; let x0 = W, x1 = 0, y0 = H, y1 = 0;
  for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) if (d[(Y * W + X) * 4 + 3]) { x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
  for (let Y = y0; Y <= y1; Y++) for (let X = x0; X <= x1; X++) { const i = (Y * W + X) * 4; if (!d[i + 3] || v714lum(d, i) < 40) continue;
    const t = ((X - x0) / Math.max(1, x1 - x0) * 0.45 + (Y - y0) / Math.max(1, y1 - y0) * 0.75);
    if (t < 0.42) v714mix(d, i, [255, 255, 255], (0.42 - t) * 0.75); else if (t > 0.78) v714mix(d, i, [10, 14, 24], Math.min(0.35, (t - 0.78) * 0.9)); }
  x.putImageData(im, 0, 0);
}
const V714_ROCK = (r, size, v, kind) => { if (!r || !r.c) return r; v714RockShade(r.c); v714Rim(r.c, false, false);
  if (kind === '' || kind === undefined || kind === 'moss' || kind === 'warm') { const c = r.c, x = c.getContext('2d'), W = c.width, H = c.height, im = x.getImageData(0, 0, W, H), d = im.data, at = (X, Y) => (Y * W + X) * 4;
    const G1 = [42, 92, 38], G2 = [86, 150, 60], G3 = [150, 200, 90];
    for (let k = 0; k < (size === 'l' ? 5 : size === 'm' ? 3 : 2); k++) { const X = Math.floor(2 + v714hh(v, k, size.length) * (W - 4)); let Y = H - 1; while (Y > 0 && !d[at(X, Y) + 3]) Y--; if (Y < H * 0.5) continue;
      const pts = [[0, 0, G1], [-1, 0, G1], [1, 0, G1], [0, -1, G2], [-1, -1, G1], [1, -1, G2], [-2, -1, G2], [2, -1, G1], [0, -2, G3], [-1, -2, G2], [1, -3, G3], [-2, -3, G3], [2, -2, G2], [-3, -2, G2], [3, -3, G3], [0, -3, G2]];
      for (const [a, b, c] of pts) { const i = at(X + a, Y + b); if (X + a < 0 || X + a >= W || Y + b < 0) continue; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; } }
    x.putImageData(im, 0, 0); }
  return r; };
hookAfter('genTree', (r, sp, v) => { try { return V714_TREE(r, sp, v); } catch (e) { if (typeof errOnce === 'function') errOnce('v714 árbol', e); } });
hookAfter('genRock', (r, size, v, kind) => { try { return V714_ROCK(r, size, v, kind); } catch (e) { if (typeof errOnce === 'function') errOnce('v714 roca', e); } });
// al talar un frutal, además de la madera, su fruta
hookAround('updateJob', (next, ...a) => {
  const P = G.P, J = P && P.job, o = J && J.o, st = o && o.st, r = next(...a);
  if (J && J.kind === 'tala' && o && o.k === 'tree' && st !== 'stump' && o.st === 'stump') { const F = V714_FRUTA[o.sp]; if (F && ITEMS[F[0]] && ((o.v | 0) % 4) !== 3) { giveItem(F[0], 1 + (Math.random() < 0.4 ? 1 : 0)); burst(o.px, o.py - 24, 8, { sp: 40, up: 30, g: 120, life: 0.6, c: [`rgb(${F[2]})`, `rgb(${F[3]})`] }); } }
  return r;
});
