// ================= 8.17: PEINADOS DE REFERENCIA ACOMODADOS (VISTA DE FRENTE) =================
// Pedido de Sergio (con capturas de los peinados 57, 58, 60-63 y 67-68): «acomódalos bien, se ven raros, es un bug».
// Los 13 peinados de src/6zz9zo_peinados_ref.js copian el flequillo de frente de una imagen de referencia (HAIR_REF_PIXELS,
// 76×114) que se reescala al tamaño de la cabeza. Esa imagen era de otra cara, así que el flequillo caía sobre los ojos,
// la nariz y la boca (en «Ondas largas abiertas» parecía barba) y al reescalar quedaban puntos sueltos (el punto que
// flotaba encima de los dos bobs) y motas oscuras en la cara.
// Ahora se dibuja en una lista, se quita lo que tapa la cara (por debajo de la ceja y dentro del óvalo de la cara, salvo
// el mechón ladeado de los estilos de raya al lado, que llega solo hasta la ceja) y los trozos sueltos (menos de 10 píxeles).
// Solo cambia el dibujo de frente de esos peinados; se rehace con el atlas (sin coste por fotograma).
const X17P = { brow: -0.5, faceK: 0.86 };
hookAround('drawReferenceFringe', (next, p, id, hx, hy, rx, ry, hair, second) => {
  if (X17P.off) return next(p, id, hx, hy, rx, ry, hair, second);
  const pts = new Map(), rec = { w: p.w, h: p.h, set: (x, y, c) => { if (c) pts.set(x + ',' + y, [x, y, c]); } };
  next(rec, id, hx, hy, rx, ry, hair, second);
  const S = HAIR_REF_STYLES[id] && HAIR_REF_STYLES[id][2] || {}, halfF = Math.max(3, rx * X17P.faceK), browY = hy + (typeof FACE === 'object' ? FACE.ey : 2) + X17P.brow - 2;
  let keep = [];
  for (const [x, y, c] of pts.values()) {
    const dx = x + 0.5 - hx;
    if (y >= browY && Math.abs(dx) < halfF) continue;                       // sobre los ojos, la nariz, la boca o la barbilla
    keep.push([x, y, c]);
  }
  // rellenar los huecos que deja la imagen de referencia al encogerse : una casilla vacía con 5 o más vecinos de pelo toma el tono más repetido de sus vecinos
  const tone = new Map(hair.map((c, i) => [c, i]));
  for (let pass = 0; pass < 1; pass++) {
    const m = new Map(keep.map(q => [q[0] + ',' + q[1], q[2]])), add = [];
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of keep) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (m.has(x + ',' + y) || (y >= browY && Math.abs(x + 0.5 - hx) < halfF)) continue;
      const cnt = new Map(); let n = 0;
      for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) { const c = m.get((x + ox) + ',' + (y + oy)); if (c !== undefined) { n++; if (c !== hair[0]) cnt.set(c, (cnt.get(c) || 0) + 1); } }
      if (n >= 5 && cnt.size) { let best = null, bn = 0; for (const [c, k] of cnt) if (k > bn) { bn = k; best = c; } add.push([x, y, best]); }
    }
    keep = keep.concat(add);
  }
  // quitar motas y trozos sueltos: grupos de menos de 10 píxeles que no tocan el resto del pelo
  const idx = new Map(keep.map((q, i) => [q[0] + ',' + q[1], i])), grp = new Int32Array(keep.length).fill(-1), size = [];
  for (let i = 0; i < keep.length; i++) { if (grp[i] >= 0) continue; const g = size.length, st = [i]; grp[i] = g; let n = 0;
    while (st.length) { const k = st.pop(); n++; const [x, y] = keep[k]; for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) { const j = idx.get((x + ox) + ',' + (y + oy)); if (j !== undefined && grp[j] < 0) { grp[j] = g; st.push(j); } } }
    size.push(n); }
  // motas oscuras dentro del pelo (contorno rodeado de pelo por los 4 lados) → tono medio
  const col = new Map(keep.map(q => [q[0] + ',' + q[1], q[2]])), D = hair[0];
  for (let i = 0; i < keep.length; i++) { if (size[grp[i]] < 10) continue; let [x, y, c] = keep[i];
    if (c === D) { let n = 0; for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = col.get((x + ox) + ',' + (y + oy)); if (k !== undefined && k !== D) n++; } if (n === 4) c = hair[1]; }
    p.set(x, y, c); }
});

// «Capas abiertas» (57): su imagen de referencia está llena de agujeros y damero, y encogida se ve rota. De frente usa el
// mismo peinado HD que ya llevaba de perfil y de espaldas («lobo_capas», REF_AH[1]): igual en las 4 direcciones y en todas
// las estructuras.
hookAround('drawHero', (next, p, L, dir, anim, f) => {
  const HS = L && L.hs; if (!HS || HS.refHair !== 1 || dir !== 'down' || typeof AH !== 'object' || !AH[REF_AH[1]]) return next(p, L, dir, anim, f);
  const had = Object.prototype.hasOwnProperty.call(HS, 'ah'); HS.ah = REF_AH[1]; delete HS.refHair;
  try { return next(p, L, dir, anim, f); } finally { HS.refHair = 1; if (!had) delete HS.ah; }
});
