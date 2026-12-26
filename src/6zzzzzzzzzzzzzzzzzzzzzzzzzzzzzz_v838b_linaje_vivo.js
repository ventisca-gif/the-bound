'use strict';
// ============================================================
// 8.38 · LINAJE ESTELAR VIVO (solo APK de amigos; NUNCA en Play Store: tools/play/excluir.txt)
// Pedido de Sergio: que las formas estén animadas de verdad y un botón para quitar la ropa de la forma y que se vea
// cualquier ropa o armadura. El cuerpo lo dibuja el motor (todas las estructuras, todas las animaciones, tu arma) y encima
// van las capas de pelo y cola (LINAJE_CAP, tools/art/linaje/capas.py), pegadas a la cabeza y a la cintura.
//  · LNV_F[i]: ojos y ropa propia de cada forma. El Coloso Elástico (12) y el Titán de Ceniza (15) tienen cuerpo propio y no pasan por aquí.
//  · 8.39 P.lnjMus = 1: cuerpo musculoso en los Colmillos (13 y 14; se guarda).
//  · P.lnjRopa = 1: con tu ropa (se guarda). P.lnj = forma + 1: forma puesta en el mundo (NO se guarda y nada del juego la
//    pone todavía: están bloqueadas). Falta para desbloquearlas: ver docs/NOTAS.md § 8.38.
// ============================================================
const LNV_C = { rojo: P5(['#4a0a14', '#7c1420', '#a82030', '#cc3844', '#e86a68']), ambar: P5(['#7a4a08', '#b87c10', '#e8b020', '#f8d048', '#fff09a']),
  gris: P5(['#3a4258', '#5a6684', '#7e8caa', '#a4b0c8', '#ccd6e6']), negro: P5(['#08080e', '#14141c', '#22222e', '#363646', '#565670']), verde: P5(['#1e4a10', '#2f7418', '#4aa524', '#6cc838', '#a2ea6c']),
  azul: P5(['#10304c', '#1a4c72', '#26709c', '#3a92c0', '#74c0e0']), azul6: P5(['#142c50', '#204678', '#3064a0', '#4684c4', '#80b2e4']), ro: P5(['#4a0610', '#8a0e1a', '#c41c24', '#e83c38', '#ff8070']),
  carm: P5(['#3a0616', '#6c0a2a', '#a01430', '#d4242c', '#ff5a44']), marino: P5(['#0a0f34', '#141c58', '#1f2c80', '#3044a8', '#5c74d4']), indi: P5(['#14123c', '#221e60', '#342e88', '#4c46b0', '#7c78dc']),
  hoja: P5(['#16380a', '#2c6a10', '#479a16', '#66c422', '#a4ee5c']), bosque: P5(['#04140c', '#0a2c18', '#124426', '#1e6038', '#3c8a58']), lima: P5(['#1e4a08', '#3a8410', '#5cb81c', '#86e034', '#c4ff84']), bota9: P5(['#06080c', '#12161a', '#232a2c', '#3a4446', '#64706e']) };
Object.assign(EYEC, { lnv_dor: '#f0b818', lnv_rojo: '#e02c44', lnv_azul: '#1c94f0', lnv_plata: '#a8b0c8', lnv_iris: '#ffd820' });
// p: pelaje, que se mantiene con tu ropa (Sergio) · cara: 'rims' contorno rojo, 'cejas' sin cejas, 'furia' ojos negros, pintura y dientes · k: detalles de la ropa propia
const LNV_F = [{ e: 'turquesa', r: 'gi' }, { e: 'turquesa', r: 'gi' }, { e: 'turquesa', r: 'gi', c: 'cejas' }, { e: 'lnv_dor', r: 'fur', c: 'rims', p: 'rojo' }, { e: 'lnv_rojo', r: 'gi' }, { e: 'lnv_azul', r: 'gi' }, { e: 'lnv_plata', r: 'bare' }, { e: 'lnv_plata', r: 'bare' },
  { e: 'lnv_rojo', r: 's5', p: 'gris' }, { e: 'lnv_dor', r: 's6', p: 'negro' }, { e: 'lnv_iris', r: 's7', c: 'furia' }, { e: 'lnv_rojo', r: 's8', p: 'gris' },
  null, { e: 'lnv_rojo', r: 's9', c: 'colmillo' }, { e: 'lnv_iris', r: 's9c', c: 'colmilloD' }, null];   // 8.39: 13 y 14; el 12 y el 15 tienen cuerpo propio (lámina)
fitKind('body', 'lnv_bare', (p, A, s) => { const { tx0, tw, torsoTop: ty, th, cx, side, up, d } = A, R = tx0 + tw - 1, sk = A.sk, F = s.fur, AZ = ANT.az;
  for (let y = ty; y < ty + th; y++) for (let x = tx0; x <= R; x++) { let c = sk[x === tx0 ? 3 : x >= R - 1 ? 1 : 2]; const dx = Math.abs(x - (cx - 0.5)), j = y - ty;
    if (F) { const piel = up ? false : side ? ((x - cx) * d > 0 && j > 1) : A.fem ? (j >= 5 && dx < tw / 2 - 1) : (j >= 1 && dx < tw / 2 - 1.2 - (j < 2 ? 1 : 0) - (j > 5 ? 1 : 0)); if (!piel) c = F[x === tx0 ? 4 : x >= R - 1 ? 1 : (x + y) % 3 ? 2 : 3];
      if (A.fem && j >= 1 && j <= 4 && (side || up || dx < tw / 2 - 0.2)) c = AZ[j === 4 ? 1 : x === tx0 ? 3 : x >= R - 1 ? 1 : (!side && !up && j === 2 && dx > 1 && dx < 3) ? 3 : 2]; }
    else if (s.tank && !(!side && (x === tx0 || x === R) && y < ty + 1)) c = AZ[x === tx0 ? 3 : x >= R - 1 ? 1 : 2]; p.set(x, y, c); }
  if (!s.tank && !A.fem && !up && !side) { for (const q of [-1, 1]) { p.set(cx + (q < 0 ? -2 : 1), ty + 4, sk[1]); p.set(cx + (q < 0 ? -3 : 2), ty + 4, sk[1]); } for (const q of [cx - 1, cx]) { p.set(q, ty + 3, sk[1]); p.set(q, ty + 6, sk[1]); } }
  for (let x = tx0; x <= R; x++) { p.set(x, ty + th - 2, AZ[3]); p.set(x, ty + th - 1, AZ[1]); } }, { skin: true });
fitKind('body', 'lnv_gi', (p, A, s) => { const { tx0, tw, torsoTop: ty, th, cx, side, up, d } = A, R = tx0 + tw - 1, sk = A.sk, sh = (P, x) => P[x === tx0 ? 3 : x >= R - 1 ? 1 : 2];
  for (let y = ty; y < ty + th; y++) for (let x = tx0; x <= R; x++) { const dx = Math.abs(x - (cx - 0.5)), j = y - ty; let c = sh(sk, x);
    if (s.fur) { const piel = up ? false : side ? ((x - cx) * d > 0 && j > 0) : A.fem ? (j >= 5 && dx < tw / 2 - 1) : (dx < tw / 2 - 1.2 - (j < 1 ? 1 : 0) - (j > 5 ? 1 : 0)); if (!piel) c = s.fur[x === tx0 ? 4 : x >= R - 1 ? 1 : (x + y) % 3 ? 2 : 3];
      if (A.fem && j >= 1 && j <= 4 && (side || up || dx < tw / 2 - 0.2)) c = s.tf[j === 4 ? 1 : x === tx0 ? 3 : x >= R - 1 ? 1 : (!side && !up && j === 2 && dx > 1 && dx < 3) ? 3 : 2]; }
    if (s.chal) { const v = (up ? -1 : side ? ((x - cx) * d > 1 ? 9 : -1) : (th - 3 - j) * 0.62 + (A.fem ? -0.6 : 0.4)), dv = side ? 0 : dx; c = sh(s.chal, x); if (v >= 0 && dv < v && j < th - 2) c = A.fem && j >= 1 && j <= 4 ? LNV_C.negro[j === 1 ? 3 : 2] : side ? sh(sk, x) : dx < 1 && j > 1 ? sk[1] : sk[2]; else if (v >= 0 && !side && dv < v + 1 && j < th - 2) c = LNV_C.negro[2]; else if (!up && !side && j === 0 && (x === tx0 || x === R)) c = LNV_C.negro[3]; }
    if (s.gi) { c = sh(s.gi, x); if (!up && !side && j < 4 && dx < 4 - j) c = j < 1 ? sk[2] : s.cam[j === 3 ? 1 : 2]; if (side && (x - cx) * d > 1 && j < 3) c = j < 1 ? sk[2] : s.cam[2]; }
    p.set(x, y, c); }
  if (s.fur && !A.fem && !up && !side) { for (const q of [-1, 1]) { p.set(cx + (q < 0 ? -2 : 1), ty + 3, sk[1]); p.set(cx + (q < 0 ? -3 : 2), ty + 3, sk[1]); } p.set(cx - 1, ty + 2, sk[1]); p.set(cx - 1, ty + 5, sk[1]); p.set(cx, ty + 5, sk[0]); }
  for (let x = tx0; x <= R; x++) { p.set(x, ty + th - 2, s.faja[3]); p.set(x, ty + th - 1, s.faja[1]); } }, { skin: true });
function lnvRopa(L, r) { const k = L.skin, piel = [k[0], k[0], k[1], k[2], k[3]], C_ = LNV_C, f = L.g === 'f', T = { k: 'lnv_gi' };
  if (r === 'gi') { L.top = { k: 'an_gi', m: ANT.gi }; L.bot = { k: 'baggy', m: ANT.gi }; L.feet = { k: 'boots', m: ANT.bota }; }
  else if (r === 'bare') { L.top = { k: 'lnv_bare', m: piel, tank: f }; L.bot = { k: 'baggy', m: ANT.gi }; L.feet = { k: 'boots', m: ANT.bota }; }
  else if (r === 'fur') { L.top = { k: 'lnv_bare', m: C_.rojo, fur: C_.rojo }; L.bot = { k: 'baggy', m: C_.ambar }; L.feet = { k: 'boots', m: ANT.bota }; }
  else if (r === 's5') { L.top = Object.assign(T, { m: C_.gris, fur: C_.gris, tf: C_.verde, faja: C_.verde }); L.bot = { k: 'baggy', m: C_.azul }; L.feet = { k: 'boots', m: C_.verde }; }
  else if (r === 's6') { L.top = Object.assign(T, { m: C_.negro, fur: C_.negro, tf: C_.ro, faja: C_.ro }); L.bot = { k: 'baggy', m: C_.azul6 }; L.feet = { k: 'boots', m: C_.ro }; }
  else if (r === 's7') { L.top = Object.assign(T, { m: piel, gi: C_.carm, cam: C_.negro, faja: C_.indi }); L.bot = { k: 'baggy', m: C_.carm }; L.feet = { k: 'boots', m: C_.marino }; }
  else if (r === 's9' || r === 's9c') { L.top = Object.assign(T, { m: piel, chal: C_.hoja, faja: C_.negro }); L.bot = { k: 'baggy', m: C_.bosque }; L.feet = { k: 'boots', m: r === 's9' ? C_.bota9 : C_.lima }; }
  else { L.top = Object.assign(T, { m: C_.gris, gi: C_.marino, cam: C_.marino, faja: C_.verde }); L.bot = { k: 'baggy', m: C_.marino }; L.feet = { k: 'boots', m: C_.verde }; } }
// aspecto: s = { cls, app, gear, cos } de quien se transforma; g = cuerpo a dibujar; own = con su ropa; arma = con su arma
// s.mus (8.39): cuerpo musculoso con tu ropa = la estructura más fuerte del motor (Titán / Guerrera), así vale cualquier prenda
function lnvLook(s, i, g, own, arma) { const F = LNV_F[i], a0 = g === s.app.g ? s.app : Object.assign({}, s.app, { g, bt: 0, eyst: 0 }), ap = s.mus ? Object.assign({}, a0, { bt: g === 'm' ? 5 : 6 }) : a0, gear = Object.assign({}, s.gear); delete gear.sr;
  const ot = TINT_CUR; let L; TINT_CUR = own ? s.tint : null; try { L = own ? heroLook(s.cls, ap, gear, s.cos, { hideHelm: 1 }) : heroLook(s.cls, ap, { weapon: gear.weapon, ws: gear.ws, wlook: gear.wlook, shw: gear.shw }, {}, {}); } finally { TINT_CUR = ot; }
  if (!own) { L.back = null; L.scarf = null; lnvRopa(L, F.r); }
  L.head = null; L.mask = null; L.sr = null; L.hair = HAIRS.negro; L.hs = HS_M[14]; L.eyes = F.e; L.eyes2 = null; if (!arma) L.weapon = null; return L; }
// ---------- cuerpo de un cuadro a 2× (96×96) con la cara y los detalles de la forma ----------
const LNV = { cz: new Map(), max: 180, n: 0 };
function lnvPinta(L, i, own, dir, an, f) { const p = new Pix(48, 48), F = LNV_F[i]; p.t = new Uint8Array(2304); p.tg = 0; const rec = ARM_REC = []; try { drawHero(p, L, dir, an, f); } finally { ARM_REC = null; }
  if (own && F.p) try { lnvPelo(p, L, LNV_C[F.p]); } catch (e) { errOnce('lnv2', e); }
  const d1 = p.d.slice(), t1 = p.t; p.outline(OUTL, false); const q = hdDetail(p, hdMats(L)); hdOrn(q, p, L); if (L.top && L.top.modaStyle !== undefined) modaDressplate(q, p.meta, L.top.modaStyle, L);
  const M = p.meta; try { if (!M.up) lnvCara(q, M, L, F.c); if (!own) lnvDet(q, M, L, F.r, d1, t1); } catch (e) { errOnce('lnv1', e); }
  for (const r of rec) { const src = armHD(r.key); if (src) armRot(q, src, ARM_PIVK32[r.key] || ARM_PIV32[r.cls], r.hx * 2, r.hy * 2, r.ang, k => !uA(q.d[k]) || q.t[k] === 10 || q.t[k] === 0); }
  let br = null; if (an === 'inf' && (f === 8 || f === 9 || f === 14)) { const z = new Pix(96, 96), m = i => q.t[i] === 3 && uA(q.d[i]); for (let y = 1; y < 95; y++) for (let x = 1; x < 95; x++) { const i = y * 96 + x; if (m(i) || (uA(q.d[i]) && q.t[i] !== 2 && (m(i - 1) || m(i + 1) || m(i - 96) || m(i + 96) || m(i - 2) || m(i + 2)))) z.d[i] = m(i) ? q.d[i] : OUTL; } br = z.canvas(); }   // brazos en alto del Infinito: van por delante del pelo
  return { br, c: q.canvas(), hx: Math.round((M.hx - (M.side ? 23 : 24)) * 2), hy: (M.ey - 21) * 2, ty: (M.torsoTop + M.th - 36) * 2, tx: M.cx * 2 - 48 }; }
// con tu ropa el pelaje sigue: los brazos (menos la mano) siempre, y lo que la ropa deje al aire a los lados y en la espalda
function lnvPelo(p, L, F) { const M = p.meta, W = p.w, t = p.t, sk = L.skin, lado = x => M.side || x < M.cx ? 0 : 1, ini = [99, 99], fin = [-1, -1], brazo = i => t[i] === 3 && uA(p.d[i]);
  for (let y = 0; y < p.h; y++) for (let x = 0; x < W; x++) if (brazo(y * W + x)) { const l = lado(x); ini[l] = Math.min(ini[l], y); fin[l] = Math.max(fin[l], y); }
  for (let y = 0; y < p.h; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!uA(p.d[i])) continue;
    if (t[i] === 3) { const l = lado(x); if ((ini[l] < M.torsoTop - 1 ? y - ini[l] : fin[l] - y) < 2) continue; const iz = !brazo(i - 1), de = !brazo(i + 1); p.d[i] = F[iz ? ((y & 1) ? 4 : 3) : de ? 1 : (x + y) % 3 ? 2 : 3]; }
    else if (t[i] === 2 && sk.includes(p.d[i]) && (M.up || (!M.fem && (M.side ? (x - M.cx) * M.d <= 0 : Math.abs(x - M.cx + 0.5) > M.tw / 2 - 2)))) p.d[i] = F[x === M.tx0 ? 4 : x >= M.tx0 + M.tw - 2 ? 1 : (x + y) % 3 ? 2 : 3]; } }
function lnvCara(q, M, L, c) { if (!c) return; const E = M.ey * 2, W = q.w, sk = L.skin, o = q.d, side = M.side, at = (x, y) => o[y * W + x], set = (x, y, v) => { if (x >= 0 && y >= 0 && x < W && y < q.h && uA(o[y * W + x])) o[y * W + x] = v; }, ojos = M.eyes.map(e => [e * 2, e * 2 + 3]);
  if (c === 'rims') { const R = C('#c02034'), R2 = C('#8a1024'), y0 = E - 2, piel = new Set(sk);
    ojos.forEach(([x0, x1], n) => { const fuera = side ? 1 : n ? 1 : -1; for (let y = y0 - 2; y < y0 + 10; y++) for (let x = x0 - 3; x < x1 + 4; x++) { if (!piel.has(at(x, y))) continue; const out = fuera < 0 ? x < x0 : x > x1, inn = fuera < 0 ? x > x1 : x < x0, dd = x < x0 ? x0 - x : x > x1 ? x - x1 : 0;
      if (!dd || (out && dd <= 2) || (inn && dd <= 1 && y >= y0 && y < y0 + 8) || (out && dd === 3 && y < y0 + 3)) set(x, y, y < y0 || dd === (out ? 2 : 1) ? R2 : R); } }); }
  if (c === 'cejas') { const bw = HAIRS.negro[0], dk = C('#1a1220'); for (const [x0, x1] of ojos) { for (let y = E - 5; y < E - 2; y++) for (let x = x0 - 2; x < x1 + 3; x++) if (at(x, y) === bw || at(x, y) === dk) set(x, y, sk[2]); for (let y = E - 6; y < E - 4; y++) for (let x = x0 - 1; x < x1 + 2; x++) set(x, y, sk[1]); } }
  if (c === 'colmillo' || c === 'colmilloD') { const N1 = C('#15151c'), N2 = C('#3e3e4a'), cx = M.cx * 2, cs = HAIRS.negro[0];   // marcas negras en las mejillas y ceño
    if (side) { const x = ojos[0][1] + 3; for (let y = E + 6; y < E + 10; y++) for (let j = 0; j < 2; j++) set(x + j, y, y === E + 6 ? N2 : N1); }
    else { for (const x of [ojos[0][0] - 1, ojos[ojos.length - 1][1]]) for (let y = E + 6; y < E + 10; y++) for (let j = 0; j < 2; j++) set(x + j, y, y === E + 6 ? N2 : N1); for (let k = 0; k < 6; k++) { set(cx - 9 + k, E - 5 + (k >> 1), cs); set(cx + 8 - k, E - 5 + (k >> 1), cs); } }
    if (c === 'colmilloD' && !side) for (let y = E + 6; y < E + 10; y++) for (let x = cx - 4; x < cx + 4; x++) { const b = x === cx - 4 || x === cx + 3 || y === E + 6 || y === E + 9; set(x, y, b ? C('#5c1c22') : C('#f0f0f6')); } }
  if (c === 'furia') { const W1 = C('#ffffff'), N = C('#180e16'); for (const [x0, x1] of ojos) { for (let y = E - 4; y < E + 6; y++) for (let x = x0 - 3; x < x1 + 4; x++) if (at(x, y) === W1) set(x, y, N); for (let y = E - 4; y < E - 2; y++) for (let x = x0; x <= x1; x++) set(x, y, sk[1]); }
    if (!side) { const cx = M.cx * 2, b0 = cx - 5, b1 = cx + 5; for (let y = E + 5; y < E + 10; y++) for (let x = b0; x < b1; x++) { const bor = x === b0 || x === b1 - 1; set(x, y, bor ? sk[1] : y === E + 5 || y === E + 9 ? C('#5c1c22') : y === E + 7 ? C('#9696a6') : C('#eeeef4')); }
      for (let k = 0; k < 6; k++) { set(cx - 9 + k, E - 5 + (k >> 1), C('#12142c')); set(cx + 10 - k, E - 5 + (k >> 1), C('#12142c')); } } } }
// detalles a 2× de las cuatro últimas (faldón, cinturón, muñequeras, brazalete, botas): se buscan por capas, así siguen cada pose
function lnvDet(q, M, L, k, d1, t1) { if (!/^s([5-8]|9c?)$/.test(k)) return; const n9 = k === 's9' || k === 's9c'; const W = 96, o = q.d, t = q.t, H = (...a) => a.map(h => C(h)), set = (x, y, c, libre) => { if (x < 0 || y < 0 || x >= W || y >= 96) return; const i = y * W + x; if (libre || uA(o[i])) { o[i] = c; if (!t[i]) t[i] = 2; } };
  const T0 = M.tx0 * 2, T1 = (M.tx0 + M.tw) * 2, w = (M.torsoTop + M.th) * 2, cx = M.cx * 2, side = M.side, up = M.up, ver = LNV_C.verde, ro = LNV_C.ro, nar = H('#8a4a08', '#d07c14', '#f2a838'), cu = H('#3a1c0c', '#6a3818', '#94582c'), vi = H('#2c1a48', '#4e3478'), bl = C('#eeecf6'), libre = i => t[i] === 3 || t[i] === 8 || t[i] === 10;
  const uno = (x, y) => (y >> 1) * 48 + (x >> 1), bota = (x, y) => t1[uno(x, y)] === 1 && L.feet.m.includes(d1[uno(x, y)]), pant = (x, y) => t1[uno(x, y)] === 1 && L.bot.m.includes(d1[uno(x, y)]);
  // piernas: borde de arriba de cada bota y su tramo en cada fila
  const lados = side ? [[0, W]] : [[0, cx], [cx, W]]; lados.forEach(([a, b], n) => { let y0 = -1; for (let y = w; y < 96 && y0 < 0; y++) for (let x = a; x < b; x++) if (bota(x, y)) { y0 = y; break; } if (y0 < 0) return;
    const tramo = (y, fn, g) => { let s = -1; for (let x = a; x <= b; x++) { const si = x < b && y >= 0 && y < 96 && fn(x, y); if (si && s < 0) s = x; if (!si && s >= 0) { g(s, x); s = -1; } } };
    for (let y = y0; y < 96; y++) tramo(y, bota, (s, e) => { const r = y - y0; for (let x = s; x < e; x++) { const j = x - s;
      if (k === 's5' || k === 's8') { if (r < 2) set(x, y, (x + y) % 3 ? nar[r ? 1 : 2] : nar[0]); else if (e - s >= 6 && (j === 3 || j === 4)) { const az = n === 0 || k === 's8'; set(x, y, az ? C(j === 3 ? '#1e4e96' : '#143670') : C(j === 3 ? '#c42822' : '#8c1416')); } }
      if (n9) { const li = LNV_C.lima, ne = LNV_C.negro; if (r < 3) set(x, y, r === 2 ? ne[1] : k === 's9' ? li[(x + y) % 4 < 2 ? 1 : 2] : ne[(x + y) % 4 < 2 ? 2 : 1]); else if (e - s >= 6 && j === (side ? 2 : 3)) set(x, y, k === 's9' ? li[3] : LNV_C.bosque[2]); if (y >= 94) set(x, y, k === 's9' ? li[2] : bl); }
      if (k === 's6') { if (r < 2) set(x, y, r ? ro[1] : ro[3]); else if (j === 4) set(x, y, ro[0]); }
      if (k === 's7') { if (r === 3 || r === 4) set(x, y, C((x + y) % 2 ? '#f0d080' : '#c09038')); else if (r > 0 && e - s >= 6 && (j === 3 || j === 4)) set(x, y, C(j === 3 ? '#be1c22' : '#780c14')); } } });
    if (k === 's7') for (let y = y0 - 5; y < y0; y++) tramo(y, pant, (s, e) => { for (let x = s; x < e; x++) { const r = y - y0 + 5; if (r < 3 && x > s && x < e - 1) set(x, y, (r === 1 || (x + n) % 3 === 0) && !(r === 2 && x % 2) ? L.skin[1] : LNV_C.carm[1]); else if (r >= 3) set(x, y, LNV_C.carm[x % 3 ? 2 : 3]); } }); });
  // brazos: la mano está en el extremo más lejano del hombro
  lados.forEach(([a, b], n) => { let y0 = 99, y1 = -1; for (let y = 0; y < 96; y++) for (let x = a; x < b; x++) if (t[y * W + x] === 3) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); } if (y1 < 0 || y1 - y0 < 9) return; const alto = y0 < M.torsoTop * 2 - 3, dist = y => alto ? y - y0 : y1 - y;
    for (let y = y0; y <= y1; y++) { let s = -1; for (let x = a; x < b; x++) if (t[y * W + x] === 3 && uA(o[y * W + x])) { if (s < 0) s = x; const h = dist(y), j = x - s;
      if (k === 's5' && h >= 4 && h < 8) set(x, y, h % 2 ? bl : vi[1]); if (k === 's8' && h >= 4 && h < 8) set(x, y, C(h % 2 ? '#14141c' : '#5c6074'));
      if ((k === 's5' || k === 's8') && h >= 9 && h < 13 && n === (up ? 1 : 0)) set(x, y, (h === 9 || h === 12) && x % 2 ? nar[2] : j < 1 ? ver[3] : ver[2]);
      if (n9) { if (h >= 4 && h < 9) set(x, y, h % 2 ? LNV_C.negro[2] : LNV_C.negro[j < 1 ? 4 : 1]); else if (h === 2 && j % 2) set(x, y, LNV_C.negro[1]); }
      if (k === 's6' && h >= 4 && h < 9) set(x, y, h === 4 || h === 8 ? ro[1] : j < 1 ? ro[3] : ro[2]);
      if (k === 's7') { if (h >= 4 && h < 8) set(x, y, LNV_C.indi[h === 4 || h === 7 ? 1 : j < 1 ? 3 : 2]); else if (h >= 11 || (h === 10 && (x + y) % 2)) set(x, y, C('#141620')); } } } });
  if (k === 's5' || k === 's8') { const cen = side ? T0 + 3 : cx, cn = k === 's8' ? H('#5a0a12', '#a01824', '#d83440') : cu, pon = (x, y, c, l) => { if (!libre(y * W + x)) set(x, y, c, l); };
    for (let r = 0; r < 3; r++) for (let x = T0; x < T1; x++) pon(x, w - 6 + r, cn[2 - r]);
    if (!up) for (let y = w - 7; y < w - 2; y++) for (let x = cen - 3; x < cen + 3; x++) { const e = ((x + 0.5 - cen) / 3) ** 2 + ((y + 0.5 - w + 4.5) / 2.6) ** 2; if (e <= 1) pon(x, y, e > 0.25 ? ((x + y) % 3 ? bl : vi[1]) : vi[0], 1); }
    for (let r = 0; r < 9; r++) { const y = w - 3 + r, fl = Math.min(2, r / 3 | 0), x0 = T0 - fl, x1 = T1 + fl; for (let x = x0; x < x1; x++) { let c = x < x0 + 2 ? ver[3] : x >= x1 - 4 ? ver[1] : ver[2]; if ((x - x0) % 6 === 5 && r > 1) c = ver[1]; if (r >= 7) c = (x + r) % 3 ? nar[r === 8 ? 1 : 2] : nar[0]; pon(x, y, c, 1); }
      for (const x of [x0 - 1, x0 - 2, x1, x1 + 1]) if (!uA(o[y * W + x]) || (fl && !libre(y * W + x))) set(x, y, C('#120c10'), 1); }
    if (!side && !up && k === 's5') { for (const [x, y] of [[51, 71], [52, 71], [53, 71], [50, 72], [51, 72], [52, 72], [53, 72], [54, 72], [55, 72], [51, 73], [52, 73], [53, 73], [51, 74], [53, 74], [54, 74], [54, 70], [50, 70]]) pon(x, y + w - 72, C('#24549c')); for (const [x, y] of [[40, 71], [41, 72], [42, 73], [43, 74], [42, 71], [43, 72], [41, 74], [44, 70]]) pon(x, y + w - 72, C('#c82822')); } }
  if (n9) { const ho = LNV_C.hoja, ne = LNV_C.negro, bo = LNV_C.bosque, cen = side ? T0 + 3 : cx, pon = (x, y, c, l) => { if (x >= 0 && x < W && y >= 0 && y < 96 && !libre(y * W + x)) set(x, y, c, l); };   // casaca verde, cinturón con hebilla
    for (let r = 0; r < 9; r++) { const y = w - 2 + r, fl = Math.min(2, r / 3 | 0), x0 = T0 - fl, x1 = T1 + fl; for (let x = x0; x < x1; x++) { const pico = side || up ? 0 : Math.abs(x + 0.5 - cx) < 3 ? 1 : 0; if (r === 8 && !pico) continue; let c = x < x0 + 2 ? ho[3] : x >= x1 - 4 ? ho[1] : ho[2]; if ((x - x0) % 7 === 5 && r > 1) c = ho[1]; const u = x - x0; if ((u > 2 && u < 6 && r > 1 && r < 5 && (u + r) % 3) || (u > (x1 - x0) * 0.62 && u < (x1 - x0) * 0.62 + 5 && r > 0 && r < 5 && (u * r) % 4)) c = bo[2];
        if (r === 5) c = (x % 4 < 2) ? ho[0] : bo[3]; if (r >= 6 + pico) c = ne[r === 6 ? 3 : 2]; if (!up && !side && (x === cx - 1 || x === cx)) c = ne[2]; pon(x, y, c, 1); }
      if (r < 8) for (const x of [x0 - 1, x0 - 2, x1, x1 + 1]) if (!uA(o[y * W + x]) || (fl && !libre(y * W + x))) set(x, y, C('#120c10'), 1); }
    for (let r = 0; r < 4; r++) for (let x = T0; x < T1; x++) pon(x, w - 5 + r, r === 3 ? ne[1] : (x - T0) % 6 < 2 ? ho[r ? 2 : 3] : ne[r ? 2 : 3]);
    if (!up) for (let y = w - 6; y < w; y++) for (let x = cen - 3; x < cen + 3; x++) { const e = ((x + 0.5 - cen) / 3) ** 2 + ((y + 0.5 - w + 3) / 3) ** 2; if (e <= 1) pon(x, y, e > 0.4 ? ne[1] : x < cen && y < w - 3 ? C('#f6f9fd') : C('#aeb6c6'), 1); } }
  if (k === 's6' && !up) for (let r = 0; r < 9; r++) { const x = T0 + (side ? 4 : 3) + (r >> 2), y = w - 2 + r; for (let j = 0; j < 3; j++) if (!libre(y * W + x + j)) set(x + j, y, j === 2 ? ro[1] : ro[2], 1); } }
// cuadro guardado; sin prisa solo se hacen 3 por turno de la vista previa (lnjTick pone LNV.n a 0; los demás esperan con el último que haya)
function lnvCuerpo(s, i, g, own, arma, dir, an, f, prisa) { const base = s.key + (s.mus ? 'M' : '') + '|' + i + g + (own ? 1 : 0) + (arma ? 1 : 0) + dir, k = base + an + f; let r = LNV.cz.get(k); if (r) { LNV.cz.delete(k); LNV.cz.set(k, r); return r; }
  if (!prisa && LNV.n >= 3) return LNV.ult && LNV.ult[base] || null; LNV.n++;
  if (!LNV.lk || LNV.lk.b !== base) LNV.lk = { b: base, L: lnvLook(s, i, g, own, arma) };
  r = lnvPinta(LNV.lk.L, i, own, dir, an, f); if (LNV.cz.size >= LNV.max) { const v = LNV.cz.keys().next().value; LNV.cz.delete(v); } LNV.cz.set(k, r); if (!LNV.ult || Object.keys(LNV.ult).length > 90) LNV.ult = {}; LNV.ult[base] = r; return r; }
function lnvDe(P, i, mus) { const app = normApp(P.app), gear = gearTiers(P), cos = P.cos || {}; const tint = P.cosTint && Object.keys(P.cosTint).length ? P.cosTint : null; return { cls: P.cls, app, gear, cos, tint, mus: mus && LNJ[i] && LNJ[i].mu ? 1 : 0, key: heroKey(P.cls, app, gear, cos, 1) + (tint ? JSON.stringify(tint) : '') }; }
const LNV_V = { down: 0, left: 1, up: 2 };
// dibuja la forma con la esquina del lienzo (W×H de la forma) en 0,0; x ya viene con la escala. h: cuadro del pelo 0-3
function lnvFig(x, i, g, dir, b, h) { const im = LNJS.im[i], R = LINAJE_CAP[i].r, OX = (lnjW(i) - 96) / 2, OY = i < 8 ? 48 : 58, v = LNV_V[dir], gi = (g === 'm' ? 0 : 3) + v;
  const capa = (r, dx, dy) => { if (r) x.drawImage(im, h * r[1], r[0], r[1], r[2], r[3] + dx, r[4] + dy, r[1], r[2]); };
  capa(R[0][gi], b.hx, b.hy); if (v < 2) capa(R[2][v], b.tx, b.ty); x.drawImage(b.c, OX, OY); capa(R[1][gi], b.hx, b.hy); if (v === 2) capa(R[2][v], b.tx, b.ty); }
// ---------- en el mundo (nada la activa todavía) ----------
hookAround('playerAtlas', (next, P, ...a) => { const A = next(P, ...a); if (!P || !(P.lnj > 0) || !A || !LNJ[P.lnj - 1]) return A; const i = P.lnj - 1, own = P.lnjRopa ? 1 : 0, mus = P.lnjMus ? 1 : 0; if (P._lnA && P._lnA.o === A && P._lnA.lnj.i === i && P._lnA.lnj.own === own && P._lnA.lnj.mus === mus) return P._lnA;
  const s = lnvDe(P, i, mus), B = Object.assign({}, A, { o: A, lnj: { i, own, mus, s } }); Object.defineProperty(P, '_lnA', { value: B, writable: true, configurable: true, enumerable: false }); return B; });
function lnvRayos(i, n) { const K = LNJ[i]; if (!K.ray) return null; if (!K._r) K._r = []; if (!K._r[n]) { const c = K._r[n] = mkCanvas(lnjW(i), lnjH(i)); lnjRay(c.getContext('2d'), 0, K.ray, n * 31 + i * 7 + 1, i); } return K._r[n]; }
function lnvBlit(c, A, col, row, x, y, w) { const { i, own, mus, s } = A.lnj; if (LNJ[i].som) return infBlit(c, A, col, row, x, y, w); if (!lnjImg(i)) return false; const eh = lnjEsHoja(i, own, mus), hj = eh && lnjHoja(i); if (eh && !hj) return false; let an = 'idle', f = 0; for (const a in A.idx) if (col >= A.idx[a] && col < A.idx[a] + ANIMS[a][1]) { an = a; f = col - A.idx[a]; } if (an === 'dead') return false;
  const dir = DIRS[row], v = dir === 'right' ? 'left' : dir, W = lnjW(i), H = lnjH(i), OX = (W - 96) / 2, OY = i < 8 ? 48 : 58, z = w / 96, t = G.t; let b = null; if (LNV_F[i] && !hj) { b = lnvCuerpo(s, i, s.app.g, own, 1, v, an, f, 1); if (!b) return false; }
  c.save(); try { c.imageSmoothingEnabled = false; c.translate(x + (dir === 'right' ? w : 0), y); c.scale(dir === 'right' ? -z : z, z); c.translate(-OX, -OY - (hj || i === 12 ? 22 : 0));   // las láminas pisan 22 px más abajo que el cuerpo del motor
    if (i === 12) { const k = an === 'walk' ? Math.floor(t * 9) % 8 : 0, g = s.app.g === 'm' ? 0 : 3; c.drawImage(LNJS.au[i], k * W / 2, 0, W / 2, H / 2, 0, 0, W, H); c.drawImage(LNJS.im[i], k * W, (g + LNV_V[v]) * H, W, H, 0, 0, W, H); return true; }
    const al = c.globalAlpha; c.globalAlpha = al * 0.78; c.drawImage(LNJS.au[i], (Math.floor(t * 9) % 6) * W / 2, 0, W / 2, H / 2, 0, b ? b.ty : 0, W, H); c.globalAlpha = al;
    if (hj) { if (!OPT.on) { const r = lnvRayos(i, Math.floor(t * 5) % 6); if (r) c.drawImage(r, 0, 0); } lnjHojaPon(c, hj, i, s.app.g, LNV_V[v], an === 'walk' || an === 'run' ? Math.floor(t * 9) % 8 : an === 'atk' || an === 'cast' ? 8 + Math.min(3, f) : 12 + Math.floor(t * 2.5) % 4); return true; }
    lnvFig(c, i, s.app.g, v, b, Math.floor(t * 5) % 4);
    if (!OPT.on) { const r = lnvRayos(i, Math.floor(t * 5) % 6); if (r) c.drawImage(r, 0, 0); } } finally { c.restore(); } return true; }
hookAround('atlasBlit', (next, c, A, col, row, x, y, w, h) => { if (A && A.lnj && !WDA.capture && lnvBlit(c, A, col, row, x, y, w)) return; return next(c, A, col, row, x, y, w, h); });
if (!SAVEKEYS.includes('lnjRopa')) SAVEKEYS.push('lnjRopa'); if (!GM_SHARED.includes('lnjRopa')) GM_SHARED.push('lnjRopa'); if (!SAVEKEYS.includes('lnjMus')) SAVEKEYS.push('lnjMus'); if (!GM_SHARED.includes('lnjMus')) GM_SHARED.push('lnjMus');
