// ================= 7.96: corsé turquesa de la Luna Sonriente, dragón negro de Morwenna, Armario › Pelucas y barra de jefe =================
// Sergio mandó dos referencias de ropa normal (sin personaje) y pidió hacerlas igual:
// 1) Corsé negro y turquesa: peluca de coletas turquesa con orejas, chaleco + corsé con cordones, calavera, cinturones con
//    riñonera y jeringas, sobrefalda larga abierta, medias negras con encaje blanco. Lo suelta La Luna Sonriente
//    (jefe del Velo Roto, nivel 350, en las dos ediciones): 15 % por prenda y segura a los 20 intentos (como el Pelirrojo).
//    Ningún jefe de las dos ediciones tiene el pelo turquesa (la única es Miku, crossover fuera de Play), así que la peluca
//    sale del mismo jefe.
// 2) Dragón negro y morado: torera con mangas de ala y pinchos, top morado, arnés de tachas, gargantilla; short con ligas y
//    sobrefalda de ala de murciélago que pasa a morado. Lo vende Morwenna (Albor) y es lo más caro de su taller.
// Armario: pestaña nueva «Pelucas» (las pelucas salen de Cabeza y van ahí). Barra de jefe: botón ✕ para ocultarla (vuelve
// si te alejas y te acercas) y se quita sola si el jefe ya no está (otro mapa, borrado, muy lejos). En Play no existía el
// botín bajo la barra (vivía en un archivo del Mar de Dawn): aquí se pone para las dos ediciones.
const TQ_N = P5(['#050508', '#0c0c12', '#16161e', '#24242e', '#363642']), TQ_T = P5(['#0e5a5a', '#178a88', '#2fb8b0', '#5ad8cf', '#a8f0e8']);
const TQ_S = P5(['#3a3a44', '#6a6a78', '#9a9aaa', '#c8c8d6', '#f4f4fa']), TQ_W = C('#f0ece4'), TQ_G = C('#5ae07a');
const DR_N = P5(['#060508', '#0e0c12', '#18141e', '#26202e', '#383040']), DR_P = P5(['#2a1240', '#46206a', '#6a3a9a', '#8a5ac0', '#b090e0']);
const DR_M = P5(['#14141c', '#1e1e2a', '#2a2a3a', '#3a3a4e', '#4e4e66']);
const tqSet = (p, x, y, c) => p.set(Math.round(x), Math.round(y), c);

// ---------- 1) peluca de coletas largas con diadema de orejas negras ----------
fitKind('head', 'tq_coletas', (p, A, s) => { const H = s.m, { hx, hy, hrx, hry, ey, side, up, d } = A, top = Math.round(hy - hry), rx = hrx + 1.2, ry = hry + 1, cy = hy - 0.5, len = up ? hry + 2 : hry - 1;
  // casco de pelo con flequillo recto (igual que las pelucas góticas de la 4.50)
  for (let y = Math.floor(cy - ry); y <= Math.round(hy + len); y++) for (let x = Math.floor(hx - rx - 1); x <= Math.ceil(hx + rx + 1); x++) {
    const nx = (x - hx) / rx, ny = (y - cy) / ry, inDome = nx * nx + ny * ny <= 1, band = Math.abs(x - hx) >= hrx - 1 && Math.abs(x - hx) <= rx && y > hy - 2;
    if (!inDome && !(band && y <= hy + len)) continue;
    if (!up) { if (!side && y >= ey - 1 && Math.abs(x - hx) < hrx - 1) continue; if (side && y >= ey - 1 && (x - hx) * d > -1) continue; }
    let c = y < top + 2 ? H[3] : x < hx ? H[2] : H[1]; if (!up && !side && y === ey - 2 && (x + 30) % 3 === 0) c = H[1]; p.set(x, y, c); }
  // coletas: atadas arriba a los lados y largas hasta la cintura
  const ty = Math.round(hy - hry * 0.55), sides = side ? [-d] : [-1, 1], tail = Math.round(hry * 1.6 + 8);
  for (const sg of sides) { const x0 = Math.round(hx + sg * (hrx + 1.5));
    for (let k = 0; k <= tail; k++) { const y = ty + k, w = k < 3 ? 2 : k < tail * 0.6 ? 3 : k < tail - 2 ? 2 : 1, sw = Math.round(Math.sin(k * 0.35) * 0.8) * sg;
      for (let i = 0; i < w; i++) { const x = x0 + sg * i + sw; p.set(x, y, i === 0 ? H[3] : i === w - 1 ? H[1] : H[2]); }  }
    // lazo negro con punta turquesa donde se atan
    p.set(x0, ty - 1, TQ_N[2]); p.set(x0 + sg, ty - 1, TQ_N[3]); p.set(x0 - sg, ty, TQ_N[1]); p.set(x0, ty, TQ_N[2]); p.set(x0 + sg * 2, ty, TQ_T[3]); }
  // diadema con orejas negras de gato
  for (const sg of side ? [d] : [-1, 1]) { const ex = Math.round(hx + sg * 4); for (let k = 0; k < 4; k++) for (let i = -2 + Math.ceil(k / 2); i <= 2 - Math.ceil(k / 2); i++) p.set(ex + i, top - 1 - k, k === 0 ? TQ_N[1] : i === 0 && k < 2 ? TQ_N[4] : TQ_N[2]); }
  for (let x = Math.round(hx - hrx + 1); x <= Math.round(hx + hrx - 1); x++) p.set(x, top, TQ_N[2]); }, { float: false });

// ---------- 1) chaleco + corsé + cinturones + sobrefalda larga abierta ----------
fitKind('body', 'tq_corse', (p, A, s) => { const { tx0, tw, torsoTop: ty, cx, side, up, legTop, base, d } = A, R = tx0 + tw - 1, m = s.m, T = TQ_T, S = TQ_S, SK = A.sk, wy = Math.round(A.waistY);
  // sobrefalda: dos paños largos que se abren por delante; por detrás cae entera
  for (let y = wy + 1; y <= base - 2; y++) { const e = Math.floor((y - wy) / 3); const hem = y === base - 2;
    const seg = up ? [[tx0 - 1 - e, R + 1 + e]] : side ? [d > 0 ? [cx - 5 - e, cx - 2] : [cx + 1, cx + 4 + e]] : [[tx0 - 2 - e, tx0 - 1], [R + 1, R + 2 + e]];
    for (const [a, b] of seg) for (let x = a; x <= b; x++) p.set(x, y, hem ? m[0] : (x - a) % 3 === 1 ? m[1] : x === a ? m[3] : m[2]); }
  if (up) { for (let x = tx0; x <= R; x++) p.set(x, ty, T[2]); for (let x = tx0; x <= R; x++) p.set(x, wy, (x % 3) ? S[1] : S[3]); return; }
  if (side) { const fx = d > 0 ? R : tx0; for (let y = ty; y < wy; y++) p.set(fx, y, T[2]); for (let y = wy - 3; y < wy; y++) p.set(cx + d, y, (y % 2) ? S[3] : m[0]);
    for (let x = tx0; x <= R; x++) p.set(x, wy, S[1]); p.set(cx, wy, S[4]); const px = cx + d * 2; for (let k = 0; k < 4; k++) { p.set(px, wy + 1 + k, TQ_W); } p.set(px, wy + 5, TQ_G); return; }
  // chaleco abierto con ribete turquesa y cuello alto de picos
  const ny = ty + Math.max(2, Math.round(A.th * 0.35));
  for (let y = ty; y < ny; y++) for (let x = cx - 2; x <= cx + 1; x++) p.set(x, y, SK[y === ty ? 1 : 2]);
  for (let y = ty; y <= wy; y++) { p.set(cx - 3, y, T[2]); p.set(cx + 2, y, T[2]); } for (let x = tx0; x <= R; x++) if (x < cx - 3 || x > cx + 2) p.set(x, wy, T[1]);
  p.set(cx - 4, ty - 1, T[3]); p.set(cx + 3, ty - 1, T[3]); p.set(tx0, ty, T[3]); p.set(R, ty, T[3]);
  // calavera colgando
  p.set(cx - 1, ty + 1, TQ_W); p.set(cx, ty + 1, TQ_W); p.set(cx - 1, ty + 2, S[2]); p.set(cx, ty + 2, TQ_W);
  // corsé con cordones plateados
  for (let y = ny; y <= wy; y++) for (let x = cx - 2; x <= cx + 1; x++) p.set(x, y, (x === cx - 1 || x === cx) ? ((x + y) % 2 ? S[3] : m[0]) : m[2]);
  // cinturones cruzados, riñonera blanca y jeringas en la cadera
  for (let x = tx0; x <= R; x++) p.set(x, wy + 1, (x % 3) ? m[3] : S[3]); p.set(cx - 1, wy + 1, S[4]); p.set(cx, wy + 1, S[4]);
  for (let i = 0; i <= tw; i++) { const x = tx0 + i, y = Math.round(wy + 2 + i * 0.3); p.set(x, y, i % 3 ? m[3] : S[3]); }
  for (let y = wy + 1; y <= wy + 3; y++) for (let x = tx0 - 1; x <= tx0 + 1; x++) p.set(x, y, y === wy + 1 ? TQ_S[3] : TQ_W); p.set(tx0, wy + 2, S[1]);
  for (const ox of [R - 1, R]) { for (let k = 0; k < 3; k++) p.set(ox, wy + 2 + k, k === 0 ? S[4] : TQ_W); p.set(ox, wy + 5, TQ_G); } });

// ---------- 1) short negro y medias negras hasta la rodilla con encaje blanco ----------
fitKind('legs', 'tq_medias', (p, A, s) => { const cols = new Set(s.m), pts = roLegPix(p, A, cols, A.legTop, A.base), SK = A.sk, ky = Math.round(A.base - 5);
  for (const [x, y] of pts) { if (y <= A.legTop + 1) continue; if (y < ky) p.set(x, y, SK[2]); else if (y === ky) p.set(x, y, (x + y) % 2 ? TQ_W : TQ_S[3]); } }, { skin: true });

// ---------- 2) torera con mangas de ala y pinchos, top morado, arnés y gargantilla ----------
fitKind('body', 'dr_torera', (p, A, s) => { const { tx0, tw, torsoTop: ty, th, cx, side, up, d } = A, R = tx0 + tw - 1, m = s.m, P = DR_P, S = TQ_S, SK = A.sk, wy = Math.round(A.waistY), K = m[0];
  const spikes = xs => { for (const x of xs) { p.set(x, ty - 1, S[2]); p.set(x, ty - 2, S[4]); } };
  if (up) { spikes([tx0, tx0 + 2, R - 2, R]); p.line(tx0, ty + 1, R, wy, K); p.line(R, ty + 1, tx0, wy, K); for (let y = ty + 2; y < wy; y += 2) p.set(cx - 1 + (y % 4 ? 0 : 1), y, P[3]);
    for (let x = tx0; x <= R; x++) p.set(x, wy + 1, (x % 3 === 1) ? S[3] : K); return; }
  if (side) { const f0 = d > 0 ? cx : cx - 2; for (let y = ty + 1; y < wy - 1; y++) for (let x = f0; x <= f0 + 2; x++) p.set(x, y, P[x === f0 + 1 ? 3 : 2]);
    p.set(cx - d * 2, ty - 1, S[2]); p.set(cx - d * 2, ty - 2, S[4]); for (const y of [wy - 1, wy + 1]) for (let x = tx0; x <= R; x++) p.set(x, y, (x % 3 === 1) ? S[3] : K); for (let x = tx0; x <= R; x++) p.set(x, wy, SK[2]); return; }
  // top morado con escote de corazón y pliegues
  for (let y = ty + 1; y < wy - 1; y++) for (let x = tx0 + 1; x <= R - 1; x++) p.set(x, y, (x - tx0) % 2 ? P[2] : P[3]);
  p.set(cx - 1, ty + 1, SK[2]); p.set(cx, ty + 1, SK[2]); for (let x = cx - 2; x <= cx + 1; x++) p.set(x, ty, SK[2]);
  // tira del pecho y cinturón bajo el pecho, cintura al aire y cinturón de la cadera (tachas y hebillas)
  for (let x = tx0; x <= R; x++) { p.set(x, ty + 1, x === cx - 1 || x === cx ? SK[2] : (x % 3 === 1) ? S[3] : K); p.set(x, wy - 1, (x % 3 === 1) ? S[3] : K); p.set(x, wy, SK[x === tx0 ? 3 : x === R ? 1 : 2]); p.set(x, wy + 1, (x % 3 === 1) ? S[3] : K); }
  p.set(cx - 1, wy - 1, S[4]); p.set(cx, wy - 1, S[2]); p.set(cx - 1, wy + 1, S[4]); p.set(cx, wy + 1, S[2]);
  // gargantilla con hebilla
  for (let x = cx - 2; x <= cx + 1; x++) { const c = p.get(x, ty - 1); if (uA(c) && SK.includes(c)) p.set(x, ty - 1, K); } p.set(cx - 1, ty - 1, S[4]);
  spikes([tx0, tx0 + 2, R - 2, R]); }, { skin: true });
// mangas anchas con bajo de ala (se retocan con los brazos ya dibujados, como las mangas góticas de la 4.50)
hookAfter('drawHero', (r, p, L) => { try { const T_ = L && L.top, M = p.meta; if (!T_ || T_.k !== 'dr_torera' || !M || M.side) return;
    const cols = new Set(T_.m), R = M.tx0 + M.tw - 1, y0 = M.torsoTop, y1 = M.torsoTop + M.th + (M.al || 6);
    for (const sx of [-1, 1]) { let yb = -1, xa = 99, xb = -1; for (let y = y0; y <= y1; y++) for (let x = (sx < 0 ? 0 : R + 1); x <= (sx < 0 ? M.tx0 - 1 : p.w - 1); x++) if (cols.has(p.get(x, y))) { if (y > yb) yb = y; if (x < xa) xa = x; if (x > xb) xb = x; }
      if (yb < 0) continue; for (let x = xa - 1; x <= xb + 1; x++) { const dep = (x - xa + 9) % 3 === 0 ? 3 : 1; for (let k = 1; k <= dep; k++) p.set(x, yb + k, k === dep && dep > 1 ? DR_P[2] : T_.m[k === 1 ? 2 : 1]); } } } catch (e) { } });
// ---------- 2) short con ligas de tachas, medias oscuras y sobrefalda de ala de murciélago que pasa a morado ----------
fitKind('legs', 'dr_alas', (p, A, s) => { const { tx0, tw, cx, side, up, legTop, base, d } = A, R = tx0 + tw - 1, m = s.m, P = DR_P, S = TQ_S, SK = A.sk, cols = new Set(m), pts = roLegPix(p, A, cols, legTop, base);
  const gy = Math.round(base - 5); for (const [x, y] of pts) { if (y <= legTop + 1) continue; if (y < gy) p.set(x, y, SK[2]); else if (y === gy) p.set(x, y, (x % 3 === 1) ? S[3] : m[0]); else p.set(x, y, DR_M[2]); }
  const bot = base - 2;
  for (let y = legTop; y <= bot; y++) { const e = Math.floor((y - legTop) / 3);
    const seg = up ? [[tx0 - 1 - e, R + 1 + e]] : side ? [d > 0 ? [cx - 5 - e, cx - 2] : [cx + 1, cx + 4 + e]] : [[tx0 - 2 - e, tx0 - 1], [R + 1, R + 2 + e]];
    for (const [a, b] of seg) for (let x = a; x <= b; x++) { const cut = ((x + 99) % 4 < 2) ? 0 : 2 + ((x + 99) % 4 === 3 ? 1 : 0); if (y > bot - cut) continue; const t = (y - legTop) / (bot - legTop);
      const c = t > 0.8 ? P[4] : t > 0.62 ? P[3] : t > 0.45 ? P[2] : t > 0.3 ? P[1] : x === a ? m[3] : (x - a) % 3 === 1 ? m[1] : m[2]; p.set(x, y, c); } }
  for (let x = (side ? cx - 3 : tx0); x <= (side ? cx + 2 : R); x++) p.set(x, legTop, (x % 3 === 1) ? S[3] : m[0]); }, { skin: true });


// ---------- prendas: nombres sin repetir, cómo se consiguen y precio ----------
const TQ_BOSS = 'luna_sonriente', TQ_CH = 0.15, TQ_PITY = 20;
const TQ_SRC = L2('Jefe La Luna Sonriente (Velo Roto: Castillo de la Luna Sonriente) · 15 % por prenda, segura a los 20 intentos', 'Boss The Smiling Moon (Broken Veil: Castle of the Smiling Moon) · 15% per piece, guaranteed by the 20th try');
const DR_SRC = L2('Morwenna, modista gótica (Albor) · lo más caro de su taller', 'Morwenna, gothic seamstress (Albor) · the priciest piece in her workshop');
const TQ_COS = [
  ['c_tq_coletas', L2('Peluca Gatuna de Coletas Turquesa', 'Turquoise Twin-Tail Wig with Cat Ears'), 'head', () => ({ k: 'tq_coletas', m: TQ_T, cover: 'full' })],
  ['c_tq_corse', L2('Corsé Nocturno Turquesa con Sobrefalda', 'Turquoise Night Corset with Overskirt'), 'body', () => ({ k: 'tq_corse', m: TQ_N, s: TQ_T })],
  ['c_tq_medias', L2('Medias Negras con Encaje Blanco', 'Black Socks with White Lace'), 'legs', () => ({ k: 'tq_medias', m: TQ_N, s: TQ_S })]];
const DR_COS = [
  ['c_dr_torera', L2('Torera Alada de Dragón Negro', 'Black Dragon Winged Bolero'), 'body', () => ({ k: 'dr_torera', m: DR_N, s: DR_P }), 48000],
  ['c_dr_alas', L2('Sobrefalda de Ala de Dragón', 'Dragon Wing Overskirt'), 'legs', () => ({ k: 'dr_alas', m: DR_N, s: DR_P }), 42000]];
const TQ_IDS = TQ_COS.map(c => c[0]);
for (const [id, n, slot, vis] of TQ_COS) { cosm(id, n, slot, vis, { src: TQ_SRC }); it('cosi_' + id, { n, t: 'cos', cos: id, price: 40000, icon: ['hanger'], rar: 5, d: L2('Ropa gótica turquesa de La Luna Sonriente. Solo cambia el aspecto.', 'Turquoise gothic clothes from The Smiling Moon. Appearance only.') }); }
for (const [id, n, slot, vis, price] of DR_COS) { cosm(id, n, slot, vis, { src: DR_SRC }); it('cosi_' + id, { n, t: 'cos', cos: id, price, icon: ['hanger'], rar: 5, d: L2('Ropa de dragón negro y morado del Taller de Morwenna. Solo cambia el aspecto.', 'Black and purple dragon clothes from Morwenna\'s Workshop. Appearance only.') }); }
// Taller de Morwenna: el dragón va primero y siempre por encima de lo más caro que ya vende (el precio pasa por luxPr en gothShop)
if (typeof GOTH_COS !== 'undefined') { const top = Math.max(0, ...GOTH_COS.map(g => g[4] || 0)); DR_COS.forEach((g, i) => { g[4] = Math.max(g[4], top * 3 - i * 6000); ITEMS['cosi_' + g[0]].price = g[4]; }); GOTH_COS.unshift(...DR_COS); }

// ---------- botín de La Luna Sonriente: 15 % por prenda, segura a los 20 intentos ----------
SAVEKEYS.push('tqPity');
const tqMiss = () => { const W = (G.P && G.P.wardrobe) || []; return TQ_IDS.filter(id => !W.includes(id)); };
const tqLeft = id => Math.max(1, TQ_PITY - (((G.P && G.P.tqPity) || {})[id] || 0));
hookAfter('bossKilled', (r, m) => {
  const P = G.P; if (!m || m.mid !== TQ_BOSS || !P) return; const miss = tqMiss(); if (!miss.length) return;
  P.tqPity = P.tqPity && typeof P.tqPity === 'object' ? P.tqPity : {}; const got = [], mul = typeof dropEventMul === 'function' ? dropEventMul() : 1;
  for (const id of miss) { const n = (P.tqPity[id] || 0) + 1; if (n >= TQ_PITY || Math.random() < TQ_CH * mul) { delete P.tqPity[id]; giveCosmetic(id, true); got.push(id); } else P.tqPity[id] = n; }
  markDirty(true);
  if (got.length) { lootFx(m.x, m.y, 'cosi_' + got[0]); setTimeout(() => { for (const id of got) toast('🧥 ' + L2('Nuevo cosmético: ', 'New cosmetic: ') + COSM[id].n, 'quest', 6); banner('🧥 ' + L2('Ropa de la Luna Turquesa', 'Turquoise Moon clothes'), L2('Mírala en Armario (la peluca está en Pelucas).', 'See it in the Wardrobe (the wig is under Wigs).')); }, 3400); }
  else setTimeout(() => { const L = tqMiss(); if (L.length) toast('🧥 ' + L2('Ropa de la Luna Turquesa: 15 % por prenda · segura en ', 'Turquoise Moon clothes: 15% per piece · guaranteed in ') + Math.min(...L.map(tqLeft)), 'info', 5); }, 2600);
});
// la barra del jefe enseña las prendas que te faltan con su probabilidad
const V796_HAS_BDT = typeof bossDropsText === 'function';
const V796_EXTRA = typeof BOSS_EXTRA !== 'undefined' ? BOSS_EXTRA : {};
{ const prev = V796_EXTRA[TQ_BOSS]; V796_EXTRA[TQ_BOSS] = () => (prev ? prev() : []).concat(tqMiss().map(id => ['cosi_' + id, TQ_CH, L2('segura en ', 'sure in ') + tqLeft(id)])); }
// Play no tiene el archivo que pone el botín bajo la barra: el mismo texto aquí para las dos ediciones
function v796DropsText(m) { const D = m && m.def; if (!D) return ''; const pct = c => (c >= 1 ? 100 : Math.round(c * 1000) / 10) + ' %';
  const L = (D.drops || []).filter(d => ITEMS[d[0]]).map(([id, c, n]) => ITEMS[id].n + (n > 1 ? ' ×1-' + n : '') + ' ' + pct(c));
  for (const [id, c, note] of (V796_EXTRA[m.mid] ? V796_EXTRA[m.mid]() : [])) if (ITEMS[id]) L.push('⭐ ' + ITEMS[id].n + ' ' + pct(c) + (note ? ' (' + note + ')' : ''));
  if (D.acc && ITEMS[D.acc]) L.push(ITEMS[D.acc].n); if (D.reward && ITEMS[D.reward]) L.push(ITEMS[D.reward].n);
  return L.length ? '🎁 ' + L.join(' · ') : ''; }
// «Dónde conseguir» del inventario y de la Lupa
hookAround('itemSources', (next, id) => { const c = String(id).replace(/^cosi_/, '');
  if (TQ_IDS.includes(c)) return [[TQ_SRC, { loc: [190, 140], m: 'velo_roto', t: BOSSES[TQ_BOSS] ? BOSSES[TQ_BOSS].n : TQ_SRC }]];
  if (DR_COS.some(g => g[0] === c)) { const w = typeof npcWorldPos === 'function' ? npcWorldPos('goth_morwenna') : null; return [[DR_SRC, w ? { loc: w, m: 'world', t: 'Morwenna' } : null]]; }
  return next(id); });

// ---------- Armario › Pelucas: las pelucas salen de Cabeza y tienen su pestaña ----------
const WIG_IDS = ['c_gt_bob', 'c_gt_cardado', 'c_gt_larga', 'c_gt_melena', 'c_tq_coletas'];
for (const id of WIG_IDS) if (COSM[id]) COSM[id].wig = 1;
function isWig(id) { const c = COSM[id]; return !!(c && c.slot === 'head' && c.wig); }
if (typeof W28_TABS !== 'undefined') {
  const WL = L2('Pelucas', 'Wigs'); W28_TABS.splice(1, 0, ['wig', '💇', WL, WL]);
  hookAround('w28Tab', next => (wdMode === 'cos' && wdSlot === 'head' && W28.wig) ? 'wig' : next());
  hookAround('w28Go', (next, k) => { W28.wig = k === 'wig' ? 1 : 0; return next(k === 'wig' ? 'head' : k); });
  hookAround('w28List', (next, P, slot) => { const L = next(P, slot); return slot === 'head' ? L.filter(c => !!W28.wig === isWig(c.id)) : L; });
  // el contador «Tengo / Me falta» y el ★ de arriba cuentan solo lo de la pestaña
  hookAfter('w28Render', (r, B) => { try { if (wdMode !== 'cos' || wdSlot !== 'head') return; const P = G.P, own = new Set(P.wardrobe || []), all = Object.values(COSM).filter(c => c.slot === 'head' && !!W28.wig === isWig(c.id)), got = all.filter(c => own.has(c.id)).length;
    const f = B.querySelectorAll('[data-w28f]'); if (f[1]) f[1].textContent = L2('Tengo ', 'Owned ') + got; if (f[2]) f[2].textContent = L2('Me falta ', 'Missing ') + (all.length - got); const n = B.querySelector('.w28cnt'); if (n) n.textContent = got + '/' + all.length + ' ★';
    if (W28.wig) { const h = B.querySelector('.w28helm'); if (h) h.remove(); } } catch (e) { errOnce('v796wig', e); } });
}

// ---------- barra de vida del jefe: botón ✕ y barras que se quedaban ----------
// Se quedaba puesta si te ibas a otro mapa en plena pelea: los jefes de otro mapa no se actualizan y nadie la quitaba.
// Ahora se quita sola (otro mapa 2 s, o muy lejos 8 s, o el jefe ya no existe) y vuelve si regresas con la pelea abierta.
// ✕ la oculta; vuelve solo después de alejarte (420 px u otro mapa) y acercarte otra vez (260 px).
const BB796 = { off: null, ready: 0, lostT: 0, t: 0 };
const bb796Gone = m => !m || m.remove || m.dying || !(m.hp > 0) || !G.ents.includes(m);
const bb796Dist = m => { const P = G.P; return (!P || m.map !== P.map) ? Infinity : Math.hypot(m.x - P.x, m.y - P.y); };
function bb796Hide(m, ready) { BB796.off = m; BB796.ready = ready ? 1 : 0; BB796.lostT = 0; showBoss(null); }
hookAround('showBoss', (next, m) => {
  if (m && BB796.off === m) { if (!BB796.ready) return; BB796.off = null; BB796.ready = 0; } else if (m) { BB796.off = null; BB796.ready = 0; }
  const r = next(m);
  try { const el = $('#bossbar'); if (!el) return r;
    let x = el.querySelector('.bbx'); if (!x) { x = document.createElement('button'); x.className = 'bbx'; x.textContent = '✕'; x.title = L2('Ocultar la barra (vuelve si te alejas y te acercas otra vez)', 'Hide the bar (it comes back if you walk away and come back)'); x.onclick = e => { e.stopPropagation(); const b = G.bossBar; if (!b) return; bb796Hide(b, 0); sfx('ui'); toast(L2('Barra del jefe oculta: vuelve si te alejas y te acercas otra vez.', 'Boss bar hidden: it comes back if you walk away and come back.'), 'info', 3); }; el.appendChild(x); }
    if (!V796_HAS_BDT) { let s = el.querySelector('.bdrops'); if (!s) { s = document.createElement('small'); s.className = 'bdrops'; el.insertBefore(s, el.querySelector('.bar')); } s.textContent = m ? v796DropsText(m) : ''; s.hidden = !m || !s.textContent; }
  } catch (e) { errOnce('v796bb', e); }
  return r;
});
V33_TICKS.push(dt => {
  BB796.t += dt || 0.016; if (BB796.t < 0.25) return; const st = BB796.t; BB796.t = 0; const P = G.P; if (!P) return;
  const b = G.bossBar;
  if (b) { if (bb796Gone(b)) { BB796.off = null; showBoss(null); }
    else { const d = bb796Dist(b); if (d === Infinity || d > 900) { BB796.lostT += st; if (BB796.lostT > (d === Infinity ? 2 : 8)) bb796Hide(b, 1); } else BB796.lostT = 0; } }
  const o = BB796.off; if (!o) return; if (bb796Gone(o)) { BB796.off = null; return; }
  const d = bb796Dist(o); if (d > 420) BB796.ready = 1; else if (BB796.ready && d < 260 && !G.bossBar && o.state === 'fight') showBoss(o);
});
{ const st = document.createElement('style'); st.textContent = '#bossbar .bbx{position:absolute;right:-1.9em;top:0;pointer-events:auto;width:1.6em;height:1.6em;min-height:0;padding:0;line-height:1;font:inherit;font-size:.85em;color:#ffd8d0;background:#3a1014e0;border:2px solid #a04040;border-radius:50%;cursor:pointer}'
  + (V796_HAS_BDT ? '' : '#bossbar .bdrops{display:block;font-size:.62em;line-height:1.25;opacity:.92;color:#ffe8b0;text-shadow:0 1px 0 #000;margin:.1em 0 .15em;white-space:normal}');
  document.head.appendChild(st); }

// ---------- Lupa › Sistemas ----------
if (typeof GSIS !== 'undefined') GSIS.unshift(['v796_ropa', '🧥 ' + L2('Ropa turquesa de la Luna, dragón de Morwenna y Pelucas (7.96)', 'Turquoise Moon clothes, Morwenna\'s dragon and Wigs (7.96)'), () => [
  L2('🌙 La Luna Sonriente (jefe del Velo Roto, Castillo de la Luna Sonriente, nivel 350) suelta la ropa gótica turquesa: peluca de coletas con orejas, corsé con sobrefalda y medias con encaje.', '🌙 The Smiling Moon (Broken Veil boss, Castle of the Smiling Moon, level 350) drops the turquoise gothic clothes: twin-tail wig with ears, corset with overskirt and lace socks.'),
  L2('🎲 Cada prenda que te falta tiene un 15 % en cada victoria y es segura a los 20 intentos. La barra del jefe enseña cuántos faltan.', '🎲 Each piece you are missing has a 15% chance on every win and is guaranteed by the 20th try. The boss bar shows how many are left.'),
  L2('🖤 Morwenna (Albor) vende el conjunto de dragón negro y morado: torera alada y sobrefalda de ala. Es lo más caro de su taller.', '🖤 Morwenna (Albor) sells the black and purple dragon outfit: winged bolero and wing overskirt. It is the priciest set in her workshop.'),
  L2('💇 Armario › Pelucas: todas las pelucas están en su propia pestaña, separadas de los sombreros de Cabeza.', '💇 Wardrobe › Wigs: every wig has its own tab, apart from the hats in Head.'),
  L2('✕ La barra de vida de un jefe tiene un botón para ocultarla. Vuelve si te alejas y te acercas otra vez. Si te vas del mapa en plena pelea, se quita sola.', '✕ A boss health bar has a button to hide it. It comes back if you walk away and come back. If you leave the map mid-fight, it goes away by itself.'),
], () => ({ loc: [190, 140], m: 'velo_roto', t: BOSSES[TQ_BOSS] ? BOSSES[TQ_BOSS].n : '' })]);
