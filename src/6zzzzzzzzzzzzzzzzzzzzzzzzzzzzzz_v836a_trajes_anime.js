'use strict';
// ============================================================
// 8.36 · TRAJES DE ANIME (solo APK de amigos; NUNCA en Play Store: está en tools/play/excluir.txt)
//  · Gi de combate: gi naranja con camiseta, muñequeras, fajín y botas azules, y emblema en el pecho y la espalda.
//  · Segador negro: kimono negro de mangas anchas, cuello y faja blancos, correa roja y espadón a la espalda.
//  · Capitán pirata: abrigo rojo abierto, cicatriz en X, faja amarilla, pantalón azul corto, sandalias y sombrero de paja.
//    Solo para cuerpo de hombre (pedido de Sergio): con cuerpo de mujer no se vende, no se puede poner y no se dibuja.
// Los vende la Sastra de kimonos de Asakusa (Japón) por oro. Aprobados con tools/art/muestras/muestra_anime_trajes.js.
// Todo con fitKind y los anclajes A.*: sirve para todas las estructuras de BODY_T. Solo cambian el aspecto.
// ============================================================
const ANT = {
    gi: P5(['#6a2408', '#a8400c', '#dc6414', '#f48428', '#ffac58']), az: P5(['#0a1638', '#13265c', '#1f3f8e', '#345fbe', '#6a96e4']), bota: P5(['#0a1230', '#121f4a', '#1c3270', '#2e4c98', '#5474c0']), crema: P5(['#8a6a3a', '#b8925a', '#dcbc84', '#f0dcae', '#fff4d8']),
    neg: P5(['#07070d', '#12121c', '#1f1f2e', '#303046', '#4c4c68']), bl: P5(['#8e98ac', '#b8c0d0', '#dce2ec', '#f2f5fa', '#ffffff']), roj: P5(['#4c0610', '#86101c', '#b81c28', '#dc3c42', '#f47470']),
    ab: P5(['#560a0c', '#94141a', '#cc2428', '#ea4a42', '#ff8470']), oro: P5(['#7a5208', '#b88410', '#eab424', '#ffd850', '#fff2a4']), pant: P5(['#12224e', '#1f3a7a', '#3058a8', '#4c7ccc', '#8cb4f0']), ace: P5(['#2a3040', '#5a6478', '#98a4b8', '#d0d8e4', '#ffffff']), cu: P5(['#24140a', '#442814', '#6a4224', '#946238', '#c08c58']) };
// ---------- 1. GI DE COMBATE ----------
fitKind('body', 'an_gi', (p, A) => { const { tx0, tw, torsoTop: ty, th, cx, side, up, d } = A, R = tx0 + tw - 1, m = ANT.gi, b = ANT.az, sk = A.sk, dp = Math.min(th - 4, A.fem ? 4 : 5);
  if (!up) for (let j = 0; j <= dp; j++) { const h = Math.max(0, Math.round((dp - j) * 0.75)), c = side ? cx + d * 2 : cx - 1;
    for (let x = c - h; x <= c + (side ? h : h + 1); x++) { if (x < tx0 || x > R) continue; const borde = j >= dp - 1 || x === c - h || x === c + (side ? h : h + 1); p.set(x, ty + j, j < 1 ? sk[1] : borde ? m[4] : b[j < 2 ? 3 : 2]); }
    if (c - h - 1 >= tx0) p.set(c - h - 1, ty + j, m[1]); }
  else { p.hl(tx0 + 2, ty, tw - 4, b[2]); p.hl(tx0 + 1, ty + 1, tw - 2, m[4]); }
  p.vl(R, ty + 1, th - 3, m[1]); if (!side) { p.set(tx0 + 1, ty + th - 4, m[1]); p.set(R - 2, ty + th - 5, m[1]); p.set(R - 3, ty + th - 4, m[1]); }
  for (let x = tx0; x <= R; x++) { p.set(x, ty + th - 2, b[x === tx0 ? 4 : 3]); p.set(x, ty + th - 1, b[1]); }
}, { skin: true });
// ---------- 2. TRAJE NEGRO DE SEGADOR ----------
fitKind('body', 'an_shiha', (p, A) => { const { tx0, tw, torsoTop: ty, th, cx, side, up, d } = A, R = tx0 + tw - 1, m = ANT.neg, w = ANT.bl, r = ANT.roj, sk = A.sk, dp = Math.min(th - 4, 5);
  if (!up) { const c = side ? cx + d * 2 : cx - 1;
    for (let j = 0; j <= dp; j++) { const h = Math.max(0, Math.round((dp - j) * 0.6)); for (let x = c - h; x <= c + h + (side ? 0 : 1); x++) if (x >= tx0 && x <= R) p.set(x, ty + j, sk[j < 1 ? 1 : 2]);
      const a = c - h - 1, b = c + h + (side ? 1 : 2); if (a >= tx0) p.set(a, ty + j, w[3]); if (b <= R) p.set(b, ty + j, w[2]); }
    p.set(c, ty + dp + 1, w[2]);
    // correa roja de la espada, cruzada
    if (!side) for (let j = 0; j < th - 2; j++) { const x = Math.round(R - 1 - j * (tw - 3) / (th - 2)); p.set(x, ty + j, r[3]); if (x + 1 <= R) p.set(x + 1, ty + j, r[1]); } }
  else { p.hl(tx0 + 2, ty, tw - 4, w[3]); for (let j = 1; j < th - 2; j++) { const x = Math.round(tx0 + 1 + j * (tw - 3) / (th - 2)); p.set(x, ty + j, r[2]); } }
  if (!side) p.vl(tx0 + 1, ty + 2, th - 5, m[4]);
  for (let x = tx0; x <= R; x++) { p.set(x, ty + th - 2, w[x === tx0 ? 4 : 3]); p.set(x, ty + th - 1, w[1]); }
});
// espadón ancho: hoja negra con filo de acero, empuñadura vendada
fitKind('back', 'an_espadon', (p, A) => { const { cx, torsoTop: ty, th, base, side, up, d } = A, K = ANT.neg, S = ANT.ace, W = ANT.bl, R = ANT.roj;
  if (side) { // cruzada a la espalda: el mango asoma tras la nuca y la hoja baja hacia atrás
    const xa = cx - d * 1, ya = ty - 2, xb = cx - d * 10, yb = base - 2; for (let y = ya; y <= yb; y++) { const t = (y - ya) / (yb - ya), x = Math.round(xa + (xb - xa) * t), k = yb - y; for (let i = 0; i < 5; i++) { if (k < 4 && i < 4 - k) continue; p.set(x - d * (i - 2), y, i === 0 ? K[4] : i === 4 ? S[4] : i === 3 ? S[2] : K[i === 1 ? 3 : 2]); } }
    return; }
  // de frente se ven el mango sobre el hombro y la punta por abajo; de espaldas, entera
  const s = up ? 1 : -1, xa = cx + s * -9, ya = ty - 7, xb = cx + s * 8, yb = base - 1, n = yb - ya, ux = (xb - xa) / n;
  for (let y = ya; y <= yb; y++) { const t = y - ya, x = xa + ux * t; if (t < 7) { for (let i = 0; i < 3; i++) p.set(Math.round(x) + s * (i - 1), y, t === 0 ? R[3] : W[(t + i) % 2 ? 1 : 4]); continue; }
    const wd = Math.min(8, 4 + (t - 7)), k = yb - y; for (let i = 0; i < wd; i++) { if (k < 6 && i < 6 - k) continue; p.set(Math.round(x) + s * (i - 3), y, i === wd - 1 ? S[4] : i === wd - 2 ? S[3] : i === wd - 3 ? S[1] : i === 0 ? K[4] : K[i === 1 ? 3 : 2]); } }
});
// ---------- 3. CAPITÁN PIRATA ----------
fitKind('body', 'an_capitan', (p, A) => { const { tx0, tw, torsoTop: ty, th, cx, side, up, d, legTop } = A, R = tx0 + tw - 1, m = ANT.ab, o = ANT.oro, sk = A.sk;
  if (!up) { const ini = side ? cx + (d > 0 ? 1 : -3) : cx - 3, fin = side ? ini + 2 : cx + 2;
    for (let y = ty; y < ty + th - 2; y++) { for (let x = ini; x <= fin; x++) if (x >= tx0 && x <= R) p.set(x, y, A.fem && y >= ty + 2 && y <= ty + 4 ? ANT.bl[x === ini ? 3 : 2] : sk[x === ini ? 1 : y === ty + th - 3 ? 1 : 2]);
      if (!side) { p.set(ini - 1, y, m[4]); p.set(fin + 1, y, m[1]); } else p.set(d > 0 ? ini - 1 : fin + 1, y, m[4]); }
    if (!side) for (let y = ty + 2; y < ty + th - 2; y += 2) p.set(fin + 2, y, o[4]); }
  else { p.hl(tx0 + 1, ty, tw - 2, m[4]); p.vl(cx - 1, ty + 2, th - 4, m[1]); }
  // faja amarilla ancha
  for (let x = tx0 - 1; x <= R + 1; x++) { p.set(x, ty + th - 2, o[x & 1 ? 3 : 4]); p.set(x, ty + th - 1, o[2]); }
}, { skin: true });
fitKind('legs', 'an_corto', (p, A, s) => { const { legTop, base } = A, cols = new Set(ANT.pant), sk = A.sk, kn = legTop + Math.max(2, Math.round((base - legTop) * 0.4));
  for (let y = legTop; y < base; y++) for (let x = 0; x < p.w; x++) { const i = ANT.pant.indexOf(p.get(x, y)); if (i < 0) continue; if (y > kn) p.set(x, y, sk[Math.max(0, i - 1)]); else if (y === kn) p.set(x, y, ANT.bl[i > 2 ? 4 : 2]); } }, { skin: true });

// ---------- brazos, bajos y nudos (al final, encima de todo lo demás) ----------
function anPost(p, L, dir, anim, f) { const k = L && L.top && L.top.k, A = p.meta; if (!A || !p.t || !/^an_/.test(k || '')) return;
  const antes = p._r8Bare ? p.d.slice() : null, sk = A.sk, { cx, side, up, d, torsoTop: ty, th, base, legTop, tx0, tw } = A, T = p.t, W = p.w, H = p.h, sway = anim === 'walk' ? Math.round(Math.sin(f * Math.PI / 2)) : 0, tag = p.tg;
  const mp = L.top.m, fin = {}, at = (x, y) => T[y * W + x], lado = x => side ? 0 : x < cx ? 0 : 1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (at(x, y) === 3 && mp.includes(p.get(x, y))) { const l = lado(x); fin[l] = Math.max(fin[l] || 0, y); }
  p.tg = 3; const put = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (at(x, y) !== 3) continue; const i = mp.indexOf(p.get(x, y)); if (i < 0) continue; const e = fin[lado(x)], q = Math.min(3, Math.max(0, i - 1));
    if (k === 'an_gi') p.set(x, y, y <= ty + 2 ? ANT.az[i] : y >= e - 1 ? ANT.az[Math.min(4, i + (y === e - 1 ? 1 : 0))] : sk[q]);
    else if (k === 'an_capitan') { if (y >= e - 1) p.set(x, y, sk[q]); else if (y === e - 2) p.set(x, y, ANT.oro[Math.min(4, i + 1)]); }
    else if (y >= e - 2) put.push([x, y, i, e]); }
  // mangas anchas del segador, con el forro blanco abajo
  for (const [x, y, i, e] of put) { const c = y === e ? ANT.bl[i > 2 ? 3 : 1] : ANT.neg[i]; p.set(x, y, c); for (const q of [-1, 1]) if (!side && at(x + q, y) !== 3 && (q < 0 ? x < cx : x > cx) && !(p.get(x + q, y) && at(x + q, y) === 2)) p.set(x + q, y, y === e ? ANT.bl[1] : ANT.neg[q < 0 ? 3 : 1]); }
  p.tg = 1;
  if (k === 'an_gi') { const tp = []; for (let y = 1; y < H; y++) for (let x = 0; x < W; x++) if (at(x, y) === 1 && ANT.bota.includes(p.get(x, y)) && !ANT.bota.includes(p.get(x, y - 1))) tp.push([x, y]);
    for (const [x, y] of tp) { p.set(x, y, ANT.crema[x % 2 ? 3 : 2]); if (p.get(x, y + 2) && ANT.bota.includes(p.get(x, y + 2)) && !side) { const e = !tp.some(q => q[0] === x - 1) || !tp.some(q => q[0] === x + 1); if (!e) p.set(x, y + 2, ANT.roj[3]); } } }
  if (k === 'an_shiha') { // hakama ancho
    const y0 = legTop, y1 = base - 3; for (let y = y0; y <= y1; y++) { let a = 99, b = -1; for (let x = 0; x < W; x++) if (at(x, y) === 1) { a = Math.min(a, x); b = Math.max(b, x); } if (b < 0) continue; const g = y > y0 + 2 ? 1 : 0;
      for (let x = a - g; x <= b + g; x++) if (at(x, y) === 1 || !p.get(x, y)) p.set(x, y, ANT.neg[x <= a ? 4 : x >= b ? 1 : ((x + 40 - a) % 3 === 0 ? 1 : (x + 40 - a) % 3 === 1 ? 3 : 2)]); }
    for (let y = base - 2; y <= base + 1; y++) for (let x = 0; x < W; x++) if (at(x, y) === 1 && y === base - 1) p.set(x, y, ANT.crema[2]); }
  // nudo y colas de la faja
  const S = k === 'an_gi' ? ANT.az : k === 'an_shiha' ? ANT.bl : ANT.oro, y = ty + th - 1, nx = side ? cx + d * 2 : k === 'an_capitan' ? tx0 + 1 : cx - 1, D = side ? -d : k === 'an_capitan' ? -1 : 1; p.tg = 2; const pon = (x, y, c) => { if (at(x, y) !== 8) p.set(x, y, c); };
  if (!up) { for (let q = 0; q < 6; q++) pon(nx - 1 + q % 3, y - 1 + (q / 3 | 0), S[2]); pon(nx, y - 1, S[4]); const n = Math.min(k === 'an_capitan' ? 6 : 5, base - y - 3); for (let j = 1; j <= n; j++) { const s1 = Math.round(j * 0.35) * D + (j > 2 ? sway : 0); pon(nx + s1 - (D < 0 ? 0 : 1), y + j, S[3]); pon(nx + s1 + (D < 0 ? 1 : 0) + (k === 'an_capitan' ? 0 : 1), y + j, S[j === n ? 1 : 2]); } }
  if (k === 'an_capitan') { // faldones del abrigo
    p.tg = 2; for (let j = 1; j <= 5; j++) for (const sg of side ? [-d] : [-1, 1]) for (let i = 0; i < (up ? Math.ceil(tw / 2) : 2); i++) { const x = side ? cx - d * (2 + i) - d * (j > 3 ? 1 : 0) : sg < 0 ? tx0 - (j > 2 ? 1 : 0) + i : tx0 + tw - 1 + (j > 2 ? 1 : 0) - i; if (nx === x && !up) continue; pon(x, y + j, ANT.ab[j === 5 ? 1 : i === 0 ? (sg < 0 ? 4 : 1) : up && i === Math.ceil(tw / 2) - 1 ? 1 : 2]); } }
  p.tg = tag; if (antes) for (let i = 0; i < p.d.length; i++) if (p.d[i] !== antes[i] && p._r8Bare[i]) { p._r8Bare[i] = p.d[i]; if (p._r8Tags) p._r8Tags[i] = T[i]; } }
// detalle fino a 2× (emblema, cicatriz, brillos)
function anFine(q, M, k) { const cx = M.cx * 2, ty = M.torsoTop * 2;
  if (k === 'an_gi' && !M.side) { const K = C('#1a1420'), W = C('#fff6e4'), up = M.up, r = up ? 4.4 : 2.6, x = up ? cx - 1 : (M.tx0 + M.tw - 2) * 2 - 1, y = up ? ty + 8 : ty + 7; q.ell(x, y, r + 0.9, r + 0.9, K); q.ell(x, y, r, r, W);
    const G = up ? [[-1, -3], [0, -3], [-3, -1], [-2, -1], [-1, -1], [0, -1], [1, -1], [2, -1], [-1, 0], [0, 0], [-2, 1], [1, 1], [-3, 2], [-1, 2], [0, 2], [2, 2]] : [[0, -1], [-1, 0], [0, 0], [1, 0], [-1, 1], [1, 1]]; for (const [a, b] of G) q.set(Math.round(x + a), Math.round(y + b), K); }
  if (k === 'an_capitan' && !M.up && !M.fem) { const c1 = M.sk[0], x = M.side ? cx + M.d * 4 : cx - 1, y = ty + 5; for (let i = -3; i <= 3; i++) { if (!M.side) q.set(x + i, y + i, c1); q.set(x + (M.side ? Math.round(i / 2) : i), y - i, c1); } }
}

hookBefore('drawHero', (p, L) => { if (L && L.top && /^an_/.test(L.top.k) && !p.t) { p.t = new Uint8Array(p.w * p.h); p.tg = 0; } });
hookAfter('drawHero', (r, p, L, dir, anim, f) => { p._an = L && L.top && L.top.k; anPost(p, L, dir, anim, f); });
hookAfter('hdDetail', (q, p) => { if (q && p && p._an && p.meta && /^an_/.test(p._an)) anFine(q, p.meta, p._an); });
hookBefore('hdOrn', (q, p) => { if (p && (p._an === 'an_gi' || p._an === 'an_shiha')) return HOOK_SKIP; });   // sin hebilla dorada

// ---------- prendas ----------
const ANT_LOC = [164, 198];
const ANT_SRC = L2('Sastra de kimonos de Asakusa (Japón)', 'Asakusa kimono tailor (Japan)');
const ANT_SETS = [
  { k: 'gi', ic: '🥋', n: L2('Gi de combate', 'Battle Gi'), price: 250000, parts: { body: () => ({ k: 'an_gi', m: ANT.gi }), legs: () => ({ k: 'baggy', m: ANT.gi }), feet: () => ({ k: 'boots', m: ANT.bota }) } },
  { k: 'seg', ic: '⚔️', n: L2('Segador negro', 'Black Reaper'), price: 300000, parts: { body: () => ({ k: 'an_shiha', m: ANT.neg }), legs: () => ({ k: 'baggy', m: ANT.neg }), feet: () => ({ k: 'shoes', m: ANT.bl }), back: () => ({ k: 'an_espadon' }) } },
  { k: 'cap', ic: '👒', n: L2('Capitán pirata', 'Pirate Captain'), price: 280000, hombre: 1, parts: { body: () => ({ k: 'an_capitan', m: ANT.ab }), legs: () => ({ k: 'an_corto', m: ANT.pant }), feet: () => ({ k: 'sandals', m: ANT.cu }), head: () => ({ k: 'dawn_hat', dawn: 'straw', cover: 'hat' }) } }];
const ANT_PN = { body: L2('parte de arriba', 'top'), legs: L2('pantalón', 'trousers'), feet: L2('calzado', 'footwear'), back: L2('espadón', 'greatsword'), head: L2('sombrero', 'hat') };
const antIds = S => Object.keys(S.parts).map(s => 'c_an_' + S.k + '_' + s);
const antFem = app => !!app && app.g !== 'm';                       // normApp: todo lo que no es 'm' es cuerpo de mujer
const ANT_H = new Set(), antNo = () => L2('El traje de Capitán pirata es solo para cuerpo de hombre.', 'The Pirate Captain outfit is only for male bodies.');
for (const S of ANT_SETS) for (const slot in S.parts) { const id = 'c_an_' + S.k + '_' + slot, nm = S.n + ' · ' + ANT_PN[slot]; cosm(id, nm, slot, S.parts[slot], { src: ANT_SRC }); if (S.hombre) ANT_H.add(id);
  it('cosi_' + id, { n: nm, t: 'cos', cos: id, price: 6000, icon: ['hanger'], rar: 5, d: L2('Solo cambia tu aspecto. ', 'Appearance only. ') + ANT_SRC + '.' + (S.hombre ? ' ' + antNo() : '') }); }
// el aspecto: con cuerpo de mujer las piezas del capitán no cuentan (ni por conjuntos guardados, ni al cambiar de cuerpo, ni en otros jugadores)
hookAround('heroLook', (next, cls, app, gear, cos, opts) => { let c = cos; if (cos && antFem(app)) for (const s in cos) if (ANT_H.has(cos[s])) { if (c === cos) c = Object.assign({}, cos); delete c[s]; }
  const L = next(cls, app, gear, c, opts);
  if (L && L.top && /^an_/.test(L.top.k) && !(c && c.back && COSM[c.back]) && !(app && app.evo)) { L.back = null; L.scarf = null; }   // la capa de la clase no tapa el emblema
  return L; });
hookBefore('w28Wear', (P, id) => { if (P && ANT_H.has(id) && antFem(P.app)) { toast('👒 ' + antNo(), 'warn', 4); return HOOK_SKIP; } });

// ---------- venta ----------
DLG_HOOKS.push((npc, opts) => { const P = G.P; if (!P || npc.id !== 'jp_kimono_st') return;
  for (const S of ANT_SETS.slice().reverse()) { const falta = () => antIds(S).filter(id => !(P.wardrobe || []).includes(id)), no = S.hombre && antFem(P.app), pr = () => Math.round(S.price * falta().length / antIds(S).length);
    opts.unshift({ label: S.ic + ' ' + S.n + ' · ' + (no ? L2('solo cuerpo de hombre', 'male body only') : falta().length ? pr().toLocaleString() + L2(' oro', ' gold') : L2('Ya lo tienes', 'Already owned')), icon: ['hanger'], fn: () => {
      if (no) { typeText(antNo()); return; } const ids = falta(), c = pr(); if (!ids.length) { typeText(L2('Ya tienes este traje en tu armario.', 'You already have this outfit in your wardrobe.')); return; }
      if (P.gold < c) { typeText(L2('No te llega el oro.', 'Not enough gold.')); return; }
      P.gold -= c; sfx('coin'); for (const id of ids) giveItem('cosi_' + id, 1); markDirty(true);
      typeText(L2('¡Una obra de arte! El traje ya está en tu armario: póntelo desde Vestuario.', 'A work of art! The outfit is in your wardrobe now: put it on from Wardrobe.')); } }); } });

hookAround('itemSources', (next, id) => /^(cosi_)?c_an_/.test(String(id)) ? [[ANT_SRC, { loc: ANT_LOC, m: 'japon', t: L2('Tienda de kimonos', 'Kimono shop') }]] : next(id));
if (typeof GSIS !== 'undefined') GSIS.push(['jp_trajes836', '🥋 ' + L2('Japón: trajes de anime', 'Japan: anime outfits'), () => [
  L2('La Sastra de kimonos de Asakusa vende tres trajes de lujo: Gi de combate (250.000 de oro), Segador negro con su espadón (300.000) y Capitán pirata con sombrero de paja (280.000).', 'The Asakusa kimono tailor sells three luxury outfits: Battle Gi (250,000 gold), Black Reaper with its greatsword (300,000) and Pirate Captain with straw hat (280,000).'),
  L2('Solo cambian tu aspecto y valen para todas las estructuras de cuerpo. El de Capitán pirata es solo para cuerpo de hombre.', 'They only change your look and fit every body structure. The Pirate Captain one is only for male bodies.')],
  () => ({ loc: ANT_LOC, t: L2('Tienda de kimonos', 'Kimono shop'), m: 'japon' })]);
