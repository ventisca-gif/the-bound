// ================= 7.17: TEXTURAS DE BIOMAS (prueba) =================
// Texturas de 64 × 64 (V717_SRC) que se repiten alineadas al mundo sobre el suelo de cada bioma. Sustituyen el
// color del suelo en el interior de cada casilla y se mezclan en los 3 px del borde con el suelo vecino. Donde hay
// textura no se pintan las matas, flores ni detalles HD de 7.13-7.16 (la textura ya los trae).
const V717 = { px: {}, ready: false, n: 0 };
// [tipo de suelo, región (o '*' para todas), textura]
const V717_MAP = [
  ['GRASS', 'arxar', 'arxar-pasto'], ['GRASS', 'volcan', 'brasa-pasto'], ['GRASS', 'selva', 'yarakai-pasto'], ['GRASS', 'cristal', 'cristalino-suelo'],
  ['GRASS', 'ruinas', 'vael-suelo'], ['GRASS', 'tejidas', 'tejidas-suelo'], ['SNOW', '*', 'picos-nieve'], ['ASH', '*', 'nhar-basalto'], ['DUSK', '*', 'eclipse-suelo'],
  ['SAND', 'desierto', 'sahrim-arena'], ['SAND', '*', 'coral-arena'], ['WATER', '*', 'coral-agua-somera'], ['DEEP', '*', 'coral-agua-profunda'],
];
function v717Tex(M, i) {
  if (!V717.ready || !M || !M.isWorld) return null; const t = M.ter[i], rk = REGIONS[M.reg[i]] ? REGIONS[M.reg[i]].k : '';
  for (const [tn, r, k] of V717_MAP) if (T[tn] === t && (r === '*' || r === rk)) return V717.px[k] || null;
  return null;
}
for (const k in (typeof V717_SRC === 'object' ? V717_SRC : {})) { V717.n++; const im = new Image(); im.onload = () => {
  const c = mkCanvas(64, 64), x = c.getContext('2d'); x.drawImage(im, 0, 0); V717.px[k] = x.getImageData(0, 0, 64, 64).data;
  if (Object.keys(V717.px).length === V717.n) { V717.ready = true; for (const id in G.maps) { const M = G.maps[id]; if (M && M.isWorld && M.chunks) M.chunks.clear(); } } }; im.src = V717_SRC[k]; }
function v717Pinta(M, x, cx, cy) {
  if (!V717.ready || !M.isWorld) return; const img = x.getImageData(0, 0, 128, 128), d = img.data;
  for (let Y = 0; Y < 128; Y++) for (let X = 0; X < 128; X++) {
    const wx = cx * 128 + X, wy = cy * 128 + Y, tx = wx >> 4, ty = wy >> 4, i = tileAt(M, tx, ty); if (i < 0) continue; const P = v717Tex(M, i); if (!P) continue;
    const fx = wx & 15, fy = wy & 15, e = Math.min(fx, fy, 15 - fx, 15 - fy);
    let a = 1; if (e < 3) { const nx = fx < 3 ? -1 : fx > 12 ? 1 : 0, ny = fy < 3 ? -1 : fy > 12 ? 1 : 0, j1 = nx ? tileAt(M, tx + nx, ty) : -1, j2 = ny ? tileAt(M, tx, ty + ny) : -1;
      const diff = (j1 >= 0 && M.ter[j1] !== M.ter[i]) || (j2 >= 0 && M.ter[j2] !== M.ter[i]); if (diff) a = (e + 1) / 4; }
    const s = ((wy & 63) * 64 + (wx & 63)) * 4, o = (Y * 128 + X) * 4; d[o] += (P[s] - d[o]) * a; d[o + 1] += (P[s + 1] - d[o + 1]) * a; d[o + 2] += (P[s + 2] - d[o + 2]) * a;
  }
  x.putImageData(img, 0, 0);
}
