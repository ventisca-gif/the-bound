// ============================================================
// 7.64 · Supervivencia bajo tierra 2 (las dos ediciones, solo ganchos)
//  - Minas abandonadas en el Subsuelo, las Cavernas y el Abismo: galerías con raíles, postes, faroles,
//    vagones con carga (botín) y vagones vacíos para montarse y recorrer el raíl.
//  - Al bajar por un hoyo caes desde arriba y queda el hueco de luz por donde has caído.
//  - Subir con bloques: con un bloque (pared de madera, de piedra… o piedra, troncos y tablones sueltos)
//    toca a tu personaje (o tecla V) y apilas un bloque bajo tus pies; con 3 sales por el hueco de arriba.
//    Sin hueco, la pala o el pico abren el techo. Con la casilla «Romper» (o moviéndote) recoges los bloques.
// ============================================================

// ---------- galerías de mina (en coordenadas del mundo: iguales en el margen de las regiones vecinas) ----------
const SV4_MB = 40, SV4_MS = 80, SV4_PILN = 3;
function svMines(L, X0, Y0, w, h) { if (!L || L >= 9) return []; const s = (SV.seedN % 99991) + L * 977, out = [];
  for (const ax of [0, 1]) {   // 0: galería horizontal (fila c), 1: vertical (columna c)
    const A0 = ax ? X0 : Y0, A1 = A0 + (ax ? w : h), B0 = ax ? Y0 : X0, B1 = B0 + (ax ? h : w);
    for (let r = Math.floor((A0 - 2) / SV4_MB); r <= Math.floor((A1 + 2) / SV4_MB); r++) { const c = r * SV4_MB + 6 + Math.floor(hash2(r, L * 7 + ax, s + 300) * (SV4_MB - 12));
      if (c < A0 - 2 || c > A1 + 2) continue;
      for (let g = Math.floor((B0 - SV4_MS) / SV4_MS); g <= Math.floor(B1 / SV4_MS); g++) { if (hash2(r * 31 + g, L + ax * 50, s + 301) >= 0.42) continue;
        const a = Math.floor(hash2(g, r + ax * 99, s + 302) * 18), b = Math.floor(hash2(g, r + ax * 99, s + 303) * 18);
        out.push({ ax, c, b0: g * SV4_MS + a, b1: g * SV4_MS + SV4_MS - b, r, g }); } } }
  return out; }
// abre las galerías en la máscara de svMakeDeep (3 = galería: nunca lava) y marca el raíl (1 horizontal, 2 vertical)
function svMinesCarve(M, mines, open, w, HH) { const { X0, Y0 } = M.svr, rail = M.mrail = new Uint8Array(M.w * M.h);
  for (const m of mines) for (let t = m.b0; t <= m.b1; t++) for (let k = -1; k <= 1; k++) { const wx = m.ax ? m.c + k : t, wy = m.ax ? t : m.c + k, x = wx - X0, y = wy - Y0;
    if (x < 0 || y < 0 || x >= w || y >= HH) continue; const j = y * w + x; if (open[j] !== 2) open[j] = 3; if (!k && y < M.h) rail[j] |= m.ax ? 2 : 1; }
  M.decorate = (g, cx, cy) => svRailPaint(M, g, cx, cy); }
// postes, faroles, vagones y mineros perdidos
function svMinesFurn(M, mines, L, chests, free) { const { X0, Y0 } = M.svr, w = M.w, h = M.h, s = (SV.seedN % 99991) + L * 977;
  for (const m of mines) { const len = m.b1 - m.b0, at = (t, k) => { const wx = m.ax ? m.c + k : t, wy = m.ax ? t : m.c + k; return [wx - X0, wy - Y0, wx, wy]; }, inn = (x, y) => x > 1 && y > 1 && x < w - 2 && y < h - 2;
    for (let t = m.b0 + 2; t < m.b1 - 1; t += 6) for (const k of [-1, 1]) { const [x, y] = at(t, k); if (inn(x, y) && free(M.I(x, y))) addObj(M, 'furn', x, y, { f: 'sv4_poste', fp: [[0, 0]], solid: false }); }
    for (let t = m.b0 + 5; t < m.b1 - 2; t += 18) { const [x, y] = at(t, -1); if (inn(x, y) && free(M.I(x, y))) addObj(M, 'furn', x, y, { f: 'sv4_farolm', fp: [[0, 0]], solid: false }); }
    const nw = 1 + (hash2(m.r, m.g, s + 310 + m.ax) < 0.45 ? 1 : 0);
    for (let q = 0; q < nw; q++) { const t = m.b0 + 3 + Math.floor(hash2(m.g * 7 + q, m.r, s + 311 + m.ax) * Math.max(1, len - 6)), [x, y, wx, wy] = at(t, 0); if (!inn(x, y)) continue; const i = M.I(x, y); if (M.lvl[i] || M.objAt[i] >= 0) continue;
      const key = 'm' + L + ':' + wx + '_' + wy, loot = hash2(wx, wy, s + 312) < 0.55 && !chests[key];
      addObj(M, 'furn', x, y, loot ? { f: 'sv4_vagon', fp: [[0, 0]], xact: 'sv4vag', svk: key, svd: Math.hypot(wx, wy) + (SV_LAYB[L] || 0) * 6, ax: m.ax } : { f: 'sv4_vagonr', fp: [[0, 0]], ax: m.ax }); }
    if (MOBS.sv_minero && hash2(m.g, m.r, s + 313 + m.ax) < 0.5) { const [x, y, wx, wy] = at(m.b0 + (len >> 1), 0); if (inn(x, y) && !M.lvl[M.I(x, y)]) M.camps.push({ x, y, mob: 'sv_minero', lv: svLvAt(Math.hypot(wx, wy), L), n: 2, r: 3, alive: [], dead: [], L: 0 }); } } }
// raíles pintados en el suelo (debajo de todo lo demás)
function svRailPaint(M, g, cx, cy) { const R = M.mrail; if (!R) return; const x0 = cx * CH, y0 = cy * CH;
  for (let ty = y0; ty < y0 + CH; ty++) for (let tx = x0; tx < x0 + CH; tx++) { if (tx >= M.w || ty >= M.h) continue; const r = R[ty * M.w + tx]; if (!r) continue; const px = (tx - x0) * 16, py = (ty - y0) * 16;
    g.fillStyle = 'rgba(30,20,12,0.35)'; if (r & 1) g.fillRect(px, py + 3, 16, 10); if (r & 2) g.fillRect(px + 3, py, 10, 16);
    g.fillStyle = '#6a4626'; if (r & 1) for (let k = 1; k < 16; k += 5) g.fillRect(px + k, py + 2, 3, 12); if (r & 2) for (let k = 1; k < 16; k += 5) g.fillRect(px + 2, py + k, 12, 3);
    g.fillStyle = '#8a6036'; if (r & 1) for (let k = 1; k < 16; k += 5) g.fillRect(px + k, py + 2, 3, 1); if (r & 2) for (let k = 1; k < 16; k += 5) g.fillRect(px + 2, py + k, 1, 3);
    g.fillStyle = '#3a3a44'; if (r & 1) { g.fillRect(px, py + 4, 16, 2); g.fillRect(px, py + 10, 16, 2); } if (r & 2) { g.fillRect(px + 4, py, 2, 16); g.fillRect(px + 10, py, 2, 16); }
    g.fillStyle = '#b0b0bc'; if (r & 1) { g.fillRect(px, py + 4, 16, 1); g.fillRect(px, py + 10, 16, 1); } if (r & 2) { g.fillRect(px + 4, py, 1, 16); g.fillRect(px + 10, py, 1, 16); } } }

// ---------- dibujos ----------
const SV4_IRON = pal(['#16161c', '#30303a', '#4c4c58', '#7a7a8a']);
function svCartPix(p, oy, full) { const I = SV4_IRON, k = C('#0c0c10');
  p.rect(2, oy + 10, 3, 3, k); p.rect(11, oy + 10, 3, 3, k); p.set(3, oy + 11, I[3]); p.set(12, oy + 11, I[3]);
  p.rect(1, oy + 2, 14, 9, I[1]); p.rect(2, oy + 3, 12, 4, I[0]); p.hl(1, oy + 2, 14, I[3]); p.rect(2, oy + 7, 12, 3, I[2]); p.hl(2, oy + 7, 12, I[3]);
  for (const x of [5, 10]) p.vl(x, oy + 7, 3, I[1]); for (const x of [3, 12]) p.set(x, oy + 8, I[3]);
  if (full) { const st = pal(['#3a3a42', '#5a5a64', '#7e7e8a', '#a8a8b4']); p.ell(8, oy + 3, 6, 3, st[1]); p.ell(7, oy + 2, 4, 2, st[2]); p.hl(6, oy + 1, 3, st[3]);
    for (const [x, y, c] of [[4, 3, '#ffd040'], [9, 2, '#ffd040'], [11, 4, '#5ae0ff'], [6, 4, '#e05a3a'], [8, 1, '#ffffff']]) p.set(x, oy + y, C(c)); } }
XSPR.sv4_vagonr = () => ({ c: xPix(16, 15, p => svCartPix(p, 1, 0)), ax: 8, ay: 13 });
XSPR.sv4_vagon = () => ({ c: xPix(16, 15, p => svCartPix(p, 1, 1)), ax: 8, ay: 13 });
XSPR.sv4_poste = () => ({ c: xPix(10, 24, p => { p.rect(4, 3, 3, 21, WOOD[2]); p.vl(4, 3, 21, WOOD[3]); p.vl(6, 3, 21, WOOD[1]); p.rect(0, 2, 10, 3, WOOD[2]); p.hl(0, 2, 10, WOOD[3]); p.set(5, 3, C('#c8c8d0')); }), ax: 5, ay: 22 });
XSPR.sv4_farolm = () => ({ c: xPix(10, 26, p => { p.rect(4, 0, 2, 15, WOOD[2]); p.vl(4, 0, 15, WOOD[3]); p.hl(3, 14, 4, SV4_IRON[2]); p.rect(2, 16, 6, 7, SV4_IRON[1]); p.rect(3, 17, 4, 5, C('#ffcf60')); p.rect(4, 18, 2, 3, C('#fff4c0')); p.hl(2, 23, 6, SV4_IRON[2]); }), ax: 5, ay: 24 });
XSPR.sv4_luz = () => ({ c: xPix(22, 16, p => { p.ell(11, 8, 10, 6, C('#f6e8c0', 70)); p.ell(11, 8, 7, 4, C('#fff4d8', 120)); p.ell(11, 8, 4, 2, C('#ffffff', 150));
  const R = pal(['#3a2a1a', '#5a4630', '#7a6448', '#9a8466']); for (const [x, y, c] of [[3, 9, 1], [5, 12, 2], [9, 13, 1], [15, 12, 2], [18, 9, 1], [13, 4, 3], [7, 4, 2]]) { p.set(x, y, R[c]); p.set(x + 1, y, R[c - 1]); } }), ax: 11, ay: 10 });
SV3_LIGHT.sv4_farolm = [17, 58, 'rgba(255,200,110,0.55)']; SV3_LIGHT.sv4_luz = [4, 66, 'rgba(255,246,220,0.7)']; SV3_LIGHTF.add('sv4_farolm'); SV3_LIGHTF.add('sv4_luz');
BK.sv_luz = { n: L2('Hueco de arriba', 'Hole above'), L: 1, f: 'sv4_luz', fp: [[0, 0]], cost: [], tier: 1, cat: 'x', svCat: 'x', svOnly: 1, sys: 1, solid: false }; BK_KEYS.push('sv_luz');
SV3_USE.sv4_luz = [() => '⬆ ' + L2('Subir con bloques', 'Climb up with blocks'), o => { const P = G.P; if (Math.hypot(P.x - o.px, P.y - o.py) > 20) { P.x = o.px; P.y = o.py + 2; } svPilTap(true); }];
SV3_USE.sv4_vagonr = [() => '🛒 ' + L2('Subir al vagón', 'Get in the minecart'), o => svRide(o)];

// ---------- vagón con carga ----------
XACT.sv4vag = [() => '🛒 ' + L2('Vagón con carga', 'Loaded minecart'), 'gather', o => { const P = G.P, M = G.map; P.sv.ch = P.sv.ch || {}; if (P.sv.ch[o.svk]) { o.f = 'sv4_vagonr'; delete o.xact; return; }
  const L = (M.svr && M.svr.L) | 0, D = SV4_LD[L] || SV4_LD[1], got = [], give = (id, n) => { if (ITEMS[id] && n > 0) { giveItem(id, n); got.push(n + '× ' + ITEMS[id].n); } };
  give('sv_carbon', 2 + Math.floor(Math.random() * 4)); give('piedra', 2 + Math.floor(Math.random() * 3));
  for (let k = 0; k < 2; k++) { const t = D.ores[Math.floor(Math.random() * D.ores.length)][0], id = SV4_ORE[t] ? SV4_ORE[t][0] : 'ore' + t; give(id, 1 + Math.floor(Math.random() * 3)); }
  if (Math.random() < (D.dia || 0) * 4 + 0.08) give('diamante', 1); if (Math.random() < 0.35) give('bk_torch', 2 + Math.floor(Math.random() * 3));
  P.sv.ch[o.svk] = 1; o.f = 'sv4_vagonr'; delete o.xact; sfx('chest'); toast('🛒 ' + got.join(', '), 'loot', 5); uiDirty.inv = true; markDirty(true); }];

// ---------- montar en vagón ----------
function svRailOk(M, x, y, ax) { const j = tileAt(M, x, y); return j >= 0 && x > 1 && y > 1 && x < M.w - 2 && y < M.h - 2 && !!(M.mrail[j] & (ax ? 2 : 1)) && !M.lvl[j] && !(M.objAt[j] >= 0 && M.solidO[j]); }
function svRailLen(M, x, y, dx, dy) { let n = 0; while (n < 300 && svRailOk(M, x + dx, y + dy, dy ? 1 : 0)) { x += dx; y += dy; n++; } return n; }
function svRide(o) { const P = G.P, M = G.map; if (!M || !M.mrail || SV4.ride || SV4.pil || P.dead || G.fading) return; const i = tileAt(M, o.tx, o.ty); if (i < 0) return; const r = M.mrail[i] || (o.ax ? 2 : 1);
  const opts = []; if (r & 1) opts.push([1, 0], [-1, 0]); if (r & 2) opts.push([0, 1], [0, -1]);
  const dv = DIRV[P.dir] || [0, 1]; let best = null, bl = 0;
  for (const d of opts) { const n = svRailLen(M, o.tx, o.ty, d[0], d[1]); if (n < 2) continue; const sc = n + (d[0] === Math.sign(dv[0]) && d[1] === Math.sign(dv[1]) ? 12 : 0); if (sc > bl) { bl = sc; best = d; } }
  if (!best) { toast(L2('El raíl está cortado: no hay por dónde avanzar.', 'The rail is blocked: there is nowhere to go.'), 'warn', 3); return; }
  svDigStop(); svHide(o); SV4.ride = { M, o, tx: o.tx, ty: o.ty, dx: best[0], dy: best[1], f: 0, v: 40, sp: 0 }; P.x = o.tx * 16 + 8; P.y = o.ty * 16 + 12; P.dir = dirFromVec(best[0], best[1]); setAnim(P, 'idle');
  sfx('ui'); toast('🛒 ' + L2('¡Agárrate! Toca ⚔ o la acción para bajarte.', 'Hold on! Tap ⚔ or the action button to get off.'), 'info', 3); }
function svRideEnd() { const R = SV4.ride, P = G.P; SV4.ride = null; if (!R) return; P.z = 0; const M = R.M, o = R.o;
  if (M === G.map && o) { const i = tileAt(M, R.tx, R.ty); if (i >= 0 && M.objAt[i] < 0) { o.tx = R.tx; o.ty = R.ty; o.px = R.tx * 16 + 8; o.py = R.ty * 16 + 14; o.hidden = false; M.objAt[i] = o.id; M.solidO[i] = 1; const gx = clamp(o.px >> 7, 0, M.cw - 1), gy = clamp(o.py >> 7, 0, M.chh - 1); if (!M.objGrid[gy * M.cw + gx].includes(o.id)) M.objGrid[gy * M.cw + gx].push(o.id); }
    // bajarse a un lado del raíl
    const side = R.dy ? [[1, 0], [-1, 0], [0, -R.dy]] : [[0, 1], [0, -1], [-R.dx, 0]];
    for (const [dx, dy] of side) { if (!blockedFor(M, R.tx + dx, R.ty + dy, 0)) { P.x = (R.tx + dx) * 16 + 8; P.y = (R.ty + dy) * 16 + 10; break; } } }
  P.ifr = Math.max(P.ifr || 0, 0.6); }
hookBefore('updatePlayer', dt => { const R = SV4.ride; if (!R) return; const P = G.P; if (G.map !== R.M || P.dead || !svOn() || G.fading) { svRideEnd(); return; }
  if (inp.attack || inp.act) { inp.attack = false; svRideEnd(); return HOOK_SKIP; }
  R.v = Math.min(190, R.v + 260 * dt); R.f += R.v * dt / 16;
  while (R.f >= 1) { R.f -= 1; R.tx += R.dx; R.ty += R.dy;
    if (!svRailOk(R.M, R.tx + R.dx, R.ty + R.dy, R.dy ? 1 : 0)) {   // fin del tramo: girar en un cruce o parar
      const j = tileAt(R.M, R.tx, R.ty), r = R.M.mrail[j] | 0, turn = R.dy ? (r & 1 ? [[1, 0], [-1, 0]] : []) : (r & 2 ? [[0, 1], [0, -1]] : []);
      let best = null, bl = 1; for (const d of turn) { const n = svRailLen(R.M, R.tx, R.ty, d[0], d[1]); if (n > bl) { bl = n; best = d; } }
      if (best) { R.dx = best[0]; R.dy = best[1]; R.v *= 0.6; P.dir = dirFromVec(R.dx, R.dy); } else { R.f = 0; P.x = R.tx * 16 + 8; P.y = R.ty * 16 + 12; sfx('mine'); svRideEnd(); return HOOK_SKIP; } } }
  P.x = (R.tx + R.dx * R.f) * 16 + 8; P.y = (R.ty + R.dy * R.f) * 16 + 12; P.z = 4 + (Math.floor(G.t * 12) % 2); P.ifr = Math.max(P.ifr || 0, 0.2);
  R.sp -= dt; if (R.sp <= 0) { R.sp = 0.09; burst(P.x - R.dx * 6, P.y + 2, 1, { sp: 30, up: 20, g: 120, life: 0.3, c: ['#ffd070', '#ffffff'] }); }
  return HOOK_SKIP; });

// ---------- subir con bloques ----------
const SV4_BLKC = [[/ebony|ebano/, ['#5a3a2a', '#3a2418', '#22140c']], [/wood|abedul|cerezo|log|tablon/, ['#c08a50', '#8a5a2a', '#5a3818']], [/brick|ladrillo/, ['#c86a4a', '#9a4430', '#622618']], [/crystal|cristal/, ['#a8f0ff', '#5ac0e0', '#2a7aa0']], [/obsid/, ['#6a4a8a', '#3a2650', '#1e1230']], [/musgo/, ['#8aa070', '#5a7046', '#38482a']], [/arenisca/, ['#e8cc8a', '#c0a060', '#8a7040']], [/hielo/, ['#e0f6ff', '#a8d8f0', '#6aa0c8']], [/ambar/, ['#ffc060', '#d08a2a', '#8a5414']]];
const svBlkCol = id => { for (const [re, c] of SV4_BLKC) if (re.test(id)) return c; return ['#a8a8b2', '#7a7a86', '#4a4a56']; };
function svPilBlock() { const P = G.P, s = P.sv && P.sv.slot, I = s && ITEMS[s], b = I && I.bk && BK[I.bk];
  if (svCr()) return { id: null, c: svBlkCol(s && b && /^w_/.test(I.bk) ? I.bk : 'piedra') };
  if (b && b.wall && /^w_/.test(I.bk) && countItem(s)) return { id: s, c: svBlkCol(I.bk) };
  for (const id of ['piedra', 'log', 'sv_tablon']) if (ITEMS[id] && countItem(id)) return { id, c: svBlkCol(id) }; return null; }
const svPilHole = (M, x, y) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const i = tileAt(M, x + dx, y + dy), o = i >= 0 && M.objAt[i] >= 0 ? M.objs[M.objAt[i]] : null; if (o && !o.hidden && (o.f === 'sv4_luz' || o.f === 'sv4_escala')) return true; } return false; };
function svPilTap(fromUse) { const P = G.P, M = G.map; if (!svIn() || P.dead || P.ghost || G.fading || SV4.ride) return false;
  if (P.sv.slot === '#break' && !fromUse) { if (SV4.pil) { svPilBreak(); return true; } return false; }
  if (!M.svr || !M.svr.L) { if (svPilBlock() && P.sv.slot && ITEMS[P.sv.slot] && ITEMS[P.sv.slot].bk) { toast(L2('En la superficie no hay techo: los bloques se colocan delante con 🧱.', 'On the surface there is no ceiling: blocks are placed in front with 🧱.'), 'info', 3); return true; } return false; }
  if (SV4.pil && SV4.pil.busy) return true;
  if (SV4.pil && SV4.pil.n >= SV4_PILN) { svPilTop(); return true; }
  const b = svPilBlock(); if (!b) { toast('🧱 ' + L2('Necesitas bloques para subir: una pared de madera o de piedra en 🧱, o piedra, troncos o tablones en la mochila. Cavar túneles da piedra.', 'You need blocks to climb: a wood or stone wall in 🧱, or stone, logs or planks in your bag. Digging tunnels gives stone.'), 'warn', 5); return true; }
  svPilStep(b); return true; }
function svPilStep(b) { const P = G.P, M = G.map; svDigStop(); let Pi = SV4.pil; if (Pi && Pi.M !== M) Pi = SV4.pil = null;
  if (!Pi) Pi = SV4.pil = { M, n: 0, x0: P.x, y0: P.y, tx: Math.floor(P.x / 16), ty: Math.floor(P.y / 16), ids: [], c: [], z: 0, busy: 0 };
  if (b.id) takeItem(b.id, 1); Pi.ids.push(b.id); Pi.c.push(b.c); Pi.n++; sfx('mine'); burst(P.x, P.y - Pi.n * 9, 5, { sp: 30, up: 30, g: 140, life: 0.4, c: b.c });
  uiDirty.inv = true; try { svSlotRefresh(); } catch (e) { }
  if (Pi.n >= SV4_PILN) svPilTop(); else if (Pi.n === 1) toast('🧱 ' + L2('Toca otra vez a tu personaje para poner más bloques (', 'Tap your character again to stack more blocks (') + Pi.n + '/' + SV4_PILN + ').', 'info', 2); }
function svPilTop() { const Pi = SV4.pil, P = G.P, M = G.map; if (!Pi || Pi.busy) return;
  if (svPilHole(M, Pi.tx, Pi.ty)) { svPilClimb(); return; }
  const tool = Object.keys(ITEMS).some(k => ITEMS[k].svDig && countItem(k)) || bestTool('mineria') > 0 || svCr();
  if (!tool) { toast('🪨 ' + L2('Arriba hay roca: necesitas una pala o un pico para abrir un hueco en el techo.', 'There is rock above: you need a shovel or a pickaxe to open a hole in the ceiling.'), 'warn', 4); return; }
  Pi.busy = 1; Pi.dig = svCr() ? 0.3 : 1.4; setAnim(P, 'mine'); P.loopAnim = true; toast('⛏ ' + L2('Abres un hueco en el techo…', 'You open a hole in the ceiling…'), 'info', 2); }
function svPilClimb() { const Pi = SV4.pil, P = G.P, M = G.map; if (!Pi) return; Pi.busy = 1; const L = M.svr.L | 0, wx = M.svr.X0 + Pi.tx, wy = M.svr.Y0 + Pi.ty;
  if (!svPilHole(M, Pi.tx, Pi.ty) && bldCanPlace(M, 'sv_luz', Pi.tx, Pi.ty)) { bldPut({ m: M.id, x: Pi.tx, y: Pi.ty, L: 1, k: 'sv_luz' }); bldSave(); }
  sfx('ui'); transition(() => { SV4.pil = null; P.z = 0; P.loopAnim = false; setAnim(P, 'idle'); svLayArrive(svLayUp(L), wx, wy, false); }); }
function svPilBreak() { const Pi = SV4.pil, P = G.P; if (!Pi || Pi.busy) return; const id = Pi.ids.pop(), c = Pi.c.pop(); Pi.n--; if (id) giveItem(id, 1, true); sfx('mine'); burst(P.x, P.y - Pi.n * 9 - 4, 5, { sp: 30, up: 20, g: 140, life: 0.4, c: c || ['#888'] }); if (Pi.n <= 0) { SV4.pil = null; P.z = 0; } uiDirty.inv = true; }
function svPilDrop() { const Pi = SV4.pil, P = G.P; SV4.pil = null; if (!Pi) return; let n = 0; for (const id of Pi.ids) if (id) { giveItem(id, 1, true); n++; } P.z = 0; P.loopAnim = false; if (P.anim === 'mine') setAnim(P, 'idle'); if (n) toast('🧱 ' + L2('Bajas y recoges los bloques.', 'You climb down and pick up the blocks.'), 'info', 2); }
V33_TICKS.push(dt => { try { const P = G.P; if (!P) return; dt = dt || 0;
  if (SV4.fall > 0) { SV4.fall -= dt; const k = Math.min(1, Math.max(0, SV4.fall) / 0.5); P.z = 72 * k * k; if (SV4.fall <= 0) { SV4.fall = 0; P.z = 0; G.shake = 3; burst(P.x, P.y, 14, { sp: 60, up: 30, g: 160, life: 0.6, c: ['#8a7a64', '#5a4a3a', '#b0a088'] }); sfx('boom'); } }
  const Pi = SV4.pil; if (!Pi) return;
  if (G.map !== Pi.M || P.dead || !svOn()) { svPilDrop(); return; }
  if (Pi.busy) { P.x = Pi.x0; P.y = Pi.y0; } else if (Math.hypot(P.x - Pi.x0, P.y - Pi.y0) > 4) { svPilDrop(); return; }
  Pi.z += (Pi.n * 9 - Pi.z) * Math.min(1, dt * 14); P.z = Pi.z;
  if (Pi.dig !== undefined && Pi.dig > 0) { Pi.dig -= dt; if (Math.random() < dt * 12) burst(P.x + (Math.random() - 0.5) * 14, P.y - Pi.z - 30, 1, { sp: 10, up: -20, g: 260, life: 0.5, c: ['#8e8e9a', '#5a5a66'] }); if (Pi.dig <= 0) { Pi.dig = undefined; svPilClimb(); } }
} catch (e) { errOnce('sv4 pil', e); } });
// bloques bajo los pies y vagón alrededor del jugador
hookAround('drawEnt', (next, e, cx, cy) => { const Pi = SV4.pil, R = SV4.ride; if (e !== G.P || (!Pi && !R)) return next(e, cx, cy);
  if (Pi) { const x = Math.round(Pi.x0 - cx), y = Math.round(Pi.y0 - cy); for (let k = 0; k < Pi.n; k++) { const c = Pi.c[k], yb = y - k * 9; ctx.fillStyle = c[2]; ctx.fillRect(x - 8, yb - 10, 16, 10); ctx.fillStyle = c[1]; ctx.fillRect(x - 7, yb - 9, 14, 8); ctx.fillStyle = c[0]; ctx.fillRect(x - 8, yb - 14, 16, 5); ctx.fillStyle = c[2]; ctx.fillRect(x - 8, yb - 10, 16, 1); }
    return next(e, cx, cy); }
  next(e, cx, cy); const A = SV4.cartC || (SV4.cartC = XSPR.sv4_vagonr().c); ctx.drawImage(A, Math.round(e.x - cx) - 8, Math.round(e.y - cy) - 12); });
// tocar al propio personaje
function svPilBind() { const cv = document.getElementById('game'); if (!cv || cv._sv4) return; cv._sv4 = 1;
  cv.addEventListener('pointerdown', e => { if (!svOn() || !G.P || (typeof BLD !== 'undefined' && BLD.on)) return; const P = G.P, R = cv.getBoundingClientRect(), wx = (e.clientX - R.left) / R.width * VW + G.cam.x, wy = (e.clientY - R.top) / R.height * VH + G.cam.y;
    if (Math.abs(wx - P.x) > 12 || wy < P.y - 32 - (P.z || 0) || wy > P.y + 6) return; if (svPilTap()) e.preventDefault(); }); }
svPilBind(); window.addEventListener('load', svPilBind);
document.addEventListener('keydown', e => { if (!svOn() || e.repeat || G.paused || ($('#modal') && !$('#modal').hidden) || /INPUT|TEXTAREA/.test((e.target && e.target.tagName) || '')) return; if (e.code === 'KeyV') svPilTap(); });
// al cambiar de mapa o morir se deshace
hookBefore('setMap', () => { if (SV4.ride) svRideEnd(); if (SV4.pil && !SV4.pil.busy) svPilDrop(); });

// ---------- dirección a la cueva más cercana ----------
const SV4_DIRS = [['Cueva cercana al este', 'Nearest cave to the east'], ['Cueva cercana al sureste', 'Nearest cave to the southeast'], ['Cueva cercana al sur', 'Nearest cave to the south'], ['Cueva cercana al suroeste', 'Nearest cave to the southwest'], ['Cueva cercana al oeste', 'Nearest cave to the west'], ['Cueva cercana al noroeste', 'Nearest cave to the northwest'], ['Cueva cercana al norte', 'Nearest cave to the north'], ['Cueva cercana al noreste', 'Nearest cave to the northeast']];
function svCaveDir(M, x0, y0) { const op = (x, y) => { const i = tileAt(M, x, y); return i >= 0 && !M.lvl[i] && M.ter[i] !== T.LAVA; };
  for (let r = 3; r <= 26; r++) for (let a = 0; a < r * 8; a++) { const an = a / (r * 8) * Math.PI * 2, x = Math.round(x0 + Math.cos(an) * r), y = Math.round(y0 + Math.sin(an) * r); if (!op(x, y)) continue;
    let n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (op(x + dx, y + dy)) n++; if (n < 8) continue;
    const k = ((Math.round(an / (Math.PI / 4)) % 8) + 8) % 8, d = SV4_DIRS[k]; return L2(d[0], d[1]) + ' (~' + r + ')'; }
  return ''; }

// ---------- consejos ----------
hookAfter('svGuideTips', tips => { if (!Array.isArray(tips) || !svOn() || !SV.lay) return; return ['🧱 ' + L2('Para subir: ponte bajo el hueco de luz y toca a tu personaje con un bloque (pared de madera o piedra) en 🧱: cada toque apila uno. Las minas tienen vagones con botín y vagones para montarse.', 'To climb up: stand under the light hole and tap your character with a block (wood or stone wall) in 🧱: each tap stacks one. Mines have minecarts with loot and minecarts to ride.')].concat(tips).slice(0, 5); });
