// ================= 7.71 SUELOS HD DE NEREA, EL FONDO MARINO Y EL VELO ROTO =================
// Pedido de Sergio: «la ciudad hundida, sus casas, su textura de suelo, su agua… el Velo Roto». La 7.16 ya dibuja el
// bloque del mapa a 2× (arena, nieve y agua); aquí, solo en estos mapas, se añade relieve y detalle a todos sus suelos:
//  · adoquines y losas: cada piedra con luz arriba a la izquierda y sombra abajo (relieve), juntas más hondas, brillo húmedo
//  · arena del fondo del mar: cáusticas (la red de luz que hace el agua) y conchas pequeñas
//  · barro del pantano: charcos con brillo · tierra: piedritas · pasto del Velo: briznas oscuras · suelo morado: chispas
//  · roca de los bordes: vetas
// El pasto del mundo normal no se toca (Sergio lo pidió así en la 7.17). Se pinta en ratos libres (cola A8.q) y se
// cambia el bloque cuando está listo: sin tirones al entrar. Se apaga con «Dibujos HD» (A8.off) y sin HDS 2.
const A71S = { on: M => !!M && (M.nerea || M.sub || M.vr) && !M.rs7 && !M.sd7 };
function a71Tile(M, X, Y, S, cx, cy) { const i = tileAt(M, cx * 8 + (X >> 5), cy * 8 + (Y >> 5)); return i < 0 ? -1 : M.ter[i]; }
function* a71ChunkG(M, cv, cx, cy) {
  const S = cv.width, g0 = cv.getContext('2d'), im = g0.getImageData(0, 0, S, S), d = im.data, h = R7.h, k2 = S / CHP; yield;
  const L = new Float32Array(S * S); for (let i = 0, j = 0; i < L.length; i++, j += 4) L[i] = d[j] * 0.3 + d[j + 1] * 0.59 + d[j + 2] * 0.11; yield;
  const ox = cx * S, oy = cy * S, sea = M.nerea || M.sub;
  const sh = (i, k) => { d[i] = Math.min(255, d[i] * k); d[i + 1] = Math.min(255, d[i + 1] * k); d[i + 2] = Math.min(255, d[i + 2] * k); };
  const add = (i, r, g, b, a) => { d[i] += (r - d[i]) * a; d[i + 1] += (g - d[i + 1]) * a; d[i + 2] += (b - d[i + 2]) * a; };
  for (let Y = 1; Y < S - 1; Y++) { for (let X = 1; X < S - 1; X++) { const t = a71Tile(M, X, Y, S, cx, cy); if (t < 0 || t === T.VOID) continue; const p = Y * S + X, i = p * 4, wx = ox + X, wy = oy + Y;
      const gx = L[p + 1] - L[p - 1], gy = L[p + S] - L[p - S], hard = t === T.COBBLE || t === T.STONE || t === T.FLOOR || t === T.FACE || t === T.CWALL || t === T.IWALL || t === T.PLANK;
      // relieve: la luz viene de arriba a la izquierda (mismo color, solo más claro u oscuro)
      const e = -(gx + gy) * (hard ? 0.006 : 0.0025); if (e) sh(i, 1 + Math.max(-0.22, Math.min(0.22, e)));
      if (t === T.COBBLE || t === T.FLOOR || t === T.STONE) { if (L[p] < 0.82 * (L[p - 1] + L[p + 1] + L[p - S] + L[p + S]) / 4) sh(i, 0.86);   // juntas
        if (sea && h(wx >> 2, wy >> 2, 71) < 0.03 && L[p] > L[p + S]) add(i, 200, 235, 255, 0.35);                                      // brillo húmedo
        else if (M.vr && t === T.FLOOR && h(wx >> 3, wy >> 3, 72) < 0.02) { const c = Math.abs(((wx * 0.7 + wy) % 23) - 11) < 0.8; if (c) sh(i, 0.7); } }   // grietas de la catedral
      else if (t === T.SAND && sea) { const u = wx * 0.045, v = wy * 0.045, w1 = Math.abs(Math.sin(u * 1.7 + Math.sin(v * 1.3) * 1.4) + Math.sin(v * 1.9 + Math.sin(u * 1.1) * 1.6)), c = 1 - Math.min(1, w1 * 1.6);
        if (c > 0) add(i, 210, 240, 255, c * c * 0.28); }                                                                                        // cáusticas
      else if (t === T.MUD) { const n = a8vn(wx * 0.06, wy * 0.06, 74, 1); if (n < 0.3) { sh(i, 0.78); if (h(wx, wy, 75) < 0.012) add(i, 190, 255, 200, 0.5); } }   // charcos del pantano
      else if (t === T.GRASS && M.vr) { if (h(wx, wy, 76) < 0.05) { sh(i, 1.25); const j = i + S * 4; if (Y < S - 2) sh(j, 0.8); } }                         // briznas
      else if (t === T.DUSK && M.vr) { if (h(wx, wy, 77) < 0.004) add(i, 230, 190, 255, 0.7); }
      else if (t === T.DIRT) { if (h(wx >> 1, wy >> 1, 78) < 0.01) { add(i, 255, 240, 220, 0.3); const j = i + (S + 1) * 4; if (Y < S - 2 && X < S - 2) sh(j, 0.7); } } }
    if (Y % 12 === 0) yield; }
  // conchas y piedritas del fondo del mar
  if (sea) for (let ty = 0; ty < 8; ty++) for (let tx = 0; tx < 8; tx++) { const gx = cx * 8 + tx, gy = cy * 8 + ty, ti = tileAt(M, gx, gy); if (ti < 0 || M.ter[ti] !== T.SAND || (M.solidO && M.solidO[ti]) || h(gx, gy, 79) > 0.16) continue;
    const X = tx * 16 * k2 + 6 + Math.floor(h(gx, gy, 80) * 18), Y = ty * 16 * k2 + 8 + Math.floor(h(gx, gy, 81) * 16), pink = h(gx, gy, 82) < 0.5;
    for (let yy = 0; yy < 4; yy++) for (let xx = -2; xx <= 2; xx++) { if (Math.abs(xx) > 2 - (yy >> 1) + 1 || X + xx < 0 || Y + yy >= S || X + xx >= S) continue; const i = ((Y + yy) * S + X + xx) * 4;
      if (yy === 3) sh(i, 0.75); else add(i, pink ? 250 : 240, pink ? 196 : 232, pink ? 200 : 214, (xx + yy) & 1 ? 0.75 : 0.95); } }
  const c = mkCanvas(S, S); c.getContext('2d').putImageData(im, 0, 0); return c; }
hookAfter('storeChunk', (r, M, k) => { try { if (HDS < 2 || A8.off || !A71S.on(M)) return; const e = M.chunks.get(k); if (!e || !e.cv || e.a71 || e.cv.width !== CHP * 2) return; e.a71 = 1; const cv = e.cv, cx = k % 4096, cy = Math.floor(k / 4096);
  a8Job((function* () { const it = a71ChunkG(M, cv, cx, cy); let x; while (!(x = it.next()).done) { yield; if (A8.off) return; } const e2 = M.chunks.get(k); if (e2 && e2.cv === cv) e2.cv = x.value; })()); } catch (err) { errOnce('a71 suelo', err); } });
