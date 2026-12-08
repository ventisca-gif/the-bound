// ================= v7.61: SUPERVIVENCIA 3 (las dos ediciones, solo ganchos) =================
// Todo pasa solo con un personaje de Supervivencia (svOn()) en sus mapas (M.svr); el modo Normal no cambia:
//  - Casilla de construir en la barra de abajo (🧱 #hbBld): se equipa un bloque, mueble o semilla y se coloca delante;
//    con 🔨 se rompe lo de delante. Mantener pulsado para cambiar o vaciar la casilla.
//  - Árboles talados que no vuelven (registro 'clr', como el martillo) y que sueltan semillas para replantar.
//  - Monstruos fuertes y de la noche que rompen poco a poco tus paredes y puertas.
//  - Resfriado: pasar la noche al raso (sin suelo tuyo ni fuego cerca) enfría; con frío lleno te resfrías.
//  - Unos 100 objetos que solo existen aquí: suelos, paredes, muebles, hoguera (240 s), TNT, trampas, comida, materiales.
//  - Casas medianas con cocina, vecinos que se mudan a tus casas (constructor, cocinera, curandera) y venden por Vínculo Platinum.
//  - Moneda propia, el Vínculo Platinum (plateada, P.sv.vp): sale solo de los monstruos; el oro no se gana ni se gasta aquí.
//  - Se ve la armadura que llevas (sin casco ni cosméticos) y cualquier clase usa cualquier arma o armadura.
//  - Comandos (/help…) y modo creativo (inmortal, materiales sin fin, sin armas ni armaduras).
const SV3 = { t: 0, t2: 0, t5: 0, bd: new Map(), gWarn: -1e9, wWarn: -1e9, plObj: new Map(), log: [], fuse: [], keys: null, gl: undefined, sleepTry: -1, mute: null, sneeze: 0 };
const svIn = () => svOn() && !!(G.map && G.map.svr);
const svCr = () => svOn() && !!G.P.sv.cr;
const svPTile = () => [Math.floor(G.P.x / 16), Math.floor(G.P.y / 16)];
const svFront = () => { const dv = DIRV[G.P.dir] || [0, 1], [x, y] = svPTile(); return [x + dv[0], y + dv[1]]; };
const svNow = () => Date.now();
const svL = (es, en) => L2(es, en);

// ---------- iconos de los objetos que no son bloques ----------
const SV3_ICO = {};
function svIcoPix(id) { const d = SV3_ICO[id], p = new Pix(16, 16); if (!d) return p; const sh = d[0], c = d[1].map(h => C(h));
  switch (sh) {
    case 'seed': p.ell(8, 10, 3, 4, c[0]); p.ell(7, 9, 1, 2, c[1]); p.vl(8, 3, 4, c[2]); p.set(9, 3, c[2]); p.set(10, 2, c[2]); break;
    case 'lump': p.ball(8, 10, 5, 4, [c[0], c[1], c[2], c[3] || c[2]]); p.ball(5, 8, 2, 2, [c[0], c[1], c[2], c[3] || c[2]]); break;
    case 'fiber': for (let i = 0; i < 4; i++) p.line(4 + i * 2, 14, 6 + i * 2 - (i % 2), 3, c[i % 2]); p.hl(4, 9, 8, c[2]); break;
    case 'rope': p.ell(8, 9, 6, 5, c[0]); p.ell(8, 9, 4, 3, c[1]); p.ell(8, 9, 2, 1, c[0]); p.line(13, 10, 15, 14, c[0]); break;
    case 'plank': p.rect(1, 5, 14, 6, c[1]); p.hl(1, 5, 14, c[2]); p.hl(1, 10, 14, c[0]); p.hl(3, 7, 5, c[0]); p.hl(9, 8, 4, c[0]); break;
    case 'brick': p.rect(2, 4, 12, 8, c[1]); p.hl(2, 4, 12, c[2]); p.hl(2, 8, 12, c[0]); p.vl(7, 4, 4, c[0]); p.vl(10, 8, 4, c[0]); break;
    case 'glass': p.rect(4, 2, 8, 12, c[0]); p.rect(5, 3, 6, 10, c[1]); p.line(6, 5, 9, 9, c[2]); p.line(6, 8, 8, 10, c[2]); break;
    case 'powder': p.ell(8, 12, 6, 3, c[0]); p.ell(8, 10, 4, 3, c[1]); p.set(6, 9, c[2]); p.set(9, 8, c[2]); p.set(11, 11, c[2]); break;
    case 'bucket': p.rect(4, 6, 8, 8, c[0]); p.hl(4, 6, 8, c[2]); p.rect(5, 7, 6, 3, c[1]); p.line(4, 6, 7, 2, c[0]); p.line(11, 6, 8, 2, c[0]); break;
    case 'resin': p.ell(8, 10, 4, 4, c[0]); p.rect(7, 4, 2, 4, c[0]); p.set(7, 8, c[1]); p.set(6, 9, c[1]); break;
    case 'bowl': p.ell(8, 11, 6, 3, c[0]); p.ell(8, 9, 5, 2, c[1]); p.vl(6, 2, 4, c[2]); p.vl(10, 3, 4, c[2]); break;
    case 'skewer': p.line(2, 14, 14, 2, c[0]); p.ball(5, 11, 2, 2, [c[1], c[1], c[2], c[2]]); p.ball(8, 8, 2, 2, [c[1], c[1], c[2], c[2]]); p.ball(11, 5, 2, 2, [c[1], c[1], c[2], c[2]]); break;
    case 'bread': p.ell(8, 9, 6, 4, c[0]); p.ell(8, 8, 5, 3, c[1]); p.line(5, 7, 7, 9, c[2]); p.line(9, 7, 11, 9, c[2]); break;
    case 'cup': p.rect(3, 6, 8, 8, c[0]); p.vl(12, 8, 3, c[0]); p.set(11, 8, c[0]); p.set(11, 10, c[0]); p.hl(4, 7, 6, c[1]); p.vl(5, 1, 3, c[2]); p.vl(8, 2, 3, c[2]); break;
    case 'jar': p.rect(4, 4, 8, 10, c[0]); p.rect(5, 7, 6, 6, c[1]); p.rect(4, 2, 8, 2, c[2]); break;
    case 'band': p.ell(7, 9, 5, 4, c[0]); p.ell(7, 9, 2, 2, c[1]); p.rect(10, 10, 5, 3, c[0]); p.hl(11, 11, 3, c[1]); break;
    case 'bottle': p.rect(6, 1, 4, 3, c[2]); p.rect(4, 4, 8, 10, c[0]); p.rect(5, 7, 6, 6, c[1]); break;
    case 'flare': p.rect(7, 5, 2, 10, c[0]); p.rect(6, 3, 4, 3, c[1]); p.set(5, 1, c[2]); p.set(10, 2, c[2]); p.set(8, 0, c[2]); break;
    case 'coin': p.ball(8, 8, 6, 6, [c[0], c[1], c[2], c[3]]); p.ell(8, 8, 4, 4, c[1]); p.ell(8, 8, 3, 3, c[2]); p.line(6, 6, 8, 11, c[0]); p.line(10, 6, 8, 11, c[0]); p.set(5, 4, c[3]); p.set(4, 5, c[3]); break;
    case 'bag': p.ell(8, 10, 5, 4, c[0]); p.rect(6, 4, 4, 3, c[0]); p.hl(6, 5, 4, c[1]); p.set(8, 10, c[2]); p.set(7, 11, c[2]); break; }
  p.outline(OUTL); return p; }
SV3_ICO.vp = ['coin', ['#4a5260', '#8e98a8', '#c8d0dc', '#f4f8ff']]; UI_ICONS.push('sv3:vp');
hookAround('genIcon', (next, spec) => spec && spec[0] === 'sv3' ? svIcoPix(spec[1]) : next(spec));

// ---------- materiales y consumibles (solo se consiguen aquí) ----------
// [id, es, en, tipo, icono, extra]  svHun: hambre que quita · svHp: parte de la vida que cura · svFx: efecto propio
const SV3_ITEMS = [
  ['sv_semilla', 'Semilla de árbol', 'Tree seed', 'mat', ['seed', ['#7a4a1e', '#b07a3e', '#4aa040']], { d: L2('Sale al talar árboles. Equípala en la casilla 🧱 y plántala: en unos minutos crece un árbol.', 'Drops when you chop trees. Put it in the 🧱 slot and plant it: a tree grows in a few minutes.') }],
  ['sv_carbon', 'Carbón vegetal', 'Charcoal', 'mat', ['lump', ['#121214', '#26262c', '#3e3e48', '#5a5a66']], {}],
  ['sv_fibra', 'Fibra vegetal', 'Plant fiber', 'mat', ['fiber', ['#4a8a2a', '#6ab03a', '#a0c860']], {}],
  ['sv_cuerda', 'Cuerda', 'Rope', 'mat', ['rope', ['#8a6a3a', '#b08a52', '#5a4422']], {}],
  ['sv_tablon', 'Tablón', 'Plank', 'mat', ['plank', ['#6a4424', '#a0703e', '#c89458']], {}],
  ['sv_ladrillo', 'Ladrillo de barro', 'Clay brick', 'mat', ['brick', ['#6a2a1a', '#a8482e', '#d06a48']], {}],
  ['sv_vidrio', 'Vidrio', 'Glass', 'mat', ['glass', ['#5a8aa8', '#a8dcf0', '#ffffff']], {}],
  ['sv_polvora', 'Pólvora', 'Gunpowder', 'mat', ['powder', ['#2a2a2e', '#4a4a50', '#8a8a92']], { d: L2('La sueltan esqueletos y arañas de la noche. Sirve para la TNT y las bengalas.', 'Dropped by night skeletons and spiders. Used for TNT and flares.') }],
  ['sv_agua', 'Cubo de agua', 'Water bucket', 'mat', ['bucket', ['#6a6e78', '#3a8ad8', '#a8acb8']], {}],
  ['sv_resina', 'Resina', 'Resin', 'mat', ['resin', ['#d08a1a', '#ffd070']], {}],
  ['sv_sopa', 'Sopa caliente', 'Hot soup', 'cons', ['bowl', ['#7a4a22', '#e0a040', '#ffffff']], { svHun: 35, svHp: 0.25, svFx: 'cure', food: 3 }],
  ['sv_estofado', 'Estofado del bosque', 'Forest stew', 'cons', ['bowl', ['#5a3a1a', '#9a5a2a', '#ffffff']], { svHun: 50, svHp: 0.35, food: 5 }],
  ['sv_brocheta', 'Brocheta de pescado', 'Fish skewer', 'cons', ['skewer', ['#8a6a3a', '#e08a5a', '#ffc090']], { svHun: 28, svHp: 0.2, food: 3 }],
  ['sv_pan_bellota', 'Pan de semillas', 'Seed bread', 'cons', ['bread', ['#8a5a2a', '#c8904a', '#6a3a1a']], { svHun: 22, svHp: 0.15, food: 2 }],
  ['sv_te', 'Té de hierbas', 'Herbal tea', 'cons', ['cup', ['#e8e0d0', '#6ab03a', '#ffffff']], { svHun: 8, svHp: 0.1, svFx: 'cure' }],
  ['sv_zumo', 'Zumo de hierbas', 'Herb juice', 'cons', ['jar', ['#c8e0f0', '#d84a6a', '#8a5a2a']], { svHun: 12, svHp: 0.12, mana: 60 }],
  ['sv_miel', 'Tarro de miel', 'Honey jar', 'cons', ['jar', ['#e0d8c0', '#f0a818', '#8a5a2a']], { svHun: 15, svHp: 0.18 }],
  ['sv_venda', 'Venda de fibra', 'Fiber bandage', 'cons', ['band', ['#f0ece0', '#c84a3a']], { svHp: 0.3 }],
  ['sv_jarabe', 'Jarabe para el resfriado', 'Cold syrup', 'cons', ['bottle', ['#d8e8f0', '#c83a5a', '#8a5a2a']], { svHp: 0.05, svFx: 'cure' }],
  ['sv_bengala', 'Bengala', 'Flare', 'cons', ['flare', ['#c82a2a', '#ffd040', '#fff4a0']], { svFx: 'flare', d: L2('Espanta a los monstruos de la noche que tengas cerca.', 'Scares away nearby night monsters.') }],
  ['sv_abono', 'Abono', 'Fertilizer', 'cons', ['bag', ['#8a6a3a', '#b08a52', '#4aa040']], { svFx: 'grow', d: L2('Úsalo mirando un retoño: crece al momento.', 'Use it facing a sapling: it grows at once.') }],
];
for (const [id, es, en, t, ic, x] of SV3_ITEMS) { SV3_ICO[id] = ic; it(id, Object.assign({ n: L2(es, en), t, stack: true, tier: 1, price: 4, icon: ['sv3', id], svOnly: 1 }, x)); }
for (const id of ['sv_esqueleto', 'sv_arana']) if (MOBS[id]) MOBS[id].drops = (MOBS[id].drops || []).concat([['sv_polvora', 0.35]]);
if (MOBS.sv_zombi) MOBS.sv_zombi.drops = (MOBS.sv_zombi.drops || []).concat([['sv_fibra', 0.3]]);

// ---------- suelos nuevos ----------
const SV3_FL = { fl_marmol: ['Mármol', 'Marble', 'marble', ['#9a9aa2', '#c8c8d0', '#e2e2ea', '#7a7a86']], fl_ajedrez: ['Suelo de ajedrez', 'Checkered floor', 'checker', ['#1e1e24', '#2e2e36', '#e2e2ea', '#f6f6fa']],
  fl_baldosa_az: ['Baldosas azules', 'Blue tiles', 'tiles', ['#1a2a4a', '#2a4a8a', '#3a6ab8', '#8ab0e8']], fl_parquet: ['Parqué', 'Parquet', 'parquet', ['#5a3418', '#8a5428', '#a86a36', '#c88a4e']],
  fl_paja: ['Suelo de paja', 'Straw floor', 'hay', ['#8a7030', '#b8983e', '#d8b850', '#f0d878']], fl_hielo: ['Suelo de hielo', 'Ice floor', 'ice', ['#7aa8d0', '#a8d0f0', '#d0ecff', '#ffffff']],
  fl_obsid: ['Obsidiana pulida', 'Polished obsidian', 'polished', ['#0e0a16', '#1a1428', '#2a2040', '#8a6ac8']], fl_flores: ['Prado con flores', 'Flower meadow', 'flowers', ['#2e5a24', '#3e7a30', '#529a3c', '#f0e060']],
  fl_alf_verde: ['Alfombra verde', 'Green carpet', 'carpet', ['#0e3a1a', '#1a5a2a', '#2a7a3a', '#e0c060']], fl_alf_morada: ['Alfombra morada', 'Purple carpet', 'carpet', ['#2a0e3a', '#4a1a5a', '#6a2a7a', '#e0c060']],
  fl_arenisca: ['Arenisca', 'Sandstone', 'sandstone', ['#9a7a48', '#c09a5e', '#d8b474', '#ecd09a']], fl_cerezo: ['Tablones de cerezo', 'Cherry planks', 'planks', ['#6a2a2a', '#9a4440', '#b85a52', '#d8807a']] };
for (const k in SV3_FL) { const [es, en, pat, P4] = SV3_FL[k], mat = pat === 'planks' || pat === 'parquet' || pat === 'hay' || pat === 'carpet' ? 'sv_tablon' : 'piedra';
  BK[k] = { n: L2(es, en), L: 0, cost: pat === 'carpet' ? [['sv_fibra', 3]] : pat === 'hay' ? [['sv_fibra', 2]] : pat === 'ice' ? [['piedra', 1], ['sv_agua', 1]] : pat === 'polished' ? [['piedra', 2], ['sv_carbon', 1]] : pat === 'flowers' ? [['sv_semilla', 1]] : [[mat, 2]], tool: mat === 'piedra' ? 'mineria' : 'tala', tier: 1, cat: 'x', svCat: 'suelo', svOnly: 1, svP5: P4, svPat: pat };
  BK_KEYS.push(k); it('bk_' + k, { n: BK[k].n, t: 'mat', bk: k, stack: true, tier: 1, price: 5, icon: ['bk', k], svOnly: 1 }); }
const SV3_FLC = {};
hookAround('floorSpr', (next, k, v) => { const b = BK[k]; if (!b || !b.svP5) return next(k, v); const key = k + '|' + v; if (SV3_FLC[key]) return SV3_FLC[key];
  const p = new Pix(16, 16), P = b.svP5.map(c => C(c)), h = (a, q, s) => hash2(a + v * 37, q, s); p.rect(0, 0, 16, 16, P[1]);
  switch (b.svPat) {
    case 'marble': p.rect(0, 0, 16, 16, P[2]); for (let n = 0; n < 3; n++) { let x = Math.floor(h(n, 1, 3) * 16), y = 0; while (y < 16) { p.set(x, y, n ? P[1] : P[3]); x = (x + (h(n, y, 5) < 0.5 ? 1 : 15)) % 16; y++; } } p.hl(0, 0, 16, P[1]); p.vl(0, 0, 16, P[1]); break;
    case 'checker': for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) p.set(x, y, ((x >> 3) + (y >> 3)) % 2 ? P[2] : P[0]); p.hl(0, 0, 8, P[1]); p.hl(8, 8, 8, P[1]); p.set(9, 9, P[3]); p.set(1, 9, P[3]); break;
    case 'tiles': p.rect(0, 0, 16, 16, P[2]); for (let i = 0; i < 16; i += 8) { p.hl(0, i, 16, P[0]); p.vl(i, 0, 16, P[0]); } p.set(2, 2, P[3]); p.set(10, 10, P[3]); p.set(3, 2, P[3]); p.set(11, 10, P[3]); break;
    case 'parquet': for (let by = 0; by < 16; by += 4) for (let bx = 0; bx < 16; bx += 8) { const o = ((by >> 2) + (bx >> 3)) % 2; p.rect(bx, by, 8, 4, o ? P[2] : P[1]); p.hl(bx, by, 8, P[0]); p.vl(bx, by, 4, P[0]); if (o) p.hl(bx + 1, by + 1, 5, P[3]); } break;
    case 'hay': p.rect(0, 0, 16, 16, P[1]); for (let n = 0; n < 26; n++) { const x = Math.floor(h(n, 1, 7) * 15), y = Math.floor(h(n, 2, 8) * 16); p.hl(x, y, 2 + (n % 3), n % 2 ? P[3] : P[0]); } break;
    case 'ice': p.rect(0, 0, 16, 16, P[2]); p.line(2, 14, 9, 6, P[1]); p.line(9, 6, 14, 9, P[1]); p.line(4, 3, 7, 1, P[3]); p.set(12, 3, P[3]); p.set(13, 4, P[3]); p.hl(0, 15, 16, P[1]); break;
    case 'polished': p.rect(0, 0, 16, 16, P[1]); p.hl(0, 0, 16, P[0]); p.vl(0, 0, 16, P[0]); p.hl(0, 8, 16, P[0]); p.vl(8, 0, 16, P[0]); p.set(3, 3, P[3]); p.set(11, 11, P[3]); p.set(12, 3, P[2]); p.set(4, 12, P[2]); break;
    case 'flowers': for (let n = 0; n < 30; n++) p.set(Math.floor(h(n, 1, 5) * 16), Math.floor(h(n, 2, 6) * 16), n % 2 ? P[0] : P[2]); { const FC = ['#f0e060', '#f06a8a', '#ffffff', '#8ab0ff'].map(c => C(c)); for (let n = 0; n < 5; n++) { const x = 1 + Math.floor(h(n, 3, 9) * 14), y = 1 + Math.floor(h(n, 4, 10) * 14), c = FC[n % 4]; p.set(x, y, c); p.set(x + 1, y, c); p.set(x, y + 1, c); p.set(x - 1, y, c); p.set(x, y - 1, c); p.set(x, y, P[3]); } } break;
    case 'carpet': p.rect(0, 0, 16, 16, P[2]); p.hl(0, 0, 16, P[0]); p.vl(0, 0, 16, P[0]); p.hl(1, 1, 15, P[3]); p.vl(1, 1, 15, P[3]); for (let d = 0; d < 4; d++) { p.set(8 - d, 5 + d, P[3]); p.set(8 + d, 5 + d, P[3]); p.set(8 - d, 12 - d, P[3]); p.set(8 + d, 12 - d, P[3]); } p.set(8, 9, P[1]); break;
    case 'sandstone': p.rect(0, 0, 16, 16, P[2]); for (let y = 2; y < 16; y += 5) { p.hl(0, y, 16, P[1]); p.hl(0, y + 1, 16, P[3]); } p.set(5, 4, P[0]); p.set(12, 10, P[0]); break;
    case 'planks': p.rect(0, 0, 16, 16, P[2]); for (let y = 0; y < 16; y += 4) { p.hl(0, y, 16, P[0]); p.hl(0, y + 1, 16, P[3]); p.vl(((y >> 2) * 6 + v * 5) % 16, y + 1, 3, P[0]); } break; }
  return (SV3_FLC[key] = p.canvas()); });

// ---------- paredes, puertas, ventanas y vallas de materiales nuevos ----------
Object.assign(BW_TOP, { sv_abedul: ['#4a4436', '#8a8270', '#c8c0a8', '#ece6d4'], sv_cerezo: ['#3a1414', '#6a2828', '#9a4440', '#c86a62'], sv_arenisca: ['#5a4424', '#9a7a48', '#c8a46a', '#e8cc96'], sv_obsid: ['#06040a', '#120c1c', '#22182e', '#3a2a52'], sv_musgo: ['#26302a', '#3e4a40', '#56645a', '#5a8a3a'] });
Object.assign(BW_FACE, { sv_abedul: ['#6a6450', '#a8a08a', '#dcd6c2', '#f6f2e6'], sv_cerezo: ['#4a1a1a', '#7a302c', '#a84a44', '#d4766c'], sv_arenisca: ['#6a5230', '#a88652', '#d0ae74', '#eed6a2'], sv_obsid: ['#0a0612', '#181022', '#2a1e3a', '#5a3a8a'], sv_musgo: ['#323c34', '#4c5a4e', '#68786a', '#6aa04a'] });
const SV3_WALLS = [['sv_abedul', 'abedul', 'birch', 'log', 'tala'], ['sv_cerezo', 'cerezo', 'cherry', 'log', 'tala'], ['sv_arenisca', 'arenisca', 'sandstone', 'piedra', 'mineria'], ['sv_obsid', 'obsidiana', 'obsidian', 'piedra', 'mineria'], ['sv_musgo', 'piedra con musgo', 'mossy stone', 'piedra', 'mineria']];
const SV3_WN = {
  sv_abedul: [L2('Pared de abedul', 'Birch wall'), L2('Puerta de abedul', 'Birch door'), L2('Ventana de abedul', 'Birch window')],
  sv_cerezo: [L2('Pared de cerezo', 'Cherry wall'), L2('Puerta de cerezo', 'Cherry door'), L2('Ventana de cerezo', 'Cherry window')],
  sv_arenisca: [L2('Pared de arenisca', 'Sandstone wall'), L2('Puerta de arenisca', 'Sandstone door')],
  sv_obsid: [L2('Pared de obsidiana', 'Obsidian wall'), L2('Puerta de obsidiana', 'Obsidian door')],
  sv_musgo: [L2('Pared de piedra con musgo', 'Mossy stone wall'), L2('Puerta de piedra con musgo', 'Mossy stone door')] };
const svBkAdd = (k, b) => { BK[k] = Object.assign({ tier: 1, cat: 'x', svOnly: 1 }, b); BK[k].L = BK[k].L === 0 ? 0 : 1; BK_KEYS.push(k); it('bk_' + k, { n: BK[k].n, t: 'mat', bk: k, stack: true, tier: 1, price: 5, icon: ['bk', k], svOnly: 1 }); };
for (const [mat, , , m, tool] of SV3_WALLS) { const N = SV3_WN[mat], extra = mat === 'sv_obsid' ? [['sv_carbon', 1]] : mat === 'sv_musgo' ? [['sv_fibra', 1]] : [];
  svBkAdd('w_' + mat, { n: N[0], wall: mat, cost: [[m, 2]].concat(extra), tool, svCat: 'pared' });
  svBkAdd('door_' + mat, { n: N[1], wall: mat, door: 1, cost: [[m, 3]].concat(extra), tool, svCat: 'pared' });
  if (m === 'log') svBkAdd('win_' + mat, { n: N[2], wall: mat, win: 1, cost: [[m, 2], ['sv_vidrio', 1]], tool, svCat: 'pared' }); }
svBkAdd('fence_sv_abedul', { n: L2('Valla de abedul', 'Birch fence'), fence: 'sv_abedul', cost: [['log', 1]], tool: 'tala', svCat: 'pared' });

// ---------- muebles, decoración y objetos para colocar (dibujos propios, mismo tamaño de casilla que los muebles) ----------
const SW5 = pal(['#3a2410', '#5a3a1a', '#7a5228', '#9a6c38', '#b8884c']), SS5 = pal(['#2a2a32', '#4a4a56', '#6a6a76', '#8e8e9a', '#b0b0bc']), SM4 = pal(['#2a2c34', '#4a4e5a', '#7a7e8a', '#b0b4c0']);
const SFI = pal(['#a82a0a', '#e8601a', '#ffb030', '#fff0a0']), SHY = pal(['#7a6020', '#b8983e', '#d8b850', '#f0d878']), SGR = pal(['#1a4a1a', '#2a6a2a', '#3a8a3a', '#5aaa4a']);
const SWH = C('#f6f2e6'), SDK = C('#140c08'), SBN = C('#e8e0c8');
const svPot = (p, y) => { p.rect(3, y, 6, 15 - y, C('#a8482e')); p.hl(2, y, 8, C('#c86a48')); p.vl(3, y + 1, 14 - y, C('#7a3020')); };
const svBarrel = p => { p.rect(1, 2, 10, 12, SW5[2]); p.vl(1, 3, 10, SW5[1]); p.vl(10, 3, 10, SW5[1]); p.vl(4, 2, 12, SW5[3]); p.hl(1, 4, 10, SM4[1]); p.hl(1, 11, 10, SM4[1]); p.ell(6, 2, 5, 1, SW5[3]); };
const svCounter = p => { p.rect(1, 6, 14, 13, SW5[2]); p.hl(2, 11, 12, SW5[1]); p.vl(8, 7, 11, SW5[1]); p.set(6, 9, SM4[3]); p.set(10, 9, SM4[3]); p.rect(0, 4, 16, 3, SS5[3]); p.hl(0, 4, 16, SS5[4]); };
const svFire = (p, x, y, s) => { p.ell(x, y, 3 * s, 5 * s, SFI[1]); p.ell(x, y + 1, 2 * s, 3 * s, SFI[2]); p.ell(x, y + 2, 1, 2 * s, SFI[3]); };
const svLogsRing = p => { p.ell(9, 15, 8, 2, SS5[2]); p.ell(9, 15, 6, 1, SS5[1]); p.line(3, 15, 14, 11, SW5[1]); p.line(3, 16, 14, 12, SW5[3]); p.line(14, 15, 3, 11, SW5[2]); p.line(14, 16, 3, 12, SW5[3]); };
const svBanner = col => p => { const c = C(col); p.rect(1, 0, 2, 27, SW5[1]); p.hl(1, 2, 10, SW5[2]); p.rect(3, 3, 8, 14, c); p.rect(4, 17, 2, 2, c); p.rect(8, 17, 2, 2, c); p.rect(6, 7, 2, 5, C('#f0d060')); p.hl(5, 9, 4, C('#f0d060')); };
const svPainting = sea => p => { p.rect(1, 1, 14, 12, SW5[3]); p.rect(2, 2, 12, 10, C(sea ? '#8ac8f0' : '#a8d8f0')); if (sea) { p.rect(2, 8, 12, 4, C('#2a5ab8')); p.hl(2, 8, 12, C('#6a9ae8')); p.ell(10, 5, 2, 2, C('#ffe060')); } else { p.rect(2, 9, 12, 3, C('#3a7a2a')); for (const x of [4, 8, 11]) { p.poly([[x - 2, 10], [x, 4], [x + 2, 10]], C('#1a5a2a')); } } };
const svFlowerPot = col => p => { svPot(p, 9); const g = C('#3a8a2a'), f = C(col); p.vl(6, 4, 5, g); p.vl(4, 6, 3, g); p.vl(8, 5, 4, g); for (const [x, y] of [[6, 3], [4, 5], [8, 4]]) { p.set(x, y, C('#ffe060')); p.set(x - 1, y, f); p.set(x + 1, y, f); p.set(x, y - 1, f); p.set(x, y + 1, f); } };
// [clave, es, en, categoría, huella, sólido, coste, [ancho, alto, ax, ay], dibujo o mueble existente que reutiliza]
const SV3_F = [
  ['hoguera', 'Hoguera', 'Campfire', 'deco', null, true, [['log', 3], ['piedra', 2]], [18, 18, 9, 16], p => { svLogsRing(p); svFire(p, 9, 8, 1); p.set(6, 3, SFI[1]); p.set(12, 4, SFI[2]); }],
  ['brasero', 'Brasero', 'Brazier', 'deco', null, true, [['ore1', 2], ['sv_carbon', 2]], [14, 22, 7, 20], p => { p.line(3, 20, 5, 12, SM4[1]); p.line(10, 20, 8, 12, SM4[1]); p.vl(7, 13, 8, SM4[1]); p.ell(7, 11, 6, 3, SM4[2]); p.hl(1, 10, 12, SM4[3]); p.ell(7, 9, 4, 1, SFI[0]); svFire(p, 7, 5, 0.8); }],
  ['tnt', 'TNT', 'TNT', 'deco', null, true, [['sv_polvora', 4], ['sv_fibra', 2]], [14, 16, 7, 14], p => { const R = C('#c8202a'), D = C('#1a1010'); p.rect(1, 3, 12, 12, R); p.hl(1, 3, 12, C('#e84a4a')); p.vl(4, 3, 12, C('#a01820')); p.vl(9, 3, 12, C('#a01820')); p.rect(1, 7, 12, 4, SWH); p.hl(2, 8, 3, D); p.vl(3, 8, 3, D); p.vl(6, 8, 3, D); p.vl(8, 8, 3, D); p.set(7, 9, D); p.hl(9, 8, 3, D); p.vl(10, 8, 3, D); p.line(7, 3, 9, 0, C('#4a3a2a')); p.set(10, 0, SFI[2]); }],
  ['farol', 'Farol de pie', 'Lamp post', 'deco', null, true, [['ore1', 1], ['sv_vidrio', 1], ['sv_carbon', 1]], [10, 30, 5, 28], p => { p.rect(4, 10, 2, 18, SM4[1]); p.vl(4, 10, 18, SM4[2]); p.rect(2, 27, 6, 2, SM4[1]); p.rect(2, 3, 6, 7, SM4[1]); p.rect(3, 4, 4, 5, SFI[2]); p.rect(4, 5, 2, 3, SFI[3]); p.hl(1, 2, 8, SM4[2]); p.hl(3, 1, 4, SM4[2]); }],
  ['linterna', 'Lámpara de seta', 'Mushroom lamp', 'deco', null, true, [['sv_resina', 1], ['@hierba', 2]], [14, 18, 7, 16], p => { p.rect(5, 9, 4, 7, C('#e8e0d0')); p.vl(5, 9, 7, C('#c8c0b0')); p.ball(7, 7, 6, 4, pal(['#1a4a8a', '#2a7ac8', '#4aa8f0', '#a0e0ff'])); p.set(4, 6, SWH); p.set(9, 5, SWH); p.set(7, 4, SWH); }],
  ['lcristal', 'Lámpara de cristal', 'Crystal lamp', 'deco', null, true, [['piedra', 2], ['sv_vidrio', 2]], [12, 20, 6, 18], p => { p.rect(3, 15, 6, 3, SS5[2]); p.hl(3, 15, 6, SS5[3]); p.poly([[6, 1], [10, 8], [6, 15], [2, 8]], C('#3ab8d0')); p.poly([[6, 3], [8, 8], [6, 13], [4, 8]], C('#a0f0ff')); p.set(5, 6, SWH); }],
  ['caja', 'Caja de madera', 'Wooden crate', 'mueble', null, true, [['sv_tablon', 4]], [14, 14, 7, 12], p => { p.rect(1, 2, 12, 11, SW5[2]); p.hl(1, 2, 12, SW5[4]); p.vl(1, 2, 11, SW5[1]); p.vl(12, 2, 11, SW5[1]); p.hl(1, 12, 12, SW5[1]); p.line(2, 3, 11, 11, SW5[1]); p.line(11, 3, 2, 11, SW5[1]); }],
  ['barril', 'Barril', 'Barrel', 'mueble', null, true, [['sv_tablon', 3], ['ore1', 1]], [12, 16, 6, 14], svBarrel],
  ['cartel', 'Cartel', 'Signpost', 'deco', null, true, [['sv_tablon', 2]], [14, 18, 7, 16], p => { p.rect(6, 9, 2, 8, SW5[1]); p.rect(1, 2, 12, 8, SW5[3]); p.hl(1, 2, 12, SW5[4]); p.hl(1, 9, 12, SW5[1]); p.hl(3, 4, 8, SW5[1]); p.hl(3, 6, 6, SW5[1]); }],
  ['maceta_r', 'Maceta de rosas', 'Rose pot', 'deco', null, true, [['sv_ladrillo', 1], ['@hierba', 1]], [12, 16, 6, 14], svFlowerPot('#e83a4a')],
  ['maceta_a', 'Maceta de girasoles', 'Sunflower pot', 'deco', null, true, [['sv_ladrillo', 1], ['@hierba', 1]], [12, 16, 6, 14], svFlowerPot('#f0b020')],
  ['maceta_z', 'Maceta de campanillas', 'Bluebell pot', 'deco', null, true, [['sv_ladrillo', 1], ['@hierba', 1]], [12, 16, 6, 14], svFlowerPot('#5a7af0')],
  ['cactusm', 'Cactus en maceta', 'Potted cactus', 'deco', null, true, [['sv_ladrillo', 1], ['sv_semilla', 1]], [12, 18, 6, 16], p => { svPot(p, 11); const g = C('#3a8a3a'), l = C('#6ac05a'); p.rect(5, 2, 3, 10, g); p.vl(6, 3, 8, l); p.rect(2, 5, 2, 4, g); p.hl(2, 8, 3, g); p.rect(9, 4, 2, 4, g); p.hl(8, 7, 2, g); }],
  ['paja', 'Fardo de paja', 'Hay bale', 'deco', null, true, [['sv_fibra', 6]], [16, 14, 8, 12], p => { p.rect(1, 3, 14, 10, SHY[2]); p.hl(1, 3, 14, SHY[3]); for (let x = 2; x < 15; x += 3) p.vl(x, 4, 8, SHY[1]); p.vl(5, 3, 10, SHY[0]); p.vl(10, 3, 10, SHY[0]); }],
  ['yunque', 'Yunque', 'Anvil', 'mueble', null, true, [['ore1', 4]], [16, 12, 8, 10], p => { p.rect(5, 8, 6, 3, SM4[1]); p.rect(6, 5, 4, 3, SM4[1]); p.rect(1, 2, 14, 3, SM4[2]); p.hl(1, 2, 14, SM4[3]); p.rect(0, 3, 2, 1, SM4[2]); }],
  ['horno', 'Horno de piedra', 'Stone oven', 'mueble', null, true, [['piedra', 6], ['sv_ladrillo', 2]], [16, 22, 8, 20], p => { p.rect(1, 4, 14, 17, SS5[2]); p.hl(1, 8, 14, SS5[1]); p.hl(1, 13, 14, SS5[1]); p.vl(5, 4, 4, SS5[1]); p.vl(10, 8, 5, SS5[1]); p.hl(1, 4, 14, SS5[3]); p.rect(10, 0, 4, 4, SS5[1]); p.ell(8, 16, 4, 3, SDK); p.ell(8, 17, 3, 1, SFI[1]); p.set(8, 16, SFI[2]); }],
  ['caldero', 'Caldero', 'Cauldron', 'mueble', null, true, [['ore1', 3]], [16, 16, 8, 14], p => { p.hl(5, 15, 6, SFI[1]); p.ell(8, 9, 7, 5, SM4[0]); p.ell(8, 8, 6, 4, SM4[1]); p.ell(8, 5, 7, 2, SM4[2]); p.ell(8, 5, 5, 1, C('#6ab03a')); p.set(6, 4, C('#a0e060')); p.set(10, 3, C('#a0e060')); }],
  ['pozo', 'Pozo', 'Well', 'deco', [[0, 0], [1, 0]], true, [['piedra', 8], ['sv_tablon', 3], ['sv_cuerda', 1]], [32, 26, 8, 24], p => { p.rect(1, 14, 30, 10, SS5[2]); p.hl(1, 14, 30, SS5[3]); p.hl(1, 19, 30, SS5[1]); p.rect(4, 15, 24, 3, C('#1a2a4a')); p.rect(3, 4, 3, 11, SW5[2]); p.rect(26, 4, 3, 11, SW5[2]); p.poly([[0, 6], [16, 0], [32, 6]], C('#8a3a2a')); p.hl(0, 6, 32, C('#5a2418')); p.vl(16, 6, 6, SW5[1]); p.rect(14, 11, 5, 3, SM4[2]); }],
  ['espantap', 'Espantapájaros', 'Scarecrow', 'deco', null, true, [['sv_tablon', 2], ['sv_fibra', 4]], [16, 26, 8, 24], p => { p.rect(7, 8, 2, 16, SW5[1]); p.rect(1, 10, 14, 2, SW5[2]); p.rect(4, 9, 8, 9, C('#3a6a9a')); p.hl(4, 13, 8, C('#2a4a7a')); p.set(0, 11, SHY[3]); p.set(15, 11, SHY[3]); p.ball(8, 6, 4, 3, [SHY[0], SHY[1], SHY[2], SHY[3]]); p.rect(3, 2, 10, 2, SW5[1]); p.rect(5, 0, 6, 3, SW5[1]); p.set(6, 6, SDK); p.set(9, 6, SDK); }],
  ['alacena', 'Alacena', 'Pantry', 'mueble', [[0, 0], [1, 0]], true, [['sv_tablon', 6]], null, 'potshelf'],
  ['encimera', 'Encimera de cocina', 'Kitchen counter', 'mueble', null, true, [['sv_tablon', 3], ['piedra', 2]], [16, 20, 8, 18], p => { svCounter(p); p.rect(3, 1, 3, 3, C('#d8c890')); p.ell(11, 3, 2, 1, C('#c84a3a')); }],
  ['fregadero', 'Fregadero', 'Sink', 'mueble', null, true, [['sv_tablon', 2], ['piedra', 3], ['ore1', 1]], [16, 20, 8, 18], p => { svCounter(p); p.rect(3, 4, 10, 2, SS5[1]); p.hl(4, 5, 8, C('#6ab0e0')); p.vl(8, 0, 4, SM4[2]); p.hl(8, 0, 3, SM4[2]); }],
  ['nevera', 'Nevera de hielo', 'Ice box', 'mueble', null, true, [['sv_tablon', 3], ['sv_agua', 2], ['ore1', 1]], null, 'fridge'],
  ['tabla', 'Mesa de cortar', 'Cutting table', 'mueble', null, true, [['sv_tablon', 3], ['ore1', 1]], [16, 20, 8, 18], p => { svCounter(p); p.rect(2, 2, 9, 3, SW5[4]); p.hl(2, 2, 9, C('#d8b080')); p.hl(11, 3, 4, SM4[3]); p.set(4, 2, C('#e08030')); p.set(6, 2, C('#6ab03a')); p.set(7, 2, C('#6ab03a')); }],
  ['banco', 'Banco de madera', 'Wooden bench', 'mueble', [[0, 0], [1, 0]], true, [['sv_tablon', 4]], [32, 14, 8, 12], p => { p.rect(1, 5, 30, 3, SW5[3]); p.hl(1, 5, 30, SW5[4]); p.rect(1, 1, 30, 2, SW5[2]); p.rect(2, 8, 2, 5, SW5[1]); p.rect(28, 8, 2, 5, SW5[1]); p.rect(15, 8, 2, 5, SW5[1]); p.vl(3, 3, 2, SW5[1]); p.vl(28, 3, 2, SW5[1]); }],
  ['taburete', 'Taburete de tronco', 'Stump stool', 'mueble', null, true, [['log', 1]], [12, 12, 6, 10], p => { p.rect(2, 4, 8, 7, SW5[2]); p.vl(2, 4, 7, SW5[1]); p.ell(6, 4, 4, 2, SW5[4]); p.ell(6, 4, 2, 1, SW5[3]); p.set(6, 4, SW5[1]); }],
  ['saco', 'Saco de dormir', 'Sleeping bag', 'mueble', null, false, [['sv_fibra', 6], ['sv_cuerda', 1]], [16, 12, 8, 10], p => { p.rect(1, 3, 14, 7, C('#3a6a3a')); p.rect(1, 3, 5, 7, C('#e8e0d0')); p.hl(1, 3, 14, C('#5a8a5a')); p.hl(6, 6, 8, C('#2a4a2a')); }],
  ['hamaca', 'Hamaca', 'Hammock', 'mueble', [[0, 0], [1, 0]], true, [['sv_tablon', 2], ['sv_cuerda', 3]], [32, 18, 8, 16], p => { p.rect(1, 2, 2, 15, SW5[1]); p.rect(29, 2, 2, 15, SW5[1]); for (let x = 3; x < 29; x++) { const y = 5 + Math.round(4 * Math.sin(Math.PI * (x - 3) / 25)); p.vl(x, y, 3, C(x % 4 < 2 ? '#c84a3a' : '#e8d8a8')); } }],
  ['tienda', 'Tienda de campaña', 'Tent', 'mueble', [[0, 0], [1, 0]], true, [['sv_fibra', 8], ['sv_tablon', 2], ['sv_cuerda', 2]], [32, 26, 8, 24], p => { p.poly([[1, 24], [16, 2], [31, 24]], C('#a87a3a')); p.poly([[9, 24], [16, 9], [23, 24]], C('#3a2410')); p.line(16, 2, 16, 24, C('#7a5228')); p.line(1, 24, 16, 2, C('#c89a52')); p.set(0, 25, SW5[1]); p.set(31, 25, SW5[1]); }],
  ['est_r', 'Estandarte rojo', 'Red banner', 'deco', null, true, [['sv_fibra', 3], ['sv_tablon', 1]], [12, 28, 6, 26], svBanner('#c8202a')],
  ['est_a', 'Estandarte azul', 'Blue banner', 'deco', null, true, [['sv_fibra', 3], ['sv_tablon', 1]], [12, 28, 6, 26], svBanner('#2a4ac8')],
  ['est_v', 'Estandarte verde', 'Green banner', 'deco', null, true, [['sv_fibra', 3], ['sv_tablon', 1]], [12, 28, 6, 26], svBanner('#2a8a3a')],
  ['est_m', 'Estandarte morado', 'Purple banner', 'deco', null, true, [['sv_fibra', 3], ['sv_tablon', 1]], [12, 28, 6, 26], svBanner('#7a2a9a')],
  ['cuadro_m', 'Cuadro del mar', 'Sea painting', 'deco', null, false, [['sv_tablon', 1], ['sv_fibra', 1]], [16, 14, 8, 12], svPainting(1)],
  ['cuadro_b', 'Cuadro del bosque', 'Forest painting', 'deco', null, false, [['sv_tablon', 1], ['sv_fibra', 1]], [16, 14, 8, 12], svPainting(0)],
  ['estatua', 'Estatua de piedra', 'Stone statue', 'deco', null, true, [['piedra', 10]], [14, 28, 7, 26], p => { p.rect(2, 22, 10, 5, SS5[2]); p.hl(2, 22, 10, SS5[3]); p.ell(7, 6, 3, 3, SS5[3]); p.rect(4, 9, 6, 10, SS5[3]); p.vl(4, 9, 10, SS5[2]); p.rect(5, 19, 4, 3, SS5[2]); p.line(10, 10, 12, 4, SS5[3]); p.set(6, 6, SS5[1]); }],
  ['calavera', 'Calavera', 'Skull', 'deco', null, true, [['hueso', 2]], [10, 10, 5, 8], p => { p.ell(5, 4, 4, 4, SBN); p.rect(3, 7, 4, 2, SBN); p.rect(3, 4, 1, 2, SDK); p.rect(6, 4, 1, 2, SDK); p.set(5, 6, SDK); }],
  ['huesos', 'Montón de huesos', 'Bone pile', 'deco', null, false, [['hueso', 3]], [14, 8, 7, 6], p => { p.line(1, 6, 9, 2, SBN); p.line(4, 2, 12, 6, SBN); p.line(2, 7, 12, 7, SBN); p.ell(10, 3, 2, 2, SBN); p.set(10, 3, SDK); }],
  ['trampa', 'Trampa de pinchos', 'Spike trap', 'deco', null, false, [['ore1', 2], ['sv_tablon', 1]], [14, 8, 7, 6], p => { p.rect(1, 5, 12, 2, SW5[1]); for (const x of [2, 5, 8, 11]) { p.vl(x, 1, 4, SM4[3]); p.set(x, 1, SWH); } }],
  ['cepo', 'Cepo', 'Snare trap', 'deco', null, false, [['ore1', 3], ['sv_cuerda', 1]], [14, 8, 7, 6], p => { p.ell(7, 5, 6, 2, SM4[1]); for (let x = 2; x < 13; x += 2) p.set(x, 3, SM4[3]); p.rect(6, 4, 2, 2, SM4[2]); }],
  ['colmena', 'Colmena', 'Beehive', 'granja', null, true, [['sv_tablon', 2], ['sv_fibra', 3], ['sv_resina', 1]], [12, 18, 6, 16], p => { p.rect(5, 12, 2, 5, SW5[1]); p.ball(6, 7, 5, 6, pal(['#a87a20', '#d8a830', '#f0c850', '#fff0a0'])); p.hl(2, 5, 8, C('#a87a20')); p.hl(2, 9, 8, C('#a87a20')); p.set(6, 10, SDK); }],
  ['compost', 'Compostera', 'Compost bin', 'granja', null, true, [['sv_tablon', 4]], [14, 14, 7, 12], p => { p.rect(1, 4, 12, 9, SW5[2]); p.vl(4, 4, 9, SW5[1]); p.vl(9, 4, 9, SW5[1]); p.rect(2, 3, 10, 2, C('#4a6a2a')); p.set(4, 2, C('#6ab03a')); p.set(8, 2, C('#8a6a3a')); }],
  ['lluvia', 'Barril de lluvia', 'Rain barrel', 'granja', null, true, [['sv_tablon', 3], ['sv_resina', 1]], [12, 16, 6, 14], p => { svBarrel(p); p.ell(6, 2, 4, 1, C('#3a8ad8')); }],
  ['totem', 'Tótem tallado', 'Carved totem', 'deco', null, true, [['log', 4]], [12, 28, 6, 26], p => { const cs = ['#c8402a', '#2a7ac8', '#e0b030']; for (let k = 0; k < 3; k++) { const y = 2 + k * 8; p.rect(2, y, 8, 8, SW5[2 + (k % 2)]); p.rect(3, y + 2, 2, 2, C(cs[k])); p.rect(7, y + 2, 2, 2, C(cs[k])); p.hl(4, y + 5, 4, SDK); } p.rect(0, 3, 12, 2, C('#c8402a')); p.rect(4, 26, 4, 2, SW5[1]); }],
  ['fuente', 'Fuente de piedra', 'Stone fountain', 'deco', [[0, 0], [1, 0]], true, [['piedra', 12], ['sv_agua', 2]], [32, 22, 8, 20], p => { p.ell(16, 15, 15, 6, SS5[2]); p.ell(16, 14, 13, 4, C('#3a7ab8')); p.rect(14, 4, 4, 10, SS5[3]); p.ell(16, 4, 4, 2, C('#8ac8f0')); p.set(11, 8, C('#bfe6ff')); p.set(21, 7, C('#bfe6ff')); p.set(13, 11, C('#bfe6ff')); }],
  ['reloj', 'Reloj de sol', 'Sundial', 'deco', null, true, [['piedra', 4], ['ore1', 1]], [14, 12, 7, 10], p => { p.ell(7, 8, 6, 3, SS5[2]); p.ell(7, 7, 5, 2, SS5[3]); p.line(7, 7, 10, 2, SM4[1]); for (const [x, y] of [[2, 7], [12, 7], [7, 5], [7, 9]]) p.set(x, y, SS5[1]); }],
  ['mesita', 'Mesita de noche', 'Nightstand', 'mueble', null, true, [['sv_tablon', 2]], [12, 12, 6, 10], p => { p.rect(1, 3, 10, 8, SW5[2]); p.hl(1, 3, 10, SW5[4]); p.hl(2, 7, 8, SW5[1]); p.set(6, 5, SM4[3]); p.rect(5, 0, 2, 3, SWH); p.set(5, 0, SFI[2]); }],
  ['armero', 'Armero', 'Weapon rack', 'mueble', null, true, [['sv_tablon', 3], ['ore1', 1]], [16, 22, 8, 20], p => { p.rect(1, 3, 14, 17, SW5[1]); p.hl(1, 6, 14, SW5[3]); p.hl(1, 15, 14, SW5[3]); p.vl(4, 4, 14, SM4[3]); p.hl(3, 15, 3, SW5[4]); p.vl(8, 4, 14, SW5[3]); p.rect(9, 5, 3, 3, SM4[2]); p.vl(12, 2, 16, SW5[4]); p.set(12, 1, SM4[3]); }],
  ['maniqui', 'Maniquí de armadura', 'Armour stand', 'mueble', null, true, [['sv_tablon', 2], ['ore1', 2]], [12, 26, 6, 24], p => { p.rect(5, 18, 2, 6, SW5[1]); p.rect(2, 23, 8, 2, SW5[2]); p.rect(2, 6, 8, 12, SM4[2]); p.vl(2, 6, 12, SM4[1]); p.hl(2, 6, 8, SM4[3]); p.hl(3, 11, 6, SM4[1]); p.ell(6, 3, 3, 3, C('#d8c8a8')); }],
  ['jarron', 'Jarrón de barro', 'Clay vase', 'deco', null, true, [['sv_ladrillo', 2]], [10, 14, 5, 12], p => { const c = C('#a8482e'); p.ell(5, 8, 4, 5, c); p.rect(4, 2, 3, 3, c); p.hl(3, 1, 5, C('#c86a48')); p.hl(1, 8, 8, C('#e8c890')); p.vl(2, 6, 5, C('#7a3020')); }],
  ['candelabro', 'Candelabro', 'Candelabra', 'deco', null, true, [['ore1', 2], ['sv_resina', 1]], [10, 18, 5, 16], p => { const g = C('#c8a040'); p.rect(3, 14, 4, 3, g); p.vl(5, 6, 8, g); p.hl(1, 6, 9, g); p.rect(1, 2, 2, 4, SWH); p.rect(4, 1, 2, 5, SWH); p.rect(7, 2, 2, 4, SWH); p.set(1, 1, SFI[2]); p.set(4, 0, SFI[2]); p.set(7, 1, SFI[2]); }],
  ['seto', 'Seto', 'Hedge', 'pared', null, true, [['sv_fibra', 3], ['sv_semilla', 1]], [16, 20, 8, 18], p => { p.ball(8, 10, 8, 9, SGR); for (const [x, y] of [[4, 6], [10, 4], [7, 12], [12, 10]]) p.set(x, y, C('#7ac85a')); }],
  ['lena', 'Pila de leña', 'Firewood pile', 'deco', null, true, [['log', 3]], [16, 12, 8, 10], p => { for (const [x, y] of [[3, 9], [8, 9], [13, 9], [5, 5], [11, 5], [8, 2]]) { p.ell(x, y, 2, 2, SW5[3]); p.set(x, y, SW5[4]); } }],
  ['mapa', 'Mesa de mapas', 'Map table', 'mueble', [[0, 0], [1, 0]], true, [['sv_tablon', 4], ['sv_fibra', 2]], [32, 20, 8, 18], p => { p.rect(1, 6, 30, 4, SW5[3]); p.hl(1, 6, 30, SW5[4]); p.rect(2, 10, 2, 9, SW5[1]); p.rect(28, 10, 2, 9, SW5[1]); p.rect(4, 4, 22, 4, C('#e8d8a8')); p.line(6, 5, 14, 7, C('#c84a3a')); p.set(20, 5, C('#3a6ab8')); p.set(22, 6, C('#3a8a3a')); }],
  ['alf_piel', 'Alfombra de piel', 'Fur rug', 'deco', null, false, [['sv_fibra', 4]], [16, 10, 8, 8], p => { p.ell(8, 5, 7, 4, C('#a8885a')); p.ell(8, 5, 5, 2, C('#c8a87a')); for (const [x, y] of [[1, 2], [15, 2], [1, 8], [15, 8]]) p.set(x, y, C('#8a6a3a')); }],
];
// estados: hoguera apagada
XSPR.sv3_hoguera0 = () => ({ c: xPix(18, 18, p => { svLogsRing(p); p.ell(9, 13, 4, 2, SS5[1]); p.set(8, 13, SFI[0]); p.set(10, 12, SFI[1]); }), ax: 9, ay: 16 });
for (const [k, es, en, cat, fp, solid, cost, dim, draw] of SV3_F) {
  let f = 'sv3_' + k; if (typeof draw === 'string') f = draw; else { const [w, h, ax, ay] = dim; XSPR[f] = () => ({ c: xPix(w, h, draw), ax, ay }); }
  const tool = cost.some(c => c[0] === 'piedra' || c[0] === 'ore1') && !cost.some(c => c[0] === 'log' || c[0] === 'sv_tablon') ? 'mineria' : 'tala';
  svBkAdd('sv_' + k, Object.assign({ n: L2(es, en), f, cost, tool, svCat: cat }, fp ? { fp } : {}, solid ? {} : { solid: false })); }
// camas, luces, fuegos y cocinas que reconoce el resto del modo
for (const f of ['sv3_saco', 'sv3_hamaca', 'sv3_tienda']) SV_BEDS.add(f);
const SV3_LIGHT = { sv3_hoguera: [8, 70, 'rgba(255,150,60,0.6)'], sv3_brasero: [16, 58, 'rgba(255,150,60,0.55)'], sv3_farol: [24, 60, 'rgba(255,200,110,0.55)'], sv3_linterna: [10, 44, 'rgba(110,190,255,0.5)'], sv3_lcristal: [12, 44, 'rgba(120,230,255,0.5)'], sv3_candelabro: [14, 40, 'rgba(255,210,120,0.5)'], sv3_mesita: [10, 22, 'rgba(255,210,120,0.45)'], sv3_horno: [8, 34, 'rgba(255,150,60,0.45)'] };
const SV3_LIGHTF = new Set(['btorch', 'lamp', 'fireplace', 'campfire'].concat(Object.keys(SV3_LIGHT)));
const SV3_WARM = new Set(['fireplace', 'sv3_hoguera', 'sv3_brasero', 'sv3_horno', 'sv3_caldero']);

// ---------- ingredientes comodín: '@hierba' (cualquier hierba), '@pez' (cualquier pescado crudo) ----------
const SV3_ANY = { '@hierba': id => /^herb\d+$/.test(id), '@pez': id => !!(ITEMS[id] && ITEMS[id].fish) };
const SV3_ANYN = { '@hierba': () => L2('hierbas', 'herbs'), '@pez': () => L2('pescado crudo', 'raw fish') };
function svHave(id) { if (id === 'log') return logCount(); const f = SV3_ANY[id]; if (!f) return countItem(id); let n = 0; for (const s of G.P.inv) if (s && f(s.id)) n += s.q || 1; return n; }
function svTakeAny(id, q) { const f = SV3_ANY[id], P = G.P; let left = q; for (let i = P.inv.length - 1; i >= 0 && left > 0; i--) { const s = P.inv[i]; if (!s || !f(s.id)) continue; const n = s.q || 1; if (n <= left) { left -= n; P.inv.splice(i, 1); } else { s.q -= left; left = 0; } } uiDirty.inv = true; return left === 0; }
const svIngN = id => id === 'log' ? L2('troncos', 'logs') : SV3_ANYN[id] ? SV3_ANYN[id]() : ITEMS[id] ? ITEMS[id].n : id;
hookAround('bkHave', (next, id) => SV3_ANY[id] ? svHave(id) : next(id));
hookAround('takeItem', (next, id, q) => SV3_ANY[id] ? svTakeAny(id, q) : next(id, q));
hookAfter('bkCostTxt', r => typeof r === 'string' && r.includes('@') ? r.replace(/@hierba/g, SV3_ANYN['@hierba']()).replace(/@pez/g, SV3_ANYN['@pez']()) : undefined);

// ---------- recetas de supervivencia (materiales y comida): sin mesa, en la mesa, junto al fuego o junto al agua ----------
const SV3_RCP = [['sv_tablon', 4, [['log', 1]], 0], ['sv_fibra', 3, [['@hierba', 1]], 0], ['sv_cuerda', 1, [['sv_fibra', 3]], 0], ['sv_agua', 1, [], 'water'],
  ['sv_carbon', 2, [['log', 1]], 'fire'], ['sv_ladrillo', 2, [['piedra', 1], ['sv_agua', 1]], 'fire'], ['sv_vidrio', 1, [['piedra', 2], ['sv_carbon', 1]], 'fire'],
  ['sv_polvora', 1, [['sv_carbon', 2], ['hueso', 1]], 'bench'], ['sv_resina', 1, [['log', 2]], 'bench'], ['sv_semilla', 1, [['log', 2], ['@hierba', 1]], 'bench'],
  ['sv_sopa', 1, [['@pez', 1], ['sv_agua', 1], ['@hierba', 1]], 'fire'], ['sv_estofado', 1, [['@pez', 2], ['sv_agua', 1], ['@hierba', 2]], 'fire'], ['sv_brocheta', 1, [['@pez', 2], ['sv_tablon', 1]], 'fire'],
  ['sv_pan_bellota', 2, [['sv_semilla', 2], ['sv_agua', 1]], 'fire'], ['sv_te', 1, [['@hierba', 2], ['sv_agua', 1]], 'fire'], ['sv_zumo', 1, [['@hierba', 1], ['sv_agua', 1]], 0],
  ['sv_jarabe', 1, [['sv_miel', 1], ['@hierba', 2]], 'fire'], ['sv_venda', 1, [['sv_fibra', 3], ['sv_resina', 1]], 'bench'], ['sv_bengala', 2, [['sv_polvora', 1], ['sv_tablon', 1]], 'bench'], ['sv_abono', 2, [['hueso', 1]], 0]];
const SV3_NEED = { water: () => L2('junto al agua (o un pozo)', 'next to water (or a well)'), fire: () => L2('junto a un fuego encendido, horno o caldero', 'next to a lit fire, oven or cauldron'), bench: () => L2('junto a la mesa de trabajo', 'next to the workbench') };
function svNearF(fset, r, lit) { const P = G.P, M = G.map; if (!M || !M.objs) return null; const [px, py] = svPTile();
  for (let y = py - r; y <= py + r; y++) for (let x = px - r; x <= px + r; x++) { const i = tileAt(M, x, y); if (i < 0) continue; const oi = M.objAt[i]; if (oi < 0) continue; const o = M.objs[oi]; if (!o || o.hidden) continue;
    const f = o.k === 'furn' ? o.f : o.k; if (fset.has(f) && (!lit || svFireLit(o))) return o; } return null; }
const SV3_COOK = new Set(['sv3_hoguera', 'sv3_brasero', 'sv3_horno', 'sv3_caldero', 'fireplace', 'campfire', 'kitoven']);
const svNeedOk = n => !n || (n === 'bench' ? svNearBench() : n === 'fire' ? !!svNearF(SV3_COOK, 4, true) : n === 'water' ? (svNearWater(2) || !!svNearF(new Set(['sv3_pozo', 'sv3_lluvia']), 3)) : true);
function svNearWater(r) { const M = G.map, [px, py] = svPTile(); for (let y = py - r; y <= py + r; y++) for (let x = px - r; x <= px + r; x++) { const i = tileAt(M, x, y); if (i >= 0 && (M.ter[i] === T.WATER || M.ter[i] === T.DEEP)) return true; } return false; }
function svRcpMenu(only) { if (!svOn()) return; const P = G.P, list = SV3_RCP.filter(r => !only || r[3] === only);
  const rows = list.map((r, i) => { const [out, n, ing, need] = r, ok = svNeedOk(need), have = ing.every(([id, q]) => svHave(id) >= q);
    return `<div class="srow ${ok && have ? '' : 'dim'}">${iconHTML(ITEMS[out].icon, 22)}<div class="sn"><b>${esc(ITEMS[out].n)}${n > 1 ? ' ×' + n : ''}</b><small>${ing.length ? ing.map(([id, q]) => q + ' ' + esc(svIngN(id)) + ' (' + svHave(id) + ')').join(' · ') : L2('gratis', 'free')}${need ? ' · ' + esc(SV3_NEED[need]()) : ''}</small></div><button class="btn sm" data-svr3="${SV3_RCP.indexOf(r)}" ${ok && have ? '' : 'disabled'}>${L2('Hacer', 'Make')}</button></div>`; }).join('');
  openModal(`<div class="frame"><h3>🧰 ${only === 'fire' ? L2('Cocinar', 'Cook') : L2('Objetos de supervivencia', 'Survival items')}</h3><p class="hint">${L2('Materiales y comida que solo existen en este modo. La comida caliente y el jarabe curan el resfriado.', 'Materials and food that only exist in this mode. Hot food and syrup cure colds.')}</p><div class="slist">${rows}</div><div class="row"><button class="btn" id="mclose">${L2('Cerrar', 'Close')}</button></div></div>`);
  $('#mclose').onclick = closeModal; $$('#modal [data-svr3]').forEach(b => b.onclick = () => { svRcpMake(SV3_RCP[+b.dataset.svr3]); svRcpMenu(only); }); }
function svRcpMake(r) { const P = G.P, [out, n, ing, need] = r; if (!svNeedOk(need)) { toast(L2('Necesitas estar: ', 'You need to be: ') + SV3_NEED[need](), 'warn', 3); return; }
  if (!ing.every(([id, q]) => svHave(id) >= q)) { toast(L2('Te faltan materiales', 'You are missing materials'), 'warn'); return; }
  for (const [id, q] of ing) { if (id === 'log') takeLogs(q); else takeItem(id, q); } if (!giveItem(out, n)) toast(L2('Inventario lleno', 'Inventory full'), 'warn'); sfx(need === 'fire' ? 'fire' : 'equip'); uiDirty.inv = true; markDirty(); }

// ---------- casilla de construir (🧱) en la barra de abajo ----------
const svSlotOk = id => !!(ITEMS[id] && (ITEMS[id].bk && BK[ITEMS[id].bk] && BK[ITEMS[id].bk].cat !== 'x' && !BK[ITEMS[id].bk].sys || id === 'sv_semilla' || ITEMS[id].svDig));   // 7.63: también las palas
function svSlotEnsure() { if ($('#hbBld') || !svOn()) return; const bar = $('#hotbar'); if (!bar) return; const b = document.createElement('button'); b.className = 'hb'; b.id = 'hbBld'; b.title = L2('Construir: colocar delante (mantén pulsado para elegir)', 'Build: place in front (long-press to choose)'); b.setAttribute('aria-label', b.title);
  bar.insertBefore(b, $('#hbFree') || null); let lp = null, done = false;
  b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); b.classList.add('down'); done = false; lp = setTimeout(() => { done = true; svSlotPick(); }, 550); });
  const up = e => { b.classList.remove('down'); clearTimeout(lp); if (!done && e.type === 'pointerup') svSlotUse(); }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); }
function svSlotRefresh() { const b = $('#hbBld'); if (!b || !svOn()) return; const s = G.P.sv.slot, key = (s || '-') + (s && s[0] !== '#' ? countItem(s) : '');
  if (b.dataset.k === key) return; b.dataset.k = key;
  b.innerHTML = s === '#break' ? iconHTML(['hammer'], 24) + '<em>🔨</em>' : s && ITEMS[s] ? iconHTML(ITEMS[s].icon, 24) + `<em>${countItem(s)}</em>` : '<b class="hbplus">🧱</b>'; b.classList.toggle('off', !!(s && s[0] !== '#' && !countItem(s))); }
function svSlotPick() { if (!svOn()) return; const P = G.P, seen = new Set(), list = [];
  for (const s of P.inv) { if (!s || seen.has(s.id) || !svSlotOk(s.id)) continue; seen.add(s.id); list.push(s.id); }
  openModal(`<div class="frame"><h3>🧱 ${L2('Casilla de construir', 'Build slot')}</h3><p class="hint">${L2('Equipa un bloque, mueble o semilla: tócala para ponerlo delante de ti, donde quieras. Con 🔨 Romper quitas lo de delante (lo tuyo vuelve al inventario). Mantén pulsada la casilla para cambiar.', 'Equip a block, furniture or seed: tap it to place it in front of you, anywhere. With 🔨 Break you remove what is in front (your things go back to the inventory). Long-press the slot to change.')}</p>
    <div class="slist"><div class="srow">${iconHTML(['hammer'], 22)}<div class="sn"><b>🔨 ${L2('Romper', 'Break')}</b><small>${L2('Paredes, suelos, muebles, árboles, rocas y retoños', 'Walls, floors, furniture, trees, rocks and saplings')}</small></div><button class="btn sm ${P.sv.slot === '#break' ? 'gold' : ''}" data-svs="#break">${P.sv.slot === '#break' ? '✓' : L2('Equipar', 'Equip')}</button></div>
    ${list.map(id => `<div class="srow">${iconHTML(ITEMS[id].icon, 22)}<div class="sn"><b>${esc(ITEMS[id].n)}</b><small>×${countItem(id)}</small></div><button class="btn sm ${P.sv.slot === id ? 'gold' : ''}" data-svs="${id}">${P.sv.slot === id ? '✓' : L2('Equipar', 'Equip')}</button></div>`).join('') || `<p class="hint">${L2('No tienes bloques. Fabrícalos en ⛏ › Fabricar › Bloques y muebles.', 'You have no blocks. Craft them in ⛏ › Craft › Blocks and furniture.')}</p>`}</div>
    <div class="row">${P.sv.slot ? `<button class="btn danger" id="svsX">${L2('Desequipar', 'Unequip')}</button>` : ''}<button class="btn" id="svsC">${L2('Cerrar', 'Close')}</button></div></div>`);
  $('#svsC').onclick = closeModal; const x = $('#svsX'); if (x) x.onclick = () => { P.sv.slot = null; markDirty(); svSlotRefresh(); closeModal(); };
  $$('#modal [data-svs]').forEach(b => b.onclick = () => { P.sv.slot = b.dataset.svs; markDirty(); svSlotRefresh(); closeModal(); toast('🧱 ' + (P.sv.slot === '#break' ? L2('Romper', 'Break') : ITEMS[P.sv.slot].n), 'info', 2); }); }
function svSlotUse() { const P = G.P, M = G.map; if (!svIn() || P.dead || P.ghost) return; const s = P.sv.slot; if (!s) { svSlotPick(); return; } const [x, y] = svFront();
  if (s === '#break') { const i = tileAt(M, x, y); if (i < 0 || (M.objAt[i] < 0 && !bldAt(M, x, y, 0))) { toast(L2('No hay nada que romper delante.', 'There is nothing to break in front.'), 'info', 2); return; } if (!bldZone(M, x, y)) { toast(L2('Aquí no se puede construir.', 'You cannot build here.'), 'warn', 2); return; } bldRemoveAt(x, y); return; }
  if (!countItem(s)) { toast(L2('No te quedan: ', 'None left: ') + ITEMS[s].n, 'warn', 2); return; }
  if (s === 'sv_semilla') { svPlant(M, x, y); return; }
  const k = ITEMS[s].bk; if (!k || !BK[k]) return; if (!bldZone(M, x, y)) { toast(L2('Aquí no se puede construir.', 'You cannot build here.'), 'warn', 2); return; }
  if (!bldCanPlace(M, k, x, y)) { sfx('hurt'); toast(L2('No cabe ahí: necesitas un sitio libre y llano delante de ti.', 'It does not fit there: you need a free, flat spot in front of you.'), 'warn', 2); return; }
  if (bldPlace(k, x, y) && svCr()) giveItem(s, 1, true); }
document.addEventListener('keydown', e => { if (!svOn() || e.repeat || G.paused || ($('#modal') && !$('#modal').hidden) || /INPUT|TEXTAREA/.test((e.target && e.target.tagName) || '')) return; if (e.code === 'KeyB') { if (e.shiftKey) svSlotPick(); else svSlotUse(); } else if (e.code === 'Slash') { e.preventDefault(); svCmdOpen(); } });

// ---------- árboles talados que no vuelven, semillas y retoños ----------
function svTreeDrops(o) { const r = Math.random(), n = r < 0.15 ? 2 : r < 0.75 ? 1 : 0; const got = []; if (n) { giveItem('sv_semilla', n, true); got.push('🌱 +' + n + ' ' + ITEMS.sv_semilla.n); } if (Math.random() < 0.25) { giveItem('sv_resina', 1, true); got.push('+1 ' + ITEMS.sv_resina.n); } if (got.length) toast(got.join(' · '), 'loot', 2); }
function svTreeGone(M, o) { if (o.svDone) return; o.svDone = 1; o.respawn = 0;
  if (o.svPlant) { svPlantDel(o.svPlant); } else { bldPut({ m: M.id, x: o.tx, y: o.ty, L: 2, k: 'clr' }); bldSave(); bldApply(M); }
  if (!o.hidden) svHide(o); svTreeDrops(o); markDirty(); }
// lo quitado en Supervivencia no vuelve a crecer (en el modo Normal sí, como siempre)
hookAround('forestBusy', (next, m, x, y) => /^sv[0-9a-z]{6}_/.test(m || '') ? true : next(m, x, y));
SV3.mute = /volverá a crecer|grow back/;
hookBefore('toast', m => { if (svOn() && typeof m === 'string' && SV3.mute.test(m)) return HOOK_SKIP; });
// quitar con el martillo o la casilla 🔨: retoños y árboles plantados, lo puesto en creativo no da objetos, semillas al quitar árboles
hookAround('bldRemoveAt', (next, x, y) => { const M = G.map, P = G.P; if (!svOn() || !M || !M.svr) return next(x, y);
  const i = tileAt(M, x, y), oi = i >= 0 ? M.objAt[i] : -1, o = oi >= 0 ? M.objs[oi] : null;
  if (o && o.svPlant) { const rec = (P.sv.pl || []).find(q => q.id === o.svPlant); svPlantDel(o.svPlant); if (rec && !rec.g) giveItem('sv_semilla', 1, true); else { giveItem('log' + Math.min(11, WOODT[o.sp] || 1), 2, true); svTreeDrops(o); } sfx('chop'); markDirty(); return; }
  const tree = o && o.k === 'tree' && !o.bk && !o.hidden ? o : null, f0 = bldAt(M, x, y, 0); let key = null, k = null;
  if (o && o.bk && !o.bremote) { key = bkey(M.id, o.tx, o.ty, 1); k = o.bk; } else if (!o && f0 && !f0.remote) { key = bkey(M.id, x, y, 0); k = f0.k; }
  const n0 = k ? countItem('bk_' + k) : 0, wasCr = !!(key && P.sv.crB && P.sv.crB[key]), r = next(x, y);
  if (key && !bldMine().has(key) && wasCr) { if (P.sv.crB) delete P.sv.crB[key]; if (countItem('bk_' + k) > n0) takeItem('bk_' + k, 1); }
  if (tree && tree.hidden) { tree.svDone = 1; svTreeDrops(tree); }
  return r; });
function svPlantSp(M, i) { const rk = M.bio && M.bio[i] < SV_BK.length ? SV_BK[M.bio[i]] : 'valle', L = SV_TREES[rk] || SV_TREES.valle, tot = L.reduce((a, q) => a + q[1], 0); let r = Math.random() * tot; for (const [k, w] of L) { r -= w; if (r < 0) return k; } return L[0][0]; }
function svPlantAdd(rec) { for (const id in G.maps) { const M = G.maps[id]; if (!M || !M.svr || svParse(id).k !== SV.key || (rec.L | 0) !== (M.svr.L | 0)) continue; const x = rec.w[0] - M.svr.X0, y = rec.w[1] - M.svr.Y0; if (x < 1 || y < 1 || x >= M.w - 1 || y >= M.h - 1) continue;
  if (M.objs.some(o => o.svPlant === rec.id && !o.hidden)) continue; const i = tileAt(M, x, y); if (M.objAt[i] >= 0) continue; const o = addObj(M, 'tree', x, y, { sp: rec.sp, v: 0, svPlant: rec.id }); if (!rec.g) o.st = 'sapling'; } }
function svPlantDel(id) { const P = G.P; P.sv.pl = (P.sv.pl || []).filter(q => q.id !== id); for (const k in G.maps) { const M = G.maps[k]; if (!M || !M.svr) continue; for (const o of M.objs) if (o.svPlant === id && !o.hidden) { const m0 = G.map; G.map = M; try { svHide(o); } finally { G.map = m0; } } } }
function svPlant(M, x, y) { const P = G.P, i = tileAt(M, x, y); if (i < 0) return; const t = M.ter[i]; if (M.svr && M.svr.L) { sfx('hurt'); toast('🌱 ' + L2('Los árboles necesitan el sol: plántalos en la superficie.', 'Trees need sunlight: plant them on the surface.'), 'warn', 3); return; }
  const ok = (t === T.GRASS || t === T.DIRT || t === T.SNOW || t === T.SAND || t === T.MUD || t === T.ASH || t === T.DUSK) && M.objAt[i] < 0 && !bldAt(M, x, y, 0) && bldZone(M, x, y) && bldGroundOk(M, x, y);
  if (!ok) { sfx('hurt'); toast(L2('Planta la semilla delante de ti, en tierra libre (hierba, tierra, arena o nieve), sin suelos construidos.', 'Plant the seed in front of you on free ground (grass, dirt, sand or snow), not on built floors.'), 'warn', 4); return; }
  P.sv.pl = P.sv.pl || []; if (P.sv.pl.length >= 400) { toast(L2('Ya tienes demasiados árboles plantados.', 'You already have too many planted trees.'), 'warn'); return; }
  const rec = { id: svNow().toString(36) + Math.floor(Math.random() * 1296).toString(36), w: [M.svr.X0 + x, M.svr.Y0 + y], t: svNow(), sp: svPlantSp(M, i) }; if (M.svr.L) rec.L = M.svr.L;
  P.sv.pl.push(rec); if (!svCr()) takeItem('sv_semilla', 1); svPlantAdd(rec); sfx('equip'); burst(x * 16 + 8, y * 16 + 12, 8, { sp: 25, up: 25, g: 60, life: 0.5, c: ['#6ab03a', '#8a5a2a'] }); toast('🌱 ' + L2('Retoño plantado: crecerá en unos minutos.', 'Sapling planted: it will grow in a few minutes.'), 'job', 3); markDirty(); }
hookAfter('svMakeMap', M => { if (!M || !M.svr || M._svPl || !svOn()) return; M._svPl = 1; for (const rec of G.P.sv.pl || []) svPlantAdd(rec); });
function svPlantTick() { const P = G.P, now = svNow(); for (const rec of P.sv.pl || []) { if (rec.g || now - rec.t < 150000) continue; rec.g = 1; markDirty();
  for (const k in G.maps) { const M = G.maps[k]; if (!M || !M.svr) continue; for (const o of M.objs) if (o.svPlant === rec.id && !o.hidden) { o.st = null; if (M === G.map) burst(o.px, o.py - 14, 10, { sp: 30, up: 40, g: -10, life: 0.8, c: ['#8aff6a', '#5ac04a', '#ffffff'] }); } } } }
function svTreeScan() { const M = G.map, [px, py] = svPTile(); for (let y = py - 3; y <= py + 3; y++) for (let x = px - 3; x <= px + 3; x++) { const i = tileAt(M, x, y); if (i < 0) continue; const oi = M.objAt[i]; if (oi < 0) continue; const o = M.objs[oi]; if (o && o.k === 'tree' && o.st === 'stump' && !o.svDone && !o.bk) svTreeGone(M, o); } }

// ---------- los monstruos fuertes rompen poco a poco tus paredes y puertas ----------
const svWallHp = b => b.door ? 8 : b.fence ? 6 : b === BK.sv_seto ? 10 : ({ wood: 14, sv_abedul: 14, sv_cerezo: 14, stone: 26, sv_arenisca: 24, sv_musgo: 26, brick: 30, crystal: 20, ebony: 40, sv_obsid: 44 })[b.wall] || 18;
function svSiegeTick() { const P = G.P, M = G.map, D = svDiff()[0], mul = D === 'imposible' ? 1.6 : D === 'dificil' ? 1.25 : D === 'facil' ? 0.6 : 1;
  for (const m of G.ents) { if (m.type !== 'mob' || m.map !== M.id || m.remove || m.hp <= 0 || m.dying) continue; if (!(m.svNight || m.elite || (m.lv || 1) >= (P.lv || 1) + 3)) continue; if (m.state !== 'chase' && !m.svNight) continue; if (dist2(m.x, m.y, P.x, P.y) > 224 * 224) continue;
    const mx = Math.floor(m.x / 16), my = Math.floor(m.y / 16), sx = Math.sign(Math.round((P.x - m.x) / 8)), sy = Math.sign(Math.round((P.y - m.y) / 8));
    for (const [dx, dy] of [[sx, 0], [0, sy], [sx, sy]]) { if (!dx && !dy) continue; const i = tileAt(M, mx + dx, my + dy); if (i < 0) continue; const oi = M.objAt[i]; if (oi < 0) continue; const o = M.objs[oi];
      if (!o || !o.bk || !o.bmine || o.bsys || o.hidden) continue; const b = BK[o.bk]; if (!b || b.sys || !(b.wall || b.fence || o.bk === 'sv_seto')) continue;
      const key = bkey(M.id, o.tx, o.ty, 1), d = (SV3.bd.get(key) || 0) + (m.svNight ? 1 : 0.6) * mul; o.hit = 0.2; m.dir = dirFromVec(o.px - m.x, o.py - m.y);
      if (d >= svWallHp(b)) { SV3.bd.delete(key); bldDel(M.id, o.tx, o.ty, 1); bldSave(); bldApply(M); sfx('boom'); burst(o.px, o.py - 10, 14, { sp: 60, up: 50, g: 120, life: 0.7, c: ['#8a6a4a', '#5a5a5a', '#c8c0b0'] });
        if (G.t - SV3.wWarn > 12) { SV3.wWarn = G.t; toast('🧟 ' + L2('Un monstruo ha roto: ', 'A monster broke: ') + b.n, 'warn', 4); } }
      else { SV3.bd.set(key, d); burst(o.px, o.py - 8, 3, { sp: 30, up: 20, g: 90, life: 0.3, c: ['#8a6a4a', '#c8c0b0'] }); if (Math.random() < 0.4) sfx('hit'); }
      break; } } }

// ---------- resfriado ----------
function svWarm() { return !!svNearF(SV3_WARM, 3, true) || !!svNearF(new Set(['campfire']), 3); }
function svColdTick(dt) { const P = G.P, S = P.sv, M = G.map; if (P.dead) return; S.cold = S.cold || 0; S.sick = S.sick || 0; const [px, py] = svPTile(), i = tileAt(M, px, py);
  const home = !!bldAt(M, px, py, 0), warm = svWarm(), night = svNight(), rk = i >= 0 && M.bio && M.bio[i] < SV_BK.length ? SV_BK[M.bio[i]] : '', snowy = rk === 'picos' || rk === 'taiga', wet = svWaterAt(M, P.x, P.y) && !svBoat();
  const D = svDiff()[0], f = D === 'facil' ? 0.6 : D === 'imposible' ? 1.5 : D === 'dificil' ? 1.2 : 1; let dc;
  const lay = (M.svr && M.svr.L) | 0;   // 7.63: bajo tierra no hace frío y el Inframundo calienta
  if (warm || lay >= 9) dc = -4; else if (home || lay) dc = night ? -1 : -2; else { dc = (night ? 0.8 : -0.5) + (snowy ? 0.35 : 0) + (wet ? (night ? 1.2 : 0.4) : 0); if (dc > 0) dc *= f; }
  S.cold = clamp(S.cold + dc * dt, 0, 100);
  if (S.cold >= 100 && S.sick <= 0) { S.sick = 240; S.cold = 60; banner('🤧 ' + L2('Te has resfriado', 'You caught a cold'), L2('Sin casa ni fuego, la noche enfría. Duerme en una cama o toma sopa, té o jarabe.', 'Without a house or fire, the night chills you. Sleep in a bed or have soup, tea or syrup.')); sfx('hurt'); }
  if (S.sick > 0) { S.sick = Math.max(0, S.sick - dt * (warm ? 3 : home ? 1.5 : 1)); S.hun = Math.max(0, (S.hun === undefined ? 100 : S.hun) - dt * 0.08);
    if (SV3.hpS !== undefined && P.hp > SV3.hpS && P.hp - SV3.hpS < P.S.maxhp * 0.05) P.hp = SV3.hpS; SV3.hpS = P.hp;
    SV3.sneeze += dt; if (SV3.sneeze > 9) { SV3.sneeze = 0; floatText(P.x, P.y - 40, L2('¡Achís!', 'Achoo!'), '#d0e8ff'); burst(P.x + DIRV[P.dir][0] * 8, P.y - 22, 5, { sp: 30, up: 10, g: 40, life: 0.4, c: ['#e8f4ff', '#ffffff'] }); }
    if (S.sick <= 0) toast('😊 ' + L2('Ya no estás resfriado.', 'Your cold is gone.'), 'quest', 3); } else SV3.hpS = undefined; }
function svCure(msg) { const S = G.P.sv; const was = (S.sick || 0) > 0; S.sick = 0; S.cold = 0; SV3.hpS = undefined; if (was && msg) toast('😊 ' + L2('Te has curado del resfriado.', 'Your cold is cured.'), 'quest', 3); }
hookBefore('svSleep', () => { SV3.sleepTry = G.t; });
hookAround('transition', (next, fn) => { if (SV3.sleepTry === G.t && svOn()) { SV3.sleepTry = -1; return next(() => { fn(); svCure(true); }); } return next(fn); });

// ---------- moneda de Supervivencia: Vínculo Platinum (plateada, P.sv.vp), solo de los monstruos; el oro no se mueve aquí ----------
const svKillGold = m => Math.max(1, Math.round((2 + (m.lv || 1) * 0.6) * (m.elite ? 3 : 1) * (m.svNight ? 1.4 : 1)));
const svVP = () => (G.P && G.P.sv && G.P.sv.vp) | 0;
const svVPName = () => L2('Vínculo Platinum', 'Platinum Bond');
const svVPIco = sz => iconHTML(['sv3', 'vp'], sz || 14);
function svVPAdd(n) { const S = G.P.sv; S.vp = Math.max(0, (S.vp | 0) + (n | 0)); uiDirty.hud = true; svVPBox(); }
hookAround('killMob', (next, m, ...a) => { if (!svOn() || !m) return next(m, ...a); const P = G.P, v = svCr() ? 0 : svKillGold(m); m.gold = 0; const g0 = P.gold; const r = next(m, ...a); P.gold = g0; SV3.gl = P.gold;
  if (v > 0) { svVPAdd(v); floatText(m.x, m.y - 26, '+' + v + ' VP', '#dfe6f2'); } return r; });
function svGoldTick() { const P = G.P; if (SV3.gl === undefined) { SV3.gl = P.gold; return; } if (P.gold > SV3.gl) { P.gold = SV3.gl; uiDirty.hud = true; if (G.t - SV3.gWarn > 30) { SV3.gWarn = G.t; toast('🪙 ' + L2('En Supervivencia no se gana oro: la moneda es el Vínculo Platinum, que sueltan los monstruos.', 'No gold is earned in Survival: the currency is the Platinum Bond, dropped by monsters.'), 'info', 4); } } else SV3.gl = P.gold; }
/* en la mochila también se ve el Vínculo Platinum en lugar del oro */
hookAfter('renderInv', () => { if (!svOn()) return; for (const g of $$('.goldline:not(.vpline)')) if (/\d+\/\d+\s*$/.test(g.textContent)) { g.classList.add('vpline'); g.innerHTML = `${svVPIco(18)} ${fmt(svVP())} VP · ${G.P.inv.length}/${INV_MAX}`; } });
/* contador plateado en lugar del oro de arriba */
function svVPBox() { const gb = $('#goldbox'); if (!gb) return; let b = $('#vpbox'); if (!svOn()) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement('div'); b.id = 'vpbox'; b.title = svVPName(); b.innerHTML = svVPIco(14) + '<span id="vpT"></span> VP'; gb.parentNode.insertBefore(b, gb.nextSibling); }
  const t = $('#vpT'), v = fmt(svVP()); if (t && t.textContent !== v) t.textContent = v; }
hookBefore('dailyCheck', () => { if (svOn()) return HOOK_SKIP; });
hookAfter('startGame', () => { const P = G.P; SV3.gl = undefined; SV3.keys = null; svVPBox(); if (!svOn()) return;
  if (!P.sv.g2) { P.sv.g2 = 1; const cap = 150 * Math.max(1, P.lv | 0); if (P.gold > cap) P.gold = cap; }
  if (!P.sv.vp3) { P.sv.vp3 = 1; P.sv.vp = (P.sv.vp | 0) + Math.min(P.gold | 0, 150 * Math.max(1, P.lv | 0)); } /* el oro ganado antes en Supervivencia pasa a Vínculo Platinum */
  SV3.gl = P.gold; SV3.keys = new Set(bldMine().keys()); try { P.atlas = playerAtlas(P); } catch (e) { } svSlotEnsure(); svVPBox(); });

// ---------- aspecto: siempre la armadura que llevas, sin casco ni cosméticos (también en los demás jugadores) ----------
hookAround('playerAtlas', (next, P, ...a) => { if (!P || P !== G.P || !svOn()) return next(P, ...a); const c = P.cos, h = P.hideHelm, t = P.cosTint; P.cos = {}; P.hideHelm = 1; P.cosTint = null; try { return next(P, ...a); } finally { P.cos = c; P.hideHelm = h; P.cosTint = t; } });
hookAround('remoteAtlas', (next, r, ...a) => r && G.map && G.map.svr ? next(Object.assign({}, r, { cos: {}, hh: 1 }), ...a) : next(r, ...a));
hookBefore('cosAuraWorld', () => { if (G.map && G.map.svr) return HOOK_SKIP; });
// cualquier clase puede llevar cualquier arma o armadura
hookAround('canEquip', (next, id) => { const it = ITEMS[id]; if (!svOn() || !it || !it.cls) return next(id); const c = it.cls; it.cls = undefined; try { return next(id); } finally { it.cls = c; } });
// la herrería de la mesa de trabajo enseña todos los niveles (allí no hay herrero de ciudad que limite)
hookAround('renderCraft', next => { if (!svOn() || !SHOPS.smith || craftState.town) return next(); const had = Object.prototype.hasOwnProperty.call(SHOPS.smith, 'undefined'); SHOPS.smith.undefined = 99; try { return next(); } finally { if (!had) delete SHOPS.smith.undefined; } });

// ---------- casas medianas con cocina (planos que se montan solos delante de ti) ----------
// W pared · w ventana · D puerta · . suelo · b cama · L antorcha · M mesita · O horno · K encimera · F nevera · S fregadero · t mesa · c silla · H baúl · A alacena · X caldero · B estantería
const SV3_LAYK = { b: 'bed', L: 'torch', M: 'sv_mesita', O: 'sv_horno', K: 'sv_encimera', F: 'sv_nevera', S: 'sv_fregadero', t: 'table', c: 'chair', H: 'chest', A: 'sv_alacena', X: 'sv_caldero', B: 'bookshelf' };
const SV3_HOUSES = [
  ['m_wood', L2('Casa mediana de madera con cocina (9×7)', 'Medium wooden house with kitchen (9×7)'), [['log', 70], ['piedra', 10]], { wall: 'w_wood', win: 'w_woodwin', door: 'door_wood', floor: 'fl_wood' },
    ['WWwWWWwWW', 'WbL.MOKFW', 'W.....S.W', 'W..t.c..W', 'WH..c...W', 'W......LW', 'WWWWDWWWW']],
  ['m_stone', L2('Casa mediana de piedra con cocina (9×7)', 'Medium stone house with kitchen (9×7)'), [['piedra', 70], ['log', 25]], { wall: 'w_stone', win: 'w_crystal', door: 'door_stone', floor: 'fl_stone' },
    ['WWwWWWwWW', 'WbL.MOXKW', 'W......SW', 'W..t.c..W', 'WH..c.A.W', 'W......LW', 'WWWWDWWWW']],
  ['m_birch', L2('Casa de abedul de dos cuartos (11×7)', 'Two-room birch house (11×7)'), [['log', 100], ['piedra', 20], ['sv_vidrio', 2]], { wall: 'w_sv_abedul', win: 'win_sv_abedul', door: 'door_sv_abedul', floor: 'fl_parquet' },
    ['WWwWWWWWwWW', 'WbL.WbLMOKW', 'W...W....FW', 'W.H.D..t.SW', 'W...W..c..W', 'W...W.....W', 'WWDWWWWWDWW']]];
function svLayPlan(lay, mat) { const P = G.P, M = G.map, H = lay.length, W = lay[0].length, dv = DIRV[P.dir] || [0, 1], [ptx, pty] = svPTile();
  const x0 = dv[0] > 0 ? ptx + 2 : dv[0] < 0 ? ptx - 1 - W : ptx - (W >> 1), y0 = dv[1] > 0 ? pty + 2 : dv[1] < 0 ? pty - 1 - H : pty - (H >> 1), out = [], L0 = M.lvl[tileAt(M, ptx, pty)];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const ch = lay[y][x], tx = x0 + x, ty = y0 + y;
    if (ch === 'W') out.push({ x: tx, y: ty, k: mat.wall }); else if (ch === 'w') out.push({ x: tx, y: ty, k: mat.win }); else { out.push({ x: tx, y: ty, k: mat.floor }); if (ch === 'D') out.push({ x: tx, y: ty, k: mat.door }); else if (SV3_LAYK[ch]) out.push({ x: tx, y: ty, k: SV3_LAYK[ch] }); } }
  const clr = new Map(); let ok = true, why = '';
  for (const r of out) { const b = BK[r.k]; for (const [dx, dy] of (b.L === 0 ? null : b.fp) || [[0, 0]]) { const xx = r.x + dx, yy = r.y + dy, i = tileAt(M, xx, yy);
    why = i < 0 || !bldZone(M, xx, yy) ? 'zone' : M.lvl[i] !== L0 ? 'lvl' : !bldGroundOk(M, xx, yy) ? 'ground' : bldAt(M, xx, yy, b.L) ? 'built' : ''; if (why) { ok = false; break; }
    const oi = M.objAt[i]; if (oi >= 0) { const o = M.objs[oi]; if (!o || o.bk || o.svPlant || !CLR_K.has(o.k)) { ok = false; why = o && o.bk ? 'built' : 'obj'; break; } clr.set(o.id, o); } } if (!ok) break; }
  return { ok, out, clr: [...clr.values()], why }; }
function svBuildHouse(h) { const P = G.P, M = G.map; if (!M || !M.svr) return; const [, name, cost, mat, lay] = h;
  const miss = cost.filter(([id, q]) => svHave(id) < q); if (miss.length) { sfx('hurt'); toast(L2('Te faltan materiales', 'You are missing materials') + ': ' + miss.map(([id, q]) => q + ' ' + svIngN(id)).join(', '), 'warn', 4); return; }
  const pl = svLayPlan(lay, mat), W = lay[0].length, H = lay.length;
  const bad = () => { sfx('hurt'); const r = { lvl: L2('hay un desnivel o un acantilado', 'there is a slope or a cliff'), ground: L2('hay agua, lava o escaleras', 'there is water, lava or stairs'), built: L2('ya hay algo construido', 'something is already built there'), obj: L2('hay algo que no se quita solo (setas, huesos, cofres…)', 'there is something that is not cleared by itself (mushrooms, bones, chests…)'), zone: L2('se sale de la zona donde se puede construir', 'it goes outside the area where you can build') }[pl.why] || '';
    toast(L2('No cabe aquí', 'It does not fit here') + ' (' + W + '×' + H + (r ? ', ' + r : '') + '). ' + L2('Mira hacia un sitio llano y despejado: se monta delante de ti.', 'Face a flat, clear spot: it builds in front of you.'), 'warn', 5); };
  if (!pl.ok) return bad();
  for (const o of pl.clr) bldPut({ m: M.id, x: o.tx, y: o.ty, L: 2, k: 'clr' }); if (pl.clr.length) { bldSave(); bldApply(M); }
  if (pl.out.some(r => BK[r.k].L !== 0 && !bldCanPlace(M, r.k, r.x, r.y))) { for (const o of pl.clr) bldDel(M.id, o.tx, o.ty, 2); bldSave(); bldApply(M); return bad(); }
  for (const o of pl.clr) { if (o.k === 'tree') giveItem('log' + Math.min(11, WOODT[o.sp] || 1), 2, true); else if (o.k === 'rock') giveItem('piedra', 3, true); }
  for (const [id, q] of cost) { if (id === 'log') takeLogs(q); else takeItem(id, q); }
  for (const r of pl.out) bldPut({ m: M.id, x: r.x, y: r.y, L: BK[r.k].L, k: r.k }); bldSave(); bldApply(M); sfx('forge'); closeModal(); banner('🏠 ' + name, L2('¡Tu casa está lista! Si tiene cama, puerta y luz, alguien vendrá a vivir en ella.', 'Your house is ready! If it has a bed, a door and a light, someone will come to live in it.')); markDirty(true); }

// ---------- vecinos que se mudan a tus casas (cama + puerta + 8 paredes + una luz a 5 casillas de la cama) ----------
const SV3_RES = [
  ['sv_constructor', 1, L2('Bruno, el constructor', 'Bruno the builder'), L2('Constructor', 'Builder'), LK({ hair: HAIRS.negro, hairStyle: 'short', outfit: 'smith', main: P5(['#3a2a10', '#6a4a1a', '#9a6a28', '#c08a3a', '#e0b060']), sec: P5(['#1a2a4a', '#2a3a6a', '#3a5a8a', '#4a6aa8', '#6a8ac8']) }),
    [['log1', 5, 15], ['piedra', 5, 12], ['sv_tablon', 8, 14], ['sv_cuerda', 2, 10], ['sv_vidrio', 2, 18], ['sv_ladrillo', 4, 16], ['sv_semilla', 1, 8], ['bk_torch', 4, 12], ['bk_w_wood', 4, 20], ['bk_door_wood', 1, 10], ['bk_fl_wood', 8, 16], ['bk_sv_hoguera', 1, 25]],
    [L2('¡Buen sitio para vivir! Si necesitas materiales, aquí los tienes por Vínculo Platinum.', 'Nice place to live! If you need materials, I have them for Platinum Bonds.'), L2('Las monedas plateadas de Vínculo Platinum salen de los monstruos. Cuanto más fuertes, más dan.', 'Silver Platinum Bond coins come from monsters. The stronger they are, the more they give.')]],
  ['sv_cocinera', 2, L2('Tita, la cocinera', 'Tita the cook'), L2('Cocinera', 'Cook'), LK({ g: 'f', hair: HAIRS.castano, hairStyle: 'long', outfit: 'apron', main: P5(['#5a1a1a', '#8a2a2a', '#b84040', '#d86060', '#f0a0a0']), sec: P5(['#e0dcd0', '#ece8e0', '#f6f2ea', '#ffffff', '#ffffff']) }),
    [['pan', 2, 10], ['sv_sopa', 1, 22], ['sv_pan_bellota', 2, 14], ['sv_te', 1, 14], ['sv_zumo', 1, 12], ['sv_miel', 1, 15], ['food1', 1, 18], ['sv_agua', 2, 6]],
    [L2('Una sopa caliente cura el resfriado y quita el hambre.', 'A hot soup cures colds and stops hunger.'), L2('Cocina junto a una hoguera encendida, un horno o un caldero.', 'Cook next to a lit campfire, an oven or a cauldron.')]],
  ['sv_curandera', 3, L2('Lía, la curandera', 'Lía the healer'), L2('Curandera', 'Healer'), LK({ g: 'f', hair: HAIRS.rubio || HAIRS.castano, hairStyle: 'long', outfit: 'robe', main: P5(['#1a3a3a', '#2a5a5a', '#3a7a7a', '#5a9a9a', '#8acaca']), sec: P5(['#e0dcd0', '#ece8e0', '#f6f2ea', '#ffffff', '#ffffff']) }),
    [['pocion1', 2, 30], ['pocion2', 1, 60], ['antidoto', 1, 25], ['sv_venda', 2, 18], ['sv_jarabe', 1, 24], ['sv_abono', 2, 12]],
    [L2('Duerme bajo techo: la noche al raso trae resfriados.', 'Sleep under a roof: nights outdoors bring colds.'), L2('Si te resfrías, no te curas solo tan rápido. Un jarabe lo arregla.', 'If you catch a cold, you heal much slower. A syrup fixes it.')]]];
for (const [id, , n, title, look, , lines] of SV3_RES) NPCS[id] = { n, title, look, lines };
function svHouses() { const out = [], by = new Map(); for (const r of bldMine().values()) { const p = svParse(r.m); if (!p || p.k !== SV.key || r.L !== 1) continue; if (!by.has(r.m)) by.set(r.m, []); by.get(r.m).push(r); }
  for (const [m, L] of by) { const p = svParse(m), X0 = svX0(p.rx) - SV_B, Y0 = svX0(p.ry) - SV_B;
    for (const r of L) { const b = BK[r.k]; if (!b || !SV_BEDS.has(b.f)) continue; let walls = 0, door = 0, light = 0;
      for (const q of L) { if (Math.abs(q.x - r.x) > 5 || Math.abs(q.y - r.y) > 5) continue; const c = BK[q.k]; if (!c) continue; if (c.door) door++; else if (c.wall) walls++; if (SV3_LIGHTF.has(c.f)) light++; }
      if (door && walls >= 8 && light) out.push({ key: bkey(m, r.x, r.y, 1), m, x: r.x, y: r.y, wx: X0 + r.x, wy: Y0 + r.y, L: p.L | 0 }); } }
  return out; }
function svResTick() { const P = G.P, S = P.sv; S.res = S.res || {}; const hs = svHouses(), keys = new Set(hs.map(h => h.key));
  for (const id in S.res) if (!keys.has(S.res[id])) { const d = SV3_RES.find(q => q[0] === id); delete S.res[id]; if (d) toast('🏚 ' + L2('Se ha quedado sin casa: ', 'Lost their home: ') + d[2], 'warn', 4); markDirty(); }
  const used = new Set(Object.values(S.res));
  for (const d of SV3_RES) { if (S.res[d[0]] || hs.length < d[1]) continue; const h = hs.find(q => !used.has(q.key)); if (!h) break; S.res[d[0]] = h.key; used.add(h.key); S.resMet = S.resMet || {}; const first = !S.resMet[d[0]]; S.resMet[d[0]] = 1;
    banner('🏠 ' + d[2], first ? L2('¡Se ha mudado a una de tus casas!', 'Has moved into one of your houses!') : L2('Ha vuelto a una de tus casas.', 'Is back in one of your houses.')); sfx('quest'); markDirty(true); } }
// el vecino aparece en el mapa donde está su cama (o en el margen del mapa de al lado)
function svResSpawn() { const P = G.P, M = G.map, S = P.sv; SV3.resE = SV3.resE || {}; const hs = new Map(svHouses().map(h => [h.key, h]));
  for (const d of SV3_RES) { const id = d[0], key = S.res && S.res[id], h = key && hs.get(key); let e = SV3.resE[id];
    const lx = h ? h.wx - M.svr.X0 : -99, ly = h ? h.wy - M.svr.Y0 : -99, inside = h && (h.L | 0) === (M.svr.L | 0) && lx > 1 && ly > 1 && lx < M.w - 2 && ly < M.h - 2;
    if (!inside) { if (e) { e.remove = true; G.ents = G.ents.filter(q => q !== e); delete SV3.resE[id]; } continue; }
    const hx = lx * 16 + 8, hy = ly * 16 + 14;
    if (e && G.ents.includes(e) && e.map === M.id) { e.svHome = { x: hx, y: hy }; continue; }
    if (e) G.ents = G.ents.filter(q => q !== e);
    e = spawnNPC(id, hx + 16, hy + 8, M.id, { L: M.lvl[tileAt(M, lx, ly)] || 0 }); if (!e) continue; e.svRes = id; e.svHome = { x: hx, y: hy }; e.wander = 0; SV3.resE[id] = e; } }
hookBefore('updateNPC', (e, dt) => { if (!e || !e.svRes) return; const M = G.map; if (!M || e.map !== M.id || !e.svHome) return HOOK_SKIP; const h = e.svHome, night = svNight();
  if (!e.svTo || G.t > (e.svT || 0)) { e.svT = G.t + 3 + Math.random() * 5; if (night) e.svTo = { x: h.x + 16, y: h.y + 6 }; else { const a = Math.random() * 6.283, r = 16 + Math.random() * 64; e.svTo = { x: h.x + Math.cos(a) * r, y: h.y + 48 + Math.sin(a) * r * 0.7 }; } }
  const dx = e.svTo.x - e.x, dy = e.svTo.y - e.y, L = Math.hypot(dx, dy); let walking = false;
  if (L > 3) { walking = !!moveEnt(M, e, dx / L * 32 * dt, dy / L * 32 * dt); if (!walking) e.svT = 0; }
  if (Math.hypot(e.x - h.x, e.y - h.y) > 16 * 14 || (night && L > 3 && !walking && Math.hypot(e.x - h.x, e.y - h.y) > 48)) { e.x = h.x + 16; e.y = h.y + 6; }
  if (walking) e.dir = dirFromVec(dx, dy); setAnim(e, walking ? 'walk' : 'idle', true); e.loopAnim = true; stepAnim(e, dt, walking ? 8 : 2);
  if (night && !walking && Math.random() < dt * 0.4) floatText(e.x + 6, e.y - 30, 'z', '#c8d8ff'); return HOOK_SKIP; });
function svResTalk(e) { const P = G.P, d = SV3_RES.find(q => q[0] === e.svRes); if (!d) return; sfx('ui'); e.dir = dirFromVec(P.x - e.x, P.y - e.y); const shop = d[5].filter(([id]) => ITEMS[id]);
  const line = d[6][Math.floor(Math.random() * d[6].length)];
  openModal(`<div class="frame"><h3>🏠 ${esc(d[2])}</h3><p>«${esc(line)}»</p><div class="goldline vpline">${svVPIco(16)} ${fmt(svVP())} ${esc(svVPName())}</div>${svCr() ? `<p class="hint">${L2('En el modo creativo ya tienes de todo.', 'In creative mode you already have everything.')}</p>` : ''}
    <div class="slist">${shop.map(([id, q, pr], i) => `<div class="srow ${svVP() >= pr && !svCr() ? '' : 'dim'}">${iconHTML(ITEMS[id].icon, 22)}<div class="sn"><b>${esc(ITEMS[id].n)} ×${q}</b><small>${L2('tienes', 'you have')} ${countItem(id)}</small></div><button class="btn sm vpbtn" data-svb="${i}" ${svVP() >= pr && !svCr() ? '' : 'disabled'}>${svVPIco(12)} ${pr}</button></div>`).join('')}</div>
    <div class="row"><button class="btn" id="mclose">${L2('Adiós', 'Bye')}</button></div></div>`);
  $('#mclose').onclick = closeModal; $$('#modal [data-svb]').forEach(b => b.onclick = () => { const [id, q, pr] = shop[+b.dataset.svb]; if (svCr() || svVP() < pr) return; if (!giveItem(id, q)) { toast(L2('Inventario lleno', 'Inventory full'), 'warn'); return; } svVPAdd(-pr); sfx('coin'); markDirty(); svResTalk(e); }); }

// ---------- hoguera (240 s, se aviva con leña), TNT, colmena, compostera, barril de lluvia, pozo, reloj y mesa de mapas ----------
const svFKey = o => bkey(G.map.id, o.tx, o.ty, 1);
function svFireLit(o) { if (!o || o.k !== 'furn') return true; if (o.f !== 'sv3_hoguera' && o.f !== 'sv3_hoguera0') return true; if (o.bremote) return true; const F = G.P.sv.fire || {}; return (F[svFKey(o)] || 0) > svNow(); }
const svFireLeft = o => Math.max(0, Math.round(((G.P.sv.fire || {})[svFKey(o)] || 0) - svNow()) / 1000);
hookAfter('bldPlace', (ok, k, x, y) => { if (!ok || !svOn() || k !== 'sv_hoguera') return; const S = G.P.sv; S.fire = S.fire || {}; S.fire[bkey(G.map.id, x, y, 1)] = svNow() + 240000; toast('🔥 ' + L2('Hoguera encendida: arde 4 minutos. Añádele troncos para que dure más.', 'Campfire lit: it burns for 4 minutes. Add logs to make it last longer.'), 'info', 4); });
function svFireUse(o) { const P = G.P, S = P.sv; S.fire = S.fire || {}; const key = svFKey(o), lit = svFireLit(o);
  const addLog = () => { if (!svCr() && logCount() < 1) { toast(L2('Necesitas 1 tronco.', 'You need 1 log.'), 'warn'); return; } if (!svCr()) takeLogs(1); const base = Math.max(svNow(), S.fire[key] || 0); S.fire[key] = Math.min(svNow() + 300000, base + (lit ? 120000 : 240000)); sfx('fire'); burst(o.px, o.py - 10, 10, { sp: 30, up: 50, g: -30, life: 0.7, c: ['#ffb030', '#e8601a', '#fff0a0'] }); markDirty(); closeModal(); };
  if (!lit) { addLog(); toast('🔥 ' + L2('Hoguera encendida (4 min).', 'Campfire lit (4 min).'), 'info', 3); return; }
  openModal(`<div class="frame"><h3>🔥 ${L2('Hoguera', 'Campfire')}</h3><p>${L2('Tiempo de fuego: ', 'Fire time left: ')}${Math.floor(svFireLeft(o) / 60)}:${String(Math.floor(svFireLeft(o) % 60)).padStart(2, '0')}. ${L2('Da luz y calor (quita el frío) y aleja a los monstruos de la noche.', 'It gives light and warmth (removes the chill) and keeps night monsters away.')}</p>
    <div class="row"><button class="btn gold" id="svFc">🍳 ${L2('Cocinar', 'Cook')}</button><button class="btn" id="svFl">🪵 ${L2('Añadir leña (+2 min)', 'Add wood (+2 min)')}</button><button class="btn" id="mclose">${L2('Cerrar', 'Close')}</button></div></div>`);
  $('#mclose').onclick = closeModal; $('#svFc').onclick = () => svRcpMenu('fire'); $('#svFl').onclick = addLog; }
function svCool(o, slot, ms) { const S = G.P.sv; S.cd = S.cd || {}; const k = slot + '|' + svFKey(o), left = (S.cd[k] || 0) - svNow(); if (left > 0) return Math.ceil(left / 1000); S.cd[k] = svNow() + ms; return 0; }
const SV3_USE = {
  sv3_hoguera: [() => L2('Hoguera', 'Campfire'), svFireUse], sv3_hoguera0: [() => L2('Encender', 'Light'), svFireUse],
  sv3_horno: [() => L2('Cocinar', 'Cook'), () => svRcpMenu('fire')], sv3_caldero: [() => L2('Cocinar', 'Cook'), () => svRcpMenu('fire')], sv3_brasero: [() => L2('Cocinar', 'Cook'), () => svRcpMenu('fire')],
  sv3_tnt: [o => o.svFuse ? '💣' : L2('Encender TNT', 'Light TNT'), o => { if (o.svFuse || o.bremote) return; o.svFuse = G.t + 3; SV3.fuse.push(o); sfx('fire'); toast('💣 ' + L2('¡Aléjate! Explota en 3 segundos.', 'Get away! It explodes in 3 seconds.'), 'warn', 3); }],
  sv3_colmena: [() => L2('Recoger miel', 'Collect honey'), o => { const w = svCool(o, 'hive', 120000); if (w) return toast('🐝 ' + L2('Las abejas aún trabajan: ', 'The bees are still working: ') + w + ' s', 'info', 2); giveItem('sv_miel', 1); if (Math.random() < 0.5) giveItem('sv_resina', 1, true); sfx('pickup'); markDirty(); }],
  sv3_compost: [() => L2('Hacer abono', 'Make fertilizer'), () => { if (countItem('sv_fibra') < 3) return toast(L2('Echa 3 de fibra vegetal para hacer abono.', 'Put in 3 plant fiber to make fertilizer.'), 'warn', 3); takeItem('sv_fibra', 3); giveItem('sv_abono', 1); sfx('pickup'); markDirty(); }],
  sv3_lluvia: [() => L2('Coger agua', 'Get water'), o => { const w = svCool(o, 'rain', 60000); if (w) return toast('💧 ' + L2('Aún se está llenando: ', 'Still filling up: ') + w + ' s', 'info', 2); giveItem('sv_agua', 1); sfx('pickup'); markDirty(); }],
  sv3_pozo: [() => L2('Sacar agua', 'Draw water'), o => { if (svCool(o, 'well', 3000)) return; giveItem('sv_agua', 1); sfx('pickup'); markDirty(); }],
  sv3_reloj: [() => L2('Ver la hora', 'Check the time'), () => { const h = Math.floor(G.time / 60) % 24, m = Math.floor(G.time % 60); toast('☀ ' + L2('Son las ', 'It is ') + h + ':' + String(m).padStart(2, '0') + (svNight() ? ' · ' + L2('de noche', 'night') : ''), 'info', 3); }],
  sv3_mapa: [() => L2('Mirar el mapa', 'Look at the map'), () => { const w = svWorldPos() || [0, 0], h = G.P.sv.home || [8, 10]; toast('🧭 X ' + Math.round(w[0] / 16) + ' · Y ' + Math.round(w[1] / 16) + ' · 🛏 X ' + Math.round(h[0] / 16) + ' · Y ' + Math.round(h[1] / 16), 'info', 5); }] };
function svUseObj() { const P = G.P, M = G.map, dv = DIRV[P.dir] || [0, 1], fx = P.x + dv[0] * 12, fy = P.y + dv[1] * 10 - 2, [tx, ty] = [Math.floor(fx / 16), Math.floor(fy / 16)]; let best = null, bd = 24 * 24;
  for (let y = ty - 1; y <= ty + 1; y++) for (let x = tx - 1; x <= tx + 1; x++) { const i = tileAt(M, x, y); if (i < 0) continue; const oi = M.objAt[i]; if (oi < 0) continue; const o = M.objs[oi]; if (!o || o.hidden || o.k !== 'furn' || !SV3_USE[o.f]) continue;
    const d = Math.min(...(o.fp || [[0, 0]]).map(([a, b]) => dist2(o.px + a * 16, o.py + b * 16 - 4, fx, fy))); if (d < bd) { bd = d; best = o; } } return best; }
hookAfter('interactTarget', t => { if ((t && (t.kind === 'npc' || t.kind === 'xact' || t.kind === 'svbench' || t.kind === 'svbed')) || !svIn() || G.P.dead) return; const o = svUseObj(); if (o) return { kind: 'svuse', o, label: SV3_USE[o.f][0](o), icon: 'hammer' }; });
hookBefore('doInteract', () => { if (!svOn()) return; const t = interactTarget(); if (t && t.kind === 'svuse') { SV3_USE[t.o.f][1](t.o); return HOOK_SKIP; } if (t && t.kind === 'npc' && t.e && t.e.svRes) { svResTalk(t.e); return HOOK_SKIP; } });
function svBoom(M, o) { const P = G.P, cx = o.tx, cy = o.ty, R = 2.6; let ch = false;
  bldDel(M.id, cx, cy, 1); ch = true; svHide(o);
  for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) { if (Math.hypot(x - cx, y - cy) > R) continue; const i = tileAt(M, x, y); if (i < 0) continue; const oi = M.objAt[i]; if (oi < 0) continue; const q = M.objs[oi]; if (!q || q.hidden) continue;
    if (q.bk) { if (!q.bmine || q.bsys || (BK[q.bk] && BK[q.bk].sys)) continue; if (q.bk === 'sv_tnt') { if (!q.svFuse) { q.svFuse = G.t + 0.4; SV3.fuse.push(q); } continue; } bldDel(M.id, q.tx, q.ty, 1); ch = true; continue; }
    if (q.svPlant) { svPlantDel(q.svPlant); continue; }
    if (CLR_K.has(q.k)) { bldPut({ m: M.id, x: q.tx, y: q.ty, L: 2, k: 'clr' }); ch = true; if (q.k === 'rock' || q.k === 'ore') giveItem('piedra', 1, true); } }
  if (ch) { bldSave(); bldApply(M); }
  for (const m of G.ents) if (m.type === 'mob' && m.map === M.id && !m.dying && m.hp > 0 && dist2(m.x, m.y, o.px, o.py) < 52 * 52) { try { hitMob(m, Math.round(m.maxhp * 0.7 + 60), {}); } catch (e) { } }
  if (!svCr() && dist2(P.x, P.y, o.px, o.py) < 46 * 46 && !P.dead) { const d = Math.round(P.S.maxhp * 0.35); P.hp -= d; floatText(P.x, P.y - 34, d, '#ff6a3a'); if (P.hp <= 0) { P.hp = 0; playerDie(); } }
  G.shake = 8; sfx('boom'); burst(o.px, o.py - 10, 30, { sp: 110, up: 90, g: 60, life: 0.9, c: ['#ffb030', '#e8601a', '#fff0a0', '#3a3a3a', '#6a6a6a'] }); burst(o.px, o.py - 14, 16, { sp: 40, up: 60, g: -30, life: 1.4, c: ['#5a5a5a', '#8a8a8a', '#3a3a3a'] }); markDirty(true); }
function svTrapTick() { const M = G.map; if (!M.bobj) return; const traps = []; for (const ent of M.bobj.values()) if (ent.o && !ent.o.hidden && (ent.k === 'sv_trampa' || ent.k === 'sv_cepo')) traps.push(ent.o); if (!traps.length) return;
  for (const m of G.ents) { if (m.type !== 'mob' || m.map !== M.id || m.dying || m.hp <= 0) continue; for (const o of traps) { if (Math.abs(m.x - o.px) > 10 || Math.abs(m.y - (o.py - 6)) > 10) continue; if ((m.svTrapT || 0) > G.t) continue; m.svTrapT = G.t + 1;
    if (o.bk === 'sv_cepo') { m.svRoot = G.t + 3; m.svRootP = [m.x, m.y]; } try { hitMob(m, Math.round(m.maxhp * 0.18 + 10), {}); } catch (e) { } burst(o.px, o.py - 4, 5, { sp: 30, up: 30, g: 90, life: 0.4, c: ['#c8c8d0', '#ff4a4a'] }); } } }

// ---------- modo creativo (inmortal, materiales sin fin; nada de armas ni armaduras) ----------
// Al entrar se guarda el inventario, el equipo y las herramientas de Supervivencia y al salir se devuelven tal cual:
// lo del inventario creativo se queda allí. Lo que construyes en creativo se queda en el mundo, pero al romperlo no da objetos.
function svCreative(on) { const P = G.P, S = P.sv; if (!svOn() || !!S.cr === !!on) return;
  if (on) { S.crInv = P.inv; S.crEq = JSON.parse(JSON.stringify(P.equip || {})); S.crTe = P.tEq ? JSON.parse(JSON.stringify(P.tEq)) : null; S.crHun = S.hun; S.crPot = P.potion || null; S.crFree = P.hbFree || null; S.crSlot = S.slot || null;
    P.inv = S.crInv.filter(s => ITEMS[s.id] && ITEMS[s.id].t === 'tool').map(s => Object.assign({}, s)); S.cr = 1; P.hp = P.S.maxhp; svCure(false);
    banner('🎨 ' + L2('Modo creativo', 'Creative mode'), L2('Eres inmortal. Saca materiales y objetos de /objetos. /supervivencia para volver.', 'You are immortal. Take materials and items from /items. /survival to go back.')); }
  else { P.inv = S.crInv || []; if (S.crEq) P.equip = S.crEq; if (S.crTe) P.tEq = S.crTe; if (S.crHun !== undefined) S.hun = S.crHun; P.potion = S.crPot || P.potion; P.hbFree = S.crFree; S.slot = S.crSlot;
    for (const k of ['crInv', 'crEq', 'crTe', 'crHun', 'crPot', 'crFree', 'crSlot']) delete S[k]; S.cr = 0; calcStats(P); P.hp = Math.min(P.hp, P.S.maxhp); try { P.atlas = playerAtlas(P); } catch (e) { }
    banner('⛏ ' + L2('Supervivencia', 'Survival'), L2('Tu inventario de Supervivencia ha vuelto.', 'Your Survival inventory is back.')); }
  SV3.gl = P.gold; uiDirty.inv = uiDirty.hud = true; markDirty(true); svHud(); }
function svCrCatalog() { const cat = { blk: [], fur: [], mat: [], food: [], tool: [] };
  for (const k of BK_KEYS) { const b = BK[k]; if (!b || b.sys || b.cat === 'x' || !ITEMS['bk_' + k]) continue; (b.L === 0 || b.wall || b.fence ? cat.blk : cat.fur).push('bk_' + k); }
  for (const id in ITEMS) { const I = ITEMS[id]; if (!I || I.bk || I.quest || I.cos || I.slot || I.t === 'weapon' || I.t === 'armor' || I.t === 'acc' || /^(ev_|pass|tb_|vip|pack|pd_)/.test(id)) continue;
    if (I.t === 'tool' && (['tala', 'mineria', 'pesca'].includes(I.tool) || I.svDig)) cat.tool.push(id);
    else if (I.t === 'mat' && (/^(log\d+|ore\d+|herb\d+|piedra|hueso|seda|sv_)/.test(id) || I.fish || I.crop)) cat.mat.push(id);
    else if (I.t === 'cons' && (svFoodVal(I) || /^(sv_|pocion\d$|antidoto)/.test(id))) cat.food.push(id); }
  return cat; }
let svCrTab = 'blk';
function svCrMenu() { if (!svCr()) { toast(L2('Solo en modo creativo (/creativo).', 'Creative mode only (/creative).'), 'warn', 3); return; } const C2 = svCrCatalog(), tabs = [['blk', L2('Bloques', 'Blocks')], ['fur', L2('Muebles', 'Furniture')], ['mat', L2('Materiales', 'Materials')], ['food', L2('Comida', 'Food')], ['tool', L2('Herramientas', 'Tools')]];
  openModal(`<div class="frame"><h3>🎨 ${L2('Objetos del modo creativo', 'Creative items')}</h3><div class="row">${tabs.map(([k, n]) => `<button class="btn sm ${svCrTab === k ? 'gold' : ''}" data-crt="${k}">${n}</button>`).join('')}</div>
    <div class="crgrid">${C2[svCrTab].map(id => `<button class="crit" data-cri="${id}" title="${esc(ITEMS[id].n)}">${iconHTML(ITEMS[id].icon, 24)}</button>`).join('')}</div>
    <p class="hint">${L2('Toca un objeto para coger un montón. Sin armas ni armaduras.', 'Tap an item to take a stack. No weapons or armour.')}</p><div class="row"><button class="btn danger" id="crClr">${L2('Vaciar inventario', 'Empty inventory')}</button><button class="btn" id="mclose">${L2('Cerrar', 'Close')}</button></div></div>`);
  $('#mclose').onclick = closeModal; $$('#modal [data-crt]').forEach(b => b.onclick = () => { svCrTab = b.dataset.crt; svCrMenu(); });
  $('#crClr').onclick = () => { G.P.inv = G.P.inv.filter(s => ITEMS[s.id] && ITEMS[s.id].t === 'tool'); uiDirty.inv = true; toast(L2('Inventario creativo vaciado.', 'Creative inventory emptied.'), 'info'); };
  $$('#modal [data-cri]').forEach(b => b.onclick = () => { const id = b.dataset.cri, I = ITEMS[id]; if (giveItem(id, I.stack ? (I.t === 'cons' ? 16 : 64) : 1, true)) { sfx('pickup'); toast('+ ' + I.n, 'loot', 1.5); } else toast(L2('Inventario lleno', 'Inventory full'), 'warn'); }); }
// en creativo: inmortal, sin hambre ni frío, sin XP ni oro, sin cofres, tumbas, baúl ni fabricar equipo
hookBefore('hurtPlayer', () => { if (svCr()) return HOOK_SKIP; });
hookBefore('playerDie', () => { if (svCr()) { G.P.hp = G.P.S.maxhp; return HOOK_SKIP; } });
hookBefore('gainXp', () => { if (svCr()) return HOOK_SKIP; });
hookBefore('gainJobXp', () => { if (svCr()) return HOOK_SKIP; });
hookBefore('openStorage', () => { if (svCr()) { toast(L2('En creativo no se usa el baúl: lo de aquí no pasa a Supervivencia.', 'No chest in creative: nothing from here goes to Survival.'), 'warn', 4); return HOOK_SKIP; } });
hookBefore('openCraft', () => { if (svCr()) { toast(L2('En creativo no se fabrican armas, armaduras ni pociones.', 'Weapons, armour and potions cannot be crafted in creative.'), 'warn', 4); return HOOK_SKIP; } });
for (const k of ['svchest', 'svgrave']) if (XACT[k]) { const f = XACT[k][2]; XACT[k][2] = o => { if (svCr()) { toast(L2('Abre cofres y tumbas en Supervivencia (/supervivencia).', 'Open chests and graves in Survival (/survival).'), 'warn', 3); return; } return f(o); }; }
// lo construido en creativo queda apuntado: al romperlo no da objetos
hookAfter('bldSave', () => { if (!svOn()) return; const P = G.P, mine = bldMine(); if (svCr() && SV3.keys) { P.sv.crB = P.sv.crB || {}; for (const k of mine.keys()) if (!SV3.keys.has(k)) P.sv.crB[k] = 1; }
  if (P.sv.crB) for (const k in P.sv.crB) if (!mine.has(k)) delete P.sv.crB[k]; if (P.sv.fire) for (const k in P.sv.fire) if (!mine.has(k)) delete P.sv.fire[k]; SV3.keys = new Set(mine.keys()); });

// sin puntos de atributo en Supervivencia: el aviso de subir de nivel no los promete
hookAround('banner', (next, a, b, ...r) => next(a, svOn() && typeof b === 'string' && /^\+3 /.test(b) ? L2('Más vida y fuerza · +1 habilidad', 'More health and strength · +1 skill') : b, ...r));

// ---------- comandos: /help y compañía (también escritos en el chat) ----------
const SV3_CMDS = [
  [['help', 'ayuda', 'h', '?'], '', () => L2('Lista de comandos', 'List of commands'), 0, () => SV3_CMDS.map(c => { const es = c[0][1] || c[0][0], a = LANG_EN ? c[0][0] : es, b = LANG_EN ? es : c[0][0]; return '/' + a + (a !== b ? ' (/' + b + ')' : ''); }).map((h, i) => { const c = SV3_CMDS[i]; return h + (c[1] ? ' ' + c[1] : '') + ' · ' + c[2]() + (c[3] ? ' · 🎨' : ''); })],
  [['seed', 'semilla'], '', () => L2('La semilla de tu mundo', 'Your world seed'), 0, () => [L2('Semilla: ', 'Seed: ') + G.P.sv.seed]],
  [['coords', 'pos'], '', () => L2('Dónde estás y tu punto de reaparición', 'Where you are and your respawn point'), 0, () => { const w = svWorldPos() || [0, 0], h = G.P.sv.home || [8, 10]; return ['X ' + Math.round(w[0] / 16) + ' · Y ' + Math.round(w[1] / 16) + ' · 🛏 X ' + Math.round(h[0] / 16) + ' · Y ' + Math.round(h[1] / 16)]; }],
  [['home', 'casa'], '', () => L2('Volver a tu cama o punto de reaparición', 'Go back to your bed or respawn point'), 0, () => svCmdGo(G.P.sv.home || [8, 10], G.P.sv.home ? G.P.sv.homeL : 0)],
  [['spawn', 'inicio'], '', () => L2('Volver al inicio del mundo', 'Go back to the start of the world'), 0, () => svCmdGo([8, 10])],
  [['guide', 'guia'], '', () => L2('Llamar al guía y ver sus consejos', 'Call the guide and see his tips'), 0, () => { G.P.sv.noGuide = 0; markDirty(); setTimeout(svGuideTalk, 50); return [L2('Nilo viene contigo.', 'Nilo is coming with you.')]; }],
  [['difficulty', 'dificultad'], L2('fácil|normal|difícil|imposible', 'easy|normal|hard|impossible'), () => L2('Cambiar la dificultad de tu mundo', 'Change your world difficulty'), 0, a => { const m = { facil: 'facil', 'fácil': 'facil', easy: 'facil', normal: 'normal', dificil: 'dificil', 'difícil': 'dificil', hard: 'dificil', imposible: 'imposible', impossible: 'imposible' }[(a[0] || '').toLowerCase()]; if (!m) return [L2('Usa: /dificultad fácil, normal, difícil o imposible', 'Use: /difficulty easy, normal, hard or impossible')]; G.P.sv.diff = m; markDirty(true); return [L2('Dificultad: ', 'Difficulty: ') + svDiff()[1]]; }],
  [['creative', 'creativo'], '', () => L2('Modo creativo: inmortal y con materiales sin fin', 'Creative mode: immortal with endless materials'), 0, () => { if (svCr()) return [L2('Ya estás en modo creativo.', 'You are already in creative mode.')]; svCreative(true); return [L2('Modo creativo activado. Escribe /objetos.', 'Creative mode on. Type /items.')]; }],
  [['survival', 'supervivencia'], '', () => L2('Volver a Supervivencia', 'Back to Survival'), 0, () => { if (!svCr()) return [L2('Ya estás en Supervivencia.', 'You are already in Survival.')]; svCreative(false); return [L2('De vuelta en Supervivencia.', 'Back in Survival.')]; }],
  [['items', 'objetos'], '', () => L2('Abrir los objetos del modo creativo', 'Open the creative items'), 1, () => { setTimeout(svCrMenu, 50); return []; }],
  [['give', 'dar'], L2('objeto [cantidad]', 'item [amount]'), () => L2('Darte un objeto del modo creativo', 'Give yourself a creative item'), 1, a => { const q = (a[0] || '').toLowerCase(), C2 = svCrCatalog(), all = [].concat(C2.blk, C2.fur, C2.mat, C2.food, C2.tool); const id = all.find(i => i === q || i === 'bk_' + q) || all.find(i => String(ITEMS[i].n).toLowerCase().includes(q)); if (!q || !id) return [L2('No encuentro ese objeto.', 'I cannot find that item.')]; const n = clamp(parseInt(a[1], 10) || 1, 1, 999); giveItem(id, ITEMS[id].stack ? n : 1, true); return ['+ ' + ITEMS[id].n + (ITEMS[id].stack ? ' ×' + n : '')]; }],
  [['day', 'dia'], '', () => L2('Hacer que sea de día', 'Make it day'), 1, () => { G.time = 7 * 60; for (const m of G.ents) if (m.svNight) m.remove = true; return ['☀ 7:00']; }],
  [['night', 'noche'], '', () => L2('Hacer que sea de noche', 'Make it night'), 1, () => { G.time = 20 * 60; return ['🌙 20:00']; }],
  [['time', 'hora'], '0-23', () => L2('Poner una hora', 'Set an hour'), 1, a => { const h = parseInt(a[0], 10); if (!(h >= 0 && h < 24)) return [L2('Usa: /hora 0-23', 'Use: /time 0-23')]; G.time = h * 60; return ['🕒 ' + h + ':00']; }],
  [['tp'], 'X Y', () => L2('Ir a unas coordenadas', 'Go to some coordinates'), 1, a => { const x = parseInt(a[0], 10), y = parseInt(a[1], 10); if (!isFinite(x) || !isFinite(y) || Math.abs(x) > 1e6 || Math.abs(y) > 1e6) return [L2('Usa: /tp X Y', 'Use: /tp X Y')]; setTimeout(() => { closeModal(); transition(() => svGoWorld(x * 16 + 8, y * 16 + 10, 'down')); }, 300); return ['🧭 X ' + x + ' · Y ' + y]; }],
  [['heal', 'curar'], '', () => L2('Vida, hambre y resfriado a tope', 'Full health, hunger and no cold'), 1, () => { const P = G.P; P.hp = P.S.maxhp; P.mp = P.S.maxmp; P.sv.hun = 100; svCure(false); return ['❤ 100%']; }],
  [['clear', 'limpiar'], '', () => L2('Quitar los monstruos de alrededor', 'Remove the monsters around you'), 1, () => { let n = 0; for (const m of G.ents) if (m.type === 'mob' && m.map === G.map.id && dist2(m.x, m.y, G.P.x, G.P.y) < 480 * 480) { m.remove = true; n++; } return ['✨ ' + n]; }]];
function svCmdGo(h, L) { const P = G.P; if (!svCr()) { if (G.t - (SV.homeT || -1e9) < 120) return [L2('Espera un poco antes de volver otra vez.', 'Wait a bit before going back again.')]; if (P.combatT && G.t - P.combatT < 8) return [L2('No puedes en pleno combate.', 'Not in the middle of a fight.')]; SV.homeT = G.t; } setTimeout(() => { closeModal(); transition(() => { SV.lay = svLayOk(L | 0); svGoWorld(h[0], h[1], 'down'); }); }, 300); return ['🧭 …']; }
function svCmdExec(txt) { const t = String(txt || '').trim().replace(/^\//, ''); if (!t) return; const [w, ...a] = t.split(/\s+/), c = SV3_CMDS.find(q => q[0].includes(w.toLowerCase()));
  SV3.log.push('> /' + t); let out;
  if (!c) out = [L2('Comando desconocido. Escribe /ayuda.', 'Unknown command. Type /help.')]; else if (c[3] && !svCr()) out = [L2('Ese comando es del modo creativo: escribe /creativo.', 'That is a creative mode command: type /creative.')]; else { try { out = c[4](a) || []; } catch (e) { errOnce('sv cmd', e); out = ['!']; } }
  SV3.log.push(...out); SV3.log = SV3.log.slice(-40); }
function svCmdOpen(pre) { if (!svOn()) return; const draw = () => { const L = $('#svCmdLog'); if (L) { L.innerHTML = SV3.log.map(l => `<div>${esc(l)}</div>`).join('') || `<div class="hint">${L2('Escribe /ayuda para ver los comandos.', 'Type /help to see the commands.')}</div>`; L.scrollTop = L.scrollHeight; } };
  openModal(`<div class="frame"><h3>⌨ ${L2('Comandos', 'Commands')}</h3><div id="svCmdLog"></div><div class="row"><input id="svCmdIn" type="text" maxlength="80" autocomplete="off" spellcheck="false" placeholder="${LANG_EN ? '/help' : '/ayuda'}"><button class="btn gold" id="svCmdGo">↵</button></div>
    <div class="row">${(LANG_EN ? ['/help', '/home', '/coords', svCr() ? '/items' : '/creative', svCr() ? '/survival' : '/guide'] : ['/ayuda', '/casa', '/coords', svCr() ? '/objetos' : '/creativo', svCr() ? '/supervivencia' : '/guia']).map(c => `<button class="btn sm" data-svq="${c}">${c}</button>`).join('')}<button class="btn" id="mclose">${L2('Cerrar', 'Close')}</button></div></div>`);
  const inp = $('#svCmdIn'), run = () => { const v = inp.value; inp.value = ''; svCmdExec(v); draw(); };
  $('#mclose').onclick = closeModal; $('#svCmdGo').onclick = run; inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') run(); if (e.key === 'Escape') closeModal(); });
  $$('#modal [data-svq]').forEach(b => b.onclick = () => { svCmdExec(b.dataset.svq); draw(); }); if (pre) svCmdExec(pre); draw(); setTimeout(() => { try { inp.focus(); } catch (e) { } }, 60); }
// un mensaje del chat que empieza por «/» es un comando y no se envía
hookBefore('netChat', txt => { if (svOn() && typeof txt === 'string' && /^\s*\//.test(txt)) { svCmdOpen(txt); return HOOK_SKIP; } });

// ---------- comida, curas y objetos que se usan ----------
hookBefore('useItem', idx => { const P = G.P, s = P.inv[idx], I = s && ITEMS[s.id]; if (!I || !I.svOnly || I.t !== 'cons') return; if (!svOn()) { toast(L2('Solo funciona en Supervivencia.', 'Only works in Survival.'), 'warn'); return HOOK_SKIP; }
  if (I.svFx === 'grow') { const [x, y] = svFront(), M = G.map, i = tileAt(M, x, y), o = i >= 0 && M.objAt[i] >= 0 ? M.objs[M.objAt[i]] : null, rec = o && o.svPlant && (P.sv.pl || []).find(q => q.id === o.svPlant);
    if (!rec || rec.g) { toast(L2('Mira a un retoño que hayas plantado.', 'Face a sapling you planted.'), 'warn', 3); return HOOK_SKIP; } rec.t = 0; svPlantTick(); }
  else if (I.svFx && typeof SV4 !== 'undefined' && SV4.fx[I.svFx]) { if (SV4.fx[I.svFx](I) === false) return HOOK_SKIP; }   // 7.63
  else if (I.svFx === 'flare') { let n = 0; for (const m of G.ents) if (m.svNight && !m.remove && dist2(m.x, m.y, P.x, P.y) < 160 * 160) { m.remove = true; n++; burst(m.x, m.y - 10, 8, { sp: 40, up: 40, g: -20, life: 0.8, c: ['#ff4a2a', '#ffd040', '#3a3a3a'] }); } burst(P.x, P.y - 30, 24, { sp: 80, up: 120, g: 60, life: 1.2, c: ['#ff4a2a', '#ffd040', '#fff4a0'] }); sfx('fire'); toast('🎆 ' + (n ? L2('Los monstruos huyen: ', 'The monsters flee: ') + n : L2('No hay monstruos de la noche cerca.', 'No night monsters nearby.')), 'info', 3); }
  if (I.svHp) { const h = Math.round(P.S.maxhp * I.svHp); P.hp = Math.min(P.S.maxhp, P.hp + h); floatText(P.x, P.y - 40, '+' + h, '#6aff7a'); }
  if (I.mana) P.mp = Math.min(P.S.maxmp, P.mp + I.mana); if (I.svHun) P.sv.hun = Math.min(100, (P.sv.hun || 0) + I.svHun); if (I.food) addBuff(P, 'food', { food: I.food }, 180); if (I.svFx === 'cure') svCure(true);
  takeItem(s.id, 1); sfx(I.svHun ? 'eat' : 'potion'); uiDirty.inv = uiDirty.hud = true; svHud(); markDirty(); return HOOK_SKIP; });

// ---------- el guía lo explica todo (también las armas y armaduras que se pueden conseguir) ----------
hookAfter('svGuideTips', tips => { const P = G.P, S = P.sv, add = []; if (!Array.isArray(tips)) return;
  if ((S.sick || 0) > 0) add.push('🤧 ' + L2('Estás resfriado: no recuperas vida sola y te da más hambre. Duerme en una cama, quédate junto al fuego o toma sopa, té o jarabe.', 'You have a cold: you do not regain health on your own and you get hungrier. Sleep in a bed, stay by the fire or have soup, tea or syrup.'));
  else if ((S.cold || 0) > 30) add.push('❄ ' + L2('Tienes frío. Pasar la noche al raso, en la nieve o en el agua enfría; sobre tus suelos, en casa o junto al fuego te calientas. Con el frío lleno te resfrías.', 'You are cold. Nights outdoors, snow or water chill you; on your floors, at home or by a fire you warm up. When the chill is full you catch a cold.'));
  if (!Object.keys(S.res || {}).length) add.push('🏠 ' + L2('Si construyes una casa con cama, puerta, paredes y una luz, alguien vendrá a vivir en ella: primero Bruno, el constructor (vende materiales por Vínculo Platinum); con 2 casas, Tita, la cocinera; con 3, Lía, la curandera.', 'If you build a house with a bed, a door, walls and a light, someone will move in: first Bruno the builder (sells materials for Platinum Bonds); with 2 houses, Tita the cook; with 3, Lía the healer.'));
  if (!S.slot) add.push('🧱 ' + L2('Usa la casilla 🧱 de la barra de abajo: equipa un bloque o una semilla y tócala para ponerlo delante de ti. Con 🔨 rompes.', 'Use the 🧱 slot in the bottom bar: equip a block or a seed and tap it to place it in front of you. With 🔨 you break.'));
  return add.concat(tips).slice(0, 5); });
hookAfter('svGuideTalk', () => { try { const row = document.querySelector('#modal .row'); if (!row || row.querySelector('#svGArm')) return; const mk = (id, t, f) => { const b = document.createElement('button'); b.className = 'btn'; b.id = id; b.textContent = t; b.onclick = f; row.insertBefore(b, row.firstChild.nextSibling); };
  mk('svGAll', '📖 ' + L2('Todo sobre este modo', 'All about this mode'), svGuideAll); mk('svGArm', '🛡 ' + L2('Armas y armaduras', 'Weapons and armour'), svGuideGear); } catch (e) { errOnce('sv guide2', e); } });
function svGuideAll() { const sec = [
  ['🧱', L2('Construir', 'Building'), L2('La casilla 🧱 de abajo coloca el bloque, mueble o semilla que equipes delante de ti; 🔨 rompe lo de delante. Mantén pulsada la casilla para cambiar. En ⛏ › Fabricar hay casitas y casas medianas con cocina que se montan solas.', 'The 🧱 slot below places the block, furniture or seed you equip in front of you; 🔨 breaks what is in front. Long-press the slot to change. In ⛏ › Craft there are huts and medium houses with a kitchen that build themselves.')],
  ['🌳', L2('Árboles', 'Trees'), L2('Aquí lo que talas no vuelve a crecer. Los árboles sueltan semillas: plántalas con la casilla 🧱 y en unos minutos tendrás un árbol (el abono lo hace crecer al momento).', 'Here what you chop does not grow back. Trees drop seeds: plant them with the 🧱 slot and in a few minutes you will have a tree (fertilizer makes it grow at once).')],
  ['🧟', L2('Monstruos', 'Monsters'), L2('De noche salen zombis, esqueletos y arañas. Los monstruos fuertes y los de la noche rompen poco a poco tus paredes y puertas: la piedra y la obsidiana aguantan más. Las trampas, la TNT y las bengalas ayudan.', 'At night zombies, skeletons and spiders come out. Strong and night monsters slowly break your walls and doors: stone and obsidian last longer. Traps, TNT and flares help.')],
  ['🤧', L2('Resfriado', 'Colds'), L2('La noche al raso, la nieve y el agua enfrían. Con el frío lleno te resfrías: no recuperas vida sola y tienes más hambre. Se cura durmiendo en una cama o con sopa, té o jarabe; junto al fuego o en casa se pasa antes.', 'Nights outdoors, snow and water chill you. When the chill is full you catch a cold: you do not regain health on your own and get hungrier. It is cured by sleeping in a bed or with soup, tea or syrup; by the fire or at home it passes sooner.')],
  ['🔥', L2('Fuego y cocina', 'Fire and cooking'), L2('La hoguera arde 4 minutos (añádele troncos), da luz, calor y aleja a los monstruos. Junto a ella, un horno o un caldero se cocina. Sopa, estofado, brochetas, pan, té…', 'The campfire burns for 4 minutes (add logs), gives light and warmth and keeps monsters away. Next to it, an oven or a cauldron you can cook. Soup, stew, skewers, bread, tea…')],
  ['🏠', L2('Vecinos', 'Neighbours'), L2('Una casa con cama, puerta, 8 paredes y una luz cerca de la cama atrae a un vecino. Bruno vende materiales, Tita comida y Lía curas, todo por Vínculo Platinum.', 'A house with a bed, a door, 8 walls and a light near the bed attracts a neighbour. Bruno sells materials, Tita food and Lía cures, all for Platinum Bonds.')],
  ['🪙', L2('Vínculo Platinum', 'Platinum Bond'), L2('La moneda de este modo son las monedas plateadas de Vínculo Platinum (VP). Solo se ganan venciendo monstruos: más cuanto más fuertes, élites y de noche. Con ellas compras a tus vecinos. El oro del modo Normal no se gana ni se gasta aquí y no se pierde.', 'The currency of this mode is the silver Platinum Bond coins (VP). They are only earned by defeating monsters: more for stronger, elite and night ones. You buy from your neighbours with them. Normal mode gold is not earned or spent here, and it is not lost.')],
  ['⌨', L2('Comandos', 'Commands'), L2('Toca ⌨ arriba o escribe «/» en el chat: /ayuda, /casa, /coords, /dificultad… y /creativo para un modo creativo inmortal con materiales sin fin (lo de creativo no pasa a Supervivencia).', 'Tap ⌨ at the top or type «/» in the chat: /help, /home, /coords, /difficulty… and /creative for an immortal creative mode with endless materials (creative items do not carry over to Survival).')],
  ['🛡', L2('Aspecto', 'Looks'), L2('Aquí siempre se ve la armadura que llevas, sin casco, y no se ven los cosméticos. Cualquier clase puede usar las armas y armaduras de todas las clases.', 'Here you always see the armour you wear, without the helmet, and cosmetics are not shown. Any class can use the weapons and armour of every class.')]];
  openModal(`<div class="frame"><h3>📖 ${esc(NPCS.sv_guia.n)}</h3>${sec.map(([i, t, d]) => `<p><b>${i} ${esc(t)}</b><br>${esc(d)}</p>`).join('')}<div class="row"><button class="btn gold" id="mclose">${L2('¡Entendido!', 'Got it!')}</button><button class="btn" id="svGb">↩</button></div></div>`);
  $('#mclose').onclick = closeModal; $('#svGb').onclick = svGuideTalk; }
function svGuideGear() { const tiers = new Map();
  for (const r of RECIPES) { if (r.job !== 'herreria') continue; const I = ITEMS[r.out]; if (!I || !(I.t === 'weapon' || I.t === 'armor')) continue; const t = I.tier || 1; if (!tiers.has(t)) tiers.set(t, { lv: 999, ore: null, w: [], a: [] }); const T2 = tiers.get(t); T2.lv = Math.min(T2.lv, r.lv || I.lv || 1);
    if (!T2.ore) { try { const m = matsFor(r).find(([id]) => /^(ore|bar|lingote)/.test(id)); if (m && ITEMS[m[0]]) T2.ore = ITEMS[m[0]].n; } catch (e) { } } (I.t === 'weapon' ? T2.w : T2.a).push(I.n + (I.cls && CLASSES[I.cls] ? ' (' + CLASSES[I.cls].n + ')' : '')); }
  const rows = [...tiers.entries()].sort((a, b) => a[0] - b[0]).map(([t, T2]) => `<details><summary><b>${L2('Nivel ', 'Level ')}${T2.lv}+</b>${T2.ore ? ' · ' + esc(T2.ore) : ''} · ⚔ ${T2.w.length} · 🛡 ${T2.a.length}</summary><small>⚔ ${esc(T2.w.join(', '))}<br>🛡 ${esc(T2.a.join(', '))}</small></details>`).join('');
  openModal(`<div class="frame"><h3>🛡 ${L2('Armas y armaduras de Supervivencia', 'Survival weapons and armour')}</h3><p class="hint">${L2('Se forjan en ⛏ › Fabricar › Herrería junto a tu mesa de trabajo, con menas que encuentras al picar (mejores cuanto más lejos del inicio). También salen en los cofres del mundo. Aquí cualquier clase puede usar las armas y armaduras de todas las clases; el casco protege aunque no se vea.', 'They are forged in ⛏ › Craft › Smithing next to your workbench, with ores you find by mining (better the farther from the start). They also appear in chests around the world. Here any class can use the weapons and armour of every class; the helmet protects even though it is not shown.')}</p>
    <div class="slist svgear">${rows}</div><div class="row"><button class="btn gold" id="mclose">${L2('Cerrar', 'Close')}</button><button class="btn" id="svGb">↩</button></div></div>`);
  $('#mclose').onclick = closeModal; $('#svGb').onclick = svGuideTalk; }

// ---------- menús: casas medianas y objetos de supervivencia en ⛏ › Fabricar; comandos y creativo en ⛏ ----------
hookAfter('svCraftMenu', () => { try { const L = document.querySelector('#modal .slist'); if (!L || L.querySelector('[data-svm]')) return; const d = document.createElement('div');
  d.innerHTML = `<div class="srow"><div class="sn"><b>🧰 ${L2('Objetos de supervivencia', 'Survival items')}</b><small>${L2('Tablones, cuerda, carbón, vidrio, pólvora, comida caliente, vendas…', 'Planks, rope, charcoal, glass, gunpowder, hot food, bandages…')}</small></div><button class="btn sm gold" id="svRcpB">${L2('Abrir', 'Open')}</button></div>
    ${SV3_HOUSES.map((h, i) => `<div class="srow"><div class="sn"><b>🏡 ${esc(h[1])}</b><small>${h[2].map(([id, q]) => q + ' ' + esc(svIngN(id))).join(' · ')} · ${L2('con muebles y luz', 'with furniture and light')}</small></div><button class="btn sm" data-svm="${i}">${L2('Construir', 'Build')}</button></div>`).join('')}`;
  const after = L.firstElementChild ? L.firstElementChild.nextSibling : null; while (d.firstChild) L.insertBefore(d.firstChild, after);
  $('#svRcpB').onclick = () => svRcpMenu(); L.querySelectorAll('[data-svm]').forEach(b => b.onclick = () => svBuildHouse(SV3_HOUSES[+b.dataset.svm])); } catch (e) { errOnce('sv craft3', e); } });
hookAfter('svMenu', () => { try { const row = document.querySelector('#modal .row'); if (!row || row.querySelector('#svCmdB')) return; const b = document.createElement('button'); b.className = 'btn'; b.id = 'svCmdB'; b.textContent = '⌨ ' + L2('Comandos', 'Commands'); b.onclick = () => svCmdOpen(); row.appendChild(b);
  if (svCr()) { const c = document.createElement('button'); c.className = 'btn gold'; c.id = 'svCrB'; c.textContent = '🎨 ' + L2('Objetos', 'Items'); c.onclick = svCrMenu; row.appendChild(c); } } catch (e) { } });
hookAfter('svHud', () => { try { const e = $('#svHud'); if (!e || !svOn()) return; const S = G.P.sv; let x = '';
  if (S.cr) x += `<span class="svCr">🎨 ${L2('Creativo', 'Creative')}</span>`; else if ((S.sick || 0) > 0) x += `<span class="svSick" title="${L2('Resfriado', 'Cold')}">🤧 ${Math.floor(S.sick / 60)}:${String(Math.floor(S.sick % 60)).padStart(2, '0')}</span>`; else if ((S.cold || 0) >= 20) x += `<span class="svCold" title="${L2('Frío', 'Chill')}">❄ ${Math.round(S.cold)}</span>`;
  x += `<span class="svVp" title="${esc(svVPName())}">${svVPIco(12)} ${fmt(svVP())}</span>`; e.insertAdjacentHTML('beforeend', x); svCmdBtn(); } catch (er) { } });
function svCmdBtn() { if ($('#bSvCmd')) return; const tr = $('#tr'), sv = $('#bSv'); if (!tr || !sv) return; const b = document.createElement('button'); b.className = 'mini'; b.id = 'bSvCmd'; b.title = L2('Comandos', 'Commands'); b.setAttribute('aria-label', b.title); b.textContent = '⌨'; tr.insertBefore(b, sv.nextSibling); b.onclick = e => { e.stopPropagation(); svCmdOpen(); }; }
{ const st = document.createElement('style'); st.textContent = `#vpbox{position:absolute;right:calc(9.6em + env(safe-area-inset-right,0px));top:calc(.8em + env(safe-area-inset-top,0px));font-size:.9em;color:#e8eef8;background:rgba(20,24,32,.78);border:1px solid #8e98a8;padding:.15em .6em;border-radius:.6em;display:flex;gap:.3em;align-items:center;pointer-events:none;text-shadow:0 1px 0 #000}body.gmsv #goldbox{display:none!important}#svHud .svVp{color:#dfe6f2}.vpline{color:#dfe6f2!important}.btn.vpbtn{background:linear-gradient(#9aa4b4,#5a6474);color:#fff;border-color:#c8d0dc}body:not(.gmsv) #hbBld,body:not(.gmsv) #bSvCmd{display:none!important}#hbBld em{font-style:normal}#svHud .svSick{color:#a8d8ff}#svHud .svCold{color:#c8e8ff}#svHud .svCr{color:#ffd86a}
#svCmdLog{max-height:9em;overflow:auto;background:rgba(0,0,0,.35);border-radius:6px;padding:.3em .5em;font:12px/1.35 monospace;margin:.3em 0;text-align:left}#svCmdIn{flex:1;min-width:0;font:14px monospace;padding:.35em .5em;border-radius:6px;border:1px solid #6a5a3a;background:#1a140e;color:#ffe8c0}
.crgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(2.6em,1fr));gap:.25em;max-height:46vh;overflow:auto;margin:.4em 0}.crgrid .crit{height:2.6em;border-radius:6px;border:1px solid #6a5a3a;background:#2a2016;display:flex;align-items:center;justify-content:center;cursor:pointer}.crgrid .crit:active{filter:brightness(1.4)}
.svgear details{margin:.25em 0;text-align:left}.svgear summary{cursor:pointer}`; document.head.appendChild(st); }

// ---------- tick ----------
V33_TICKS.push(dt => { const P = G.P; if (!P || !svOn()) return; dt = dt || 0.016; svSlotEnsure(); svSlotRefresh(); svGoldTick(); svVPBox();
  const M = G.map; if (!M || !M.svr || G.paused) return;
  if (svCr()) { P.hp = P.S.maxhp; P.poison = P.burn = 0; P.sv.hun = 100; P.sv.cold = 0; P.sv.sick = 0; }
  for (const m of G.ents) if (m.svRoot && m.svRootP) { if (G.t > m.svRoot) { m.svRoot = 0; m.svRootP = null; } else { m.x = m.svRootP[0]; m.y = m.svRootP[1]; } }
  if (SV3.fuse.length) { for (const o of SV3.fuse) { if (o.hidden) { o.svFuse = 0; continue; } if (Math.random() < 0.5) part(o.px + 2, o.py - 16, { vz: 20, life: 0.4, c: Math.random() < 0.5 ? '#ffd040' : '#ff6a2a', s: 2 }); if (G.t >= o.svFuse) { o.svFuse = 0; try { svBoom(M, o); } catch (e) { errOnce('sv boom', e); } } } SV3.fuse = SV3.fuse.filter(o => o.svFuse); }
  SV3.t += dt; if (SV3.t >= 0.25) { SV3.t = 0; try { svTreeScan(); svTrapTick(); } catch (e) { errOnce('sv3 a', e); }
    if (M.bobj) for (const ent of M.bobj.values()) { const o = ent.o; if (!o || o.hidden || ent.k !== 'sv_hoguera') continue; const lit = svFireLit(Object.assign({}, o, { f: 'sv3_hoguera' })); o.f = lit ? 'sv3_hoguera' : 'sv3_hoguera0'; if (lit && dist2(o.px, o.py, P.x, P.y) < 300 * 300 && Math.random() < 0.7) part(o.px + (Math.random() - 0.5) * 8, o.py - 10, { vz: 26, life: 0.6, c: Math.random() < 0.5 ? '#ffb030' : '#ff6a1a', s: 2 }); } }
  SV3.t2 += dt; if (SV3.t2 >= 1) { const d = SV3.t2; SV3.t2 = 0; try { svSiegeTick(); if (!svCr()) svColdTick(d); svPlantTick(); svResSpawn(); svHud(); } catch (e) { errOnce('sv3 b', e); } }
  SV3.t5 += dt; if (SV3.t5 >= 8) { SV3.t5 = 0; try { svResTick(); } catch (e) { errOnce('sv3 c', e); } } });
// luces de los muebles nuevos y que los monstruos de la noche no salgan junto a ellas
hookAfter('collectLights', (out, M, cx, cy, list) => { if (!M || !M.svr || !Array.isArray(out) || !list) return; for (const d of list) if (d && d.k === 'furn' && SV3_LIGHT[d.f]) { const L = SV3_LIGHT[d.f]; out.push({ x: d.px, y: d.py - L[0], r: L[1], c: L[2] }); } });
hookAround('svTorchNear', (next, M, tx, ty, r) => { if (next(M, tx, ty, r)) return true; if (!M.bobj) return false; for (const ent of M.bobj.values()) { const o = ent.o; if (o && !o.hidden && SV3_LIGHTF.has(o.f) && o.f !== 'sv3_hoguera0' && Math.abs(o.tx - tx) <= r && Math.abs(o.ty - ty) <= r) return true; } return false; });
// los suelos nuevos y lo solo de Supervivencia no salen en el modo Normal (svBkCosts ya lo hace con la categoría)
