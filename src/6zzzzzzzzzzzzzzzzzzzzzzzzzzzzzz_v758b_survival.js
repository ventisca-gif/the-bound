// ================= v7.58: MODO SUPERVIVENCIA (las dos ediciones) =================
// Mundo sin fin hecho con una semilla. El motor solo sabe de mapas de tamaño fijo, así que el mundo se parte en REGIONES de
// SV_RC×SV_RC casillas; cada región es un mapa de SV_MW×SV_MW con SV_B casillas de margen que repiten las de sus vecinas. Al
// salir del núcleo de una región se cambia al mapa vecino en el punto equivalente, sin fundido (el terreno y los objetos
// salen de la casilla del mundo, así que coinciden; los trozos ya pintados se pasan al mapa nuevo). Solo hay en memoria la
// región actual y sus vecinas.
// Terreno: ruido (fbm) de altura, temperatura y humedad → lagos, playas, praderas, bosques, selva, desierto, nieve, pantano,
// montaña y, muy lejos, ceniza, cristal y eclipse. Árboles, rocas, arbustos, menas, hierbas y montículos se deciden por
// celdas de la casilla del mundo (iguales en todos los mapas). Monstruos por bioma y su nivel sube con la distancia al origen.
// Dificultad (P.sv.diff): daño recibido y vida de los monstruos, solo en este modo. Sin puntos de atributo (la fuerza sale
// del equipo), sin historia, sin viajes al mundo normal. Hambre, cofres, tumbas (difícil/imposible), punto de reaparición,
// mesa de trabajo para fabricar y hasta 4 amigos en la misma semilla (online o local).
const SV_RC = 96, SV_B = 32, SV_MW = SV_RC + SV_B * 2, SV_HALF = SV_RC >> 1;
const SV = { bl: {}, rem: new Map(), allow: 0, seedN: 0, key: '', last: 0, eatId: null, eatN: 0, hunT: 0, starveT: 0 };
const svOn = () => !!(G.P && G.P.gm === 'sv' && G.P.sv);
const svhSeed = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };
function svSeedSet(seed) { SV.seedN = svhSeed(seed) % 1000000007; SV.key = (svhSeed('k' + seed) % 2176782336).toString(36).padStart(6, '0'); }
const svEnc = n => (n < 0 ? 'm' : 'p') + Math.abs(n).toString(36);
const svDec = s => (s[0] === 'm' ? -1 : 1) * parseInt(s.slice(1), 36);
const svMapId = (rx, ry) => 'sv' + SV.key + '_' + svEnc(rx) + '_' + svEnc(ry);
function svParse(id) { const m = /^sv([0-9a-z]{6})_([mp][0-9a-z]+)_([mp][0-9a-z]+)$/.exec(id || ''); return m ? { k: m[1], rx: svDec(m[2]), ry: svDec(m[3]) } : null; }
const svX0 = r => r * SV_RC - SV_HALF;               // primera casilla del mundo del núcleo de la región r
const svRegOf = w => Math.floor((w + SV_HALF) / SV_RC);
const svDiff = () => SV_DIFF.find(d => d[0] === ((G.P && G.P.sv && G.P.sv.diff) || 'normal')) || SV_DIFF[1];

// ---------- terreno ----------
const SVB = { // bioma: [región para colores/decoración, suelo, escalera de regiones de monstruos]
  valle: ['valle', 'GRASS', ['valle', 'llanuras', 'arxar', 'colinas', 'eclipse']], llanuras: ['llanuras', 'GRASS', ['llanuras', 'valle', 'colinas', 'ruinas', 'eclipse']],
  bosque: ['bosque', 'GRASS', ['bosque', 'pantano', 'ruinas', 'selva', 'eclipse']], selva: ['selva', 'GRASS', ['bosque', 'selva', 'selva', 'cristal', 'eclipse']],
  desierto: ['desierto', 'SAND', ['costa', 'desierto', 'desierto', 'volcan', 'volcan']], picos: ['picos', 'SNOW', ['picos', 'picos', 'cristal', 'cristal', 'eclipse']],
  pantano: ['pantano', 'MUD', ['pantano', 'pantano', 'ruinas', 'eclipse', 'eclipse']], colinas: ['colinas', 'GRASS', ['colinas', 'colinas', 'nhar', 'volcan', 'volcan']],
  volcan: ['volcan', 'ASH', ['volcan', 'volcan', 'nhar', 'volcan', 'eclipse']], cristal: ['cristal', 'GRASS', ['cristal', 'cristal', 'cristal', 'eclipse', 'eclipse']],
  eclipse: ['eclipse', 'DUSK', ['eclipse', 'eclipse', 'eclipse', 'eclipse', 'eclipse']], costa: ['costa', 'SAND', ['costa', 'costa', 'desierto', 'volcan', 'volcan']] };
const SV_BN = { valle: L2('Pradera', 'Meadow'), llanuras: L2('Llanura', 'Plains'), bosque: L2('Bosque', 'Forest'), selva: L2('Selva', 'Jungle'), desierto: L2('Desierto', 'Desert'), picos: L2('Montañas nevadas', 'Snowy mountains'), pantano: L2('Pantano', 'Swamp'), colinas: L2('Colinas', 'Hills'), volcan: L2('Tierras volcánicas', 'Volcanic lands'), cristal: L2('Bosque de cristal', 'Crystal forest'), eclipse: L2('Tierras del eclipse', 'Eclipse lands'), costa: L2('Costa', 'Coast') };
const svBName = (M, i) => WATERY[M.ter[i]] ? L2('Agua', 'Water') : SV_BN[REGIONS[M.reg[i]].k] || REGIONS[M.reg[i]].n;
const SV_LADDER = [0, 40, 100, 180, 300];
const SV_TREES = { valle: [['roble', 9], ['cerezo', 1]], llanuras: [['abedul', 3], ['roble', 1]], bosque: [['pino', 5], ['roble', 5]], selva: [['caoba', 7], ['palma', 3]], desierto: [['acacia', 6], ['palma', 3]], picos: [['pinonev', 8], ['pino', 2]], pantano: [['sauce', 6], ['muerto', 4]], colinas: [['ebano', 6], ['roble', 4]], volcan: [['palma', 3], ['ceniza', 4]], cristal: [['abedul', 5], ['cerezo', 2]], eclipse: [['muerto', 5], ['ceniza', 3]], costa: [['palma', 1]] };
const SV_WLAD = ['roble', 'pino', 'abedul', 'ebano', 'sauce', 'pinonev', 'ceniza', 'acacia', 'caoba', 'arbolcristal', 'umbrio'];
const SV_TDENS = { valle: 0.22, llanuras: 0.08, bosque: 0.62, selva: 0.72, desierto: 0.04, picos: 0.3, pantano: 0.35, colinas: 0.2, volcan: 0.12, cristal: 0.22, eclipse: 0.18, costa: 0.06 };
function svBiome(wx, wy) { const s = SV.seedN, d = Math.hypot(wx, wy);
  let e = fbm(wx / 46, wy / 46, s + 11, 4) * 0.72 + fbm(wx / 210, wy / 210, s + 23, 3) * 0.28; e += 0.14 * Math.max(0, 1 - d / 26);
  if (e < 0.4) return { b: 'agua', t: e < 0.36 ? T.DEEP : T.WATER, d };
  if (e < 0.425) return { b: 'costa', t: T.SAND, d };
  const near = clamp(1 - (d - 30) / 80, 0, 1), t = fbm(wx / 150, wy / 150, s + 37, 3) * (1 - near) + 0.5 * near, m = fbm(wx / 120, wy / 120, s + 51, 3) * (1 - near) + 0.5 * near;   // el inicio siempre es templado
  let b = t < 0.41 ? 'picos' : t > 0.585 && m < 0.45 ? 'desierto' : t > 0.56 && m > 0.565 ? 'selva' : m > 0.6 ? 'pantano' : e > 0.61 && d > 40 ? 'colinas' : m > 0.515 ? 'bosque' : t > 0.53 ? 'llanuras' : 'valle';
  if (d > 600 && fbm(wx / 90, wy / 90, s + 71, 2) > 0.63) b = 'volcan'; else if (d > 900 && fbm(wx / 80, wy / 80, s + 83, 2) > 0.63) b = 'cristal'; else if (d > 1300 && fbm(wx / 85, wy / 85, s + 97, 2) > 0.62) b = 'eclipse';
  let tt = T[SVB[b][1]]; const v = hash2(wx, wy, s + 5);
  if (b === 'pantano' && fbm(wx / 7, wy / 7, s + 13, 2) > 0.62 && d > 8) tt = T.WATER; else if (b === 'pantano' && v < 0.5) tt = T.GRASS;
  else if (b === 'colinas' && fbm(wx / 9, wy / 9, s + 17, 2) > 0.5) tt = T.DIRT; else if (b === 'volcan' && fbm(wx / 8, wy / 8, s + 19, 2) > 0.66 && d > 8) tt = T.LAVA;
  else if ((b === 'valle' || b === 'llanuras') && fbm(wx / 11, wy / 11, s + 29, 2) > 0.66) tt = T.DIRT;
  if (d < 4.5) tt = T.GRASS;
  return { b, t: tt, d }; }
const svLv = d => clamp(Math.round(2 + d / 6), 1, MAXLV);
// celda: un candidato por celda de cs×cs casillas del mundo (las mismas para todos los mapas)
const svCell = (wx, wy, cs, k) => { const cx = Math.floor(wx / cs), cy = Math.floor(wy / cs), s = SV.seedN + k; return wx === cx * cs + Math.floor(hash2(cx, cy, s) * cs) && wy === cy * cs + Math.floor(hash2(cy, cx, s + 1) * cs) ? hash2(cx, cy, s + 2) : -1; };
let SV_MOBS = null;
function svMobsFor(rk) { if (!SV_MOBS) { SV_MOBS = {}; for (const id in MOBS) { const m = MOBS[id]; if (!m.reg || m.boss || BOSSES[id]) continue; for (const r of m.reg) (SV_MOBS[r] = SV_MOBS[r] || []).push(id); } } return SV_MOBS[rk] || SV_MOBS.valle || []; }
function svMakeMap(rx, ry) {
  const id = svMapId(rx, ry); if (G.maps[id]) return G.maps[id];
  const w = SV_MW, h = SV_MW, N = w * h, I = (x, y) => y * w + x, X0 = svX0(rx) - SV_B, Y0 = svX0(ry) - SV_B;
  const M = { id, w, h, ter: new Uint8Array(N), lvl: new Uint8Array(N), reg: new Uint8Array(N), flags: new Uint8Array(N), isWorld: false, chunks: new Map(), dark: 0, music: 'field', I, svr: { rx, ry, X0, Y0 }, camps: [], overviewMinimap: true, hudName: '', wdist: new Uint8Array(N).fill(9) };
  G.ents = G.ents.filter(e => e.map !== id || e.follow);
  const bio = new Array(N); let cnt = {};
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const B = svBiome(X0 + x, Y0 + y), i = I(x, y); bio[i] = B; M.ter[i] = B.t; const rk = B.b === 'agua' ? 'valle' : SVB[B.b][0]; M.reg[i] = RI[rk] !== undefined ? RI[rk] : 0; cnt[B.b] = (cnt[B.b] || 0) + 1; }
  const top = Object.entries(cnt).filter(([k]) => k !== 'agua').sort((a, b) => b[1] - a[1])[0]; M.music = top && (top[0] === 'bosque' || top[0] === 'selva' || top[0] === 'pantano') ? 'forest' : top && top[1] > 0 && ['volcan', 'eclipse', 'picos', 'colinas'].includes(top[0]) ? 'wild' : 'field';
  for (let i = 0; i < N; i++) if (WATERY[M.ter[i]]) { const x = i % w, y = (i / w) | 0; let dd = 9; for (let r = 1; r <= 2 && dd === 9; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < w && yy < h && !WATERY[M.ter[I(xx, yy)]]) dd = Math.min(dd, r); } M.wdist[i] = dd; }
  prepPalettes(M); initMapObjs(M); decorateWorld(M);
  const free = i => !SOLID_T[M.ter[i]] && M.ter[i] !== T.LAVA && M.objAt[i] < 0;
  const S = G.P && G.P.sv || {}, chests = S.ch || {}, s = SV.seedN;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = I(x, y), B = bio[i]; if (!free(i) || B.b === 'agua' || B.d < 3.5) continue; const wx = X0 + x, wy = Y0 + y, rk = B.b;
    let c = svCell(wx, wy, 3, 100); if (c >= 0 && c < SV_TDENS[rk] && (M.ter[i] === T.GRASS || M.ter[i] === T.SNOW || M.ter[i] === T.SAND || M.ter[i] === T.MUD || M.ter[i] === T.ASH || M.ter[i] === T.DUSK || M.ter[i] === T.DIRT) && y > 2 && free(I(x, y - 1))) {
      const L = SV_TREES[rk] || SV_TREES.valle, tot = L.reduce((a, q) => a + q[1], 0); let r = hash2(wx, wy, s + 201) * tot, sp = L[0][0]; for (const [k, wgt] of L) { r -= wgt; if (r < 0) { sp = k; break; } }
      const maxT = 1 + Math.floor(B.d / 70); if ((WOODT[sp] || 0) > maxT) sp = SV_WLAD[Math.min(maxT, SV_WLAD.length) - 1 - (hash2(wx, wy, s + 203) < 0.5 && maxT > 1 ? 1 : 0)];   // la madera mejora con la distancia
      addObj(M, 'tree', x, y, { sp, v: Math.floor(hash2(wx, wy, s + 202) * 4) }); continue; }
    c = svCell(wx, wy, 5, 300); if (c >= 0 && c < (rk === 'colinas' || rk === 'picos' ? 0.42 : 0.16)) { const sz = c < 0.05 ? 'm' : 's'; addObj(M, 'rock', x, y, { size: sz, kind: rk === 'picos' ? 'snow' : rk === 'bosque' || rk === 'pantano' ? 'moss' : '', v: Math.floor(c * 100) % 6 }); continue; }
    c = svCell(wx, wy, 5, 400); if (c >= 0 && c < 0.24) { if (rk === 'desierto') addObj(M, 'cactus', x, y, { v: Math.floor(c * 40) % 3 }); else addObj(M, 'bush', x, y, { kind: rk === 'pantano' ? 'swamp' : rk === 'picos' ? 'snow' : c < 0.08 ? 'berry' : '', v: Math.floor(c * 40) % 3 }); continue; }
    c = svCell(wx, wy, 8, 500); if (c >= 0 && c < (rk === 'colinas' ? 0.75 : 0.42)) { const tier = clamp(1 + Math.floor(B.d / 85 + (c * 3 - 1)), 1, 11); addObj(M, 'ore', x, y, { tier, v: Math.floor(c * 40) % 3 }); continue; }
    c = svCell(wx, wy, 7, 600); if (c >= 0 && c < 0.4) { addObj(M, 'herb', x, y, { tier: clamp(1 + Math.floor(B.d / 95), 1, 11), solid: false }); continue; }
    c = svCell(wx, wy, 11, 700); if (c >= 0 && c < 0.35) { addObj(M, 'mound', x, y, { tier: clamp(1 + Math.floor(B.d / 95), 1, 11), solid: false }); continue; }
    c = svCell(wx, wy, 40, 800); if (c >= 0 && c < 0.55 && B.d > 14) { const key = wx + '_' + wy; if (!chests[key]) addObj(M, 'furn', x, y, { f: 'chest', fp: [[0, 0]], xact: 'svchest', svk: key, svd: B.d }); continue; }
    c = svCell(wx, wy, 13, 900); if (c >= 0 && c < 0.55 && B.d > 16) { const lst = SVB[rk][2], lv = svLv(B.d); let li = 0; SV_LADDER.forEach((t, k) => { if (lv >= t) li = k; }); const pool = svMobsFor(lst[Math.min(li, lst.length - 1)]); if (pool.length) { const mob = pool[Math.floor(hash2(wx, wy, s + 901) * pool.length)]; M.camps.push({ x, y, mob, lv, n: clamp((MOBS[mob].group || 2) + (c < 0.06 ? 2 : 0), 1, 5), r: 3, alive: [], dead: [], L: 0, elite: c < 0.06 }); } }
  }
  // tumbas que dejaste al morir (difícil e imposible)
  for (const [gi, g] of (S.graves || []).entries()) { const x = g.wx - X0, y = g.wy - Y0; if (x < 1 || y < 1 || x >= w - 1 || y >= h - 1) continue; const i = I(x, y); if (M.objAt[i] >= 0) { const o = M.objs[M.objAt[i]]; o.hidden = true; M.objAt[i] = -1; M.solidO[i] = 0; } addObj(M, 'furn', x, y, { f: 'sv_tumba', fp: [[0, 0]], xact: 'svgrave', svg: g.id, solid: false }); }
  svOverview(M); M.lights = []; G.maps[id] = M; FISH_MAP[id] = 'lago';   // se puede pescar (el hábitat de verdad sale de habitatAt) try { bldApply(M); bldHookMap(M); } catch (e) { errOnce('sv bld', e); }
  return M; }
const SV_OVC = { valle: '#5a9a3a', llanuras: '#8aa83a', bosque: '#3a7a32', selva: '#2a8a3a', desierto: '#d8c088', picos: '#e6eef8', pantano: '#4a6a3a', colinas: '#6a8a3a', volcan: '#4a3e3a', cristal: '#6ab8a8', eclipse: '#5a4a7a', costa: '#d8c088' };
function svOverview(M) { const c = mkCanvas(M.w, M.h), x = c.getContext('2d'), im = x.createImageData(M.w, M.h), d = new Uint32Array(im.data.buffer), pal = {};
  for (const k in SV_OVC) { const h = SV_OVC[k]; pal[k] = C(h); }
  for (let i = 0; i < M.w * M.h; i++) { const t = M.ter[i]; let col;
    if (t === T.DEEP) col = C('#1e3c6e'); else if (t === T.WATER) col = C('#3a7ab8'); else if (t === T.LAVA) col = C('#e84a14'); else if (t === T.SAND) col = C('#d8c088'); else if (t === T.SNOW) col = C('#e6eef8'); else if (t === T.DIRT) col = C('#b08a58'); else if (t === T.MUD) col = C('#5a4a36'); else if (t === T.ASH) col = C('#4a3e3a'); else if (t === T.DUSK) col = C('#5a4a7a');
    else col = pal[REGIONS[M.reg[i]].k] || pal.valle;
    const o = M.objAt[i]; if (o >= 0 && M.objs[o] && M.objs[o].k === 'tree') col = uMul(col, 0.72); d[i] = col; }
  x.putImageData(im, 0, 0); MAP_OV[M.id] = MAP_OV['pretty:' + M.id] = { c, w: M.w }; }
XSPR.sv_tumba = () => { const [c, g] = XC(14, 16); g.fillStyle = '#4a4a52'; g.fillRect(3, 3, 8, 12); g.fillRect(2, 5, 10, 10); g.fillStyle = '#7a7a86'; g.fillRect(4, 4, 6, 10); g.fillStyle = '#2a2a30'; g.fillRect(6, 6, 2, 6); g.fillRect(4, 8, 6, 2); g.fillStyle = '#5a3a1a'; g.fillRect(1, 14, 12, 2); return { c, ax: 7, ay: 15 }; };
hookAround('darkness', next => { const M = G.map; if (M && M.svr) { const hh = (G.time / 60) % 24; let d; if (hh >= 20 || hh < 5) d = 1; else if (hh >= 18) d = (hh - 18) / 2; else if (hh < 7) d = 1 - (hh - 5) / 2; else d = 0; return d * 0.66; } return next(); });
hookAround('habitatAt', (next, tx, ty) => { const M = G.map; if (M && M.svr) { const i = tileAt(M, tx, ty), rk = i >= 0 ? REGIONS[M.reg[i]].k : 'valle'; if (i >= 0 && M.ter[i] === T.DEEP) return 'mar'; return rk === 'desierto' ? 'oasis' : rk === 'picos' ? 'hielo' : rk === 'pantano' ? 'pantano' : ['selva', 'cristal', 'eclipse'].includes(rk) ? rk : (hash2(tx >> 3, ty >> 3, 9) < 0.5 ? 'rio' : 'lago'); } return next(tx, ty); });

// ---------- posición en el mundo ----------
function svWorldPos() { const P = G.P, M = G.map; if (!M || !M.svr) return null; return [M.svr.X0 * 16 + P.x, M.svr.Y0 * 16 + P.y]; }
function svGoWorld(wpx, wpy, dir) { // píxeles del mundo
  const wx = Math.floor(wpx / 16), wy = Math.floor(wpy / 16), rx = svRegOf(wx), ry = svRegOf(wy), M = svMakeMap(rx, ry);
  let x = wpx - M.svr.X0 * 16, y = wpy - M.svr.Y0 * 16; const i = tileAt(M, Math.floor(x / 16), Math.floor(y / 16));
  if (i < 0 || blockedFor(M, Math.floor(x / 16), Math.floor(y / 16), 0)) { const p = svFreeNear(M, Math.floor(x / 16), Math.floor(y / 16)); x = p[0] * 16 + 8; y = p[1] * 16 + 10; }
  svEnter(M, x, y, dir || G.P.dir); }
function svFreeNear(M, tx, ty) { for (let r = 0; r < 30; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const x = tx + dx, y = ty + dy; if (x < 2 || y < 2 || x >= M.w - 2 || y >= M.h - 2) continue; if (!blockedFor(M, x, y, 0) && M.ter[M.I(x, y)] !== T.LAVA) return [x, y]; } return [tx, ty]; }
function svEnter(M, x, y, dir) { const P = G.P, old = G.map; if (P.fishing && old !== M && typeof stopFishing === 'function') stopFishing(); SV.allow++; try { setMap(M, x, y, dir); } finally { SV.allow--; } P.inside = null; svZone(M); svTrim(M); if (old && old.svr && old !== M) svDropMobs(old); }
// la región de al lado se prepara antes de llegar al borde (en un rato libre), así el cruce no da tirón
function svPregen(M) { const P = G.P, tx = P.x / 16, ty = P.y / 16, m = 26, dx = tx < SV_B + m ? -1 : tx > SV_B + SV_RC - m ? 1 : 0, dy = ty < SV_B + m ? -1 : ty > SV_B + SV_RC - m ? 1 : 0;
  const want = []; if (dx) want.push([dx, 0]); if (dy) want.push([0, dy]); if (dx && dy) want.push([dx, dy]);
  const id = want.map(([a, b]) => [M.svr.rx + a, M.svr.ry + b]).find(([a, b]) => !G.maps[svMapId(a, b)]); if (!id || SV.pg) return; SV.pg = 1;
  const run = () => { SV.pg = 0; if (svOn() && G.map === M) svMakeMap(id[0], id[1]); }; if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 1500 }); else setTimeout(run, 50); }
function svZone(M) { const P = G.P, i = tileAt(M, Math.floor(P.x / 16), Math.floor(P.y / 16)); if (i < 0) return; const n = svBName(M, i); if (M.hudName !== n) { M.hudName = n; uiDirty.hud = true; } }
function svDropMobs(M) { for (const e of G.ents) if (e.type === 'mob' && e.map === M.id) e.remove = true; for (const c of M.camps || []) { c.alive = []; } }
function svTrim(M) { const keep = new Set(); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) keep.add(svMapId(M.svr.rx + dx, M.svr.ry + dy)); for (const k in G.maps) if (/^sv[0-9a-z]{6}_/.test(k) && !keep.has(k)) { svDropMobs(G.maps[k]); delete G.maps[k]; if (typeof MAP_OV !== 'undefined') { delete MAP_OV[k]; delete MAP_OV['pretty:' + k]; } delete FISH_MAP[k]; } }
// cruzar al mapa vecino sin fundido
hookAfter('updatePlayer', () => { const P = G.P, M = G.map; if (!M || !M.svr || !svOn() || G.fading || P.dead) return; const tx = P.x / 16, ty = P.y / 16;
  const dx = tx < SV_B ? -1 : tx >= SV_B + SV_RC ? 1 : 0, dy = ty < SV_B ? -1 : ty >= SV_B + SV_RC ? 1 : 0; if (!dx && !dy) return;
  const N = svMakeMap(M.svr.rx + dx, M.svr.ry + dy), nx = P.x - dx * SV_RC * 16, ny = P.y - dy * SV_RC * 16, sh = SV_RC / CH;
  for (const [k, v] of M.chunks) { const cx = k % 4096, cy = Math.floor(k / 4096); if (cx < 1 || cy < 1 || cx >= M.cw - 1 || cy >= M.chh - 1) continue; const nx2 = cx - dx * sh, ny2 = cy - dy * sh; if (nx2 < 0 || ny2 < 0 || nx2 >= N.cw || ny2 >= N.chh) continue; const nk = ny2 * 4096 + nx2; if (!N.chunks.has(nk)) N.chunks.set(nk, { cv: v.cv, t: G.frame }); }
  const keep = G.ents.filter(e => e.type === 'mob' && e.map === M.id && !e.dying && e.state === 'chase' && Math.abs(e.x - P.x) < 300 && Math.abs(e.y - P.y) < 200);
  svEnter(N, nx, ny, P.dir);
  for (const e of keep) { e.remove = false; e.map = N.id; e.x -= dx * SV_RC * 16; e.y -= dy * SV_RC * 16; if (e.home) { e.home.x -= dx * SV_RC * 16; e.home.y -= dy * SV_RC * 16; } e.camp = null; if (!G.ents.includes(e)) G.ents.push(e); } });
// ---------- monstruos ----------
hookBefore('updateSpawns', () => { const M = G.map, P = G.P; if (!M || !M.svr) return; if (!svOn()) return HOOK_SKIP;
  const px = P.x / 16, py = P.y / 16, D = svDiff(), night = darkness() > 0.4, extra = (night ? 1 : 0) + (D[0] === 'imposible' ? 1 : D[0] === 'facil' ? -1 : 0);
  for (const c of M.camps) { const d = Math.abs(c.x - px) + Math.abs(c.y - py); c.alive = c.alive.filter(m => !m.remove && m.hp > 0 && G.ents.includes(m)); c.dead = c.dead.filter(t => t > G.t);
    if (d < 28 && d > 6) { const n = clamp(c.n + extra, 1, 6); while (c.alive.length + c.dead.length < n) { const a = Math.random() * 6.28, r = Math.random() * 2.5; let x = (c.x + Math.cos(a) * r) * 16 + 8, y = (c.y + Math.sin(a) * r) * 16 + 8; if (blockedFor(M, Math.floor(x / 16), Math.floor(y / 16), 0)) { x = c.x * 16 + 8; y = c.y * 16 + 8; } if (blockedFor(M, Math.floor(x / 16), Math.floor(y / 16), 0)) { c.dead.push(G.t + 60); continue; }
      const m = spawnMob(c.mob, clamp(c.lv + (c.elite ? 8 : 0) + Math.round((Math.random() - 0.5) * 2), 1, MAXLV), x, y, 0, c); m.map = M.id; m.home = { x: c.x * 16 + 8, y: c.y * 16 + 8 }; m.svm = 1; if (c.elite) { m.maxhp = Math.round(m.maxhp * 2.5); m.hp = m.maxhp; m.elite = 1; } c.alive.push(m); } }
    else if (d > 40 && c.alive.length) { for (const m of c.alive) if (m.state !== 'chase') m.remove = true; c.alive = c.alive.filter(m => !m.remove); } }
  return HOOK_SKIP; });
hookAfter('spawnMob', m => { if (!m || !svOn() || !G.map || !G.map.svr) return; const D = svDiff(); if (D[3] !== 1) { m.maxhp = Math.max(1, Math.round(m.maxhp * D[3])); m.hp = m.maxhp; } m.map = m.map || G.map.id; });
hookAround('hurtPlayer', (next, base, src, ...a) => { if (svOn() && G.map && G.map.svr && !(src && src.pvp)) return next(base * svDiff()[2], src, ...a); return next(base, src, ...a); });
// ---------- no se sale al mundo normal ----------
hookBefore('setMap', M => { if (!svOn() || SV.allow || (M && M.svr)) return; if (titleMode) return; setTimeout(() => toast('⛏ ' + L2('En Supervivencia no se puede ir al mundo normal.', 'In Survival you cannot go to the normal world.'), 'warn', 3), 50); return HOOK_SKIP; });
hookBefore('openTravel', () => { if (svOn()) { toast('⛏ ' + L2('No hay piedras de viaje en Supervivencia.', 'There are no waystones in Survival.'), 'warn'); return HOOK_SKIP; } });
// sin puntos de atributo: la fuerza sale del equipo
V33_TICKS.push(dt => { const P = G.P; if (!svOn() || !P.S) return; if (P.apts) P.apts = 0; svHunger(dt || 0); const M = G.map; if (M && M.svr) { SV.last += dt || 0; if (SV.last > 1) { SV.last = 0; const w = svWorldPos(); if (w) P.sv.at = [Math.round(w[0]), Math.round(w[1])]; const i = tileAt(M, Math.floor(P.x / 16), Math.floor(P.y / 16)); svZone(M); svHud(); svPregen(M); } } });
// ---------- empezar / cargar ----------
hookAround('startGame', (next, ...a) => { SV.allow++; try { return next(...a); } finally { SV.allow--; } });   // la carga de siempre pasa por el mundo normal antes de llegar aquí
hookAfter('startGame', (r, save, isNew) => { const P = G.P; if (!svOn()) { document.body.classList.remove('gmsv'); return; } document.body.classList.add('gmsv'); svSeedSet(P.sv.seed);
  if (isNew && !P.sv.init) { P.sv.init = 1; P.gold = 0; P.inv = [{ id: 'hacha1' }, { id: 'pico1' }, { id: 'cana1' }, { id: 'pocion1', q: 3 }, { id: 'pan', q: 5 }].filter(s => ITEMS[s.id]); P.track = null; P.sv.hun = 100; P.sv.home = [8, 10]; P.sv.ch = {}; P.sv.graves = []; P.lastTown = null;
    try { closeModal(); } catch (e) { } svGoWorld(8, 10, 'down'); setTimeout(svIntro, 400); markDirty(true); }
  else { const a = P.sv.at || P.sv.home || [8, 10]; svGoWorld(a[0], a[1], P.dir); banner('⛏ ' + L2('Supervivencia', 'Survival'), L2('Semilla ', 'Seed ') + P.sv.seed); }
  svHud(); });
function svIntro() { openModal(`<div class="frame"><h3>⛏ ${L2('Supervivencia', 'Survival')}</h3>
  <p>${L2('Tu mundo no tiene fin. Cuanto más lejos vayas del inicio, más fuertes son los monstruos y mejores las menas.', 'Your world has no end. The farther you go from the start, the stronger the monsters and the better the ores.')}</p>
  <p>🪓 ${L2('Tala, pica y pesca con tus herramientas. Con 4 troncos fabrica una Mesa de trabajo (botón ⛏ › Fabricar) y colócala con el modo construcción: cerca de ella puedes forjar, coser, cocinar y preparar pociones.', 'Chop, mine and fish with your tools. With 4 logs craft a Workbench (⛏ button › Craft) and place it with build mode: near it you can forge, sew, cook and brew potions.')}</p>
  <p>🍗 ${L2('Vigila el hambre: come comida para no perder vida. De noche salen más monstruos.', 'Watch your hunger: eat food so you do not lose health. More monsters come out at night.')}</p>
  <p>🛡 ${L2('Aquí no hay puntos de atributo: tu fuerza sale del equipo que fabriques o encuentres en los cofres.', 'There are no attribute points here: your strength comes from the gear you craft or find in chests.')}</p>
  <div class="row"><button class="btn gold" id="mclose">${L2('¡A sobrevivir!', 'Let\'s survive!')}</button></div></div>`); $('#mclose').onclick = closeModal; }
// ---------- muerte y reaparición ----------
// sin «derribado» si nadie puede levantarte (en Supervivencia solo los amigos del mismo mapa)
hookAround('playerDie', (next, full, ...a) => { const P = G.P; if (svOn() && !full && ![...G.remote.values()].some(r => r.map === P.map && !r.dn)) full = true; return next(full, ...a); });
hookBefore('showDeath', () => { const P = G.P; if (!svOn()) return; const D = svDiff(), lose = D[0] === 'dificil' || D[0] === 'imposible';
  openModal(`<div class="death"><h1>${L2('Has caído', 'You fell')}</h1><p>${lose ? L2('Tus cosas se quedan en una tumba donde caíste. Vuelve a por ellas.', 'Your things stay in a grave where you fell. Go back for them.') : L2('Conservas tus cosas.', 'You keep your things.')}</p><button class="btn gold big" id="rev">${L2('Reaparecer', 'Respawn')}</button></div>`, 'deathm');
  $('#rev').onclick = () => { closeModal(); svRespawn(); }; return HOOK_SKIP; });
hookBefore('revive', () => { if (svOn()) { svRespawn(); return HOOK_SKIP; } });
function svRespawn() { const P = G.P; if (!P.dead) return; const D = svDiff(), w = svWorldPos();
  if ((D[0] === 'dificil' || D[0] === 'imposible') && w) { const items = [], rest = []; for (const s of P.inv) { const it = ITEMS[s.id]; (it && (it.t === 'tool' || it.t === 'quest') ? rest : items).push(s); }
    if (items.length) { P.sv.graves = (P.sv.graves || []).slice(-5); const g = { id: Date.now().toString(36), wx: Math.floor(w[0] / 16), wy: Math.floor(w[1] / 16), items }; P.sv.graves.push(g); P.inv = rest; const M = G.map, x = g.wx - M.svr.X0, y = g.wy - M.svr.Y0, i = tileAt(M, x, y); if (i >= 0) { if (M.objAt[i] >= 0) { const o = M.objs[M.objAt[i]]; o.hidden = true; M.objAt[i] = -1; M.solidO[i] = 0; } addObj(M, 'furn', x, y, { f: 'sv_tumba', fp: [[0, 0]], xact: 'svgrave', svg: g.id, solid: false }); } } }
  const loss = Math.floor(P.xp * 0.1); P.xp -= loss; P.dead = false; P.hp = Math.round(P.S.maxhp * (D[0] === 'imposible' ? 0.4 : 0.7)); P.mp = Math.round(P.S.maxmp * 0.6); P.poison = P.burn = 0; P.sv.hun = Math.max(P.sv.hun || 0, 60); setAnim(P, 'idle');
  const h = P.sv.home || [8, 10]; svGoWorld(h[0], h[1], 'down'); P.ifr = 2; uiDirty.inv = uiDirty.hud = true; markDirty(true); if (loss) toast(L2('Has perdido ', 'You lost ') + loss + ' XP', 'warn'); }
XACT.svgrave = [() => '🪦 ' + L2('Tu tumba', 'Your grave'), 'gather', o => { const P = G.P, gs = P.sv.graves || [], gi = gs.findIndex(g => g.id === o.svg); if (gi < 0) { svHide(o); return; }
  const g = gs[gi]; let n = 0; while (g.items.length && P.inv.length < INV_MAX) { P.inv.push(g.items.shift()); n++; } if (!g.items.length) { gs.splice(gi, 1); svHide(o); }
  sfx('pickup'); toast(n ? '🪦 ' + L2('Recuperas ', 'You recover ') + n + L2(' cosas', ' items') + (g.items.length ? ' · ' + L2('inventario lleno', 'inventory full') : '') : L2('Inventario lleno', 'Inventory full'), n ? 'loot' : 'warn', 3); uiDirty.inv = true; markDirty(true); }];
function svHide(o) { const M = G.map; o.hidden = true; for (const [dx, dy] of o.fp || [[0, 0]]) { const i = tileAt(M, o.tx + dx, o.ty + dy); if (i >= 0 && M.objAt[i] === o.id) { M.objAt[i] = -1; M.solidO[i] = 0; } } }
// ---------- cofres ----------
XACT.svchest = [() => '🎁 ' + L2('Cofre', 'Chest'), 'gather', o => { const P = G.P; P.sv.ch = P.sv.ch || {}; if (P.sv.ch[o.svk]) { svHide(o); return; } const lv = Math.min(svLv(o.svd || 0), (P.lv | 0) + 5), got = [];
  const give = (id, n) => { if (ITEMS[id]) { giveItem(id, n); got.push(n + '× ' + ITEMS[id].n); } };
  const ft = clamp(1 + Math.floor(lv / 60), 1, 11); give(ft <= 1 ? 'food1' : 'food' + ft, 2 + Math.floor(Math.random() * 3)); give('pocion1', 2);
  const eq = Object.keys(ITEMS).filter(k => { const it = ITEMS[k]; return it.slot && it.slot !== 'cos' && !it.cos && (it.lv || 1) <= lv + 3 && (it.lv || 1) >= lv - 25 && (!it.cls || it.cls === P.cls) && it.price && !/^(ev_|pass|tb_|vip)/.test(k); });
  if (eq.length && Math.random() < 0.6) { const id = eq[Math.floor(Math.random() * eq.length)]; giveItem(id, 1); got.push(ITEMS[id].n); }
  P.sv.ch[o.svk] = 1; svHide(o); sfx('chest'); toast('🎁 ' + got.join(', '), 'loot', 5); uiDirty.inv = true; markDirty(true); }];
// ---------- hambre ----------
function svHunger(dt) { const P = G.P, S = P.sv; if (!G.map || !G.map.svr || P.dead || G.paused) return; if (S.hun === undefined) S.hun = 100; const D = svDiff(), mins = D[0] === 'facil' ? 20 : D[0] === 'imposible' ? 8 : D[0] === 'dificil' ? 10 : 13;
  S.hun = Math.max(0, S.hun - dt * 100 / (mins * 60) * (P.anim === 'walk' ? 1.3 : 1));
  // con hambre no hay regeneración natural (las pociones, que curan de golpe, sí funcionan)
  if (S.hun <= 0 && SV.hpLast !== undefined && P.hp > SV.hpLast && P.hp - SV.hpLast < P.S.maxhp * 0.05) P.hp = SV.hpLast; SV.hpLast = S.hun <= 0 ? P.hp : undefined;
  if (S.hun <= 0) { SV.starveT += dt; if (SV.starveT > 3) { SV.starveT = 0; const d = Math.max(1, Math.round(P.S.maxhp * 0.07)); if (D[0] === 'facil' && P.hp - d < P.S.maxhp * 0.1) return; P.hp -= d; floatText(P.x, P.y - 34, d, '#ffb060'); if (P.hp <= 0) { P.hp = 0; playerDie(); } else if (!SV.hw || G.t - SV.hw > 20) { SV.hw = G.t; toast('🍗 ' + L2('¡Tienes hambre! Come algo.', 'You are starving! Eat something.'), 'warn', 3); } } } }
const svFoodVal = it => it && it.t === 'cons' && (it.food || it.plato || /^(pl_|plp_|food|pan|pastel|ensalada)/.test(it.id || '')) ? clamp(Math.round(12 + Math.sqrt(it.heal || 100) * 0.8), 12, 70) : 0;
hookBefore('useItem', idx => { const P = G.P; if (!svOn()) return; const s = P.inv[idx]; SV.eatId = s ? s.id : null; SV.eatN = s ? countItem(s.id) : 0; });
hookAfter('useItem', () => { const P = G.P; if (!svOn() || !SV.eatId) return; const id = SV.eatId; SV.eatId = null; if (countItem(id) >= SV.eatN) return; const v = svFoodVal(ITEMS[id]); if (v) { P.sv.hun = Math.min(100, (P.sv.hun || 0) + v); svHud(); } });
function svEatRaw(id) { const P = G.P, it = ITEMS[id]; if (!it || !countItem(id)) return; takeItem(id, 1); const v = it.fish ? 10 : 7; P.sv.hun = Math.min(100, (P.sv.hun || 0) + v); P.hp = Math.min(P.S.maxhp, P.hp + Math.round(P.S.maxhp * 0.03)); sfx('eat'); toast('🍗 +' + v, 'info', 2); svHud(); markDirty(); }
function svHud() { if (!svOn()) { const e = $('#svHud'); if (e) e.remove(); return; } let e = $('#svHud'); if (!e) { const host = $('#tl .pbars') || $('#tl'); if (!host) return; e = document.createElement('div'); e.id = 'svHud'; e.onclick = () => svMenu(); host.appendChild(e); }
  const P = G.P, h = Math.round(P.sv.hun === undefined ? 100 : P.sv.hun), w = svWorldPos(), d = w ? Math.round(Math.hypot(w[0] / 16, w[1] / 16)) : 0;
  e.innerHTML = `<span class="${h < 25 ? 'low' : ''}">🍗 ${h}</span><span>🧭 ${fmt(d)}</span><span>⚔ ${svLv(d)}</span>`; svBtn(); }
function svBtn() { if ($('#bSv')) return; const tr = $('#tr'), row = $('#tr .trbtns'); if (!tr || !row) return; const b = document.createElement('button'); b.className = 'mini'; b.id = 'bSv'; b.title = L2('Supervivencia', 'Survival'); b.setAttribute('aria-label', b.title); b.textContent = '⛏'; tr.insertBefore(b, row); b.onclick = e => { e.stopPropagation(); svMenu(); }; }
{ const st = document.createElement('style'); st.textContent = `#bSv{font-size:1.1em}#svHud{cursor:pointer;pointer-events:auto;display:flex;gap:6px;font-size:11px;margin-top:2px;color:#ffe8c0;text-shadow:0 1px 0 #000,1px 0 0 #000,-1px 0 0 #000,0 -1px 0 #000}#svHud .low{color:#ff8a6a;animation:svp 1s infinite}@keyframes svp{50%{opacity:.4}}body.gmsv #tracker{display:none!important}body:not(.gmsv) #bSv{display:none}`; document.head.appendChild(st); }
// ---------- historia bloqueada ----------
hookAfter('renderPanel', () => { if (!svOn() || panelTab !== 'quest') return; const B = $('#pbody'); if (B) B.innerHTML = `<div class="frame"><h3>🔒 ${L2('Historia bloqueada', 'Story locked')}</h3><p class="hint">${L2('En Supervivencia no hay modo historia. Explora, fabrica, construye y sobrevive. La historia está en el modo Normal.', 'There is no story mode in Survival. Explore, craft, build and survive. The story is in Normal mode.')}</p></div>`; });
// ---------- construir: solo en el núcleo de la región (las vecinas se ven en el margen) ----------
hookAround('bldZone', (next, M, x, y) => M && M.svr ? (svOn() && x >= SV_B && y >= SV_B && x < SV_B + SV_RC && y < SV_B + SV_RC) : next(M, x, y));
hookAfter('bldRecs', (out, mid) => { const p = svParse(mid); if (!p || !out || !svOn() || p.k !== SV.key) return; const mine = bldMine();
  for (const st of SV.rem.values()) if (st.m === mid) for (const [k, q] of st.act) if (!out.has(k)) out.set(k, Object.assign({ remote: 'sv' }, q));
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const nid = svMapId(p.rx + dx, p.ry + dy);
    for (const r of mine.values()) { if (r.m !== nid) continue; const x = r.x + dx * SV_RC, y = r.y + dy * SV_RC; if (x < 0 || y < 0 || x >= SV_MW || y >= SV_MW) continue; out.set(bkey(mid, x, y, r.L), Object.assign({}, r, { m: mid, x, y, remote: 'svn' })); } } });
// ---------- fabricar junto a una mesa de trabajo ----------
function svNearBench() { const P = G.P, M = G.map; if (!M || !M.objs) return false; return M.objs.some(o => o.k === 'furn' && o.f === 'workbench' && !o.hidden && Math.abs(o.px - P.x) < 6 * 16 && Math.abs(o.py - P.y) < 6 * 16); }
hookAfter('interactTarget', t => { if ((t && (t.kind === 'npc' || t.kind === 'xact')) || !svOn() || !G.map || !G.map.svr || G.P.dead) return; const P = G.P, dv = DIRV[P.dir], fx = P.x + dv[0] * 12, fy = P.y + dv[1] * 10 - 2;
  const o = G.map.objs.find(o => o.k === 'furn' && o.f === 'workbench' && !o.hidden && Math.min(dist2(o.px, o.py - 4, fx, fy), dist2(o.px + 16, o.py - 4, fx, fy)) < 26 * 26); if (o) return { kind: 'svbench', o, label: L2('Mesa de trabajo', 'Workbench'), icon: 'hammer' }; });
hookBefore('doInteract', () => { if (!svOn()) return; const t = interactTarget(); if (t && t.kind === 'svbench') { svCraftMenu(); return HOOK_SKIP; } });
const SV_CRAFT = [['herreria', '⚒', L2('Herrería (armas y armaduras)', 'Smithing (weapons and armour)')], ['sastreria', '🧵', L2('Sastrería', 'Tailoring')], ['joyeria', '💍', L2('Joyería', 'Jewellery')], ['alquimia', '⚗', L2('Alquimia (pociones)', 'Alchemy (potions)')], ['cocina', '🍳', L2('Cocina (comida)', 'Cooking (food)')]];
function svCraftMenu() { const near = svNearBench();
  openModal(`<div class="frame"><h3>⚒ ${L2('Fabricar', 'Craft')}</h3><p class="hint">${near ? L2('Estás junto a tu mesa de trabajo.', 'You are next to your workbench.') : L2('Lejos de una mesa de trabajo solo puedes fabricar bloques y muebles (la mesa sale con 4 troncos). Colócala con el modo construcción y vuelve aquí.', 'Away from a workbench you can only craft blocks and furniture (the bench costs 4 logs). Place it with build mode and come back.')}</p>
    <div class="slist"><div class="srow"><div class="sn"><b>🪵 ${L2('Bloques y muebles', 'Blocks and furniture')}</b><small>${L2('Mesa de trabajo, paredes, suelos, antorchas, camas, cofres…', 'Workbench, walls, floors, torches, beds, chests…')}</small></div><button class="btn sm gold" data-svc="wb">${L2('Abrir', 'Open')}</button></div>
    ${SV_CRAFT.map(([k, ic, n]) => `<div class="srow ${near ? '' : 'dim'}"><div class="sn"><b>${ic} ${esc(n)}</b></div><button class="btn sm" data-svc="${k}" ${near ? '' : 'disabled'}>${L2('Abrir', 'Open')}</button></div>`).join('')}
    ${near ? `<div class="srow"><div class="sn"><b>🛏 ${L2('Punto de reaparición', 'Respawn point')}</b><small>${L2('Reaparecerás aquí al caer.', 'You will respawn here when you fall.')}</small></div><button class="btn sm" data-svc="home">${L2('Fijar aquí', 'Set here')}</button></div>` : ''}</div>
    <div class="row"><button class="btn" id="mclose">${L2('Cerrar', 'Close')}</button></div></div>`);
  $('#mclose').onclick = closeModal;
  $$('#modal [data-svc]').forEach(b => b.onclick = () => { const k = b.dataset.svc; if (k === 'wb') { closeModal(); openWorkbench(); return; } if (k === 'home') { const w = svWorldPos(); if (w) { G.P.sv.home = [Math.round(w[0]), Math.round(w[1])]; toast('🛏 ' + L2('Punto de reaparición guardado', 'Respawn point saved'), 'quest'); markDirty(true); } return; } if (!svNearBench()) return; closeModal(); openCraft(k); }); }
// ---------- menú ⛏ ----------
function svMenu() { if (!svOn()) return; const P = G.P, S = P.sv, w = svWorldPos() || [0, 0], d = Math.round(Math.hypot(w[0] / 16, w[1] / 16)), D = svDiff(), M = G.map, i = M && M.svr ? tileAt(M, Math.floor(P.x / 16), Math.floor(P.y / 16)) : -1, rk = i >= 0 ? svBName(M, i) : '';
  const raw = P.inv.filter(s => ITEMS[s.id] && (ITEMS[s.id].fish || ITEMS[s.id].crop)).map(s => s.id).filter((v, k, a) => a.indexOf(v) === k).slice(0, 8);
  const food = P.inv.filter(s => svFoodVal(ITEMS[s.id])).map(s => s.id).filter((v, k, a) => a.indexOf(v) === k).slice(0, 8);
  const fr = [...G.remote.values()].filter(r => r.svs);
  openModal(`<div class="frame"><h3>⛏ ${L2('Supervivencia', 'Survival')}</h3>
    <div class="gsrc"><span><b>🌍 ${L2('Semilla', 'Seed')}: ${esc(S.seed)}</b><br><small>${L2('Dificultad', 'Difficulty')}: ${esc(D[1])} · ${esc(rk)} · 🧭 ${fmt(d)} ${L2('del inicio', 'from the start')} · ⚔ ${L2('monstruos nivel', 'monsters level')} ~${svLv(d)}</small></span></div>
    <div class="row"><button class="btn gold" id="svCraft">⚒ ${L2('Fabricar', 'Craft')}</button><button class="btn" id="svHome">🛏 ${L2('Volver a mi punto', 'Back to my point')}</button></div>
    <h4>🍗 ${L2('Comer', 'Eat')} · ${Math.round(S.hun === undefined ? 100 : S.hun)}/100</h4>
    ${food.length || raw.length ? `<div class="row">${food.map(id => `<button class="btn sm" data-sve="${id}">${esc(ITEMS[id].n)} ×${countItem(id)}</button>`).join('')}${raw.map(id => `<button class="btn sm" data-svr="${id}">${esc(ITEMS[id].n)} ×${countItem(id)} · ${L2('crudo', 'raw')}</button>`).join('')}</div>` : `<p class="hint">${L2('No tienes comida. Pesca, recoge cultivos o cocina junto a tu mesa de trabajo.', 'You have no food. Fish, gather crops or cook next to your workbench.')}</p>`}
    <h4>👥 ${L2('Jugar con amigos', 'Play with friends')}</h4>
    <p class="hint">${L2('Hasta 4 amigos en tu mundo. Entrad en la misma sala online (o en local) con personajes de Supervivencia y tocad «Unirse». También pueden crear su personaje con tu semilla.', 'Up to 4 friends in your world. Join the same online room (or local) with Survival characters and tap «Join». They can also create their character with your seed.')}</p>
    ${fr.length ? fr.map(r => `<div class="gsrc"><span><b>${esc(r.name || '?')}</b> · ${L2('nivel', 'level')} ${r.lv || 1}<br><small>${L2('Semilla', 'Seed')}: ${esc(r.svs)}${r.svs === S.seed ? ' · ' + L2('tu mundo', 'your world') : ''}</small></span><button class="btn sm gold" data-svj="${esc(r.id || r.name)}">${r.svs === S.seed ? L2('Ir allí', 'Go there') : L2('Unirse', 'Join')}</button></div>`).join('') : `<p class="hint">${L2('No hay amigos de Supervivencia conectados ahora.', 'No Survival friends online right now.')}</p>`}
    <div class="row">${typeof netOnline === 'function' && netOnline() ? `<button class="btn" id="svInv">📣 ${L2('Invitar por el chat', 'Invite via chat')}</button>` : ''}<button class="btn" id="mclose">${L2('Cerrar', 'Close')}</button></div></div>`);
  $('#mclose').onclick = closeModal; $('#svCraft').onclick = () => { closeModal(); svCraftMenu(); };
  $('#svHome').onclick = () => { if (G.t - (SV.homeT || -1e9) < 300) return toast(L2('Espera un poco antes de volver otra vez.', 'Wait a bit before going back again.'), 'warn'); if (P.combatT && G.t - P.combatT < 8) return toast(L2('No puedes en pleno combate.', 'Not in the middle of a fight.'), 'warn'); SV.homeT = G.t; closeModal(); const h = S.home || [8, 10]; transition(() => svGoWorld(h[0], h[1], 'down')); };
  $$('#modal [data-sve]').forEach(b => b.onclick = () => { const k = P.inv.findIndex(s => s.id === b.dataset.sve); if (k >= 0) { useItem(k); svMenu(); } });
  $$('#modal [data-svr]').forEach(b => b.onclick = () => { svEatRaw(b.dataset.svr); svMenu(); });
  const iv = $('#svInv'); if (iv) iv.onclick = () => { netChat('⛏ ' + L2('¡Únete a mi mundo de Supervivencia! Semilla: ', 'Join my Survival world! Seed: ') + S.seed); toast(L2('Invitación enviada al chat.', 'Invite sent to the chat.'), 'info'); };
  $$('#modal [data-svj]').forEach(b => b.onclick = () => { const r = fr.find(q => (q.id || q.name) === b.dataset.svj); if (!r) return; const n = [...G.remote.values()].filter(q => q.svs === r.svs).length + (S.seed === r.svs ? 1 : 0);
    if (S.seed !== r.svs && n >= 5) return toast(L2('Ese mundo ya tiene 5 jugadores.', 'That world already has 5 players.'), 'warn');
    const go = () => { if (S.seed !== r.svs) { S.seed = r.svs; svSeedSet(S.seed); S.home = null; S.ch = {}; S.graves = []; } const p = svParse(r.map); closeModal(); transition(() => { if (p && p.k === SV.key) { const M = svMakeMap(p.rx, p.ry); svGoWorld(M.svr.X0 * 16 + r.x, M.svr.Y0 * 16 + r.y, 'down'); } else svGoWorld(8, 10, 'down'); if (!S.home) S.home = [8, 10]; markDirty(true); banner('⛏ ' + L2('Mundo de ', 'World of ') + (r.name || '?'), L2('Semilla ', 'Seed ') + S.seed); }); };
    if (S.seed !== r.svs) askYes(L2('¿Cambiar tu mundo al de ', 'Switch your world to ') + (r.name || '?') + '? ' + L2('Tus construcciones del mundo actual se quedan allí.', 'Your builds in the current world stay there.'), go); else go(); }); }
// presencia: la semilla viaja con el jugador (online y local)
hookAfter('socialPresence', (r, o) => { if (!o || !svOn() || !G.map || !G.map.svr) return; o.svs = G.P.sv.seed;
  // lo que construiste en esta región viaja por partes, como en el mundo normal
  const mid = G.map.id; if (SV.bl.mid !== mid || SV.bl.ver !== BLD.ver) SV.bl = { mid, ver: BLD.ver, L: [...bldMine().values()].filter(q => q.m === mid).slice(0, 600).map(q => [q.x, q.y, q.L, q.k === 'clr' ? -1 : BK_KEYS.indexOf(q.k)]), i: 0 };
  const L = SV.bl.L; if (!L.length) return; if (SV.bl.i >= L.length) SV.bl.i = 0; o.sb = [BLD.ver, L.length, SV.bl.i, L.slice(SV.bl.i, SV.bl.i + 40)]; SV.bl.i += 40; });
hookAfter('socialRecv', (res, r, pr) => { if (!r) return; r.svs = pr && typeof pr.svs === 'string' ? svCleanSeed(pr.svs) : null;
  const sb = pr && pr.sb, mid = r.map; if (!Array.isArray(sb) || !r.id || !svParse(mid)) return; const [ver, total, start, part] = sb; if (!Array.isArray(part) || !(total >= 0 && total <= 600) || !(start >= 0)) return;
  let st = SV.rem.get(r.id); if (!st || st.m !== mid || st.ver !== ver) { const keep = st && st.m === mid ? st.act : new Map(); st = { m: mid, ver, total, got: new Map(), act: keep }; SV.rem.set(r.id, st); }
  part.slice(0, 60).forEach((q, j) => { if (!Array.isArray(q)) return; const x = q[0] | 0, y = q[1] | 0, L = q[2] | 0, ki = q[3] | 0, k = ki === -1 ? 'clr' : BK_KEYS[ki]; if (!k || L < 0 || L > 2 || x < 0 || y < 0 || x >= SV_MW || y >= SV_MW || (k !== 'clr' && BK[k].sys)) return;
    const rec = { m: mid, x, y, L, k }; st.got.set(start + j, rec); const key = bkey(mid, x, y, L); if (!st.act.has(key)) { st.act.set(key, rec); BLD.dirty = true; } });
  if (st.got.size >= st.total) { const nw = new Map(); for (const q of st.got.values()) nw.set(bkey(mid, q.x, q.y, q.L), q); if (nw.size !== st.act.size || [...nw.keys()].some(k => !st.act.has(k))) { st.act = nw; BLD.dirty = true; } st.got = new Map(); } });
V33_TICKS.push(dt => { SV.remT = (SV.remT || 0) + (dt || 0); if (SV.remT < 2) return; SV.remT = 0; for (const id of [...SV.rem.keys()]) if (![...G.remote.values()].some(r => r.id === id)) { SV.rem.delete(id); BLD.dirty = true; } });
// el mapa grande del panel: en Supervivencia muestra dónde estás
hookAfter('renderMap', (res, B) => { if (!svOn() || !B) return; const w = svWorldPos() || [0, 0], h = G.P.sv.home || [8, 10];
  B.innerHTML = `<div class="frame"><h3>🧭 ${L2('Tu mundo', 'Your world')}</h3><p>${L2('Posición', 'Position')}: X ${Math.round(w[0] / 16)} · Y ${Math.round(w[1] / 16)}</p><p>🛏 ${L2('Reaparición', 'Respawn')}: X ${Math.round(h[0] / 16)} · Y ${Math.round(h[1] / 16)}</p><p class="hint">${L2('El inicio está en X 0 · Y 0. El minimapa muestra lo que tienes cerca.', 'The start is at X 0 · Y 0. The minimap shows what is near you.')}</p></div>`; });
// lesiones y enfermedades se curan con Iris en Albor, que no existe en este modo: aquí no hay
hookBefore('injApply', () => { if (svOn()) return HOOK_SKIP; });
hookBefore('illGet', () => { if (svOn()) return HOOK_SKIP; });
