// ================= 7.50: TORRE DE LOS PORTALES RENOVADA · MAZMORRAS DE VARIOS TRAMOS · SALAS DE MODOS ONLINE =================
// Sergio: «en la torre de los portales hay que mejorar las mazmorras: distintos escenarios en todos los portales, que sean
// mazmorras pero que te pasen a otros escenarios para continuar, cortos, caminos… mazmorras reales»; «en atajos los modos
// online: poner todos esos modos en la torre de portales, distintos escenarios, salas donde ahí estén, un npc para los
// modos»; «en la versión Play Store no sale la torre de portales» (estaba escondida en Atajos › Mazmorras › Ir a la Torre).
// Todo con ganchos (00h_hooks.js) y en las dos ediciones (en Play no sale el NPC de apuestas: Play no tiene apuestas).
//  1) Mazmorras: cada portal es un recorrido de 3 tramos. Los dos primeros son caminos cortos (plano 'camino' de
//     caveLayout) con un escenario distinto cada uno (7 escenarios: cristal, magma, cripta, hongos, hielo, ruinas y
//     raíces, elegidos por portal para que no se repitan). Al final de cada camino hay un portal de paso que se abre al
//     derrotar a sus enemigos (los grupos de los caminos no reaparecen). El tercer tramo es la sala del jefe de siempre
//     (sus planos de la 5.99). Salir por el sur en cualquier tramo te devuelve fuera, como antes. El botín no cambia.
//  2) Vestíbulo de la Torre: en la 7.50 se quitaron los portalitos y se puso suelo de piedra; en la 7.51 Sergio pidió
//     volver al suelo blanco con cuadros y a los portales en la sala: van en dos filas (TW6_SPOTS) para que quepan los 13.
//  3) Tres salas nuevas con puerta en el vestíbulo y un NPC por cada modo de 🌐 Modos online. Hablar con él abre su modo
//     (el mismo botón del menú 🌐, así cualquier cambio del modo vale aquí también).
//  4) Botón 🏛 Torre de los Portales en ▦ Atajos (Combate y Online). La torre se visita a cualquier nivel; cada portal sigue
//     pidiendo su nivel.

// =====================================================================================
// 1) MAZMORRAS DE VARIOS TRAMOS
// =====================================================================================
const DG5_SCN = {
  cristal: [L2('Galería de Cristal', 'Crystal Gallery'), 'DUSK', 'cristal', 'crystal', 'WATER', 0.6],
  magma: [L2('Túnel de Magma', 'Magma Tunnel'), 'ASH', 'volcan', 'lava', 'LAVA', 0.5],
  cripta: [L2('Cripta Olvidada', 'Forgotten Crypt'), 'COBBLE', 'eclipse', 'mine', null, 0.7],
  hongos: [L2('Gruta de los Hongos', 'Mushroom Grotto'), 'MUD', 'pantano', 'mush', 'WATER', 0.62],
  hielo: [L2('Paso Helado', 'Frozen Pass'), 'SNOW', 'picos', 'crystal', null, 0.42],
  ruinas: [L2('Ruinas de Arena', 'Sand Ruins'), 'SAND', 'desierto', 'mine', null, 0.4],
  raices: [L2('Raíces Antiguas', 'Ancient Roots'), 'DIRT', 'bosque', 'mush', 'WATER', 0.58] };
const DG5_K = Object.keys(DG5_SCN), DG5_N = 3;   // 7.51: un tramo más   // caminos antes de la sala del jefe
// escenarios de un portal: dos distintos entre sí y del suelo del jefe, fijos para cada portal
function dg5Scn(D) { const R = new RNG(SEED * 3 + DG.indexOf(D) * 977 + 41), bossF = D[6], ks = DG5_K.filter(k => DG5_SCN[k][1] !== bossF), out = [];
  while (out.length < DG5_N && ks.length) out.push(ks.splice(R.int(0, ks.length - 1), 1)[0]); return out; }
function dg5Def(D, team, i) { const id = 'mz_' + D[0] + (team ? '_eq' : '') + '_t' + (i + 1); if (!CAVES[id]) { const S = DG5_SCN[dg5Scn(D)[i]], L = typeof DG_LAYOUT !== 'undefined' && DG_LAYOUT[D[0]];
    CAVES[id] = { n: D[3] + ' · ' + S[0], reg: S[2], lv: [Math.max(1, D[2] - 4), D[2] + 4], floor: T[S[1]] || T.DIRT, dark: S[5], mobs: D[4], boss: D[5], ores: [], deco: S[3], pool: S[4] ? T[S[4]] : undefined,
      seed: 7100 + D[2] * 7 + i * 131 + (team ? 3 : 0), d: L2('Un camino dentro del portal. Derrota a sus enemigos y cruza el portal del fondo.', 'A path inside the portal. Defeat its enemies and cross the portal at the end.'),
      dg: D[0], team: !!team, layout: 'camino', w: 40, h: 70, stage: i + 1, more: L ? L[3] : 0 };
    if (typeof SYNC_MAPS !== 'undefined') SYNC_MAPS.add(id); } return id; }
// plano 'camino': un sendero que serpentea hacia el norte con tres ensanches (el último, con el portal de paso)
hookAround('caveLayout', (next, M, D, R, carve, start) => {
  if (!D || D.layout !== 'camino') return next(M, D, R, carve, start);
  const w = M.w, h = M.h, ex = start[0], path = (a, b, r) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L * 2); for (let k = 0; k <= n; k++) { const t = k / n; carve(a[0] + (b[0] - a[0]) * t + Math.sin(t * 6.3 + R.f()) * 0.6, a[1] + (b[1] - a[1]) * t, r); } };
  const side = R.f() < 0.5 ? -1 : 1, c1 = [ex + side * R.int(6, 10), h - 20], c2 = [ex - side * R.int(6, 10), h - 40], c3 = [ex + R.int(-3, 3), 9];
  const k1 = [ex + side * 3, h - 13], k2 = [Math.round((c1[0] + c2[0]) / 2), h - 30], k3 = [Math.round((c2[0] + c3[0]) / 2 + side * 4), Math.round((h - 40 + 9) / 2)];
  path(start, k1, 1.7); path(k1, c1, 1.7); path(c1, k2, 1.6); path(k2, c2, 1.6); path(c2, k3, 1.6); path(k3, c3, 1.7);
  carve(c1[0], c1[1], 5); carve(c2[0], c2[1], 5.5); carve(c3[0], c3[1], 5.5); carve(start[0], start[1], 3.5);
  // 7.51: recoveco con un cofre escondido al lado del segundo ensanche
  const alc = [clamp(c2[0] + (c2[0] < ex ? -10 : 10), 5, w - 6), c2[1] - 3]; path(c2, alc, 1.3); carve(alc[0], alc[1], 2.6); M._alc = alc;
  return [start, c1, c2, c3]; });
// en un camino no hay jefe: el último ensanche tiene su grupo y el portal de paso; los grupos no reaparecen
hookAfter('makeCave', (M, id) => { const D = CAVES[id]; if (!M || !D || !D.stage || M._dg5) return; M._dg5 = 1;
  for (const o of M.objs) if (o.xact === 'deep_go' || o.xact === 'deep_chest') { o.hidden = true; M.solidO[M.I(o.tx, o.ty)] = 0; }
  const top = M.bossAt; M.bossAt = null;
  if (top) { const mob = D.mobs[(D.stage + 1) % D.mobs.length]; M.camps.push({ x: top[0], y: top[1] + 2, mob, lv: D.lv[1], n: (MOBS[mob].group || 2) + 2 + (D.more || 0), r: 3, alive: [], dead: [], L: 0 });
    putNear(M, 'tp_granportal', top[0], top[1] - 3, [[-1, 0], [0, 0], [1, 0]], { xact: 'dg_next' }); }
  if (D.team) for (const c of M.camps) c.n += 1;
  for (const c of M.camps) c.once = 1; M.dg5T0 = 0; });
hookAfter('killMob', (_r, m) => { if (m && m.camp && m.camp.once && m.camp.n > 0) m.camp.n--; });
function dg5Left(M) { let n = 0; for (const c of (M && M.camps) || []) n += c.n; return n; }
function dg5Open(M) { return dg5Left(M) === 0 || (M.dg5T0 && G.t - M.dg5T0 > 180); }
XACT.dg_next = [o => { const M = G.map; return dg5Open(M) ? L2('Cruzar al siguiente tramo', 'Cross to the next stretch') : L2('Portal sellado · quedan ', 'Sealed portal · left: ') + dg5Left(M); }, 'run', o => {
  const M = G.map; if (!dg5Open(M)) { toast(L2('El portal está sellado: derrota a los enemigos del camino (quedan ', 'The portal is sealed: defeat the enemies on the path (left: ') + dg5Left(M) + ').', 'warn'); return; }
  const H = HUNT.dg; if (!H) return; dg5Go((H.stage || 0) + 1); }];
function dg5Go(i) { const H = HUNT.dg, P = G.P; if (!H || !P) return; const D = H.D, team = H.team; H.stage = i; let id, M;
  if (i < DG5_N) { id = dg5Def(D, team, i); delete G.maps[id]; delete CAVE_RT[id]; M = makeCave(id); }
  else { id = dgDef(D, team); delete G.maps[id]; delete CAVE_RT[id]; M = makeCave(id); for (const o of M.objs) if (o.xact === 'deep_go' || o.xact === 'deep_chest') { o.hidden = true; M.solidO[M.I(o.tx, o.ty)] = 0; } if (team) for (const c of M.camps) c.n += 1; }
  H.id = id; M.dg5T0 = G.t;
  const sub = (i < DG5_N ? L2('Tramo ', 'Stretch ') + (i + 1) + '/' + (DG5_N + 1) + ' · ' + DG5_SCN[dg5Scn(D)[i]][0] : L2('Sala del jefe', 'Boss room') + ' · ' + (DG5_N + 1) + '/' + (DG5_N + 1)) + ' · ' + (team ? L2('Equipo de 4', 'Team of 4') : L2('En solitario', 'Solo'));
  transition(() => { P.inside = null; setMap(M, M.exit.x * 16 + 8, (M.exit.y - 2) * 16 + 8, 'up'); banner(D[3], sub); sfx(i < DG5_N ? 'quest' : 'boss'); if (team) huntAlliesSpawn(M); }); }
hookBefore('dgEnter', (D, team) => { const P = G.P; if (!P || !D || !dgUnlocked(D)) return;   // sin nivel: el aviso de siempre
  const M0 = G.map; P.dgRet = { m: M0.id, x: P.x, y: P.y, inside: P.inside }; HUNT.dg = { id: null, D, team, t0: Date.now(), stage: 0 }; dg5Go(0); return HOOK_SKIP; });
let dg5T = 0; V33_TICKS.push(dt => { dg5T += dt || 0; if (dg5T < 0.5) return; dg5T = 0; const M = G.map, C = M && CAVES[M.id]; if (!C || !C.stage || M._clr || !G.P) return;
  if (dg5Left(M) === 0) { M._clr = 1; banner(L2('¡Camino despejado!', 'Path cleared!'), L2('El portal del fondo se ha abierto', 'The portal at the end is open')); sfx('questdone'); } });
// remolino del portal de paso (verde abierto, rojo sellado) y su letrero
WORLD_DRAW.push((cx, cy) => { const M = G.map, C = M && CAVES[M.id]; if (!C || !C.stage) return; const open = dg5Open(M);
  for (const o of M.objs) { if (o.xact !== 'dg_next' || o.hidden) continue; const x = o.px - cx, y = o.py - cy - 26;
    for (let k = 0; k < 10; k++) { const a = G.t * (open ? 2.6 : 0.8) + k * 0.63, r = 3 + k * 1.3; ctx.fillStyle = open ? ['#8affc0', '#3ad88a', '#ffffff', '#1a9a5a', '#c8ffe0'][k % 5] : ['#ff4a4a', '#8a1a1a', '#ff8a6a'][k % 3]; ctx.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * 1.7), 2, 2); }
    const s = textSprite(open ? L2('Siguiente tramo', 'Next stretch') : L2('Sellado', 'Sealed') + ' - ' + dg5Left(M), open ? '#c8ffe0' : '#ff9a8a'); ctx.drawImage(s, Math.round(x - s.width / 2), Math.round(y - 44)); } });

// =====================================================================================
// 2) VESTÍBULO Y SUELOS
// =====================================================================================
// 7.51 (Sergio): «que sigan apareciendo los portales en la primera sala y siga siendo blanca con esos cuadros en el suelo».
// Los 13 portales vuelven al vestíbulo: 10 arriba (dejando libres las puertas de las salas) y el resto abajo.
const TW6_SPOTS = [[3, 4], [7, 4], [13, 4], [17, 4], [21, 4], [27, 4], [31, 4], [35, 4], [41, 4], [45, 4], [8, 28], [15, 28], [33, 28], [16, 22], [32, 22]];
hookAfter('makeTower', M => { if (!M || M._v750) return; M._v750 = 1; const old = M.objs.filter(o => o.xact === 'tp_portal');
  for (const o of old) { o.hidden = true; for (const [dx, dy] of o.fp || [[0, 0]]) { const x = o.tx + dx, y = o.ty + dy; if (x >= 0 && y >= 0 && x < M.w && y < M.h) { M.solidO[M.I(x, y)] = 0; if (M.objAt[M.I(x, y)] === o.id) M.objAt[M.I(x, y)] = -1; } } }
  const F = (f, x, y, fp, o) => putNear(M, f, x, y, fp || [[0, 0]], o || {});
  for (const x of [4, 20, 28, 44]) F('tp_estandarte', x, 2); for (const [x, y] of [[8, 8], [40, 8], [8, 26], [40, 22]]) F('tp_brasero', x, y);
  F('board', 27, 27, null, { xact: 'tw_mapa' });
  old.forEach((o, i) => { const s = TW6_SPOTS[i]; if (s) putNear(M, 'tp_portal', s[0], s[1], [[0, 0], [-1, 0], [1, 0]], { xact: 'tp_portal', dgi: o.dgi }); }); });
// [colores de baldosa, junta, alfombra, ribete]
const TW5_FLOOR = { torre_portales: [['#34304a', '#2e2a42'], '#1e1a2c', '#7a1a2e', '#e0b040'], tp_onl_a: [['#3e2428', '#372024'], '#1e1012', '#8a2020', '#ffb040'],
  tp_onl_b: [['#20404a', '#1c3842'], '#0e2026', '#1a4a8a', '#ffe08a'], tp_onl_c: [['#6e4c30', '#66462c'], '#3a2414', '#2a6a3a', '#ffd070'] };
hookAfter('bldDrawFloors', (_r, M, cx, cy) => { const S = M && M.id !== 'torre_portales' && TW5_FLOOR[M.id]; if (!S) return; const ex = M.w >> 1, wood = M.id === 'tp_onl_c';
  const x0 = Math.max(1, Math.floor(cx / 16)), y0 = Math.max(1, Math.floor(cy / 16)), x1 = Math.min(M.w - 2, Math.ceil((cx + VW) / 16)), y1 = Math.min(M.h - 1, Math.ceil((cy + VH) / 16));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = M.I(x, y); if (SOLID_T[M.ter[i]]) continue; const sx = x * 16 - cx, sy = y * 16 - cy, v = (x * 7 + y * 13) % 5;
    ctx.fillStyle = S[0][(x + y) & 1]; ctx.fillRect(sx, sy, 16, 16); ctx.fillStyle = S[1];
    if (wood) { ctx.fillRect(sx, sy + 15, 16, 1); if ((x + (y & 1) * 2) % 4 === 0) ctx.fillRect(sx, sy, 1, 16); ctx.fillStyle = 'rgba(255,220,160,.06)'; ctx.fillRect(sx, sy + 3 + v, 16, 1); }
    else { ctx.fillRect(sx, sy + 15, 16, 1); ctx.fillRect(sx + 15, sy, 1, 16); ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.fillRect(sx, sy, 15, 1); if (v === 0) { ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(sx + 3, sy + 4, 4, 3); } }
    // alfombra: de la entrada al fondo y, en el vestíbulo, hasta las puertas de los lados
    const onC = Math.abs(x - ex) <= 1 && y > 3, onH = M.id === 'torre_portales' && (y === 16 || y === 24) && x > 2 && x < M.w - 3 && Math.abs(x - ex) > 1;
    if (onC || onH) { ctx.fillStyle = S[2]; ctx.fillRect(sx, sy, 16, 16); ctx.fillStyle = S[3]; if (onC && Math.abs(x - ex) === 1) ctx.fillRect(x < ex ? sx + 1 : sx + 14, sy, 1, 16); if (onH) { ctx.fillRect(sx, sy + 1, 16, 1); ctx.fillRect(sx, sy + 14, 16, 1); } } }
  // runas: círculo bajo el mostrador del vestíbulo y centro de cada sala
  const rc = M.id === 'torre_portales' ? [ex * 16 + 8, 13 * 16] : [ex * 16 + 8, (M.h >> 1) * 16 + 8], t = G.t;
  ctx.save(); ctx.strokeStyle = S[3]; ctx.globalAlpha = 0.35 + Math.sin(t * 1.5) * 0.1; ctx.lineWidth = 1;
  for (const r of [34, 26]) { ctx.beginPath(); ctx.ellipse(rc[0] - cx, rc[1] - cy, r, r * 0.55, 0, 0, 7); ctx.stroke(); }
  for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283 + t * 0.2; ctx.fillStyle = S[3]; ctx.fillRect(Math.round(rc[0] - cx + Math.cos(a) * 30), Math.round(rc[1] - cy + Math.sin(a) * 16.5), 2, 2); }
  ctx.restore(); });
XACT.tw_mapa = [L2('Mapa de la Torre', 'Tower map'), 'board', () => { openModal(`<h2>🏛 ${L2('Torre de los Portales', 'Portal Tower')}</h2><div class="pvBody">
  <div class="news good"><b>⛩ ${esc(TPR.tp_antesala.n)}</b> · ${L2('los 13 portales (mazmorras de 3 tramos)', 'the 13 portals (3-stretch dungeons)')}</div>
  <div class="news"><b>🏟 ${esc(TPR.tp_coliseo.n)}</b> · ${L2('torneos de cazadores', 'hunter tournaments')}</div><div class="news"><b>🎯 ${esc(TPR.tp_pruebas.n)}</b> · ${L2('pruebas, examen de rango y misión diaria', 'trials, rank exam and daily quest')}</div>
  ${Object.keys(TW5_ROOMS).map(id => `<div class="news"><b>🌐 ${esc(TPR[id].n)}</b> · ${TW5_MODES.filter(m => m[1] === id && tw5Has(m)).map(m => esc(m[3])).join(', ')}</div>`).join('')}
  <div class="news"><b>💎 ${L2('Torre Infinita', 'Infinite Tower')}</b> · ${L2('el cristal del teletransporte, al sur', 'the teleport crystal, to the south')}</div></div><div class="row"><button class="btn" id="mclose">${L2('Cerrar', 'Close')}</button></div>`, 'party pvmodal'); $('#mclose').onclick = closeModal; }];

// =====================================================================================
// 3) SALAS DE MODOS ONLINE (un NPC por modo)
// =====================================================================================
const TW5_ROOMS = { tp_onl_a: [L2('Sala de Torneos y Guerra', 'Hall of Tournaments and War'), [10, 2]], tp_onl_b: [L2('Sala de Gremios y Encuentros', 'Hall of Guilds and Gatherings'), [38, 2]],
  tp_onl_c: [L2('Sala de Oficios y Festejos', 'Hall of Trades and Feasts'), [45, 24]] };
for (const id in TW5_ROOMS) TPR[id] = { n: TW5_ROOMS[id][0], w: 40, h: 24, fl: TW5_FLOOR[id][0], door: TW5_ROOMS[id][1] };
// [id del NPC, sala, botón del menú 🌐 (data-onl o su emoji), nombre del modo, nombre del NPC, colores]
const TW5_MODES = [
  ['tw5_fac', 'tp_onl_a', 'fac', L2('Guerra de facciones', 'Faction war'), L2('Comandante Arel', 'Commander Arel'), ['#3a0a0a', '#6a1414', '#9a2020', '#c83a3a', '#f07a6a']],
  ['tw5_terr', 'tp_onl_a', 'terr', L2('Territorios', 'Territories'), L2('Cartógrafa Vela', 'Cartographer Vela'), ['#2a2a0a', '#4a4a14', '#6a6a20', '#9a9a3a', '#d0d070']],
  ['tw5_tt', 'tp_onl_a', 'tt', L2('Torneo de formas', 'Forms tournament'), L2('Juez Orfeo', 'Judge Orfeo'), ['#1a0a3a', '#2e146a', '#4a2a9a', '#7a5ac8', '#b8a0f0']],
  ['tw5_wb', 'tp_onl_a', 'wb', L2('Ranking del Coloso', 'Colossus ranking'), L2('Vigía Brom', 'Lookout Brom'), ['#0a1a2a', '#14304a', '#1e4a6a', '#3a7aa0', '#7ab8e0']],
  ['tw5_prey', 'tp_onl_a', 'prey', L2('Cazar a la presa', 'Hunt the prey'), L2('Rastreadora Nya', 'Tracker Nya'), ['#1a1206', '#3a2a10', '#5a4220', '#8a6a3a', '#c8a06a']],
  ['tw5_drag', 'tp_onl_a', '🐉', L2('Torneo de dragones', 'Dragon tournament'), L2('Domadora Ignia', 'Tamer Ignia'), ['#2a0a00', '#5a1a04', '#8a3a0a', '#c86a1a', '#ffb050']],
  ['tw5_bet', 'tp_onl_a', 'bet', L2('Apuestas del Coliseo', 'Coliseum bets'), L2('Corredor Gael', 'Bookie Gael'), ['#3a2a0a', '#5a4214', '#7a5a1e', '#9a7a2a', '#c8a040'], 1],
  ['tw5_clan', 'tp_onl_b', 'clan', L2('Gremios', 'Guilds'), L2('Maestra Ilse', 'Master Ilse'), ['#0a1a3a', '#14285a', '#1e3a7a', '#2a4e9a', '#6a8ad0']],
  ['tw5_mail', 'tp_onl_b', 'mail', L2('Correo', 'Mail'), L2('Cartero Pim', 'Postman Pim'), ['#3a1a0a', '#6a2a10', '#9a4a1a', '#c87a3a', '#f0b070']],
  ['tw5_isl', 'tp_onl_b', 'isl', L2('Isla flotante', 'Floating island'), L2('Aeronauta Cielo', 'Aeronaut Cielo'), ['#0a2a3a', '#145a6a', '#1e8a9a', '#4ac0c8', '#a0f0f0']],
  ['tw5_mus', 'tp_onl_b', 'mus', L2('Museos', 'Museums'), L2('Curadora Elba', 'Curator Elba'), ['#2a1a2a', '#4a2e4a', '#6a426a', '#9a6a9a', '#d0a8d0']],
  ['tw5_bot', 'tp_onl_b', '🍾', L2('Cartas en botella', 'Letters in a bottle'), L2('Marinera Ola', 'Sailor Ola'), ['#0a1a2a', '#123a5a', '#1a5a8a', '#3a8ac0', '#8ac8f0']],
  ['tw5_tap', 'tp_onl_b', '🧵', L2('Tapices', 'Tapestries'), L2('Tejedora Hila', 'Weaver Hila'), ['#2a0a1a', '#5a1434', '#8a1e50', '#c03a7a', '#f08ab8']],
  ['tw5_lin', 'tp_onl_b', '🏮', L2('Linternas de deseos', 'Wish lanterns'), L2('Farolera Lumi', 'Lamplighter Lumi'), ['#3a1a00', '#7a3a04', '#c8600a', '#ff9a2a', '#ffe08a']],
  ['tw5_tea', 'tp_onl_b', '🎭', L2('Teatro en vivo', 'Live theatre'), L2('Director Telón', 'Director Telón'), ['#2a0a0a', '#5a1010', '#8a1a1a', '#b83030', '#e88080']],
  ['tw5_fest', 'tp_onl_c', 'fest', L2('Festival en vivo', 'Live festival'), L2('Festera Pepa', 'Reveller Pepa'), ['#3a0a2a', '#6a1450', '#9a1e7a', '#c84aa8', '#f0a0e0']],
  ['tw5_coc', 'tp_onl_c', '🍳', L2('Duelo de cocina', 'Cooking duel'), L2('Chef Romero', 'Chef Romero'), ['#3a3a3a', '#6a6a6a', '#a0a0a0', '#d0d0d0', '#ffffff']],
  ['tw5_are', 'tp_onl_c', '🏖', L2('Esculturas de arena', 'Sand sculptures'), L2('Escultor Duna', 'Sculptor Duna'), ['#3a2a0a', '#6a5020', '#9a7a3a', '#c8a860', '#f0d8a0']],
  ['tw5_rest', 'tp_onl_c', 'rest', L2('Restaurante', 'Restaurant'), L2('Mesera Lía', 'Waitress Lía'), ['#0a2a1a', '#145a34', '#1e8a4e', '#3ab86a', '#8ae8a8']],
  ['tw5_cv', 'tp_onl_c', 'cv', L2('Caravanas y bandidos', 'Caravans and bandits'), L2('Caravanero Said', 'Caravaneer Said'), ['#2a1a0a', '#4a3414', '#6a4e20', '#9a7a3a', '#d0b070']],
  ['tw5_rel', 'tp_onl_c', '🏇', L2('Jinetes del correo', 'Mail riders'), L2('Jinete Brisa', 'Rider Brisa'), ['#1a2a0a', '#304a14', '#4a6a20', '#7a9a3a', '#b8d070']],
  ['tw5_pue', 'tp_onl_c', '🌉', L2('Puentes entre islas', 'Bridges between islands'), L2('Constructor Tablón', 'Builder Tablón'), ['#1a1a2a', '#2a2a4a', '#3e3e6a', '#6a6a9a', '#a8a8d0']]];
const TW5_BY = {}; for (const m of TW5_MODES) TW5_BY[m[0]] = m;
function tw5Has(m) { return !(m[6] && typeof PLAY_EDITION !== 'undefined' && PLAY_EDITION); }   // apuestas: solo en el APK original
{ const hs = Object.keys(HAIRS), outf = ['guard', 'robe', 'tunic', 'rogue', 'dress', 'sailor', 'smith', 'apron'];
  TW5_MODES.forEach((m, i) => { const f = i % 2 === 1, o = outf[(i * 3) % outf.length];
    NPCS[m[0]] = { n: m[4], title: m[3], look: LK({ hair: HAIRS[hs[(i * 5 + 2) % hs.length]], hairStyle: f ? 'long' : 'short', outfit: f && o === 'guard' ? 'dress' : o, main: P5(m[5]), sec: P5(['#c8c8d8', '#e0e0ec', '#f0f0f8', '#ffffff', '#ffffff']) }),
      lines: [L2('Aquí se juega ', 'Here you play ') + m[3] + L2(' con jugadores de todo el mundo. ¿Te apuntas?', ' with players from all over the world. Join in?')] }; }); }
// abre el modo con el mismo botón del menú 🌐 (data-onl o, si no tiene, su emoji)
function tw5Go(m) { try { onlOpen(); } catch (e) { return; } const btn = [...document.querySelectorAll('#modal button')].find(b => b.dataset.onl === m[2] || (!b.dataset.onl && b.id !== 'onlX' && b.textContent.trim().startsWith(m[2])));
  if (btn) btn.click(); else { closeModal(); toast(L2('Este modo no está disponible ahora.', 'This mode is not available right now.'), 'warn'); } }
DLG_HOOKS.push((npc, opts) => { const m = npc && TW5_BY[npc.id]; if (m) opts.unshift({ label: '▶ ' + m[3], icon: ['star', '#ffd040'], fn: () => { closeDialog(); tw5Go(m); } }); });
hookAfter('tprMake', (M, id) => { if (!M || !TW5_ROOMS[id] || M._v750) return; M._v750 = 1; const ex = M.w >> 1, list = TW5_MODES.filter(m => m[1] === id && tw5Has(m)), F = (f, x, y, fp, o) => putNear(M, f, x, y, fp || [[0, 0]], o || {});
  // los NPC en hornacinas: fila del fondo y dos filas a los lados, cada uno con su estandarte
  const spots = [[6, 5], [13, 5], [26, 5], [33, 5], [5, 11], [34, 11], [5, 17], [34, 17]];
  list.forEach((m, k) => { const [x, y] = spots[k]; F('tp_estandarte', x + (x < ex ? -1 : 1), y - 1); spawnNPC(m[0], x * 16 + 8, y * 16 + 8, id, { face: y === 5 ? 'down' : x < ex ? 'right' : 'left' }); });
  for (const [x, y] of [[3, 3], [M.w - 4, 3], [3, M.h - 4], [M.w - 4, M.h - 4]]) F('tp_brasero', x, y);
  if (id === 'tp_onl_a') { F('tp_estatua', ex - 4, 10); F('tp_estatua', ex + 4, 10); for (const x of [ex - 6, ex + 6]) F('tp_pilar', x, 15); }
  if (id === 'tp_onl_b') { F('board', ex, 3); for (const [x, y] of [[ex - 5, 14], [ex + 5, 14]]) addObj(M, 'bench', x, y); for (const [x, y] of [[ex - 7, 9], [ex + 7, 9]]) F('plant', x, y); }
  if (id === 'tp_onl_c') { F('counter', ex, 4, [[-2, 0], [-1, 0], [0, 0], [1, 0]]); for (const [x, y] of [[ex - 7, 13], [ex + 7, 13], [ex - 6, 16]]) addObj(M, 'barrel', x, y); for (const [x, y] of [[ex + 6, 16], [ex - 8, 9]]) addObj(M, 'crate', x, y); } });
// letrero sobre cada NPC: el modo que lleva
WORLD_DRAW.push((cx, cy) => { const M = G.map; if (!M || !TW5_ROOMS[M.id]) return; for (const e of G.ents) { const m = e.type === 'npc' && e.map === M.id && TW5_BY[e.id]; if (!m || e.hidden) continue;
  const s = textSprite(m[3], '#ffe8a0'); ctx.drawImage(s, Math.round(e.x - cx - s.width / 2), Math.round(e.y - cy - 54)); } });

// =====================================================================================
// 4) BOTÓN 🏛 EN ATAJOS
// =====================================================================================
function tw5Btn() { const P = G.P, M = G.map; if (!P || !M) return; if (M.tower) { toast(L2('Ya estás en la Torre de los Portales.', 'You are already in the Portal Tower.'), 'info'); return; }
  if (M.tw2 || (CAVES[M.id] && CAVES[M.id].dg) || M.ti) { toast(L2('Sal primero de esta sala o mazmorra.', 'Leave this room or dungeon first.'), 'warn'); return; } closeModal && !$('#modal').hidden && closeModal(); tpGo(); }
V33_TICKS.push(() => { const row = $('#tr .trbtns'); if (!row || !G.P || $('#bTower')) return; const b = document.createElement('button'); b.className = 'mini'; b.id = 'bTower'; b.title = L2('Torre de los Portales', 'Portal Tower'); b.setAttribute('aria-label', b.title); b.textContent = '🏛'; b.onclick = () => { sfx('ui'); tw5Btn(); };
  const dg = $('#dgBtn'); if (dg && dg.parentNode === row) row.insertBefore(b, dg.nextSibling); else row.insertBefore(b, row.firstChild); });
if (typeof TR_TABS !== 'undefined') for (const t of TR_TABS) if ((t[0] === 'fight' || t[0] === 'social') && Array.isArray(t[3]) && !t[3].includes('bTower')) t[3].push('bTower');

// ---------- Lupa ----------
if (typeof GSIS !== 'undefined') GSIS.unshift(['v750torre', '🏛 ' + L2('Torre de los Portales (7.50)', 'Portal Tower (7.50)'), () => [
  L2('▦ Atajos › 🏛 te lleva a la Torre de los Portales a cualquier nivel (cada portal sigue pidiendo su nivel).', '▦ Shortcuts › 🏛 takes you to the Portal Tower at any level (each portal still needs its level).'),
  L2('Mazmorras de 3 tramos: dos caminos con escenarios distintos (cristal, magma, cripta, hongos, hielo, ruinas o raíces) y la sala del jefe. El portal del fondo de cada camino se abre al derrotar a sus enemigos.', '3-stretch dungeons: two paths with different scenery (crystal, magma, crypt, mushrooms, ice, ruins or roots) and the boss room. The portal at the end of each path opens when you defeat its enemies.'),
  L2('Tres salas nuevas con los modos online, un NPC por modo: Torneos y Guerra, Gremios y Encuentros, Oficios y Festejos. El tablón del vestíbulo tiene el mapa de la torre.', 'Three new halls with the online modes, one NPC per mode: Tournaments and War, Guilds and Gatherings, Trades and Feasts. The lobby board has the tower map.')], () => null]);
