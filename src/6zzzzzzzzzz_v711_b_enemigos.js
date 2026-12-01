// ================= 7.11: JEFES Y ENEMIGOS REDISEÑADOS POR SERGIO =================
// 35 jefes y 52 enemigos que se dibujaban con los generadores de código (óvalos, bloques, figuras simples) usan
// ahora los diseños de Sergio: una imagen HD por id (V711_SRC, generada por tools/art/enemigos711_pack.py). Igual que
// los jefes de la 7.10, los fotogramas se generan moviendo la imagen (respirar, caminar, golpe y daño); los que
// vuelan (def.fly) flotan más. `atlas.hi` es la capa HD. Los dibujos antiguos eran código compartido con otros
// enemigos, así que no ocupaban espacio: no hay nada que borrar. No cambian vida, daño, movimientos ni botín.
// Mientras la imagen carga se usa el dibujo anterior. Gancho sobre mobAtlasFor (sin envolturas nuevas).
const V711 = { img: {}, atl: {}, fly: {} };
for (const id of Object.keys(typeof V711_SRC === 'object' ? V711_SRC : {})) {
  for (const D of [BOSSES[id], MOBS[id]]) {
    if (!D || !Array.isArray(D.art)) continue;
    D.art = D.art.slice(); D.art[4] = Object.assign({}, D.art[4], { hi: 'v711:' + id }); if (D.fly) V711.fly[id] = 1;
  }
  const im = new Image(); im.onload = () => { V711.img[id] = im; for (const e of G.ents) if (e && e.type === 'mob' && e.mid === id) e.atlas = v711Atlas(id); }; im.src = V711_SRC[id];
}
function v711Atlas(id) {
  if (V711.atl[id]) return V711.atl[id];
  const I = V711.img[id]; if (!I) return null;
  const W = I.width, H = I.height, pad = Math.max(10, Math.round(W * 0.08)), FWh = (W + pad * 2) & ~1, FHh = (H + pad + 16) & ~1, FW = FWh >> 1, FH = FHh >> 1, fly = !!V711.fly[id];
  const b = Math.max(2, Math.round(H * 0.035));   // amplitud del movimiento según el tamaño
  let N = 0; for (const a in MOBANIM) N = Math.max(N, MOBANIM[a][0] + MOBANIM[a][1]);
  const hi = mkCanvas(FWh * N, FHh * 4), x = hi.getContext('2d'); x.imageSmoothingEnabled = false;
  for (let di = 0; di < 4; di++) for (const a in MOBANIM) for (let f = 0; f < MOBANIM[a][1]; f++) {
    const ox = (MOBANIM[a][0] + f) * FWh, oy = di * FHh; let dx = 0, dy = 0, sy = 1, flash = 0;
    if (a === 'idle') dy = fly ? (f ? -b * 2 : 0) : (f ? -b : 0);
    else if (a === 'walk') { dy = (f % 2 ? -b * 1.5 : 0) + (fly ? -b : 0); dx = [0, b, 0, -b][f % 4]; }
    else if (a === 'atk') { dy = [-b * 2.5, b * 1.5, 0][f] || 0; sy = [1.05, 0.92, 1][f] || 1; flash = f === 1 ? 0.18 : 0; }
    else if (a === 'hurt') { dx = b * 1.5; flash = 0.38; }
    const h2 = Math.round(H * sy); x.drawImage(I, 0, 0, W, H, ox + pad + Math.round(dx), oy + FHh - 8 - h2 + Math.round(dy), W, h2);
    if (flash) { x.save(); x.beginPath(); x.rect(ox, oy, FWh, FHh); x.clip(); x.globalCompositeOperation = 'source-atop'; x.fillStyle = `rgba(255,255,255,${flash})`; x.fillRect(ox, oy, FWh, FHh); x.restore(); }
  }
  const img = mkCanvas(FW * N, FH * 4), ix = img.getContext('2d'); ix.imageSmoothingEnabled = true; ix.drawImage(hi, 0, 0, img.width, img.height);
  const idx = {}, frames = {}; for (const a in MOBANIM) { idx[a] = MOBANIM[a][0]; frames[a] = MOBANIM[a][1]; }
  return V711.atl[id] = { img, hi, fw: FW, fh: FH, idx, frames, ax: FW >> 1, ay: FH - 4 };
}
hookAround('mobAtlasFor', (next, art) => {
  const h = art && art[4] && art[4].hi;
  if (typeof h === 'string' && h.startsWith('v711:')) { const A = v711Atlas(h.slice(5)); if (A) return A; }
  return next(art);
});
