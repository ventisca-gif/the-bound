// ============================================================
// 8.10 · NAVIDAD (e): ropa navideña intercambiable (como las imágenes de Sergio)
//  · Disfraz de árbol de Navidad: fieltro verde con hueco para la cara, espumillón dorado, bolas de colores y estrella.
//  · Botarga de galleta de jengibre: cabezota de galleta con glaseado, ojos de chocolate y sonrisa; cuerpo de galleta con botones.
//  · Vestido de galleta: vestido de jengibre con glaseado ondulado, bolsillos de corazón, medias de rayas y lazo rojo.
//  · Pijama de galleta: mono de jengibre con peto rojo, glaseado en tobillos y gorro de Papá Noel.
//  · Traje de Papá Noel (con barba) y traje de duende (gorro con cascabel y orejas puntiagudas): los llevan también los NPCs.
// Todo con fitKind y los anclajes del fotograma (A.*), así se ajusta solo a todas las estructuras de BODY_T.
// Cada disfraz es un objeto único e intercambiable en el inventario (XM_UNI); al usarlo, sus piezas van al armario.
// ============================================================
const XMC = { G: pal(['#0e3a22', '#155232', '#1d6a40', '#2a8450', '#3ea064']), Gb: pal(['#5a2c12', '#7a3e1a', '#9a5626', '#b86e34', '#d08a48']), R: pal(['#6a0e16', '#9a1620', '#c81e2a', '#e8404a', '#ff7078']),
  W: pal(['#b8c4d4', '#d8e0ea', '#eef2f8', '#fafcff', '#ffffff']), Au: pal(['#8a5a08', '#c08a10', '#e8b020', '#ffd84a', '#fff2a0']), K: pal(['#0e0a0c', '#1e1418', '#2e2228', '#40343a', '#5a4c52']) };
// píxel opaco del personaje que no es del arma (el arma que cruza las piernas no se pinta de galleta)
const xmOpaque = (p, x, y) => { const c = p.get(x, y); if (!uA(c)) return false; const W = p.wcol; return !(W && W[y * p.w + x] === c); };
// recuerda qué píxeles pintó el arma (y con qué color) para no teñirlos con la ropa
hookAround('drawWeapon', (next, p, ...a) => { if (!p || !p.d || p.d.length > 9216) return next(p, ...a); const b = p.d.slice(), r = next(p, ...a), W = p.wcol || (p.wcol = new Uint32Array(p.d.length));
  for (let i = 0; i < b.length; i++) if (p.d[i] !== b[i]) W[i] = p.d[i]; return r; });
// glaseado ondulado (una fila clara que sube y baja)
function xmIcing(p, x0, x1, y, col, col2) { for (let x = x0; x <= x1; x++) { const w = (x & 3); p.set(x, y + (w === 1 ? -1 : w === 3 ? 1 : 0), col); if (col2 && w === 2) p.set(x, y + 1, col2); } }
// ---------------- ÁRBOL DE NAVIDAD ----------------
fitKind('body', 'xm_tree', (p, A, s) => { const { tx0, tw, torsoTop: ty, cx, side, up, d, legTop, base } = A, G = XMC.G;
  const y0 = ty - 1, y1 = Math.max(legTop + 2, base - 3), mid = side ? cx - 0.5 + d * 0.5 : cx - 0.5;
  for (let y = y0; y <= y1; y++) { const t = (y - y0) / Math.max(1, y1 - y0), hw = (side ? tw * 0.45 + 1 : tw * 0.5 + 0.5) + t * (side ? 3.5 : 5);
    for (let x = Math.floor(mid - hw); x <= Math.ceil(mid + hw); x++) { const u = (x + 0.5 - mid) / hw; if (Math.abs(u) > 1) continue; const lit = side ? -u * d : -u; let c = G[lit > 0.45 ? 4 : lit > -0.1 ? 3 : lit > -0.6 ? 2 : 1];
      if (((x + y * 2) & 7) === 0) c = G[Math.max(0, G.indexOf(c) - 1)];   // textura de fieltro
      if (y === y1) c = G[1]; p.set(x, y, c); } }
  // espumillón dorado en guirnaldas diagonales
  for (let k = 0; k < 3; k++) { const yy = y0 + 3 + k * Math.max(3, Math.round((y1 - y0) / 3.2)); if (yy >= y1) break; const t = (yy - y0) / Math.max(1, y1 - y0), hw = (side ? tw * 0.45 + 1 : tw * 0.5) + t * (side ? 3.5 : 5);
    for (let x = Math.floor(mid - hw) + 1; x <= Math.ceil(mid + hw) - 1; x++) { const y = Math.round(yy + (x - mid) * (up ? -0.35 : 0.35) + Math.sin(x * 1.7) * 0.4); if (!xmOpaque(p, x, y)) continue; p.set(x, y, XMC.Au[(x & 1) ? 3 : 2]); if ((x % 3) === 0) p.set(x, y - 1, XMC.Au[4]); } }
  // bolas de colores
  const cols = [XMC.R, pal(['#123a8a', '#1e5ac8', '#3a7ae0', '#6aa0ff', '#a8c8ff']), XMC.Au, pal(['#5a1a6a', '#8a2aa0', '#b04ad0', '#d07af0', '#ecb0ff'])];
  let n = 0; for (let y = y0 + 4; y < y1 - 1; y += 3) for (let x = tx0 - 3; x < tx0 + tw + 3; x += 3) { if (hash2(x + (up ? 50 : 0), y, 33) > 0.42 || !xmOpaque(p, x - 1, y) || !xmOpaque(p, x + 2, y)) continue; const B = cols[n++ % 4]; p.set(x, y, B[3]); p.set(x + 1, y, B[2]); p.set(x, y + 1, B[2]); p.set(x + 1, y + 1, B[1]); p.set(x, y, B[4]); }
}, {});
fitKind('head', 'xm_treehead', (p, A, s) => { const { hx, hy, hrx, hry, side, up, d, ey, headTop } = A, G = XMC.G, rx = hrx * 1.21, ry = hry * 1.2, cx = hx - 0.5 + (side ? d * 0.5 : 0);
  // capucha de fieltro con un hueco para la cara
  const fx = side ? hx + d * 2 - 0.5 : hx - 0.5, fy = ey + 1.6, frx = side ? 3.6 : hrx - 1.6, fry = 3.9;
  for (let y = Math.floor(hy - ry); y <= Math.ceil(hy + ry + 1); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - hy) / ry; if (u * u + v * v > 1) continue;
    if (!up) { const a = (x + 0.5 - fx) / frx, b = (y + 0.5 - fy) / fry; if (a * a + b * b <= 1) continue; }
    const l = -u * 0.6 - v * 0.6; p.set(x, y, G[l > 0.5 ? 4 : l > 0 ? 3 : l > -0.5 ? 2 : 1]); }
  // espumillón dorado alrededor de la cara
  if (!up) for (let k = 0; k < 30; k++) { const a = k / 30 * 6.283, x = Math.round(fx + Math.cos(a) * (frx + 0.6)), y = Math.round(fy + Math.sin(a) * (fry + 0.6)); if (!xmOpaque(p, x, y)) continue; p.set(x, y, XMC.Au[k % 3 ? 3 : 4]); }
  // punta del árbol y estrella
  const top = Math.round(hy - ry), tipX = Math.round(cx); for (let k = 0; k < 4; k++) p.hl(tipX - 3 + k, top - k, 7 - k * 2, G[k ? 3 : 2]);
  const sy = top - 6; for (const [dx, dy, c] of [[0, -2, 4], [0, -1, 3], [-2, 0, 3], [-1, 0, 4], [0, 0, 4], [1, 0, 4], [2, 0, 3], [0, 1, 3], [-1, 2, 2], [1, 2, 2]]) p.set(tipX + dx, sy + dy, XMC.Au[c]);
  for (let k = 0; k < 3; k++) { const x = Math.round(cx - rx + 2 + k * rx * 0.85), y = Math.round(hy - ry * 0.45 + (k % 2) * 2); if (xmOpaque(p, x, y) && !(Math.abs(x - fx) < frx + 1 && Math.abs(y - fy) < fry + 1)) { p.set(x, y, [XMC.R, XMC.Au, XMC.R][k][3]); p.set(x + 1, y, [XMC.R, XMC.Au, XMC.R][k][2]); } }
}, {});
// ---------------- BOTARGA DE GALLETA DE JENGIBRE (cabezota) ----------------
fitKind('head', 'xm_ginghead', (p, A, s) => { const { hx, hy, hrx, hry, side, up, d } = A, Gb = XMC.Gb, W = XMC.W[4], rx = hrx + 3, ry = hry + 3, cx = hx - 0.5 + (side ? d * 0.8 : 0), cy = hy - 0.5;
  p.ball(cx + 0.5, cy + 0.5, rx, ry, [Gb[1], Gb[2], Gb[3], Gb[4]]);
  // glaseado ondulado por el borde
  for (let k = 0; k < 44; k++) { const a = k / 44 * 6.283, rr = 0.82 + ((k & 1) ? 0.06 : 0), x = Math.round(cx + Math.cos(a) * rx * rr), y = Math.round(cy + Math.sin(a) * ry * rr); if (side && Math.cos(a) * d < -0.2 && !up) continue; p.set(x, y, W); }
  if (up) { p.hl(Math.round(cx - 2), Math.round(cy - ry + 2), 4, Gb[4]); return; }
  // ojos de chocolate, mejillas rosas y sonrisa de glaseado
  const ey = Math.round(cy - 1), ex = side ? [Math.round(cx + d * 3.5 - 0.5)] : [Math.round(cx - 4), Math.round(cx + 3)];
  for (const x of ex) { p.rect(x, ey, 2, 3, XMC.K[1]); p.set(x, ey, C('#ffffff')); p.set(x + 1, ey + 2, XMC.K[2]); }
  const ck = C('#f08a9a'); if (!side) { p.rect(Math.round(cx - 7), ey + 3, 2, 1, ck); p.rect(Math.round(cx + 6), ey + 3, 2, 1, ck); } else p.rect(Math.round(cx + d * 6 - (d < 0 ? 1 : 0)), ey + 3, 2, 1, ck);
  const my = ey + 5; if (!side) { for (let k = -3; k <= 3; k++) p.set(Math.round(cx + k), my + (Math.abs(k) < 2 ? 1 : Math.abs(k) < 3 ? 0 : -1), W); }
  else for (let k = 0; k < 4; k++) p.set(Math.round(cx + d * (1 + k)), my + (k < 2 ? 1 : 0), W);
  p.hl(Math.round(cx - rx * 0.45), Math.round(cy - ry * 0.62), 3, Gb[4]);   // brillo de horno
}, { face: true });
fitKind('body', 'xm_gingbody', (p, A, s) => { const { tx0, tw, torsoTop: ty, th, cx, side, up, legTop, base } = A, Gb = XMC.Gb, R = tx0 + tw - 1, W = XMC.W[4];
  for (let y = ty; y < ty + th; y++) for (let x = tx0 - 1; x <= R + 1; x++) { if (!xmOpaque(p, x, y) && (x < tx0 || x > R)) continue; p.set(x, y, Gb[x <= tx0 ? (side ? 2 : 3) : x >= R ? 1 : 2 + ((y + x) % 7 === 0 ? 1 : 0)]); }
  for (let y = legTop; y < base - 2; y++) for (let x = tx0 - 1; x <= R + 1; x++) if (xmOpaque(p, x, y)) p.set(x, y, Gb[(x <= tx0 + 1) ? 3 : 2]);   // piernas de galleta (los zapatos se quedan)
  xmIcing(p, tx0, R, ty + 1, W);   // glaseado en el cuello
  for (let x = tx0 - 1; x <= R + 1; x++) if (xmOpaque(p, x, base - 3) && ((x & 1) || true)) p.set(x, base - 3, (x & 1) ? W : XMC.W[2]);   // glaseado en los tobillos
  if (!up) { const bx = side ? cx + A.d : cx - 1, B = pal(['#1a3aa0', '#2a5ae0', '#5a8aff', '#a0c0ff']); for (let k = 0; k < 3; k++) { const by = ty + 3 + k * Math.max(2, Math.round((th - 4) / 3)); p.set(bx, by, B[2]); p.set(bx + 1, by, B[1]); p.set(bx, by + 1, B[1]); p.set(bx, by, B[3]); } }
}, {});
// ---------------- VESTIDO DE GALLETA, MEDIAS DE RAYAS Y LAZO ----------------
fitKind('body', 'xm_gingdress', (p, A, s) => { const { tx0, tw, torsoTop: ty, th, cx, side, up, d, legTop, base } = A, Gb = XMC.Gb, R = tx0 + tw - 1, W = XMC.W[4];
  const hem = Math.min(base - 4, legTop + Math.max(2, Math.round((base - legTop) * 0.45)));
  // medias de rayas rojas y blancas (debajo del vestido)
  for (let y = legTop; y < base - 1; y++) for (let x = tx0 - 2; x <= R + 2; x++) if (xmOpaque(p, x, y) && y > hem - 1) p.set(x, y, (y & 1) ? XMC.R[2] : XMC.W[3]);
  // cuerpo y falda acampanada
  for (let y = ty; y <= hem; y++) { const fl = y >= ty + th - 2 ? Math.min(3, Math.round((y - (ty + th - 2)) * 0.6) + 1) : 0, x0 = tx0 - fl, x1 = R + fl;
    for (let x = x0; x <= x1; x++) { if (y < legTop && !xmOpaque(p, x, y) && fl === 0) continue; const e = x === x0 ? 1 : x === x1 ? 1 : 0; p.set(x, y, Gb[e ? 1 : (x - x0) < 2 ? 3 : (((x + y) % 6) === 0 ? 3 : 2)]); } }
  xmIcing(p, tx0, R, ty + 1, W);   // cuello ondulado
  { const fl = 3; xmIcing(p, tx0 - fl, R + fl, hem - 1, W, XMC.W[2]); }   // bajo ondulado
  // cintura de glaseado y bolsillos de corazón
  p.hl(tx0, ty + th - 2, tw, XMC.W[2]);
  if (!up) { const hy = Math.round((ty + th + hem) / 2), hs = side ? [cx + d * 1] : [tx0 + 1, R - 3]; for (const x of hs) { for (const [dx, dy] of [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1], [1, 2]]) p.set(x + dx, hy + dy, XMC.R[2]); p.set(x, hy, XMC.R[4]); p.set(x + 1, hy, Gb[2]); } }
  if (!up && !side) { p.set(cx - 1, ty + 3, XMC.R[3]); p.set(cx, ty + 3, XMC.R[2]); p.set(cx - 1, ty + 5, XMC.R[3]); }   // botones de caramelo
}, {});
fitKind('head', 'xm_bow', (p, A, s) => { const { hx, hy, hrx, hry, side, up, d } = A, top = Math.round(hy - hry), R = XMC.R, W = XMC.W[4];
  // diadema roja
  for (let x = Math.round(hx - hrx); x <= Math.round(hx + hrx - 1); x++) { const u = (x + 0.5 - hx) / hrx; const y = Math.round(hy - hry * Math.sqrt(Math.max(0, 1 - u * u)) + 1.2); if (!side || (x - hx) * d > -hrx * 0.6) p.set(x, y, R[2]); }
  // lazo con lunares blancos, a un lado de la cabeza
  const bx = Math.round(side ? hx - d * 1 : hx + 3), by = top; p.ball(bx - 2, by, 2.6, 2.2, [R[1], R[2], R[3]]); p.ball(bx + 3, by, 2.6, 2.2, [R[1], R[2], R[3]]); p.ball(bx + 0.5, by + 0.5, 1.3, 1.3, [R[1], R[2]]);
  p.set(bx - 3, by - 1, W); p.set(bx + 3, by, W); p.set(bx - 1, by + 1, W); p.set(bx + 4, by - 1, W); p.set(bx + 1, by + 2, R[1]); p.set(bx, by + 3, R[1]);
}, {});
// ---------------- PIJAMA DE GALLETA Y GORRO DE PAPÁ NOEL ----------------
fitKind('body', 'xm_gingsuit', (p, A, s) => { const { tx0, tw, torsoTop: ty, th, cx, side, up, d, legTop, base } = A, Gb = XMC.Gb, R = tx0 + tw - 1, W = XMC.W[4];
  for (let y = ty; y < ty + th; y++) for (let x = tx0; x <= R; x++) p.set(x, y, Gb[x === tx0 ? 3 : x === R ? 1 : 2]);
  for (let y = legTop; y < base - 1; y++) for (let x = tx0 - 1; x <= R + 1; x++) if (xmOpaque(p, x, y)) p.set(x, y, Gb[(x <= tx0 + 1) ? 3 : 2]);
  for (let x = tx0 - 1; x <= R + 1; x++) if (xmOpaque(p, x, base - 3)) p.set(x, base - 3, (x & 1) ? W : XMC.W[2]);   // glaseado en tobillos
  xmIcing(p, tx0, R, ty, W);
  if (!up) { const bw = side ? 3 : Math.max(4, tw - 4), bx0 = side ? (d > 0 ? R - 3 : tx0) : tx0 + Math.round((tw - bw) / 2), by0 = ty + 2, by1 = ty + th - 2;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x < bx0 + bw; x++) p.set(x, y, XMC.R[y === by0 ? 3 : x === bx0 ? 3 : 2]);
    p.hl(bx0, by0 - 1, bw, W); for (let y = by0; y <= by1; y++) { p.set(bx0 - 1, y, (y & 1) ? W : XMC.W[2]); p.set(bx0 + bw, y, (y & 1) ? W : XMC.W[2]); }
    if (!side) { p.set(bx0 + 1, by0 + 1, W); p.set(bx0 + bw - 2, by0 + 1, W); } }
  else { p.hl(tx0 + 1, ty + th - 3, tw - 2, XMC.R[2]); }
  p.hl(tx0, ty + th - 1, tw, Gb[1]);
}, {});
// gorro de Papá Noel: cono rojo que cae hacia atrás, ribete de piel blanca y pompón
function xmSantaHat(p, A, beard, Rp, Wp) { const { hx, hy, hrx, hry, side, up, d } = A, R = Rp || XMC.R, W = Wp || XMC.W, top = hy - hry, cx = hx - 0.5;
  // ribete de piel (la banda)
  for (let y = Math.round(top + 1); y <= Math.round(top + 3); y++) for (let x = Math.round(cx - hrx - 0.5); x <= Math.round(cx + hrx + 0.5); x++) { const u = (x + 0.5 - cx) / (hrx + 1); if (Math.abs(u) > 1) continue; p.set(x, y, W[(x + y) % 3 === 0 ? 2 : y === Math.round(top + 1) ? 4 : 3]); }
  // el cono, doblado hacia un lado (al lado contrario de donde mira)
  const fold = side ? -d : 1, h = 7;
  for (let k = 0; k <= h; k++) { const y = Math.round(top + 1 - k), w = Math.max(1, (hrx + 0.5) * (1 - k / (h + 1.5))), sh = fold * k * k * 0.07; for (let x = Math.round(cx - w + sh); x <= Math.round(cx + w + sh); x++) { const l = (x - (cx + sh)) / Math.max(1, w); p.set(x, y, R[l < -0.4 ? 4 : l < 0.3 ? 3 : 2]); } }
  const tipX = Math.round(cx + fold * (hrx * 0.9 + 1.5)), tipY = Math.round(top - h + 3), x0 = Math.round(cx + fold * h * h * 0.07), y0 = Math.round(top + 1 - h); p.line(x0, y0, tipX, tipY, R[2]); p.line(x0, y0 + 1, tipX, tipY + 1, R[3]);
  p.ball(tipX + 0.5, tipY + 0.5, 1.8, 1.8, [W[1], W[2], W[3], W[4]]);
  if (beard && !up) { const ey = A.ey, by0 = ey + 2, by1 = Math.round(hy + hry + 7), bw = side ? 5 : hrx + 1; const bcx = side ? hx - 0.5 + d * 2 : cx;
    for (let y = by0; y <= by1; y++) { const t = (y - by0) / Math.max(1, by1 - by0), w = bw * (1 - Math.pow(t, 2.2) * 0.75) + (t < 0.25 ? 1 : 0); for (let x = Math.round(bcx - w); x <= Math.round(bcx + w); x++) { const n = hash2(x, y, 19); p.set(x, y, W[n < 0.18 ? 1 : n < 0.5 ? 2 : n < 0.85 ? 3 : 4]); } }
    // bigote y mejillas sonrosadas
    const my = ey + 3; if (!side) { p.hl(Math.round(cx - 3), my, 3, W[4]); p.hl(Math.round(cx + 1), my, 3, W[4]); p.set(Math.round(cx - 4), my + 1, W[3]); p.set(Math.round(cx + 4), my + 1, W[3]); p.set(Math.round(cx), my + 1, C('#a83a3a')); p.set(Math.round(cx - 5), ey + 2, C('#f08a8a')); p.set(Math.round(cx + 4), ey + 2, C('#f08a8a')); }
    else { p.hl(Math.round(bcx - 1), my, 4, W[4]); }
    // pelo blanco a los lados, nariz sonrosada y gafitas redondas doradas (como el Papá Noel clásico)
    for (const sg of (side ? [-d] : [-1, 1])) for (let y = Math.round(top + 3); y <= ey + 3; y++) for (let k = 0; k < 2; k++) p.set(Math.round(cx + sg * (hrx + 0.5 - k)), y, W[(y + k) % 2 ? 3 : 2]);
    if (!side) { p.set(Math.round(cx - 1), ey + 2, C('#e86a6a')); p.set(Math.round(cx), ey + 2, C('#f08080')); for (const ex of A.eyes) { const g2 = XMC.Au[2]; p.set(ex - 1, ey, g2); p.set(ex + 2, ey, g2); p.set(ex - 1, ey + 1, g2); p.set(ex + 2, ey + 1, g2); p.hl(ex, ey + 2, 2, g2); } p.hl(A.eyes[0] + 3, ey, Math.max(1, A.eyes[1] - A.eyes[0] - 4), XMC.Au[2]); }
    else { p.set(Math.round(hx - 0.5 + d * (hrx - 0.5)), ey + 2, C('#e86a6a')); const ex = A.eyes[0]; p.set(ex - 1, ey + 2, XMC.Au[2]); p.set(ex + 2, ey + 2, XMC.Au[2]); }
    // cejas blancas
    if (!side) for (const ex of A.eyes) p.hl(ex - 1, ey - 1, 3, W[4]); else p.hl(A.eyes[0] - 1, ey - 1, 3, W[4]); }
}
const XMC_GH = pal(['#4a2410', '#6a3418', '#8a4a22', '#a8622e', '#c07a3a']);
fitKind('head', 'xm_gingcap', (p, A) => { xmSantaHat(p, A, false, XMC_GH, XMC.W); if (A.up) return; const top = Math.round(A.hy - A.hry); for (let x = Math.round(A.hx - A.hrx); x <= Math.round(A.hx + A.hrx - 1); x++) { const y = top - 1 + ((x & 3) === 1 ? -1 : (x & 3) === 3 ? 1 : 0); if (xmOpaque(p, x, y)) p.set(x, y, XMC.W[4]); } }, {});
fitKind('head', 'xm_santab', (p, A) => xmSantaHat(p, A, true), {});
// ---------------- TRAJE DE PAPÁ NOEL ----------------
fitKind('body', 'xm_santasuit', (p, A, s) => { const { tx0, tw, torsoTop: ty, th, cx, side, up, d, legTop, base } = A, R = XMC.R, W = XMC.W, K = XMC.K, Rr = tx0 + tw - 1;
  // panza
  const by = Math.round(ty + th * 0.6), rx = side ? tw / 2 + 1.5 : tw / 2 + 1.5, ry = Math.max(3, Math.round(th * 0.45)), bx = side ? cx + d * 1.5 : cx - 0.5;
  for (let y = ty; y <= legTop + 2; y++) for (let x = Math.floor(bx - rx - 1); x <= Math.ceil(bx + rx + 1); x++) { const q = ((x - bx) / rx) ** 2 + ((y - by) / ry) ** 2, inTorso = x >= tx0 && x <= Rr && y < ty + th; if (!(q <= 1 || inTorso || (y >= ty + th && y <= legTop + 2 && x >= tx0 - 1 && x <= Rr + 1))) continue;
    const lit = side ? -(x - bx) * d / rx : -(x - bx) / rx; p.set(x, y, R[lit > 0.4 ? 4 : lit > -0.2 ? 3 : lit > -0.7 ? 2 : 1]); }
  // piel blanca en el bajo del abrigo y al centro
  for (let x = tx0 - 2; x <= Rr + 2; x++) for (let y = legTop + 1; y <= legTop + 3; y++) if (xmOpaque(p, x, y)) p.set(x, y, W[(x + y) % 3 ? 3 : 2]);
  if (!up && !side) for (let y = ty; y <= legTop; y++) { p.set(cx - 1, y, W[3]); p.set(cx, y, W[2]); }
  // cinturón negro con hebilla dorada
  const wy = ty + th - 2; for (let x = Math.floor(bx - rx); x <= Math.ceil(bx + rx); x++) for (let y = wy; y <= wy + 1; y++) if (xmOpaque(p, x, y)) p.set(x, y, K[y === wy ? 2 : 1]);
  if (!up) { const hx2 = side ? Math.round(bx + d * (rx - 2)) : cx - 2; p.rect(hx2, wy - 1, 4, 4, XMC.Au[3]); p.rect(hx2 + 1, wy, 2, 2, K[1]); }
  // pantalón rojo y botas negras
  let fb = base + 4; const rowOp = y => { for (let x = tx0 - 2; x <= Rr + 2; x++) if (xmOpaque(p, x, y)) return true; return false; }; while (fb > legTop + 6 && !rowOp(fb - 1)) fb--;
  for (let y = legTop + 4; y < fb - 2; y++) for (let x = tx0 - 2; x <= Rr + 2; x++) if (xmOpaque(p, x, y)) p.set(x, y, y >= base - 4 ? K[y === base - 4 ? 3 : 1] : R[(x <= tx0 + 1) ? 3 : 2]);   // 8.11: la suela original se queda (no flota)
}, {});
// ---------------- TRAJE Y GORRO DE DUENDE ----------------
fitKind('body', 'xm_elfo', (p, A, s) => { const { tx0, tw, torsoTop: ty, th, cx, side, up, d, legTop, base } = A, G = XMC.G, R = XMC.R, W = XMC.W, Rr = tx0 + tw - 1;
  for (let y = ty; y < ty + th; y++) for (let x = tx0; x <= Rr; x++) p.set(x, y, G[x === tx0 ? 4 : x === Rr ? 2 : 3]);
  // bajo en picos rojo y blanco
  const hy = ty + th; for (let x = tx0 - 1; x <= Rr + 1; x++) { const k = (x - tx0 + 1) % 3; p.set(x, hy - 1, k === 1 ? W[3] : R[2]); if (k === 1) { p.set(x, hy, R[2]); p.set(x, hy + 1, R[3]); } }
  // cuello blanco en picos, cinturón y hebilla
  if (!up) { for (let x = tx0 + 1; x <= Rr - 1; x++) p.set(x, ty, (x & 1) ? W[4] : W[2]); } p.hl(tx0, ty + th - 3, tw, XMC.K[1]); if (!up && !side) p.rect(cx - 1, ty + th - 4, 2, 3, XMC.Au[3]);
  // medias de rayas
  for (let y = legTop + 2; y < base - 1; y++) for (let x = tx0 - 1; x <= Rr + 1; x++) if (xmOpaque(p, x, y)) p.set(x, y, (y & 1) ? R[2] : W[3]);
  for (let x = tx0 - 2; x <= Rr + 2; x++) for (let y = base - 2; y < base + 1; y++) if (xmOpaque(p, x, y)) p.set(x, y, G[1]);
}, {});
fitKind('head', 'xm_elfhat', (p, A, s) => { const { hx, hy, hrx, hry, side, up, d, ey } = A, G = XMC.G, R = XMC.R, W = XMC.W, top = hy - hry, cx = hx - 0.5, sk = p.meta && p.meta.sk;
  // orejas puntiagudas
  if (!up && sk) { const sides = side ? [d] : [-1, 1]; for (const sg of sides) { const ex = Math.round(cx + sg * (hrx + 0.5)); p.set(ex - sg, ey + 2, sk[1]); p.set(ex - sg, ey + 1, sk[2]); p.set(ex - 2 * sg, ey + 2, sk[1]); p.set(ex - 2 * sg, ey + 1, sk[2]); /* 8.11: raíz de la oreja dentro de la cabeza (no flota) */ for (let k = 0; k < 4; k++) { p.set(ex + sg * k, ey + 1 - k, sk[k < 2 ? 2 : 3]); if (k < 3) p.set(ex + sg * k, ey + 2 - k, sk[1]); } } }
  // banda de rayas
  for (let y = Math.round(top + 1); y <= Math.round(top + 2); y++) for (let x = Math.round(cx - hrx - 0.5); x <= Math.round(cx + hrx + 0.5); x++) p.set(x, y, ((x + y) % 2) ? R[2] : W[3]);
  // cono verde con punta doblada y cascabel
  const fold = side ? -d : 1, h = 9; for (let k = 0; k <= h; k++) { const y = Math.round(top - k), w = Math.max(0.6, (hrx + 0.3) * (1 - k / (h + 1))), sh = fold * k * k * 0.06; for (let x = Math.round(cx - w + sh); x <= Math.round(cx + w + sh); x++) { const l = (x - (cx + sh)) / Math.max(1, w); p.set(x, y, G[l < -0.4 ? 4 : l < 0.3 ? 3 : 2]); } }
  const bx = Math.round(cx + fold * (h * h * 0.06 + 1)), byy = Math.round(top - h + 1); p.ball(bx + 0.5, byy + 0.5, 1.6, 1.6, [XMC.Au[1], XMC.Au[2], XMC.Au[3], XMC.Au[4]]);
}, {});
// ---------------- cosméticos ----------------
const XMCOS_SRC = () => L2('Navidad del Polo Norte (8.10)', 'North Pole Christmas (8.10)');
cosm('c_xm_arbol', L2('Disfraz de árbol de Navidad', 'Christmas tree costume'), 'body', () => ({ k: 'xm_tree', m: XMC.G, s: XMC.Au }), { src: XMCOS_SRC(), xm: 1 });
cosm('c_xm_arbol_cab', L2('Capucha de árbol con estrella', 'Tree hood with star'), 'head', () => ({ k: 'xm_treehead', m: XMC.G }), { src: XMCOS_SRC(), xm: 1 });
cosm('c_xm_galleta', L2('Cuerpo de galleta de jengibre', 'Gingerbread body'), 'body', () => ({ k: 'xm_gingbody', m: XMC.Gb, s: XMC.Gb }), { src: XMCOS_SRC(), xm: 1 });
cosm('c_xm_galleta_cab', L2('Cabezota de galleta de jengibre (botarga)', 'Big gingerbread head (mascot)'), 'head', () => ({ k: 'xm_ginghead', m: XMC.Gb }), { src: XMCOS_SRC(), xm: 1 });
cosm('c_xm_vestido', L2('Vestido de galleta con medias de rayas', 'Gingerbread dress with striped tights'), 'body', () => ({ k: 'xm_gingdress', m: XMC.Gb, s: XMC.R }), { src: XMCOS_SRC(), xm: 1 });
cosm('c_xm_lazo', L2('Diadema con lazo navideño', 'Christmas bow headband'), 'head', () => ({ k: 'xm_bow', m: XMC.R }), { src: XMCOS_SRC(), xm: 1 });
cosm('c_xm_pijama', L2('Pijama de galleta con peto', 'Gingerbread onesie with bib'), 'body', () => ({ k: 'xm_gingsuit', m: XMC.Gb, s: XMC.R }), { src: XMCOS_SRC(), xm: 1 });
cosm('c_xm_gorro', L2('Gorro de galleta con glaseado', 'Iced gingerbread hat'), 'head', () => ({ k: 'xm_gingcap', m: XMC_GH }), { src: XMCOS_SRC(), xm: 1 });
// ---------------- iconos HD de los disfraces (para el inventario y el intercambio) ----------------
const XM_ICON_EXTRA = {
  c_arbol: (g, r, el, poly) => { r(29, 52, 6, 8, '#5a3418'); for (let t = 0; t < 4; t++) { const y0 = 54 - t * 11, hw = 24 - t * 5; poly([32, y0 - 16, 32 - hw, y0, 32 + hw, y0], '#155232'); poly([32, y0 - 14, 32 - hw + 3, y0 - 1, 32, y0 - 2], '#2a8450'); }
    el(32, 30, 7, 7, '#f0b48a'); el(30, 28, 2, 2, '#2a1a12'); el(35, 28, 2, 2, '#2a1a12'); r(30, 33, 5, 1, '#c84a4a'); for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283; el(32 + Math.cos(a) * 8.5, 30 + Math.sin(a) * 8.5, 1.4, 1.4, k % 2 ? '#ffd84a' : '#e8b020'); }
    for (const [x, y, c] of [[20, 46, '#e8404a'], [42, 48, '#3a7ae0'], [26, 40, '#ffd84a'], [40, 38, '#e8404a'], [18, 52, '#b04ad0'], [46, 53, '#ffd84a']]) { el(x, y, 2.5, 2.5, c); r(x - 1, y - 1, 1, 1, '#ffffff'); }
    g.fillStyle = '#ffd84a'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 2.6 : 6; g.lineTo(32 + Math.cos(a) * rr, 9 + Math.sin(a) * rr); } g.fill(); },
  c_galleta: (g, r, el) => { el(32, 30, 22, 22, '#7a3e1a'); el(31, 29, 20, 20, '#b86e34'); el(27, 23, 8, 6, '#d08a48'); for (let k = 0; k < 40; k++) { const a = k / 40 * 6.283, rr = 17.5 + (k % 2) * 1.5; r(32 + Math.cos(a) * rr - 1, 30 + Math.sin(a) * rr - 1, 2, 2, '#ffffff'); }
    r(23, 24, 4, 6, '#1e1418'); r(37, 24, 4, 6, '#1e1418'); r(23, 24, 2, 2, '#ffffff'); r(37, 24, 2, 2, '#ffffff'); el(19, 33, 3, 2, '#f08a9a'); el(45, 33, 3, 2, '#f08a9a'); g.strokeStyle = '#ffffff'; g.lineWidth = 2.5; g.beginPath(); g.arc(32, 33, 7, 0.3, Math.PI - 0.3); g.stroke(); r(28, 54, 8, 8, '#9a5626'); el(32, 58, 2, 2, '#3a7ae0'); },
  c_vestido: (g, r, el, poly) => { poly([22, 8, 42, 8, 46, 26, 54, 48, 10, 48, 18, 26], '#7a3e1a'); poly([23, 9, 41, 9, 44, 26, 51, 46, 13, 46, 20, 26], '#b86e34'); for (let x = 12; x < 52; x += 4) el(x, 46, 2, 1.5, '#ffffff'); for (let x = 22; x < 42; x += 4) el(x, 10, 2, 1.5, '#ffffff');
    r(19, 26, 26, 2, '#eef2f8'); for (const x of [20, 38]) { el(x + 1, 36, 2.5, 2.5, '#c81e2a'); el(x + 5, 36, 2.5, 2.5, '#c81e2a'); poly([x - 1.5, 37, x + 7.5, 37, x + 3, 42], '#c81e2a'); }
    for (let y = 48; y < 62; y += 3) { r(22, y, 6, 2, '#c81e2a'); r(36, y, 6, 2, '#c81e2a'); r(22, y + 2, 6, 1, '#fafcff'); r(36, y + 2, 6, 1, '#fafcff'); } el(46, 6, 5, 4, '#c81e2a'); el(54, 6, 5, 4, '#c81e2a'); el(50, 7, 2, 2, '#9a1620'); r(44, 5, 1, 1, '#ffffff'); r(55, 4, 1, 1, '#ffffff'); },
  c_pijama: (g, r, el, poly) => { r(18, 16, 28, 26, '#7a3e1a'); r(19, 16, 26, 25, '#b86e34'); r(22, 42, 8, 18, '#9a5626'); r(34, 42, 8, 18, '#9a5626'); r(10, 18, 8, 18, '#9a5626'); r(46, 18, 8, 18, '#9a5626'); r(24, 20, 16, 18, '#c81e2a'); for (let y = 20; y < 38; y += 2) { r(22, y, 2, 1, '#ffffff'); r(40, y, 2, 1, '#ffffff'); }
    el(27, 23, 1.5, 1.5, '#ffffff'); el(37, 23, 1.5, 1.5, '#ffffff'); for (const x of [22, 34]) for (let k = 0; k < 4; k++) r(x + k * 2, 56 + (k % 2), 2, 1, '#ffffff'); poly([22, 12, 42, 12, 50, 2, 34, 4], '#a8622e'); r(20, 10, 24, 4, '#fafcff'); el(51, 3, 3, 3, '#ffffff'); for (let x = 24; x < 46; x += 4) el(x, 7, 1.5, 1, '#ffffff'); },
  c_santa: (g, r, el, poly) => { el(32, 34, 13, 12, '#f0b48a'); poly([18, 26, 46, 26, 40, 6, 56, 14, 50, 4, 30, 2], '#c81e2a'); r(16, 24, 32, 6, '#fafcff'); el(55, 13, 4, 4, '#ffffff'); poly([18, 36, 46, 36, 42, 54, 32, 62, 22, 54], '#eef2f8'); poly([20, 38, 44, 38, 40, 52, 32, 58, 24, 52], '#ffffff');
    r(24, 36, 7, 3, '#ffffff'); r(33, 36, 7, 3, '#ffffff'); r(26, 31, 3, 3, '#2a1a12'); r(35, 31, 3, 3, '#2a1a12'); el(31.5, 35, 2.5, 2, '#e8888a'); r(25, 29, 4, 1, '#ffffff'); r(35, 29, 4, 1, '#ffffff'); },
  c_elfo: (g, r, el, poly) => { el(32, 38, 12, 12, '#f0b48a'); poly([20, 34, 12, 26, 22, 38], '#e8a07a'); poly([44, 34, 52, 26, 42, 38], '#e8a07a'); poly([20, 30, 44, 30, 50, 6, 58, 10, 36, 2], '#1d6a40'); poly([22, 29, 36, 29, 46, 8, 36, 4], '#3ea064');
    for (let x = 18; x < 46; x += 4) { r(x, 28, 2, 4, '#c81e2a'); r(x + 2, 28, 2, 4, '#fafcff'); } el(58, 11, 3.5, 3.5, '#e8b020'); el(57, 10, 1.5, 1.5, '#fff2a0'); r(27, 37, 3, 3, '#2a1a12'); r(35, 37, 3, 3, '#2a1a12'); g.strokeStyle = '#c84a4a'; g.lineWidth = 1.5; g.beginPath(); g.arc(32, 42, 4, 0.3, Math.PI - 0.3); g.stroke(); },
};
// trajes de Papá Noel, Señora Noel y duende: SOLO para los NPCs (el Pase de Invierno ya trae ropa de Papá Noel y de elfo;
// no se repiten ni se regalan). Se registran un momento mientras se dibuja el NPC y se quitan después.
const XM_NPC_COS = { c_xm_santa: ['body', () => ({ k: 'xm_santasuit', m: XMC.R, s: XMC.W })], c_xm_santa_cab: ['head', () => ({ k: 'xm_santab', m: XMC.R })],
  c_xm_noel_cab: ['head', () => ({ k: 'xm_noelcap', m: XMC.R })], c_xm_elfo: ['body', () => ({ k: 'xm_elfo', m: XMC.G, s: XMC.R })], c_xm_elfo_cab: ['head', () => ({ k: 'xm_elfhat', m: XMC.G })] };
fitKind('head', 'xm_noelcap', (p, A) => { xmSantaHat(p, A, false); if (A.up || A.side) return; for (const ex of A.eyes) { const g2 = XMC.Au[2], ey = A.ey; p.set(ex - 1, ey, g2); p.set(ex + 2, ey, g2); p.set(ex - 1, ey + 1, g2); p.set(ex + 2, ey + 1, g2); p.hl(ex, ey + 2, 2, g2); } }, {});
function xmNpcCos(fn) { const add = []; for (const id in XM_NPC_COS) if (!COSM[id]) { COSM[id] = { id, n: id, slot: XM_NPC_COS[id][0], vis: XM_NPC_COS[id][1], npc: 1 }; add.push(id); } try { return fn(); } finally { for (const id of add) delete COSM[id]; } }
// 8.11 (Sergio: «revisa si el traje no está en las dos compras integradas»): el traje no está en el Pase Dorado ni en el
// Pack Fundador, así que el de Papá Noel del Polo Norte y el de duende vuelven como regalos únicos (son distintos del Pase 2).
const XM_NPC_N = { c_xm_santa: L2('Traje de Papá Noel del Polo Norte', 'North Pole Santa suit'), c_xm_santa_cab: L2('Gorro con barba de Papá Noel', 'Santa hat with beard'), c_xm_noel_cab: L2('Gorro y gafas de la Señora Noel', 'Mrs. Claus hat and glasses'),
  c_xm_elfo: L2('Traje de duende de la fábrica', 'Factory elf suit'), c_xm_elfo_cab: L2('Gorro de duende con orejas', 'Elf hat with ears') };
for (const id in XM_NPC_COS) cosm(id, XM_NPC_N[id], XM_NPC_COS[id][0], XM_NPC_COS[id][1], { src: XMCOS_SRC(), xm: 1 });
// los objetos únicos de ropa (cada uno con sus dos piezas)
for (const [id, n, cos, ic, d] of [
  ['xmc_arbol', L2('Disfraz de árbol de Navidad', 'Christmas tree costume'), ['c_xm_arbol', 'c_xm_arbol_cab'], 'c_arbol', L2('Fieltro verde, espumillón dorado, bolas de colores y una estrella en la cabeza.', 'Green felt, gold tinsel, colourful baubles and a star on your head.')],
  ['xmc_galleta', L2('Botarga de galleta de jengibre', 'Gingerbread mascot costume'), ['c_xm_galleta', 'c_xm_galleta_cab'], 'c_galleta', L2('Una cabezota de galleta con glaseado y el cuerpo de galleta con botones de caramelo.', 'A big glazed gingerbread head and a cookie body with candy buttons.')],
  ['xmc_vestido', L2('Vestido de galleta con lazo', 'Gingerbread dress with bow'), ['c_xm_vestido', 'c_xm_lazo'], 'c_vestido', L2('Vestido de jengibre con glaseado ondulado, bolsillos de corazón, medias de rayas y un lazo rojo.', 'Gingerbread dress with wavy icing, heart pockets, striped tights and a red bow.')],
  ['xmc_santa', L2('Traje de Papá Noel del Polo Norte', 'North Pole Santa suit'), ['c_xm_santa', 'c_xm_santa_cab', 'c_xm_noel_cab'], 'c_santa', L2('El traje rojo de Papá Noel con cinturón y pelo blanco, el gorro con barba y el gorro con gafas de la Señora Noel.', 'Santa\'s red suit with belt and white fur, the hat with beard and Mrs. Claus\'s hat with glasses.')],
  ['xmc_elfo', L2('Traje de duende de la fábrica', 'Factory elf suit'), ['c_xm_elfo', 'c_xm_elfo_cab'], 'c_elfo', L2('Ropa de los duendes de la fábrica de juguetes: túnica verde con rayas y gorro con orejas puntiagudas.', 'Clothes of the toy factory elves: a striped green tunic and a hat with pointy ears.')],
  ['xmc_pijama', L2('Pijama de galleta con gorro', 'Gingerbread onesie with hat'), ['c_xm_pijama', 'c_xm_gorro'], 'c_pijama', L2('Mono de jengibre con peto rojo, glaseado en los tobillos y gorro de galleta con glaseado.', 'Gingerbread onesie with a red bib, icing on the ankles and an iced gingerbread hat.')]]) {
  xmUni(id, { n, icon: ['xmi', ic], xcos: cos, d: d + ' ' + L2('Solo cambia el aspecto.', 'Appearance only.') }); }
