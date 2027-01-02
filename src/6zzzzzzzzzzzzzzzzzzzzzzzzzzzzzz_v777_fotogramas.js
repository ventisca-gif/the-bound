// ================= 7.77: FOTOGRAMAS RECORTADOS =================
// Cada personaje HD tiene su atlas grande (p. ej. 1248x384 por cazador). Al dibujar un trozo de un atlas que no está
// en la memoria de la GPU (o que el navegador pasó a CPU por leer sus píxeles), el móvil sube el atlas ENTERO en cada
// dibujo: en la Torre de los Portales (~40 cazadores, ~120 MB de atlas) eso daba 13 fps. Ahora cada fotograma que se usa
// se copia una vez a un lienzo pequeño y se dibuja ese: mismo dibujo, píxel a píxel, pero subiendo ~18 KB en vez de 2 MB.
// Solo atlas normales y grandes: los que se pintan a trozos (r133, r143, ídolos, habilidades) y el del aura cosmética
// siguen su camino de siempre.
const FRC = { m: new Map(), n: 0, LIM: 1600, MIN: 256 * 256, on: 1, npc: false };
function frcTrim() { const L = [...FRC.m.entries()].sort((a, b) => a[1].lu - b[1].lu); for (const [src, v] of L) { if (FRC.n <= FRC.LIM >> 1) break; FRC.n -= v.f.size; FRC.m.delete(src); } }
function frcGet(src, sx, sy, sw, sh) { let L = FRC.m.get(src); const t = typeof G !== 'undefined' ? G.t || 0 : 0;
  if (!L) { L = { f: new Map(), lu: t }; FRC.m.set(src, L); } L.lu = t;
  const k = sy * 16384 + sx; let c = L.f.get(k);
  if (!c) { if (FRC.n >= FRC.LIM) { frcTrim(); if (!FRC.m.has(src)) { L = { f: new Map(), lu: t }; FRC.m.set(src, L); } }
    c = mkCanvas(sw, sh); const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(src, sx, sy, sw, sh, 0, 0, sw, sh); L.f.set(k, c); FRC.n++; }
  return c; }
hookBefore('atlasBlit', function (c, A, col, row, x, y, w, h) {
  if (!FRC.on || !A || !c || A.r133 || A.r143 || A.blitHD || A.idolHD || A.svDone || A.ready === false || (A.h && A.h.S && A.own)) return;   // 8.89: los del taller de formas, siempre con su hoja nítida (Tokmar salía borroso)
  if (typeof WDA !== 'undefined' && WDA.active && A === WDA.active.atlas) return;
  let src, s = 2; const lo = OPT.on || FRC.npc;   // 7.78: en modo optimizado, personajes y armaduras sin el atlas HD; 7.80: los NPC siempre sin HD (pedido de Sergio)
  if (lo) { src = A.img; s = 1; }
  else if (A.hi && HDS > 1) src = A.hi;
  else if (HDS > 1 && A.hdL && typeof hdEnsure === 'function' && hdEnsure(A, col, row)) src = A.hd;
  else { src = A.img; s = 1; }
  if (lo && src && src.width && A.fw > 0 && src.width * src.height < FRC.MIN) { A.lu = G.t; const X = col * A.fw, Y = row * A.fh; if (X + A.fw > src.width || Y + A.fh > src.height) c.drawImage(src, X, Y, A.fw, A.fh, x, y, w, h); else c.drawImage(frcGet(src, X, Y, A.fw, A.fh), x, y, w, h); return HOOK_SKIP; }   // atlas pequeño, sin HD; 8.71: también recortado (la hoja vive en la memoria del procesador y cada dibujo costaba 50 veces más)
  if (!src || !src.width || src.width * src.height < FRC.MIN || !(A.fw > 0)) return;
  A.lu = G.t;
  const fw = A.fw * s, fh = A.fh * s, sx = col * fw, sy = row * fh;
  if (sx + fw > src.width || sy + fh > src.height) return;
  c.drawImage(frcGet(src, sx, sy, fw, fh), x, y, w, h);
  return HOOK_SKIP;
});
// al liberar memoria (calidad automática / cambio de mapa grande) se sueltan también los recortes
hookAfter('a7Free', function () { FRC.m.clear(); FRC.n = 0; });
// 7.78: al entrar en modo optimizado se sueltan los atlas HD de personajes ya hechos (se rehacen solos al salir)
hookAfter('optApply', function (r, on) { if (!on || typeof HD_LIVE === 'undefined') return; for (const A of HD_LIVE) { A.hd = null; A.hdX = null; A.hdDone = null; } HD_LIVE.length = 0;
  for (const src of [...FRC.m.keys()]) if (src.width >= 1024) { FRC.n -= FRC.m.get(src).f.size; FRC.m.delete(src); } });
// 7.80: Sergio: «los NPC se deben ver simples»: su ropa se dibuja con el atlas normal (sin HD). Jugadores, compañeros
// de otros jugadores, mascotas y monstruos no cambian.
hookBefore('drawEnt', function (e) { FRC.npc = !!(e && e.type === 'npc'); });
hookAfter('drawEnt', function () { FRC.npc = false; });
