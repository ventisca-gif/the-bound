// ================= 7.23: PASTO MÁS SUAVE (muestra B que eligió Sergio) =================
// Sergio: «el pasto normal verde es muy saturado». Vio tres muestras dibujadas con el motor (actual, B suave, C oliva)
// y eligió la B para todos los mapas con pasto (mundo, países, islas y casas) «y demás».
// Una sola conversión de color, solo en los verdes: saturación × 0,72 y el tono 4° hacia el amarillo (más cálido);
// por encima de 0,5 de saturación (verdes neón) se frena más, para que ninguna mata quede chillona.
// Fuera del verde (tierra, flores, agua, piedra) no cambia nada; en los bordes del verde se aplica a medias.
//  · Suelo: sobre cada bloque ya guardado (storeChunk, después del HD de 7.16), solo en las casillas de pasto
//    (v713IsG), con sus matas y detalles. También las puntas del pasto que se mece (M._v718g de 7.18).
//  · Vegetación: árboles, arbustos, retoños, juncos y hierbas (genTree, genBush, genSapling, genReeds, genHerb) y las
//    plantas de EXTRA_SPR (macizos de flores, setos, macetas…).
const V723_S = 0.72, V723_H = 4, V723_C = new Map();
function v723Rgb(r, g, b) {
  const key = (r << 16) | (g << 8) | b; let o = V723_C.get(key); if (o !== undefined) return o;
  const R = r / 255, Gg = g / 255, B = b / 255, mx = Math.max(R, Gg, B), mn = Math.min(R, Gg, B), L = (mx + mn) / 2; let H = 0, S = 0;
  if (mx !== mn) { const d = mx - mn; S = L > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); H = (mx === R ? (Gg - B) / d + (Gg < B ? 6 : 0) : mx === Gg ? (B - R) / d + 2 : (R - Gg) / d + 4) * 60; }
  const w = S < 0.12 ? 0 : H < 55 || H > 175 ? 0 : H < 75 ? (H - 55) / 20 : H > 155 ? (175 - H) / 20 : 1;
  if (w <= 0) o = key; else {
    let S2 = S * (1 - (1 - V723_S) * w); if (S2 > 0.5) S2 = 0.5 + (S2 - 0.5) * (1 - 0.65 * w);   // los verdes neón (matas HD) se frenan más
    const H2 = H - V723_H * w, a = S2 * Math.min(L, 1 - L);
    const f = n => { const k = (n + H2 / 30) % 12; return Math.round((L - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255); };
    o = (f(0) << 16) | (f(8) << 8) | f(4); }
  if (V723_C.size > 60000) V723_C.clear(); V723_C.set(key, o); return o;
}
function v723Data(d, mask) { for (let i = 0, p = 0; i < d.length; i += 4, p++) { if (d[i + 3] === 0 || (mask && !mask[p])) continue; const o = v723Rgb(d[i], d[i + 1], d[i + 2]); d[i] = o >> 16; d[i + 1] = (o >> 8) & 255; d[i + 2] = o & 255; } }
function v723Canvas(cv) { if (!cv || !cv.getContext || !cv.width || !cv.height) return; const x = cv.getContext('2d'), img = x.getImageData(0, 0, cv.width, cv.height); v723Data(img.data); x.putImageData(img, 0, 0); }
// suelo: el bloque ya terminado (pasto de 7.13, matas, flores y detalles), solo en sus casillas de pasto
// 7.65: la máscara y las puntas por separado, para que el HD de 7.16 (v716HD) lo aplique en su misma pasada de píxeles
function v723Mask(M, cx, cy, W, Hh) { const ts = W / 8; let mask = null;
  for (let ty = 0; ty < 8; ty++) for (let tx = 0; tx < 8; tx++) { const i = tileAt(M, cx * 8 + tx, cy * 8 + ty); if (i < 0 || !v713IsG(M, i)) continue; if (!mask) mask = new Uint8Array(W * Hh);
    for (let y = ty * ts; y < ty * ts + ts; y++) mask.fill(1, y * W + tx * ts, y * W + tx * ts + ts); }
  return mask; }
function v723Tips(M, cx, cy) { const tips = M._v718g && M._v718g.get(cx + ',' + cy); if (tips && !tips.v723) { tips.v723 = 1; for (let k = 0; k < tips.length; k += 6) { const o = v723Rgb(tips[k + 2], tips[k + 3], tips[k + 4]); tips[k + 2] = o >> 16; tips[k + 3] = (o >> 8) & 255; tips[k + 4] = o & 255; } } }
function v723Chunk(cv, M, cx, cy) { if (!cv || !cv.getContext || !M || !M.ter) return; try {
  const W = cv.width, Hh = cv.height, mask = v723Mask(M, cx, cy, W, Hh);
  if (!mask) return; const x = cv.getContext('2d'), img = x.getImageData(0, 0, W, Hh); v723Data(img.data, mask); x.putImageData(img, 0, 0);
  v723Tips(M, cx, cy);
} catch (e) { if (typeof errOnce === 'function') errOnce('v723 pasto', e); } }
// el bloque definitivo: storeChunk lo guarda (también los del worker y los países) y, en HD, 7.16 lo cambia por la
// versión al doble con sus propias matas (v716HD); se filtra ese, una sola vez
hookAfter('storeChunk', (r, M, k, cv) => { const e = M && M.chunks && M.chunks.get(k), c = e && e.cv || cv; if (!c || c.v723) return; c.v723 = 1; v723Chunk(c, M, k % 4096, Math.floor(k / 4096)); });
// vegetación: los generadores devuelven un lienzo o un objeto con lienzos (copa, tronco, c…); cada lienzo una vez
const V723_DONE = new WeakSet();
function v723Sprite(r) { try { const one = c => { if (c && c.getContext && !V723_DONE.has(c)) { V723_DONE.add(c); v723Canvas(c); } };
  if (r && r.getContext) one(r); else if (r && typeof r === 'object') for (const k in r) one(r[k]); } catch (e) { if (typeof errOnce === 'function') errOnce('v723 planta', e); } return r; }
for (const fn of ['genTree', 'genBush', 'genSapling', 'genReeds', 'genHerb']) hookAfter(fn, r => { v723Sprite(r); });
// plantas dibujadas en EXTRA_SPR (macizos de flores, setos, macetas…): son propiedades, no funciones globales
if (typeof EXTRA_SPR !== 'undefined') for (const k of Object.keys(EXTRA_SPR)) if (/flower|bush|hedge|plant|fern|vine|ivy|grass|tuft|maceta|planta|seto|arbust/i.test(k) && typeof EXTRA_SPR[k] === 'function') {
  const f = EXTRA_SPR[k]; EXTRA_SPR[k] = function () { return v723Sprite(f.apply(this, arguments)); }; }
