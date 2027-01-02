// Transmutador: human form shares Warrior's weapon progression; the forms fight unarmed.
// Forms are chosen from the wrist bracelet (Brazalete de núcleos), all available from level 1 and growing with the
// player's level up to MAXLV. 8.43-8.44: every form but Titán Astral is drawn from its own baked sheet
// (6zzzzzzzz_transmutador_zz_*.js); Titán Astral is drawn with the game's engine on the player's body.
CLASSES.transmutador = {
  ...CLASSES.guerrero, n: 'Transmutador', color: '#8ed344',
  desc: L2('Elige entre dieciséis formas con el Brazalete de núcleos. Su poder, puños y técnicas crecen con tu nivel y estadísticas.',
    'Choose between sixteen forms with the Core Bracelet. Their power, punches and techniques grow with your level and stats.')
};
BR.transmutador = ['Forma', 'Combate', 'Control'];
for (const [id, item] of Object.entries(ITEMS)) {
  if (!/^w_guerrero_\d+$/.test(id)) continue;
  const newId = id.replace('guerrero', 'transmutador');
  ITEMS[newId] = { ...item, id: newId, cls: 'transmutador' };
  const recipe = RECIPES.find(r => r.out === id);
  if (recipe) RECIPES.push({ ...recipe, id: recipe.id + '_tm', out: newId, cls: 'transmutador' });
}
hookAfter('newPlayer', P => {
  if (P.cls === 'transmutador') { P.app.tmOutfit = true; P.app.tmForm = 'ascua'; }
});
// Armour already fits every class; the Transmutador may also wear rings and amulets of any class (weapons stay its own).
hookAround('canEquip', (next, id) => {
  const it = ITEMS[id], P = G.P;
  if (P?.cls === 'transmutador' && it?.cls && it.cls !== 'transmutador' && it.slot && it.slot !== 'weapon')
    return (it.lv || 1) > P.lv ? 'Requiere nivel ' + it.lv : null;
  return next(id);
});
hookAround('appEditorHTML', (next, app, tabs) => {
  const html = next(app, tabs);
  const cls = (G.P?.cls ?? CC.cls) === 'transmutador';
  return cls && edTab === 'ropa' ? html + '<button class="chip" data-tm-outfit>Alternar atuendo del Transmutador</button>' : html;
});
hookAfter('bindAppEditor', (_, root, app, onChange) => {
  const button = root.querySelector('[data-tm-outfit]');
  if (button) button.onclick = () => { app.tmOutfit = app.tmOutfit === false; onChange(true); };
});
hookAfter('normApp', (o, a) => { if (typeof a?.tmForm === 'string') o.tmForm = a.tmForm; if (a?.tmNo) o.tmNo = 1; });

// ---------- shared helpers ----------
const TM_STAGES = [[1, 'I'], [100, 'II'], [300, 'III'], [500, 'IV']];
function tmActive(P) { return P?.cls === 'transmutador' && !!P.tmFire; }
function tmGrowth(P) { return clamp(((P?.lv || 1) - 1) / Math.max(1, MAXLV - 1), 0, 1); }
function tmStage(P) { let s = 0; TM_STAGES.forEach((st, i) => { if ((P?.lv || 1) >= st[0]) s = i; }); return s; }
function tmFormId(P) { const k = P?.app?.tmForm; return TM_FORMS[k] ? k : 'ascua'; }
function tmForm(P) { return TM_FORMS[tmFormId(P)]; }
function tmFormName(k) { const F = TM_FORMS[k] || TM_FORMS.ascua; return L2(F.n[0], F.n[1]); }
function tmStageName(P) { return tmFormName(tmFormId(P)) + ' ' + TM_STAGES[tmStage(P)][1]; }
const tmHash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const tmLerp = (a, b, g) => a + (b - a) * g;
const TM_ARMOR = ['head', 'body', 'legs', 'feet'];
const tmCost = (P, t) => Math.ceil(P.S.maxmp * t.mp * 0.3);   // mana share × 0.3: a full rotation fits the regeneration

// ---------- forms ----------
// buff(g): g = 0 at level 1 … 1 at MAXLV. Moderate values; PvP is equalised with PVP_CLS (tools/dev/pvp.py).
// armor: extra share of the armour's own defence and life while transformed.
// 8.44: from weakest to strongest; the gaps are small so that every form is worth playing (docs/NOTAS.md).
const TM_FORMS = {
  pequena: {
    n: ['Forma pequeña', 'Small form'], role: ['Ingenio y agilidad', 'Wits and agility'], gem: ['#42595e', '#c8ec5a'], col: '#8dc7cb',
    buff: g => ({ atk: tmLerp(0.02, 0.14, g), def: tmLerp(0.03, 0.12, g), hp: tmLerp(0.16, 0.32, g), spd: tmLerp(0.12, 0.24, g), aspd: tmLerp(0.10, 0.22, g), crit: tmLerp(3, 8, g) }), armor: 0.12,
    punch: 0.78,
    techs: [
      { n: ['Rayo de plasma', 'Plasma ray'], ico: 'plasma', cd: 4, mp: 0.05, m: 0.88, sim: { k: 'dash', hits: 3 }, run: c => c.extra('nu_plasma') },
      { n: ['Bomba casera', 'Homemade bomb'], ico: 'bomba', cd: 7, mp: 0.08, m: 2.8, sim: { k: 'proj', hits: 1 }, run: c => c.extra('nu_bomba') },
      { n: ['Voltereta', 'Somersault'], ico: 'voltereta', cd: 8, mp: 0.07, m: 2.2, sim: { k: 'leap', hits: 1, dodge: 20, dur: 2 }, run: c => c.extra('nu_voltereta') },
      { n: ['Enfoque', 'Focus'], ico: 'enfoque', cd: 16, mp: 0.11, m: 0, sim: { k: 'buff', shield: 14, crit: 12, defP: 18, atkP: 15, dur: 7 }, run: c => c.extra('nu_enfoque') }
    ]
  },
  insecto: {
    n: ['Insecto', 'Insect'], role: ['Vuelo y veneno', 'Flight and poison'], gem: ['#52691b', '#d8ef72'], col: '#b0db47',
    buff: g => ({ atk: tmLerp(0.04, 0.18, g), def: tmLerp(0.03, 0.12, g), hp: tmLerp(0.18, 0.36, g), spd: tmLerp(0.10, 0.20, g) }), armor: 0.15,
    punch: 0.88,
    techs: [
      { n: ['Baba pegajosa', 'Sticky slime'], ico: 'baba', cd: 5, mp: 0.05, m: 1.75, sim: { k: 'proj', hits: 1 }, run: c => c.extra('nu_baba') },
      { n: ['Aguijón', 'Stinger'], ico: 'aguijon', cd: 6, mp: 0.055, m: 2.8, sim: { k: 'slash', hits: 1 }, run: c => c.extra('nu_aguijon') },
      { n: ['Ráfaga de alas', 'Wing gust'], ico: 'rafaga', cd: 9, mp: 0.08, m: 0.92, sim: { k: 'flurry', hits: 3 }, run: c => c.extra('nu_rafaga') },
      { n: ['Vuelo en picada', 'Dive attack'], ico: 'picada', cd: 11, mp: 0.09, m: 3.1, sim: { k: 'leap', hits: 1 }, run: c => c.extra('nu_picada') }
    ]
  },
  cefiro: {
    n: ['Céfiro', 'Zephyr'], role: ['Velocidad extrema', 'Extreme speed'], gem: ['#1a6ab8', '#a8ecff'], col: '#4ab8f4',
    buff: g => ({ atk: tmLerp(0.05, 0.18, g), def: tmLerp(0, 0.06, g), hp: tmLerp(0.16, 0.32, g), spd: tmLerp(1.25, 1.62, g), aspd: tmLerp(0.15, 0.35, g), crit: tmLerp(3, 8, g) }), armor: 0.1,
    punch: 0.66,
    techs: [
      { n: ['Embestida veloz', 'Swift charge'], ico: 'embestida', cd: 4, mp: 0.05, m: 3.3, sim: { k: 'dash', hits: 1 }, run: c => c.extra('nu_embestida') },
      { n: ['Torbellino', 'Whirlwind'], ico: 'torbellino', cd: 8, mp: 0.08, m: 1.08, sim: { k: 'spin', hits: 6 }, run: c => c.extra('nu_torbellino') },
      { n: ['Mil garras', 'Thousand claws'], ico: 'garras', cd: 9, mp: 0.09, m: 1.1, sim: { k: 'flurry', hits: 6 }, run: c => c.extra('nu_garras') },
      { n: ['Sobremarcha', 'Overdrive'], ico: 'sobremarcha', cd: 18, mp: 0.12, m: 2.2, sim: { k: 'nova', hits: 1, aspdP: 40, crit: 10, dur: 7 }, run: c => c.extra('nu_sobremarcha') }
    ]
  },
  ascua: {
    n: ['Ascua', 'Ember'], role: ['Fuego a distancia', 'Ranged fire'], gem: ['#c8420c', '#ffb43a'], col: '#ff7a1a',
    buff: g => ({ atk: tmLerp(0.10, 0.28, g), def: tmLerp(0.05, 0.15, g), hp: tmLerp(0.2, 0.4, g) }), armor: 0.15,
    punch: 0.95,
    techs: [
      { n: ['Bola de fuego', 'Fireball'], ico: 'bola', cd: 3, mp: 0.035, m: 2.0, sim: { k: 'proj', hits: 1 }, run: c => c.extra('nu_bola') },
      { n: ['Llamarada', 'Flamethrower'], ico: 'llamarada', cd: 7, mp: 0.055, m: 0.6, sim: { k: 'flurry', hits: 5 }, run: c => c.extra('nu_llamarada') },
      { n: ['Erupción', 'Eruption'], ico: 'erupcion', cd: 9, mp: 0.065, m: 2.7, sim: { k: 'slam', hits: 1 }, run: c => c.extra('nu_erupcion') },
      { n: ['Meteoro', 'Meteor'], ico: 'meteoro', cd: 13, mp: 0.085, m: 3.5, sim: { k: 'leap', hits: 1 }, run: c => c.extra('nu_meteoro') },
      { n: ['Supernova', 'Supernova'], ico: 'supernova', cd: 20, mp: 0.12, m: 4.5, sim: { k: 'nova', hits: 1 }, run: c => c.extra('nu_supernova') }
    ]
  },
  prisma: {
    n: ['Prisma', 'Prism'], role: ['Cristal resistente', 'Tough crystal'], gem: ['#22684e', '#c8ffe4'], col: '#74cda0',
    buff: g => ({ atk: tmLerp(0.06, 0.18, g), def: tmLerp(0.20, 0.42, g), hp: tmLerp(0.24, 0.48, g), spd: -0.04 }), armor: 0.32,
    punch: 1.0,
    techs: [
      { n: ['Esquirlas', 'Crystal shards'], ico: 'esquirlas', cd: 5, mp: 0.06, m: 0.56, sim: { k: 'proj', hits: 5 }, run: c => c.extra('nu_esquirlas') },
      { n: ['Brazo espada', 'Sword arm'], ico: 'espada', cd: 6, mp: 0.07, m: 3.4, sim: { k: 'slash', hits: 1 }, run: c => c.extra('nu_espada') },
      { n: ['Muro de cristal', 'Crystal wall'], ico: 'muro', cd: 14, mp: 0.11, m: 2.0, sim: { k: 'nova', hits: 1, shield: 24, defP: 25, dur: 6 }, run: c => c.extra('nu_muro') },
      { n: ['Púas de cristal', 'Crystal spikes'], ico: 'puas', cd: 12, mp: 0.12, m: 2.4, sim: { k: 'nova', hits: 2 }, run: c => c.extra('nu_puas') }
    ]
  },
  coloso: {
    // 8.43: dibujo, técnicas y efectos nuevos en 6zzzzzzzz_transmutador_zz_coloso_juego.js
    n: ['Coloso', 'Colossus'], role: ['Fuerza de cuatro brazos', 'Four-armed strength'], gem: ['#8a0f20', '#ff6a5a'], col: '#ff4a3a',
    buff: g => ({ atk: tmLerp(0.18, 0.40, g), def: tmLerp(0.08, 0.18, g), hp: tmLerp(0.15, 0.42, g), spd: -0.08, aspd: -0.12 }), armor: 0.20,
    punch: 1.25, swipe: ['#8a1a10', '#ffcf5a', '#ffffff'],
    techs: [
      { n: ['Cuádruple golpe', 'Quad strike'], ico: 'golpes', cd: 6, mp: 0.07, m: 0.9, sim: { k: 'flurry', hits: 4, f: 0.9 }, run: c => c.extra('cb_golpes') },
      { n: ['Lanzar roca', 'Boulder throw'], ico: 'roca', cd: 5, mp: 0.06, m: 2.4, sim: { k: 'proj', hits: 1, f: 0.85 }, run: c => c.extra('cb_roca') },
      { n: ['Golpe sísmico', 'Seismic slam'], ico: 'suelo', cd: 10, mp: 0.1, m: 3.2, sim: { k: 'slam', hits: 1, f: 0.85 }, run: c => c.extra('cb_suelo') },
      { n: ['Aplauso sónico', 'Sonic clap'], ico: 'palmada', cd: 14, mp: 0.12, m: 2.8, sim: { k: 'slash', hits: 1, f: 0.9, atkP: 25, dur: 7 }, run: c => c.extra('cb_palmada') }
    ]
  },
  astral: {
    n: ['Titán Astral', 'Astral Titan'], role: ['Gigante cósmico', 'Cosmic giant'], gem: ['#c92835', '#f5f7f6'], col: '#d72d39', giant: 2,
    buff: g => ({ atk: tmLerp(0.10, 0.28, g), def: tmLerp(0.15, 0.35, g), hp: tmLerp(0.25, 0.50, g), spd: -0.15, aspd: -0.18 }), armor: 0.25,
    punch: 1.3, swipe: ['#b21c2c', '#f3f5f4', '#ffffff'],
    techs: [
      { n: ['Pisotón estelar', 'Star stomp'], ico: 'pisoton', cd: 6, mp: 0.07, m: 3.0, sim: { k: 'slam', hits: 1, f: 0.85 }, run: c => c.astralStomp() },
      { n: ['Rayo de la corona', 'Crown beam'], ico: 'corona', cd: 8, mp: 0.09, m: 3.8, sim: { k: 'dash', hits: 1, f: 0.8 }, run: c => c.astralBeam() },
      { n: ['Lluvia de estrellas', 'Star shower'], ico: 'estrellas', cd: 12, mp: 0.11, m: 1.45, sim: { k: 'rain', hits: 3, f: 0.55 }, run: c => c.astralRain() },
      { n: ['Explosión estelar', 'Stellar burst'], ico: 'novaastral', cd: 18, mp: 0.14, m: 4.5, sim: { k: 'nova', hits: 1, f: 0.9 }, run: c => c.astralNova() }
    ]
  },
  // 8.45: sección 2 del dial. lv: nivel que piden; pas: pasiva propia (6zzzzzzzz_transmutador_zz_pasivas.js)
  rastreador: {
    n: ['Rastreador', 'Tracker'], role: ['Caza y rastreo', 'Hunting and tracking'], gem: ['#8a3c08', '#ffd27a'], col: '#ff9a2e', lv: 50,
    pas: [['Olfato', 'Scent'], ['no ve, pero huele. Marca a los enemigos cercanos aunque estén escondidos o a oscuras y les hace +15 % de daño.', 'it cannot see, but it can smell. It marks nearby enemies even if they are hidden or in the dark and deals +15% damage to them.']],
    buff: g => ({ atk: tmLerp(0.08, 0.22, g), def: tmLerp(0.06, 0.16, g), hp: tmLerp(0.26, 0.44, g), spd: 0.30, aspd: tmLerp(0.05, 0.15, g) }), armor: 0.15,
    punch: 0.92,
    techs: [
      { n: ['Zarpazos', 'Claw swipes'], ico: 'zarpazos', cd: 5, mp: 0.06, m: 1.1, sim: { k: 'flurry', hits: 3 }, run: c => c.extra('nu_zarpazos') },
      { n: ['Embestida salvaje', 'Wild charge'], ico: 'embestida', cd: 7, mp: 0.07, m: 2.9, sim: { k: 'dash', hits: 1 }, run: c => c.extra('nu_salvaje') },
      { n: ['Rugido', 'Roar'], ico: 'rugido', cd: 11, mp: 0.09, m: 2.4, sim: { k: 'slash', hits: 1 }, run: c => c.extra('nu_rugido') },
      { n: ['Olfatear', 'Sniff out'], ico: 'rastro', cd: 16, mp: 0.1, m: 1.5, sim: { k: 'nova', hits: 1, crit: 12, dur: 8 }, run: c => c.extra('nu_rastro') }
    ]
  },
  abisal: {
    n: ['Abisal', 'Abyssal'], role: ['Agua y mordiscos', 'Water and bites'], gem: ['#1c5a34', '#eaffb0'], col: '#9be04a', lv: 100,
    pas: [['Sangre fría', 'Cold blood'], ['en agua, lluvia o nieve se cura poco a poco y corre +25 %. Hace +25 % a los enemigos con poca vida.', 'in water, rain or snow it heals little by little and runs +25%. Deals +25% to enemies with low health.']],
    buff: g => ({ atk: tmLerp(0.10, 0.26, g), def: tmLerp(0.10, 0.24, g), hp: tmLerp(0.36, 0.5, g) }), armor: 0.2,
    punch: 1.0,
    techs: [
      { n: ['Mordisco abisal', 'Abyssal bite'], ico: 'mordisco', cd: 5, mp: 0.06, m: 3.6, sim: { k: 'slash', hits: 1 }, run: c => c.extra('nu_mordisco') },
      { n: ['Garra de marea', 'Tide claw'], ico: 'marea', cd: 6, mp: 0.07, m: 2.8, sim: { k: 'proj', hits: 1 }, run: c => c.extra('nu_marea') },
      { n: ['Remolino', 'Whirlpool'], ico: 'remolino', cd: 11, mp: 0.1, m: 1.05, sim: { k: 'spin', hits: 5 }, run: c => c.extra('nu_remolino') },
      { n: ['Señuelo', 'Lure'], ico: 'senuelo', cd: 15, mp: 0.11, m: 2.5, sim: { k: 'nova', hits: 1 }, run: c => c.extra('nu_senuelo') }
    ]
  },
  // 8.46: la más resistente; ataca cerrada en una bola
  bolido: {
    n: ['Bólido', 'Bolide'], role: ['Bola acorazada', 'Armoured ball'], gem: ['#9a660a', '#ffe688'], col: '#f2c02a', lv: 1, adn: 'adn_bolido',
    pas: [['Caparazón', 'Shell'], ['al atacar se cierra en una bola: recibe un 20 % menos de daño y rueda un 25 % más rápido.', 'when it attacks it closes into a ball: it takes 20% less damage and rolls 25% faster.']],
    buff: g => ({ atk: tmLerp(0.10, 0.28, g), def: tmLerp(0.28, 0.52, g), hp: tmLerp(0.28, 0.58, g), spd: -0.05 }), armor: 0.36,
    punch: 1.1,
    techs: [
      { n: ['Embestida ígnea', 'Blazing charge'], ico: 'fuego', cd: 6, mp: 0.07, m: 3.4, sim: { k: 'dash', hits: 1 }, run: c => c.extra('nu_fuego') },
      { n: ['Impacto demoledor', 'Crushing impact'], ico: 'salto', cd: 10, mp: 0.1, m: 3.9, sim: { k: 'leap', hits: 1 }, run: c => c.extra('nu_salto') },
      { n: ['Remolino gigante', 'Giant whirlwind'], ico: 'tornado', cd: 13, mp: 0.12, m: 0.95, sim: { k: 'spin', hits: 7 }, run: c => c.extra('nu_tornado') },
      { n: ['Zigzag', 'Zigzag'], ico: 'zigzag', cd: 8, mp: 0.08, m: 1.1, sim: { k: 'flurry', hits: 4 }, run: c => c.extra('nu_zigzag') }
    ]
  },
  // 8.47: planta de brazos largos que atrapa y lanza sus esferas como explosivos
  zarzal: {
    n: ['Zarzal', 'Bramble'], role: ['Atrapa y explota', 'Traps and blasts'], gem: ['#14602e', '#ccf490'], col: '#66bc3e', lv: 150,
    pas: [['Savia', 'Sap'], ['hace +15 % a los enemigos atrapados. De día, al aire libre, se cura poco a poco.', 'deals +15% to trapped enemies. By day, outdoors, it heals little by little.']],
    buff: g => ({ atk: tmLerp(0.10, 0.27, g), def: tmLerp(0.10, 0.24, g), hp: tmLerp(0.34, 0.47, g) }), armor: 0.2,
    punch: 1.05,
    techs: [
      { n: ['Brazos látigo', 'Whip arms'], ico: 'latigo', cd: 5, mp: 0.06, m: 1.9, sim: { k: 'slash', hits: 2 }, run: c => c.extra('nu_latigo') },
      { n: ['Esferas explosivas', 'Explosive orbs'], ico: 'esferas', cd: 7, mp: 0.08, m: 1.15, sim: { k: 'proj', hits: 3 }, run: c => c.extra('nu_esferas') },
      { n: ['Enredadera', 'Creeping vines'], ico: 'enredadera', cd: 12, mp: 0.1, m: 2.6, sim: { k: 'nova', hits: 1 }, run: c => c.extra('nu_enredadera') },
      { n: ['Zarzas gigantes', 'Giant brambles'], ico: 'zarzas', cd: 14, mp: 0.12, m: 2.4, sim: { k: 'nova', hits: 2 }, run: c => c.extra('nu_zarzas') }
    ]
  },
  // 8.48: hombre lobo; la segunda que más vida da y corre a cuatro patas
  lobezno: {
    n: ['Lobezno', 'Wolfling'], role: ['Garras y aullido', 'Claws and howl'], gem: ['#26367e', '#dce9ff'], col: '#7da4f0', lv: 200,
    pas: [['Sed de caza', 'Thirst for the hunt'], ['con menos de media vida pega +15 % y se regenera poco a poco. Cada enemigo que cae le devuelve un 3 % de la vida.', 'below half health it deals +15% and regenerates little by little. Every enemy that falls gives back 3% of its health.']],
    buff: g => ({ atk: tmLerp(0.10, 0.27, g), def: tmLerp(0.12, 0.26, g), hp: tmLerp(0.36, 0.55, g), spd: 0.05 }), armor: 0.26,
    punch: 1.05,
    techs: [
      { n: ['Garras desgarradoras', 'Rending claws'], ico: 'desgarro', cd: 5, mp: 0.06, m: 1.2, sim: { k: 'flurry', hits: 3 }, run: c => c.extra('nu_desgarro') },
      { n: ['Aullido sónico', 'Sonic howl'], ico: 'aullido', cd: 9, mp: 0.09, m: 1.05, sim: { k: 'slash', hits: 3 }, run: c => c.extra('nu_aullido') },
      { n: ['A cuatro patas', 'On all fours'], ico: 'caceria', cd: 11, mp: 0.08, m: 2.8, sim: { k: 'dash', hits: 1 }, run: c => c.extra('nu_caceria') },
      { n: ['Luna llena', 'Full moon'], ico: 'luna', cd: 16, mp: 0.12, m: 3.2, sim: { k: 'nova', hits: 1 }, run: c => c.extra('nu_luna') }
    ]
  },
  // 8.50: metal vivo; la segunda que más vida da y la tercera que más daño hace. `tanque`: sus técnicas en modo tanque (…_zz_v850_formas.js)
  circuito: {
    n: ['Circuito', 'Circuit'], role: ['Metal vivo', 'Living metal'], gem: ['#0c3a08', '#8dff4a'], col: '#5ce03a', lv: 250, adn: 'adn_circuito',
    pas: [['Asimilación', 'Assimilation'], ['absorbe los robots de Bellwood que vence: +3 % de daño y defensa por pieza (hasta 5, 2 minutos) y cura un 12 %. Los demás enemigos le devuelven un 1,5 %.', 'absorbs the Bellwood robots it defeats: +3% damage and defense per piece (up to 5, 2 minutes) and heals 12%. Other enemies give back 1.5%.']],
    buff: g => ({ atk: tmLerp(0.11, 0.29, g), def: tmLerp(0.13, 0.28, g), hp: tmLerp(0.38, 0.565, g) }), armor: 0.27,
    punch: 1.05,
    techs: [
      { n: ['Rayo óptico', 'Optic beam'], ico: 'rayo', cd: 6, mp: 0.07, m: 0.78, sim: { k: 'proj', hits: 5 }, run: c => c.extra('nu_rayo') },
      { n: ['Asimilar máquina', 'Assimilate machine'], ico: 'absorber', cd: 9, mp: 0.08, m: 2.6, sim: { k: 'proj', hits: 1 }, run: c => c.extra('nu_absorber') },
      { n: ['Pulso de circuito', 'Circuit pulse'], ico: 'pulso', cd: 11, mp: 0.1, m: 1.15, sim: { k: 'nova', hits: 3 }, run: c => c.extra('nu_pulso') },
      { n: ['Modo tanque', 'Tank mode'], ico: 'tanque', cd: 26, mp: 0.12, m: 1.6, sim: { k: 'nova', hits: 1 }, run: c => c.extra('nu_tanque') }
    ],
    tanque: [
      { n: ['Cañonazo', 'Cannon shot'], ico: 'canon', cd: 5, mp: 0.06, m: 3.4, run: c => c.extra('nu_t_canon') },
      { n: ['Misiles', 'Missiles'], ico: 'misiles', cd: 8, mp: 0.08, m: 1.05, run: c => c.extra('nu_t_misiles') },
      { n: ['Megarrayo', 'Mega beam'], ico: 'megarrayo', cd: 13, mp: 0.12, m: 1.05, run: c => c.extra('nu_t_mega') },
      { n: ['Volver a Circuito', 'Back to Circuit'], ico: 'volver', cd: 3, mp: 0, m: 1.2, run: c => c.extra('nu_t_volver') }
    ]
  },
  // 8.50: fantasma que flota; se vuelve intangible, se abre y paraliza con sus tentáculos
  espectro: {
    n: ['Espectro', 'Specter'], role: ['Intangible y tentáculos', 'Intangible and tentacles'], gem: ['#3a0a5e', '#e9b8ff'], col: '#b06af0', lv: 60, adn: 'adn_espectro',
    pas: [['Ser de sombra', 'Shadow being'], ['flota: nada lo frena. De noche o en interiores hace +12 % de daño.', 'floats: nothing slows it. At night or indoors it deals +12% damage.']],
    buff: g => ({ atk: tmLerp(0.09, 0.25, g), def: tmLerp(0.08, 0.2, g), hp: tmLerp(0.32, 0.45, g), spd: 0.12 }), armor: 0.18,
    punch: 1,
    techs: [
      { n: ['Garras de sombra', 'Shadow claws'], ico: 'garras', cd: 5, mp: 0.06, m: 1.2, sim: { k: 'flurry', hits: 3 }, run: c => c.extra('nu_sombra') },
      { n: ['Intangible', 'Intangible'], ico: 'intangible', cd: 18, mp: 0.1, m: 0, sim: { k: 'buff', shield: 10, crit: 0, defP: 20, atkP: 0, dur: 3.5 }, run: c => c.extra('nu_intangible') },
      { n: ['Abrirse: tentáculos', 'Open up: tentacles'], ico: 'tentaculos', cd: 14, mp: 0.12, m: 1.15, sim: { k: 'nova', hits: 3 }, run: c => c.extra('nu_tentaculos') },
      { n: ['Posesión', 'Possession'], ico: 'posesion', cd: 12, mp: 0.1, m: 0.95, sim: { k: 'proj', hits: 4 }, run: c => c.extra('nu_posesion') }
    ]
  },
  // 8.54: vendas largas que enredan; la tercera que más daño hace, a la par de Circuito. Se consigue en la gran pirámide (…_v855b_piramide.js)
  momia: {
    n: ['Momia', 'Mummy'], role: ['Vendas y arena', 'Bandages and sand'], gem: ['#5a4a26', '#fff0c0'], col: '#e6cf86', lv: 270, adn: 'mision',
    pas: [['Vendas esquivas', 'Slippery bandages'], ['un 20 % de los golpes solo encuentra vendas vacías: los esquiva.', '20% of hits find only empty bandages: it dodges them.']],
    buff: g => ({ atk: tmLerp(0.11, 0.29, g), def: tmLerp(0.10, 0.22, g), hp: tmLerp(0.34, 0.49, g), spd: 0.06 }), armor: 0.22,
    punch: 1.05,
    techs: [
      { n: ['Enredar', 'Entangle'], ico: 'enredar', cd: 8, mp: 0.08, m: 2, sim: { k: 'proj', hits: 1 }, run: c => c.extra('nu_enredar') },
      { n: ['Látigo de vendas', 'Bandage whip'], ico: 'latigo', cd: 7, mp: 0.07, m: 1.15, sim: { k: 'spin', hits: 3 }, run: c => c.extra('nu_latigo') },
      { n: ['Tormenta de arena', 'Sandstorm'], ico: 'arena', cd: 12, mp: 0.1, m: 0.78, sim: { k: 'nova', hits: 6 }, run: c => c.extra('nu_arena') },
      { n: ['Sarcófago', 'Sarcophagus'], ico: 'sarcofago', cd: 15, mp: 0.12, m: 4.4, sim: { k: 'nova', hits: 1 }, run: c => c.extra('nu_sarcofago') }
    ]
  },
  // 8.54: casi tan grande como el Coloso; la que más daño hace. Se consigue en el castillo de la tormenta (…_v855d_castillo.js)
  franken: {
    n: ['Frankenstein', 'Frankenstein'], role: ['Fuerza eléctrica', 'Electric strength'], gem: ['#143a1c', '#a8ff6a'], col: '#6fe04a', lv: 400, adn: 'mision',
    pas: [['Corazón de tormenta', 'Storm heart'], ['cada quinto golpe suelta un rayo que daña y aturde a los de alrededor.', 'every fifth hit releases a bolt that hurts and stuns everyone around.']],
    buff: g => ({ atk: tmLerp(0.13, 0.34, g), def: tmLerp(0.12, 0.26, g), hp: tmLerp(0.36, 0.52, g), spd: -0.04 }), armor: 0.25,
    punch: 1.2,
    techs: [
      { n: ['Choque eléctrico', 'Electric shock'], ico: 'choque', cd: 18, mp: 0.1, m: 2, sim: { k: 'buff', atkP: 20, aspdP: 10, crit: 8, defP: 0, shield: 0, dur: 10 }, run: c => c.extra('nu_choque') },
      { n: ['Rayos eléctricos', 'Electric bolts'], ico: 'rayos', cd: 7, mp: 0.08, m: 1.35, sim: { k: 'proj', hits: 3 }, run: c => c.extra('nu_rayos') },
      { n: ['Súper rayo', 'Super bolt'], ico: 'superrayo', cd: 14, mp: 0.13, m: 1.1, sim: { k: 'nova', hits: 6 }, run: c => c.extra('nu_superrayo') },
      { n: ['Golpe sísmico verde', 'Green quake'], ico: 'ondas', cd: 11, mp: 0.11, m: 1.75, sim: { k: 'nova', hits: 3 }, run: c => c.extra('nu_ondas') }
    ]
  },
  // 8.56: el de los muchos ojos (Ventisca: «top 2.5 en fuerza y top 4 en vida»). Aún no hay manera de conseguirlo: sale en la 2.ª página del dial (…_v856_vigia.js)
  vigia: {
    n: ['Vigía', 'Watcher'], role: ['Mil miradas', 'A thousand gazes'], gem: ['#4a3410', '#a4f060'], col: '#8fe03a', lv: 520, adn: 'mision',
    pas: [['Ojos por todas partes', 'Eyes everywhere'], ['ve a los enemigos cercanos aunque estén detrás de árboles o muros, y los golpes por la espalda le hacen un 25 % menos.', 'it sees nearby enemies even behind trees or walls, and hits from behind deal 25% less damage.']],
    buff: g => ({ atk: tmLerp(0.12, 0.32, g), def: tmLerp(0.11, 0.24, g), hp: tmLerp(0.365, 0.535, g), spd: 0 }), armor: 0.24,
    punch: 1.12,
    techs: [
      { n: ['Rayo del pecho', 'Chest ray'], ico: 'pecho', cd: 8, mp: 0.08, m: 1.05, sim: { k: 'nova', hits: 4 }, run: c => c.extra('nu_pecho') },
      { n: ['Lluvia de miradas', 'Rain of gazes'], ico: 'lluvia', cd: 9, mp: 0.09, m: 0.8, sim: { k: 'nova', hits: 6 }, run: c => c.extra('nu_lluvia') },
      { n: ['Mirada helada', 'Freezing gaze'], ico: 'helada', cd: 12, mp: 0.1, m: 3.6, sim: { k: 'nova', hits: 1 }, run: c => c.extra('nu_helada') },
      { n: ['Ojo por ojo', 'Eye for an eye'], ico: 'ojoxojo', cd: 15, mp: 0.11, m: 3.8, sim: { k: 'nova', hits: 1 }, run: c => c.extra('nu_ojoxojo') }
    ]
  },
  // 8.67: se multiplica. Ventisca: «top 5 de fuerza y top 3 de vida» (…_v867_duplo_tragon.js)
  duplo: {
    n: ['Duplo', 'Duplo'], role: ['Se multiplica', 'It multiplies'], gem: ['#10241c', '#eaffd8'], col: '#8cf04a', lv: 500, adn: 'mision',
    pas: [['Uno para todos', 'One for all'], ['un clon libre pelea por su cuenta desde el principio y cada clon se lleva un 8 % del daño que recibe.', 'a free clone fights on its own from the start and each clone takes 8% of the damage it receives.']],
    buff: g => ({ atk: tmLerp(0.11, 0.30, g), def: tmLerp(0.11, 0.24, g), hp: tmLerp(0.38, 0.56, g), spd: 0.08 }), armor: 0.265,
    punch: 1,
    techs: [
      { n: ['Multiplicarse', 'Multiply'], ico: 'clonar', cd: 14, mp: 0.1, m: 1.2, sim: { k: 'nova', hits: 3 }, run: c => c.extra('nu_clonar') },
      { n: ['Lanzar clon', 'Throw a clone'], ico: 'lanza', cd: 8, mp: 0.08, m: 3.5, sim: { k: 'proj', hits: 1 }, run: c => c.extra('nu_lanza') },
      { n: ['Paliza a tres', 'Three-way beating'], ico: 'paliza', cd: 9, mp: 0.09, m: 0.82, sim: { k: 'flurry', hits: 5 }, run: c => c.extra('nu_paliza') },
      { n: ['Cambiazo', 'Switcheroo'], ico: 'cambiazo', cd: 12, mp: 0.09, m: 2.7, sim: { k: 'nova', hits: 1 }, run: c => c.extra('nu_cambiazo') }
    ]
  },
  // 8.67: traga y escupe. Ventisca: «top 4 en fuerza y vida»
  tragon: {
    n: ['Tragón', 'Glutton'], role: ['Traga y escupe', 'Swallows and spits'], gem: ['#16300a', '#cdf088'], col: '#8cc832', lv: 340, adn: 'adn_tragon',
    pas: [['Estómago sin fondo', 'Bottomless stomach'], ['se come uno de cada cuatro disparos que le lanzan y recupera vida; los enemigos que caen cerca también lo alimentan.', 'it eats one in four shots fired at it and recovers health; enemies that fall nearby feed it too.']],
    buff: g => ({ atk: tmLerp(0.115, 0.31, g), def: tmLerp(0.11, 0.24, g), hp: tmLerp(0.375, 0.555, g), spd: -0.02 }), armor: 0.262,
    punch: 1.08,
    techs: [
      { n: ['Lanzar basura', 'Throw trash'], ico: 'basura', cd: 7, mp: 0.07, m: 1.3, sim: { k: 'proj', hits: 3 }, run: c => c.extra('nu_basura') },
      { n: ['Tragar', 'Swallow'], ico: 'tragar', cd: 10, mp: 0.07, m: 3.6, sim: { k: 'proj', hits: 1 }, run: c => c.extra('nu_tragar') },
      { n: ['Vómito ácido', 'Acid vomit'], ico: 'escupir', cd: 11, mp: 0.1, m: 1.15, sim: { k: 'nova', hits: 5 }, run: c => c.extra('nu_escupir') },
      { n: ['Eructo tóxico', 'Toxic burp'], ico: 'eructo', cd: 12, mp: 0.09, m: 1.3, sim: { k: 'nova', hits: 3 }, run: c => c.extra('nu_eructo') }
    ]
  },
  // 8.70: fusiones (fus: las dos formas que la hacen; …_v870_fusiones.js). Ventisca: «las 4 fusiones… nivel 347 y hacia arriba… las formas más fuertes actuales»
  volcan: {
    n: ['Volcán', 'Volcano'], role: ['Fusión: Coloso + Ascua', 'Fusion: Colossus + Ember'], gem: ['#3a0c06', '#ffd860'], col: '#ff7a24', lv: 347, fus: ['coloso', 'ascua'],
    pas: [['Piel de magma', 'Magma skin'], ['quien le pega de cerca se quema, y hace un 15 % más a los enemigos que arden. El fuego no le daña y nada lo frena.', 'whoever hits it up close burns, and it deals 15% more to burning enemies. Fire does not hurt it and nothing slows it.']],
    buff: g => ({ atk: tmLerp(0.15, 0.43, g), def: tmLerp(0.12, 0.28, g), hp: tmLerp(0.42, 0.64, g), spd: 0 }), armor: 0.27,
    punch: 1.28,
    techs: [
      { n: ['Palmada ígnea', 'Fire clap'], ico: 'palmas', cd: 8, mp: 0.08, m: 1.57, sim: { k: 'nova', hits: 4 }, run: c => c.extra('nu_fu_palmas') },
      { n: ['Grieta de lava', 'Lava rift'], ico: 'grieta', cd: 11, mp: 0.1, m: 1.33, sim: { k: 'nova', hits: 5 }, run: c => c.extra('nu_fu_grieta') },
      { n: ['Lluvia de brasas', 'Ember rain'], ico: 'brasas', cd: 12, mp: 0.1, m: 0.986, sim: { k: 'nova', hits: 7 }, run: c => c.extra('nu_fu_brasas') },
      { n: ['Coraza de magma', 'Magma armor'], ico: 'coraza', cd: 18, mp: 0.1, m: 0.464, sim: { k: 'buff', hits: 12, defP: 30, atkP: 10, dur: 6, crit: 0, shield: 0 }, run: c => c.extra('nu_fu_coraza') }
    ]
  },
  ciclon: {
    n: ['Ciclón', 'Cyclone'], role: ['Fusión: Céfiro + Circuito', 'Fusion: Zephyr + Circuit'], gem: ['#0a1c2c', '#a8ffb0'], col: '#3ce070', lv: 357, fus: ['cefiro', 'circuito'],
    pas: [['Alta tensión', 'High voltage'], ['en movimiento esquiva un 18 % de los golpes, y cada tres golpes ⚔ salta una chispa a otros tres enemigos.', 'while moving it dodges 18% of hits, and every three ⚔ hits a spark jumps to three more enemies.']],
    buff: g => ({ atk: tmLerp(0.14, 0.41, g), def: tmLerp(0.11, 0.25, g), hp: tmLerp(0.41, 0.62, g), spd: 0.2 }), armor: 0.25,
    punch: 1.12,
    techs: [
      { n: ['Carrera eléctrica', 'Electric dash'], ico: 'carrera', cd: 8, mp: 0.08, m: 2.91, sim: { k: 'dash', hits: 2 }, run: c => c.extra('nu_fu_carrera') },
      { n: ['Tornado voltaico', 'Voltaic tornado'], ico: 'tornado', cd: 12, mp: 0.1, m: 0.694, sim: { k: 'nova', hits: 11 }, run: c => c.extra('nu_fu_tornado') },
      { n: ['Cuchillas de luz', 'Blades of light'], ico: 'cuchillas', cd: 8, mp: 0.08, m: 1.1, sim: { k: 'flurry', hits: 6 }, run: c => c.extra('nu_fu_cuchillas') },
      { n: ['Pulso imán', 'Magnet pulse'], ico: 'iman', cd: 12, mp: 0.09, m: 4.93, sim: { k: 'nova', hits: 1 }, run: c => c.extra('nu_fu_iman') }
    ]
  },
  arrecife: {
    n: ['Arrecife', 'Reef'], role: ['Fusión: Abisal + Prisma', 'Fusion: Abyssal + Prism'], gem: ['#0c2c34', '#b8ffe8'], col: '#4cd8c0', lv: 367, fus: ['abisal', 'prisma'],
    pas: [['Coral vivo', 'Living coral'], ['recibe un 15 % menos de daño y devuelve una parte en esquirlas.', 'it takes 15% less damage and returns part of it as shards.']],
    buff: g => ({ atk: tmLerp(0.14, 0.41, g), def: tmLerp(0.13, 0.3, g), hp: tmLerp(0.44, 0.68, g), spd: 0 }), armor: 0.28,
    punch: 1.25,
    techs: [
      { n: ['Mordisco de cristal', 'Crystal bite'], ico: 'mordisco', cd: 8, mp: 0.08, m: 3.45, sim: { k: 'flurry', hits: 2 }, run: c => c.extra('nu_fu_mordisco') },
      { n: ['Marea de esquirlas', 'Shard tide'], ico: 'marea', cd: 10, mp: 0.09, m: 2.26, sim: { k: 'proj', hits: 3 }, run: c => c.extra('nu_fu_marea') },
      { n: ['Muralla de coral', 'Coral wall'], ico: 'coral', cd: 14, mp: 0.1, m: 0.892, sim: { k: 'buff', hits: 7, defP: 25, shield: 12, dur: 6, atkP: 0, crit: 0 }, run: c => c.extra('nu_fu_coral') },
      { n: ['Luz del abismo', 'Light of the abyss'], ico: 'farol', cd: 13, mp: 0.1, m: 5.47, sim: { k: 'nova', hits: 1 }, run: c => c.extra('nu_fu_farol') }
    ]
  },
  aullido: {
    n: ['Aullido', 'Howler'], role: ['Fusión: Lobezno + Espectro', 'Fusion: Wolfling + Specter'], gem: ['#1c1030', '#e0c8ff'], col: '#a868ff', lv: 377, fus: ['lobezno', 'espectro'],
    pas: [['Hambre de almas', 'Hunger for souls'], ['hace un 20 % más a los enemigos con menos del 40 % de vida, y cada enemigo que cae cerca le cura.', 'it deals 20% more to enemies below 40% health, and every enemy that falls nearby heals it.']],
    buff: g => ({ atk: tmLerp(0.15, 0.44, g), def: tmLerp(0.11, 0.25, g), hp: tmLerp(0.41, 0.62, g), spd: 0.1 }), armor: 0.25,
    punch: 1.37,
    techs: [
      { n: ['Garra fantasma', 'Ghost claw'], ico: 'garra', cd: 7, mp: 0.07, m: 2.03, sim: { k: 'flurry', hits: 3 }, run: c => c.extra('nu_fu_garra') },
      { n: ['Aullido del más allá', 'Howl from beyond'], ico: 'aullar', cd: 12, mp: 0.09, m: 1.91, sim: { k: 'nova', hits: 3 }, run: c => c.extra('nu_fu_aullar') },
      { n: ['Entre sombras', 'Between shadows'], ico: 'sombra', cd: 11, mp: 0.1, m: 1.46, sim: { k: 'flurry', hits: 5 }, run: c => c.extra('nu_fu_sombra') },
      { n: ['Robo de alma', 'Soul theft'], ico: 'alma', cd: 12, mp: 0.1, m: 1.27, sim: { k: 'nova', hits: 5 }, run: c => c.extra('nu_fu_alma') }
    ]
  },
  // 8.73: tres más, casi tan fuertes como Grandote. Ventisca: «que sean top 1.5, 1.6 en fuerza y top 2 en vida, y quizá la pequeña top 1 en defensa»
  geoda: {
    n: ['Geoda', 'Geode'], role: ['Fusión: Prisma + Forma pequeña', 'Fusion: Prism + Small Form'], gem: ['#0c2c1e', '#c4ffdc'], col: '#7ae0a0', lv: 387, fus: ['prisma', 'pequena'],
    pas: [['Corazón de geoda', 'Geode heart'], ['es la que más aguanta: recibe un 18 % menos de daño, y quien le pega se encuentra una mina de cristal a los pies (una cada 4 segundos).', 'the toughest of all: it takes 18% less damage, and whoever hits it finds a crystal mine at its feet (one every 4 seconds).']],
    buff: g => ({ atk: tmLerp(0.155, 0.45, g), def: tmLerp(0.3, 0.56, g), hp: tmLerp(0.46, 0.72, g), spd: 0.08 }), armor: 0.38,
    punch: 1.32,
    techs: [
      { n: ['Púas de geoda', 'Geode spikes'], ico: 'pua', cd: 8, mp: 0.08, m: 1.72, sim: { k: 'proj', hits: 4 }, run: c => c.extra('nu_fu_pua') },
      { n: ['Minas de cristal', 'Crystal mines'], ico: 'minas', cd: 11, mp: 0.1, m: 1.5, sim: { k: 'nova', hits: 5 }, run: c => c.extra('nu_fu_minas') },
      { n: ['Escudos de cristal', 'Crystal shields'], ico: 'blindaje', cd: 15, mp: 0.1, m: 1.25, sim: { k: 'buff', hits: 4, defP: 35, shield: 14, dur: 7, atkP: 0, crit: 0 }, run: c => c.extra('nu_fu_blindaje') },
      { n: ['Rayo refractado', 'Refracted ray'], ico: 'refracta', cd: 12, mp: 0.1, m: 1.28, sim: { k: 'nova', hits: 6 }, run: c => c.extra('nu_fu_refracta') }
    ]
  },
  fumarola: {
    n: ['Fumarola', 'Fumarole'], role: ['Fusión: Ascua + Abisal', 'Fusion: Ember + Abyssal'], gem: ['#3a0c10', '#7ad4ff'], col: '#ff8a3a', lv: 397, fus: ['ascua', 'abisal'],
    pas: [['Fuego de las profundidades', 'Fire from the deep'], ['el agua no la apaga: allí nada tan rápido como Abisal, sus llamas se vuelven azules, se cura y pega más. En tierra hace un 15 % más a los que arden.', 'water does not put it out: there it swims as fast as Abyssal, its flames turn blue, it heals and hits harder. On land it deals 15% more to burning enemies.']],
    buff: g => ({ atk: tmLerp(0.16, 0.46, g), def: tmLerp(0.12, 0.28, g), hp: tmLerp(0.47, 0.75, g), spd: 0.06 }), armor: 0.28,
    punch: 1.35,
    techs: [
      { n: ['Tornado de fuego y agua', 'Fire and water tornado'], ico: 'remolin', cd: 12, mp: 0.1, m: 0.72, sim: { k: 'nova', hits: 11 }, run: c => c.extra('nu_fu_remolin') },
      { n: ['Aletazos', 'Fin slaps'], ico: 'aletazo', cd: 8, mp: 0.08, m: 1.16, sim: { k: 'flurry', hits: 6 }, run: c => c.extra('nu_fu_aletazo') },
      { n: ['Aliento de vapor', 'Steam breath'], ico: 'vapor', cd: 10, mp: 0.09, m: 1.46, sim: { k: 'nova', hits: 5 }, run: c => c.extra('nu_fu_vapor') },
      { n: ['Olas hirvientes', 'Boiling waves'], ico: 'hervor', cd: 9, mp: 0.09, m: 2.42, sim: { k: 'proj', hits: 3 }, run: c => c.extra('nu_fu_hervor') }
    ]
  },
  avispon: {
    n: ['Avispón', 'Hornet'], role: ['Fusión: Insecto + Coloso', 'Fusion: Insect + Colossus'], gem: ['#3a0a10', '#f0e890'], col: '#e2404c', lv: 407, fus: ['insecto', 'coloso'],
    pas: [['Cuatro puños y un aguijón', 'Four fists and a sting'], ['en marcha vuela: nada lo frena, cruza los lagos de Bellwood y esquiva un 12 % de los golpes. Los suyos envenenan, y hace un 12 % más a los envenenados.', 'it flies when it moves: nothing slows it, it crosses the lakes of Bellwood and dodges 12% of hits. Its own hits poison, and it deals 12% more to poisoned enemies.']],
    buff: g => ({ atk: tmLerp(0.165, 0.47, g), def: tmLerp(0.12, 0.29, g), hp: tmLerp(0.48, 0.78, g), spd: 0.05 }), armor: 0.28,
    punch: 1.38,
    techs: [
      { n: ['Pisotón volador', 'Flying stomp'], ico: 'pison', cd: 11, mp: 0.1, m: 5.5, sim: { k: 'nova', hits: 1 }, run: c => c.extra('nu_fu_pison') },
      { n: ['Aguijonazos', 'Stings'], ico: 'clavo', cd: 8, mp: 0.08, m: 2.3, sim: { k: 'flurry', hits: 3 }, run: c => c.extra('nu_fu_clavo') },
      { n: ['Escupitajo ácido', 'Acid spit'], ico: 'acido', cd: 11, mp: 0.1, m: 1.15, sim: { k: 'proj', hits: 6 }, run: c => c.extra('nu_fu_acido') },
      { n: ['Cuatro puños', 'Four fists'], ico: 'cuatro', cd: 9, mp: 0.09, m: 0.92, sim: { k: 'flurry', hits: 8 }, run: c => c.extra('nu_fu_cuatro') }
    ]
  },
  // 8.74: «métela a nivel 450 la fusión de Bólido y Ascua… top 1 en resistencia, top 3 en vida… un botón para el modo bola» (Ventisca)
  meteoro: {
    n: ['Meteoro', 'Meteor'], role: ['Fusión: Bólido + Ascua', 'Fusion: Bolide + Ember'], gem: ['#2a0a08', '#ff9a34'], col: '#e8502a', lv: 450, fus: ['bolido', 'ascua'],
    pas: [['Núcleo fundido', 'Molten core'], ['nada la quema y recibe un 18 % menos de daño. En bola rueda un 35 % más rápido, recibe otro 22 % menos y arrolla, pero sus técnicas pegan un 15 % menos.', 'nothing burns it and it takes 18% less damage. As a ball it rolls 35% faster, takes another 22% less and runs enemies over, but its techniques hit 15% weaker.']],
    buff: g => ({ atk: tmLerp(0.165, 0.468, g), def: tmLerp(0.34, 0.62, g), hp: tmLerp(0.475, 0.765, g), spd: -0.02 }), armor: 0.42,
    punch: 1.38,
    techs: [
      { n: ['Rodada de fuego', 'Fire roll'], ico: 'fuego', cd: 8, mp: 0.08, m: 4.7, sim: { k: 'dash', hits: 1.6 }, run: c => c.extra('nu_fu_fuego') },
      { n: ['Caída del meteoro', 'Meteor fall'], ico: 'salto', cd: 10, mp: 0.1, m: 5.6, sim: { k: 'leap', hits: 1.6 }, run: c => c.extra('nu_fu_salto') },
      { n: ['Columnas de magma', 'Magma pillars'], ico: 'erupcion', cd: 9, mp: 0.09, m: 2, sim: { k: 'nova', hits: 4 }, run: c => c.extra('nu_fu_erupcion') }
    ]
  },
  // 8.80: cuatro fusiones con mecánica propia (…_v880_fusiones.js). Ventisca: «mecánicas únicas, a la par en poder, fuerza y vida de otras fusiones, 4 habilidades»
  zarcofago: {
    n: ['Zarcófago', 'Thornophagus'], role: ['Fusión: Momia + Zarzal', 'Fusion: Mummy + Bramble'], gem: ["#142810", "#ff9cc0"], col: '#7cb84c', lv: 417, fus: ['momia', 'zarzal'],
    pas: [['Raíces compartidas', 'Shared roots'], ['sus técnicas atan con zarzas. Lo que le hagas a un atado lo sienten otros tres (22 %) y a ti te cura un poco; si solo hay uno, recibe un 12 % más. Los atados te pegan un 18 % menos.', 'its techniques bind with brambles. Three others feel (22%) whatever you do to a bound enemy, and it heals you a little; if there is only one, it takes 12% more. Bound enemies hit you 18% weaker.']],
    buff: g => ({ atk: tmLerp(0.16, 0.455, g), def: tmLerp(0.13, 0.3, g), hp: tmLerp(0.47, 0.75, g), spd: 0.02 }), armor: 0.29,
    punch: 1.34,
    techs: [
      { n: ['Camino de zarzas', 'Bramble path'], ico: 'zarzas', cd: 9, mp: 0.09, m: 3, sim: { k: 'nova', hits: 2 }, run: c => c.extra('nu_fu_zarzas') },
      { n: ['Cosecha de vida', 'Life harvest'], ico: 'roba', cd: 10, mp: 0.09, m: 1.5, sim: { k: 'nova', hits: 5 }, run: c => c.extra('nu_fu_roba') },
      { n: ['Flor devoradora', 'Devouring flower'], ico: 'flor', cd: 13, mp: 0.1, m: 0.85, sim: { k: 'proj', hits: 11 }, run: c => c.extra('nu_fu_flor') },
      { n: ['Tumba de espinas', 'Tomb of thorns'], ico: 'tumba', cd: 20, mp: 0.14, m: 9.5, sim: { k: 'nova', hits: 1.45 }, run: c => c.extra('nu_fu_tumba') }
    ]
  },
  rastrueno: {
    n: ['Rastrueno', 'Thundertrack'], role: ['Fusión: Frankenstein + Rastreador', 'Fusion: Frankenstein + Tracker'], gem: ["#1a2018", "#7cff5c"], col: '#8cae7c', lv: 437, fus: ['franken', 'rastreador'],
    pas: [['Presa marcada', 'Marked prey'], ['cada tres golpes ⚔ marca a un enemigo: recibe un 12 % más, te pega un 15 % menos y un rayo le cae cada poco. Si la presa cae, la marca salta al más cercano.', 'every three ⚔ hits it marks an enemy: it takes 12% more, hits you 15% weaker and is struck by lightning every so often. If the prey falls, the mark jumps to the nearest one.']],
    buff: g => ({ atk: tmLerp(0.165, 0.465, g), def: tmLerp(0.12, 0.29, g), hp: tmLerp(0.47, 0.745, g), spd: 0.08 }), armor: 0.28,
    punch: 1.38,
    techs: [
      { n: ['Rastro eléctrico', 'Electric trail'], ico: 'rastro', cd: 9, mp: 0.09, m: 2.3, sim: { k: 'nova', hits: 2.6 }, run: c => c.extra('nu_fu_rastro') },
      { n: ['Rugido de tormenta', 'Storm roar'], ico: 'rugido', cd: 9, mp: 0.09, m: 2.35, sim: { k: 'proj', hits: 2.8 }, run: c => c.extra('nu_fu_rugido') },
      { n: ['Cacería relámpago', 'Lightning hunt'], ico: 'caza', cd: 8, mp: 0.08, m: 2.05, sim: { k: 'flurry', hits: 3 }, run: c => c.extra('nu_fu_caza') },
      { n: ['Tormenta viva', 'Living storm'], ico: 'tormenta', cd: 20, mp: 0.14, m: 0.98, sim: { k: 'nova', hits: 13 }, run: c => c.extra('nu_fu_tormenta') }
    ]
  },
  trifauces: {
    n: ['Trifauces', 'Trimaw'], role: ['Fusión: Duplo + Tragón', 'Fusion: Duplo + Glutton'], gem: ["#0c2214", "#9cf03c"], col: '#8ce020', lv: 510, fus: ['duplo', 'tragon'],
    pas: [['Buche lleno', 'Full gullet'], ['guarda hasta tres bocados: cada uno le quita un 5 % del daño que recibe y es una bala más para escupir. De vez en cuando se come un disparo enemigo y también lo guarda.', 'it stores up to three mouthfuls: each one cuts the damage it takes by 5% and is one more bullet to spit. Now and then it eats an enemy shot and stores that too.']],
    buff: g => ({ atk: tmLerp(0.165, 0.46, g), def: tmLerp(0.13, 0.3, g), hp: tmLerp(0.475, 0.755, g), spd: 0.04 }), armor: 0.29,
    punch: 1.34,
    techs: [
      { n: ['Tres bocas', 'Three mouths'], ico: 'traga', cd: 9, mp: 0.08, m: 1.35, sim: { k: 'nova', hits: 5 }, run: c => c.extra('nu_fu_traga') },
      { n: ['Balas vivas', 'Living bullets'], ico: 'escupe', cd: 8, mp: 0.08, m: 1.55, sim: { k: 'proj', hits: 4 }, run: c => c.extra('nu_fu_escupe') },
      { n: ['Rebote triple', 'Triple bounce'], ico: 'rebote', cd: 10, mp: 0.09, m: 0.78, sim: { k: 'nova', hits: 9 }, run: c => c.extra('nu_fu_rebote') },
      { n: ['Gran banquete', 'Grand feast'], ico: 'banquete', cd: 20, mp: 0.14, m: 6.3, sim: { k: 'nova', hits: 2.15 }, run: c => c.extra('nu_fu_banquete') }
    ]
  },
  argos: {
    n: ['Argos', 'Argus'], role: ['Fusión: Vigía + Titán Astral', 'Fusion: Watcher + Astral Titan'], gem: ["#101638", "#e24a50"], col: '#e8586c', lv: 530, fus: ['vigia', 'astral'],
    pas: [['Cinco guardianes', 'Five guardians'], ['cinco ojos flotan a su lado y disparan solos al enemigo más cercano. Cada 3 segundos destruyen un disparo que se acerca, y recibe un 8 % menos de daño.', 'five eyes float beside it and fire on their own at the nearest enemy. Every 3 seconds they destroy an incoming shot, and it takes 8% less damage.']],
    buff: g => ({ atk: tmLerp(0.165, 0.465, g), def: tmLerp(0.12, 0.28, g), hp: tmLerp(0.47, 0.745, g), spd: 0.03 }), armor: 0.28,
    punch: 1.32,
    techs: [
      { n: ['Ráfaga orbital', 'Orbital burst'], ico: 'orbita', cd: 9, mp: 0.09, m: 0.52, sim: { k: 'nova', hits: 12 }, run: c => c.extra('nu_fu_orbita') },
      { n: ['Ojos centinela', 'Sentinel eyes'], ico: 'guardia', cd: 14, mp: 0.1, m: 0.28, sim: { k: 'proj', hits: 29 }, run: c => c.extra('nu_fu_guardia') },
      { n: ['Pentagrama de luz', 'Pentagram of light'], ico: 'estrella', cd: 11, mp: 0.1, m: 1.05, sim: { k: 'nova', hits: 7 }, run: c => c.extra('nu_fu_estrella') },
      { n: ['La gran mirada', 'The great gaze'], ico: 'parpadeo', cd: 20, mp: 0.14, m: 7.8, sim: { k: 'nova', hits: 1.6 }, run: c => c.extra('nu_fu_parpadeo') }
    ]
  },
  // 8.85: fusión de tres. Ventisca: «la fusión triple A agrégala; sale bloqueada, no se puede conseguir, pero guárdala ahí en fusiones». Ver TM_ADN.cataclismo.pronto.
  cataclismo: {
    n: ['Cataclismo', 'Cataclysm'], role: ['Fusión: Coloso + Ascua + Prisma', 'Fusion: Colossus + Ember + Prism'], gem: ['#2a0610', '#5cc896'], col: '#ff8a3a', lv: 600, fus: ['coloso', 'ascua', 'prisma'], adn: 'pronto',
    pas: [['Tres corazones', 'Three hearts'], ['cuatro brazos, piel de cristal y sangre de lava: aguanta más que las fusiones de dos y sus técnicas queman y aturden a la vez.', 'four arms, crystal skin and lava for blood: it is tougher than two-form fusions and its techniques burn and stun at the same time.']],
    buff: g => ({ atk: tmLerp(0.17, 0.48, g), def: tmLerp(0.13, 0.305, g), hp: tmLerp(0.51, 0.84, g), spd: 0 }), armor: 0.292,   // la más fuerte por ahora: un poco más que Grandote (lo pidió Ventisca)
    punch: 1.6,
    techs: [
      { n: ['Falla ardiente', 'Burning fault'], ico: 'falla', cd: 9, mp: 0.09, m: 1.98, sim: { k: 'nova', hits: 4 }, run: c => c.extra('nu_fu_falla') },
      { n: ['Lluvia de cristal', 'Crystal rain'], ico: 'lluvia3', cd: 10, mp: 0.09, m: 1.25, sim: { k: 'nova', hits: 7 }, run: c => c.extra('nu_fu_lluvia3') },
      { n: ['Cuatro puños', 'Four fists'], ico: 'punos4', cd: 9, mp: 0.08, m: 1.12, sim: { k: 'flurry', hits: 8 }, run: c => c.extra('nu_fu_punos4') },
      { n: ['Fin del mundo', 'End of the world'], ico: 'cata3', cd: 20, mp: 0.14, m: 8.2, sim: { k: 'nova', hits: 2.2 }, run: c => c.extra('nu_fu_cata3') }
    ]
  },
  // 8.70: el gigante. Ventisca: «llámalo Grandote… que esté bloqueado aún… top 1 en daño y vida de momento… mucho más grande que un edificio de Bellwood»
  grandote: {
    n: ['Grandote', 'Hugeling'], role: ['Más grande que un edificio', 'Bigger than a building'], gem: ['#3a0a10', '#f4f6ff'], col: '#e83a44', adn: 'mision',
    pas: [['Demasiado grande', 'Too big'], ['nada lo empuja, lo frena ni lo aturde, y sus pasos hacen temblar el suelo y dañan a los que tiene a los pies.', 'nothing pushes, slows or stuns it, and its steps shake the ground and hurt whoever is at its feet.']],
    buff: g => ({ atk: tmLerp(0.17, 0.48, g), def: tmLerp(0.13, 0.3, g), hp: tmLerp(0.5, 0.82, g), spd: -0.06 }), armor: 0.29,
    punch: 1.4,
    techs: [
      { n: ['Agarrar y estampar', 'Grab and slam'], ico: 'agarre', cd: 11, mp: 0.09, m: 6.94, sim: { k: 'nova', hits: 1 }, run: c => c.extra('nu_fu_agarre') },
      { n: ['Lluvia de puños', 'Rain of fists'], ico: 'punos', cd: 10, mp: 0.1, m: 1.06, sim: { k: 'flurry', hits: 8 }, run: c => c.extra('nu_fu_punos') },
      { n: ['Rayo cósmico', 'Cosmic ray'], ico: 'rayo', cd: 13, mp: 0.11, m: 1.46, sim: { k: 'nova', hits: 6 }, run: c => c.extra('nu_fu_rayo') },
      { n: ['Embestida', 'Charge'], ico: 'embestida', cd: 11, mp: 0.1, m: 3.81, sim: { k: 'dash', hits: 2 }, run: c => c.extra('nu_fu_embestida') }
    ]
  },
  // 8.87: la forma propia del Brazalete Génesis. Ventisca: «en el génesis solo que aparezca esa forma, las otras no; las fusiones sí; y debe ser algo más fuerte que las fusiones». Ver …_zz_v887_zarza.js (genPuede).
  zarza: {
    n: ['Zarza', 'Firethorn'], role: ['Fuego y gas del pantano', 'Fire and swamp gas'], gem: ['#3c4c1a', '#ff5a3a'], col: '#a8e452', lv: 700,
    pas: [['Savia ardiente', 'Burning sap'], ['su fuego revienta su propio gas, pega un 15 % más a los enemigos envenenados o atrapados y de día, al aire libre, se cura poco a poco.', 'its fire blows up its own gas, it deals 15% more damage to poisoned or trapped enemies and it slowly heals outdoors in daylight.']],
    buff: g => ({ atk: tmLerp(0.18, 0.5, g), def: tmLerp(0.13, 0.31, g), hp: tmLerp(0.52, 0.86, g), spd: 0.02 }), armor: 0.295,
    punch: 1.65,
    techs: [
      { n: ['Bola de fuego', 'Fireball'], ico: 'bola', cd: 3, mp: 0.035, m: 2.9, sim: { k: 'proj', hits: 1 }, run: c => c.extra('nu_zz_bola') },
      { n: ['Gas del pantano', 'Swamp gas'], ico: 'gas', cd: 10, mp: 0.08, m: 0.5, sim: { k: 'nova', hits: 14 }, run: c => c.extra('nu_zz_gas') },
      { n: ['Enredaderas', 'Creepers'], ico: 'enredaderas', cd: 12, mp: 0.08, m: 4.6, sim: { k: 'nova', hits: 1 }, run: c => c.extra('nu_zz_enredaderas') },
      { n: ['Llamarada doble', 'Double blaze'], ico: 'llamarada', cd: 9, mp: 0.09, m: 1.65, sim: { k: 'flurry', hits: 5 }, run: c => c.extra('nu_zz_llamarada') },
      { n: ['Vainas explosivas', 'Exploding pods'], ico: 'vainas', cd: 10, mp: 0.09, m: 2.9, sim: { k: 'proj', hits: 3 }, run: c => c.extra('nu_zz_vainas') },
      { n: ['Renacer', 'Rebirth'], ico: 'renacer', cd: 20, mp: 0.12, m: 3.4, sim: { k: 'nova', hits: 1, shield: 16, dur: 5 }, run: c => c.extra('nu_zz_renacer') }
    ]
  },
  // 8.88: segunda forma del Génesis, igual de fuerte que Zarza contando lo que pegan sus copias. Ver …_zz_v888_coro.js.
  coro: {
    n: ['Coro', 'Chorus'], role: ['Ondas de sonido y copias', 'Sound waves and copies'], gem: ['#8a939c', '#a4ec3c'], col: '#a4ec3c', lv: 700,
    pas: [['Una voz, muchos cuerpos', 'One voice, many bodies'], ['sus copias no se van: pelean a tu lado, repiten tus técnicas, se llevan parte de cada golpe y vuelven si caen. Si te fueran a matar, sigues en una de ellas (cada 90 s).', 'its copies never leave: they fight by your side, repeat your techniques, take part of every hit and come back if they fall. If you would be killed, you live on in one of them (every 90 s).']],
    buff: g => ({ atk: tmLerp(0.18, 0.5, g), def: tmLerp(0.13, 0.31, g), hp: tmLerp(0.52, 0.86, g), spd: 0.02 }), armor: 0.295,
    punch: 1.3,
    techs: [
      { n: ['Grito sónico', 'Sonic scream'], ico: 'grito', cd: 3, mp: 0.035, m: 0.85, sim: { k: 'flurry', hits: 3 }, run: c => c.extra('nu_cr8_grito') },
      { n: ['Multiplicarse', 'Multiply'], ico: 'multiplica', cd: 14, mp: 0.08, m: 2.8, sim: { k: 'nova', hits: 1 }, run: c => c.extra('nu_cr8_multiplica') },
      { n: ['¡A coro!', 'In chorus!'], ico: 'coro', cd: 10, mp: 0.09, m: 1.75, sim: { k: 'nova', hits: 4 }, run: c => c.extra('nu_cr8_coro') },
      { n: ['Muro de sonido', 'Wall of sound'], ico: 'muro', cd: 18, mp: 0.1, m: 0.5, sim: { k: 'nova', hits: 8, shield: 12, dur: 5 }, run: c => c.extra('nu_cr8_muro') },
      { n: ['Cambio de voz', 'Voice swap'], ico: 'cambio', cd: 8, mp: 0.06, m: 4.2, sim: { k: 'nova', hits: 1 }, run: c => c.extra('nu_cr8_cambio') },
      { n: ['Resonancia', 'Resonance'], ico: 'resonancia', cd: 11, mp: 0.09, m: 2.3, sim: { k: 'nova', hits: 3 }, run: c => c.extra('nu_cr8_resonancia') }
    ]
  },
  // 8.90: tercera forma del Génesis y la más fuerte. «Crece, golpes fuertes, lanza tanques… la más fuerte actual». Ver …_zz_v890_gigarrex.js.
  gigarrex: {
    n: ['Gigarrex', 'Gigarrex'], role: ['Gigante que crece', 'Growing giant'], gem: ['#8e6032', '#faf0cc'], col: '#e0a050', lv: 700,
    pas: [['Piel de cantera', 'Quarry hide'], ['cada golpe que recibe lo hace crecer, hasta 4 veces. Por cada una pega un 4 % más y aguanta un 4 % más, llega más lejos y sus púas devuelven daño. Si nadie le pega, encoge poco a poco.', 'every hit it takes makes it grow, up to 4 times. Each time it deals 4% more damage and resists 4% more, reaches further, and its spikes hit back. If nobody hits it, it slowly shrinks.']],
    buff: g => ({ atk: tmLerp(0.18, 0.5, g), def: tmLerp(0.16, 0.38, g), hp: tmLerp(0.64, 1.06, g), spd: -0.04 }), armor: 0.32,
    punch: 1.95,
    techs: [
      { n: ['Puños de cantera', 'Quarry fists'], ico: 'punos', cd: 3, mp: 0.035, m: 2, sim: { k: 'flurry', hits: 2 }, run: c => c.extra('nu_gg9_punos') },
      { n: ['Crecer', 'Grow'], ico: 'crecer', cd: 20, mp: 0.09, m: 3.6, sim: { k: 'nova', hits: 1, shield: 18, dur: 6 }, run: c => c.extra('nu_gg9_crecer') },
      { n: ['¡Tanque va!', 'Tank toss!'], ico: 'tanque', cd: 10, mp: 0.1, m: 9.6, sim: { k: 'proj', hits: 1 }, run: c => c.extra('nu_gg9_tanque') },
      { n: ['Terremoto', 'Earthquake'], ico: 'terremoto', cd: 9, mp: 0.08, m: 6.3, sim: { k: 'nova', hits: 1 }, run: c => c.extra('nu_gg9_terremoto') },
      { n: ['Palmada de trueno', 'Thunderclap'], ico: 'palmada', cd: 11, mp: 0.08, m: 5.2, sim: { k: 'nova', hits: 1 }, run: c => c.extra('nu_gg9_palmada') },
      { n: ['Lluvia de púas', 'Spike rain'], ico: 'puas', cd: 10, mp: 0.09, m: 2.4, sim: { k: 'proj', hits: 4 }, run: c => c.extra('nu_gg9_puas') },
      { n: ['Caída del coloso', 'Titan drop'], ico: 'caida', cd: 22, mp: 0.14, m: 17, sim: { k: 'nova', hits: 1 }, run: c => c.extra('nu_gg9_caida') }
    ]
  },
  // 8.91: cuarta y quinta formas del Génesis, con la fuerza de Zarza y Coro. Ver …_zz_v891_simiarana.js y …_zz_v891_cromalux.js.
  simiarana: {
    n: ['Simiaraña', 'Spidermunk'], role: ['Redes y agilidad', 'Webs and agility'], gem: ['#2c3a9c', '#a4e83c'], col: '#6c8ee0', lv: 700,
    pas: [['Cuatro ojos', 'Four eyes'], ['cada 6 segundos ve venir un golpe: lo esquiva entero, salta hacia atrás y deja pegado a quien le atacó.', 'every 6 seconds it sees a hit coming: it dodges it completely, leaps back and leaves the attacker stuck.']],
    buff: g => ({ atk: tmLerp(0.18, 0.5, g), def: tmLerp(0.13, 0.31, g), hp: tmLerp(0.52, 0.86, g), spd: 0.06 }), armor: 0.295,
    punch: 1.6,
    techs: [
      { n: ['Cuatro zarpas', 'Four claws'], ico: 'zarpas', cd: 3, mp: 0.035, m: 0.95, sim: { k: 'flurry', hits: 4 }, run: c => c.extra('nu_smn_zarpas') },
      { n: ['Red pegajosa', 'Sticky web'], ico: 'red', cd: 8, mp: 0.06, m: 3.6, sim: { k: 'proj', hits: 1 }, run: c => c.extra('nu_smn_red') },
      { n: ['Balanceo', 'Swing'], ico: 'balanceo', cd: 8, mp: 0.07, m: 3.4, sim: { k: 'dash', hits: 2 }, run: c => c.extra('nu_smn_balanceo') },
      { n: ['Capullo', 'Cocoon'], ico: 'capullo', cd: 10, mp: 0.09, m: 2.9, sim: { k: 'nova', hits: 3 }, run: c => c.extra('nu_smn_capullo') },
      { n: ['Telaraña gigante', 'Giant web'], ico: 'tela', cd: 13, mp: 0.09, m: 0.75, sim: { k: 'nova', hits: 12 }, run: c => c.extra('nu_smn_tela') },
      { n: ['Danza de la araña', 'Spider dance'], ico: 'danza', cd: 18, mp: 0.13, m: 2.5, sim: { k: 'flurry', hits: 6 }, run: c => c.extra('nu_smn_danza') }
    ]
  },
  cromalux: {
    n: ['Cromalux', 'Chromalux'], role: ['Cristal que come luz', 'Light-eating crystal'], gem: ['#3f376e', '#ff5ad8'], col: '#ff78c8', lv: 700,
    pas: [['Siete colores', 'Seven colors'], ['cada golpe que da enciende un color sobre su cabeza. Con los siete, el siguiente Rayo arcoíris pega el doble.', 'every hit it lands lights up a color above its head. With all seven, the next Rainbow beam deals double damage.']],
    buff: g => ({ atk: tmLerp(0.18, 0.5, g), def: tmLerp(0.13, 0.31, g), hp: tmLerp(0.52, 0.86, g), spd: 0.02 }), armor: 0.295,
    punch: 1.65,
    techs: [
      { n: ['Puños de cristal', 'Crystal fists'], ico: 'punos', cd: 3, mp: 0.035, m: 1.7, sim: { k: 'flurry', hits: 2 }, run: c => c.extra('nu_cmx_punos') },
      { n: ['Rayo arcoíris', 'Rainbow beam'], ico: 'rayo', cd: 8, mp: 0.08, m: 1.15, sim: { k: 'flurry', hits: 6 }, run: c => c.extra('nu_cmx_rayo') },
      { n: ['Absorber', 'Absorb'], ico: 'absorbe', cd: 16, mp: 0.08, m: 0.5, sim: { k: 'nova', hits: 8, shield: 12, dur: 5 }, run: c => c.extra('nu_cmx_absorbe') },
      { n: ['Estallido de siete colores', 'Seven-color burst'], ico: 'estallido', cd: 10, mp: 0.09, m: 2.1, sim: { k: 'nova', hits: 3 }, run: c => c.extra('nu_cmx_estallido') },
      { n: ['Jardín de cristal', 'Crystal garden'], ico: 'cristales', cd: 9, mp: 0.08, m: 4.6, sim: { k: 'nova', hits: 1 }, run: c => c.extra('nu_cmx_cristales') },
      { n: ['Mundo gris', 'Gray world'], ico: 'gris', cd: 20, mp: 0.14, m: 2.3, sim: { k: 'flurry', hits: 7 }, run: c => c.extra('nu_cmx_gris') }
    ]
  },
  // 8.92: sexta y séptima formas del Génesis, desde el Omninivel 10 (lv 710 = 700 + 10). Ver …_zz_v892_boreal.js y …_zz_v892_plasmo.js.
  boreal: {
    n: ['Boreal', 'Borealis'], role: ['Hielo e intangibilidad', 'Ice and intangibility'], gem: ['#0a3a5c', '#7ad8ff'], col: '#58c8ff', lv: 710,
    pas: [['Frío de polilla', 'Moth chill'], ['el tercer golpe seguido congela al enemigo. Mientras eres intangible, basta con uno.', 'the third hit in a row freezes the enemy. While you are intangible, one is enough.']],
    buff: g => ({ atk: tmLerp(0.18, 0.5, g), def: tmLerp(0.13, 0.31, g), hp: tmLerp(0.52, 0.86, g), spd: 0.05 }), armor: 0.295,
    punch: 1.6,
    techs: [
      { n: ['Garras heladas', 'Frost claws'], ico: 'garras', cd: 3, mp: 0.035, m: 1.4, sim: { k: 'flurry', hits: 3 }, run: c => c.extra('nu_bor_garras') },
      { n: ['Aliento de hielo', 'Ice breath'], ico: 'aliento', cd: 8, mp: 0.08, m: 1.3, sim: { k: 'flurry', hits: 6 }, run: c => c.extra('nu_bor_aliento') },
      { n: ['Ventisca', 'Blizzard'], ico: 'ventisca', cd: 9, mp: 0.08, m: 2.3, sim: { k: 'nova', hits: 4 }, run: c => c.extra('nu_bor_ventisca') },
      { n: ['Paso fantasma', 'Ghost step'], ico: 'paso', cd: 9, mp: 0.07, m: 4, sim: { k: 'dash', hits: 2 }, run: c => c.extra('nu_bor_paso') },
      { n: ['Intangibilidad', 'Intangibility'], ico: 'intang', cd: 20, mp: 0.1, m: 1.5, sim: { k: 'buff', hits: 2, shield: 12, crit: 0, defP: 20, atkP: 0, dur: 5 }, run: c => c.extra('nu_bor_intang') },
      { n: ['Lluvia de carámbanos', 'Icicle rain'], ico: 'lluvia', cd: 11, mp: 0.09, m: 1.65, sim: { k: 'flurry', hits: 7 }, run: c => c.extra('nu_bor_caram') },
      { n: ['Noche polar', 'Polar night'], ico: 'noche', cd: 30, mp: 0.18, m: 2.7, sim: { k: 'nova', hits: 9, shield: 10, dur: 5 }, run: c => c.extra('nu_bor_noche') }
    ]
  },
  plasmo: {
    n: ['Plasmo', 'Plasmo'], role: ['Baba y platillo volador', 'Slime and flying saucer'], gem: ['#1a7a24', '#b8f04a'], col: '#8ce02a', lv: 710,
    pas: [['Cuerpo de baba', 'Slime body'], ['uno de cada cuatro golpes te atraviesa sin hacerte nada y te cura un poco.', 'one in every four hits goes right through you without hurting and heals you a little.']],
    buff: g => ({ atk: tmLerp(0.18, 0.5, g), def: tmLerp(0.13, 0.31, g), hp: tmLerp(0.52, 0.86, g), spd: 0.02 }), armor: 0.295,
    punch: 1.65,
    techs: [
      { n: ['Brazos elásticos', 'Stretchy arms'], ico: 'brazos', cd: 3, mp: 0.035, m: 2, sim: { k: 'flurry', hits: 2 }, run: c => c.extra('nu_pls_brazos') },
      { n: ['Chorro ácido', 'Acid jet'], ico: 'acido', cd: 8, mp: 0.08, m: 1.1, sim: { k: 'flurry', hits: 8 }, run: c => c.extra('nu_pls_acido') },
      { n: ['Charco vivo', 'Living puddle'], ico: 'charco', cd: 10, mp: 0.08, m: 3.9, sim: { k: 'dash', hits: 2 }, run: c => c.extra('nu_pls_charco') },
      { n: ['Platillo volador', 'Flying saucer'], ico: 'disco', cd: 12, mp: 0.1, m: 1.7, sim: { k: 'nova', hits: 6 }, run: c => c.extra('nu_pls_disco') },
      { n: ['Burbujas', 'Bubbles'], ico: 'burbuja', cd: 11, mp: 0.09, m: 2.9, sim: { k: 'nova', hits: 3 }, run: c => c.extra('nu_pls_burbuja') },
      { n: ['Marea verde', 'Green tide'], ico: 'marea', cd: 30, mp: 0.18, m: 1.5, sim: { k: 'nova', hits: 11 }, run: c => c.extra('nu_pls_marea') }
    ]
  }
};
// técnicas de ahora mismo: { k: prefijo de sus recargas, t: técnicas } (Circuito las cambia en modo tanque)
function tmSet(P, form) { return { k: form, t: TM_FORMS[form].techs, sig: form }; }
// recarga de la casilla i: va con la técnica (S.ix), así que cambiarla de sitio no la reinicia (8.52)
const tmKey = (S, i) => 'tm_' + S.k + '_' + (S.ix && i >= 0 ? S.ix[i] : i);
const TM_FORM_IDS = Object.keys(TM_FORMS);
// adn: la forma se consigue juntando ADN (…_zz_v846c_adn.js), no por nivel
// 8.92: nivel con el Omninivel sumado (700 + n) y cómo se escribe
const tmNv = P => (P?.lv || 1) + (P && P.lv >= MAXLV && P.omni ? clamp(P.omni.n | 0, 0, 1300) : 0), tmNvT = (lv, pide) => lv > MAXLV ? (pide ? L2('Necesitas el Omninivel', 'You need Omnilevel') : L2('Omninivel', 'Omnilevel')) + ' ' + (lv - MAXLV) : (pide ? L2('Necesitas nivel', 'You need level') : L2('Nivel', 'Level')) + ' ' + (lv || 1);
const tmLocked = (P, k) => (tmNv(P) < (TM_FORMS[k]?.lv || 1) && !(k === 'duplo' && P?.tmAdn?.duplo)) || (!!TM_FORMS[k]?.adn && !P?.tmAdn?.[k]) || (TM_FORMS[k]?.fus || []).some(q => tmLocked(P, q));   // una fusión pide sus dos formas (8.70)
function tmArmorSum(P) {
  let def = 0, hp = 0;
  for (const s of TM_ARMOR) { const e = P.equip?.[s], it = e && ITEMS[e.id]; if (!it) continue; const k = 1 + 0.08 * (e.up || 0); def += (it.def || 0) * k; hp += (it.hpB || 0) * k; }
  return { def, hp };
}
hookAfter('calcStats', (S, P) => {
  if (!tmActive(P) || !S) return;
  const F = tmForm(P), b = F.buff(tmGrowth(P)), ar = tmArmorSum(P);
  S.atk = Math.round(S.atk * (1 + b.atk));
  S.def = Math.round(S.def * (1 + b.def) + ar.def * F.armor);
  S.maxhp = Math.round(S.maxhp * (1 + b.hp) + ar.hp * F.armor);
  if (b.spd) S.spd *= 1 + b.spd;
  if (b.aspd) S.aspd /= 1 + b.aspd;
  if (b.crit) S.crit = Math.min(65, S.crit + b.crit);
  S.power = Math.round(S.atk * 2 + S.def * 1.5 + S.maxhp / 10);
  if (P.hp > S.maxhp) P.hp = S.maxhp;
});

// ---------- looks: original designs on the player's own body ----------
const TM_PAL = {
  // Way Big reference palette: white/red body, black accents and green eyes.
  astral: { skin: pal(['#89989d', '#bec8ca', '#e7eded', '#ffffff']), hair: pal(['#761421', '#b91f30', '#de3442', '#ff7880']), eyes: 'verde',
    m: P5(['#78878d', '#aab8bd', '#d0dadd', '#edf1f0', '#ffffff']), s: P5(['#67131f', '#9e1b2a', '#cc2938', '#ee4c57', '#ff969c']),
    dark: P5(['#080b0d', '#14191c', '#242b2f', '#3d474c', '#626e75']) }
};
function tmLook(P, form) {
  const app = normApp(P.app), stage = tmStage(P), C5 = TM_PAL[form];
  const L = { ...heroLook(P.cls, app, {}, {}) };
  L.skin = C5.skin; L.hair = C5.hair; L.hair2 = null; L.eyes = C5.eyes;
  L.head = null; L.mask = null; L.scarf = null; L.back = null;
  L.weapon = { k: 'none', tier: 1 };
  if (form === 'astral') {
    // Titán Astral (draft): cosmic giant, bald with a floating crown of light; drawn 2× in the world.
    L.hs = { ...L.hs, cap: 'bald', bang: 'none', tail: null, back: 0, side: 0, r8HD: null, r8Base: null };
    L.top = { k: 'plate', m: C5.m, s: C5.s, t: 12 + stage }; L.bot = { k: 'greaves', m: C5.m, s: C5.s }; L.feet = { k: 'sabatons', m: C5.dark };
    L.back = { k: 'cape', o: C5.dark, i: C5.s, tr: C5.m };
  }
  L.tmDevice = false; L.tmForm = form; L.tmStage = stage; L.mirror = false;
  return L;
}
function tmOpaque(p, x, y) { return x >= 0 && y >= 0 && x < p.w && y < p.h && (p.d[y * p.w + x] >>> 24) > 0; }
// Keep legacy gold armour ornaments inside Astral's red/white/black palette.
function tmAstralPalette(p) {
  for(let i=0;i<p.d.length;i++){
    const c=p.d[i],r=uR(c),g=uG(c),b=uB(c);
    if(uA(c)&&r>90&&g>50&&r>g*1.03&&g>b*1.25){
      const v=TM_PAL.astral.s[clamp(Math.round((r+g)/100)-1,0,4)];
      p.d[i]=rgbU(uR(v),uG(v),uB(v),uA(c));
    }
  }
}
hookAfter('hdOrn',(_,q,p,L)=>{if(L.tmForm==='astral')tmAstralPalette(q);});
function tmDrawAstral(p, A, fr) {
  tmAstralPalette(p);
  // Stars twinkling on the skin and armour, and a floating crown of light above the head.
  const star = [C('#f2f5f3'), C('#ffffff'), C('#9ce85d')], gold = C('#d72d39'), glow = C('#f4f7f5');
  for (let i = 0; i < 9; i++) { const x = Math.round(A.tx0 - 2 + tmHash(i, 11) * (A.tw + 4)), y = Math.round(A.hy - 4 + tmHash(11, i) * (A.base - A.hy));
    if (tmOpaque(p, x, y) && tmHash(i, fr) > 0.35) p.set(x, y, star[i % 3]); }
  const hx = Math.round(A.hx); let top = -1; for (let y = 0; y < A.torsoTop; y++) if (tmOpaque(p, hx, y)) { top = y; break; } if (top < 4) return;
  const cy = top - 3 - ((A.f || 0) % 2), w = A.side ? 3 : 5;
  for (let dx = -w; dx <= w; dx++) p.set(hx + dx, cy, Math.abs(dx) === w ? gold : glow);
  for (const dx of A.side ? [-2, 0, 2] : [-4, -2, 0, 2, 4]) p.set(hx + dx, cy - 1 - (dx === 0 ? 1 : 0), gold);
}
hookAround('drawHero', (next, p, L, ...a) => {
  if (!L.tmForm) return next(p, L, ...a);
  if (!p.t) p.t = new Uint8Array(p.w * p.h);
  const r = next(p, L, ...a), A = p.meta; if (!A) return r;
  const fr = (HERO_ANIMS.indexOf(A.anim) + 1) * 7 + (A.f || 0), tg = p.tg;
  p.tg = 3;
  if (L.tmForm === 'astral') tmDrawAstral(p, A, fr);
  p.tg = tg;
  return r;
});
function tmAtlas(P = G.P) {
  const form = tmFormId(P);
  const app = normApp(P.app), stage = tmStage(P);
  return getAtlas('tm:' + form + ':' + heroKey(P.cls, app, {}, {}, 0) + ':' + stage, () => buildHeroAtlas(tmLook(P, form)));
}
hookAround('playerAtlas', (next, P) => tmActive(P) ? tmAtlas(P) : next(P));

// ---------- transform / revert ----------
function tmClearBuffs(P) { for (const b of (P.buffs || []).slice()) if (/^tm_/.test(b.id)) removeBuff(P, b.id); }
function tmApply(P, on, form) {
  const hp = P.hp / Math.max(1, P.S.maxhp);
  tmClearBuffs(P);
  if (form) P.app.tmForm = form;
  P.tmFire = on;
  calcStats(P); P.hp = Math.max(1, Math.min(P.S.maxhp, Math.round(P.S.maxhp * hp)));
  refreshLook(); if (typeof markDirty === 'function') markDirty();
  uiDirty.hud = true;
}
function tmToggle(P, form) {
  if (!P || P.cls !== 'transmutador' || P.dead || P.tmIni === 1) return;
  if (P.tmFire && !form) { // going back to human form is never blocked
    tmApply(P, false);
    burst(P.x, P.y - 10, 14, { sp: 50, up: 25, life: 0.4, c: ['#5a5a5a', '#a0a0a0', '#ffffff'] }); sfx('buff'); return;
  }
  if (!P.tmFire && (P.job || P.fishing || P.busy > 0 || P.dawnHelm)) return;
  let k = TM_FORMS[form] ? form : tmFormId(P);
  if (tmLocked(P, k)) { if (form) { toast('🔒 ' + tmFormName(k) + ' · ' + (TM_FORMS[k].adn ? tmAdnTxt(k) : tmNvT(TM_FORMS[k].lv)), 'warn'); return; } k = 'ascua'; }
  tmApply(P, true, k);
  addFx({ type: 'tmpillar', x: P.x, y: P.y, dur: 0.6, light: 70, col: TM_FORMS[k].col });
  burst(P.x, P.y - 10, 26, { sp: 80, up: 60, g: -20, life: 0.6, c: [TM_FORMS[k].gem[0], TM_FORMS[k].col, TM_FORMS[k].gem[1]] });
  toast(L2('Forma ' + tmStageName(P), tmStageName(P) + ' form'));
  sfx(k === 'ascua' ? 'fire' : 'buff');
}
hookAfter('playerDie', () => { if (tmActive(G.P)) tmApply(G.P, false); });

// ---------- combat ----------
// Techniques gain mastery with the level (as other classes rank up their skills): ×1 at level 1 → ×TM_MASTERY at MAXLV.
const TM_MASTERY = [2.6, 1.8];   // [techniques, punch]
function tmMastery(P, tech) { return 1 + ((tech ? TM_MASTERY[0] : TM_MASTERY[1]) - 1) * tmGrowth(P); }
// 8.76: Tragón, Momia y Vigía se habían quedado atrás contra los jefes de nivel 600-700; en duelos no cambia nada (TM_PVP_FORM baja lo mismo)
const TM_FUERZA = { tragon: 1.2, momia: 1.2, vigia: 1.2, duplo: 1.1 };
function tmDamage(P, m, tech) { return (P.S.atk * 0.9 + P.lv * 0.65) * m * (TM_FUERZA[tmFormId(P)] || 1) * tmMastery(P, tech) * (tech ? 1 + P.S.skillP / 100 : 1); }
// techniques of the baked forms: each module takes its own with hookBefore('tmExtraAttack')
function tmExtraAttack(c, name) { }
function tmAttack(P, i) {
  if (i < 0 && tmjBasico(P)) return;
  if (P.dead || P.job || P.fishing || P.busy > 0 || P.dawnHelm) return;
  const formId = tmFormId(P), F = TM_FORMS[formId], S_ = tmSet(P, formId), tech = S_.t[i], key = tmKey(S_, i); if (i >= 0 && !tech) return;   // casilla vacía
  if (tech) {
    const cost = tmCost(P, tech);
    if (P.cds[key] > 0 || P.mp < cost) return;
    P.cds[key] = tech.cd; P.mp -= cost;
  } else { if (P.atkCd > 0) return; P.atkCd = P.S.aspd; }
  const stage = tmStage(P), grow = 1 + stage * 0.12;
  const target = nearestMob(P.x, P.y, i < 0 ? 48 : 170);
  if (target) P.dir = dirFromVec(target.x - P.x, target.y - P.y);
  const [dx, dy] = DIRV[P.dir], angle = Math.atan2(dy, dx), map = G.map;
  // S.atk already carries the form buff (calcStats), so every technique and the punch grow with the level.
  const damage = tmDamage(P, tech ? tech.m : F.punch, !!tech);
  const self = tech && tech.m === 0;
  setAnim(P, self || i === 3 ? 'cast' : 'atk');
  P.loopAnim = false; P.busy = 0.3; P.combatT = G.t;
  const later = (s, fn) => delayAct(s, () => { if (G.P === P && G.map === map && !P.dead && tmActive(P) && tmFormId(P) === formId) fn(); });
  const ex = target?.x ?? P.x + dx * 62, ey = target?.y ?? P.y + dy * 62;
  const c = {
    extra: name => tmExtraAttack({ P, dx, dy, angle, damage, later, ex, ey, grow }, name),
    // Titán Astral (giant: longer reach)
    astralStomp: () => later(0.18, () => { const r = 52 * grow; hitCircle(P.x, P.y, r, damage, { stun: 0.6, kb: 40 }); addFx({ type: 'tmslam', x: P.x, y: P.y, r, dur: 0.6, light: 90 }); addFx({ type: 'tmsupernova', x: P.x, y: P.y, r: r * 0.8, dur: 0.4, small: 1 }); G.shake = Math.max(G.shake || 0, 4); }),
    astralBeam: () => later(0.2, () => { const len = 150 + stage * 15, x0 = P.x, y0 = P.y - 40;
      for (let j = 1; j <= 6; j++) { const t = j / 6; hitCircle(x0 + dx * len * t, P.y + dy * len * t, 18 * grow, damage / 3, {}); }
      addFx({ type: 'tmbeam', x: x0, y: y0, x2: x0 + dx * len, y2: P.y + dy * len - 6, dur: 0.45, light: 100 }); }),
    astralRain: () => [[0, 0], [-26, 12], [24, -10], [-12, -22], [18, 20]].slice(0, 3 + Math.min(2, stage)).forEach(([ox, oy], j) => {
      later(0.1 + j * 0.12, () => addFx({ type: 'tmmeteor', x: ex + ox, y: ey + oy, dur: 0.32, s: grow, pal: ['#5a4cc0', '#8a7ee6', '#fff6c0', '#ffffff'] }));
      later(0.42 + j * 0.12, () => { hitCircle(ex + ox, ey + oy, 24 * grow, damage, {}); addFx({ type: 'tmsupernova', x: ex + ox, y: ey + oy, r: 22 * grow, dur: 0.4, small: 1 }); }); }),
    astralNova: () => later(0.25, () => { const r = 75 * grow; hitCircle(P.x, P.y, r, damage, { kb: 60 }); addFx({ type: 'tmsupernova', x: P.x, y: P.y - 10, r, dur: 0.8, light: 160 }); G.shake = Math.max(G.shake || 0, 5); }),
  };
  if (tech) tech.run(c);
  else later(0.06, () => {
    const r = 29;
    hitArc(P.x, P.y, angle, r, 1.7, damage, {});
    addFx({ type: 'tmswipe', x: P.x, y: P.y - 9, ang: angle, r: 22, dur: 0.22, flip: (P._tmSw = !P._tmSw), pal: F.swipe });
  });
  sfx(formId === 'ascua' ? 'fire' : 'hit');
}
hookBefore('basicAttack', () => { if (tmActive(G.P)) { tmAttack(G.P, -1); return HOOK_SKIP; } });
hookBefore('useSkill', slot => { if (tmActive(G.P)) { const id=G.P.slots?.[slot]; if(SK[id]?.fruit && DFS[G.P.fruit]?.includes(id)) return; tmAttack(G.P, slot); return HOOK_SKIP; } });

// pvp.py: SK-like rotation of a form, so tools/dev/pvp.py can weigh the Transmutador with the other classes.
function tmPvpSim(P, S, form, set) {   // set: qué técnicas lleva (sin él, las de siempre)
  const F = TM_FORMS[form], T = set ? set.map(i => tmTodas(form)[i]) : F.techs, base = (S.atk * 0.9 + P.lv * 0.65) / Math.max(1, S.atk), tb = base * tmMastery(P, true) * (1 + (S.skillP || 0) / 100);
  return { basic: F.punch * base * tmMastery(P, false), acts: T.map((t, i) => ({ id: 'tm_' + form + '_' + i, type: 'act', cd: t.cd, mp: Math.ceil(S.maxmp * t.mp * 0.3),
    eff: { k: t.sim.k, hits: t.sim.hits, dur: t.sim.dur || 0, p: t.sim.shield || 0 },
    sim: { m: Math.round(t.m * tb * 100), atkP: t.sim.atkP || 0, aspdP: t.sim.aspdP || 0, crit: t.sim.crit || 0, defP: t.sim.defP || 0, p: t.sim.shield || 0 } })) };
}

// ---------- VFX (separate layer from the sprite) ----------
const TM_FIREC = ['#ff3d10', '#ff7a1a', '#ffb52e', '#fff2a6'];
function tmRGB(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function tmGlow(x, y, r, a, col) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(1, r)), [cr, cg, cb] = col ? tmRGB(col) : [255, 110, 30];
  g.addColorStop(0, `rgba(255,236,180,${a})`); g.addColorStop(0.45, `rgba(${cr},${cg},${cb},${a * 0.55})`); g.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function tmTongue(x, y, h, w, col) {
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x - w * 0.6, y - h * 0.55, x, y - h); ctx.quadraticCurveTo(x + w * 0.6, y - h * 0.55, x + w, y); ctx.closePath(); ctx.fill();
}
hookAround('drawFx', (next, f, cx, cy) => {
  if (!f.type || f.type.slice(0, 2) !== 'tm') return next(f, cx, cy);
  const x = f.x - cx, y = f.y - cy, k = clamp(f.t / f.dur, 0, 1), fade = 1 - k, pal = f.pal || ['#ff3d10', '#ffb52e', '#fff2a6'];
  ctx.save();
  switch (f.type) {
    case 'tmswipe': {
      ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      const sweep = 1.8, a0 = f.ang - sweep / 2, prog = Math.min(1, k * 2.4), dir = f.flip ? -1 : 1, s = dir > 0 ? a0 : a0 + sweep, e = s + dir * sweep * prog;
      [[5, pal[0], 0.55], [3, pal[1], 0.8], [1.4, pal[2], 1]].forEach(([w, col, a]) => { ctx.strokeStyle = col; ctx.globalAlpha = a * fade; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(x, y, f.r, Math.min(s, e), Math.max(s, e)); ctx.stroke(); });
      ctx.globalAlpha = 1; tmGlow(x + Math.cos(f.ang) * f.r, y + Math.sin(f.ang) * f.r * 0.8, 10, 0.5 * fade, pal[1]);
      break;
    }
    case 'tmmeteor': {
      const sc = f.s || 1, hgt = 110 * (1 - k), mx = x - hgt * 0.45, my = y - hgt;
      ctx.fillStyle = `rgba(0,0,0,${0.25 * k})`; ctx.beginPath(); ctx.ellipse(x, y, 6 * sc * k + 2, 3 * sc * k + 1, 0, 0, 7); ctx.fill();
      ctx.globalCompositeOperation = 'lighter';
      const MC = f.pal || TM_FIREC; for (let j = 8; j >= 0; j--) { ctx.globalAlpha = 1 - j * 0.1; ctx.fillStyle = MC[j > 5 ? 0 : j > 2 ? 1 : 2]; ctx.beginPath(); ctx.arc(mx - j * 2.4 * sc, my - j * 2.7 * sc, (5 - j * 0.45) * sc, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1; tmGlow(mx, my, 14 * sc, 0.6);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#3a2420'; ctx.beginPath(); ctx.arc(mx, my, 3.2 * sc, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffdf7a'; ctx.fillRect(Math.round(mx - 1), Math.round(my - 1), 2, 1);
      break;
    }
    case 'tmpillar': {
      ctx.globalCompositeOperation = 'lighter';
      const [cr, cg, cb] = tmRGB(f.col || '#ff7a1a'), w = 14 * fade + 2, g = ctx.createLinearGradient(x, y - 70, x, y);
      g.addColorStop(0, `rgba(${cr},${cg},${cb},0)`); g.addColorStop(0.6, `rgba(${cr},${cg},${cb},${0.6 * fade})`); g.addColorStop(1, `rgba(255,245,210,${0.9 * fade})`);
      ctx.fillStyle = g; ctx.fillRect(x - w / 2, y - 70, w, 70);
      for (let j = 0; j < 9; j++) tmTongue(x + (j - 4) * 3, y, (10 + tmHash(j, (f.t * 24) | 0) * 18) * fade, 2.4, f.col || TM_FIREC[j % 2 ? 1 : 2]);
      break;
    }
    case 'tmslam': {
      const r = f.r * (0.4 + 0.6 * Math.min(1, k * 2));
      ctx.fillStyle = `rgba(30,24,18,${0.4 * fade})`; ctx.beginPath(); ctx.ellipse(x, y, f.r * 0.7, f.r * 0.38, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = `rgba(20,14,10,${0.8 * fade})`; ctx.lineWidth = 1.5;
      for (let j = 0; j < 9; j++) { const a = j / 9 * Math.PI * 2, l = f.r * (0.6 + tmHash(j, 2) * 0.5); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a + 0.2) * l * 0.5, y + Math.sin(a + 0.2) * l * 0.28); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l * 0.55); ctx.stroke(); }
      ctx.fillStyle = `rgba(200,190,170,${0.45 * fade})`;
      for (let j = 0; j < 14; j++) { const a = j / 14 * Math.PI * 2; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.55 - 3, 4 + tmHash(j, 1) * 3, 0, 7); ctx.fill(); }
      ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,140,90,${fade})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.55, 0, 0, 7); ctx.stroke();
      break;
    }
    case 'tmbeam': { // beam of light from the crown
      ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      const x2 = f.x2 - cx, y2 = f.y2 - cy, w = Math.sin(Math.min(1, k * 3) * Math.PI * 0.5) * fade;
      [[14, 'rgba(90,76,192,', 0.45], [8, 'rgba(138,126,230,', 0.7], [4, 'rgba(255,246,192,', 0.95], [1.6, 'rgba(255,255,255,', 1]].forEach(([lw, c0, a]) => {
        ctx.strokeStyle = c0 + (a * w) + ')'; ctx.lineWidth = lw * (0.6 + w * 0.4); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke(); });
      tmGlow(x, y, 18, 0.7 * fade, '#ffd85a'); tmGlow(x2, y2, 22, 0.6 * fade, '#8a7ee6');
      for (let j = 0; j < 3; j++) if (Math.random() < 0.5) { const t = Math.random(); part(f.x + (f.x2 - f.x) * t, f.y + 30 + (f.y2 - f.y - 30) * t, { z: 20, vz: 20, life: 0.4, c: '#fff6c0' }); }
      break;
    }
    case 'tmsupernova': { // star burst: white core, violet ring and rays
      ctx.globalCompositeOperation = 'lighter';
      const r = f.r * (0.3 + 0.7 * Math.min(1, k * 1.8));
      tmGlow(x, y, r * 1.1, (f.small ? 0.6 : 0.9) * fade, '#8a7ee6');
      ctx.strokeStyle = `rgba(255,216,90,${fade})`; ctx.lineWidth = f.small ? 2 : 3; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.6, 0, 0, 7); ctx.stroke();
      const n = f.small ? 6 : 12; ctx.strokeStyle = `rgba(255,255,255,${0.8 * fade})`; ctx.lineWidth = 1.5;
      for (let j = 0; j < n; j++) { const a = j / n * Math.PI * 2 + k; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.18); ctx.lineTo(x + Math.cos(a) * r * 1.15, y + Math.sin(a) * r * 0.7); ctx.stroke(); }
      break;
    }
    // Hooks run oldest first: delegate effects introduced by later form modules.
    default: ctx.restore(); return next(f,cx,cy);
  }
  ctx.restore();
});
// Form aura while transformed (drawn over the world, never baked into the sprite).
hookAround('drawEnt', (next, e, cx, cy) => {
  const P = G.P, k = e === P && tmActive(P) && !P.dead ? TM_FORMS[tmFormId(P)].giant : e.tmf && e.anim !== 'dead' ? TM_FORMS[e.tmf].giant : 0;
  if (!k) return next(e, cx, cy);
  const fx = Math.round(P.x - cx), fy = Math.round(P.y - cy);
  ctx.save(); ctx.translate(fx, fy); ctx.scale(k, k); ctx.translate(-fx, -fy);
  try { return next(e, cx, cy); } finally { ctx.restore(); }
});
hookAfter('drawEnt', (_, e, cx, cy) => {
  const P = G.P;
  if (e !== P || !tmActive(P) || P.dead || tmFormId(P) !== 'astral') return;
  const st = tmStage(P), F = tmForm(P), x = P.x - cx, y = P.y - cy - 12;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  tmGlow(x, y, 16 + st * 3 + Math.sin(G.t * 9) * 1.5, 0.16 + st * 0.03, F.col);
  ctx.restore();
});
hookAfter('updatePlayer', (_, dt) => {
  const P = G.P;
  if (!tmActive(P) || P.dead || !dt || tmFormId(P) !== 'astral') return;
  P._tmEmb = (P._tmEmb || 0) + dt * (2 + tmStage(P));
  const F = TM_FORMS.astral, cols = [F.gem[0], F.col, F.gem[1]];
  while (P._tmEmb >= 1) { P._tmEmb--; part(P.x + (Math.random() - 0.5) * 12, P.y - 4 - Math.random() * 6, { z: 6 + Math.random() * 12, vx: (Math.random() - 0.5) * 10, vz: 18 + Math.random() * 16, life: 0.55 + Math.random() * 0.4, c: cols[Math.random() * 3 | 0], s: Math.random() < 0.25 ? 2 : 1 }); }
});

// ---------- HUD: bracelet button, form selector and technique buttons ----------
function tmBtnAct(button, fn) {
  // pointerdown like the game's action buttons: a HUD redraw between finger down and up can never swallow the tap.
  let last = 0;
  button.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); fn(); last = performance.now(); });
  button.addEventListener('click', ev => { ev.stopPropagation(); if (performance.now() - last > 600) fn(); });
}
const tmSetText = (el, text) => { if (el.textContent !== text) el.textContent = text; };
function tmGemHTML(k, size = 14) { const F = TM_FORMS[k]; return `<i style="display:inline-block;width:${size}px;height:${size}px;transform:rotate(45deg);background:linear-gradient(135deg,${F.gem[1]},${F.gem[0]});border:2px solid #2a2a2a;box-shadow:0 0 6px ${F.col};margin:0 8px 0 4px;vertical-align:middle"></i>`; }
function tmPickOpen(open) {
  const pick = document.getElementById('tmPick'); if (!pick) return;
  pick.style.display = open ? 'flex' : 'none';
  if (!open) return;
  const P = G.P, cur = tmFormId(P);
  pick.innerHTML = `<b style="width:100%;text-align:center;font-size:.8em;color:#f1e7d3">⌚ ${L2('Brazalete de núcleos · elige forma', 'Core Bracelet · choose a form')}</b>` +
    TM_FORM_IDS.map(k => `<button class="chip${tmActive(P) && k === cur ? ' gold' : ''}" data-tmf="${k}" style="min-width:8.5em;text-align:left">${tmGemHTML(k)}<span><b>${tmFormName(k)}</b><br><small>${L2(TM_FORMS[k].role[0], TM_FORMS[k].role[1])}</small></span></button>`).join('');
  pick.querySelectorAll('[data-tmf]').forEach(b => tmBtnAct(b, () => { tmPickOpen(false); const P = G.P; if (tmActive(P) && tmFormId(P) === b.dataset.tmf) return; tmToggle(P, b.dataset.tmf); }));
}
function tmBuildTechs(controls, form, S_) {
  [...controls.querySelectorAll('[data-tmt]')].forEach(b => b.remove());
  S_.t.forEach((t, i) => {
    if (!t) return;
    const button = document.createElement('button');
    button.className = 'chip'; button.dataset.tmt = i;
    const name = L2(t.n[0], t.n[1]); button.setAttribute('aria-label', name); button.title = name;
    const icon = new Image(30, 30); icon.src = tmIco(form, t.ico); icon.alt = ''; icon.style.cssText = 'vertical-align:middle;image-rendering:pixelated'; button.append(icon);
    button.append(document.createElement('span'));
    tmBtnAct(button, () => { if (tmActive(G.P)) tmAttack(G.P, i); });
    controls.append(button);
  });
  controls.dataset.form = S_.sig || S_.k;
}
hookAfter('updateHUD', () => {
  const P = G.P;
  let controls = document.getElementById('tmControls');
  if (P?.cls !== 'transmutador') { controls?.remove(); document.getElementById('tmPick')?.remove(); return; }
  if (!controls) {
    controls = document.createElement('div');
    controls.id = 'tmControls';
    controls.style.cssText = 'position:fixed;z-index:7;left:50%;bottom:15%;transform:translateX(-50%);display:flex;flex-wrap:wrap;justify-content:center;gap:4px;width:max-content;max-width:75vw';
    const toggle = document.createElement('button'); toggle.className = 'chip'; toggle.dataset.tmMain = 1;
    tmBtnAct(toggle, () => { if (tmActive(G.P)) { tmPickOpen(false); tmToggle(G.P); } else { const pk = document.getElementById('tmPick'); tmPickOpen(pk?.style.display === 'none'); } });
    const swap = document.createElement('button'); swap.className = 'chip'; swap.dataset.tmSwap = 1; swap.textContent = '⇄'; swap.title = L2('Cambiar de forma', 'Change form');
    tmBtnAct(swap, () => { const pk = document.getElementById('tmPick'); tmPickOpen(pk?.style.display === 'none'); });
    controls.append(toggle, swap);
    const pick = document.createElement('div'); pick.id = 'tmPick';
    pick.style.cssText = 'position:fixed;z-index:8;left:50%;bottom:calc(15% + 3.4em);transform:translateX(-50%);display:none;flex-wrap:wrap;justify-content:center;gap:4px;max-width:80vw;background:rgba(14,9,7,.88);border:2px solid var(--gold);border-radius:10px;padding:6px';
    document.getElementById('hud').append(controls, pick);
    if (window.tmDialPrepara) tmDialPrepara();
  }
  const form = tmFormId(P), on = tmActive(P);
  const S_ = tmSet(P, form); if (controls.dataset.form !== (S_.sig || S_.k)) tmBuildTechs(controls, form, S_);
  const show = P.dead || P.tmIni === 1 ? 'none' : 'flex';   // tmIni 1: personaje nuevo, todavía sin el Brazalete (8.45, cráter de Bellwood)
  if (controls.style.display !== show) controls.style.display = show;
  if (P.dead || P.tmIni === 1) tmPickOpen(false);
  const swap = controls.querySelector('[data-tm-swap]');
  if (swap.hidden === on) swap.hidden = !on;
  S_.t.forEach((t, i) => {
    const button = controls.querySelector(`[data-tmt="${i}"]`); if (!button) return;
    const cd = Math.ceil(P.cds[tmKey(S_, i)] || 0);
    if (button.hidden === on) button.hidden = !on;
    const dis = cd > 0 || P.mp < tmCost(P, t);
    if (button.disabled !== dis) button.disabled = dis;
    tmSetText(button.lastChild, cd ? ' ' + cd : '');
  });
});
