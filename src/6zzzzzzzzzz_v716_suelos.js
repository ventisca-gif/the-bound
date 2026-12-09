// ================= 7.16: DETALLES DE CADA SUELO Y AGUA (renovación de biomas) =================
// Sergio mandó los 17 biomas repintados como referencia. Igual que las matas del pasto (7.13), se pintan en el bloque
// del mapa al generarlo (sin coste al dibujar), en todos los mapas y deterministas por casilla:
//  arena: matas secas, piedritas y algún hueso · nieve: montoncitos con sombra, cristales de hielo y ramitas ·
//  ceniza: grietas de lava encendidas, piedras oscuras y matas quemadas · suelo morado (DUSK): cristales morados ·
//  barro: charcos y juncos · tierra y piedra: piedritas y grietas · pasto: florecitas de colores ·
//  agua: espuma blanca en la orilla y, al dibujar, destellos que titilan.
// Lo llama v713Pasto al final (mismo bloque y mismos ganchos de finishChunk/renderChunk).
const V716 = {
  solo: true,   // 7.17: Sergio solo quiso arena, nieve y agua; el resto de suelos (pasto incluido) no se toca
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
    const gx = cx * 8 + tx, gy = cy * 8 + ty, i = tileAt(M, gx, gy); if (i < 0 || (M.solidO && M.solidO[i])) continue; const tex = typeof v717Tex === 'function' && v717Tex(M, i);
    const t = M.ter[i], ox = tx * 16, oy = ty * 16, r1 = h(gx, gy, 101), r2 = h(gx, gy, 102), px = ox + 2 + Math.floor(h(gx, gy, 103) * 10), py = oy + 2 + Math.floor(h(gx, gy, 104) * 10);
    if (tex && !(M.ter[i] === T.WATER || M.ter[i] === T.DEEP)) continue;
    if (t === T.SAND) {
      if (r1 < 0.32) spr(r2 < 0.6 ? 'seca' : 'seca2', V716.pal.seca, px, py);
      if (r2 < 0.22) { const c = [170, 156, 132]; put(px + 5, py + 8, c); put(px + 6, py + 8, [130, 118, 100]); put(px + 5, py + 7, [206, 196, 176]); }
      if (h(gx, gy, 105) < 0.015) spr('hueso', V716.pal.hueso, px, py + 3);
    } else if (t === T.SNOW) {
      if (r1 < 0.3) { blob(px + 4, py + 6, 5, 2, [176, 196, 226], 0.45); blob(px + 3, py + 4, 4, 2, [252, 254, 255], 0.9); }
      else if (r1 < 0.48) spr(r2 < 0.6 ? 'hielo' : 'hielo2', V716.pal.hielo, px, py);
      else if (r1 < 0.54) spr('rama', V716.pal.rama, px, py);
    } else if (V716.solo && t !== T.WATER && t !== T.DEEP) { /* 7.17: solo arena, nieve y agua */ } else if (t === T.ASH) {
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

// ---------- suelo HD: el bloque se guarda al doble de resolución con detalles finos (como las referencias) ----------
// El bloque normal (128 px) se amplía ×2 y se le pintan briznas finas, granos de arena, brillos de nieve, ondas y
// espuma en el agua, grietas y piedritas con píxeles de medio tamaño. Se hace una vez al guardar el bloque
// (hookAround storeChunk) y se dibuja con su tamaño normal (render usa CHP × CHP). Sin HD (HDS 1) o en modo
// optimizado se queda el bloque normal.
function v716HD(M, cv, cx, cy) {
  const S = cv.width * 2, H = mkCanvas(S, S), x = H.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(cv, 0, 0, S, S);
  const im = x.getImageData(0, 0, S, S), d = im.data, h = v713h;
  const put = (X, Y, c, a = 1) => { if (X < 0 || Y < 0 || X >= S || Y >= S) return; const i = (Y * S + X) * 4; d[i] += (c[0] - d[i]) * a; d[i + 1] += (c[1] - d[i + 1]) * a; d[i + 2] += (c[2] - d[i + 2]) * a; };
  const get = (X, Y) => { X = Math.max(0, Math.min(S - 1, X)); Y = Math.max(0, Math.min(S - 1, Y)); const i = (Y * S + X) * 4; return [d[i], d[i + 1], d[i + 2]]; };
  const sc = (c, k, add = 0) => [Math.min(255, c[0] * k + add), Math.min(255, c[1] * k + add), Math.min(255, c[2] * k + add * 0.7)];
  const tt = (gx, gy) => { const i = tileAt(M, gx, gy); return i < 0 ? -1 : M.ter[i]; }, wet = t => t === T.WATER || t === T.DEEP;
  const n3 = TEX.n3, nb = (X, Y) => { const fx = (cx * 256 + X) / 2, fy = (cy * 256 + Y) / 2, x0 = Math.floor(fx), y0 = Math.floor(fy), ax = fx - x0, ay = fy - y0, q = (u, v) => n3[((v & 127) * 128) + (u & 127)];
    return (q(x0, y0) * (1 - ax) + q(x0 + 1, y0) * ax) * (1 - ay) + (q(x0, y0 + 1) * (1 - ax) + q(x0 + 1, y0 + 1) * ax) * ay; };
  for (let Y = 0; Y < S; Y++) for (let X = 0; X < S; X++) { const ti = tileAt(M, cx * 8 + (X >> 5), cy * 8 + (Y >> 5)); if (ti < 0) continue; const t0 = M.ter[ti];
    if (t0 !== T.SAND && t0 !== T.SNOW && t0 !== T.WATER && t0 !== T.DEEP) continue; const k = 0.9 + 0.2 * nb(X, Y), i = (Y * S + X) * 4; d[i] *= k; d[i + 1] *= k; d[i + 2] *= k; }
  const peb = (X, Y, b, big) => { const L = sc(b, 1.35, 22), M2 = sc(b, 1.05, 6), D = sc(b, 0.55); const r = big ? 2 : 1;
    for (let yy = -r; yy <= r; yy++) for (let xx = -r - 1; xx <= r + 1; xx++) { if (Math.abs(xx) + Math.abs(yy) > r + 1) continue; put(X + xx, Y + yy, yy < 0 || xx < 0 ? L : M2, 1); }
    for (let xx = -r; xx <= r + 1; xx++) put(X + xx, Y + r + 1, D, 0.8); put(X - r, Y - r, [255, 255, 255], 0.5); };
  for (let ty = 0; ty < 8; ty++) for (let tx = 0; tx < 8; tx++) {
    const gx = cx * 8 + tx, gy = cy * 8 + ty, i = tileAt(M, gx, gy); if (i < 0) continue;
    if (typeof v717Tex === 'function' && v717Tex(M, i) && M.ter[i] !== T.WATER && M.ter[i] !== T.DEEP) continue;
    const t = M.ter[i], ox = tx * 32, oy = ty * 32, solid = M.solidO && M.solidO[i];
    const grass = t === T.GRASS || (M.lg && t === T.FLOOR && M.lg[i] === 0);
    if (grass && !solid && !V716.solo) {
      for (let k = 0; k < 16; k++) {   // briznas finas: raíz oscura, punta clara y brillo
        const X = ox + Math.floor(h(gx, gy, 300 + k) * 31), Y = oy + 4 + Math.floor(h(gx, gy, 320 + k) * 27), L = 5 + Math.floor(h(gx, gy, 340 + k) * 7), lean = h(gx, gy, 360 + k) < 0.5 ? -1 : 1, b = get(X, Y);
        for (let j = 0; j < L; j++) { const f = j / L, c = f < 0.35 ? sc(b, 0.72) : f < 0.8 ? sc(b, 1.18, 8) : sc(b, 1.38, 26); put(X + (j > L * 0.55 ? lean : 0) + (j > L * 0.85 ? lean : 0), Y - j, c, 0.9); }
      }
      for (let k = 0; k < 4; k++) { const X = ox + Math.floor(h(gx, gy, 380 + k) * 32), Y = oy + Math.floor(h(gx, gy, 390 + k) * 32); put(X, Y, sc(get(X, Y), 1.3, 20), 0.6); }
    } else if (t === T.SAND && !solid) {
      for (let k = 0; k < 26; k++) { const X = ox + Math.floor(h(gx, gy, 400 + k) * 32), Y = oy + Math.floor(h(gx, gy, 430 + k) * 32), b = get(X, Y); put(X, Y, k % 3 ? sc(b, 1.12, 10) : sc(b, 0.82), 0.7); }
      if (h(gx, gy, 465) < 0.35) peb(ox + 4 + Math.floor(h(gx, gy, 466) * 24), oy + 4 + Math.floor(h(gx, gy, 467) * 24), [178, 160, 128], h(gx, gy, 468) < 0.3);
      if (h(gx, gy, 460) < 0.55) { const X = ox + 4 + Math.floor(h(gx, gy, 461) * 18), Y = oy + 6 + Math.floor(h(gx, gy, 462) * 20); for (let j = 0; j < 9; j++) { const yy = Y + Math.round(Math.sin(j * 0.6) * 1); put(X + j, yy, sc(get(X + j, yy), 1.22, 16), 0.9); put(X + j, yy + 1, sc(get(X + j, yy + 1), 0.78), 0.8); } }
    } else if (t === T.SNOW && !solid) {
      for (let k = 0; k < 5; k++) { const X = ox + Math.floor(h(gx, gy, 470 + k) * 32), Y = oy + Math.floor(h(gx, gy, 480 + k) * 32); put(X, Y, [255, 255, 255], 0.95); if (k < 2) { put(X - 1, Y, [255, 255, 255], 0.5); put(X + 1, Y, [255, 255, 255], 0.5); put(X, Y - 1, [255, 255, 255], 0.5); put(X, Y + 1, [255, 255, 255], 0.5); } }
      for (let k = 0; k < 10; k++) { const X = ox + Math.floor(h(gx, gy, 490 + k) * 32), Y = oy + Math.floor(h(gx, gy, 500 + k) * 32); put(X, Y, [150, 180, 220], 0.45); }
      if (h(gx, gy, 505) < 0.4) { const X = ox + 6 + Math.floor(h(gx, gy, 506) * 20), Y = oy + 8 + Math.floor(h(gx, gy, 507) * 18); for (let yy = -3; yy <= 3; yy++) for (let xx = -6; xx <= 6; xx++) { const q = xx * xx / 36 + yy * yy / 9; if (q > 1) continue; put(X + xx, Y + yy, yy > 1 ? [170, 196, 230] : yy < -1 ? [255, 255, 255] : [236, 244, 255], 0.85); } }
    } else if (wet(t)) {
      for (let k = 0; k < 4; k++) { const X = ox + Math.floor(h(gx, gy, 510 + k) * 24), Y = oy + 2 + Math.floor(h(gx, gy, 520 + k) * 28), L = 5 + Math.floor(h(gx, gy, 530 + k) * 7); for (let j = 0; j < L; j++) { put(X + j, Y, [220, 242, 255], j === 0 || j === L - 1 ? 0.25 : 0.55); put(X + j, Y + 1, [10, 30, 70], 0.18); } }
      for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { const n = tt(gx + dx, gy + dy); if (n < 0 || wet(n) || n === T.FALL || n === T.BRIDGE) continue;
        for (let k = 0; k < 32; k++) { const w = h(gx * 5 + k, gy * 3 + dx + dy * 2, 540), off = 1 + Math.floor(w * 3), X = dx ? (dx < 0 ? ox + off : ox + 31 - off) : ox + k, Y = dy ? (dy < 0 ? oy + off : oy + 31 - off) : oy + k;
          put(X, Y, [255, 255, 255], 0.6); if (w > 0.7) { const X2 = dx ? X + (dx < 0 ? 3 : -3) : X, Y2 = dy ? Y + (dy < 0 ? 3 : -3) : Y; put(X2, Y2, [230, 246, 255], 0.5); } } }
    } else if (!V716.solo && (t === T.ASH || t === T.DUSK || t === T.STONE || t === T.DIRT || t === T.COBBLE || t === T.MUD) && !solid) {
      for (let k = 0; k < 14; k++) { const X = ox + Math.floor(h(gx, gy, 550 + k) * 32), Y = oy + Math.floor(h(gx, gy, 570 + k) * 32), b = get(X, Y); put(X, Y, k % 2 ? sc(b, 1.2, 12) : sc(b, 0.75), 0.6); }
      if (h(gx, gy, 580) < 0.45) peb(ox + 4 + Math.floor(h(gx, gy, 581) * 24), oy + 4 + Math.floor(h(gx, gy, 582) * 24), sc(get(ox + 16, oy + 16), 1.1), h(gx, gy, 583) < 0.35);
      if (t === T.DUSK && h(gx, gy, 590) < 0.3) { const X = ox + Math.floor(h(gx, gy, 591) * 30), Y = oy + Math.floor(h(gx, gy, 592) * 30); put(X, Y, [230, 190, 255], 0.9); put(X + 1, Y, [180, 120, 240], 0.6); }
    }
  }
  // 7.65: el pasto suave de 7.23 en esta misma pasada (antes volvía a leer y escribir el bloque entero)
  try { if (typeof v723Mask === 'function') { const m = v723Mask(M, cx, cy, S, S); if (m) v723Data(d, m); v723Tips(M, cx, cy); H.v723 = 1; } } catch (e) { if (typeof errOnce === 'function') errOnce('v716 pasto', e); }
  x.putImageData(im, 0, 0); return H;
}
hookAround('storeChunk', (next, M, k, cv) => {
  const r = next(M, k, cv);
  try { if (HDS > 1 && !(typeof OPT !== 'undefined' && OPT.on) && cv && cv.width === CHP) { const e = M.chunks.get(k); if (e && e.cv === cv) e.cv = v716HD(M, cv, k % 4096, Math.floor(k / 4096)); } } catch (e) { if (typeof errOnce === 'function') errOnce('v716 hd', e); }
  return r;
});
