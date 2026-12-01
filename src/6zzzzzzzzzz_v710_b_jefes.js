// ================= 7.10: JEFES REDISEÑADOS POR SERGIO =================
// El Arquitecto de la Torre, el Monarca del Vacío, la Reina del Vértigo y el Telar Viviente se dibujaban con el
// generador de bestias (óvalos). Sergio mandó diseños nuevos; aquí se usan como dibujo del jefe, igual que el Titán
// Carmesí (6zyzy_v446.js): una imagen HD por jefe (V710_JEFES_SRC, generada por tools/art/jefes710_pack.py) y los
// fotogramas se generan moviéndola (respirar, caminar, golpe y daño). `atlas.hi` es la capa HD que usa atlasBlit.
// No cambian vida, daño, movimientos, botín ni dónde aparecen: solo el dibujo. Mientras la imagen carga se usa el
// dibujo anterior. Gancho sobre mobAtlasFor (sin envolturas nuevas).
const V710J = { img: {}, atl: {}, fly: { reina_vertigo: 1 } };
for (const id of Object.keys(typeof V710_JEFES_SRC === 'object' ? V710_JEFES_SRC : {})) {
  const B = BOSSES[id]; if (!B || !Array.isArray(B.art)) continue;
  B.art = B.art.slice(); B.art[4] = Object.assign({}, B.art[4], { hi: 'v710:' + id });
  const im = new Image(); im.onload = () => { V710J.img[id] = im; for (const e of G.ents) if (e && e.type === 'mob' && e.mid === id) e.atlas = v710Atlas(id); }; im.src = V710_JEFES_SRC[id];
}
function v710Atlas(id) {
  if (V710J.atl[id]) return V710J.atl[id];
  const I = V710J.img[id]; if (!I) return null;
  const W = I.width, H = I.height, FWh = (W + 32) & ~1, FHh = (H + 40) & ~1, FW = FWh >> 1, FH = FHh >> 1, fly = !!V710J.fly[id];
  let N = 0; for (const a in MOBANIM) N = Math.max(N, MOBANIM[a][0] + MOBANIM[a][1]);
  const hi = mkCanvas(FWh * N, FHh * 4), x = hi.getContext('2d'); x.imageSmoothingEnabled = false;
  for (let di = 0; di < 4; di++) for (const a in MOBANIM) for (let f = 0; f < MOBANIM[a][1]; f++) {
    const ox = (MOBANIM[a][0] + f) * FWh, oy = di * FHh; let dx = 0, dy = 0, sy = 1, flash = 0;
    if (a === 'idle') dy = fly ? (f ? -8 : 0) : (f ? -4 : 0);
    else if (a === 'walk') { dy = (f % 2 ? -6 : 0) + (fly ? -4 : 0); dx = [0, 4, 0, -4][f % 4]; }
    else if (a === 'atk') { dy = [-10, 6, 0][f] || 0; sy = [1.05, 0.92, 1][f] || 1; flash = f === 1 ? 0.18 : 0; }
    else if (a === 'hurt') { dx = 6; flash = 0.38; }
    const h2 = Math.round(H * sy); x.drawImage(I, 0, 0, W, H, ox + 16 + dx, oy + FHh - 8 - h2 + dy, W, h2);
    if (flash) { x.save(); x.beginPath(); x.rect(ox, oy, FWh, FHh); x.clip(); x.globalCompositeOperation = 'source-atop'; x.fillStyle = `rgba(255,255,255,${flash})`; x.fillRect(ox, oy, FWh, FHh); x.restore(); }
  }
  const img = mkCanvas(FW * N, FH * 4), ix = img.getContext('2d'); ix.imageSmoothingEnabled = true; ix.drawImage(hi, 0, 0, img.width, img.height);
  const idx = {}; for (const a in MOBANIM) idx[a] = MOBANIM[a][0];
  return V710J.atl[id] = { img, hi, fw: FW, fh: FH, idx, ax: FW >> 1, ay: FH - 4 };
}
hookAround('mobAtlasFor', (next, art) => {
  const h = art && art[4] && art[4].hi;
  if (typeof h === 'string' && h.startsWith('v710:')) { const A = v710Atlas(h.slice(5)); if (A) return A; }
  return next(art);
});
