// ================= EDICIÓN PLAY STORE: ajustes finales =================
// Sin Japón (sus archivos base quedan como motor de Perú, México y España, pero el mapa no se puede abrir), sin One
// Piece (Mar de Dawn, Grand Line, Skypiea, Puerto del Revés y sus interiores), sin frutas del diablo, Engranaje 2 ni
// Transmutador. Los archivos quitados están en tools/play/excluir.txt.
const PLAY_SIN_MAPAS = new Set(['japon', 'jp_live_in', 'jp_acuario_in', 'jp_onsen_in', 'jp_nekocafe_in', 'jp_kimono_in', 'jp_comics_in',
  'dawn', 'grand_line', 'skypiea', 'puerto_reves', 'tortuga', 'alvida_deck', 'marina_deck', 'merry_bajo', 'logue_armeria', 'marina_hq']);
const PLAY_LUPA_FUERA = /^(jp|japon|dawn|crew|tripul|fruta|frutas|df|tm|transmut|gear|engranaje|logue|merry|alab|jaya|sky|drum|grand|op_|cross|voluntad|haki|shanks|nami|luffy|baratie|conomi|syrup|orange|shells|alvida|infancia|marina)/i;
// el Monte Osore sí entra (Parte VI, 8.68): lo abre Lienya, sin pasar por Japón
function playMapaFuera(M) { return !M || (M.id && (PLAY_SIN_MAPAS.has(M.id) || /^jp_(?!osore)/.test(M.id))); }
// nunca se entra a un mapa quitado, aunque algo (aeródromo, festival, casa, mapa) intente llevarte
hookBefore('setMap', M => { if (playMapaFuera(M)) { try { toast(L2('Ese lugar no está en esta versión.', 'That place is not in this version.'), 'warn'); } catch (e) { } return HOOK_SKIP; } });
hookBefore('goJapan', () => HOOK_SKIP);
// listas del mapa del mundo y de la Lupa
if (typeof MAPW_LIST !== 'undefined') for (let i = MAPW_LIST.length - 1; i >= 0; i--) if (PLAY_SIN_MAPAS.has(MAPW_LIST[i].id) || /^jp_/.test(MAPW_LIST[i].id)) MAPW_LIST.splice(i, 1);
if (typeof MAPW_MAIN !== 'undefined') for (let i = MAPW_MAIN.length - 1; i >= 0; i--) if (PLAY_SIN_MAPAS.has(MAPW_MAIN[i])) MAPW_MAIN.splice(i, 1);
if (typeof GSIS !== 'undefined') for (let i = GSIS.length - 1; i >= 0; i--) if (PLAY_LUPA_FUERA.test(String(GSIS[i][0]))) GSIS.splice(i, 1);
// partidas importadas (nube) de la versión completa: sin clase, mapa, objetos ni fruta que ya no existen
hookBefore('initPlayerRuntime', P => {
  if (!P) return;
  if (!CLASSES[P.cls]) P.cls = 'guerrero';
  if (PLAY_SIN_MAPAS.has(P.map) || /^jp_(?!osore)/.test(P.map || '')) { P.map = 'world'; P.inside = null; P.x = 0; P.y = 0; P.playMoved = 1; }
  if (Array.isArray(P.inv)) P.inv = P.inv.filter(s => s && ITEMS[s.id]);
  if (P.equip) for (const k in P.equip) if (P.equip[k] && !ITEMS[P.equip[k].id]) P.equip[k] = null;
  if (P.tEq) for (const k in P.tEq) if (P.tEq[k] && !ITEMS[P.tEq[k]]) P.tEq[k] = null;
  P.fruit = null; P.fruits = null;
  if (P.cos && typeof COSM !== 'undefined') for (const k in P.cos) if (P.cos[k] && P.cos[k] !== 'base' && !COSM[P.cos[k]]) delete P.cos[k];
  if (Array.isArray(P.slots) && typeof SK !== 'undefined') P.slots = P.slots.map(id => id && SK[id] ? id : null);
});
// tras cargar una partida que estaba en un mapa quitado, aparece en la aldea de Albor
hookAfter('initPlayerRuntime', (r, P) => { if (P && P.playMoved) { delete P.playMoved; try { const T0 = TOWNS.find(t => t.k === 'albor') || TOWNS[0]; P.x = Math.round((T0.x0 + T0.x1) / 2) * 16 + 8; P.y = Math.round((T0.y0 + T0.y1) / 2) * 16 + 8; } catch (e) { } } });
// romances y otras listas que apuntan a personajes quitados (Nami y compañía)
if (typeof ROM !== 'undefined') for (const k of Object.keys(ROM)) if (!NPCS[k]) delete ROM[k];
// peinados con nombre de personaje de anime: mismo dibujo, nombre propio
{ const R = { 'Flequillo Rukia': ['Flequillo partido', 'Parted fringe'], 'Sailor Moon': ['Coletas de moño', 'Bun twin tails'], 'Frieren': ['Coletas de maga', 'Mage twin tails'],
    'Kanna': ['Melena con adornos', 'Adorned bob'], 'Zero Two': ['Melena larga con cuernos', 'Long horned hair'], 'Senku': ['Erizado de inventor', 'Inventor spikes'],
    'Yuichiro': ['Desordenado oscuro', 'Dark messy'], '2B': ['Bob con cinta', 'Ribbon bob'], 'Lina': ['Melena de hechicera', 'Sorceress mane'] };
  R['Rukia bangs'] = R['Flequillo Rukia'];   // con idioma distinto del español el nombre llega en inglés
  for (const A of [typeof HS_F !== 'undefined' ? HS_F : [], typeof HS_M !== 'undefined' ? HS_M : []]) for (const h of A) { if (!h || typeof h.n !== 'string') continue;
    const [base, det] = h.n.split(' · '); const k = Object.keys(R).find(x => base === x); if (k) h.n = L2(R[k][0], R[k][1]) + (det ? ' · ' + L2('detallado', 'detailed') : ''); } }
// los cazadores con IA no se transforman en formas quitadas (Engranaje 2 = 'vapor')
if (typeof AIH_FORMS_ALL !== 'undefined') for (let i = AIH_FORMS_ALL.length - 1; i >= 0; i--) if (!SR[AIH_FORMS_ALL[i]]) AIH_FORMS_ALL.splice(i, 1);
// oficios que solo existen en Japón: fuera de las listas (no se puede llegar a Japón)
for (const k of ['rickshaw', 'sakero', 'sado', 'ceramica', 'jardinero', 'barquero', 'mensajero', 'takoyaki', 'hanabi']) {
  if (typeof JOBS !== 'undefined') delete JOBS[k]; if (typeof JOB_GUIDE !== 'undefined') delete JOB_GUIDE[k]; }
// nivel máximo 600 (sin Mar de Dawn no hay contenido de 600 a 700): sin recetas de nivel mayor
if (typeof RECIPES !== 'undefined') for (let i = RECIPES.length - 1; i >= 0; i--) if ((RECIPES[i].lv || 0) > MAXLV) RECIPES.splice(i, 1);
hookBefore('initPlayerRuntime', P => { if (P && P.lv > MAXLV) { P.lv = MAXLV; P.xp = 0; } if (P && P.jobs) for (const k in P.jobs) if (typeof JOBS !== 'undefined' && !JOBS[k]) delete P.jobs[k]; });
// sin apuestas de ningún tipo (con «apuestas simuladas» la clasificación por edades salía 18+ y Corea la rechazaba):
// apuestas del torneo del Coliseo de Cazadores (Corredor Gin), apuestas en los duelos de jugadores (Lanista / Modos
// online), apuestas de la carrera de caracoles del festival y la lotería mexicana. Los textos van en reemplazos.txt.
hookBefore('spawnNPC', id => (id === 'tp_apuestas' || id === 'mx_loteria') ? HOOK_SKIP : undefined);
hookBefore('betOpen', () => HOOK_SKIP);
hookBefore('fsLoteria', () => HOOK_SKIP);
hookAfter('tourMenu', () => { for (const b of document.querySelectorAll('#modal [data-tb]')) { const l = b.closest('.slist'); if (!l) { b.remove(); continue; } const h = l.previousElementSibling; if (h && h.tagName === 'H4') h.remove(); l.remove(); } });
if (typeof FEST_GAMES !== 'undefined') delete FEST_GAMES.apuesta;
if (typeof CUL !== 'undefined') delete CUL.loteria;
if (typeof GSIS !== 'undefined') for (let i = GSIS.length - 1; i >= 0; i--) if (/apuesta|loteria|lotería/i.test(String(GSIS[i][0]) + String(GSIS[i][1]))) GSIS.splice(i, 1);
// cualquier opción de diálogo que quede para apostar (p. ej. «Apostar en los duelos de jugadores» del Lanista)
DLG_HOOKS.push((npc, opts) => { for (let i = opts.length - 1; i >= 0; i--) if (/apost|apuesta|loter[ií]a|\bbet\b/i.test(String(opts[i] && opts[i].label))) opts.splice(i, 1); });
// 1.0.3: partidas guardadas con la 1.0.0–1.0.2, cuando la vida podía quedar en NaN (dfNewAbsorb vacía): se repara al cargar
hookAfter('initPlayerRuntime', (r, P) => { if (!P) return; try { if (!isFinite(P.hp) || P.hp == null) P.hp = (P.S && P.S.maxhp) || 100; if (!isFinite(P.mp) || P.mp == null) P.mp = (P.S && P.S.maxmp) || 50; } catch (e) { } });
// 8.45: un jugador del APK con una clase que aquí no existe se ve como Guerrero, en vez de no verse ni leerse su chat
hookAround('upsertRemote', (next, p, ...a) => { const pr = p && p.presence; return pr && typeof pr.c === 'string' && !CLASSES[pr.c] ? next({ ...p, presence: { ...pr, c: 'guerrero' } }, ...a) : next(p, ...a); });
// 1.0.103: el pie de la portada lleva siempre la versión de Play (el de template.html es el del APK y puede nombrar cosas que aquí no existen)
{ const e = document.querySelector('.tfoot'); if (e && !e.textContent.includes('v' + PLAY_VER)) e.textContent = 'v' + PLAY_VER; }
