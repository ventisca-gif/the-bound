// ================= 8.00: RAZAS DE ENEMIGOS, TRES TRIBUS, LA REINA SLIME, BOTÍN NUEVO Y ARMA PEGAJOSA =================
// Sergio pidió (12-12-2026): revisar todos los enemigos de la Enciclopedia (las dos ediciones) y agruparlos por raza y por
// zona; una Reina Slime nivel 400 (mujer slime con corona, rosa y azul, VESTIDA con un vestido de gel) que aparece cuando
// matas a muchos slimes, con mecánicas viscosas, que después se puede enamorar; ropa slime con pity; una tribu de ogros
// nivel 200 y dos tribus más (la más grande, de orejas puntiagudas, colmillos y piel verde); botín para los enemigos que no
// tenían; collares de fuerza (no había collares entre el nivel 250 y el 600); drops raros del 10 % y del 1 % con pity, todo
// comerciable; un arma pegajosa; y el dash de 2 s solo en PvP (ya estaba desde la 7.66: aquí solo se comprueba).
// Rendimiento: las tribus son campamentos FIJOS del mapa (mismas casillas para todos los jugadores online) y se crean solo
// cuando estás a menos de 30 casillas (updateSpawns); nada se dibuja por fotograma con texto ni degradados; la raza de cada
// enemigo se calcula una vez y se guarda; la pestaña Razas es solo texto (sin retratos).
const RZS = { rz: null, rzn: 0, sel: null, warnT: {}, reina: null, npc: null, tick: 0 };
SAVEKEYS.push('rz8');
const rz8P = () => { const P = G.P; if (!P) return {}; if (!P.rz8 || typeof P.rz8 !== 'object') P.rz8 = {}; const S = P.rz8; S.ira = S.ira | 0; S.pity = S.pity || {}; S.of = S.of || {}; S.es = S.es || {}; return S; };

// ---------- 1) RAZAS ----------
// [clave, emoji, español, inglés, prueba con el id] · el orden importa (la primera que encaja)
const RZ8 = [
  ['sinpintar', '🎨', 'Seres sin pintar', 'Unpainted beings', /^tsp_|^lienzo|^lienya|^fragmento_sin|^eco_vencido|^sierpe_lienzo/],
  ['slime', '🟢', 'Slimes', 'Slimes', /slime|^nube_viva|^micelio_madre/],
  ['ogro', '👹', 'Ogros', 'Ogres', /ogro|^cb_oni|^rz8_ogr/],
  ['orco', '🟩', 'Orcos y goblins', 'Orcs and goblins', /^goblin|^orco|^trasgo|^gruk|^sv_trasgob|^rz8_cv_/],
  ['reptil', '🦎', 'Reptiles y hombres lagarto', 'Reptiles and lizardfolk', /lagart|salamandr|serp|vibora|sierpe|coatl|quetzal|^ignaroth|^draco|^gusano_roca|^rz8_esc_|^morena/],
  ['anfibio', '🐸', 'Sapos y anfibios', 'Toads and amphibians', /sapo|rana|ajolote/],
  ['aracnido', '🕷️', 'Arañas y escorpiones', 'Spiders and scorpions', /aran|araña|escorp|alacran|^sahrak|^guardian_ambar|^reina_aracnida/],
  ['insecto', '🪲', 'Insectos', 'Insects', /escarabajo|mantis|polilla|libelula|^tj_reina/],
  ['murcielago', '🦇', 'Murciélagos', 'Bats', /murci/],
  ['ave', '🦅', 'Aves y arpías', 'Birds and harpies', /arpia|harpia|grifo|halcon|colibri|tengu|kaelyra/],
  ['marino', '🐙', 'Criaturas marinas', 'Sea creatures', /medusa|pez|tiburon|pulpo|mero|manta|rape|martillo|kraken|leviatan|cangrejo|kragg/],
  ['bestia', '🐺', 'Bestias', 'Beasts', /lobo|jabali|oso|hiena|jaguar|ciervo|alce|huargo|lince|oveja|bestia|colmillo$|^yarak|^alfa_|kitsune/],
  ['nomuerto', '💀', 'No muertos', 'Undead', /esquelet|momia|calaca|hueco|sepulcral|zombi|faraon|^sv_esq/],
  ['espectro', '👻', 'Espectros y almas', 'Spectres and souls', /fantasma|fantafuego|espectro|alma|^eco_|sombra|espiritu|hitodama|anima|kasa|minero|prisma|^sv_medusa/],
  ['golem', '🗿', 'Gólems y elementales', 'Golems and elementals', /golem|coloso|elemental|centinela|guardian_jade|guardian_trono|castellano|chispa/],
  ['planta', '🍄', 'Plantas y hongos', 'Plants and fungi', /hongo|planta|flor|^ent$|fungido/],
  ['demonio', '😈', 'Demonios y seres del vacío', 'Demons and void beings', /demonio|nihil|vacio|eclips|devorador|titan_carmesi|imitador|reflejo/],
  ['celestial', '😇', 'Celestiales', 'Celestials', /arcangel|serafin|seraviel|querubin|silfide/],
  ['muneco', '🧸', 'Muñecos y seres tejidos', 'Dolls and woven beings', /muneco|maniqui|tijera|aguja|ovillo|carrete|telar|^tj_|conejo_son|farolillo|luna_sonriente|heraldo_sonrisa|rey_invierno|mimo/],
  ['humano', '🧑', 'Humanos', 'Humans', /./]];
const RZ8_X = { tp_dummy: 'otro', diana_celeste: 'otro', yarak: 'bestia', reina_vertigo: 'otro', arquitecto_torre: 'otro', eco_peldano: 'espectro', centinela_escalon: 'golem', libelula_reina: 'espectro', sv_hongob: 'planta', capataz: 'espectro', golem_magma: 'golem' };
const RZ8_DESC = {
  sinpintar: L2('Bocetos que nunca terminaron de pintarse: viven en las Tierras sin Pintar.', 'Sketches that were never finished: they live in the Unpainted Lands.'),
  slime: L2('Gelatina con hambre. Si matas a muchos, su Reina viene a vengarlos.', 'Hungry jelly. Kill too many and their Queen comes for revenge.'),
  ogro: L2('Gigantes de piel gris que golpean el suelo. La tribu de ogros vive en las Colinas Orcas.', 'Grey-skinned giants that pound the ground. The ogre tribe lives in the Orc Hills.'),
  orco: L2('Piel verde, colmillos y orejas puntiagudas. El Clan Colmillo Verde es la tribu más grande del mundo.', 'Green skin, tusks and pointed ears. The Green Fang Clan is the biggest tribe in the world.'),
  reptil: L2('Escamas, veneno y sangre fría. Los Escamados cazan en la Selva de Yarakai.', 'Scales, venom and cold blood. The Scaled hunt in the Yarakai Jungle.'),
  anfibio: L2('Sapos, ranas y ajolotes, de los pantanos a los templos.', 'Toads, frogs and axolotls, from swamps to temples.'),
  aracnido: L2('Ocho patas o un aguijón: casi siempre envenenan.', 'Eight legs or a stinger: they almost always poison.'),
  insecto: L2('Escarabajos, mantis y polillas con caparazón duro.', 'Beetles, mantises and moths with hard shells.'),
  murcielago: L2('Vuelan en grupo y atacan de noche y en cuevas.', 'They fly in groups and strike at night and in caves.'),
  ave: L2('Arpías y aves de presa que bajan del cielo.', 'Harpies and birds of prey that dive from the sky.'),
  marino: L2('Del arrecife al abismo.', 'From the reef to the abyss.'),
  bestia: L2('Lobos, osos, felinos y otros cazadores de cuatro patas.', 'Wolves, bears, big cats and other four-legged hunters.'),
  nomuerto: L2('Huesos y vendas que no descansan.', 'Bones and bandages that never rest.'),
  espectro: L2('Almas, ecos y sombras: atraviesan paredes y enfrían el aire.', 'Souls, echoes and shadows: they pass through walls and chill the air.'),
  golem: L2('Piedra, cristal, metal y elementos con vida.', 'Living stone, crystal, metal and elements.'),
  planta: L2('Hongos, flores y árboles que muerden.', 'Mushrooms, flowers and trees that bite.'),
  demonio: L2('Seres del Eclipse, del Vacío y de Nihil.', 'Beings of the Eclipse, the Void and Nihil.'),
  celestial: L2('Ángeles caídos y espíritus del cielo.', 'Fallen angels and sky spirits.'),
  muneco: L2('Muñecos, maniquíes y seres hechos de tela o nieve.', 'Dolls, mannequins and beings made of cloth or snow.'),
  humano: L2('Bandidos, piratas, caballeros, brujas y guerreros.', 'Bandits, pirates, knights, witches and warriors.'),
  otro: L2('Muñecos de prueba y guardianes especiales.', 'Training dummies and special guardians.') };
const RZ8_OTRO = ['otro', '❔', 'Otros', 'Others'];
function rz8RaceInfo(k) { const r = RZ8.find(x => x[0] === k); return r ? { k, e: r[1], n: L2(r[2], r[3]) } : { k: 'otro', e: RZ8_OTRO[1], n: L2(RZ8_OTRO[2], RZ8_OTRO[3]) }; }
// raza de un enemigo (id de MOBS o de BOSSES); se guarda para no repetir las pruebas
function rz8Race(id) { if (!RZS.rz || RZS.rzn !== Object.keys(MOBS).length + Object.keys(BOSSES).length) { RZS.rz = new Map(); RZS.rzn = Object.keys(MOBS).length + Object.keys(BOSSES).length; }
  let k = RZS.rz.get(id); if (k) return k; const D = MOBS[id] || BOSSES[id] || {};
  k = RZ8_X[id] || (D.raza) || null;
  if (!k) for (const r of RZ8) { if (r[0] === 'humano') break; if (r[4].test(id)) { k = r[0]; break; } }
  if (!k) { const a = (D.art || [])[0]; k = a === 'slime' ? 'slime' : a === 'ghost' ? 'espectro' : a === 'bat' ? 'murcielago' : a === 'spider' ? 'aracnido' : a === 'scorp' ? 'aracnido' : a === 'snake' ? 'reptil' : a === 'sea' ? 'marino' : a === 'quad' ? 'bestia' : a === 'mush' || a === 'plant' || a === 'treant' ? 'planta' : a === 'snowman' ? 'muneco' : a === 'crab' ? 'marino' : a === 'dragon' ? 'reptil' : 'humano'; }
  RZS.rz.set(id, k); return k; }
// zona de un enemigo (como el bestiario) o, si no tiene, la que dice su familia
const RZS_FAM = { cielo: L2('Cielo', 'Sky'), isla: L2('Archipiélago', 'Archipelago'), velo: L2('Velo Roto', 'Broken Veil'), sonrisa: L2('Velo Roto', 'Broken Veil'), ixtal: 'Ixtal', sinpintar: L2('Tierras sin Pintar', 'Unpainted Lands'), cb: L2('Costa Brava', 'Wild Coast'), tejida: L2('Tierras Tejidas', 'Woven Lands'), altavela: 'Altavela', marino: L2('Fondo marino', 'Seabed'), sv: 'Survival' };
function rz8Zone(id, boss) { const D = boss ? BOSSES[id] : MOBS[id]; if (!D) return '';
  if (D.rz8zona) return D.rz8zona;
  if (D.where) return D.where;
  if (boss) { let k = null; try { k = bossRegion(id); } catch (e) { } const R = k && REGIONS.find(r => r.k === k); if (R) return R.n; }
  const regs = (D.reg || []).map(r => (REGIONS.find(x => x.k === r) || {}).n).filter(Boolean); if (regs.length) return regs.join(', ');
  if (D.cave) return L2('Cuevas', 'Caves');
  const f = String(D.fam || (D.reg || [])[0] || id); for (const k in RZS_FAM) if (f.startsWith(k) || id.startsWith(k + '_')) return RZS_FAM[k];
  if (/^(golem_rojo|elemental_|arana_portal|lobo_nocturno|cazador_|lagarto_igneo|escarabajo_acero|sapo_abisal|espectro_portal|golem_vacio|centinela_obs|espadachin|arana_cristal_negro|lagarto_cristal|espectro_hundido|sapo_hundido|cangrejo_hundido|escarabajo_forja|golem_forja|cazador_sombra|arpia_trono|guardian_trono)/.test(id)) return L2('Portales', 'Portals');
  if (/(peldano|escalon|vertigo|espiral|cumbre|reloj)/.test(id)) return L2('Torre infinita', 'Endless Tower');
  return L2('Otros lugares', 'Other places'); }

// ---------- 2) LAS TRES TRIBUS (aspecto, enemigos, jefes) ----------
const RZSC = {
  ogroSk: pal(['#4a3e34', '#7a6a58', '#a08c74', '#c4b096']), ogroCl: pal(['#2a1a0e', '#4a3018', '#6a4a26', '#8a6436', '#a87e48']),
  cvSk: pal(['#1e4a14', '#3a7a22', '#5aa636', '#88cc5a']), cvCl: pal(['#1a120a', '#3a2414', '#5a3a1e', '#7a522c', '#9a6c3c']), cvRed: pal(['#3a0a08', '#6a1410', '#9a2418', '#c83a24', '#e86a4a']),
  escSk: pal(['#0e3a3a', '#1a6a62', '#2a9a8a', '#62c8b4']), escCl: pal(['#2a2010', '#4a3a1a', '#6a5426', '#8a7038', '#b0904c']),
  gelSk: pal(['#b0386e', '#e8609a', '#ff92c0', '#ffd0e6']), gelHair: pal(['#8a1e54', '#d0488a', '#ff7ab4', '#ffc4e0']),
  gelDress: pal(['#1a2a7a', '#2a48b8', '#4a78e8', '#7ab0ff', '#c4e0ff']), gelPink: pal(['#7a1a4a', '#b8306e', '#e85a9a', '#ff9ac8', '#ffd8ec']) };
HLOOKS.rz8_ogro = { body: 'huge', skin: RZSC.ogroSk, hair: null, eyes: 'ambar', tusks: true, outfit: 'orc', bare: true, cloth: RZSC.ogroCl, weapon: { k: 'club', tier: 5 }, blush: false };
HLOOKS.rz8_ogro_ch = { body: 'big', skin: RZSC.ogroSk, hair: HAIRS.gris, hairStyle: 'spiky', eyes: 'hielo', tusks: true, outfit: 'orc', bare: true, cloth: pal(['#1a1030', '#2e1e50', '#46307a', '#6448a0', '#8a6ac8']), hat: 'horned', hatC: TIERP[3].concat([C('#e8e0d0')]), weapon: { k: 'staff', tier: 6 }, blush: false };
HLOOKS.rz8_ogro_jefe = { body: 'huge', skin: pal(['#3a3028', '#6a5a48', '#907a62', '#b49c80']), hair: HAIRS.negro, hairStyle: 'spiky', eyes: 'brillo', tusks: true, outfit: 'orc', bare: true, cloth: RZSC.ogroCl, armor: TIERP[7], hat: 'crown', weapon: { k: 'bigaxe', tier: 8 }, cape: { out: pal(['#2a1a0a', '#4a2e14', '#6a4420', '#8a5a2c', '#aa723a']), in: pal(['#2a0a08', '#4a1410', '#6a2018', '#8a2c20', '#aa3a2a']) }, blush: false };
// Clan Colmillo Verde: piel verde, orejas puntiagudas, colmillos, pelo negro y ropa de cuero con pinturas rojas (como los orcos y goblins del juego)
HLOOKS.rz8_cv_guerrero = { body: 'big', skin: RZSC.cvSk, hair: HAIRS.negro, hairStyle: 'spiky', eyes: 'dorado', ears: 'pointy', tusks: true, outfit: 'orc', cloth: RZSC.cvCl, armor: TIERP[5], weapon: { k: 'axe', tier: 8 }, blush: false };
HLOOKS.rz8_cv_arquera = { body: 'normal', g: 'f', skin: RZSC.cvSk, hair: HAIRS.negro, hairStyle: 'long', eyes: 'dorado', ears: 'pointy', tusks: true, outfit: 'ranger', main: RZSC.cvCl, sec: RZSC.cvRed, cloth: RZSC.cvCl, weapon: { k: 'bow', tier: 8 }, blush: false };
HLOOKS.rz8_cv_chaman = { body: 'normal', skin: RZSC.cvSk, hair: HAIRS.blanco, hairStyle: 'long', eyes: 'violeta', ears: 'pointy', tusks: true, outfit: 'robe', main: pal(['#0e2a0a', '#1a4a12', '#2a6a1e', '#3e8a2e', '#5aaa44']), sec: RZSC.cvRed, hat: 'horned', hatC: TIERP[2].concat([C('#f0e8d0')]), weapon: { k: 'staff', tier: 8 }, blush: false };
HLOOKS.rz8_cv_berserker = { body: 'big', skin: pal(['#1a3e10', '#326a1c', '#4e922e', '#78b84c']), hair: HAIRS.rojo, hairStyle: 'spiky', eyes: 'brillo', ears: 'pointy', tusks: true, outfit: 'orc', bare: true, cloth: RZSC.cvRed, weapon: { k: 'greatsword', tier: 8 }, blush: false };
HLOOKS.rz8_cv_jefe = { body: 'huge', skin: RZSC.cvSk, hair: HAIRS.negro, hairStyle: 'spiky', eyes: 'brillo', ears: 'pointy', tusks: true, outfit: 'orc', cloth: RZSC.cvCl, armor: TIERP[10], hat: 'crown', weapon: { k: 'bigaxe', tier: 11 }, cape: { out: RZSC.cvRed, in: pal(['#0e2a0a', '#1a4a12', '#2a6a1e', '#3e8a2e', '#5aaa44']) }, blush: false };
// Escamados: hombres lagarto turquesa con lanza y taparrabos (como el Guerrero Lagarto de la selva)
HLOOKS.rz8_esc_lancero = { body: 'normal', skin: RZSC.escSk, hair: null, eyes: 'ambar', outfit: 'orc', bare: true, cloth: RZSC.escCl, weapon: { k: 'spear', tier: 9 }, blush: false, tusks: false };
HLOOKS.rz8_esc_escupidor = { body: 'normal', skin: pal(['#2a3a0e', '#4a6a1a', '#6a9a2a', '#a0c858']), hair: null, eyes: 'dorado', outfit: 'orc', bare: true, cloth: RZSC.escCl, weapon: { k: 'staff', tier: 9 }, blush: false, tusks: false };
HLOOKS.rz8_esc_acechador = { body: 'normal', skin: pal(['#0a1a2a', '#14304a', '#22506a', '#4a809a']), hair: null, eyes: 'brillo', outfit: 'rogue', main: RZSC.escCl, sec: RZSC.escSk, cloth: RZSC.escCl, weapon: { k: 'dagger', tier: 9 }, blush: false };
HLOOKS.rz8_esc_jefa = { body: 'big', g: 'f', skin: RZSC.escSk, hair: null, eyes: 'dorado', outfit: 'orc', cloth: pal(['#3a2a0a', '#6a4a14', '#9a7020', '#c8a038', '#f0d070']), armor: TIERP[12], hat: 'crown', weapon: { k: 'spear', tier: 12 }, cape: { out: pal(['#0a2a2a', '#124a4a', '#1e6a68', '#2e8a86', '#4aaaa4']), in: pal(['#3a2a0a', '#6a4a14', '#9a7020', '#c8a038', '#f0d070']) }, blush: false };
// realeza de cada tribu: todos humanoides como tu personaje y los NPC, vestidos y con corona
// Morgha viste como cavernícola: vestido de piel con manchas, borde desflecado, tira de piel al hombro, cinturón de cuerda, collar y tiara de hueso (todo cubierto, apto para +10)
RZSC.piel = pal(['#3a2410', '#5e3c1c', '#86582a', '#ac7a40', '#d0a060']); RZSC.pielOsc = pal(['#20140a', '#3a2412', '#56361a', '#704a24', '#8a5e30']); RZSC.hueso = pal(['#6a6050', '#a89c84', '#d8ceb4', '#f0e8d4', '#fffaf0']);
HLOOKS.rz8_ogra_reina = { body: 'normal', g: 'f', skin: RZSC.ogroSk, hair: HAIRS.negro, hairStyle: 'long', eyes: 'ambar', tusks: true, outfit: 'dress', main: RZSC.piel, sec: RZSC.pielOsc, cloth: RZSC.piel, sash: RZSC.pielOsc[1], hat: 'crown', hatC: RZSC.hueso, weapon: { k: 'club', tier: 8 }, cape: { out: pal(['#4a4038', '#6e6252', '#968670', '#bcac90', '#e0d4b8']), in: RZSC.pielOsc }, blush: false, rz8cave: 1 };
// capa extra de cavernícola, dibujada sobre el vestido con los anclajes del cuerpo (sirve para todas las estructuras)
function rz8Cave(p, L, dir) { const M = p.meta; if (!M) return; const { tx0, tw, torsoTop, th, base, side, up, cx } = M, x0 = Math.round(tx0), hem = base - 1, F = L.sec, B = RZSC.hueso;
  const ok = (x, y) => { const v = p.get ? p.get(x, y) : 1; return v; };
  // manchas de la piel
  const sp = [[1, 2], [tw - 3, 4], [2, th + 2], [tw - 2, th + 4], [Math.floor(tw / 2) + 1, th + 6], [1, th + 7]];
  for (const [dx, dy] of sp) { const x = x0 + dx, y = torsoTop + dy; if (y < hem - 1 && ok(x, y)) { p.set(x, y, F[1]); if (ok(x + 1, y)) p.set(x + 1, y, F[2]); } }
  // borde desflecado: dientes de piel clara y oscura
  for (let x = x0 - 2; x < x0 + tw + 2; x++) { if (!ok(x, hem)) continue; p.set(x, hem, (x & 1) ? F[1] : L.main[4]); if ((x % 3) === 0 && ok(x, hem - 1)) p.set(x, hem - 1, F[2]); }
  // la corona pasa a ser una tiara de hueso
  if (typeof GOLD !== 'undefined') { const gm = new Map([[GOLD[3], B[2]], [GOLD[4], B[3]], [GOLD[5], B[4]], [GOLD[2], B[1]]]); for (let y = 0; y < torsoTop; y++) for (let x = 0; x < p.w; x++) { const v = p.get(x, y), n = gm.get(v); if (n !== undefined) p.set(x, y, n); } }
  if (up) return;
  // tira de piel cruzada al hombro
  if (!side) { for (let i = 0; i < th - 1; i++) { const x = x0 + 1 + Math.round(i * (tw - 3) / (th - 2)), y = torsoTop + i; p.set(x, y, L.main[4]); p.set(x + 1, y, L.main[3]); } }
  // collar de colmillos y huesos
  const ny = torsoTop + 1; if (!side) { for (let x = cx - 3; x <= cx + 2; x++) p.set(x, ny, F[0]); for (const x of [cx - 3, cx - 1, cx + 1]) { p.set(x, ny + 1, B[3]); } p.set(cx, ny + 1, B[4]); p.set(cx, ny + 2, B[2]); }
  else { const x = cx + (dir === 'left' ? -2 : 1); p.set(x, ny, F[0]); p.set(x, ny + 1, B[3]); }
}
hookAfter('drawHumanoid', (r, p, L, dir) => { try { if (L && L.rz8cave) rz8Cave(p, L, dir); } catch (e) { errOnce('rz8cave', e); } return r; });
HLOOKS.rz8_cv_reina = { body: 'normal', g: 'f', skin: RZSC.cvSk, hair: HAIRS.negro, hairStyle: 'long', eyes: 'dorado', ears: 'pointy', tusks: true, outfit: 'dress', main: RZSC.cvCl, sec: RZSC.cvRed, hat: 'crown', weapon: { k: 'bow', tier: 11 }, cape: { out: pal(['#0e2a0a', '#1a4a12', '#2a6a1e', '#3e8a2e', '#5aaa44']), in: RZSC.cvRed }, blush: false };
HLOOKS.rz8_esc_rey = { body: 'big', skin: pal(['#0a2a3a', '#14506a', '#227a9a', '#4aaac8']), hair: null, eyes: 'dorado', outfit: 'orc', cloth: pal(['#3a2a0a', '#6a4a14', '#9a7020', '#c8a038', '#f0d070']), armor: TIERP[12], hat: 'crown', weapon: { k: 'greatsword', tier: 12 }, cape: { out: pal(['#0a2a2a', '#124a4a', '#1e6a68', '#2e8a86', '#4aaaa4']), in: pal(['#3a2a0a', '#6a4a14', '#9a7020', '#c8a038', '#f0d070']) }, blush: false };
// La Reina Slime: mujer de gel rosa con melena, corona y VESTIDO largo de gel azul (no se ve desnuda en ninguna dirección)
// La Reina Slime: mujer de gel rosa con pelo magenta, ojos violeta, corona y VESTIDO largo de gel fucsia de su mismo color (no se ve desnuda en ninguna dirección)
RZSC.gelHair2 = pal(['#5a0e3a', '#8a1e5a', '#b8347e', '#e060a8']); RZSC.gelDress2 = pal(['#4a0a32', '#7a1452', '#a8246e', '#d0408c', '#f070b0']); RZSC.gelTrim = pal(['#8a3a6a', '#c870a0', '#ffb0d8', '#ffd8ec', '#ffffff']);
const RZS_REINA_LOOK = { body: 'normal', g: 'f', skin: RZSC.gelSk, hair: RZSC.gelHair2, hairStyle: 'larga', eyes: 'violeta', outfit: 'dress', main: RZSC.gelDress2, sec: RZSC.gelTrim, cloth: RZSC.gelDress2, hat: 'crown', weapon: null, blush: true };
HLOOKS.rz8_reina = Object.assign({}, RZS_REINA_LOOK);

// estadísticas: «hazlo difícil» (más vida y ataque que los enemigos normales de su nivel)
const RZS_TRIBE = {
  ogro: { n: L2('Tribu de los Ogros', 'Ogre Tribe'), reg: 'colinas', e: '👹', lv: [198, 215], camps: [[228, 104], [190, 112], [236, 66], [170, 70]], boss: [[232, 92], [214, 98]], c: '#a08c74' },
  cv: { n: L2('Clan Colmillo Verde', 'Green Fang Clan'), reg: 'pantano', e: '🟩', lv: [250, 280], camps: [[14, 58], [40, 64], [66, 74], [72, 108], [52, 126], [16, 120], [30, 78]], boss: [[44, 112], [24, 98]], c: '#5aa636' },
  esc: { n: L2('Los Escamados', 'The Scaled'), reg: 'selva', e: '🦎', lv: [300, 320], camps: [[342, 96], [372, 142], [330, 130], [360, 182]], boss: [[350, 118], [364, 160]], c: '#2a9a8a' } };
const rz8Zn = t => RZS_TRIBE[t].n + ' · ' + ((REGIONS.find(r => r.k === RZS_TRIBE[t].reg) || {}).n || '');
const RZS_MOBS = {
  rz8_ogro_bruto: { n: L2('Ogro Bruto', 'Ogre Brute'), art: ['hum', 'rz8_ogro'], lv: [198, 210], hp: 2.3, atk: 2.0, def: 1.8, spd: 40, ai: 'charge', fam: 'ogro', group: 3, tribu: 'ogro', rz8: 'pisoton', drops: [['rz8_colmillo_ogro', 0.5, 2], ['rz8_piel_ogro', 0.3], ['diamante', 0.02], ['rz8_collar_ogro', 0.01]] },
  rz8_ogro_chaman: { n: L2('Ogro Chamán', 'Ogre Shaman'), art: ['hum', 'rz8_ogro_ch'], lv: [200, 212], hp: 1.6, atk: 1.7, def: 1.5, spd: 36, ai: 'ranged', fam: 'ogro', tribu: 'ogro', rz8: 'curar', drops: [['rz8_colmillo_ogro', 0.4], ['rz8_piel_ogro', 0.2], ['rz8_collar_ogro', 0.01]] },
  rz8_cv_guerrero: { n: L2('Guerrero Colmillo Verde', 'Green Fang Warrior'), art: ['hum', 'rz8_cv_guerrero'], lv: [250, 270], hp: 2.0, atk: 2.0, def: 1.9, spd: 50, ai: 'aggro', fam: 'colmillo_verde', group: 3, tribu: 'cv', rz8: 'grito', drops: [['rz8_colmillo_verde', 0.45, 2], ['rz8_tinte_tribal', 0.25], ['rz8_collar_cv', 0.01]] },
  rz8_cv_arquera: { n: L2('Arquera Colmillo Verde', 'Green Fang Archer'), art: ['hum', 'rz8_cv_arquera'], lv: [252, 272], hp: 1.5, atk: 2.1, def: 1.5, spd: 52, ai: 'ranged', fam: 'colmillo_verde', group: 2, tribu: 'cv', rz8: 'flechas', drops: [['rz8_colmillo_verde', 0.35], ['rz8_tinte_tribal', 0.3], ['rz8_collar_cv', 0.01]] },
  rz8_cv_chaman: { n: L2('Chamán Colmillo Verde', 'Green Fang Shaman'), art: ['hum', 'rz8_cv_chaman'], lv: [256, 276], hp: 1.6, atk: 1.8, def: 1.6, spd: 40, ai: 'ranged', fam: 'colmillo_verde', tribu: 'cv', rz8: 'curar', drops: [['rz8_tinte_tribal', 0.45, 2], ['rz8_colmillo_verde', 0.25], ['rz8_collar_cv', 0.01]] },
  rz8_cv_berserker: { n: L2('Berserker Colmillo Verde', 'Green Fang Berserker'), art: ['hum', 'rz8_cv_berserker'], lv: [262, 280], hp: 2.2, atk: 2.3, def: 1.6, spd: 58, ai: 'charge', fam: 'colmillo_verde', tribu: 'cv', rz8: 'grito', drops: [['rz8_colmillo_verde', 0.5, 2], ['diamante', 0.03], ['rz8_collar_cv', 0.01]] },
  rz8_esc_lancero: { n: L2('Lancero Escamado', 'Scaled Spearman'), art: ['hum', 'rz8_esc_lancero'], lv: [300, 314], hp: 1.9, atk: 2.1, def: 1.9, spd: 56, ai: 'charge', fam: 'escamado', group: 3, tribu: 'esc', rz8: 'salto', drops: [['rz8_escama_antigua', 0.45, 2], ['rz8_veneno_verde', 0.2], ['rz8_collar_esc', 0.01]] },
  rz8_esc_escupidor: { n: L2('Escupidor Escamado', 'Scaled Spitter'), art: ['hum', 'rz8_esc_escupidor'], lv: [302, 316], hp: 1.5, atk: 2.0, def: 1.6, spd: 48, ai: 'ranged', fam: 'escamado', group: 2, tribu: 'esc', rz8: 'charco', poison: 1, drops: [['rz8_veneno_verde', 0.45, 2], ['rz8_escama_antigua', 0.25], ['rz8_collar_esc', 0.01]] },
  rz8_esc_acechador: { n: L2('Acechador Escamado', 'Scaled Stalker'), art: ['hum', 'rz8_esc_acechador'], lv: [306, 320], hp: 1.6, atk: 2.4, def: 1.5, spd: 64, ai: 'aggro', fam: 'escamado', tribu: 'esc', rz8: 'salto', poison: 1, drops: [['rz8_escama_antigua', 0.4], ['rz8_veneno_verde', 0.3], ['rz8_collar_esc', 0.01]] },
  rz8_slime_real: { n: L2('Guardia de Gel Real', 'Royal Gel Guard'), art: ['slime', 'pink', 1.3], lv: [380, 400], hp: 1.4, atk: 1.9, def: 1.6, spd: 46, ai: 'aggro', fam: 'slime', drops: [['rz8_gel_real', 0.35], ['gel', 0.6, 4]], rz8zona: L2('Con la Reina Slime', 'With the Slime Queen') } };
for (const id in RZS_MOBS) { const D = RZS_MOBS[id]; if (D.tribu) D.rz8zona = rz8Zn(D.tribu); MOBS[id] = D; }
if (!SLIMEC.pink) SLIMEC.pink = ['#7a1a4a', '#c8387a', '#ff70b0', '#ffc0e0'];
const RZS_BOSSES = {
  rz8_gran_ogro: { n: L2('Grumak, Gran Jefe Ogro', 'Grumak, Great Ogre Chief'), lv: 215, art: ['hum', 'rz8_ogro_jefe'], hp: 36, atk: 2.7, def: 2.4, spd: 42, moves: ['slam', 'charge', 'summon', 'hop', 'rz8_terremoto'], minion: 'rz8_ogro_bruto', acc: 'rz8_collar_ogro', drops: [['rz8_colmillo_ogro', 1, 8], ['rz8_piel_ogro', 1, 4], ['diamante', 0.6, 2]], r: 34, tribu: 'ogro' },
  rz8_caudillo_cv: { n: L2('Urzhak, Caudillo Colmillo Verde', 'Urzhak, Green Fang Warlord'), lv: 285, art: ['hum', 'rz8_cv_jefe'], hp: 40, atk: 2.9, def: 2.7, spd: 48, moves: ['charge', 'slam', 'summon', 'volley', 'rz8_tambores'], minion: 'rz8_cv_guerrero', acc: 'rz8_collar_cv', drops: [['rz8_colmillo_verde', 1, 8], ['rz8_tinte_tribal', 1, 5], ['diamante', 0.7, 3]], r: 34, tribu: 'cv' },
  rz8_matriarca_esc: { n: L2('Sszara, Matriarca Escamada', 'Sszara, Scaled Matriarch'), lv: 325, art: ['hum', 'rz8_esc_jefa'], hp: 42, atk: 3.0, def: 2.8, spd: 54, moves: ['hop', 'field', 'volley', 'summon', 'rz8_muda'], minion: 'rz8_esc_lancero', acc: 'rz8_collar_esc', drops: [['rz8_escama_antigua', 1, 8], ['rz8_veneno_verde', 1, 5], ['diamante', 0.8, 3]], r: 34, tribu: 'esc' },
  rz8_ogra_reina: { n: L2('Morgha, Reina de los Ogros', 'Morgha, Ogre Queen'), lv: 212, art: ['hum', 'rz8_ogra_reina'], hp: 34, atk: 2.6, def: 2.3, spd: 44, moves: ['roots', 'field', 'summon', 'blink', 'volley'], minion: 'rz8_ogro_chaman', acc: 'rz8_collar_ogro', drops: [['rz8_colmillo_ogro', 1, 6], ['rz8_piel_ogro', 1, 3], ['diamante', 0.5, 2]], r: 34, tribu: 'ogro' },
  rz8_cv_reina: { n: L2('Zhara, Reina Colmillo Verde', 'Zhara, Green Fang Queen'), lv: 280, art: ['hum', 'rz8_cv_reina'], hp: 38, atk: 2.9, def: 2.5, spd: 52, moves: ['volley', 'field', 'roots', 'summon', 'blink'], minion: 'rz8_cv_arquera', acc: 'rz8_collar_cv', drops: [['rz8_tinte_tribal', 1, 6], ['rz8_colmillo_verde', 1, 4], ['diamante', 0.6, 2]], r: 34, tribu: 'cv' },
  rz8_esc_rey: { n: L2('Ssarok, Rey Escamado', 'Ssarok, Scaled King'), lv: 322, art: ['hum', 'rz8_esc_rey'], hp: 42, atk: 3.1, def: 2.9, spd: 50, moves: ['charge', 'slam', 'hop', 'summon', 'rz8_muda'], minion: 'rz8_esc_acechador', acc: 'rz8_collar_esc', drops: [['rz8_escama_antigua', 1, 6], ['rz8_veneno_verde', 1, 4], ['diamante', 0.7, 3]], r: 34, tribu: 'esc' },
  rz8_reina_slime: { n: L2('La Reina Slime', 'The Slime Queen'), lv: 400, art: ['hum', 'rz8_reina'], scale: 1.5, hp: 46, atk: 3.1, def: 3.0, spd: 46, moves: ['rz8_charco', 'rz8_abrazo', 'rz8_lluvia', 'summon', 'nova', 'rz8_ola'], minion: 'rz8_slime_real', acc: 'rz8_collar_gel', drops: [['rz8_gel_real', 1, 10], ['gel', 1, 30], ['diamante', 1, 3]], r: 36, raza: 'slime' } };
for (const id in RZS_BOSSES) { const B = RZS_BOSSES[id]; B.rz8zona = B.tribu ? rz8Zn(B.tribu) : L2('Aparece donde matas slimes (mundo y cuevas)', 'Appears where you kill slimes (world and caves)'); BOSSES[id] = B; }
FAR.push('rz8_terremoto', 'rz8_tambores', 'rz8_muda', 'rz8_charco', 'rz8_abrazo', 'rz8_lluvia'); NEAR.push('rz8_terremoto', 'rz8_tambores', 'rz8_muda', 'rz8_charco', 'rz8_ola');

// ---------- 3) OBJETOS: materiales, collares (no había entre el nivel 250 y el 600), gel real y arma pegajosa ----------
it('rz8_colmillo_ogro', { n: L2('Colmillo de Ogro', 'Ogre Tusk'), t: 'mat', stack: true, price: 900, icon: ['fang', '#e8d8b0'], rar: 2 });
it('rz8_piel_ogro', { n: L2('Piel de Ogro', 'Ogre Hide'), t: 'mat', stack: true, price: 1200, icon: ['pelt', '#a08c74'], rar: 2 });
it('rz8_colmillo_verde', { n: L2('Colmillo Verde', 'Green Fang'), t: 'mat', stack: true, price: 1500, icon: ['fang', '#b8e890'], rar: 3 });
it('rz8_tinte_tribal', { n: L2('Tinte Tribal', 'Tribal Dye'), t: 'mat', stack: true, price: 1700, icon: ['drop', '#c83a24'], rar: 3 });
it('rz8_escama_antigua', { n: L2('Escama Antigua', 'Ancient Scale'), t: 'mat', stack: true, price: 2200, icon: ['scale', '#2a9a8a'], rar: 3 });
it('rz8_veneno_verde', { n: L2('Veneno Esmeralda', 'Emerald Venom'), t: 'mat', stack: true, price: 2400, icon: ['drop', '#7ae04a'], rar: 3 });
it('rz8_gel_real', { n: L2('Gel Real', 'Royal Gel'), t: 'mat', stack: true, price: 3000, icon: ['gel', '#ff7ab4'], rar: 4, gift: 'gelr', d: L2('Gelatina brillante de la Reina Slime. Le encanta que se la regales.', 'Shiny jelly from the Slime Queen. She loves receiving it as a gift.') });
RECIPES.push({ id: 'r_rz8_gel_real', job: 'alquimia', out: 'rz8_gel_real', n: 1, lv: 1, jlv: 6, gold: 400, mats: [['gel', 20], ['rosa_negra', 1]], cat: 'pocion' });
// collares de fuerza: icono propio (cordón con colmillos o con gema) porque los del juego eran todos el mismo amuleto
it('rz8_collar_ogro', { n: L2('Collar de Colmillos de Ogro', 'Ogre Tusk Necklace'), t: 'acc', slot: 'neck', lv: 210, price: 520000, icon: ['rz8i', 'ogro'], rar: 5, atk: 520, def: 260, hpB: 3000, crit: 2, d: L2('Fuerza bruta de la tribu de los ogros. 1 % en sus guerreros, 10 % con el jefe, seguro a los 120 ogros.', 'Brute strength of the ogre tribe. 1% from its warriors, 10% from the chief, guaranteed by 120 ogres.') });
it('rz8_collar_cv', { n: L2('Collar del Clan Colmillo Verde', 'Green Fang Clan Necklace'), t: 'acc', slot: 'neck', lv: 270, price: 760000, icon: ['rz8i', 'cv'], rar: 5, atk: 660, def: 330, hpB: 3900, crit: 3, d: L2('Colmillos verdes y cuentas rojas. 1 % en el clan, 10 % con el caudillo, seguro a los 120.', 'Green fangs and red beads. 1% from the clan, 10% from the warlord, guaranteed by 120.') });
it('rz8_collar_esc', { n: L2('Collar de Escamas Antiguas', 'Ancient Scale Necklace'), t: 'acc', slot: 'neck', lv: 320, price: 980000, icon: ['rz8i', 'esc'], rar: 5, atk: 780, def: 400, hpB: 4700, mpB: 400, crit: 3, d: L2('Escamas que no se rompen. 1 % en los Escamados, 10 % con la matriarca, seguro a los 120.', 'Scales that never break. 1% from the Scaled, 10% from the matriarch, guaranteed by 120.') });
it('rz8_collar_gel', { n: L2('Corazón de Gel Real', 'Royal Gel Heart'), t: 'acc', slot: 'neck', lv: 400, price: 1500000, icon: ['rz8i', 'gel'], rar: 6, atk: 1000, def: 520, hpB: 6200, mpB: 800, crit: 4, d: L2('El corazón de la Reina Slime. La primera victoria lo da seguro.', 'The Slime Queen\'s heart. Your first victory always gives it.') });
// arma pegajosa (una por clase): cada golpe pega gel al enemigo; con 5 capas queda pegado al suelo 1,2 s
const RZS_GEL_W = {}; for (const c in WBASE) { const [bn, g, art, mul] = WBASE[c]; const id = 'rz8_gel_' + c; RZS_GEL_W[id] = 1;
  it(id, { n: L2(bn + (g === 'fp' ? ' Pegajosas' : g === 'f' ? ' Pegajosa' : ' Pegajoso') + ' de Gel Real', 'Sticky Royal Gel ' + ({ guerrero: 'Sword', mago: 'Staff', arquero: 'Bow', asesino: 'Daggers', bardo: 'Lute', invocador: 'Scythe' }[c] || 'Weapon')), t: 'weapon', slot: 'weapon', cls: c, lv: 400, tier: 16, atk: Math.round((8 + 400 * 3.1 + 16 * 5) * mul), crit: c === 'arquero' ? 16 : c === 'asesino' ? 24 : 0, mpB: c === 'mago' || c === 'invocador' ? 190 : c === 'bardo' ? 140 : 0, price: 1200000, icon: [art, 15], rar: 6,
    d: L2('Pegajoso: cada golpe pega gel (más lento); con 5 capas el enemigo se queda pegado al suelo 1,2 s (los jefes 0,5 s). 10 % con la Reina Slime, seguro a los 12 intentos.', 'Sticky: each hit sticks gel on the enemy (slower); at 5 layers the enemy is stuck to the ground for 1.2 s (bosses 0.5 s). 10% from the Slime Queen, guaranteed by the 12th try.') }); }
// esencias de raza: el botín de los enemigos que no tenían (o solo uno); se ofrecen en Enciclopedia › Razas
const RZS_ES_COL = { sinpintar: '#e8e8f0', slime: '#5ad040', ogro: '#a08c74', orco: '#4a8a2a', reptil: '#2a9a8a', anfibio: '#7ab04a', aracnido: '#8a3a2a', insecto: '#c8a030', murcielago: '#5a3a7a', ave: '#d8a060', marino: '#3a7ad0', bestia: '#9a6a3a', nomuerto: '#d8d0b0', espectro: '#a8c8ff', golem: '#8a8a9a', planta: '#6ab040', demonio: '#a0306a', celestial: '#fff0a0', muneco: '#e0a0c0', humano: '#c89a6a', otro: '#909090' };
for (const r of RZ8.concat([RZ8_OTRO])) it('rz8_es_' + r[0], { n: L2('Esencia de ' + r[2], 'Essence of ' + r[3]), t: 'mat', stack: true, price: 250, icon: ['core', RZS_ES_COL[r[0]] || '#c8a0ff'], rar: 2, d: L2('Ofrécela en Enciclopedia › Razas: con 25 haces un 3 % más de daño a esa raza (hasta 5 veces).', 'Offer it in Encyclopedia › Races: 25 of them give you 3% more damage against that race (up to 5 times).') });
const RZS_NODROP = /^(tp_dummy|diana_celeste|ladron|guardia_|gladiador|campeon|lq_|v76_|dawn_|inf_|shimo_|mhq_|sv_)/;
function rz8AddEssences() { let n = 0; for (const id in MOBS) { const D = MOBS[id]; if (RZS_NODROP.test(id) || id.startsWith('rz8_')) continue; const dr = D.drops || (D.drops = []); if (dr.length > 1) continue;
  const k = rz8Race(id); if (dr.some(d => String(d[0]).startsWith('rz8_es_'))) continue; dr.push(['rz8_es_' + k, 0.12]); if (!dr.some(d => d[0] === 'diamante')) dr.push(['rz8_es_' + k, 0.01, 6]); n++; } RZS.esN = n; return n; }
// iconos nuevos de los collares
function rz8Icon(k) { const p = new Pix(16, 16), cord = C(k === 'gel' ? '#e8c060' : '#a8743c'), cd = C(k === 'gel' ? '#8a6420' : '#5a3a1a'), cy = x => Math.round(2 + 6 * (1 - Math.pow((x - 8) / 6, 2)));
  for (let x = 2; x <= 14; x++) { p.set(x, cy(x), cord); p.set(x, cy(x) + 1, cd); }
  if (k === 'ogro' || k === 'cv') { const tc = k === 'ogro' ? C('#f4ead0') : C('#d0f4a8'), sh = k === 'ogro' ? C('#a8946c') : C('#5a9a3a'), bead = C(k === 'ogro' ? '#7a4a2a' : '#d83a24');
    for (const [x, L] of [[4, 4], [8, 6], [12, 4]]) { const y0 = cy(x) + 2; for (let q = 0; q < L; q++) { p.set(x, y0 + q, q === L - 1 ? sh : tc); if (q < L - 2) p.set(x + 1, y0 + q, sh); } }
    for (const x of [6, 10]) p.set(x, cy(x) + 2, bead); if (k === 'cv') for (const x of [3, 13]) p.set(x, cy(x) + 2, C('#2a6a1e')); }
  else { const gc = k === 'esc' ? C('#2ab8a0') : C('#ff7ab4'), gl = k === 'esc' ? C('#a8ffe8') : C('#ffd8ec'), gd = k === 'esc' ? C('#0e5a50') : C('#a8306a');
    if (k === 'esc') for (const x of [4, 6, 10, 12]) { p.set(x, cy(x) + 2, C('#3a9a8a')); p.set(x, cy(x) + 3, C('#1e5a50')); }
    p.ball(8, 11, 3.4, 3.4, [gd, gc, gl]); p.set(7, 10, C('#ffffff')); if (k === 'gel') { p.set(8, 7, GOLD[4]); p.set(7, 8, GOLD[3]); p.set(9, 8, GOLD[3]); p.set(4, 14, gc); p.set(12, 14, gc); } }
  return p; }
// iconos propios de la ropa de gel y de las coronas reales (cada uno distinto, para que no se confundan en el inventario)
const RZS_CO_IC = { c_rz8_corona_ogro: ['#7a4f14', '#d39e2e', '#fff0a0', '#f4ead0', 'p'], c_rz8_tiara_ogra: ['#6a6050', '#d8ceb4', '#fffaf0', '#c83a24', 't'], c_rz8_corona_cv: ['#5a3a1e', '#a87e48', '#e0c08a', '#3ac83a', 'p'], c_rz8_tiara_cv: ['#3a2414', '#7a522c', '#c89a5a', '#e86a4a', 'f'],
  c_rz8_corona_esc: ['#0e5a50', '#2a9a8a', '#a8ffe8', '#f0c84a', 'p'], c_rz8_tiara_esc: ['#7a4f14', '#d39e2e', '#fff0a0', '#2ab8a0', 't'] };
function rz8IconCos(id) { const p = new Pix(16, 16), K = RZS_CO_IC[id], ol = C('#1a1220');
  if (K) { const [d, m, l, g, st] = K.map(v => v.length > 1 ? C(v) : v);
    p.rect(3, 8, 10, 4, m); p.hl(3, 8, 10, l); p.hl(3, 11, 10, d); p.hl(2, 12, 12, ol);
    if (st === 'p') for (const x of [3, 7, 11]) { p.set(x, 7, m); p.set(x + 1, 7, m); p.set(x, 6, l); p.set(x + 1, 5, l); }
    if (st === 't') { p.set(8, 6, m); p.set(7, 7, m); p.set(8, 7, l); p.set(9, 7, m); for (const x of [4, 12]) p.set(x, 7, l); }
    if (st === 'f') for (const [x, c] of [[4, g], [8, C('#5aaa44')], [11, g]]) { p.vl(x, 3, 5, c); p.set(x + 1, 4, c); p.set(x, 2, l); }
    p.set(8, 9, g); p.set(5, 10, g); p.set(11, 10, g); return p; }
  const D = RZSC.gelDress2, T = RZSC.gelTrim, P2 = RZSC.gelPink;
  if (id === 'c_rz8_vestido_gel') { for (let y = 3; y <= 14; y++) { const w = y < 8 ? 3 : 3 + Math.round((y - 8) * 0.7); for (let x = 8 - w; x < 8 + w; x++) p.set(x, y, D[x < 8 - w + 1 ? 3 : x >= 8 + w - 1 ? 1 : 2]); } p.hl(5, 8, 6, T[2]); p.vl(8, 9, 5, T[3]); p.hl(1, 14, 14, T[2]); p.set(6, 2, D[3]); p.set(9, 2, D[3]); return p; }
  if (id === 'c_rz8_tiara_gel') { for (let x = 3; x <= 12; x++) p.set(x, Math.round(9 + Math.pow((x - 7.5) / 4.5, 2) * 2), P2[2]); p.ball(8, 7, 2, 2, [P2[1], P2[3], P2[4]]); p.set(7, 6, C('#ffffff')); p.set(4, 9, P2[3]); p.set(11, 9, P2[3]); return p; }
  if (id === 'c_rz8_falda_gel') { for (let y = 5; y <= 13; y++) { const w = 3 + Math.round((y - 5) * 0.6); for (let x = 8 - w; x < 8 + w; x++) p.set(x, y, P2[(x + y) % 4 === 0 ? 1 : 2]); } p.hl(5, 5, 6, P2[3]); p.hl(3, 13, 10, P2[4]); return p; }
  if (id === 'c_rz8_botas_gel') { for (const bx of [3, 9]) { p.rect(bx + 1, 4, 3, 8, D[2]); p.vl(bx + 1, 4, 8, D[3]); p.rect(bx, 11, 5, 3, D[1]); p.hl(bx, 13, 5, D[0]); p.hl(bx + 1, 4, 3, T[3]); } return p; }
  if (id === 'c_rz8_capa_gel') { for (let y = 3; y <= 14; y++) { const w = 3 + Math.round((y - 3) * 0.45); for (let x = 8 - w; x < 8 + w; x++) p.set(x, y, (x === 8 - w || x === 8 + w - 1) ? P2[1] : P2[2]); } p.rect(6, 3, 4, 3, D[2]); p.hl(4, 3, 8, GOLD[4]); p.set(8, 4, GOLD[5]); return p; }
  return p; }
// 8.38 (Sergio): el Vestido de Gel Real lleva manga larga con puño; con manga corta los brazos anchos dejaban piel al aire de perfil
hookBefore('drawHero', (p, L) => { if (L && L.top && L.top.gel && !p.t) { p.t = new Uint8Array(p.w * p.h); p.tg = 0; } });
hookAfter('drawHero', (r, p, L) => { const T = L && L.top; if (!T || !T.gel || !p.t || !p.meta) return; const M = p.meta, sk = L.skin || [], W = p.w, fin = [-1, -1], ini = [99, 99], lado = x => M.side || x < M.cx ? 0 : 1, br = (x, y) => p.t[y * W + x] === 3 && sk.includes(p.get(x, y));
  for (let y = 0; y < p.h; y++) for (let x = 0; x < W; x++) if (p.t[y * W + x] === 3 && uA(p.get(x, y))) { const l = lado(x); fin[l] = Math.max(fin[l], y); ini[l] = Math.min(ini[l], y); }
  for (let y = 0; y < p.h; y++) for (let x = 0; x < W; x++) if (br(x, y)) { const l = lado(x), h = ini[l] < M.torsoTop - 1 ? y - ini[l] : fin[l] - y; if (h < 2) continue; const i = Math.max(0, sk.indexOf(p.get(x, y))); p.d[y * W + x] = h === 2 ? T.s[Math.min(4, i + 1)] : T.m[Math.min(4, i + 1)]; } });
hookAround('genIcon', (next, spec) => spec && spec[0] === 'rz8i' ? (String(spec[1]).startsWith('c_') ? rz8IconCos(spec[1]) : rz8Icon(spec[1])) : next(spec));

// ---------- 4) CAMPAMENTOS FIJOS DE LAS TRIBUS (mismas casillas para todos; se crean solo cerca del jugador) ----------
const RZS_CAMP_MOBS = { ogro: ['rz8_ogro_bruto', 'rz8_ogro_chaman', 'rz8_ogro_bruto'], cv: ['rz8_cv_guerrero', 'rz8_cv_arquera', 'rz8_cv_chaman', 'rz8_cv_berserker', 'rz8_cv_guerrero', 'rz8_cv_arquera', 'rz8_cv_guerrero'], esc: ['rz8_esc_lancero', 'rz8_esc_escupidor', 'rz8_esc_acechador', 'rz8_esc_lancero'] };
const RZS_BOSS_OF = { ogro: ['rz8_gran_ogro', 'rz8_ogra_reina'], cv: ['rz8_caudillo_cv', 'rz8_cv_reina'], esc: ['rz8_matriarca_esc', 'rz8_esc_rey'] };
function rz8Free(W, x, y, rk) { if (!W.inb(x, y) || x < 4 || y < 4 || x > W.w - 5 || y > W.h - 5) return false; const i = W.I(x, y); if (REGIONS[W.reg[i]].k !== rk || W.townAt[i] >= 0 || (W.flags[i] & (4 | 2 | 16))) return false;
  if (typeof canPlace === 'function' && !canPlace(W, x, y, 1)) return false; for (const t of TOWNS) if (x > t.x0 - 10 && x < t.x1 + 10 && y > t.y0 - 10 && y < t.y1 + 10) return false;
  for (const b of W.bosses) if (dist2(b.x, b.y, x, y) < 100) return false; return true; }
function rz8Spot(W, cx, cy, rk) { for (let r = 0; r <= 16; r++) for (let k = 0; k < Math.max(1, r * 8); k++) { const a = k / Math.max(1, r * 8) * Math.PI * 2, x = Math.round(cx + Math.cos(a) * r), y = Math.round(cy + Math.sin(a) * r); if (rz8Free(W, x, y, rk)) return [x, y]; } return null; }
hookAfter('makeCamps', (r, W) => { try { RZS.spots = [];
  for (const t in RZS_TRIBE) { const T = RZS_TRIBE[t], list = RZS_CAMP_MOBS[t];
    T.camps.forEach(([cx, cy], j) => { const s = rz8Spot(W, cx, cy, T.reg); if (!s) return; const [x, y] = s, mob = list[j % list.length], M = MOBS[mob];
      W.camps.push({ x, y, mob, lv: Math.round((M.lv[0] + M.lv[1]) / 2), n: (M.group || 2) + 1, r: 4, alive: [], dead: [], L: W.lvl[W.I(x, y)], noElite: 0, rz8: t });
      // un segundo grupo de otra clase en el mismo campamento (los chamanes curan a los guerreros)
      const m2 = list[(j + 1) % list.length]; if (m2 !== mob) W.camps.push({ x: x + 2, y: y + 1, mob: m2, lv: Math.round((MOBS[m2].lv[0] + MOBS[m2].lv[1]) / 2), n: 1 + (j % 2), r: 3, alive: [], dead: [], L: W.lvl[W.I(x, y)], rz8: t });
      RZS.spots.push({ t, x, y });
      const deco = (k, dx, dy, p) => { if (typeof canPlace === 'function' && canPlace(W, x + dx, y + dy, 0) && W.townAt[W.I(x + dx, y + dy)] < 0) addObj(W, k, x + dx, y + dy, p || {}); };
      deco('tent', -3, -3, { col: t === 'ogro' ? '#7a5a3a' : t === 'cv' ? '#3a5a1e' : '#2a5a50' }); deco('campfire', 2, -2); deco('totem', 4, 1); deco('bones', -2, 2, { solid: false }); if (t === 'cv') deco('banner', -4, 1, { col: '#9a2418' }); });
    T.boss.forEach(([cx, cy], j) => { const s = rz8Spot(W, cx, cy, T.reg); if (!s) return; W.bosses.push({ id: RZS_BOSS_OF[t][j], x: s[0], y: s[1] }); RZS.spots.push({ t, x: s[0], y: s[1], boss: 1 });
      if (typeof canPlace === 'function') { if (canPlace(W, s[0] - 3, s[1] - 2, 0)) addObj(W, 'totem', s[0] - 3, s[1] - 2); if (canPlace(W, s[0] + 3, s[1] - 2, 0)) addObj(W, 'totem', s[0] + 3, s[1] - 2); } }); }
  } catch (e) { errOnce('rz8camps', e); } });
// los más débiles pasan sin que los ataquen si no se meten en el campamento; aviso al acercarse
hookAfter('spawnMob', (e) => { try { const P = G.P; if (!e || !e.def || !(e.def.tribu || e.mid === 'rz8_reina_slime')) return; e.rz8t = 2 + Math.random() * 3; if (P && P.lv < e.lv - 40 && !e.boss) e.aggroR = Math.min(e.aggroR || 90, 40); } catch (err) { errOnce('rz8spawn', err); } });

// ---------- 5) MECÁNICAS DE LAS TRIBUS ----------
const rz8Ally = (m, r) => G.ents.filter(o => o.type === 'mob' && o !== m && !o.dying && !o.remove && o.def && o.def.tribu === m.def.tribu && dist2(o.x, o.y, m.x, m.y) < r * r);
hookBefore('updateMob', (m, dt) => { const k = m.def && m.def.rz8; if (!k || m.dying || m.boss || m.state !== 'chase' || m.stun > 0 || m.freeze > 0) return; const P = G.P; if (!P || P.dead || P.map !== m.map) return;
  if (m.rz8rage > 0) { m.rz8rage -= dt; if (m.rz8rage <= 0 && m.rz8atk) { m.atk = m.rz8atk; m.rz8atk = 0; } }
  m.rz8t = (m.rz8t || 3) - dt; if (m.rz8t > 0) return; const d = Math.hypot(P.x - m.x, P.y - m.y);
  switch (k) {
    case 'pisoton': if (d > 70) return; { const x = m.x, y = m.y, r = 50; m.rz8t = 6.5; m.cd = Math.max(m.cd, 1.2); setAnim(m, 'atk');
      telegraph({ shape: 'circle', x, y, r, dur: 0.9, col: 'rgba(160,120,80,0.25)', cb: () => { if (m.dying) return; if (dist2(P.x, P.y, x, y) < r * r) hurtPlayer(m.atk * 1.7, { stun: 0.7, lv: m.lv, dfPhysical: true }); G.shake = Math.max(G.shake, 5); burst(x, y, 14, { sp: 80, up: 30, g: 120, life: 0.5, c: ['#a08c74', '#6a5a48'] }); } }); } break;
    case 'curar': { const hurt = rz8Ally(m, 130).filter(o => o.hp < o.maxhp * 0.85); m.rz8t = 7; if (!hurt.length) { m.rz8t = 2; return; } setAnim(m, 'atk'); sfx('cast');
      for (const o of hurt) { const h = Math.round(o.maxhp * 0.18); o.hp = Math.min(o.maxhp, o.hp + h); floatText(o.x, o.y - (o.hgt || 30), '+' + fmt(h), '#7ae07a'); addFx({ type: 'ring', x: o.x, y: o.y, r: 16, dur: 0.5, col: '#7ae07a' }); }
      floatText(m.x, m.y - (m.hgt || 30) - 12, L2('¡Cura a su tribu!', 'Heals its tribe!'), '#9aff7a'); } break;
    case 'flechas': if (d > 160) return; { m.rz8t = 4.5; const a = Math.atan2(P.y - m.y, P.x - m.x); setAnim(m, 'atk'); for (let i = -1; i <= 1; i++) spawnProj('m', m.x, m.y - 6, a + i * 0.2, { spd: 150, dmg: m.atk * 0.75, art: 'arrow', life: 1.4, lv: m.lv }); sfx('swing'); } break;
    case 'charco': if (d > 150) return; { m.rz8t = 6; const x = P.x, y = P.y; setAnim(m, 'atk'); telegraph({ shape: 'circle', x, y, r: 30, dur: 0.7, col: 'rgba(120,220,80,0.2)', cb: () => addFx({ type: 'field', ground: true, x, y, r: 30, dur: 4, col: '#5ad040', pc: '#9aff7a', tick: 0.5, cbTick: f => { if (dist2(P.x, P.y, f.x, f.y) < f.r * f.r) hurtPlayer(m.atk * 0.3, { poison: 1, lv: m.lv }); } }) }); } break;
    case 'salto': if (d > 140 || d < 30) return; { m.rz8t = 5.5; const tx = P.x, ty = P.y; setAnim(m, 'atk'); telegraph({ shape: 'circle', x: tx, y: ty, r: 30, dur: 0.75, col: 'rgba(40,160,140,0.25)', cb: () => { if (m.dying) return; if (!blockedFor(G.map, Math.floor(tx / 16), Math.floor(ty / 16), m.L)) { m.x = tx; m.y = ty; } if (dist2(P.x, P.y, tx, ty) < 900) hurtPlayer(m.atk * 1.5, { poison: m.def.poison, lv: m.lv }); burst(tx, ty, 10, { sp: 70, up: 30, g: 120, life: 0.5, c: ['#2a9a8a', '#a8ffe8'] }); } }); m.cd = Math.max(m.cd, 1); } break;
    case 'grito': m.rz8t = 99; break; } });
// grito de guerra: si cae un guerrero del clan, los que están cerca se enfurecen (+30 % de ataque 8 s)
hookAfter('killMob', (r, m) => { try { if (!m || !m.def || !m.def.tribu) return; const S = rz8P(), t = m.def.tribu;
  if (m.def.rz8 === 'grito' || t === 'cv') for (const o of rz8Ally(m, 160)) { if (!o.rz8atk) o.rz8atk = o.atk; o.atk = Math.round(o.rz8atk * 1.3); o.rz8rage = 8; floatText(o.x, o.y - (o.hgt || 30) - 8, L2('¡FURIA!', 'RAGE!'), '#ff5a3a'); }
  // collar con pity: 1 % por enemigo de la tribu y seguro a los 120
  const col = 'rz8_collar_' + t; S.pity[col] = (S.pity[col] | 0) + 1; if (S.pity[col] >= 120) { S.pity[col] = 0; giveItem(col, 1); lootFx(m.x, m.y, col); banner('📿 ' + ITEMS[col].n, L2('¡Seguro a los 120! (pity)', 'Guaranteed at 120! (pity)')); }
  } catch (e) { errOnce('rz8kill', e); } });
hookAfter('giveItem', (r, id) => { try { const S = G.P && G.P.rz8; if (S && S.pity && /^rz8_collar_(ogro|cv|esc)$/.test(id)) S.pity[id] = 0; } catch (e) { } });
// avisos de los campamentos (una vez por minuto como mucho)
V33_TICKS.push(() => { const P = G.P; if (!P || P.map !== 'world' || !RZS.spots || G.t - (RZS.wt || 0) < 1) return; RZS.wt = G.t; const px = P.x / 16, py = P.y / 16;
  for (const s of RZS.spots) { if (Math.abs(s.x - px) + Math.abs(s.y - py) > 15) continue; const T = RZS_TRIBE[s.t]; if (G.t - (RZS.warnT[s.t] || -999) < 60) continue; RZS.warnT[s.t] = G.t;
    banner(T.e + ' ' + T.n, '⚠ ' + L2('Nivel ', 'Level ') + T.lv[0] + '–' + T.lv[1] + (P.lv < T.lv[0] - 40 ? L2(' · si no entras en el campamento no te atacan', ' · they leave you alone if you stay out of the camp') : '')); break; } });

// ---------- 6) MOVIMIENTOS DE LOS JEFES NUEVOS ----------
hookAround('bossMove', (next, m, mv) => { if (!mv || !String(mv).startsWith('rz8_')) return next(m, mv); const P = G.P; setAnim(m, 'atk'); mobFace(m, P.x - m.x, P.y - m.y);
  const hitC = (x, y, r, mult, ex) => () => { if (m.dying) return; if (dist2(P.x, P.y, x, y) < r * r) hurtPlayer(m.atk * mult, Object.assign({ lv: m.lv }, ex || {})); };
  switch (mv) {
    case 'rz8_terremoto': { for (let k = 0; k < 3; k++) setTimeout(() => { if (m.dying) return; const r = 50 + k * 40; telegraph({ shape: 'circle', x: m.x, y: m.y, r, dur: 0.7, col: 'rgba(160,120,80,0.18)', cb: () => { if (m.dying) return; const dd = Math.hypot(P.x - m.x, P.y - m.y); if (dd < r && dd > r - 44) hurtPlayer(m.atk * 1.3, { stun: 0.6, lv: m.lv }); G.shake = Math.max(G.shake, 6); } }); }, k * 380); m.busyT = 1.6; break; }
    case 'rz8_tambores': { floatText(m.x, m.y - m.hgt - 14, L2('¡Tambores de guerra!', 'War drums!'), '#ff7a3a', true); sfx('boss'); for (const o of G.ents) if (o.type === 'mob' && !o.dying && o.def && o.def.tribu === 'cv' && dist2(o.x, o.y, m.x, m.y) < 220 * 220) { if (!o.rz8atk) o.rz8atk = o.atk; o.atk = Math.round(o.rz8atk * 1.35); o.rz8rage = 10; addFx({ type: 'ring', x: o.x, y: o.y, r: 18, dur: 0.6, col: '#ff5a3a' }); }
      next(m, 'summon'); m.busyT = 0.9; break; }
    case 'rz8_muda': { // muda de piel: recibe la mitad de daño 3 s y deja tres charcos de veneno
      m.armorT = Math.max(m.armorT || 0, 3); floatText(m.x, m.y - m.hgt - 14, L2('¡Muda la piel!', 'Sheds her skin!'), '#62c8b4', true);
      for (let k = 0; k < 3; k++) { const x = P.x + (Math.random() - 0.5) * 80, y = P.y + (Math.random() - 0.5) * 60; telegraph({ shape: 'circle', x, y, r: 32, dur: 0.8, col: 'rgba(120,220,80,0.22)', cb: () => addFx({ type: 'field', ground: true, x, y, r: 32, dur: 5, col: '#5ad040', pc: '#9aff7a', tick: 0.5, cbTick: f => { if (dist2(P.x, P.y, f.x, f.y) < f.r * f.r) hurtPlayer(m.atk * 0.3, { poison: 1, lv: m.lv }); } }) }); }
      m.busyT = 1; break; }
    case 'rz8_charco': { // charcos de gel: frenan mucho y hacen poco daño
      for (let k = 0; k < (m.enraged ? 4 : 3); k++) { const x = P.x + (k ? (Math.random() - 0.5) * 110 : 0), y = P.y + (k ? (Math.random() - 0.5) * 80 : 0);
        telegraph({ shape: 'circle', x, y, r: 34, dur: 0.8, col: 'rgba(255,120,190,0.22)', cb: () => addFx({ type: 'field', ground: true, x, y, r: 34, dur: 6, col: '#ff70b0', pc: '#ffc0e0', tick: 0.5, cbTick: f => { if (dist2(P.x, P.y, f.x, f.y) < f.r * f.r) { hurtPlayer(m.atk * 0.22, { slow: 1.5, lv: m.lv }); P.slowT = Math.max(P.slowT || 0, 1.2); } } }) }); }
      m.busyT = 0.7; break; }
    case 'rz8_abrazo': { // abrazo viscoso: una ola de gel en línea; si te toca te quedas pegado (el dash te suelta)
      const a = Math.atan2(P.y - m.y, P.x - m.x), len = Math.min(200, Math.hypot(P.x - m.x, P.y - m.y) + 30);
      telegraph({ shape: 'line', x: m.x, y: m.y, ang: a, len, w: 26, dur: 0.85, col: 'rgba(255,110,180,0.25)', cb: () => { if (m.dying) return; const vx = P.x - m.x, vy = P.y - m.y, al = vx * Math.cos(a) + vy * Math.sin(a), pp = Math.abs(-vx * Math.sin(a) + vy * Math.cos(a));
        if (al > 0 && al < len && pp < 18) { hurtPlayer(m.atk * 1.3, { lv: m.lv }); P.rootT = Math.max(P.rootT || 0, 1.8); floatText(P.x, P.y - 44, rz8G(L2('¡Pegad@ en gel! (dash para soltarte)', 'Stuck in gel! (dash to break free)')), '#ff70b0', true); }
        for (let k = 0; k < 16; k++) part(m.x + Math.cos(a) * len * k / 16, m.y + Math.sin(a) * len * k / 16, { vz: 20, g: 60, life: 0.6, c: '#ff9ac8' }); } });
      m.busyT = 1.1; break; }
    case 'rz8_lluvia': { for (let k = 0; k < (m.enraged ? 8 : 6); k++) { const x = P.x + (Math.random() - 0.5) * 110, y = P.y + (Math.random() - 0.5) * 80; setTimeout(() => { if (!m.dying) telegraph({ shape: 'circle', x, y, r: 24, dur: 0.8, col: 'rgba(255,140,200,0.25)', cb: hitC(x, y, 24, 1.1, { slow: 2 }) }); }, k * 140); } m.busyT = 0.9; break; }
    case 'rz8_ola': { // ola real: todo alrededor menos un hueco; hay que meterse en el hueco
      const r = 120, gap = Math.random() * Math.PI * 2; telegraph({ shape: 'circle', x: m.x, y: m.y, r, dur: 1.3, col: 'rgba(80,140,255,0.18)', cb: () => { if (m.dying) return; const dd = Math.hypot(P.x - m.x, P.y - m.y), pa = Math.atan2(P.y - m.y, P.x - m.x), da = Math.abs(((pa - gap + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
          if (dd < r && !(da < 0.5 && dd > 30)) hurtPlayer(m.atk * 1.9, { slow: 2.5, lv: m.lv }); G.shake = Math.max(G.shake, 6); } });
      for (let k = 0; k < 8; k++) part(m.x + Math.cos(gap) * (20 + k * 12), m.y + Math.sin(gap) * (20 + k * 12), { vz: 10, g: 0, life: 1.3, c: '#ffffff' });
      floatText(m.x, m.y - m.hgt - 14, L2('¡Ola de gel! Busca el hueco brillante', 'Gel wave! Find the shining gap'), '#7ab0ff', true); m.busyT = 1.4; break; }
  } });

// ---------- 7) LA REINA SLIME: se enfada si matas a su pueblo ----------
const RZS_IRA = 40, RZS_REINA_LV = 200;
const rz8IsSlime = m => !!(m && m.def && !m.summoned && (rz8Race(m.boss ? m.mid : m.mid) === 'slime') && m.mid !== 'rz8_slime_real');
hookAfter('killMob', (r, m) => { try { const P = G.P; if (!P || !rz8IsSlime(m) || RZS.reina) return; const S = rz8P(); S.ira = Math.min(999, S.ira + 1);
  if (S.ira === 20) toast('🟢 ' + L2('Los slimes tiemblan… algo viscoso te observa.', 'The slimes tremble… something slimy is watching you.'), 'info', 5);
  if (S.ira >= RZS_IRA) { if (P.lv < RZS_REINA_LV) { if (S.ira === RZS_IRA) toast('👑 ' + L2('La Reina Slime está furiosa, pero aún no te considera rival (nivel 200).', 'The Slime Queen is furious, but doesn\'t see you as a rival yet (level 200).'), 'info', 6); return; }
    rz8ReinaSpawn(m.x, m.y); } } catch (e) { errOnce('rz8ira', e); } });
function rz8ReinaOk() { const P = G.P; return P && !P.dead && !G.pSafe && (P.map === 'world' || (typeof CAVES !== 'undefined' && CAVES[P.map])) && G.map && G.map.id === P.map; }
function rz8ReinaSpawn(x0, y0) { if (RZS.reina || !rz8ReinaOk()) return null; const P = G.P, S = rz8P(); let x = P.x, y = P.y;
  const free = (tx, ty) => { const cx = Math.floor(tx / 16), cy = Math.floor(ty / 16); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (blockedFor(G.map, cx + i, cy + j, P.L)) return false; return true; };
  out: for (const R of [190, 150, 110, 80]) for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, tx = P.x + Math.cos(a) * R, ty = P.y + Math.sin(a) * R * 0.7; if (free(tx, ty)) { x = tx; y = ty; break out; } }
  const m = spawnMob('rz8_reina_slime', 400, x, y, P.L, null, true); m.rz8reina = 1; m.home = { x, y }; RZS.reina = m; S.ira = 0; S.vis = (S.vis | 0) + 1;
  banner('👑 ' + L2('¡La Reina Slime viene a vengar a su pueblo!', 'The Slime Queen comes to avenge her people!'), L2('Nivel 400 · el dash te suelta del gel', 'Level 400 · dash to break free of the gel')); sfx('boss'); G.shake = 8;
  for (let k = 0; k < 30; k++) part(x + (Math.random() - 0.5) * 60, y - 10, { vz: 40, g: 80, life: 1, c: pick(['#ff70b0', '#ffc0e0', '#7ab0ff']) });
  m.state = 'chase'; markDirty(); return m; }
// se va si cambias de mapa o te alejas mucho (su enfado queda a la mitad)
V33_TICKS.push(() => { const m = RZS.reina; if (!m) return; const P = G.P; if (m.dying || m.remove || m.hp <= 0) { RZS.reina = null; return; }
  if (!P || P.map !== m.map || Math.hypot(P.x - m.x, P.y - m.y) > 900 || P.dead) { m.rz8away = (m.rz8away || 0) + 1; if (m.rz8away > 40 || P.map !== m.map) { m.remove = true; RZS.reina = null; if (G.bossBar === m) showBoss(null); rz8P().ira = Math.round(RZS_IRA / 2); toast('👑 ' + L2('La Reina Slime se ha ido… por ahora.', 'The Slime Queen has left… for now.'), 'info', 5); } } else m.rz8away = 0; });
// ropa slime: 25 % por prenda con la Reina (segura a los 8) y 0,3 % en slimes de nivel 100+ (una segura cada 400 slimes)
const RZS_SL_SRC = L2('La Reina Slime · 25 % por prenda (segura a los 8 intentos) · slimes de nivel 100+ 0,3 % (una segura cada 400)', 'The Slime Queen · 25% per piece (guaranteed by the 8th try) · level 100+ slimes 0.3% (one guaranteed every 400)');
const RZS_SL_COS = [
  ['c_rz8_vestido_gel', L2('Vestido de Gel Real', 'Royal Gel Gown'), 'body', () => ({ k: 'dress', m: RZSC.gelDress2, s: RZSC.gelTrim, gel: 1 })],
  ['c_rz8_tiara_gel', L2('Tiara de Gel Rosa', 'Pink Gel Tiara'), 'head', () => ({ k: 'circlet', s: RZSC.gelPink, cover: 'hat' })],
  ['c_rz8_falda_gel', L2('Falda Viscosa', 'Slimy Skirt'), 'legs', () => ({ k: 'skirt', m: RZSC.gelPink })],
  ['c_rz8_botas_gel', L2('Botas de Gelatina', 'Jelly Boots'), 'feet', () => ({ k: 'boots', m: RZSC.gelDress2 })],
  ['c_rz8_capa_gel', L2('Capa de Gel Real', 'Royal Gel Cape'), 'back', () => ({ k: 'cape', o: RZSC.gelPink, i: RZSC.gelDress2, tr: GOLD.slice(1) })]];
const RZS_SL_IDS = RZS_SL_COS.map(c => c[0]);
for (const [id, n, slot, vis] of RZS_SL_COS) { cosm(id, n, slot, vis, { src: RZS_SL_SRC }); it('cosi_' + id, { n, t: 'cos', cos: id, price: 60000, icon: ['rz8i', id], rar: 5, d: L2('Ropa de gel de la Reina Slime. Solo cambia el aspecto.', 'Gel clothes from the Slime Queen. Appearance only.') }); }
const rz8SlMiss = () => { const W = (G.P && G.P.wardrobe) || []; return RZS_SL_IDS.filter(id => !W.includes(id)); };
// la ropa y las coronas caen a la mochila como objeto: se usan para guardarlas en el armario o se intercambian con otros jugadores
function rz8GiveSl(id, x, y) { const P = G.P, iid = 'cosi_' + id; lootFx(x, y, iid);
  if (P && Array.isArray(P.inv) && P.inv.length < INV_MAX) { P.inv.push({ id: iid }); if (typeof markDirty === 'function') markDirty(); setTimeout(() => toast('🧥 ' + COSM[id].n + ': ' + L2('a tu mochila. Úsalo para ponértelo o intercámbialo.', 'into your bag. Use it to wear it, or trade it.'), 'quest', 6), 1200); }
  else { giveCosmetic(id); setTimeout(() => toast('🧥 ' + L2('Nuevo cosmético: ', 'New cosmetic: ') + COSM[id].n, 'quest', 6), 1200); } }
hookAfter('killMob', (r, m) => { try { const P = G.P; if (!P || !rz8IsSlime(m) || m.boss || m.lv < 100) return; const miss = rz8SlMiss(); if (!miss.length) return; const S = rz8P(); S.pity.slK = (S.pity.slK | 0) + 1;
  const mul = typeof dropEventMul === 'function' ? dropEventMul() : 1; if (Math.random() < 0.003 * mul || S.pity.slK >= 400) { S.pity.slK = 0; rz8GiveSl(pick(miss), m.x, m.y); } } catch (e) { errOnce('rz8slime', e); } });
// botín y premios de la Reina
hookAfter('bossKilled', (r, m) => { try { const P = G.P; if (!m || !P) return; const S = rz8P();
  if (m.mid === 'rz8_reina_slime') { RZS.reina = null; S.won = (S.won | 0) + 1; S.ira = 0; const mul = typeof dropEventMul === 'function' ? dropEventMul() : 1;
    for (const id of rz8SlMiss()) { S.pity[id] = (S.pity[id] | 0) + 1; if (Math.random() < 0.25 * mul || S.pity[id] >= 8) { S.pity[id] = 0; rz8GiveSl(id, m.x, m.y); } }
    S.pity.gelW = (S.pity.gelW | 0) + 1; const wid = 'rz8_gel_' + (P.cls in WBASE ? P.cls : 'guerrero');
    if (ITEMS[wid] && (Math.random() < 0.1 * mul || S.pity.gelW >= 12)) { S.pity.gelW = 0; giveItem(wid, 1); lootFx(m.x, m.y, wid); setTimeout(() => banner('🟣 ' + ITEMS[wid].n, L2('Arma pegajosa: 5 capas de gel pegan al enemigo al suelo', 'Sticky weapon: 5 layers of gel stick the enemy to the ground')), 2600); }
    if (S.won === 1) setTimeout(() => banner('💗 ' + L2('La Reina Slime se rinde', 'The Slime Queen gives up'), L2('Ahora vive en la Charca Real (Valle de Albor). Puedes hablar con ella… y enamorarla.', 'She now lives at the Royal Pond (Albor Valley). You can talk to her… and win her heart.')), 5200);
    markDirty(true); }
  if (RZS_BOSSES[m.mid] && RZS_BOSSES[m.mid].tribu) { const t = RZS_BOSSES[m.mid].tribu, col = 'rz8_collar_' + t; S.pity[col] = (S.pity[col] | 0) + 10; if (Math.random() < 0.1 * (typeof dropEventMul === 'function' ? dropEventMul() : 1)) { giveItem(col, 1); lootFx(m.x, m.y, col); } }
  } catch (e) { errOnce('rz8boss', e); } });

// ---------- 8) ARMA PEGAJOSA ----------
hookAfter('hitMob', (dmg, m, base, src) => { try { const P = G.P, w = P && P.equip && P.equip.weapon; if (!w || !RZS_GEL_W[w.id] || !m || m.dying || !(dmg > 0) || (src && src.rz8)) return;
  if (G.t < (m.rz8glT || 0)) return; m.rz8gl = (m.rz8gl | 0) + 1; m.slow = Math.max(m.slow || 0, 1.5);
  if (m.rz8gl >= 5) { m.rz8gl = 0; m.rz8glT = G.t + 4; m.root = Math.max(m.root || 0, m.boss ? 0.5 : 1.2); floatText(m.x, m.y - (m.hgt || 30) - 6, L2('¡Pegado!', 'Stuck!'), '#ff70b0', true); burst(m.x, m.y - 6, 10, { sp: 50, up: 20, g: 80, life: 0.6, c: ['#ff70b0', '#ffc0e0'] }); }
  else if (Math.random() < 0.5) part(m.x + (Math.random() - 0.5) * 14, m.y - 10, { vz: 10, g: 60, life: 0.5, c: '#ff9ac8' }); } catch (e) { errOnce('rz8gel', e); } });

// ---------- 9) ROMANCE CON LA REINA SLIME (tras vencerla; vive en la Charca Real, junto al Rey Slime) ----------
const RZS_RN = 'rz8_reina';
NPCS[RZS_RN] = { n: L2('Reina Slime', 'Slime Queen'), title: L2('Reina de los slimes (ya no está enfadada)', 'Queen of the slimes (no longer angry)'), look: LK(Object.assign({}, RZS_REINA_LOOK)),
  lines: [L2('Me venciste… nadie me había ganado. Eso me gusta.', 'You beat me… nobody ever had. I like that.'), L2('Mi vestido es de gel, sí. Y no se quita, gracias.', 'My dress is made of gel, yes. And it doesn\'t come off, thank you.')] };
ROM[RZS_RN] = { g: 'f', loves: ['gelr', 'crystal', 'gem'], likes: ['cake', 'ring', 'amulet', 'bouquet'], hates: ['fish', 'bone', 'crop'],
  taste: L2('el Gel Real, los cristales y las gemas (el pescado no, que se le pega)', 'Royal Gel, crystals and gems (not fish, it sticks to her)') };
ROM_WHERE[RZS_RN] = L2('Charca Real (Valle de Albor, junto al Rey Slime)', 'Royal Pond (Albor Valley, next to the Slime King)');
if (typeof WED_SPOUSE_LINES === 'object') WED_SPOUSE_LINES[RZS_RN] = L2('¡La Reina Slime se casa! Promete no pegarse al pastel.', 'The Slime Queen is getting married! She promises not to stick to the cake.');
const RZS_RT = () => [
  [L2('¿Vienes a pedir perdón por mis slimes? Acepto Gel Real.', 'Here to apologise for my slimes? I accept Royal Gel.'), L2('Mi corona es de verdad. Mi paciencia, no tanto.', 'My crown is real. My patience, not so much.')],
  [L2('Les he dicho a mis slimes que no te muerdan. A casi todos.', 'I told my slimes not to bite you. Almost all of them.'), L2('Cuando llueve brillo más. ¿Te has dado cuenta?', 'I shine more when it rains. Have you noticed?')],
  [L2('Me derrito un poco cuando llegas. Literalmente.', 'I melt a little when you arrive. Literally.'), L2('Eres la única persona que no sale corriendo de mi charca.', 'You\'re the only person who doesn\'t run away from my pond.')],
  [L2('Mi reino es tuyo. Bueno, es una charca. Pero es tuya.', 'My kingdom is yours. Well, it\'s a pond. But it\'s yours.'), L2('Si alguien te hace daño, le mando mil slimes.', 'If anyone hurts you, I\'ll send a thousand slimes.')]];
hookAround('romTalk', (next, npc) => { if (!npc || relKey(npc.id) !== RZS_RN) return next(npc); const R = rel(RZS_RN), h = hearts(R.t), line = pick(RZS_RT()[h < 2 ? 0 : h < 5 ? 1 : h < 8 ? 2 : 3]);
  if (cdLeft(R, 'ct', 120) > 0) { romanceMenu(npc, line); return; } R.ct = Date.now(); addRel(RZS_RN, 12, R.a >= 100 ? 3 : 0, npc.x, npc.y - 36); romanceMenu(npc, line); });
// su sitio: junto al Rey Slime (busca una casilla libre, igual para todos)
function rz8PondSpot() { if (RZS.pond) return RZS.pond; const W = G.world; if (!W) return null; const b = W.bosses.find(o => o.id === 'reyslime') || { x: 96, y: 171 };
  for (let r = 4; r <= 14; r++) for (let k = 0; k < r * 8; k++) { const a = k / (r * 8) * Math.PI * 2, x = Math.round(b.x + Math.cos(a) * r), y = Math.round(b.y + Math.sin(a) * r); if (W.inb(x, y) && !blockedFor(W, x, y, W.lvl[W.I(x, y)]) && W.townAt[W.I(x, y)] < 0) return RZS.pond = [x, y]; }
  return RZS.pond = [b.x + 5, b.y]; }
V33_TICKS.push(() => { const P = G.P; if (!P || P.map !== 'world' || !P.rz8 || !P.rz8.won || G.t - (RZS.nt || 0) < 1) return; RZS.nt = G.t; const s = rz8PondSpot(); if (!s) return;
  const home = P.partner === RZS_RN || P.partner2 === RZS_RN, d = Math.abs(s[0] - P.x / 16) + Math.abs(s[1] - P.y / 16), e = RZS.npc && !RZS.npc.remove && G.ents.includes(RZS.npc) ? RZS.npc : null;
  if (!e && d < 34 && !home) { RZS.npc = spawnNPC(RZS_RN, s[0] * 16 + 8, s[1] * 16 + 8, 'world', { wander: 30, L: G.world.lvl[G.world.I(s[0], s[1])] }); }
  else if (e && (d > 46 || home)) { e.remove = true; RZS.npc = null; } });

// ---------- 10) ENCICLOPEDIA › RAZAS ----------
function rz8Ofr(k) { return (rz8P().of[k] | 0); }
hookAround('hitMob', (next, m, base, src) => { try { const P = G.P; if (P && P.rz8 && P.rz8.of && m && m.mid) { const n = P.rz8.of[rz8Race(m.boss ? m.mid : m.mid)] | 0; if (n) base *= 1 + 0.03 * n; } } catch (e) { } return next(m, base, src); });
function rz8Entries() { const P = G.P, best = (P && P.best) || {}, out = [];
  for (const id in MOBS) out.push({ id, key: id, def: MOBS[id], boss: false, kills: best[id] || 0, race: rz8Race(id), zone: rz8Zone(id, false) });
  for (const id in BOSSES) out.push({ id, key: 'B_' + id, def: BOSSES[id], boss: true, kills: best['B_' + id] || ((P && P.bossKills && P.bossKills[id]) || 0), race: rz8Race(id), zone: rz8Zone(id, true) });
  return out; }
function rz8GoBest(key) { const P = G.P, best = P.best || {}; const es = []; for (const id in MOBS) es.push({ id, b: 0, lv: MOBS[id].lv }); for (const id in BOSSES) es.push({ id: 'B_' + id, b: 1, lv: BOSSES[id].lv });
  const l0 = e => Array.isArray(e.lv) ? e.lv[0] : (e.lv || 1); es.sort((a, b) => (a.b - b.b) || (l0(a) - l0(b))); const i = es.findIndex(e => e.id === key);
  encTab = 'mobs'; bReg = 'all'; bSel = key; bPage = Math.max(0, Math.floor(i / BEST_PAGE_SIZE)); sfx('ui'); renderPanel(); }
function rz8RenderRaces(B, head) { const all = rz8Entries(), S = rz8P(); const keys = RZ8.map(r => r[0]).concat(['otro']).filter(k => all.some(e => e.race === k));
  if (!RZS.sel || (RZS.sel !== 'nuevo' && !keys.includes(RZS.sel))) RZS.sel = 'nuevo';
  const chips = `<div class="chips"><button class="chip ${RZS.sel === 'nuevo' ? 'on' : ''}" data-rz8="nuevo">✨ ${L2('Nuevos (8.00)', 'New (8.00)')}</button>` + keys.map(k => { const I = rz8RaceInfo(k), n = all.filter(e => e.race === k).length; return `<button class="chip ${RZS.sel === k ? 'on' : ''}" data-rz8="${k}">${I.e} ${esc(I.n)} <small>${n}</small></button>`; }).join('') + '</div>';
  const list = RZS.sel === 'nuevo' ? all.filter(e => e.id.startsWith('rz8_')) : all.filter(e => e.race === RZS.sel);
  const byZ = new Map(); for (const e of list.sort((a, b) => (a.boss - b.boss) || ((a.def.lv[0] || a.def.lv) - (b.def.lv[0] || b.def.lv)))) { const z = e.zone || '?'; if (!byZ.has(z)) byZ.set(z, []); byZ.get(z).push(e); }
  const known = list.filter(e => e.kills > 0).length, lvs = e => Array.isArray(e.def.lv) ? e.def.lv[0] + '–' + e.def.lv[1] : e.def.lv;
  const row = e => `<button class="srow" data-rz8b="${e.key}"><div class="sn"><b>${e.kills ? esc(e.def.n) : '???'}${e.kills ? ' <span class="ok2">✔</span>' : ''}</b><small>${e.boss ? L2('Jefe', 'Boss') + ' · ' : ''}${L2('Nv. ', 'Lv. ')}${lvs(e)}${RZS.sel === 'nuevo' ? ' · ' + rz8RaceInfo(e.race).e + ' ' + esc(rz8RaceInfo(e.race).n) : ''}${e.def.tribu ? ' · ' + RZS_TRIBE[e.def.tribu].e : ''}</small></div></button>`;
  let info = '';
  if (RZS.sel === 'nuevo') info = `<p class="hint">${L2('Tres tribus viven ahora en el mundo con campamentos fijos (los ves igual que los demás jugadores online) y la Reina Slime aparece si matas a 40 slimes siendo nivel 200 o más. Toca un enemigo para verlo en el bestiario.', 'Three tribes now live in the world in fixed camps (other online players see them in the same place), and the Slime Queen appears if you kill 40 slimes at level 200 or higher. Tap an enemy to see it in the bestiary.')}</p>`
    + `<p class="hint">👑 ${L2('Enfado de la Reina Slime: ', 'Slime Queen\'s anger: ')}${Math.min(S.ira | 0, RZS_IRA)}/${RZS_IRA}${S.won ? ' · ' + L2('vencida ', 'defeated ') + S.won + '×' : ''}</p>`;
  else { const I = rz8RaceInfo(RZS.sel), have = countItem('rz8_es_' + RZS.sel), lv = rz8Ofr(RZS.sel);
    info = `<p class="hint">${I.e} ${esc(RZ8_DESC[RZS.sel] || '')}</p><p class="hint">${L2('Registrados: ', 'Registered: ')}${known}/${list.length} · ${L2('Zonas: ', 'Zones: ')}${byZ.size}</p>`
      + `<div class="row">${iconHTML(ITEMS['rz8_es_' + RZS.sel].icon, 20)} <span>${esc(ITEMS['rz8_es_' + RZS.sel].n)}: <b>${have}</b> · ${L2('Ofrenda ', 'Offering ')}${lv}/5 (+${lv * 3}% ${L2('de daño a esta raza', 'damage to this race')})</span> ${lv < 5 ? `<button class="btn sm" data-rz8o="${RZS.sel}" ${have >= 25 ? '' : 'disabled'}>${L2('Ofrecer 25', 'Offer 25')}</button>` : ''}</div>`; }
  const body = [...byZ.entries()].map(([z, L]) => `<h4>📍 ${esc(z)} <small>(${L.length})</small></h4><div class="enclist">${L.map(row).join('')}</div>`).join('');
  B.innerHTML = head + chips + info + `<div class="frame">${body || '<p class="hint">—</p>'}</div>`;
  $$('[data-rz8]', B).forEach(b => b.onclick = () => { RZS.sel = b.dataset.rz8; sfx('ui'); renderPanel(); });
  $$('[data-rz8b]', B).forEach(b => b.onclick = () => rz8GoBest(b.dataset.rz8b));
  $$('[data-rz8o]', B).forEach(b => b.onclick = () => { const k = b.dataset.rz8o, S2 = rz8P(); if (countItem('rz8_es_' + k) < 25 || (S2.of[k] | 0) >= 5) return; takeItem('rz8_es_' + k, 25); S2.of[k] = (S2.of[k] | 0) + 1; sfx('level'); toast('✨ ' + rz8RaceInfo(k).n + ': +' + S2.of[k] * 3 + '% ' + L2('de daño', 'damage'), 'quest', 4); markDirty(true); renderPanel(); }); }
hookAround('renderEncyclo', (next, B) => { if (encTab === 'razas') { const tabs = [['mobs', L2('Enemigos', 'Enemies')], ['razas', '🧬 ' + L2('Razas', 'Races')]]; next(B); // la cabecera original (con las pestañas de las otras capas)
    const h = B.querySelector('.enctabs'); const head = h ? h.outerHTML : `<div class="chips enctabs">${tabs.map(([k, n]) => `<button class="chip" data-enc="${k}">${n}</button>`).join('')}</div>`;
    rz8RenderRaces(B, head); rz8Tab(B); bindEnc(B); return; }
  const r = next(B); rz8Tab(B); return r; });
function rz8Tab(B) { const h = B.querySelector('.enctabs'); if (!h) return; let b = h.querySelector('[data-enc="razas"]'); if (!b) { b = document.createElement('button'); b.className = 'chip'; b.dataset.enc = 'razas'; b.textContent = '🧬 ' + L2('Razas', 'Races'); const m = h.querySelector('[data-enc="mobs"]'); if (m && m.nextSibling) h.insertBefore(b, m.nextSibling); else h.appendChild(b); }
  h.querySelectorAll('[data-enc]').forEach(x => x.classList.toggle('on', x.dataset.enc === encTab)); b.onclick = () => { encTab = 'razas'; encSel = null; sfx('ui'); renderPanel(); }; }
// en el bestiario: «Raza» y tribu debajo de la zona
hookAfter('renderBestiary', (r, B) => { try { if (!B || !bSel) return; const s = B.querySelectorAll('.bhead .sub'); const el = s[s.length - 1]; if (!el) return; const id = bSel.startsWith('B_') ? bSel.slice(2) : bSel, I = rz8RaceInfo(rz8Race(id)), D = MOBS[id] || BOSSES[id] || {};
  const p = document.createElement('p'); p.className = 'sub'; p.textContent = I.e + ' ' + L2('Raza: ', 'Race: ') + I.n + (D.tribu ? ' · ' + RZS_TRIBE[D.tribu].n : ''); el.after(p); } catch (e) { errOnce('rz8best', e); } });

// ---------- 10b) ENTRADAS DE LA REALEZA: cinemática dentro del juego (sus sprites, bandas negras y cuadro de diálogo abajo) ----------
// La realeza camina hacia ti mientras habla; cuando termina el diálogo empieza la pelea. Nadie te puede golpear durante la escena.
const RZS_INTRO = {
  rz8_reina_slime: [[L2('¿Así que tú eres quien aplasta a mi pueblo?', 'So you are the one squashing my people?')], [L2('Cada gota que derramas es una hija mía. Y yo no olvido.', 'Every drop you spill is one of my children. And I do not forget.')], [L2('Ven, viajer@. Te voy a enseñar lo que es quedarse pegad@.', 'Come, traveller. I will teach you what being stuck really means.')]],
  rz8_gran_ogro: [[L2('¡GRUMAK HUELE A INTRUSO!', 'GRUMAK SMELLS AN INTRUDER!')], [L2('Estas colinas son de los ogros desde antes que existieran los orcos.', 'These hills belonged to the ogres before the orcs even existed.')], [L2('Pequeñ@, Grumak te va a aplastar como a una piedra.', 'Little one, Grumak will crush you like a pebble.')]],
  rz8_ogra_reina: [[L2('Mi rey grita mucho. Yo prefiero escuchar.', 'My king shouts a lot. I prefer to listen.')], [L2('Y lo que oigo son los pasos de alguien que no fue invitad@.', 'And what I hear are the steps of someone who was not invited.')], [L2('La tierra de la tribu te va a sujetar. Bienvenid@ al banquete.', 'The tribe\'s earth will hold you down. Welcome to the feast.')]],
  rz8_caudillo_cv: [[L2('¡Tambores! ¡Que suenen los tambores!', 'Drums! Let the drums sound!')], [L2('El Clan Colmillo Verde es el más grande del mundo. ¿Sabes por qué?', 'The Green Fang Clan is the biggest in the world. Do you know why?')], [L2('Porque nunca perdemos una pelea. Hoy tampoco.', 'Because we never lose a fight. Not today either.')]],
  rz8_cv_reina: [[L2('Mis arqueras te vieron hace tres colinas.', 'My archers saw you three hills ago.')], [L2('Urzhak pelea con hachas. Yo peleo con paciencia… y flechas.', 'Urzhak fights with axes. I fight with patience… and arrows.')], [L2('Si ganas, la tribu te respetará. Si no, serás un buen trofeo.', 'If you win, the tribe will respect you. If not, you will make a fine trophy.')]],
  rz8_matriarca_esc: [[L2('Ssss… sangre caliente en mi selva.', 'Sss… warm blood in my jungle.')], [L2('Mis hijos llevan escamas que ni el fuego rompe.', 'My children wear scales that not even fire can break.')], [L2('Cambiaré de piel, y tú no cambiarás de destino.', 'I will shed my skin, and you will not escape your fate.')]],
  rz8_esc_rey: [[L2('La matriarca manda. Yo protejo.', 'The matriarch rules. I protect.')], [L2('Nadie ha cruzado el río de los Escamados y ha vuelto.', 'No one has crossed the river of the Scaled and come back.')], [L2('Levanta tu arma. Quiero ver si eres digno de mi espada.', 'Raise your weapon. I want to see if you are worthy of my sword.')]] };
const rz8G = s => { const P = G.P, m = !(P && P.app && P.app.g === 'f'); return s.replace(/@/g, m ? 'o' : 'a'); };
function rz8CineDom() { let ov = document.getElementById('rz8cine'); if (ov) return ov; ov = document.createElement('div'); ov.id = 'rz8cine';
  ov.innerHTML = '<i class="bt"></i><i class="bb"></i><div class="box"><b></b><span></span><small></small></div><button class="btn sm">⏭ ' + L2('Saltar', 'Skip') + '</button>';
  document.body.appendChild(ov);
  if (!document.getElementById('rz8cineCss')) { const st = document.createElement('style'); st.id = 'rz8cineCss';
    st.textContent = '#rz8cine{position:fixed;inset:0;z-index:60;pointer-events:none}#rz8cine .bt,#rz8cine .bb{position:absolute;left:0;right:0;height:11vh;background:#000;transition:transform .5s}#rz8cine .bt{top:0;transform:translateY(-100%)}#rz8cine .bb{bottom:0;transform:translateY(100%)}#rz8cine.on .bt,#rz8cine.on .bb{transform:none}'
      + '#rz8cine .box{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(11vh + .6em);width:min(92%,40em);box-sizing:border-box;padding:.6em .9em;background:rgba(22,16,24,.94);border:1px solid #c49c70;border-radius:.55em;color:#f1e7d3;line-height:1.38;pointer-events:auto;opacity:0;transition:opacity .4s}#rz8cine.on .box{opacity:1}'
      + '#rz8cine .box b{display:block;color:#e8c070;margin-bottom:.15em}#rz8cine .box small{display:block;text-align:right;opacity:.6;font-size:.75em}#rz8cine button{position:absolute;top:calc(11vh + .5em);right:.8em;pointer-events:auto}';
    document.head.appendChild(st); }
  ov.querySelector('.box').onclick = () => rz8CineNext(); ov.querySelector('button').onclick = () => rz8CineEnd(); return ov; }
function rz8CineStart(m) { if (RZS.cine || !m || !RZS_INTRO[m.mid]) return; const P = G.P; m.rz8cine = 1; m.rz8intro = 1;
  RZS.cine = { m, i: 0, t: 0, last: performance.now(), lines: RZS_INTRO[m.mid].map(l => rz8G(l[0])) }; const ov = rz8CineDom(); ov.hidden = false; ov.querySelector('.box b').textContent = m.name || m.def.n; ov.querySelector('small').textContent = L2('Toca para seguir', 'Tap to continue');
  requestAnimationFrame(() => ov.classList.add('on')); try { sfx('boss'); } catch (e) { } if (P) P.ifr = Math.max(P.ifr || 0, 1); }
function rz8CineNext() { const C2 = RZS.cine; if (!C2) return; const L = C2.lines[C2.i] || ''; if (C2.t * 32 < L.length) { C2.t = L.length / 32 + 0.01; return; } C2.i++; C2.t = 0; if (C2.i >= C2.lines.length) rz8CineEnd(); }
function rz8CineEnd() { const C2 = RZS.cine; if (!C2) return; RZS.cine = null; const m = C2.m; if (m) { m.rz8cine = 0; m.cd = Math.max(m.cd || 0, 0.6); m.mcd = Math.max(m.mcd || 0, 1); } const ov = document.getElementById('rz8cine'); if (ov) { ov.classList.remove('on'); setTimeout(() => { if (!RZS.cine) ov.hidden = true; }, 500); } }
V33_TICKS.push(() => { const P = G.P; if (!P) return; const C2 = RZS.cine;
  if (C2) { const now = performance.now(), dt = Math.min(0.1, (now - C2.last) / 1000); C2.last = now; C2.t += dt; const m = C2.m;
    if (!m || m.dying || m.remove || P.dead || P.map !== m.map) { rz8CineEnd(); return; } P.ifr = Math.max(P.ifr || 0, 0.3);
    const L = C2.lines[C2.i] || '', el = document.querySelector('#rz8cine .box span'); if (el) el.textContent = L.slice(0, Math.floor(C2.t * 32));
    if (C2.t > Math.max(2.8, L.length * 0.055 + 1.6)) rz8CineNext(); return; }
  if (G.t - (RZS.ct || 0) < 0.25 || !G.ents) return; RZS.ct = G.t;
  for (const e of G.ents) if (e.type === 'mob' && e.boss && !e.rz8intro && !e.dying && RZS_INTRO[e.mid] && e.map === P.map && !P.dead && dist2(e.x, e.y, P.x, P.y) < 210 * 210) { rz8CineStart(e); break; } });
// durante la escena: la realeza camina hacia ti y nadie ataca; tú no te mueves
hookAround('updateBoss', (next, m, dt, d, dh, spd, moveTo) => { if (!m.rz8cine) return next(m, dt, d, dh, spd, moveTo); const P = G.P;
  const ox = m.x, oy = m.y; if (d > 70) moveTo(P.x, P.y, m.spd * 0.6); const mv = Math.abs(m.x - ox) + Math.abs(m.y - oy) > 0.05; setAnim(m, mv ? 'walk' : 'idle', true); if (!mv) mobFace(m, P.x - m.x, P.y - m.y); });
hookBefore('updatePlayer', () => RZS.cine ? HOOK_SKIP : undefined);
hookBefore('hitMob', (m) => m && m.rz8cine ? HOOK_SKIP : undefined);
// coronas de la realeza (cosmético, 15 % por jefe, segura a los 10 victorias)
const RZS_CROWN = { rz8_gran_ogro: ['c_rz8_corona_ogro', L2('Corona del Rey Ogro', 'Ogre King\'s Crown')], rz8_ogra_reina: ['c_rz8_tiara_ogra', L2('Tiara de Hueso de la Reina Ogra', 'Ogre Queen\'s Bone Tiara')], rz8_caudillo_cv: ['c_rz8_corona_cv', L2('Corona del Caudillo Verde', 'Green Warlord\'s Crown')], rz8_cv_reina: ['c_rz8_tiara_cv', L2('Tiara de Plumas Colmillo Verde', 'Green Fang Feather Tiara')], rz8_matriarca_esc: ['c_rz8_corona_esc', L2('Corona de la Matriarca', 'Matriarch\'s Crown')], rz8_esc_rey: ['c_rz8_tiara_esc', L2('Diadema del Rey Escamado', 'Scaled King\'s Diadem')] };
const RZS_CROWN_PAL = { ogro: TIERP[7], cv: pal(['#0e2a0a', '#1a4a12', '#2a6a1e', '#3e8a2e', '#5aaa44']), esc: pal(['#0a2a2a', '#124a4a', '#1e6a68', '#2e8a86', '#4aaaa4']) };
for (const b in RZS_CROWN) { const [id, n] = RZS_CROWN[b], t = RZS_BOSSES[b].tribu, tiara = id.includes('tiara'), src = RZS_BOSSES[b].n + ' · 15 % (' + L2('segura a las 10 victorias', 'guaranteed by 10 wins') + ')';
  cosm(id, n, 'head', tiara ? () => ({ k: 'circlet', s: RZS_CROWN_PAL[t], cover: 'hat' }) : () => ({ k: 'crown', cover: 'hat' }), { src });
  it('cosi_' + id, { n, t: 'cos', cos: id, price: 50000, icon: ['rz8i', id], rar: 5, d: L2('Cosmético de la realeza de una tribu. Solo cambia el aspecto.', 'Cosmetic from a tribe\'s royalty. Appearance only.') }); }
hookAfter('bossKilled', (r, m) => { try { const P = G.P, c = m && RZS_CROWN[m.mid]; if (!P || !c) return; const id = c[0]; if ((P.wardrobe || []).includes(id)) return; const S = rz8P(); S.pity[id] = (S.pity[id] | 0) + 1;
  if (Math.random() < 0.15 * (typeof dropEventMul === 'function' ? dropEventMul() : 1) || S.pity[id] >= 10) { S.pity[id] = 0; rz8GiveSl(id, m.x, m.y); } } catch (e) { errOnce('rz8crown', e); } });

// ---------- 11) al cargar: esencias para los enemigos sin botín (cuando ya están todos los enemigos de las otras capas) ----------
hookBefore('startGame', () => { if (!RZS.esDone) { RZS.esDone = 1; try { rz8AddEssences(); } catch (e) { errOnce('rz8es', e); } } });

// ---------- Lupa › Sistemas ----------
if (typeof GSIS !== 'undefined') GSIS.unshift(['rz800_razas', '🧬 ' + L2('Razas, tribus y Reina Slime (8.00)', 'Races, tribes and the Slime Queen (8.00)'), () => [
  L2('Enciclopedia › 🧬 Razas: todos los enemigos y jefes agrupados por raza (slimes, ogros, orcos y goblins, reptiles…) y dentro por zona. Toca uno para abrirlo en el bestiario; el bestiario también dice su raza.', 'Encyclopedia › 🧬 Races: every enemy and boss grouped by race (slimes, ogres, orcs and goblins, reptiles…) and then by zone. Tap one to open it in the bestiary; the bestiary also shows its race.'),
  L2('Esencias de raza: los enemigos que no tenían botín (o solo uno) ahora sueltan la esencia de su raza. Con 25 esencias haces una ofrenda: +3 % de daño a esa raza (hasta 5 ofrendas, +15 %).', 'Race essences: enemies that had no loot (or just one item) now drop their race\'s essence. 25 essences make an offering: +3% damage to that race (up to 5 offerings, +15%).'),
  L2('👹 Tribu de los Ogros (Colinas Orcas, nivel 198-215): el Ogro Bruto pisa el suelo (aturde) y el Chamán cura a los suyos: mátalo primero. Jefe: Grumak (terremoto en tres anillos).', '👹 Ogre Tribe (Orc Hills, level 198-215): the Ogre Brute stomps the ground (stuns) and the Shaman heals its allies: kill it first. Boss: Grumak (three-ring earthquake).'),
  L2('🟩 Clan Colmillo Verde, la tribu más grande (Pantano Gris, nivel 250-285): guerreros, arqueras de tres flechas, chamanes y berserkers. Si cae uno, los de al lado se enfurecen. Jefe: Urzhak (tambores de guerra).', '🟩 Green Fang Clan, the biggest tribe (Grey Swamp, level 250-285): warriors, three-arrow archers, shamans and berserkers. When one falls, those nearby fly into a rage. Boss: Urzhak (war drums).'),
  L2('🦎 Los Escamados (Selva de Yarakai, nivel 300-325): saltan sobre ti y escupen charcos de veneno. Jefa: Sszara (muda la piel y recibe la mitad de daño 3 s).', '🦎 The Scaled (Yarakai Jungle, level 300-325): they leap at you and spit venom puddles. Boss: Sszara (sheds her skin and takes half damage for 3 s).'),
  L2('Los campamentos son fijos y se ven igual para todos online. Si eres 40 niveles más bajo, no te atacan mientras no entres en el campamento.', 'The camps are fixed and look the same for everyone online. If you are 40 levels lower, they leave you alone unless you walk into the camp.'),
  L2('📿 Collares de fuerza nuevos (nivel 210, 270, 320 y 400): 1 % en los guerreros de cada tribu, 10 % con su jefe y seguro a los 120 enemigos de esa tribu. Se pueden comerciar.', '📿 New strength necklaces (level 210, 270, 320 and 400): 1% from each tribe\'s warriors, 10% from its boss and guaranteed by 120 enemies of that tribe. They can be traded.'),
  L2('👑 La Reina Slime (nivel 400): si matas 40 slimes siendo nivel 200 o más, viene a vengarlos. Charcos que frenan, abrazo de gel que te pega al suelo (el dash te suelta), lluvia de gel y una ola que solo deja un hueco brillante. Si te alejas o cambias de mapa, se va.', '👑 The Slime Queen (level 400): kill 40 slimes at level 200 or higher and she comes to avenge them. Puddles that slow you, a gel hug that sticks you to the ground (dash breaks free), gel rain and a wave that leaves only one shining gap. If you run far away or change map, she leaves.'),
  L2('Tras vencerla vive en la Charca Real, junto al Rey Slime: Relación ♥ como con las demás (le encanta el Gel Real). Ropa de gel: 25 % por prenda (segura a los 8) y 0,3 % en slimes de nivel 100+. Arma pegajosa de tu clase: 10 % (segura a los 12).', 'After you beat her, she lives at the Royal Pond, next to the Slime King: Relationship ♥ like the others (she loves Royal Gel). Gel clothes: 25% per piece (guaranteed by 8) and 0.3% from level 100+ slimes. Sticky weapon for your class: 10% (guaranteed by 12).'),
  L2('PvP: el dash tarda 2 s en volver mientras peleas con otro jugador (8 s desde el último golpe dado o recibido); contra monstruos sigue en menos de 1 s.', 'PvP: the dash takes 2 s to recharge while you fight another player (8 s from the last hit dealt or taken); against monsters it is still under 1 s.')], () => null]);

// ---------- 11) LA ROPA Y LAS CORONAS DE LAS TRIBUS SE PUEDEN INTERCAMBIAR ----------
// Son drops de jefes (no se compran con dinero real), así que mientras sigan sin usar en la mochila se pueden pasar en el intercambio y vender en el mercado.
const RZS_TRADE_RX = /^cosi_c_rz8_/;
hookAround('t81ItemOk', (next, id) => RZS_TRADE_RX.test(String(id)) && !!ITEMS[id] || next(id));
hookBefore('useItem', (idx) => { const P = G.P, sl = P && P.inv[idx]; if (!sl || !RZS_TRADE_RX.test(sl.id)) return; const it = ITEMS[sl.id]; P.inv.splice(idx, 1);
  if (!giveCosmetic(it.cos)) { const g = Math.round(it.price / 4); P.gold += g; toast(L2('Ya tenías ', 'You already had ') + it.n + ': +' + fmt(g) + L2(' oro', ' gold'), 'loot'); }
  if (typeof markDirty === 'function') markDirty(); if (typeof renderInv === 'function') try { renderInv(); } catch (e) { } return HOOK_SKIP; });
// botón «Ponérmelo» en la mochila para esa ropa (el inventario solo da botón a equipo y consumibles)
hookAfter('renderInv', () => { try { const P = G.P, sl = P && P.inv[invSel]; if (!sl || !RZS_TRADE_RX.test(sl.id) || document.getElementById('rz8use')) return; const h = document.querySelector('.ihead'); if (!h) return;
  const b = document.createElement('button'); b.className = 'btn gold'; b.id = 'rz8use'; b.textContent = L2('Guardar en el armario', 'Add to wardrobe'); b.style.margin = '6px 0';
  b.onclick = () => { useItem(invSel); invSel = -1; renderPanel(); }; h.parentNode.insertBefore(b, h.nextSibling); } catch (e) { errOnce('rz8inv', e); } });
hookAround('openMarket', (next, ...a) => { const sw = []; for (const id in ITEMS) if (RZS_TRADE_RX.test(id) && ITEMS[id].t === 'cos') { ITEMS[id].t = 'cosx'; sw.push(id); } try { return next(...a); } finally { for (const id of sw) ITEMS[id].t = 'cos'; } });
