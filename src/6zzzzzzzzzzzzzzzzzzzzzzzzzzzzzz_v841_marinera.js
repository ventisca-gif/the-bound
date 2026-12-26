'use strict';
// ============================================================
// 8.41 · TRAJE MARINERO DE NAVIDAD (cuerpo de mujer). Pedido de Sergio: se consigue en el evento de Navidad, cuesta cascabeles
// (la moneda de campanas) y es lo más caro de la tienda. Es un cosmético.
//  · Igual en las dos ediciones (Sergio, 26 dic: «Play Store lo quiero igual»): marinera blanca de cuello azul, lazo rojo con broche,
//    lazo grande atrás, falda plisada, guantes largos y botas rojas con hebilla dorada. Sin nombres de ningún anime.
//  · Dibujo: base a 1× con fitKind (sirve sin HD) y detalle a 2× sobre el cuadro HD, con las medidas del cuerpo (meta), así
//    vale para todas las estructuras de mujer de BODY_T. Se pinta una vez por cuadro del atlas: no cuesta nada al jugar.
// ============================================================
const MAR = { id: 'xmc_marinera', precio: 1200, n: L2('Colegiala marinera', 'Sailor Schoolgirl'), d: L2('Traje marinero blanco y azul con lazo rojo y broche dorado, falda plisada, guantes largos y botas rojas.', 'White and blue sailor outfit with a red bow and golden brooch, pleated skirt, long gloves and red boots.'),
  bl: P5(['#7c88a8', '#a9b4cc', '#d9e0ee', '#f4f7fc', '#ffffff']), az: P5(['#0c1644', '#16286e', '#2340a0', '#3a62cc', '#6f98f0']), ro: P5(['#5a0620', '#940e34', '#cc1c48', '#ec4468', '#ff92a4']), or: P5(['#7a5208', '#b88410', '#eab424', '#ffd850', '#fff6b8']) };
const MAR_IDS = ['c_mar_blusa', 'c_mar_falda', 'c_mar_bota'], marFem = app => !!app && app.g !== 'm';
const MAR_OUT = OUTL;
// ---------- base a 1× (torso blanco, cuello y lazo) ----------
fitKind('body', 'mar_top', (p, A) => { const { tx0, tw, torsoTop: ty, th, cx, side, up, d } = A, R = tx0 + tw - 1, B = MAR.bl, Z = MAR.az, V = MAR.ro;
  for (let y = ty; y < ty + th; y++) for (let x = tx0; x <= R; x++) p.set(x, y, B[x === tx0 ? 4 : x === R ? 1 : 3]);
  if (up) { for (let j = 0; j < 4; j++) for (let x = tx0; x <= R; x++) p.set(x, ty + j, j === 3 ? Z[1] : Z[x === tx0 ? 3 : 2]); return; }
  if (side) { for (let j = 0; j < 4; j++) for (let i = 0; i < tw; i++) if (i >= 2 || j > 1) p.set(d < 0 ? tx0 + i : R - i, ty + j, Z[j === 3 ? 1 : 2]); p.set(d < 0 ? tx0 + 1 : R - 1, ty + 4, V[2]); p.set(d < 0 ? tx0 + 1 : R - 1, ty + 5, V[1]); return; }
  for (let j = 0; j < 4; j++) for (let k = 0; k < 3; k++) { const o = Math.max(0, 1 - j) + k; if (o < tw / 2) { p.set(cx - 1 - o, ty + j, Z[3]); p.set(cx + o, ty + j, Z[2]); } }
  p.set(cx - 1, ty, A.sk[2]); p.set(cx, ty, A.sk[2]); for (let k = -3; k < 3; k++) p.set(cx + k, ty + 4, V[k < 0 ? 3 : 2]); p.set(cx - 1, ty + 5, V[2]); p.set(cx, ty + 5, V[1]);
}, { skin: true });
// ---------- detalle a 2× sobre el cuadro HD ----------
function marBota(X, y0, s, e, zap, n) { /* vuelta blanca en pico y hebilla dorada */ const { W, o, t, up, side, d } = X, B = MAR.bl, c = (s + e) / 2; for (let x = s; x <= e; x++) { const h = n < 4 ? -1 : up ? 1 : Math.max(0, 2 - Math.round(Math.abs(x - c) * 0.8)); for (let y = y0 - 1; y <= y0 + h; y++) { const i = y * W + x; if (t[i] === 1 || (t[i] === 0 && o[i] === OUTL)) o[i] = B[x === s ? 4 : x === e ? 1 : 3]; } }
  if (!up && n > 3) { const g = Math.round(side ? c + d : c); for (const [x, y, k] of [[0, 3, 3], [-1, 4, 3], [-1, 5, 2], [0, 6, 2]]) if (zap(g + x, y0 + y)) o[(y0 + y) * W + g + x] = MAR.or[k]; } for (let y = y0 + 4; y < y0 + 7; y++) if (zap(s + 1, y)) o[y * W + s + 1] = MAR.ro[4]; }
function marLazo(X) { const { set, cx, T0, T1, ty, w, side, up, d, sway } = X, RO = MAR.ro, OR = MAR.or;
  const lazo = (x, Y, s, ab, ar) => { for (let k = 1; k <= ar; k++) { const h = Math.min(ab, 1 + k * 0.75); for (let j = -h; j <= h; j++) set(x + s * k, Y + j, k === ar ? RO[1] : Math.abs(j) >= h - 0.6 ? RO[j < 0 ? 3 : 1] : k < 3 ? RO[1] : j < -0.5 ? RO[3] : RO[2]); } };
  const broche = (x, Y) => { for (let b = -2; b < 2; b++) for (let a = -2; a < 2; a++) if (!((a === -2 || a === 1) && (b === -2 || b === 1))) set(x + a, Y + b, a < 0 && b < 0 ? OR[4] : a > 0 || b > 0 ? OR[1] : OR[3]); };
  if (up) { const Y = w - 1; for (const s of [-1, 1]) { for (let j = 0; j < 11; j++) for (let k = 0; k < 3; k++) set(cx - 1 + s * (2 + j * 0.45) + k + (j > 5 ? sway : 0), Y + 1 + j, k === 2 || j === 10 ? RO[1] : RO[k ? 2 : 3]); lazo(cx - (s < 0 ? 1 : 0), Y, s, 4, 8); } for (let y = -2; y < 3; y++) for (let x = -2; x < 2; x++) set(cx + x, Y + y, RO[y === -2 ? 4 : x > 0 ? 1 : 3]); return; }
  if (side) { const fr = d < 0 ? T0 : T1 - 1, at = d < 0 ? T1 - 1 : T0, Y = w - 1; lazo(fr - d * 4, ty + 9, d, 4, 6); lazo(fr - d * 3, ty + 9, -d, 3, 5); broche(fr - d * 3, ty + 9);
    for (let j = 0; j < 10; j++) for (let k = 0; k < 3; k++) set(at - d * (1 + j * 0.4) - d * k - (j > 4 ? sway : 0), Y + j, k === 2 || j === 9 ? RO[1] : RO[k ? 2 : 3]); lazo(at + d, Y - 1, -d, 4, 7); return; }
  for (const s of [-1, 1]) { for (let j = 0; j < 4; j++) for (let k = 0; k < 3; k++) set((s < 0 ? cx - 1 : cx) + s * (1 + j * 0.6 + k), ty + 12 + j, j === 3 ? RO[1] : RO[k === 1 ? 3 : 2]); lazo(s < 0 ? cx - 1 : cx, ty + 10, s, 3, 7); } broche(cx, ty + 10); }
function marPinta(q, p, L, dir, an, f) { const M = p.meta; if (!M || !q.t) return; const tieneT = L.top && L.top.k === 'mar_top', tieneF = L.bot && L.bot.mar, tieneB = L.feet && L.feet.mar, W = q.w, H = q.h, o = q.d, t = q.t;
  const { bl: BL, az: AZ, ro: RO } = MAR, cx = M.cx * 2, T0 = M.tx0 * 2, T1 = (M.tx0 + M.tw) * 2, ty = M.torsoTop * 2, w = (M.torsoTop + (M.th || 8)) * 2, { side, up, d } = M, sway = an === 'walk' ? [1, 0, -1, 0][f & 3] : 0, med = (T0 + T1) / 2;
  // solo sobre el cuerpo: nunca sobre el pelo, la cara, los brazos, la capa ni el arma
  const libre = (x, y) => { if (x < 0 || y < 0 || x >= W || y >= H) return false; const i = y * W + x; return !uA(o[i]) || t[i] === 1 || t[i] === 2 || (t[i] === 0 && o[i] === OUTL); };
  const set = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (libre(x, y)) { o[y * W + x] = c; t[y * W + x] = 2; } }, dentro = (x, y, c) => { const i = y * W + x; if (x >= 0 && x < W && uA(o[i]) && t[i] === 2) o[i] = c; };
  const X = { q, M, L, W, H, o, t, cx, T0, T1, ty, w, side, up, d, sway, med, set, dentro, libre };
  const mitades = side ? [[0, W]] : [[0, cx], [cx, W]];
  if (tieneT) for (let y = ty; y < w; y++) for (let x = T0; x < T1; x++) dentro(x, y, BL[x < T0 + 1 ? 4 : x >= T1 - 2 ? 1 : x >= T1 - 4 ? 2 : 3]);
  const alto = Math.max(5, Math.min(11, (M.base || 99) * 2 - w - 5)), fin = tieneF ? w - 1 + alto : 0;   // en cuerpos bajitos la falda es más corta y se ven las botas
  if (tieneB) for (const [a, b] of mitades) { const m = L.feet.m, pie = (x, y) => x >= 0 && x < W && y < H && t[y * W + x] === 1 && uA(o[y * W + x]); let y0 = -1, s = 99, e = -1;
    const zap = (x, y) => { const u = (y >> 1) * p.w + (x >> 1), c = (p._r8Bare || p.d)[u]; return pie(x, y) && m.includes(c); };
    for (let y = w - 2; y < H && y0 < 0; y++) for (let x = a; x < b; x++) if (zap(x, y)) { y0 = y; break; } if (y0 < 0) continue; for (let x = a; x < b; x++) if (zap(x, y0)) { s = Math.min(s, x); e = Math.max(e, x); }
    let baj = y0; while (zap(s, baj + 1)) baj++; if (fin && y0 < fin) { if (baj - fin < 2) continue; if (baj - fin < 5) y0 = fin + 1; } marBota(X, y0, s, e, zap, baj - y0); }
  if (tieneF) { const h0 = (T1 - T0) / 2; for (let r = 0; r <= alto; r++) { const y = w - 2 + r, h = h0 + Math.min(side ? 3 : 5, r * 0.55) + 0.01, a = Math.ceil(med - h), b = Math.ceil(med + h);
      for (let x = a; x < b; x++) { const v = (x + 0.5 - med) / h, g = Math.asin(Math.max(-1, Math.min(1, v))) * (side ? 2 : 2.5) + (r > 5 ? sway * 0.18 : 0) + 20, k = g - Math.floor(g);
        let c = k < 0.16 ? AZ[0] : k < 0.32 ? AZ[1] : k < 0.72 ? AZ[2] : AZ[3]; if (k > 0.86 && r > 3 && v < 0.4) c = AZ[4]; if (v > 0.72) c = k < 0.3 ? AZ[0] : AZ[1]; if (r < 2 && c !== AZ[0]) c = AZ[1];
        if (r === alto && k < 0.45) c = MAR_OUT; set(x, y, c); if (r === alto && c !== MAR_OUT) set(x, y + 1, MAR_OUT); }
      if (r > 1) { set(a - 1, y, MAR_OUT); set(b, y, MAR_OUT); } } }
  if (tieneT) {
    // cinturilla blanca en pico
    for (let x = T0; x < T1; x++) { const pico = up ? 0 : Math.max(0, Math.round(4 - Math.abs(x + 0.5 - (side ? med + d * 3 : cx)) * 0.8)); for (let y = w - 4; y < w - 1 + pico; y++) dentro(x, y, BL[y === w - 4 ? 1 : x === T0 ? 4 : x >= T1 - 3 ? 1 : y >= w - 2 + pico ? 1 : 3]); }
    // cuello marinero con raya
    if (up) for (let j = 0; j < 9; j++) for (let x = T0; x < T1; x++) dentro(x, ty + j, j === 6 || (j < 6 && (x === T0 + 2 || x === T1 - 3)) ? BL[3] : j === 8 ? AZ[0] : x < T0 + 2 ? AZ[3] : x > T1 - 4 ? AZ[1] : AZ[2]);
    else if (side) { const fr = d < 0 ? T0 : T1 - 1, n = T1 - T0; for (let j = 0; j < 9; j++) for (let i = 0; i < n; i++) { const ab = Math.max(0, 4 - j); if (i < ab) continue; let c = 0; if (i < ab + 6 - Math.max(0, j - 4) * 1.5) c = i > ab + 2 && i < ab + 4 ? BL[3] : AZ[2]; if (i >= n - 9 && j < 8) c = j === 5 ? BL[3] : j === 7 ? AZ[0] : AZ[i > n - 3 ? 1 : 2]; if (c) dentro(fr - d * i, ty + j, c); } }
    else { for (let j = 0; j < 8; j++) for (const s of [-1, 1]) for (let k = 0; k < 9; k++) { const x = s < 0 ? cx - 1 - k : cx + k, h = Math.max(0, 3.4 - j * 0.6); if (k < h) { dentro(x, ty + j, L.skin[j < 2 ? 1 : 2]); continue; } const u = k - h; if (u < 7 - j * 0.55) dentro(x, ty + j, u > 2.2 && u < 3.4 ? BL[3] : u > 6 - j * 0.55 ? AZ[1] : s < 0 ? AZ[3] : AZ[2]); }
      for (let k = -3; k < 3; k++) dentro(cx + k, ty, RO[k < 0 ? 3 : 2]); }
    marLazo(X);
    // brazos: manga corta, vuelta roja y guante largo
    // (por distancia al hombro, para que la vuelta y el guante sigan el brazo también al atacar o saludar)
    for (const [a, b] of mitades) { const sx = side ? med : a ? T1 : T0 - 1, sy = ty + 1, px = []; let mx = 0; for (let y = 0; y < H; y++) for (let x = a; x < b; x++) { const i = y * W + x; if (t[i] !== 3 || !uA(o[i]) || o[i] === OUTL) continue; const dx = Math.abs(x + 0.5 - sx), dy = Math.abs(y + 0.5 - sy), r = Math.max(dy, dx > 6 ? dx - 1 : 0) | 0; mx = Math.max(mx, r); px.push([x, y, r, dx > dy]); }
      const g = Math.round((mx + 1) * 0.5); for (const [x, y, r, h] of px) { const i = y * W + x, luz = !uA(o[h ? i - W : i - 1]) || t[h ? i - W : i - 1] !== 3, som = t[h ? i + W : i + 1] !== 3, k = mx - r;
        o[i] = k < g ? BL[luz ? 4 : som ? 2 : 3] : k < g + 3 ? RO[som ? 1 : k === g + 1 ? 3 : 2] : r < 3 ? BL[r === 2 ? 1 : luz ? 4 : 2] : o[i]; } }
    // contorno de lo que sobresale (lazo de atrás)
    const ad = []; for (let y = ty; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (!uA(o[i]) && [i - 1, i + 1, i - W, i + W].some(v => t[v] === 2 && RO.includes(o[v]))) ad.push(i); } for (const i of ad) o[i] = MAR_OUT; } }
const marDe = L => L && L.top && (L.top.k === 'mar_top' || (L.bot && L.bot.mar) || (L.feet && L.feet.mar));
hookBefore('drawHero', (p, L) => { if (marDe(L) && !p.t) { p.t = new Uint8Array(p.w * p.h); p.tg = 0; } });
hookAfter('drawHero', (r, p, L, dir, anim, f) => { p._mar = marDe(L) ? [L, dir, anim, f] : null; });
hookBefore('hdOrn', (q, p) => { if (p && p._mar && (p._mar[0].top.k === 'mar_top' || (p._mar[0].bot && p._mar[0].bot.mar))) return HOOK_SKIP; });   // sin hebilla ni encaje encima
hookAfter('hdDetail', (q, p) => { if (q && p && p._mar && p.meta) marPinta(q, p, ...p._mar); });
// ---------- prendas ----------
const MAR_SRC = L2('Navidad en el Polo Norte: Tienda de Santa y puesto de la Señora Noel (cascabeles)', 'Christmas at the North Pole: Santa\'s shop and Mrs. Claus\'s stall (bells)'), marSolo = () => L2('Este traje es solo para cuerpo de mujer.', 'This outfit is only for female bodies.');
cosm('c_mar_blusa', '', 'body', () => ({ k: 'mar_top', m: MAR.bl, s: MAR.az }), { src: MAR_SRC, xm: 1 });
cosm('c_mar_falda', '', 'legs', () => ({ k: 'skirt', m: MAR.az, mar: 1 }), { src: MAR_SRC, xm: 1 });
cosm('c_mar_bota', '', 'feet', () => ({ k: 'boots', m: MAR.ro, mar: 1 }), { src: MAR_SRC, xm: 1 });
it(MAR.id, { n: MAR.n, t: 'cons', price: 1500, rar: 6, icon: ['xmi', 'c_marinera'], xcos: MAR_IDS, d: MAR.d }); ITEMS[MAR.id].xmUni = 1;   // no entra en XM_UNI: no sale en los regalos al azar
{ const I = ITEMS[MAR.id]; I.d = MAR.d + ' ' + L2('Solo cambia el aspecto.', 'Appearance only.') + ' ' + marSolo(); COSM.c_mar_blusa.n = MAR.n + ' · ' + L2('blusa', 'blouse'); COSM.c_mar_falda.n = MAR.n + ' · ' + L2('falda', 'skirt'); COSM.c_mar_bota.n = MAR.n + ' · ' + L2('calzado', 'footwear'); }
// con cuerpo de hombre no se ve (ni por conjuntos guardados ni en otros jugadores), y la capa de la clase no tapa el cuello
hookAround('heroLook', (next, cls, app, gear, cos, opts) => { let c = cos; if (cos && !marFem(app)) for (const s in cos) if (MAR_IDS.includes(cos[s])) { if (c === cos) c = Object.assign({}, cos); delete c[s]; }
  const L = next(cls, app, gear, c, opts); if (L && L.top && L.top.k === 'mar_top') { L.top = Object.assign({}, L.top, { m: [L.skin[0], L.skin[0], L.skin[1], L.skin[2], L.skin[3]] }); if (!(c && c.back && COSM[c.back]) && !(app && app.evo)) { L.back = null; L.scarf = null; } } return L; });
hookBefore('w28Wear', (P, id) => { if (P && MAR_IDS.includes(id) && !marFem(P.app)) { toast('👗 ' + marSolo(), 'warn', 4); return HOOK_SKIP; } });
hookBefore('useItem', (idx) => { const P = G.P, s = P && P.inv[idx]; if (s && s.id === MAR.id && !marFem(P.app)) { toast('👗 ' + marSolo(), 'warn', 4); return HOOK_SKIP; } });
HOOKS.useItem.before.unshift(HOOKS.useItem.before.pop());   // va antes que el de _v810a_navidad.js, que gasta el objeto
XM_ICON_EXTRA.c_marinera = (g, r, el, poly, ln) => { const { bl: B, az: Z, ro: V } = MAR, c = x => '#' + [uR(x), uG(x), uB(x)].map(v => v.toString(16).padStart(2, '0')).join(''); el(32, 58, 20, 3, 'rgba(0,0,0,.22)');
  poly([20, 8, 44, 8, 50, 16, 58, 30, 51, 33, 45, 24, 45, 36, 19, 36, 19, 24, 13, 33, 6, 30, 14, 16], c(B[1])); poly([21, 9, 42, 9, 47, 16, 54, 29, 51, 30, 43, 20, 43, 35, 20, 35, 20, 20, 13, 30, 9, 28, 16, 16], c(B[3]));
  poly([7, 26, 15, 30, 12, 35, 5, 31], c(V[2])); poly([57, 26, 49, 30, 52, 35, 59, 31], c(V[1]));
  poly([18, 34, 46, 34, 56, 54, 8, 54], c(Z[0])); poly([19, 35, 45, 35, 53, 52, 11, 52], c(Z[2])); for (let k = 0; k < 6; k++) { ln(21 + k * 4.6, 36, 14 + k * 7.6, 52, c(Z[0]), 1.6); ln(23 + k * 4.6, 37, 17 + k * 7.6, 51, c(Z[4]), 1); }
  poly([20, 7, 32, 25, 44, 7, 51, 14, 34, 28, 30, 28, 13, 14], c(Z[1])); poly([21, 8, 32, 26, 31, 27, 14, 14], c(Z[3])); poly([43, 8, 32, 26, 33, 27, 50, 14], c(Z[2])); ln(17, 13, 31, 25, c(B[4]), 1.4); ln(47, 13, 33, 25, c(B[4]), 1.4);
  poly([32, 26, 19, 19, 19, 34], c(V[1])); poly([32, 26, 45, 19, 45, 34], c(V[1])); poly([31, 26, 20, 21, 20, 31], c(V[3])); poly([33, 26, 44, 21, 44, 31], c(V[2])); el(32, 26, 4, 4, c(MAR.or[1])); el(32, 26, 3, 3, c(MAR.or[3])); el(31, 25, 1.2, 1.2, c(MAR.or[4]));
  xmSpark(r, 54, 9, 3, '#fffbe0'); xmSpark(r, 9, 44, 2, '#ffffff'); };
hookAround('itemSources', (next, id) => id === MAR.id ? [[MAR_SRC, null]] : next(id));
// ---------- vista previa y compra (las dos tiendas del Polo Norte, siempre con cascabeles) ----------
function marVista(cv, f) { const P = G.P, x = cv.getContext('2d'), app = marFem(P.app) ? P.app : Object.assign(normApp({ g: 'f' }), { hs: 1, hair: P.app.hair, skin: P.app.skin }), L = heroLook(P.cls, app, {}, { body: 'c_mar_blusa', legs: 'c_mar_falda', feet: 'c_mar_bota' }, {}); L.weapon = null; x.imageSmoothingEnabled = false;
  ['down', 'left', 'up'].forEach((dir, i) => { const p = new Pix(48, 48); p.t = new Uint8Array(2304); p.tg = 0; drawHero(p, L, dir, f < 0 ? 'idle' : 'walk', f < 0 ? 0 : f); p.outline(OUTL, false); const q = hdDetail(p, hdMats(L)); hdOrn(q, p, L); x.clearRect(i * 96, 0, 96, 96); x.drawImage(q.canvas(), i * 96, 0); }); }
function marOpen(volver) { const P = G.P, have = countItem('xm_cascabel'), c = MAR.precio, own = xmHas(MAR.id), fem = marFem(P.app), no = !fem || have < c || own;
  xMsg('👗 ' + esc(MAR.n), `<div style="text-align:center"><canvas id="marCv" width="288" height="96" style="width:min(100%,432px);image-rendering:pixelated;background:linear-gradient(#24406e,#3d6aa6);border-radius:10px"></canvas></div><p>${esc(MAR.d)} ${L2('Solo cambia el aspecto.', 'Appearance only.')} <b>${marSolo()}</b></p>
    <p>${L2('Tienes', 'You have')} <b>${have.toLocaleString()}</b> 🔔 · ${L2('Cuesta', 'It costs')} <b>${c.toLocaleString()}</b> 🔔${own ? ' · ✓ ' + L2('ya lo tienes', 'you already own it') : ''}</p><p style="display:flex;gap:.5em;flex-wrap:wrap"><button class="btn gold" id="marBuy" ${no ? 'disabled' : ''}>${L2('Comprar', 'Buy')} · ${c.toLocaleString()} 🔔</button><button class="btn" id="marBack">← ${L2('Volver a la tienda', 'Back to the shop')}</button></p>`);
  marVista($('#marCv'), -1); $('#marBack').onclick = () => volver();
  $('#marBuy').onclick = () => { if (!marFem(P.app) || xmHas(MAR.id) || countItem('xm_cascabel') < c) return; if (P.inv.length >= INV_MAX) { toast(L2('Inventario lleno', 'Inventory full'), 'warn'); return; }
    takeItem('xm_cascabel', c); giveItem(MAR.id, 1, true); sfx('coin'); markDirty(true); banner('👗 ' + MAR.n, L2('Está en tu inventario: úsalo para guardarlo en el armario, o intercámbialo.', 'It is in your inventory: use it to store it in your wardrobe, or trade it.')); marOpen(volver); }; }
function marFila(volver) { const P = G.P, m = $('#modal'), p0 = m && m.querySelector('p'); if (!p0 || !P || m.querySelector('.marb')) return; const b = document.createElement('button'), own = xmHas(MAR.id); b.className = 'btn gold marb'; b.style.cssText = 'display:flex;align-items:center;gap:.5em;width:100%;margin:.25em 0';
  b.innerHTML = `${iconHTML(ITEMS[MAR.id].icon, 32)}<span style="flex:1;text-align:left">${esc(MAR.n)} <small style="opacity:.8">${own ? '✓ ' + L2('ya lo tienes', 'you already own it') : '👁 ' + L2('toca para verlo', 'tap to see it')}</small></span><b>${MAR.precio.toLocaleString()} 🔔</b>`; b.onclick = () => marOpen(volver); p0.after(b); }
hookAfter('xmShop', () => marFila(xmShop)); hookAfter('xmSantaShop', () => marFila(xmSantaShop));
if (typeof LUPA_CIU !== 'undefined') { const H = LUPA_CIU.find(e => e[0] === 'navidad'); if (H) { const f = H[2]; H[2] = () => { const o = f(); if (Array.isArray(o)) o.push('👗 ' + MAR.n + ': ' + L2('traje de lujo por 1.200 cascabeles en la Tienda de Santa y en el puesto de la Señora Noel (Polo Norte). Los cascabeles se ganan en los minijuegos, las misiones y con Krampus. Solo cuerpo de mujer.', 'a luxury outfit for 1,200 bells at Santa\'s shop and Mrs. Claus\'s stall (North Pole). Earn bells in the minigames, quests and from Krampus. Female bodies only.')); return o; }; } }
hookAfter('fitCheck', r => { if (r && Array.isArray(r.issues)) r.issues = r.issues.filter(i => !(MAR_IDS.includes(i.id) && i.body && i.body[0] === 'm')); });   // en cuerpo de hombre no se dibuja: ahí el revisor mide la ropa de debajo
// ---------- 8.41: el peinado de coletas con moños (detallado) dejaba de espalda unas manchas marrones encima de la ropa ----------
hookAfter('r8HDFrame', (F, id, dir) => { if (!F || F.limpio || dir !== 'up' || id !== 'sailor_moon') return; F.limpio = 1; for (let y = 66; y < 96; y++) for (let x = 31; x < 63; x++) F.kinds[y * F.w + x] = 0; });
