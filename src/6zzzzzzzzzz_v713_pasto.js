// ================= 7.13: PASTO CON MATAS DE HOJAS EN EL MUNDO PRINCIPAL =================
// Sergio mandó una referencia (pasto oscuro con matas de hojas, manchas de tierra y luciérnagas) y eligió la muestra.
// Solo en el pasto (T.GRASS) del mundo principal: se pinta en el bloque del mapa al generarlo (M.decorate, también
// cuando el bloque viene del worker), así que no cuesta nada al dibujar. Los colores salen del pasto de cada zona.
// Antes de las flores y detalles de decorateWorld, que quedan encima. Las luciérnagas son un efecto de pantalla.
const V713_TUFTS = [
`......L.......
...L..ML..L...
..LM..MM.LM...
..MM.LMM.MM.L.
L.MML.MMLMM.M.
.MMMMLMMMMMLM.
..MMMDMMDMMM..
.L.MDDMDDMD.L.
.MM.DDDDDD.MM.
..MMDDDDDDMM..
...DDDDDDDD...`,
`....L....L...
.L..ML..LM..L
.ML.MM.LMM.LM
..MMLMMLMM.M.
..MMMMMMMMMM.
...MDMMDMDM..
..MMDDDDDDMM.
...DDDDDDDD..`,
`...L..
.L.ML.
.ML.M.
LMMLM.
.MMDM.
.MDDM.
..DD..`,
`..L.....L..
..ML.L.LM..
L..MLMLM..L
.M.MMMMM.M.
.MMMDMDMMM.
..MDDDDDM..
...DDDDD...`];
const V713_TM = V713_TUFTS.map(s => s.split('\n').map(r => [...r]));
const v713h = (x, y, s) => { let n = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const v713sh = (c, k) => [Math.min(255, c[0] * k), Math.min(255, c[1] * k), Math.min(255, c[2] * k)];
// pasto normal (T.GRASS) o el pasto de los mapas de países, que guardan su suelo en M.lg (código 0 = pasto)
function v713IsG(M, i) { return M.ter[i] === T.GRASS || (M.lg && M.ter[i] === T.FLOOR && M.lg[i] === 0); }
function v713Pasto(M, x, cx, cy) {
  if (typeof v717Pinta === 'function') v717Pinta(M, x, cx, cy);
  const img = x.getImageData(0, 0, 128, 128), d = img.data;
  const px = (X, Y) => { const i = (Y * 128 + X) * 4; return [d[i], d[i + 1], d[i + 2]]; };
  const put = (X, Y, c) => { if (X < 0 || Y < 0 || X > 127 || Y > 127) return; const i = (Y * 128 + X) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; };
  for (let Y = 0; Y < 128; Y++) for (let X = 0; X < 128; X++) { const gx = cx * 8 + (X >> 4), gy = cy * 8 + (Y >> 4), ii = tileAt(M, gx, gy); if (ii < 0 || !v713IsG(M, ii) || (typeof v717Tex === 'function' && v717Tex(M, ii))) continue;
    const i = (Y * 128 + X) * 4, n = 0.76 + 0.16 * TEX.n3[Y * 128 + X]; d[i] *= n * 0.92; d[i + 1] *= n; d[i + 2] *= n * 0.9; }
  for (let ty = -1; ty < 9; ty++) for (let tx = -1; tx < 9; tx++) {
    const gx = cx * 8 + tx, gy = cy * 8 + ty, i = tileAt(M, gx, gy); if (i < 0 || !v713IsG(M, i) || (M.solidO && M.solidO[i]) || (typeof v717Tex === 'function' && v717Tex(M, i))) continue;
    for (let k = 0; k < 2; k++) {
      const r = v713h(gx, gy, 11 + k); if (r > (k ? 0.22 : 0.58)) continue;
      const t = V713_TM[Math.floor(v713h(gx, gy, 21 + k) * V713_TM.length)], ox = tx * 16 + Math.floor(v713h(gx, gy, 31 + k) * 14) - 3, oy = ty * 16 + Math.floor(v713h(gx, gy, 41 + k) * 14) - 2;
      const bx = Math.max(0, Math.min(127, ox + 4)), by = Math.max(0, Math.min(127, oy + t.length - 1)), base = px(bx, by);
      const C = { D: v713sh(base, 0.72), M: [base[0] * 1.15 + 6, base[1] * 1.3 + 8, base[2] * 0.95], L: [Math.min(255, base[0] * 1.5 + 34), Math.min(255, base[1] * 1.5 + 26), Math.min(255, base[2] * 1.05)] };
      t.forEach((row, yy) => row.forEach((ch, xx) => { if (C[ch]) put(ox + xx, oy + yy, C[ch]); }));
    }
    if (v713h(gx, gy, 61) < 0.07) {   // manchita de tierra
      const ox = tx * 16 + 4 + Math.floor(v713h(gx, gy, 62) * 8), oy = ty * 16 + 4 + Math.floor(v713h(gx, gy, 63) * 8), b = [128, 96, 58], b2 = [104, 76, 44];
      for (const [a, c, col] of [[0, 0, b], [1, 0, b], [2, 0, b2], [-1, 1, b2], [0, 1, b], [1, 1, b2], [3, 1, b2]]) put(ox + a, oy + c, col);
    }
  }
  x.putImageData(img, 0, 0);
  if (typeof v716Suelo === 'function') v716Suelo(M, x, cx, cy);
};
// luciérnagas (no en modo optimizado)
function v713Grassy(M, cx, cy) { if (M === G.world) return true; if (M._v713g && M._v713g.t > G.t - 1) return M._v713g.v; let n = 0;
  for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) { const i = tileAt(M, Math.floor((cx + VW * (k + 0.5) / 3) / 16), Math.floor((cy + VH * (j + 0.5) / 3) / 16)); if (i >= 0 && v713IsG(M, i)) n++; }
  M._v713g = { t: G.t, v: n >= 4 }; return n >= 4; }
WORLD_DRAW.push((cx, cy) => { const M = G.map; if (!M || !M.ter || (typeof OPT !== 'undefined' && OPT.on) || !v713Grassy(M, cx, cy)) return;
  // 7.15: solo al atardecer y de noche (Sergio: de día aburre); aparecen y se van poco a poco
  const hr = (G.time / 60) % 24, nf = hr >= 19 || hr < 5 ? 1 : hr >= 17.5 ? (hr - 17.5) / 1.5 : hr < 6.5 ? (6.5 - hr) / 1.5 : 0; if (nf <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 28; k++) { const sx = v713h(k, 1, 5) * VW, sy = v713h(k, 2, 5) * VH, t = G.t * 0.6 + k, x = (sx + Math.sin(t * 0.7) * 10 + VW) % VW, y = sy + Math.cos(t * 0.9) * 6, a = 0.45 + 0.55 * Math.sin(t * 2.3);
    if (a < 0.1) continue; const g = glowSprite(4, k % 3 ? 'rgba(255,220,90,0.9)' : 'rgba(255,150,50,0.9)'); ctx.globalAlpha = a * 0.8 * nf; ctx.drawImage(g, Math.round(x - 4), Math.round(y - 4)); ctx.fillStyle = '#fff4b0'; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); }
  ctx.restore(); ctx.globalAlpha = 1; });
// 7.14: en todos los mapas con pasto (países, islas, casas…), no solo el mundo principal. finishChunk se usa para
// todos los bloques de todos los mapas (también los del worker); el pasto va antes de las decoraciones propias.
hookAround('finishChunk', (next, M, cx, cy, px) => {
  if (!M || !M.ter) return next(M, cx, cy, px);
  const d0 = M.decorate; M.decorate = (x, a, b) => { try { v713Pasto(M, x, a, b); } catch (e) { if (typeof errOnce === 'function') errOnce('v713 pasto', e); } if (d0) d0(x, a, b); };
  try { return next(M, cx, cy, px); } finally { M.decorate = d0; }
});
// los mapas de países (Lima, México, España, Trujillo, Cusco: M.lima; Japón: M.jp) y la selva pintan sus bloques con
// su propio renderChunk, sin finishChunk: ahí el pasto se añade sobre el bloque ya pintado
hookAfter('renderChunk', (cv, M, cx, cy) => { if (!cv || !M || !(M.lima || M.jp || M.selva)) return; try { v713Pasto(M, cv.getContext('2d'), cx, cy); } catch (e) { if (typeof errOnce === 'function') errOnce('v713 pasto país', e); } });
