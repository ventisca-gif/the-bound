// Traje de bombero (estilo The Bound: motor original, fitKind y anclajes A.*, se ajusta solo a todas las estructuras de BODY_T).
// Piezas: casco, chaquetón con bandas reflectantes, pantalón, botas y tanque de aire. Muestra: tools/art/ropa/muestra_ropa.py
const BOC = { N: pal(['#0c1020', '#161c32', '#222a46', '#323c5e', '#48547c']), Y: pal(['#6a5208', '#a88410', '#dcb81c', '#f8e040', '#fffaa0']), S: pal(['#5a6478', '#8c98ac', '#bcc6d4', '#e2e8f0', '#ffffff']),
  R: pal(['#5a0a10', '#8e141a', '#c4242a', '#e84a42', '#ff8a78']), K: pal(['#08080c', '#14141a', '#22222c', '#363642', '#545464']), Au: pal(['#7a5008', '#b07c10', '#e0ac28', '#ffd85a', '#fff4b0']) };
const boOp = (p, x, y) => { const c = p.get(x, y); return uA(c) && !(p.wcol && p.wcol[y * p.w + x] === c); };
// banda reflectante: amarillo, plata y amarillo de lado a lado
const boBanda = (p, x0, x1, y) => { for (let x = x0; x <= x1; x++) { if (boOp(p, x, y)) p.set(x, y, BOC.Y[x === x0 ? 4 : x === x1 ? 2 : 3]); if (boOp(p, x, y + 1)) p.set(x, y + 1, BOC.S[x === x0 + 1 ? 4 : x === x1 ? 1 : 3]); } };
fitKind('body', 'bo_chaqueta', (p, A, s) => { const { tx0, tw, torsoTop: ty, th, cx, side, up, d, legTop } = A, { N, Y, S, R: Ro, K, Au } = BOC, R = tx0 + tw - 1, wy = Math.round(A.waistY), hem = legTop + 3;
  // faldón del chaquetón, un poco abierto
  for (let y = ty + th - 1; y <= hem; y++) { const e = y > legTop ? 1 : 0; for (let x = tx0 - e; x <= R + e; x++) { if (!up && !side && y >= hem - 1 && (x === cx - 1 || x === cx)) continue; p.set(x, y, N[x <= tx0 - e + 1 ? 3 : x >= R + e - 1 ? 1 : 2]); } }
  boBanda(p, tx0 - 1, R + 1, hem - 1);
  boBanda(p, tx0, R, ty + 3);
  // cinturón de rescate con mosquetón
  for (let x = tx0; x <= R; x++) if (boOp(p, x, wy + 1)) p.set(x, wy + 1, K[x < cx ? 3 : 1]);
  if (up) { p.hl(tx0 + 1, ty, tw - 2, N[4]); for (let x = cx - 3; x <= cx + 2; x++) p.set(x, ty + 1, x % 2 ? Y[3] : N[1]); return; }   // cuello y letrero de la espalda
  if (side) { const fx = d > 0 ? R : tx0; for (let y = ty + 1; y <= hem - 2; y++) if (y !== ty + 3 && y !== ty + 4) p.set(fx, y, Y[2]); p.set(fx, ty, N[4]); p.set(cx + d * 2, wy + 1, Au[3]); return; }
  // cuello alto abierto, cierre con broches, radio y placa
  p.set(cx - 3, ty, N[4]); p.set(cx + 2, ty, N[3]); p.set(cx - 2, ty, Y[3]); p.set(cx + 1, ty, Y[2]); p.set(cx - 2, ty + 1, N[4]); p.set(cx + 1, ty + 1, N[3]);
  for (let y = ty + 2; y <= hem - 2; y++) { p.set(cx - 1, y, N[1]); if (y === ty + 6 || y === legTop) { p.set(cx - 1, y, S[3]); p.set(cx, y, S[2]); } }
  p.set(cx - 1, wy + 1, Au[4]); p.set(cx, wy + 1, Au[2]);
  p.set(R - 2, ty + 2, K[1]); p.set(R - 1, ty + 2, K[3]); p.set(R - 2, ty + 1, Ro[3]);
  p.set(tx0 + 2, ty + 2, Au[3]); p.set(tx0 + 1, ty + 2, Au[4]); }, {});
// pantalón con banda sobre la bota
fitKind('legs', 'bo_pantalon', (p, A, s) => { const C_ = new Set(s.m), { Y, S } = BOC, yb = A.base - 6; for (let y = yb; y <= yb + 1; y++) for (let x = 0; x < p.w; x++) if (C_.has(p.get(x, y))) { const k = s.m.indexOf(p.get(x, y)); p.set(x, y, (y === yb ? Y : S)[Math.min(4, k + 1)]); } }, {});
// botas de goma: borde y puntera amarillos
fitKind('feet', 'boots_bo', (p, A, s) => { const C_ = new Set(s.m), { Y } = BOC; for (let x = 0; x < p.w; x++) { let y0 = -1, y1 = -1; for (let y = A.base - 9; y < Math.min(p.h, A.base + 3); y++) if (C_.has(p.get(x, y))) { if (y0 < 0) y0 = y; y1 = y; } if (y0 < 0) continue; p.set(x, y1, s.m[0]); } }, {});
// casco: cúpula roja con cresta, ala más larga por detrás, escudo dorado, visera levantada y cubrenucas
fitKind('head', 'bo_casco', (p, A, s) => { const { hx, hy, hrx, hry, side, up, d } = A, { N, Y, R: Ro, Au, S, K } = BOC, top = Math.round(hy - hry), rx = hrx + 2.4, by = Math.round(hy - hry * .32), cy = by, ry = by - top + 4.4, bx = side ? hx - d * .8 : hx - .5;
  if (side || up) { const n0 = side ? Math.round(hx - d * (hrx + 1)) : Math.round(hx - hrx), n1 = side ? Math.round(hx - d * (hrx - 3)) : Math.round(hx + hrx - 1); for (let y = by; y <= hy + 1; y++) for (let x = Math.min(n0, n1); x <= Math.max(n0, n1); x++) p.set(x, y, y === Math.round(hy + 1) ? Y[2] : N[(x + 40) % 3 ? 2 : 1]); }
  // el pelo voluminoso queda metido dentro del casco (solo se quitan píxeles de pelo por encima del ala)
  if (s.hc) { const H = new Set(s.hc); for (let y = 0; y < by; y++) for (let x = 0; x < p.w; x++) if (H.has(p.get(x, y))) p.set(x, y, 0); }
  for (let y = Math.floor(cy - ry); y <= by; y++) for (let x = Math.floor(bx - rx); x <= Math.ceil(bx + rx); x++) { const u = (x + .5 - bx - .5) / rx, v = (y + .5 - cy) / ry; if (u * u + v * v > 1) continue; const l = -u * .7 - v * .75; p.set(x, y, Ro[l > .82 ? 4 : l > .4 ? 3 : l > -.15 ? 2 : 1]); }
  // cresta y nervios
  if (side) { for (let k = -4; k <= 4; k++) { const x = Math.round(bx + k), y = Math.round(cy - ry * Math.sqrt(Math.max(0, 1 - (k / rx) ** 2))) - 1; p.set(x, y, Ro[3]); p.set(x, y + 1, Ro[1]); } }
  else { const y0 = Math.floor(cy - ry); for (let y = y0 - 1; y <= by - (up ? 1 : 5); y++) { p.set(hx - 1, y, Ro[4]); p.set(hx, y, Ro[1]); } for (const k of [-1, 1]) for (let y = y0 + 2; y < by - 1; y++) p.set(Math.round(hx - .5 + k * (2 + (y - y0) * .55)), y, Ro[1]); }
  // ala
  const a0 = side ? (d > 0 ? hx - hrx - 4 : hx - hrx - 2) : hx - hrx - 3, a1 = side ? (d > 0 ? hx + hrx + 2 : hx + hrx + 4) : hx + hrx + 2; for (let x = Math.round(a0); x <= Math.round(a1); x++) { const e = Math.min(x - a0, a1 - x) < 1 ? 1 : 0; p.set(x, by + e, Ro[x < hx ? 3 : 2]); if (!e) p.set(x, by + 1, Ro[0]); }
  if (side) { const b = Math.round(d > 0 ? a0 : a1); p.set(b, by + 1, Ro[2]); p.set(b - d, by + 2, Ro[1]); }
  // banda reflectante del casco
  for (let x = Math.round(bx - rx + 1); x <= Math.round(bx + rx - 1); x++) if (boOp(p, x, by - 1)) p.set(x, by - 1, Y[x < hx ? 3 : 2]);
  if (up) return;
  // escudo dorado del frente
  const ex = side ? Math.round(hx + d * (hrx - 1)) : hx - 1; if (side) { for (let y = by - 5; y <= by - 1; y++) { p.set(ex, y, Au[y < by - 3 ? 4 : 2]); p.set(ex + d, y, Au[y === by - 5 ? 2 : 3]); } p.set(ex, by - 3, Ro[1]); }
  else { for (let y = by - 5; y <= by; y++) { const w = y === by ? 0 : y === by - 5 ? 1 : 2; for (let x = ex - w + (w ? 1 : 0); x <= ex + w; x++) p.set(x, y, Au[x < ex ? 4 : x > ex + 1 ? 1 : 3]); p.set(ex, y, Au[y === by - 5 ? 4 : 3]); p.set(ex + 1, y, Au[2]); } p.set(ex, by - 3, Ro[2]); p.set(ex + 1, by - 3, Ro[1]); p.set(ex, by - 2, Ro[2]); p.set(ex + 1, by - 2, Ro[1]); } }, {});
// tanque de aire amarillo con arnés
fitKind('back', 'bo_tanque', (p, A, s) => { const { cx, torsoTop: ty, th, side, up, d, tx0, tw } = A, { Y, K, S } = BOC, tk = (x, y0, h) => { for (let y = y0; y < y0 + h; y++) for (let i = 0; i < 4; i++) { if ((y === y0 || y === y0 + h - 1) && (i === 0 || i === 3)) continue; p.set(x + i, y, (y === y0 + 3 || y === y0 + h - 3 ? K : Y)[i === 0 ? 3 : i === 1 ? 4 : i === 2 ? 2 : 1]); } p.set(x + 1, y0 - 1, S[3]); p.set(x + 2, y0 - 1, S[1]); };
  if (up) { for (let y = ty; y < ty + th - 1; y++) { p.set(tx0 + 1, y, K[2]); p.set(tx0 + tw - 2, y, K[1]); } tk(cx - 5, ty + 1, th + 2); tk(cx + 1, ty + 1, th + 2); p.hl(cx - 1, ty + 4, 2, K[3]); p.hl(cx - 1, ty + th - 1, 2, K[2]); }
  else if (side) { const x = d > 0 ? cx - 9 : cx + 5; tk(x, ty + 1, th + 1); p.hl(d > 0 ? x + 4 : x - 2, ty + 3, 2, K[2]); p.hl(d > 0 ? x + 4 : x - 2, ty + th - 2, 2, K[2]); }
  }, {});
cosm('c_bo_casco', 'Casco de bombero', 'head', app => ({ k: 'bo_casco', m: BOC.R, cover: 'hat', hc: [...(HAIRS[app && app.hair] || []), ...(HAIRS[app && app.hair2] || [])] }), {});
cosm('c_bo_chaqueta', 'Chaquetón de bombero', 'body', () => ({ k: 'bo_chaqueta', m: BOC.N, s: BOC.Y, cuff: BOC.Y, hand: BOC.K }), {});
cosm('c_bo_pantalon', 'Pantalón de bombero', 'legs', () => ({ k: 'bo_pantalon', m: BOC.N, s: BOC.Y }), {});
cosm('c_bo_botas', 'Botas de bombero', 'feet', () => ({ k: 'boots', m: BOC.K, s: BOC.Y }), {});
cosm('c_bo_tanque', 'Tanque de aire', 'back', () => ({ k: 'bo_tanque', o: BOC.Y }), {});
