// ================= v7.63: SUPERVIVENCIA 4 — PALAS, SUBSUELO Y EL INFRAMUNDO (las dos ediciones, solo ganchos) =================
// Todo pasa solo con un personaje de Supervivencia (svOn()); el modo Normal no cambia.
//  - Palas (madera, piedra, hierro, oro, diamante e ignita) que se equipan en la casilla 🧱: delante de ti cavan un hoyo
//    (⬇ Bajar) que lleva a la capa de abajo; abajo sale una escalera (⬆ Subir). Cada capa pide una pala mejor.
//  - Capas (SV.lay, ver v758b): 0 superficie, 1 Subsuelo, 2 Cavernas, 3 Abismo, 9 Inframundo. Mismas regiones y coordenadas
//    que la superficie, así que también son infinitas. Roca maciza con cuevas y túneles hechos con la semilla.
//  - Bajo tierra la pala (o el pico ⛏) abre túneles en la roca: da piedra, carbón y a veces mineral. Lo cavado se guarda
//    por región en P.sv.cv (índices de la casilla del núcleo en base 36, 3 letras cada uno).
//  - Minerales nuevos: diamante en vetas (Cavernas y Abismo), cuarzo ígneo e ignita en el Inframundo. Con ellos, palas,
//    picos, hachas, armas y armaduras de ignita, pociones y bloques.
//  - Monstruos que solo salen aquí (reg 'svcueva'/'svinfra', svOnly): murciélagos, slimes, arañas, esqueletos, gólems, ecos,
//    el hongo bomba de dos patas que explota (también de noche en la superficie), almas ígneas que escupen fuego,
//    esqueletos negros y trasgos de brasa que cambian cosas por Mineral de oro.
//  - El guía Nilo explica las capas, las palas y dónde está cada monstruo y de qué nivel (en los 7 idiomas).
const SV4 = { fx: {}, dig: null, cvs: new Map(), cvP: null, cvWarn: 0, fresT: 0, tradeT: 0, mobT: 0 };
const SV4_ORD = [0, 1, 2, 3, 9];
const svLayDown = L => L === 0 ? 1 : L === 1 ? 2 : L === 2 ? 3 : L === 3 ? 9 : -1;
const svLayUp = L => L >= 9 ? 3 : Math.max(0, L - 1);
const SV4_LD = {
  1: { n: () => L2('Subsuelo', 'Underground'), floor: T.DIRT, wall: T.MUD, reg: 'colinas', open: 0.585, tun: 0.03, ores: [[1, 5], [2, 4], [3, 2]], dia: 0, deco: 'mush', ov: ['#2e241c', '#7a5e40'], need: 1, dep: -1 },
  2: { n: () => L2('Cavernas', 'Caverns'), floor: T.MUD, wall: T.ASH, reg: 'picos', open: 0.585, tun: 0.028, ores: [[3, 3], [4, 4], [5, 2], [6, 1]], dia: 0.035, deco: 'mush', ov: ['#22222a', '#5e5648'], need: 2, dep: -2 },
  3: { n: () => L2('Abismo', 'Abyss'), floor: T.DUSK, wall: T.ASH, reg: 'cristal', open: 0.585, tun: 0.026, ores: [[6, 3], [7, 3], [8, 2], [9, 2], [10, 1], [11, 1]], dia: 0.07, deco: 'crystal', ov: ['#16122a', '#5a4a7a'], need: 3, dep: -3 },
  9: { n: () => L2('Inframundo', 'Underworld'), floor: T.ASH, wall: T.DUSK, reg: 'nhar', open: 0.55, tun: 0.04, ores: [[27, 5], [28, 2], [4, 2]], dia: 0.02, deco: 'infra', ov: ['#200a08', '#6a3a2a'], need: 4, dep: -4 } };
function svLayName(L) { return SV4_LD[L] ? SV4_LD[L].n() : L2('Superficie', 'Surface'); }
const svLayTag = L => !L ? '☀ ' + L2('Superficie', 'Surface') : (L >= 9 ? '🔥 ' : '⬇ ') + SV4_LD[L].n() + ' (' + SV4_LD[L].dep + ')';

// ---------- iconos propios ----------
const SV4_ICO = {};
function svIco4(id) { const d = SV4_ICO[id], p = new Pix(16, 16); if (!d) return p; const [sh, cols] = d, c = cols.map(h => C(h)), W = WOOD;
  switch (sh) {
    case 'shovel': p.line(3, 13, 9, 7, W[3]); p.line(4, 13, 10, 7, W[1]); p.rect(2, 13, 3, 2, W[4]); p.poly([[9, 4], [12, 1], [15, 4], [12, 7]], c[1]); p.line(12, 1, 15, 4, c[2]); p.line(9, 4, 12, 7, c[0]); break;
    case 'pick': p.line(4, 14, 11, 5, W[3]); p.line(5, 14, 12, 5, W[1]); p.line(4, 4, 8, 2, c[1]); p.line(8, 2, 12, 2, c[1]); p.line(12, 2, 14, 6, c[1]); p.line(13, 6, 14, 9, c[0]); p.line(5, 5, 9, 3, c[2]); p.set(3, 5, c[0]); break;
    case 'axe': p.line(4, 14, 11, 4, W[3]); p.line(5, 14, 12, 4, W[1]); p.ell(12, 5, 3, 4, c[1]); p.line(14, 2, 15, 7, c[2]); p.set(10, 4, c[0]); break;
    case 'gem': p.poly([[8, 1], [14, 6], [8, 15], [2, 6]], c[1]); p.poly([[8, 1], [11, 6], [8, 15], [5, 6]], c[2]); p.hl(3, 6, 10, c[0]); p.set(7, 3, C('#ffffff')); break;
    case 'ore': p.ball(8, 9, 6, 5, [c[0], STONEP[2], STONEP[3], STONEP[4]]); for (const [x, y] of [[5, 7], [9, 6], [11, 10], [6, 11], [8, 9]]) { p.set(x, y, c[1]); p.set(x + 1, y, c[2]); } break;
    case 'ingot': p.poly([[2, 11], [5, 6], [14, 6], [11, 11]], c[1]); p.hl(5, 6, 9, c[2]); p.poly([[2, 11], [11, 11], [11, 13], [2, 13]], c[0]); p.line(6, 8, 10, 8, c[2]); break;
    case 'tear': p.ell(8, 10, 4, 4, c[1]); p.poly([[8, 2], [11, 8], [5, 8]], c[1]); p.ell(7, 9, 1, 2, c[2]); p.set(9, 12, c[0]); break;
    case 'cream': p.ball(8, 9, 5, 5, [c[0], c[1], c[2], c[2]]); p.set(6, 7, C('#ffffff')); p.set(10, 11, c[0]); break;
    case 'potion': p.rect(7, 1, 2, 3, C('#c8b890')); p.ell(8, 10, 5, 5, C('#d8e4ec')); p.ell(8, 11, 4, 3, c[1]); p.set(7, 10, c[2]); p.set(6, 8, C('#ffffff')); break; }
  p.outline(OUTL); return p; }
hookAround('genIcon', (next, spec) => spec && spec[0] === 'sv4' ? svIco4(spec[1]) : next(spec));

// ---------- minerales nuevos (vetas propias: 26 diamante, 27 cuarzo ígneo, 28 ignita) ----------
ORE[26] = ['#1a6a8a', '#6ae8ff', '#ffffff']; ORE[27] = ['#8a3a1a', '#ff9a6a', '#ffe8d0']; ORE[28] = ['#3a0806', '#ff4a14', '#ffd040'];
const SV4_ORE = { 26: ['diamante', 3, 14], 27: ['sv_cuarzo', 3, 12], 28: ['sv_ignita', 5, 18] };   // objeto, potencia de pico, golpes
const SV4_ITEMS = [
  ['sv_cuarzo', 'Cuarzo ígneo', 'Igneous quartz', 'mat', ['gem', ['#7a2a14', '#ff8a5a', '#ffe0c8']], { d: L2('Cristal del Inframundo. Sirve para bloques, lámparas y el equipo de ignita.', 'Crystal from the Underworld. Used for blocks, lamps and emberite gear.') }],
  ['sv_ignita', 'Mineral de ignita', 'Emberite ore', 'mat', ['ore', ['#3a0806', '#ff4a14', '#ffd040']], { d: L2('El mineral más duro del Inframundo: hace falta un pico de potencia 5. En el fuego, con carbón, da lingotes.', 'The hardest ore in the Underworld: it needs a power 5 pickaxe. At the fire, with charcoal, it makes ingots.') }],
  ['sv_lingote_ig', 'Lingote de ignita', 'Emberite ingot', 'mat', ['ingot', ['#5a0a06', '#e84a14', '#ffc040']], {}],
  ['sv_lagrima', 'Lágrima ígnea', 'Fire tear', 'mat', ['tear', ['#8a3a1a', '#ffb07a', '#fff4e0']], { d: L2('La sueltan las almas ígneas del Inframundo.', 'Dropped by the Underworld fire wisps.') }],
  ['sv_crema', 'Crema de magma', 'Magma cream', 'mat', ['cream', ['#6a1a06', '#e8601a', '#ffd040']], { d: L2('La sueltan los slimes de magma. Sirve para la poción de brasa.', 'Dropped by magma slimes. Used for the ember potion.') }],
  ['sv_pocion_brasa', 'Poción de brasa', 'Ember potion', 'cons', ['potion', ['#7a1a06', '#ff6a1a', '#ffd040']], { svFx: 'fres', d: L2('Durante 3 minutos no te quemas y el fuego te hace menos daño.', 'For 3 minutes you do not burn and fire hurts you less.') }],
  ['sv_pocion_lag', 'Poción de lágrima', 'Tear potion', 'cons', ['potion', ['#7a3a1a', '#ffb07a', '#ffffff']], { svHp: 0.6, d: L2('Cura más de la mitad de tu vida.', 'Heals more than half your health.') }]];
for (const [id, es, en, t, ic, x] of SV4_ITEMS) { SV4_ICO[id] = ic; it(id, Object.assign({ n: L2(es, en), t, stack: true, tier: 1, price: 4, icon: ['sv4', id], svOnly: 1 }, x)); }
// palas: [id, es, en, potencia (capa a la que llega), rapidez, coste, colores]
const SV4_PALAS = [
  ['sv_pala1', 'Pala de madera', 'Wooden shovel', 1, 1, [['sv_tablon', 3], ['log', 1]], ['#5a3a1a', '#a0703e', '#d0a060']],
  ['sv_pala2', 'Pala de piedra', 'Stone shovel', 2, 1.3, [['piedra', 3], ['sv_tablon', 2]], ['#3a3a44', '#8e8e9a', '#c0c0cc']],
  ['sv_pala3', 'Pala de hierro', 'Iron shovel', 3, 1.7, [['ore2', 3], ['sv_tablon', 2]], ['#3a3e48', '#a4a8b4', '#eef0f6']],
  ['sv_pala4', 'Pala de oro', 'Gold shovel', 3, 2.7, [['ore4', 3], ['sv_tablon', 2]], ['#7a4a08', '#f0c030', '#fff4b0']],
  ['sv_pala5', 'Pala de diamante', 'Diamond shovel', 4, 2.4, [['diamante', 2], ['ore2', 2], ['sv_tablon', 2]], ['#1a6a8a', '#6ae8ff', '#ffffff']],
  ['sv_pala6', 'Pala de ignita', 'Emberite shovel', 4, 3.4, [['sv_lingote_ig', 2], ['diamante', 1]], ['#5a0a06', '#ff5a1a', '#ffd040']]];
for (const [id, es, en, pw, spd, , col] of SV4_PALAS) { SV4_ICO[id] = ['shovel', col]; it(id, { n: L2(es, en), t: 'tool', tool: 'excavacion', power: pw, svDig: pw, svSpd: spd, lv: 1, price: 0, icon: ['sv4', id], svOnly: 1, rar: pw >= 4 ? 3 : pw >= 3 ? 2 : 1 }); }
const SV4_TOOLS = [['sv_pico_dia', 'Pico de diamante', 'Diamond pickaxe', 'mineria', 5, 'pick', [['diamante', 3], ['sv_tablon', 2]], ['#1a6a8a', '#6ae8ff', '#ffffff']],
  ['sv_hacha_dia', 'Hacha de diamante', 'Diamond axe', 'tala', 5, 'axe', [['diamante', 3], ['sv_tablon', 2]], ['#1a6a8a', '#6ae8ff', '#ffffff']],
  ['sv_pico_ig', 'Pico de ignita', 'Emberite pickaxe', 'mineria', 7, 'pick', [['sv_lingote_ig', 3], ['diamante', 1]], ['#5a0a06', '#ff5a1a', '#ffd040']],
  ['sv_hacha_ig', 'Hacha de ignita', 'Emberite axe', 'tala', 7, 'axe', [['sv_lingote_ig', 3], ['diamante', 1]], ['#5a0a06', '#ff5a1a', '#ffd040']]];
for (const [id, es, en, tool, pw, sh, , col] of SV4_TOOLS) { SV4_ICO[id] = [sh, col]; it(id, { n: L2(es, en), t: 'tool', tool, power: pw, lv: 1, price: 0, icon: ['sv4', id], svOnly: 1, rar: 3 }); }
// equipo de ignita: se ve como el Dracónico (aspecto del nivel 10) y tiene la fuerza del Celestial
const SV4_WN = { guerrero: ['Espada de ignita', 'Emberite sword'], mago: ['Báculo de ignita', 'Emberite staff'], arquero: ['Arco de ignita', 'Emberite bow'], asesino: ['Dagas de ignita', 'Emberite daggers'], bardo: ['Laúd de ignita', 'Emberite lute'], invocador: ['Guadaña de ignita', 'Emberite scythe'] };
const SV4_GEAR = [];
for (const c in SV4_WN) { const v = ITEMS['w_' + c + '_10'], s = ITEMS['w_' + c + '_13']; if (!v || !s) continue; const id = 'sv_w_' + c;
  it(id, Object.assign({}, v, { id, n: L2(SV4_WN[c][0], SV4_WN[c][1]), atk: s.atk, crit: s.crit, mpB: s.mpB, lv: 60, price: 0, rar: 4, svOnly: 1 })); SV4_GEAR.push([id, [['sv_lingote_ig', 4], ['sv_cuarzo', 2]]]); }
const SV4_AN = { head: ['h', 'Casco de ignita', 'Emberite helmet', 5], body: ['b', 'Peto de ignita', 'Emberite chestplate', 8], legs: ['l', 'Grebas de ignita', 'Emberite greaves', 7], feet: ['f', 'Botas de ignita', 'Emberite boots', 4] };
for (const slot in SV4_AN) { const [k, es, en, n] = SV4_AN[slot], v = ITEMS[k + '_10'], s = ITEMS[k + '_13']; if (!v || !s) continue; const id = 'sv_' + k + '_ig';
  it(id, Object.assign({}, v, { id, n: L2(es, en), def: s.def, hpB: s.hpB, spdB: s.spdB, lv: 60, price: 0, rar: 4, svOnly: 1, icon: ['ap_gear', id] })); for (const cl of AP_CLASSES) UI_ICONS.push('ap_gear:' + id + ':' + cl);
  SV4_GEAR.push([id, [['sv_lingote_ig', n], ['sv_cuarzo', Math.ceil(n / 2)]]]); }
// recetas: [objeto, cantidad, ingredientes, dónde] (las hace svRcpMake de la 7.61)
const SV4_RCP = [['sv_lingote_ig', 1, [['sv_ignita', 2], ['sv_carbon', 1]], 'fire']]
  .concat(SV4_PALAS.map(p => [p[0], 1, p[5], 'bench']), SV4_TOOLS.map(t => [t[0], 1, t[6], 'bench']), SV4_GEAR.map(([id, c]) => [id, 1, c, 'bench']),
    [['sv_pocion_brasa', 1, [['sv_crema', 1], ['sv_agua', 1], ['@hierba', 1]], 'fire'], ['sv_pocion_lag', 1, [['sv_lagrima', 1], ['sv_agua', 1]], 'fire']]);
// bloques del Inframundo
BK.fl_cuarzo = { n: L2('Suelo de cuarzo ígneo', 'Igneous quartz floor'), L: 0, cost: [['sv_cuarzo', 2]], tool: 'mineria', tier: 1, cat: 'x', svCat: 'suelo', svOnly: 1, svP5: ['#6a2a1a', '#b85a3a', '#e08a5a', '#ffd0b0'], svPat: 'marble' };
BK_KEYS.push('fl_cuarzo'); it('bk_fl_cuarzo', { n: BK.fl_cuarzo.n, t: 'mat', bk: 'fl_cuarzo', stack: true, tier: 1, price: 5, icon: ['bk', 'fl_cuarzo'], svOnly: 1 });
XSPR.sv4_lign = () => ({ c: xPix(12, 22, p => { const q = pal(['#6a2a14', '#c85a2a', '#ff9a5a', '#ffe0c0']); p.rect(3, 17, 6, 4, SS5[1]); p.hl(3, 17, 6, SS5[3]); p.poly([[6, 1], [10, 9], [6, 17], [2, 9]], q[1]); p.poly([[6, 1], [8, 9], [6, 17], [4, 9]], q[2]); p.vl(6, 4, 9, q[3]); }), ax: 6, ay: 20 });
svBkAdd('sv_lign', { n: L2('Lámpara ígnea', 'Igneous lamp'), f: 'sv4_lign', cost: [['sv_cuarzo', 2], ['sv_carbon', 1]], tool: 'mineria', svCat: 'deco' });
SV3_LIGHT.sv4_lign = [12, 62, 'rgba(255,140,70,0.55)']; SV3_LIGHTF.add('sv4_lign');
// hoyo y escalera (los pone el juego al cavar; no se fabrican ni se rompen)
XSPR.sv4_hoyo = () => ({ c: xPix(18, 14, p => { const D = pal(['#1a120a', '#3a2814', '#5a4024', '#7a5a34']); p.ell(9, 7, 8, 5, D[2]); p.ell(9, 7, 7, 4, D[1]); p.ell(9, 8, 5, 3, C('#06040a')); p.hl(4, 3, 10, D[3]);
  for (const x of [6, 11]) p.vl(x, 5, 6, WOOD[2]); for (let y = 6; y < 11; y += 2) p.hl(6, y, 6, WOOD[3]); }), ax: 9, ay: 11 });
XSPR.sv4_escala = () => ({ c: xPix(14, 30, p => { p.ell(7, 3, 6, 3, C('#06040a')); p.ell(7, 3, 6, 3, C('#06040a')); for (const x of [3, 10]) { p.rect(x, 2, 2, 27, WOOD[2]); p.vl(x, 2, 27, WOOD[4]); } for (let y = 6; y < 29; y += 4) p.hl(4, y, 7, WOOD[3]); }), ax: 7, ay: 28 });
for (const [k, f, es, en] of [['sv_hoyo', 'sv4_hoyo', 'Hoyo', 'Hole'], ['sv_escala', 'sv4_escala', 'Escalera', 'Ladder']]) { BK[k] = { n: L2(es, en), L: 1, f, fp: [[0, 0]], cost: [], tier: 1, cat: 'x', svCat: 'x', svOnly: 1, sys: 1 }; BK_KEYS.push(k); }
SV3_USE.sv4_hoyo = [() => '⬇ ' + L2('Bajar', 'Go down'), o => svLayGo(o, true)];
SV3_USE.sv4_escala = [() => '⬆ ' + L2('Subir', 'Climb up'), o => svLayGo(o, false)];

// ---------- monstruos que solo salen bajo tierra ----------
BATPAL.sv_ceniza = [['#1a0a06', '#3a1a10', '#5a2a1a', '#8a4a2a'], '#ffd040'];
{ const dk = pal(['#08080a', '#18181e', '#2a2a32', '#44444e']); HLOOKS.sv_esqn = Object.assign({}, HLOOKS.esqueleto, { skin: dk, skull: dk, eyes: 'brillo', weapon: { k: 'sword', tier: 10 } }); }
HLOOKS.sv_esqc = Object.assign({}, HLOOKS.esqueleto, { weapon: { k: 'bow', tier: 4 } });
HLOOKS.sv_trasb = Object.assign({}, HLOOKS.goblin, { skin: pal(['#4a1a0a', '#8a3416', '#b8562a', '#e08a4a']), eyes: 'dorado', cloth: pal(['#4a3008', '#7a5410', '#b88a1a', '#e8c040', '#fff0a0']), weapon: { k: 'club', tier: 6 } });
const SV4_M = { // id: [es, en, arte, vida, ataque, defensa, rapidez, ia, botín, extra]
  sv_murcielago: ['Murciélago de grieta', 'Crevice bat', ['bat', 'cueva'], 0.8, 1.0, 0.8, 78, 'aggro', [['ala', 0.3]], { fly: 1 }],
  sv_slimec: ['Slime de cueva', 'Cave slime', ['slime', 'gema'], 1.1, 0.9, 1.1, 40, 'aggro', [['gel', 0.4]], {}],
  sv_aranac: ['Araña de grieta', 'Crevice spider', ['spider', 'cueva'], 1.0, 1.1, 0.9, 62, 'aggro', [['seda', 0.4]], { poison: 1, group: 2 }],
  sv_hongob: ['Hongo bomba', 'Bomb mushroom', ['svbomb'], 0.7, 0.6, 0.6, 50, 'aggro', [['sv_polvora', 0.7]], { svBomb: 1 }],
  sv_esqc: ['Esqueleto de las grutas', 'Grotto skeleton', ['hum', 'sv_esqc'], 1.0, 1.2, 1.0, 44, 'ranged', [['hueso', 0.5], ['sv_polvora', 0.2]], {}],
  sv_minero: ['Minero perdido', 'Lost miner', ['ghost', 'minero'], 1.0, 1.2, 0.9, 50, 'ranged', [['ecto', 0.4], ['ore5', 0.08]], {}],
  sv_golemc: ['Gólem de roca', 'Rock golem', ['hum', 'golem'], 2.0, 1.3, 1.8, 34, 'aggro', [['nucleo', 0.3], ['ore3', 0.3]], {}],
  sv_eco: ['Eco de la grieta', 'Crevice echo', ['ghost', 'abismo'], 1.1, 1.4, 1.1, 52, 'ranged', [['polvoestelar', 0.3], ['diamante', 0.03]], {}],
  sv_aranab: ['Araña abisal', 'Abyss spider', ['spider', 'abismo'], 1.2, 1.4, 1.2, 64, 'aggro', [['seda', 0.4]], { poison: 1, group: 2 }],
  sv_medusa: ['Alma ígnea', 'Fire wisp', ['ghost', 'fuego'], 1.0, 1.5, 0.9, 40, 'ranged', [['sv_lagrima', 0.4]], { fly: 1, burn: 1 }],
  sv_esqnegro: ['Esqueleto negro', 'Black skeleton', ['hum', 'sv_esqn'], 1.5, 1.7, 1.5, 54, 'aggro', [['hueso', 0.5], ['sv_carbon', 0.4], ['sv_ignita', 0.05]], { group: 2 }],
  sv_trasgob: ['Trasgo de brasa', 'Ember goblin', ['hum', 'sv_trasb'], 1.3, 1.3, 1.3, 50, 'passive', [['sv_cuarzo', 0.5]], { svTrade: 1, group: 3 }],
  sv_slimem: ['Slime de magma', 'Magma slime', ['slime', 'red'], 1.3, 1.3, 1.2, 42, 'aggro', [['sv_crema', 0.4]], { burn: 1 }],
  sv_murcig: ['Murciélago de ceniza', 'Ash bat', ['bat', 'sv_ceniza'], 0.9, 1.3, 0.9, 82, 'aggro', [['brasa', 0.3]], { fly: 1, burn: 1 }] };
// dónde sale cada uno (capas); el hongo bomba también de noche en la superficie
const SV4_POOL = { 1: [['sv_murcielago', 3], ['sv_slimec', 3], ['sv_aranac', 2], ['sv_hongob', 2]], 2: [['sv_murcielago', 2], ['sv_esqc', 3], ['sv_minero', 2], ['sv_golemc', 2], ['sv_hongob', 2]],
  3: [['sv_eco', 3], ['sv_aranab', 3], ['sv_golemc', 2], ['sv_esqc', 2], ['sv_hongob', 1]], 9: [['sv_medusa', 3], ['sv_esqnegro', 3], ['sv_trasgob', 2], ['sv_slimem', 3], ['sv_murcig', 2]] };
for (const id in SV4_M) { const [es, en, art, hp, atk, def, spd, ai, drops, x] = SV4_M[id], lays = SV4_ORD.filter(L => L && SV4_POOL[L].some(q => q[0] === id));
  MOBS[id] = Object.assign({ n: L2(es, en), art, reg: [lays.includes(9) ? 'svinfra' : 'svcueva'], lv: [1, MAXLV], hp, atk, def, spd, ai, fam: id, group: 1, drops, svOnly: 1, where: lays.map(svLayName).join(', ') }, x); }
// el hongo bomba: seta verde de dos patas con manchas que brillan (dibujo propio)
function genSvBomb() { const cap = pal(['#123a10', '#2a6a20', '#46a032', '#8ae05a']), stem = pal(['#7a7a5a', '#b8b890', '#e0e0c0', '#fffff0']), spot = C('#e8ff7a'), foot = C('#3a2614'), eye = C('#101010');
  return mobAtlas(28, 30, (p, dir, a, f) => { const cx = 14, by = 28, st = a === 'walk' ? [1, 0, -1, 0][f] : 0, sq = a === 'atk' ? [0, 1, 2][f] : 0, side = dir === 'left';
    const legs = side ? [cx - 2, cx + 1] : [cx - 4, cx + 2];
    legs.forEach((lx, k) => { const lift = (k ? -st : st) > 0 ? 2 : 0; p.rect(lx, by - 6, 2, 5 - lift, stem[1]); p.rect(lx - (side ? 1 : 0), by - 2 - lift, 3, 2, foot); });
    p.ball(cx, by - 10, 5 + sq * 0.3, 5, stem);
    if (dir !== 'up') { if (side) p.set(cx - 3, by - 11, eye); else { p.set(cx - 2, by - 11, eye); p.set(cx + 2, by - 11, eye); } p.hl(side ? cx - 4 : cx - 1, by - 8, side ? 2 : 3, stem[0]); }
    const cy = by - 18 - sq * 0.5; p.ball(cx, cy, 10 + sq, 7 + sq * 0.6, cap);
    for (const [dx, dy] of [[-6, 0], [-1, -4], [4, -1], [7, 3], [-3, 3]]) { const x = cx + dx * (side && dx > 0 ? 0.6 : 1), y = cy + dy; p.ell(x, y, 1.6, 1.2, spot); }
    p.hl(cx - 9, by - 13, 18, cap[0]); });
}
hookAround('mobAtlasFor', (next, art) => art && art[0] === 'svbomb' && !(art[4] && art[4].hi) ? getAtlas('M' + art.join(','), genSvBomb) : next(art));
hookBefore('updateMob', (m, dt) => { if (!m || !m.def || !m.def.svBomb || m.dying || m.boss || !svOn()) return; const P = G.P, d = Math.hypot(m.x - P.x, m.y - P.y);
  if (m.svFuse) { m.svFuse -= dt; m.flash = (m.svFuse * 8) % 1 < 0.5 ? 0.06 : 0; if ((d > 76 || P.map !== m.map || P.dead) && m.svFuse > 0.2) { m.svFuse = 0; m.state = 'chase'; return; }
    if (m.svFuse <= 0) { m.svFuse = 0; const M = G.maps[m.map] || G.map; svBoomAt(M, m.x, m.y, 2.2, 0.42); m.remove = true; } return HOOK_SKIP; }
  if ((m.state === 'chase' || m.state === 'windup') && d < 30 && P.map === m.map && !P.dead) { m.svFuse = 1.35; m.state = 'chase'; setAnim(m, 'atk'); sfx('fire'); floatText(m.x, m.y - 34, '!', '#ff5a3a'); return HOOK_SKIP; }
  if (m.state === 'windup') m.state = 'chase'; });
// explosión (hongo bomba): rompe lo construido cerca y abre la roca bajo tierra
function svBoomAt(M, px, py, R, frac) { const P = G.P, cx = Math.floor(px / 16), cy = Math.floor(py / 16); let ch = false; if (!M) return;
  for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) { if (Math.hypot(x - cx, y - cy) > R) continue; const i = tileAt(M, x, y); if (i < 0) continue;
    if (M.svr && M.svr.L && M.lvl[i] && Math.hypot(x - cx, y - cy) <= R - 0.6 && bldZone(M, x, y)) { svCarve(M, x, y); continue; }
    const oi = M.objAt[i]; if (oi < 0) continue; const q = M.objs[oi]; if (!q || q.hidden || !q.bk || !q.bmine || q.bsys || (BK[q.bk] && BK[q.bk].sys)) continue;
    if (q.bk === 'sv_tnt') { if (!q.svFuse) { q.svFuse = G.t + 0.4; SV3.fuse.push(q); } continue; } bldDel(M.id, q.tx, q.ty, 1); ch = true; }
  if (ch) { bldSave(); bldApply(M); }
  for (const m of G.ents) if (m.type === 'mob' && m.map === M.id && !m.dying && m.hp > 0 && !m.def.svBomb && dist2(m.x, m.y, px, py) < 48 * 48) { try { hitMob(m, Math.round(m.maxhp * 0.5 + 40), {}); } catch (e) { } }
  if (!svCr() && G.map === M && dist2(P.x, P.y, px, py) < 44 * 44 && !P.dead) { const d = Math.round(P.S.maxhp * frac * svDiff()[2]); P.hp -= d; floatText(P.x, P.y - 34, d, '#ff6a3a'); if (P.hp <= 0) { P.hp = 0; playerDie(); } }
  if (G.map === M) { G.shake = 7; sfx('boom'); burst(px, py - 10, 26, { sp: 100, up: 80, g: 60, life: 0.8, c: ['#8ae05a', '#e8ff7a', '#ffb030', '#3a3a3a'] }); burst(px, py - 14, 12, { sp: 40, up: 60, g: -30, life: 1.2, c: ['#5a5a5a', '#8a8a8a'] }); } markDirty(); }

// ---------- lo cavado bajo tierra (P.sv.cv) ----------
const svCvKey = (L, rx, ry) => L + '|' + rx + '|' + ry;
function svCvSet(L, rx, ry) { const P = G.P; if (SV4.cvP !== P) { SV4.cvP = P; SV4.cvs = new Map(); } const k = svCvKey(L, rx, ry); let s = SV4.cvs.get(k);
  if (!s) { s = new Set(); const str = (P.sv.cv && P.sv.cv[k]) || ''; for (let i = 0; i + 3 <= str.length; i += 3) s.add(parseInt(str.substr(i, 3), 36)); SV4.cvs.set(k, s); } return s; }
function svCvAdd(L, wx, wy) { const P = G.P, rx = svRegOf(wx), ry = svRegOf(wy), idx = (wy - svX0(ry)) * SV_RC + (wx - svX0(rx)), s = svCvSet(L, rx, ry); if (s.has(idx)) return;
  P.sv.cv = P.sv.cv || {}; let tot = 0; for (const k in P.sv.cv) tot += P.sv.cv[k].length; if (tot > 60000) { if (!SV4.cvWarn) { SV4.cvWarn = 1; toast(L2('Has cavado muchísimo: los túneles nuevos ya no se guardan.', 'You have dug a huge amount: new tunnels are no longer saved.'), 'warn', 4); } return; }
  s.add(idx); const k = svCvKey(L, rx, ry); P.sv.cv[k] = (P.sv.cv[k] || '') + idx.toString(36).padStart(3, '0'); }
function svDeepReset() { const P = G.P; if (P && P.sv) P.sv.cv = {}; SV4.cvs = new Map(); SV4.cvP = P; }
// abre una casilla de roca (o lava) en el mapa y en las regiones vecinas cargadas que la repiten en su margen
function svCarve(M, x, y, keep) { const i = tileAt(M, x, y); if (i < 0 || !M.svr || !M.svr.L || !(M.lvl[i] || M.ter[i] === T.LAVA)) return false; const L = M.svr.L, wx = M.svr.X0 + x, wy = M.svr.Y0 + y;
  for (const id in G.maps) { const N = G.maps[id]; if (!N || !N.svr || (N.svr.L | 0) !== L) continue; const nx = wx - N.svr.X0, ny = wy - N.svr.Y0, j = tileAt(N, nx, ny); if (j < 0) continue;
    N.ter[j] = SV4_LD[L].floor; N.lvl[j] = 0; const u = tileAt(N, nx, ny - 1); if (u >= 0 && N.lvl[u]) N.ter[u] = T.FACE; svInval(N, nx, ny); svOvPix(N, nx, ny); svOvPix(N, nx, ny - 1); }
  if (!keep) svCvAdd(L, wx, wy); return true; }
function svInval(M, x, y) { const cx = Math.floor(x / CH), cy = Math.floor(y / CH); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) M.chunks.delete((cy + dy) * 4096 + cx + dx); }
function svOvPix(M, x, y) { const o = MAP_OV[M.id], i = tileAt(M, x, y); if (!o || !o.c || i < 0) return; const g = o.c.getContext('2d'), D = SV4_LD[M.svr.L]; g.fillStyle = M.lvl[i] ? D.ov[0] : M.ter[i] === T.LAVA ? '#e84a14' : D.ov[1]; g.fillRect(x, y, 1, 1); }
const svWall = (M, x, y) => { const i = tileAt(M, x, y); return i >= 0 && !!M.svr && !!M.svr.L && M.lvl[i] > 0; };

// ---------- regiones bajo tierra ----------
function svMakeDeep(rx, ry, L, id) {
  const D = SV4_LD[L] || SV4_LD[1], w = SV_MW, h = SV_MW, N = w * h, HH = h + 1, I = (x, y) => y * w + x, X0 = svX0(rx) - SV_B, Y0 = svX0(ry) - SV_B, NE = L >= 9;
  const M = { id, w, h, ter: new Uint8Array(N), lvl: new Uint8Array(N), reg: new Uint8Array(N).fill(RI[D.reg] !== undefined ? RI[D.reg] : 0), flags: new Uint8Array(N), isWorld: false, chunks: new Map(), dark: 0.6, music: NE ? 'wild' : 'cave', I, svr: { rx, ry, X0, Y0, L }, camps: [], overviewMinimap: true, hudName: D.n(), wdist: new Uint8Array(N).fill(9) };
  G.ents = G.ents.filter(e => e.map !== id || e.follow);
  const s1 = (SV.seedN % 99991) + L * 131, open = new Uint8Array(w * HH);   // 1 cueva, 2 cavado (sin lava), 0 roca
  for (let y = 0; y < HH; y++) for (let x = 0; x < w; x++) { const wx = X0 + x, wy = Y0 + y, n = fbm(wx / 17, wy / 17, s1, 3), t = Math.abs(fbm(wx / 33, wy / 33, s1 + 7, 2) - 0.5); open[y * w + x] = n > D.open || t < D.tun ? 1 : 0; }
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const ax = svX0(rx + dx), ay = svX0(ry + dy); for (const idx of svCvSet(L, rx + dx, ry + dy)) { const x = ax + idx % SV_RC - X0, y = ay + Math.floor(idx / SV_RC) - Y0; if (x >= 0 && y >= 0 && x < w && y < HH) open[y * w + x] = 2; } }
  const mines = typeof svMines === 'function' ? svMines(L, X0, Y0, w, HH) : []; if (mines.length) svMinesCarve(M, mines, open, w, HH);   // 7.64 minas abandonadas
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = I(x, y), o = open[i];
    if (o) { M.ter[i] = NE && o === 1 && fbm((X0 + x) / 24, (Y0 + y) / 24, s1 + 19, 2) > 0.64 ? T.LAVA : D.floor; M.lvl[i] = 0; }
    else { M.lvl[i] = 1; M.ter[i] = open[i + w] ? T.FACE : D.wall; } }
  prepPalettes(M); initMapObjs(M);
  const S = G.P && G.P.sv || {}, chests = S.ch || {}, s = SV.seedN + L * 1000;
  const free = i => !M.lvl[i] && M.ter[i] !== T.LAVA && M.objAt[i] < 0 && !(M.mrail && M.mrail[i]);
  if (mines.length) svMinesFurn(M, mines, L, chests, free);
  const nearWall = (x, y) => M.lvl[I(x + 1, y)] || M.lvl[I(x - 1, y)] || M.lvl[I(x, y - 1)] || M.lvl[I(x, y + 1)];
  const pickW = (L2_, r) => { const tot = L2_.reduce((a, q) => a + q[1], 0); let v = r * tot; for (const q of L2_) { v -= q[1]; if (v < 0) return q[0]; } return L2_[0][0]; };
  for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) { const i = I(x, y); if (!free(i)) continue; const wx = X0 + x, wy = Y0 + y, d = Math.hypot(wx, wy);
    let c = svCell(wx, wy, 5, 1500 + L);
    if (c >= 0 && c < 0.55 && nearWall(x, y)) { const tier = c < D.dia ? 26 : pickW(D.ores, hash2(wx, wy, s + 11)); addObj(M, 'ore', x, y, { tier, v: Math.floor(c * 40) % 3, svDeep: 1 }); continue; }
    c = svCell(wx, wy, 6, 1550 + L); if (c >= 0 && c < 0.4) { const v = Math.floor(c * 97) % 3;
      if (D.deco === 'crystal') addObj(M, 'crystal', x, y, { v }); else if (D.deco === 'infra') { if (c < 0.2) addObj(M, 'obsidian', x, y, { v }); else addObj(M, 'bones', x, y, { solid: false }); }
      else if (c < 0.28) addObj(M, 'mushroom', x, y, { solid: false, glow: 1 }); else addObj(M, 'bones', x, y, { solid: false }); continue; }
    c = svCell(wx, wy, 34, 1600 + L); if (c >= 0 && c < 0.45) { const key = L + ':' + wx + '_' + wy; if (!chests[key]) addObj(M, 'furn', x, y, { f: 'chest', fp: [[0, 0]], xact: 'svchest', svk: key, svd: d + (SV_LAYB[L] || 0) * 6 }); continue; }
    c = svCell(wx, wy, 13, 1650 + L); if (c >= 0 && c < 0.6) { const mob = pickW(SV4_POOL[L] || SV4_POOL[1], hash2(wx, wy, s + 21)); M.camps.push({ x, y, mob, lv: svLvAt(d, L), n: clamp((MOBS[mob].group || 2) + (c < 0.06 ? 1 : 0), 1, 4), r: 3, alive: [], dead: [], L: 0, elite: c < 0.05 && mob !== 'sv_trasgob' }); } }
  for (const g of S.graves || []) { if ((g.L | 0) !== L) continue; const x = g.wx - X0, y = g.wy - Y0; if (x < 1 || y < 1 || x >= w - 1 || y >= h - 1) continue; const i = I(x, y); if (M.objAt[i] >= 0) { const o = M.objs[M.objAt[i]]; o.hidden = true; M.objAt[i] = -1; M.solidO[i] = 0; } M.ter[i] = D.floor; M.lvl[i] = 0; addObj(M, 'furn', x, y, { f: 'sv_tumba', fp: [[0, 0]], xact: 'svgrave', svg: g.id, solid: false }); }
  svDeepOv(M); M.lights = []; G.maps[id] = M; try { bldApply(M); bldHookMap(M); } catch (e) { errOnce('sv4 bld', e); }
  return M; }
function svDeepOv(M) { const c = mkCanvas(M.w, M.h), x = c.getContext('2d'), im = x.createImageData(M.w, M.h), d = new Uint32Array(im.data.buffer), D = SV4_LD[M.svr.L], a = C(D.ov[0]), b = C(D.ov[1]), lv = C('#e84a14');
  for (let i = 0; i < M.w * M.h; i++) d[i] = M.lvl[i] ? a : M.ter[i] === T.LAVA ? lv : b; x.putImageData(im, 0, 0); MAP_OV[M.id] = MAP_OV['pretty:' + M.id] = { c, w: M.w }; }
hookBefore('svZone', M => { if (!M || !M.svr || !M.svr.L) return; const n = svLayName(M.svr.L); if (M.hudName !== n) { M.hudName = n; uiDirty.hud = true; } return HOOK_SKIP; });
// sin muebles encima de la roca
hookAround('bldGroundOk', (next, M, x, y, ...a) => { if (M && M.svr && M.svr.L) { const i = tileAt(M, x, y); if (i < 0 || M.lvl[i] || M.ter[i] === T.LAVA) return false; } return next(M, x, y, ...a); });
// si se llega bajo tierra a un sitio de roca (volver a casa, /tp, /capa), se abre un hueco
hookBefore('svGoWorld', (wpx, wpy) => { if (!SV.lay || !svOn()) return; const wx = Math.floor(wpx / 16), wy = Math.floor(wpy / 16), M = svMakeMap(svRegOf(wx), svRegOf(wy)), x = wx - M.svr.X0, y = wy - M.svr.Y0;
  const i = tileAt(M, x, y); if (i >= 0 && (M.lvl[i] || M.ter[i] === T.LAVA)) svOpenAround(M, x, y, 1.6); });
function svOpenAround(M, x, y, r) { for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) if (Math.hypot(dx, dy) <= r) { const xx = x + dx, yy = y + dy; if (xx > 1 && yy > 1 && xx < M.w - 2 && yy < M.h - 2) svCarve(M, xx, yy); } }

// ---------- cavar: palas en la casilla 🧱 (y el pico ⛏ en la roca) ----------
const svShovel = () => { const s = G.P.sv.slot, I = s && ITEMS[s]; return I && I.svDig && countItem(s) ? I : null; };
hookBefore('svSlotUse', () => { const P = G.P, s = P.sv && P.sv.slot, I = s && ITEMS[s]; if (!I || !I.svDig || !svIn()) return; if (P.dead || P.ghost) return HOOK_SKIP;
  if (!countItem(s)) { toast(L2('No te quedan: ', 'None left: ') + I.n, 'warn', 2); return HOOK_SKIP; } svDigUse(I); return HOOK_SKIP; });
function svDigUse(I) { const P = G.P, M = G.map; if (SV4.dig) { svDigStop(); return; } if (P.job || P.fishing) return; const [x, y] = svFront(), i = tileAt(M, x, y); if (i < 0) return;
  const L = M.svr.L | 0, spd = (I.svSpd || 1) * (svCr() ? 6 : 1);
  if (svWall(M, x, y)) { if (!bldZone(M, x, y)) { toast(L2('Aquí no se puede cavar.', 'You cannot dig here.'), 'warn', 2); return; } svDigStart('tun', x, y, 0.85 / spd); return; }
  const L2_ = svLayDown(L); if (L2_ < 0) { toast('🔥 ' + L2('El Inframundo no tiene fondo: no se puede cavar más hondo.', 'The Underworld has no bottom: you cannot dig any deeper.'), 'info', 3); return; }
  const o = M.objAt[i] >= 0 ? M.objs[M.objAt[i]] : null; if (o && (o.f === 'sv4_hoyo' || o.f === 'sv4_escala')) { svLayGo(o, o.f === 'sv4_hoyo'); return; }
  const need = SV4_LD[L2_].need; if ((I.svDig || 0) < need && !svCr()) { sfx('hurt'); const nx = SV4_PALAS.find(p => p[3] >= need); toast('🪏 ' + L2('Para bajar a ', 'To dig down to ') + SV4_LD[L2_].n() + L2(' necesitas una pala mejor', ' you need a better shovel') + (nx ? ': ' + ITEMS[nx[0]].n : '') + '.', 'warn', 4); return; }
  if (!bldCanPlace(M, 'sv_hoyo', x, y)) { sfx('hurt'); toast(L2('Mira a un suelo libre y llano para cavar un hoyo.', 'Face free, flat ground to dig a hole.'), 'warn', 3); return; }
  svDigStart('hole', x, y, 2.6 / spd); }
function svDigStart(kind, x, y, need) { const P = G.P; SV4.dig = { kind, x, y, t: 0, need, M: G.map, px: P.x, py: P.y, tick: 0 }; P.dir = dirFromVec(x * 16 + 8 - P.x, y * 16 + 8 - P.y); setAnim(P, 'dig'); P.loopAnim = true; }
function svDigStop() { const P = G.P; SV4.dig = null; if (P.anim === 'dig') setAnim(P, 'idle'); P.loopAnim = false; }
function svDigTick(dt) { const J = SV4.dig, P = G.P; if (!J) return; if (!svOn() || P.dead || G.map !== J.M || Math.hypot(P.x - J.px, P.y - J.py) > 6 || G.fading) { svDigStop(); return; }
  J.t += dt; J.tick += dt; if (P.anim !== 'dig') setAnim(P, 'dig'); P.loopAnim = true;
  if (J.tick > 0.35) { J.tick = 0; const col = J.kind === 'tun' ? ['#8e8e9a', '#5a5a66', '#c0c0cc'] : ['#8a6436', '#6a4a26', '#b08a58']; burst(J.x * 16 + 8, J.y * 16 + 6, 5, { sp: 40, up: 40, g: 140, life: 0.5, c: col }); sfx('mine'); }
  if (J.t < J.need) return; const M = J.M, x = J.x, y = J.y; svDigStop();
  if (J.kind === 'tun') { if (!svCarve(M, x, y)) return; const L = M.svr.L, r = Math.random(); let got = null;
    if (r < 0.45) got = 'piedra'; else if (r < 0.53) got = 'sv_carbon'; else if (r < 0.57) { const D = SV4_LD[L], t = D.ores[Math.floor(Math.random() * D.ores.length)][0]; got = SV4_ORE[t] ? SV4_ORE[t][0] : 'ore' + t; }
    if (got && ITEMS[got]) { giveItem(got, 1, true); floatText(x * 16 + 8, y * 16 - 4, '+1 ' + ITEMS[got].n, '#e0e0e8'); } burst(x * 16 + 8, y * 16 + 8, 8, { sp: 50, up: 50, g: 160, life: 0.6, c: ['#8e8e9a', '#5a5a66', '#c0c0cc'] }); markDirty(); return; }
  if (!bldCanPlace(M, 'sv_hoyo', x, y)) return; bldPut({ m: M.id, x, y, L: 1, k: 'sv_hoyo' }); bldSave(); bldApply(M); sfx('pickup');
  burst(x * 16 + 8, y * 16 + 8, 12, { sp: 50, up: 50, g: 160, life: 0.6, c: ['#8a6436', '#6a4a26', '#b08a58'] }); if (!svCr() && Math.random() < 0.5) giveItem('piedra', 1, true);
  toast('🕳 ' + L2('¡Hoyo listo! Úsalo para bajar a: ', 'Hole ready! Use it to go down to: ') + SV4_LD[svLayDown(M.svr.L | 0)].n(), 'job', 3); markDirty(true); }
V33_TICKS.push(dt => { try { if (SV4.dig) svDigTick(dt || 0); if (svOn() && SV4.fresT > G.t && G.P.burn) G.P.burn = 0; } catch (e) { errOnce('sv4 tick', e); } });
// el pico: vetas nuevas (diamante, cuarzo, ignita) y túneles en la roca si no hay veta cerca
hookBefore('hbGather', job => { if (job !== 'mineria' || !svIn()) return; const P = G.P; if (P.job || P.fishing || SV4.dig || P.dead || G.fading) return; if ($('#modal') && !$('#modal').hidden) return;
  const o = hbFindRes('mineria');
  if (o && SV4_ORE[o.tier]) { if (!eqTool('mineria')) return; const [id, pw, hp] = SV4_ORE[o.tier], tool = bestTool('mineria');
    if (tool < pw && !svCr()) { toast(L2('Necesitas un pico de potencia ', 'You need a pickaxe of power ') + pw + ' (' + ITEMS[pw >= 5 ? 'sv_pico_dia' : 'pico3'].n + L2(' o mejor)', ' or better)'), 'warn', 3); return HOOK_SKIP; }
    if (o.hp === undefined || o.hp <= 0) o.hp = hp; P.job = { kind: 'mineria', o, tier: o.tier, t: 0, tool: Math.max(tool, 1), svI: id }; P.dir = dirFromVec(o.px - P.x, o.py - 6 - P.y); setAnim(P, 'mine'); P.loopAnim = true; return HOOK_SKIP; }
  if (o || !G.map.svr.L) return; const [x, y] = svFront(); if (!svWall(G.map, x, y) || !eqTool('mineria')) return;
  if (!bldZone(G.map, x, y)) { toast(L2('Aquí no se puede cavar.', 'You cannot dig here.'), 'warn', 2); return HOOK_SKIP; }
  svDigStart('tun', x, y, (svCr() ? 0.15 : 1.1 / (0.8 + bestTool('mineria') * 0.2))); return HOOK_SKIP; });
hookAround('updateJob', (next, dt) => { const P = G.P, J = P.job; if (!J || !J.svI) return next(dt); J.t += dt; if (J.t < 0.62) return; J.t -= 0.62;
  const o = J.o, M = G.map; o.hp -= J.tool + (svCr() ? 30 : 0); o.hit = 0.2; G.shake = 1; burst(o.px, o.py - 8, 6, { sp: 50, up: 40, g: 140, life: 0.5, c: ['#a0a0a8', '#ffffff', ORE[o.tier][1]] }); sfx('mine');
  if (o.hp > 0) return; giveItem(J.svI, 1 + (Math.random() < 0.15 ? 1 : 0)); try { gainJobXp('mineria', 40 + o.tier * 4); } catch (e) { }
  bldPut({ m: M.id, x: o.tx, y: o.ty, L: 2, k: 'clr' }); bldSave(); bldApply(M); if (!o.hidden) svHide(o); P.job = null; setAnim(P, 'idle'); sfx('pickup'); markDirty(); });

// ---------- bajar y subir ----------
function svLayGo(o, down) { const P = G.P, M = G.map; if (!M || !M.svr || P.dead || G.fading) return;
  const L = M.svr.L | 0, T2 = down ? svLayDown(L) : svLayUp(L); if (T2 < 0 || (!down && !L)) return; const wx = M.svr.X0 + o.tx, wy = M.svr.Y0 + o.ty;
  svDigStop(); sfx(down ? 'mine' : 'ui'); transition(() => svLayArrive(T2, wx, wy, down)); }
function svLayArrive(L, wx, wy, down, noLadder) { const P = G.P; SV.lay = svLayOk(L); const M = svMakeMap(svRegOf(wx), svRegOf(wy)), x0 = wx - M.svr.X0, y0 = wy - M.svr.Y0;
  // 7.63: debajo puede haber una cueva (hecha al azar con la semilla) o roca maciza: solo se abre un hueco pequeño
  let cave = false; if (L) { let o = 0; for (let dy = -3; dy <= 4; dy++) for (let dx = -3; dx <= 3; dx++) { const i = tileAt(M, x0 + dx, y0 + dy); if (i >= 0 && !M.lvl[i] && M.ter[i] !== T.LAVA) o++; } cave = o >= 12; for (let dy = -2; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (Math.hypot(dx * 0.9, dy - 0.5) <= 1.3 + hash2(wx + dx, wy + dy, 5) * 1.1) { const xx = x0 + dx, yy = y0 + dy; if (xx > 1 && yy > 1 && xx < M.w - 2 && yy < M.h - 2) svCarve(M, xx, yy); } }
  let lx = x0, ly = y0; const want = down ? 'sv4_luz' : 'sv4_hoyo', near = (x, y) => { const i = tileAt(M, x, y), o = i >= 0 && M.objAt[i] >= 0 ? M.objs[M.objAt[i]] : null; return o && (o.f === want || (down && o.f === 'sv4_escala')); };
  if (!noLadder && !(near(x0, y0))) { const k = down ? 'sv_luz' : 'sv_hoyo', ok = (x, y) => bldZone(M, x, y) && bldCanPlace(M, k, x, y) && (down || !blockedFor(M, x, y + 1, 0));
    let spot = ok(x0, y0) ? [x0, y0] : null; for (let r = 1; r <= 3 && !spot; r++) for (let dy = -r; dy <= r && !spot; dy++) for (let dx = -r; dx <= r && !spot; dx++) if (ok(x0 + dx, y0 + dy)) spot = [x0 + dx, y0 + dy];
    if (spot) { [lx, ly] = spot; bldPut({ m: M.id, x: lx, y: ly, L: 1, k }); bldSave(); bldApply(M); } }
  if (down) { svGoWorld((M.svr.X0 + lx) * 16 + 8, (M.svr.Y0 + ly) * 16 + 10, 'down'); SV4.fall = 0.9; } else svGoWorld((M.svr.X0 + lx) * 16 + 8, (M.svr.Y0 + ly + 1) * 16 + 10, 'down'); P.ifr = Math.max(P.ifr || 0, 1.5);
  const met = P.sv.layMet = P.sv.layMet || {}; banner(svLayTag(L), L ? (down ? (cave ? L2('¡Has caído en una cueva!', 'You fell into a cave!') : (svCaveDir(M, x0, y0) || L2('Roca maciza: cava túneles para buscar cuevas', 'Solid rock: dig tunnels to find caves'))) + ' · ' : '') + L2('Monstruos de nivel ~', 'Monsters of level ~') + svLvAt(Math.hypot(wx, wy), L) : L2('De vuelta a la luz del sol', 'Back in the sunlight'));
  if (L && !met[L]) { met[L] = 1; setTimeout(() => { if (svOn()) toast('🧭 ' + svLayFirst(L), 'info', 7); }, 1600); }
  if (L && down && !P.sv.pilTip) { P.sv.pilTip = 1; setTimeout(() => { if (svOn()) toast('🧱 ' + L2('Para volver arriba: ponte bajo el hueco de luz, pon un bloque (pared de madera o de piedra) en 🧱 y toca a tu personaje. Cada toque apila un bloque; con 3 sales por el hueco.', 'To get back up: stand under the light hole, put a block (wood or stone wall) in 🧱 and tap your character. Each tap stacks a block; with 3 you climb out through the hole.'), 'info', 9); }, 9500); }
  markDirty(true); }
function svLayFirst(L) { return L === 1 ? L2('Nilo: «Aquí abajo todo es roca. Cava túneles con la pala o el pico, busca cuevas y minas abandonadas. Para subir, apila bloques bajo el hueco de luz.»', 'Nilo: «Down here it is all rock. Dig tunnels with the shovel or pickaxe and look for caves and abandoned mines. To go up, stack blocks under the light hole.»')
  : L === 2 ? L2('Nilo: «En las Cavernas hay oro y vetas de diamante. Cuidado con los hongos bomba: si se acercan, aléjate.»', 'Nilo: «In the Caverns there are gold and diamond veins. Beware of bomb mushrooms: if they get close, move away.»')
  : L === 3 ? L2('Nilo: «El Abismo es lo más hondo antes del Inframundo. Con una pala de diamante puedes seguir cavando.»', 'Nilo: «The Abyss is the deepest place before the Underworld. With a diamond shovel you can keep digging.»')
  : L2('Nilo: «¡El Inframundo! Lagos de lava, cuarzo ígneo e ignita. Los trasgos de brasa cambian cosas por Mineral de oro.»', 'Nilo: «The Underworld! Lava lakes, igneous quartz and emberite. Ember goblins trade things for Gold Ore.»'); }

// ---------- trasgos de brasa: cambian cosas por Mineral de oro ----------
const SV4_TRADE = [['sv_cuarzo', 3, 28], ['sv_carbon', 4, 14], ['sv_polvora', 2, 12], ['sv_ignita', 1, 12], ['sv_crema', 1, 10], ['sv_bengala', 2, 8], ['sv_lagrima', 1, 6], ['sv_pocion_brasa', 1, 5], ['diamante', 1, 5]];
function svTrader() { const P = G.P, M = G.map; if (!M || !M.svr || (M.svr.L | 0) < 9) return null; const dv = DIRV[P.dir] || [0, 1], fx = P.x + dv[0] * 14, fy = P.y + dv[1] * 12; let best = null, bd = 30 * 30;
  for (const m of G.ents) { if (m.type !== 'mob' || m.map !== M.id || !m.def || !m.def.svTrade || m.dying || m.hp <= 0 || m.state === 'chase' || m.state === 'windup') continue; const d = dist2(m.x, m.y - 8, fx, fy); if (d < bd) { bd = d; best = m; } } return best; }
hookAfter('interactTarget', t => { if ((t && t.kind !== 'svuse') || !svIn() || G.P.dead) return; const m = svTrader(); if (m) return { kind: 'svtrade', m, label: L2('Cambiar Mineral de oro', 'Trade Gold Ore'), icon: 'hammer' }; });
hookBefore('doInteract', () => { if (!svOn()) return; const t = interactTarget(); if (t && t.kind === 'svtrade') { svTrade(t.m); return HOOK_SKIP; } });
function svTrade(m) { const P = G.P; if (G.t - SV4.tradeT < 0.6) return; SV4.tradeT = G.t; mobFace(m, P.x - m.x, P.y - m.y);
  if (!countItem('ore4')) { sfx('hurt'); toast('🪙 ' + L2('El trasgo de brasa solo quiere Mineral de oro. Píca oro y vuelve.', 'The ember goblin only wants Gold Ore. Mine gold and come back.'), 'info', 4); return; }
  takeItem('ore4', 1); const tot = SV4_TRADE.reduce((a, q) => a + q[2], 0); let r = Math.random() * tot, pick = SV4_TRADE[0]; for (const q of SV4_TRADE) { r -= q[2]; if (r < 0) { pick = q; break; } }
  if (!giveItem(pick[0], pick[1])) toast(L2('Inventario lleno', 'Inventory full'), 'warn'); sfx('chest'); floatText(m.x, m.y - 34, '+' + pick[1] + ' ' + ITEMS[pick[0]].n, '#ffd040'); burst(m.x, m.y - 20, 8, { sp: 30, up: 40, g: 60, life: 0.6, c: ['#ffd040', '#fff0a0'] });
  toast('🤝 ' + L2('Cambias 1 Mineral de oro por ', 'You trade 1 Gold Ore for ') + pick[1] + '× ' + ITEMS[pick[0]].n, 'loot', 3); uiDirty.inv = true; markDirty(); }

// ---------- pociones ----------
SV4.fx.fres = () => { SV4.fresT = G.t + 180; G.P.burn = 0; toast('🔥 ' + L2('Durante 3 minutos el fuego no te quema.', 'For 3 minutes fire does not burn you.'), 'quest', 3); };
hookAround('hurtPlayer', (next, base, src, ...a) => { if (svOn() && SV4.fresT > G.t && src && src.burn) return next(base * 0.75, Object.assign({}, src, { burn: 0 }), ...a); return next(base, src, ...a); });

// ---------- fabricar: palas, herramientas y equipo del subsuelo ----------
function svRcpMenu4() { if (!svOn()) return; const rows = SV4_RCP.map((r, i) => { const [out, n, ing, need] = r, I = ITEMS[out]; if (!I) return ''; const ok = svNeedOk(need), have = ing.every(([id, q]) => svHave(id) >= q);
    return `<div class="srow ${ok && have ? '' : 'dim'}">${iconHTML(I.icon, 22)}<div class="sn"><b>${esc(I.n)}${n > 1 ? ' ×' + n : ''}</b><small>${ing.map(([id, q]) => q + ' ' + esc(svIngN(id)) + ' (' + svHave(id) + ')').join(' · ')} · ${esc(SV3_NEED[need]())}</small></div><button class="btn sm ${ok && have ? 'gold' : ''}" data-sv4r="${i}">${L2('Hacer', 'Make')}</button></div>`; }).join('');
  openModal(`<div class="frame"><h3>🪏 ${L2('Palas y equipo del subsuelo', 'Shovels and underground gear')}</h3><p class="hint">${L2('Las palas se equipan en la casilla 🧱 para cavar hoyos y túneles. Cada capa pide una pala mejor. El equipo de ignita sale del Inframundo.', 'Shovels go in the 🧱 slot to dig holes and tunnels. Each layer needs a better shovel. Emberite gear comes from the Underworld.')}</p><div class="slist">${rows}</div><div class="row"><button class="btn" id="mclose">${L2('Cerrar', 'Close')}</button></div></div>`);
  $('#mclose').onclick = closeModal; $$('#modal [data-sv4r]').forEach(b => b.onclick = () => { svRcpMake(SV4_RCP[+b.dataset.sv4r]); svRcpMenu4(); }); }
hookAfter('svCraftMenu', () => { try { const Ls = document.querySelector('#modal .slist'); if (!Ls || Ls.querySelector('[data-sv4]')) return; const d = document.createElement('div'); d.className = 'srow';
  d.innerHTML = `<div class="sn"><b>🪏 ${L2('Palas y equipo del subsuelo', 'Shovels and underground gear')}</b><small>${L2('Palas para cavar, picos y hachas de diamante e ignita, armas, armaduras y pociones', 'Digging shovels, diamond and emberite pickaxes and axes, weapons, armour and potions')}</small></div><button class="btn sm gold" data-sv4="1">${L2('Abrir', 'Open')}</button>`;
  Ls.insertBefore(d, Ls.children[1] || null); d.querySelector('button').onclick = () => { closeModal(); svRcpMenu4(); }; } catch (e) { errOnce('sv4 craft', e); } });

// ---------- el guía: bajo tierra y dónde está cada monstruo ----------
hookAfter('svGuideTips', tips => { if (!Array.isArray(tips) || !svOn()) return; const P = G.P, L = SV.lay | 0, add = [];
  if (L) add.push((L >= 9 ? '🔥 ' : '⬇ ') + svLayName(L) + ': ' + L2('la pala o el pico abren túneles en la roca.', 'the shovel or pickaxe opens tunnels in the rock.'));
  else if (!SV4_PALAS.some(p => countItem(p[0]))) add.push('🪏 ' + L2('Fabrica una pala en ⛏ › Fabricar › Palas y equipo del subsuelo y equípala en la casilla 🧱: cava un hoyo y baja a las cuevas.', 'Craft a shovel in ⛏ › Craft › Shovels and underground gear and equip it in the 🧱 slot: dig a hole and go down to the caves.'));
  return add.concat(tips).slice(0, 5); });
hookAfter('svGuideTalk', () => { try { const row = document.querySelector('#modal .row'); if (!row || row.querySelector('#svGDeep')) return; const mk = (id, t, f) => { const b = document.createElement('button'); b.className = 'btn'; b.id = id; b.textContent = t; b.onclick = f; row.insertBefore(b, row.firstChild.nextSibling); };
  mk('svGMob', '🧭 ' + L2('Monstruos', 'Monsters'), svGuideMobs); mk('svGDeep', '🕳 ' + L2('Bajo tierra', 'Underground'), svGuideDeep); } catch (e) { errOnce('sv4 guide', e); } });
function svGuideDeep() { const P = G.P, w = svWorldPos() || [0, 0], d = Math.hypot(w[0] / 16, w[1] / 16), L = SV.lay | 0;
  const lays = [1, 2, 3, 9].map(k => { const D = SV4_LD[k], pala = SV4_PALAS.find(p => p[3] >= D.need), ores = D.ores.map(q => SV4_ORE[q[0]] ? ITEMS[SV4_ORE[q[0]][0]].n : ITEMS['ore' + q[0]] && ITEMS['ore' + q[0]].n).filter(Boolean).concat(D.dia ? [ITEMS.diamante.n] : []).filter((v, i, a) => a.indexOf(v) === i);
    return `<p><b>${k >= 9 ? '🔥' : '⬇'} ${esc(D.n())} (${D.dep})</b>${k === L ? ' · ' + L2('estás aquí', 'you are here') : ''}<br><small>🪏 ${esc(ITEMS[pala[0]].n)} ${L2('o mejor', 'or better')} · ⚔ ${L2('nivel', 'level')} ~${svLvAt(d, k)} ${L2('aquí', 'here')}<br>⛏ ${esc(ores.join(', '))}</small></p>`; }).join('');
  openModal(`<div class="frame"><h3>🕳 ${L2('Bajo tierra', 'Underground')}</h3>
    <p>📍 X ${Math.round(w[0] / 16)} · Y ${Math.round(w[1] / 16)} · ${esc(svLayTag(L))}</p>
    <p class="hint">${L2('Equipa una pala en la casilla 🧱, mira a un suelo libre y tócala: cavas un hoyo. Úsalo (⬇ Bajar) y caes justo debajo: a una cueva si la hay o a la roca. Para volver, ponte bajo el hueco de luz, pon un bloque (pared de madera o de piedra; o lleva piedra, troncos o tablones) en 🧱 y toca a tu personaje (tecla V): cada toque apila un bloque y con 3 sales. Sin hueco, la pala o el pico abren el techo. Con 🧱 › Romper, o moviéndote, recoges los bloques. En el Subsuelo, las Cavernas y el Abismo hay minas abandonadas con raíles: los vagones con carga tienen botín y en los vacíos te montas para recorrer el raíl. Abajo, la pala o el pico ⛏ abren túneles en la roca y dan piedra, carbón y minerales. Cada capa está debajo de las mismas coordenadas, no tiene fin y sus monstruos son más fuertes. La pala de oro cava más rápido.', 'Equip a shovel in the 🧱 slot, face free ground and tap it: you dig a hole. Use it (⬇ Go down) and you fall right below: into a cave if there is one, or into the rock. To come back, stand under the light hole, put a block (wood or stone wall; or carry stone, logs or planks) in 🧱 and tap your character (V key): each tap stacks a block and with 3 you climb out. Without a hole, the shovel or pickaxe opens the ceiling. With 🧱 › Break, or by moving, you pick the blocks up. In the Underground, the Caverns and the Abyss there are abandoned mines with rails: loaded minecarts have loot and you ride the empty ones along the rail. Down there, the shovel or the pickaxe ⛏ opens tunnels in the rock and gives stone, charcoal and ores. Each layer lies under the same coordinates, has no end and its monsters are stronger. The gold shovel digs faster.')}</p>
    ${lays}
    <p class="hint">${L2('En el Inframundo hay lagos de lava. El cuarzo ígneo pide un pico de potencia 3 y la ignita, de potencia 5 (pico de diamante). Con lingotes de ignita se hacen las mejores herramientas, armas y armaduras de este modo. Los trasgos de brasa no atacan si no les pegas y cambian cosas por Mineral de oro.', 'The Underworld has lava lakes. Igneous quartz needs a power 3 pickaxe and emberite a power 5 one (diamond pickaxe). Emberite ingots make the best tools, weapons and armour of this mode. Ember goblins do not attack unless you hit them and trade things for Gold Ore.')}</p>
    <div class="row"><button class="btn gold" id="mclose">${L2('¡Entendido!', 'Got it!')}</button><button class="btn" id="svG4r">🪏 ${L2('Fabricar', 'Craft')}</button><button class="btn" id="svGb">↩</button></div></div>`);
  $('#mclose').onclick = closeModal; $('#svGb').onclick = svGuideTalk; $('#svG4r').onclick = () => { closeModal(); svRcpMenu4(); }; }
function svCampNear(mob) { const P = G.P, M = G.map; if (!M || !M.camps) return null; let best = null, bd = 1e9; for (const c of M.camps) { if (c.mob !== mob) continue; const d = Math.hypot(c.x * 16 - P.x, c.y * 16 - P.y); if (d < bd) { bd = d; best = c; } } return best ? { x: M.svr.X0 + best.x, y: M.svr.Y0 + best.y, d: Math.round(bd / 16) } : null; }
function svGuideMobs() { const P = G.P, w = svWorldPos() || [0, 0], d = Math.hypot(w[0] / 16, w[1] / 16), L = SV.lay | 0;
  const row = (id, where, lv) => { const m = MOBS[id]; if (!m) return ''; const c = (SV4_POOL[L] || []).some(q => q[0] === id) ? svCampNear(id) : null;
    return `<div class="srow"><div class="sn"><b>${esc(m.n)}</b> · ⚔ ~${lv}<small>${esc(where)}${c ? ' · 📍 X ' + c.x + ' · Y ' + c.y + ' (' + c.d + ' ' + L2('pasos', 'steps') + ')' : ''}</small></div></div>`; };
  const night = L2('De noche en la superficie', 'At night on the surface'), lvN = clamp(svLv(d) + 1, 1, MAXLV);
  let html = `<h4>🌙 ${esc(night)}</h4>` + ['sv_zombi', 'sv_esqueleto', 'sv_arana', 'sv_hongob'].map(id => row(id, night + (id === 'sv_hongob' ? ' · ' + L2('explota si se acerca', 'explodes if it gets close') : ''), lvN)).join('');
  for (const k of [1, 2, 3, 9]) { const D = SV4_LD[k]; html += `<h4>${k >= 9 ? '🔥' : '⬇'} ${esc(D.n())} (${D.dep})</h4>` + SV4_POOL[k].map(q => row(q[0], D.n() + (q[0] === 'sv_trasgob' ? ' · ' + L2('cambia cosas por Mineral de oro', 'trades things for Gold Ore') : q[0] === 'sv_hongob' ? ' · ' + L2('explota si se acerca', 'explodes if it gets close') : q[0] === 'sv_medusa' ? ' · ' + L2('escupe bolas de fuego', 'spits fireballs') : ''), svLvAt(d, k))).join(''); }
  openModal(`<div class="frame"><h3>🧭 ${L2('Dónde está cada monstruo', 'Where each monster is')}</h3><p class="hint">${L2('Los niveles son los de donde estás ahora: suben 1 cada 6 pasos que te alejas del inicio (X 0 · Y 0) y más en cada capa de abajo. En la superficie, cada bioma tiene sus monstruos de nivel ~', 'Levels are for where you are now: they go up 1 every 6 steps away from the start (X 0 · Y 0) and more on each lower layer. On the surface, each biome has its own monsters of level ~')}${svLv(d)}.</p><div class="slist">${html}</div><div class="row"><button class="btn gold" id="mclose">${L2('Cerrar', 'Close')}</button><button class="btn" id="svGb">↩</button></div></div>`);
  $('#mclose').onclick = closeModal; $('#svGb').onclick = svGuideTalk; }

// ---------- comandos ----------
const SV4_LAYN = [0, 1, 2, 3, 9];
SV3_CMDS.push([['depth', 'profundidad'], '', () => L2('En qué capa estás', 'Which layer you are on'), 0, () => { const w = svWorldPos() || [0, 0]; return [svLayTag(SV.lay | 0) + ' · X ' + Math.round(w[0] / 16) + ' · Y ' + Math.round(w[1] / 16)]; }],
  [['layer', 'capa'], '0-4', () => L2('Ir a una capa (0 superficie … 4 Inframundo)', 'Go to a layer (0 surface … 4 Underworld)'), 1, a => { const n = parseInt(a[0], 10); if (!(n >= 0 && n <= 4)) return [L2('Usa: /capa 0-4', 'Use: /layer 0-4')]; const L = SV4_LAYN[n], w = svWorldPos() || [0, 0], cur = SV.lay | 0;
    setTimeout(() => { closeModal(); transition(() => svLayArrive(L, Math.floor(w[0] / 16), Math.floor(w[1] / 16), L > cur || (L === cur && L > 0), L === 0)); }, 300); return [svLayTag(L)]; }]);
