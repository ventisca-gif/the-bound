// ================= 7.16: DETALLES DE CADA SUELO Y AGUA (renovación de biomas) =================
// Sergio mandó los 17 biomas repintados como referencia. Igual que las matas del pasto (7.13), se pintan en el bloque
// del mapa al generarlo (sin coste al dibujar), en todos los mapas y deterministas por casilla:
//  arena: matas secas, piedritas y algún hueso · nieve: montoncitos con sombra, cristales de hielo y ramitas ·
//  ceniza: grietas de lava encendidas, piedras oscuras y matas quemadas · suelo morado (DUSK): cristales morados ·
//  barro: charcos y juncos · tierra y piedra: piedritas y grietas · pasto: florecitas de colores ·
//  agua: espuma blanca en la orilla y, al dibujar, destellos que titilan.
// Lo llama v713Pasto al final (mismo bloque y mismos ganchos de finishChunk/renderChunk).
const V716 = {
  spr: {
    seca: [`.a...a.`, `.ab.ba.`, `..bab..`, `.bbcbb.`, `..ccc..`],
    seca2: [`a..a`, `.ab.`, `bab.`, `.cc.`],
    hielo: [`..a...`, `.aba..`, `.aba.a`, `ab.bab`, `.bcbc.`],
    hielo2: [`.a.`, `aba`, `bcb`],
    rama: [`a...a`, `.a.a.`, `..a..`, `..a..`],
    morado: [`..a..`, `.aba.`, `.aba.`, `.bcb.`],
    morado2: [`.a`, `ab`, `bc`],
    morado3: [`...a`, `a.ab`, `ab.b`, `bcbc`],
    junco: [`a.a.`, `a.a.a`, `bab.b`, `bbbb.`, `.cc..`],
    flor: [`.a.`, `aba`, `.c.`],
    hueso: [`a...a`, `.aaa.`, `a...a`],
  },
  pal: {
    seca: [[236, 212, 142], [192, 156, 82], [138, 102, 50]], hielo: [[236, 252, 255], [150, 212, 242], [86, 146, 200]], rama: [[120, 86, 60]],
    morado: [[236, 186, 255], [168, 98, 228], [86, 36, 136]], junco: [[120, 160, 80], [70, 104, 50], [44, 64, 34]], hueso: [[238, 232, 214]],
    quemada: [[200, 120, 60], [140, 70, 36], [80, 40, 24]],
  },
  flores: [[[255, 255, 255], [255, 220, 90]], [[255, 150, 200], [255, 240, 120]], [[250, 230, 90], [230, 140, 40]], [[180, 160, 255], [255, 255, 200]]],
};
function v716Suelo(M, x, cx, cy) {
  const img = x.getImageData(0, 0, 128, 128), d = img.data, h = v713h;
  const put = (X, Y, c, a = 1) => { if (X < 0 || Y < 0 || X > 127 || Y > 127) return; const i = (Y * 128 + X) * 4; if (a >= 1) { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; } else { d[i] += (c[0] - d[i]) * a; d[i + 1] += (c[1] - d[i + 1]) * a; d[i + 2] += (c[2] - d[i + 2]) * a; } };
  const spr = (k, P, X, Y) => { const S = V716.spr[k]; S.forEach((r, yy) => { for (let xx = 0; xx < r.length; xx++) { const ch = r[xx]; if (ch !== '.') put(X + xx, Y + yy, P['abc'.indexOf(ch)] || P[0]); } }); };
  const blob = (X, Y, rx, ry, c, a) => { for (let yy = -ry; yy <= ry; yy++) for (let xx = -rx; xx <= rx; xx++) if ((xx * xx) / (rx * rx) + (yy * yy) / (ry * ry) <= 1) put(X + xx, Y + yy, c, a); };
  const tt = (gx, gy) => { const i = tileAt(M, gx, gy); return i < 0 ? -1 : M.ter[i]; }, land = t => t >= 0 && t !== T.WATER && t !== T.DEEP && t !== T.FALL && t !== T.LAVA && t !== T.VOID;
  for (let ty = -1; ty < 9; ty++) for (let tx = -1; tx < 9; tx++) {
    const gx = cx * 8 + tx, gy = cy * 8 + ty, i = tileAt(M, gx, gy); if (i < 0 || (M.solidO && M.solidO[i])) continue;
    const t = M.ter[i], ox = tx * 16, oy = ty * 16, r1 = h(gx, gy, 101), r2 = h(gx, gy, 102), px = ox + 2 + Math.floor(h(gx, gy, 103) * 10), py = oy + 2 + Math.floor(h(gx, gy, 104) * 10);
    if (t === T.SAND) {
      if (r1 < 0.32) spr(r2 < 0.6 ? 'seca' : 'seca2', V716.pal.seca, px, py);
      if (r2 < 0.22) { const c = [170, 156, 132]; put(px + 5, py + 8, c); put(px + 6, py + 8, [130, 118, 100]); put(px + 5, py + 7, [206, 196, 176]); }
      if (h(gx, gy, 105) < 0.015) spr('hueso', V716.pal.hueso, px, py + 3);
    } else if (t === T.SNOW) {
      if (r1 < 0.3) { blob(px + 4, py + 6, 5, 2, [176, 196, 226], 0.45); blob(px + 3, py + 4, 4, 2, [252, 254, 255], 0.9); }
      else if (r1 < 0.48) spr(r2 < 0.6 ? 'hielo' : 'hielo2', V716.pal.hielo, px, py);
      else if (r1 < 0.54) spr('rama', V716.pal.rama, px, py);
    } else if (t === T.ASH) {
      const reg = M.isWorld && REGIONS[M.reg[i]] ? REGIONS[M.reg[i]].k : '', vol = reg === 'volcan' || reg === 'nhar' || !M.isWorld;
      if (vol && r1 < 0.2) { let X = px, Y = py; const n = 5 + Math.floor(r2 * 6); for (let k = 0; k < n; k++) { put(X, Y, [255, 120, 30]); put(X, Y - 1, [255, 200, 90], 0.6); X += h(gx, k, 7) < 0.5 ? 1 : 0; Y += h(gx, k, 8) < 0.6 ? 1 : 0; X += k % 2; } }
      else if (r1 < 0.45) spr('seca2', V716.pal.quemada, px, py);
      if (r2 < 0.25) { put(px + 6, py + 9, [60, 52, 52]); put(px + 7, py + 9, [40, 34, 36]); put(px + 6, py + 8, [92, 82, 82]); }
    } else if (t === T.DUSK) {
      if (r1 < 0.13) spr(r2 < 0.4 ? 'morado' : r2 < 0.75 ? 'morado2' : 'morado3', V716.pal.morado, px, py);
      if (r2 < 0.2) { put(px + 6, py + 9, [52, 36, 70]); put(px + 7, py + 9, [36, 24, 50]); put(px + 6, py + 8, [190, 130, 255]); }
    } else if (t === T.MUD) {
      if (r1 < 0.22) { blob(px + 4, py + 6, 5, 2, [40, 52, 46], 0.7); put(px + 2, py + 5, [150, 170, 160], 0.7); put(px + 3, py + 5, [120, 140, 130], 0.6); }
      else if (r1 < 0.45) spr('junco', V716.pal.junco, px, py);
    } else if (t === T.DIRT || t === T.STONE) {
      if (r1 < 0.3) { const c = t === T.STONE ? [96, 96, 108] : [120, 92, 60]; put(px, py, c); put(px + 1, py, c); put(px, py - 1, [c[0] + 50, c[1] + 50, c[2] + 50]); put(px + 1, py + 1, [c[0] - 30, c[1] - 30, c[2] - 30]); }
      if (t === T.STONE && r2 < 0.15) { let X = px, Y = py + 2; for (let k = 0; k < 5; k++) { put(X, Y, [60, 60, 70], 0.7); X += 1; Y += k % 2; } }
    } else if (t === T.GRASS || (M.lg && t === T.FLOOR && M.lg[i] === 0)) {
      if (r1 < 0.07) { const F = V716.flores[Math.floor(r2 * 4)]; spr('flor', [F[0], F[1], [60, 120, 50]], px + 3, py + 4); }
    } else if (t === T.WATER || t === T.DEEP) {
      // espuma en la orilla: puntos claros a lo largo del lado que toca tierra
      for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { if (!land(tt(gx + dx, gy + dy))) continue;
        for (let k = 0; k < 16; k++) { const w = h(gx * 3 + k, gy + dx * 5 + dy * 7, 109), dep = w < 0.5 ? 0 : w < 0.85 ? 1 : 2, X = dx ? (dx < 0 ? ox + dep : ox + 15 - dep) : ox + k, Y = dy ? (dy < 0 ? oy + dep : oy + 15 - dep) : oy + k;
          put(X, Y, [236, 248, 255], dep === 0 ? 0.85 : dep === 1 ? 0.5 : 0.25); } }
    }
  }
  x.putImageData(img, 0, 0);
}
// destellos que titilan sobre el agua (no en modo optimizado)
WORLD_DRAW.push((cx, cy) => { const M = G.map; if (!M || !M.ter || (typeof OPT !== 'undefined' && OPT.on)) return;
  const tx0 = Math.max(0, Math.floor(cx / 16)), ty0 = Math.max(0, Math.floor(cy / 16)), tx1 = Math.min(M.w - 1, Math.floor((cx + VW) / 16)), ty1 = Math.min(M.h - 1, Math.floor((cy + VH) / 16));
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#ffffff';
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) { const t = M.ter[ty * M.w + tx]; if (t !== T.WATER && t !== T.DEEP) continue;
    const r = v713h(tx, ty, 211); if (r > 0.18) continue; const ph = (G.t * 0.9 + r * 37) % 3; if (ph > 1) continue; const a = Math.sin(ph * Math.PI), X = Math.round(tx * 16 + 3 + v713h(tx, ty, 212) * 10 - cx), Y = Math.round(ty * 16 + 3 + v713h(tx, ty, 213) * 10 - cy);
    ctx.globalAlpha = a * 0.9; ctx.fillRect(X, Y, 1, 1); if (a > 0.5) { ctx.globalAlpha = (a - 0.5) * 1.4; ctx.fillRect(X - 1, Y, 3, 1); ctx.fillRect(X, Y - 1, 1, 3); } }
  ctx.restore(); ctx.globalAlpha = 1; });
