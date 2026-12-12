// ================= 7.99: ROMANCE CON LILITH (LA MESERA GÓTICA) Y MECÁNICAS NUEVAS DE ROMANCE =================
// Lilith es la 2.ª mesera de TU restaurante (perfil C.sk.mesero[1] del 7.97: pelo Negro azabache, maquillaje
// blanco, labios negros y ojos violeta). Usa el romance de siempre (Confianza y Amor, regalos, abrazo, beso,
// pareja con Colgante de Promesa, boda, casa e hijos) con la clave 'rs9_lilith'. Su nombre y su aspecto son los del
// Vestidor, también en casa y al mezclar el pelo de los hijos.
// Nuevo para todas las parejas: 💋 Besos (mano, mejilla, frente, buenas noches y de película) con contador y
// premios; racha de cariño (días seguidos con tu pareja); los hijos pueden heredar heterocromía (un ojo de cada uno)
// y la piel pálida. Solo de Lilith: cena tras el turno sentados a una mesa del local y la Rosa negra.
// Rendimiento: el dibujo de Lilith con abrazo y beso se hace POR PARTES con la cola del personal (rs9Pump/rs9Idle,
// ≤2,5 ms por fotograma); hasta que está listo se ve su sprite de reserva. Nada se dibuja con texto por fotograma.
const LIL9_ID = 'rs9_lilith';
const LIL9 = { pend: 0, idle: 0 };
const LIL9_AN = ['idle', 'walk', 'sit', 'hug', 'kiss', 'dance', 'cheer'];
SAVEKEYS.push('lil9', 'kiss9');

// ---------- su perfil: el del Vestidor (o una copia guardada si ya no está en el local) ----------
function lil9Pf() { const P = G.P; let pf = null;
  try { if (P && P.restC && typeof rs7Own === 'function' && rs7Own()) { const L = (rs7C().sk || {}).mesero; if (L && L[1] && L[1].a) pf = L[1]; } } catch (e) { }
  if (pf) { if (!P.lil9 || P.lil9.n !== pf.n || P.lil9.u !== pf.u || P.lil9.a !== pf.a) P.lil9 = { n: pf.n, a: pf.a, u: pf.u, xp: pf.xp | 0 }; return pf; }
  if (P && P.lil9 && P.lil9.a) return P.lil9;
  return rs9Def((P && P.rest && P.rest.o) || 'lilith', 'mesero', 1); }
const lil9Nm = () => { try { return String(lil9Pf().n || 'Lilith'); } catch (e) { return 'Lilith'; } };

NPCS[LIL9_ID] = { n: 'Lilith', title: L2('Mesera gótica de tu restaurante', 'Gothic waitress at your restaurant'),
  look: LK({ hair: HAIRS.azabache, hairStyle: 'long', outfit: 'dress', main: RS9C.blk2, sec: RS9C.plum, skin: SKINS[0], eyes: 'violeta' }),
  lines: [L2('¿Mesa para dos… o para las sombras?', 'Table for two… or for the shadows?'), L2('Sonrío por dentro. Mucho.', 'I\'m smiling on the inside. A lot.')], atlas: () => lil9Atlas() };
Object.defineProperty(NPCS[LIL9_ID], 'n', { get: lil9Nm, enumerable: true, configurable: true });
ROM[LIL9_ID] = { g: 'f', loves: ['nrose', 'crystal', 'relic'], likes: ['cake', 'gem', 'amulet', 'ring', 'bone'], hates: ['bouquet', 'fish', 'crop'],
  taste: L2('las rosas negras, los cristales y las cosas antiguas (las flores de colores no)', 'black roses, crystals and old things (not colourful flowers)') };
Object.defineProperty(ROM[LIL9_ID], 'g', { get: () => { try { return normApp(lil9Pf().a).g === 'm' ? 'm' : 'f'; } catch (e) { return 'f'; } }, enumerable: true, configurable: true });
ROM_WHERE[LIL9_ID] = L2('Tu restaurante (2.ª mesera)', 'Your restaurant (2nd waitress)');
if (typeof WED_SPOUSE_LINES === 'object') WED_SPOUSE_LINES[LIL9_ID] = L2('¡La mesera gótica se casa! Dice que sonríe por dentro.', 'The gothic waitress is getting married! She says she\'s smiling on the inside.');

// ---------- Rosa negra: regalo nuevo (tiendas y Alquimia) ----------
it('rosa_negra', { n: L2('Rosa negra', 'Black rose'), t: 'mat', stack: true, price: 220, icon: ['heart', '#2a0a34'], gift: 'nrose', rar: 1 });
for (const t in SHOPS.store) if (!SHOPS.store[t].includes('rosa_negra')) SHOPS.store[t].push('rosa_negra');
RECIPES.push({ id: 'r_rosa_negra', job: 'alquimia', out: 'rosa_negra', n: 2, lv: 1, jlv: 3, gold: 25, mats: [['herb1', 2], ['tinte', 1]], cat: 'pocion' });

// ---------- dibujo con abrazo y beso, por partes (la misma cola que el personal) ----------
const lil9Key = pf => 'LIL' + rs9Key(pf);
function lil9Job(key, pf) { const L = rs9Look(pf), B = BODYP.normal, FW = B.fw, FH = B.fh, idx = {}, list = []; let col = 0;
  for (const a of LIL9_AN) { idx[a] = col; col += ANIMS[a][1]; }
  const img = mkCanvas(FW * col, FH * 4); DIRS.forEach((dir, di) => { for (const a of LIL9_AN) for (let f = 0; f < ANIMS[a][1]; f++) list.push([dir, di, a, f]); });
  return { key, L, img, x: img.getContext('2d'), idx, FW, FH, list, k: 0, ents: [], an: LIL9_AN }; }
function lil9Kick() { if (LIL9.idle) return; LIL9.idle = 1; const go = () => { rs9Pump(5); if ([...RS9.jobs.keys()].some(k => k.startsWith('LIL'))) { if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 2000 }); else setTimeout(go, 120); } else LIL9.idle = 0; };
  if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 2000 }); else setTimeout(go, 120); }
function lil9Queue(pf, e) { const k = lil9Key(pf); if (e) e.pk9 = k; const A = ATL.get(k); if (A) { if (e) e.atlas = A; return A; }
  let J = RS9.jobs.get(k); if (!J) { J = lil9Job(k, pf); RS9.jobs.set(k, J); } if (e && !J.ents.includes(e)) J.ents.push(e); lil9Kick(); return null; }
function lil9Fallback() { return getAtlas('NLIL9', () => buildAtlas(Object.assign({}, NPCS[LIL9_ID].look), ['idle', 'walk', 'hug', 'kiss'])); }
function lil9Atlas() { let A = null; try { A = lil9Queue(lil9Pf(), null); } catch (e) { errOnce('lil9atlas', e); } if (A) return A; LIL9.pend = 1; return lil9Fallback(); }
// termina ya el dibujo (solo si alguien pide un beso antes de que esté listo: casi nunca)
function lil9Ready(npc) { const e = npc.lil9e || npc, A = e.atlas; if (A && A.idx && A.idx.kiss !== undefined && A.idx.hug !== undefined && A.idx.sit !== undefined) return;
  try { if (e.pf9) lil9Queue(e.pf9, e); const J = RS9.jobs.get(e.pk9); if (J) { let n = 0; while (!rs9Step(J) && n++ < 999); } } catch (err) { errOnce('lil9ready', err); }
  if (!e.atlas || !e.atlas.idx || e.atlas.idx.kiss === undefined) e.atlas = lil9Fallback(); }
hookAfter('rs9Prof', (pf, X, role, i) => { if (pf && X && X.mine && role === 'mesero' && i === 1) pf.li = 1; });
hookAround('rs9Want', (next, e, pf) => { if (pf && pf.li) { lil9Queue(pf, e); return; } return next(e, pf); });
hookAfter('rs9Step', (done, J) => { if (done && J && J.an) { const A = ATL.get(J.key); if (A) A.hdAnims = J.an; } });
// en casa (pareja) y en la boda: cambia al dibujo bueno en cuanto está listo
V33_TICKS.push(() => { if (!LIL9.pend || !G.P) return; let A; try { A = ATL.get(lil9Key(lil9Pf())); } catch (e) { LIL9.pend = 0; return; } if (!A) return; LIL9.pend = 0;
  for (const e of G.ents) if (e.id === LIL9_ID && !e.wedTmp && !e.remove) e.atlas = A; });

// ---------- hablar con ella en el local: Relación ♥ (el NPC se ve como 'rs9_lilith' para el romance) ----------
function lil9Proxy(e) { if (e.lil9p) return e.lil9p; return e.lil9p = new Proxy(e, { get: (t, k) => k === 'id' ? LIL9_ID : k === 'lil9e' ? t : t[k], set: (t, k, v) => { t[k] = v; return true; } }); }
const lil9Staff = npc => !!(npc && npc.pf9 && npc.pf9.li && npc.rs9 && npc.rs9.mine);
DLG_HOOKS.push((npc, opts) => { if (!lil9Staff(npc)) return; const P = G.P, R = rel(LIL9_ID);
  if (!ROM[relKey(npc.id)]) opts.unshift({ label: L2('Relación ♥', 'Relationship ♥'), icon: ['heart', '#ff5a8a'], cls: 'romo', fn: () => { dlg.npc = lil9Proxy(npc); romanceMenu(dlg.npc); } });
  if (R.a >= 300 && ACT.k !== 'rest7') { const today = R.dn9 === calDay(); opts.splice(1, 0, today ? { label: '🍷 <i class="lk">🔒</i> ' + L2('Cena tras el turno', 'After-shift dinner') + ' <small>· ' + L2('mañana', 'tomorrow') + '</small>', cls: 'locked', fn: () => typeText(lil9Nm() + ': «' + L2('Ya cenamos hoy. Mañana guardo la mesa del rincón.', 'We already had dinner today. Tomorrow I\'ll save the corner table.') + '»') }
    : { label: '🍷 ' + L2('Cena tras el turno', 'After-shift dinner'), icon: ['heart', '#c040e0'], fn: () => lil9Dinner(npc) }); }
  if (P.partner === LIL9_ID || P.partner2 === LIL9_ID) opts.push({ label: '💜 ' + L2('Mi pareja', 'My partner'), cls: 'romo', fn: () => typeText(pick(LIL9_PL())) }); });
// mientras trabaja no se va de paseo
hookBefore('startComp', e => { if (e && e.rs7s) { toast(lil9Nm() + ': ' + L2('Estoy trabajando. Cuando seamos pareja, paseamos desde casa.', 'I\'m working. Once we\'re a couple, we\'ll go for walks from home.'), 'info', 5); return HOOK_SKIP; } });

// ---------- sus frases ----------
const LIL9_T = () => [
  [L2('Hola. Sí, siempre voy de negro. No, no es por luto. Bueno, un poco.', 'Hi. Yes, I always wear black. No, it\'s not mourning. Well, a little.'), L2('Si quieres caerme bien: rosas negras. Las de colores me dan alergia emocional.', 'If you want me to like you: black roses. Colourful ones give me emotional allergies.'), L2('La mesa siete tiene fantasmas. Mentira. O no.', 'Table seven is haunted. Just kidding. Or not.')],
  [L2('Te guardé el último trozo de tarta de moras. No se lo digas al chef.', 'I saved you the last slice of blackberry cake. Don\'t tell the chef.'), L2('Cuando entras, el local da menos miedo. Eso es un cumplido.', 'When you walk in, this place is less scary. That\'s a compliment.'), L2('¿Te cuento un secreto? Me gusta cuando llueve y no viene nadie.', 'Want a secret? I like it when it rains and nobody comes in.')],
  [L2('Pensé en ti toda la noche. Y en el lavavajillas. Pero más en ti.', 'I thought about you all night. And about the dishwasher. But mostly you.'), L2('Mi maquillaje es blanco, pero me pongo roja contigo.', 'My makeup is white, but you make me blush.'), L2('Quédate hasta que cerremos. Me gusta apagar las velas contigo.', 'Stay until closing. I like blowing out the candles with you.')],
  [L2('Eres la única luz que no me molesta.', 'You\'re the only light that doesn\'t bother me.'), L2('Si un día cierras el local, yo me quedo contigo igual.', 'If you ever close this place, I\'m staying with you anyway.'), L2('Mi corazón es negro como mi pelo. Y es tuyo.', 'My heart is black like my hair. And it\'s yours.')]];
const LIL9_PL = () => [L2('Hoy serví 40 mesas y solo pensé en ti 39 veces. Mentira: 40.', 'I served 40 tables today and only thought about you 39 times. Lie: 40.'), L2('En casa te espera una vela encendida. Y yo.', 'A lit candle is waiting for you at home. And me.'), L2('Eres lo único en este local que no se enfría.', 'You\'re the only thing in this place that never gets cold.')];
hookAround('romTalk', (next, npc) => { if (!npc || relKey(npc.id) !== LIL9_ID) return next(npc); const R = rel(LIL9_ID), h = hearts(R.t), L = LIL9_T()[h < 2 ? 0 : h < 5 ? 1 : h < 8 ? 2 : 3], line = pick(L);
  if (cdLeft(R, 'ct', 120) > 0) { romanceMenu(npc, line); return; } R.ct = Date.now(); addRel(LIL9_ID, 12, R.a >= 100 ? 3 : 0, npc.x, npc.y - 36); romanceMenu(npc, line); });

// ---------- abrazo y beso con ella en el local: fuera de turno y con su dibujo de beso ----------
hookAround('romScene', (next, npc, kind, done) => { const k = npc && relKey(npc.id), staff = !!(npc && npc.rs7s);
  if (staff && ACT.k === 'rest7') { toast(lil9Nm() + ': ' + L2('¡Estoy en pleno turno! Después, cuando cerremos.', 'I\'m in the middle of a shift! Later, when we close.'), 'info', 5); return; }
  if (staff) lil9Ready(npc);
  let cb = done;
  if (kind === 'kiss' && k && ROM[k]) { const c0 = cb; cb = () => { if (c0) c0(); kiss9Count(k, npc); }; }
  if (staff) { const c1 = cb, e = npc.lil9e || npc; cb = () => { e.scene = 1; setAnim(e, 'idle'); if (c1) c1(); }; }
  return next(npc, kind, cb); });

// ---------- 💋 Besos (todas las parejas y personas enamorables) ----------
const KISS9 = [
  { k: 'mano', n: () => L2('Beso en la mano', 'Kiss on the hand'), ok: R => R.t >= 300, need: () => L2('Confianza 3', 'Trust 3'), cd: 90, dt: 8, da: 2, dur: 1.8, c: ['#ffd0e0', '#ffffff'],
    say: () => [L2('Qué caballeroso… o caballerosa.', 'How gallant.'), L2('Nadie me había besado la mano antes.', 'Nobody has ever kissed my hand before.')] },
  { k: 'meji', n: () => L2('Beso en la mejilla', 'Kiss on the cheek'), ok: R => R.t >= 400 && R.a >= 200, need: () => L2('Confianza 4 y Amor 2', 'Trust 4 and Love 2'), cd: 120, dt: 4, da: 10, dur: 1.9, c: ['#ff9ac0', '#ffd0e0'],
    say: () => [L2('¡Eh! Me has pillado desprevenid@.', 'Hey! You caught me off guard.'), L2('Ahora tengo la mejilla caliente…', 'Now my cheek is all warm…')] },
  { k: 'fren', n: () => L2('Beso en la frente', 'Kiss on the forehead'), ok: R => R.a >= 500, need: () => L2('Amor 5', 'Love 5'), cd: 180, dt: 10, da: 6, dur: 2.2, c: ['#c8b0ff', '#ffffff'], heal: 0.15,
    say: () => [L2('Me siento protegid@ contigo.', 'I feel safe with you.'), L2('Ese beso me ha quitado todo el cansancio.', 'That kiss took all my tiredness away.')] },
  { k: 'noch', n: () => L2('Beso de buenas noches', 'Goodnight kiss'), ok: (R, k) => (G.P.partner === k || G.P.partner2 === k) && isNight(), need: () => L2('pareja y de noche', 'partner, at night'), cd: 600, dt: 6, da: 15, dur: 2.6, c: ['#8ab0ff', '#ffffff', '#ffe080'], full: 1,
    say: () => [L2('Que sueñes conmigo.', 'Dream of me.'), L2('Buenas noches, mi amor ♥', 'Goodnight, my love ♥')] },
  { k: 'peli', n: () => L2('Beso de película', 'Movie kiss'), ok: R => R.a >= 800 && R.t >= 700, need: () => L2('Amor 8 y Confianza 7', 'Love 8 and Trust 7'), cd: 600, dt: 10, da: 25, dur: 4.2, c: ['#ff4a7a', '#ffd040', '#ffffff'], mv: 1,
    say: () => [L2('Eso ha sido… de película ♥', 'That was… straight out of a movie ♥'), L2('Se me ha parado el mundo un momento ♥', 'The world stopped for a moment ♥')] }];
const KISS9_MILE = [[10, 'pastel', 2], [30, 'rosa_negra', 3], [60, 'ramo', 3], [100, 'colgante_amor', 1]];
function kiss9Count(k, npc) { const P = G.P, R = rel(k); if (Date.now() - (R.kc9 || 0) < 30000) return; R.kc9 = Date.now(); R.kn = (R.kn | 0) + 1; P.kiss9 = (P.kiss9 | 0) + 1;
  for (const [n, id, q] of KISS9_MILE) if (R.kn === n) { if (ITEMS[id]) giveItem(id, q); addRel(k, 10, 20, npc ? npc.x : 0, npc ? npc.y - 44 : 0, !npc); banner('💋 ' + n + L2(' besos con ', ' kisses with ') + nick(k), L2('Regalo: ', 'Gift: ') + (ITEMS[id] ? ITEMS[id].n : '') + ' ×' + q); sfx('level'); }
  markDirty(); }
function kiss9Menu(npc, msg) { const k = relKey(npc.id), R = rel(k), nm = nick(k), opts = [];
  for (const K of KISS9) { if (!K.ok(R, k)) { opts.push({ label: '<i class="lk">🔒</i> ' + K.n() + ' <small>· ' + K.need() + '</small>', cls: 'locked', fn: () => kiss9Menu(npc, L2('Aún no. Necesitas ', 'Not yet. You need ') + K.need() + L2(' con ', ' with ') + nm + '.') }); continue; }
    const cd = cdLeft(R, 'k9' + K.k, K.cd); opts.push({ label: K.n() + (cd > 0 ? ' <small>· ' + fmtTime(cd) + '</small>' : ''), icon: ['heart', K.c[0]], fn: () => kiss9Do(npc, K) }); }
  opts.push({ label: L2('Volver', 'Back'), fn: () => romanceMenu(npc) }); setOpts(opts);
  typeText(msg || ('💋 ' + L2('Besos con ', 'Kisses with ') + nm + ': ' + (R.kn | 0) + (R.rd > 1 ? ' · 🔥 ' + R.rd + L2(' días seguidos', ' days in a row') : '') + '\n' + L2('Cada tipo tiene su propia espera. A los 10, 30, 60 y 100 besos recibes un regalo.', 'Each kind has its own wait. At 10, 30, 60 and 100 kisses you get a gift.'))); }
function kiss9Do(npc, K) { const P = G.P, k = relKey(npc.id), R = rel(k), cd = cdLeft(R, 'k9' + K.k, K.cd);
  if (cd > 0) return kiss9Menu(npc, L2('Ahora no, ', 'Not now, ') + nm9(k) + L2(' quiere esperar un poco. (vuelve en ', ' wants to wait a bit. (back in ') + fmtTime(cd) + ')');
  romScene(npc, 'kiss', () => { R['k9' + K.k] = Date.now(); addRel(k, K.dt, K.da, npc.x, npc.y - 40);
    if (K.heal && P.S) P.hp = Math.min(P.S.maxhp, P.hp + Math.round(P.S.maxhp * K.heal));
    if (K.full && P.S) { P.hp = P.S.maxhp; P.mp = P.S.maxmp; }
    burst((P.x + npc.x) / 2, npc.y - 26, K.mv ? 30 : 12, { sp: 50, up: 55, g: 30, life: 1.1, c: K.c });
    let line = pick(K.say()); if (!LANG_EN) line = line.replace(/@/g, gx(ROM[k] || { g: 'f' }, 'a', 'o'));
    toast(nick(k) + ': ' + line, 'loot', 4); });
  const S = SCENE; if (S && S.e === npc) { S.dur = K.dur; S.c9 = K.c; if (K.mv) S.mv9 = 1; } }
const nm9 = k => nick(k);
// pétalos en el beso de película (partículas normales, sin dibujos nuevos)
hookAfter('sceneUpdate', (r, dt) => { const S = SCENE; if (!S || !S.mv9) return; S.mp9 = (S.mp9 || 0) + (dt || 0); if (S.mp9 < 0.09) return; S.mp9 = 0; const P = G.P, e = S.e;
  burst((P.x + e.x) / 2 + (Math.random() - 0.5) * 60, Math.min(P.y, e.y) - 60, 1, { sp: 14, up: -8, g: 18, life: 1.6, c: ['#ff4a7a', '#ff9ac0', '#ffd040'] }); });
// la opción «💋 Besos» dentro de Relación ♥ (antes de «Volver»)
hookAround('romanceMenu', (next, npc, msg) => { const o = LIL9.rm; LIL9.rm = npc; try { return next(npc, msg); } finally { LIL9.rm = o; } });
hookAround('setOpts', (next, opts) => { const npc = LIL9.rm; if (npc && Array.isArray(opts)) { LIL9.rm = null; try { const k = relKey(npc.id), R = rel(k);
    if (ROM[k]) { const at = Math.max(0, opts.length - 1), o = R.t >= 300 ? { label: '💋 ' + L2('Besos', 'Kisses') + ((R.kn | 0) ? ' <small>· ' + (R.kn | 0) + '</small>' : ''), icon: ['heart', '#ff4a7a'], fn: () => kiss9Menu(npc) } : { label: '<i class="lk">🔒</i> 💋 ' + L2('Besos', 'Kisses') + ' <small>· ' + L2('Confianza 3', 'Trust 3') + '</small>', cls: 'locked', fn: () => typeText(L2('Aún no. Necesitas Confianza 3 con ', 'Not yet. You need Trust 3 with ') + nick(k) + '.') };
      opts = opts.slice(); opts.splice(at, 0, o); } } catch (e) { errOnce('kiss9opt', e); } }
  return next(opts); });

// ---------- racha de cariño: días seguidos tratando a tu pareja ----------
const RACHA9 = [[3, 'pastel', 2], [7, 'rosa_negra', 3], [14, 'ramo', 4], [30, 'colgante_amor', 1]];
hookAfter('addRel', (r, k, dt, da) => { const P = G.P; if (!P || !k || !((dt | 0) > 0 || (da | 0) > 0) || (P.partner !== k && P.partner2 !== k)) return; const R = rel(k), d = calDay();
  if (R.rdD === d) return; R.rd = R.rdD === d - 1 ? (R.rd | 0) + 1 : 1; R.rdD = d;
  const m = RACHA9.find(x => x[0] === R.rd); if (m && ITEMS[m[1]]) { giveItem(m[1], m[2]); setTimeout(() => banner('🔥 ' + R.rd + L2(' días seguidos con ', ' days in a row with ') + nick(k), L2('Regalo: ', 'Gift: ') + ITEMS[m[1]].n + ' ×' + m[2]), 400); }
  else if (R.rd > 1) toast('🔥 ' + nick(k) + ': ' + R.rd + L2(' días seguidos juntos', ' days in a row together'), 'info', 3); });

// ---------- hijos: heterocromía y piel pálida heredadas; con Lilith, su aspecto del Vestidor ----------
hookAround('partnerApp', (next, k) => { if (k !== LIL9_ID) return next(k); const a = normApp(lil9Pf().a); return { g: 'f', hair: a.hair, skin: a.skin, eyes: a.eyes, pale: a.pale ? 1 : 0 }; });
hookAfter('mixApps', (out) => { const P = G.P; if (!Array.isArray(out) || !P || !P.partner) return; let A, B; try { A = normApp(P.app); B = partnerApp(P.partner); } catch (e) { return; }
  out.forEach((a, i) => { if (A.eyes && B.eyes && A.eyes !== B.eyes && i % 3 === 2) a.eyes2 = a.eyes === A.eyes ? B.eyes : A.eyes; if ((A.pale || B.pale) && i % 2 === 0) a.pale = 1; else delete a.pale; }); });

// ---------- cena tras el turno (solo Lilith, en tu local, una vez al día) ----------
function lil9Dinner(npc) { const e = npc.lil9e || npc, M = G.map, P = G.P, R = rel(LIL9_ID); if (!M || !M.tables || ACT.k) return;
  let best = null, bd = 1e9; for (const t of M.tables) { if (!t.seats || t.seats.length < 2 || t.seats.some(s => s.cust)) continue; const d = Math.hypot(t.x - P.x, t.y - P.y); if (d < bd) { bd = d; best = t; } }
  if (!best) return typeText(lil9Nm() + ': «' + L2('No queda ninguna mesa libre. Otro día.', 'There are no free tables left. Another day.') + '»');
  closeDialog(); lil9Ready(e); const [a, b] = best.seats, ox = e.x, oy = e.y, od = e.dir;
  P.x = a.x; P.y = a.y; P.dir = a.dir || 'right'; e.x = b.x; e.y = b.y; e.dir = b.dir || 'left'; P.emote = null; P.job = null;
  setAnim(P, 'sit'); setAnim(e, 'sit'); e.scene = 1; sfx('quest');
  toast('🍷 ' + L2('Cenas con ', 'Dinner with ') + lil9Nm() + L2(' a la luz de las velas…', ' by candlelight…'), 'info', 4);
  SCENE = { e: lil9Proxy(e), kind: 'sit', t: 0, dur: 6, pt: 0, done: () => { e.x = ox; e.y = oy; e.dir = od; e.scene = 1; P.y = a.y + 14; R.dn9 = calDay();
    addRel(LIL9_ID, 15, 25, e.x, e.y - 40); if (P.S) { P.hp = P.S.maxhp; P.mp = P.S.maxmp; }
    toast(lil9Nm() + ': ' + pick([L2('La próxima vez pago yo. Bueno, paga el local, que es tuyo.', 'Next time I\'ll pay. Well, the restaurant pays, it\'s yours.'), L2('Ha sido la mejor cena del año. Y eso que fui yo la que sirvió.', 'Best dinner of the year. Even though I was the one serving.')]), 'loot', 5); } }; }

// ---------- Relaciones: besos y racha de cada uno ----------
hookAfter('renderRel', (r, B) => { const P = G.P; if (!B || !P || !P.rel) return; const rows = Object.keys(ROM).filter(k => P.rel[k] && ((P.rel[k].kn | 0) || (P.rel[k].rd | 0) > 1) && NPCS[k]);
  const d = document.createElement('div'); d.className = 'frame'; d.innerHTML = `<h3>💋 ${L2('Besos y rachas', 'Kisses and streaks')}</h3><p class="hint">${L2('En Relación ♥ › 💋 Besos hay cinco besos con su propia espera; a los 10, 30, 60 y 100 besos recibes un regalo. Tratar a tu pareja cada día suma una racha (regalos a los 3, 7, 14 y 30 días). Lilith, la 2.ª mesera de tu restaurante, también se puede enamorar.', 'In Relationship ♥ › 💋 Kisses there are five kisses, each with its own wait; at 10, 30, 60 and 100 kisses you get a gift. Spending time with your partner every day builds a streak (gifts at 3, 7, 14 and 30 days). Lilith, the 2nd waitress at your restaurant, can fall in love too.')}</p>${rows.map(k => `<div class="gsrc"><span>${esc(NPCS[k].n)}</span><b>💋 ${P.rel[k].kn | 0}${(P.rel[k].rd | 0) > 1 ? ' · 🔥 ' + P.rel[k].rd : ''}</b></div>`).join('')}`;
  const w = B.querySelector('.relwrap') || B; w.appendChild(d); });

// ---------- Lupa › Sistemas ----------
if (typeof GSIS !== 'undefined') GSIS.unshift(['v798_romance', '💋 ' + L2('Romance con Lilith y besos nuevos (7.99)', 'Romance with Lilith and new kisses (7.99)'), () => [
  L2('Lilith es la mesera gótica de tu restaurante (la 2.ª mesera que contratas; su nombre y su aspecto son los del Vestidor). Habla con ella en el local y elige Relación ♥: Confianza y Amor como con los demás.', 'Lilith is the gothic waitress at your restaurant (the 2nd waitress you hire; her name and look come from the Wardrobe). Talk to her in the restaurant and choose Relationship ♥: Trust and Love as with everyone else.'),
  L2('Le encantan las Rosas negras (tiendas y Alquimia), los cristales y las cosas antiguas; las flores de colores no le gustan.', 'She loves Black roses (shops and Alchemy), crystals and old things; she doesn\'t like colourful flowers.'),
  L2('Mientras hay turno no se puede abrazar ni besar, y no sale de paseo: está trabajando. Con 3 corazones de Amor, fuera de turno, puedes invitarla a cenar en una mesa libre (una vez al día: vida y maná al máximo y más cariño).', 'During a shift you can\'t hug or kiss her, and she won\'t go for walks: she\'s working. With 3 Love hearts, outside a shift, you can invite her to dinner at a free table (once a day: full HP and mana and more affection).'),
  L2('Con Amor 9, Confianza 8 y un Colgante de Promesa puede ser tu pareja: vive en tu casa, se casa contigo y tenéis hijos con su pelo Negro azabache, sus ojos violeta y su piel pálida mezclados con los tuyos.', 'With Love 9, Trust 8 and a Promise Pendant she can become your partner: she lives in your house, marries you and you can have children with her Jet black hair, violet eyes and pale skin mixed with yours.'),
  L2('💋 Besos (todas las personas enamorables, desde Confianza 3): en la mano, en la mejilla, en la frente (cura), de buenas noches (pareja, de noche: vida y maná al máximo) y de película. Cada uno tiene su espera; a los 10, 30, 60 y 100 besos hay regalo.', '💋 Kisses (everyone you can romance, from Trust 3): on the hand, on the cheek, on the forehead (heals), goodnight (partner, at night: full HP and mana) and movie kiss. Each has its own wait; there are gifts at 10, 30, 60 and 100 kisses.'),
  L2('🔥 Racha de cariño: cada día que tratas con tu pareja suma un día; regalos a los 3, 7, 14 y 30 días seguidos. Si un día no la ves, vuelve a empezar.', '🔥 Affection streak: each day you spend time with your partner adds a day; gifts at 3, 7, 14 and 30 days in a row. Miss a day and it starts again.'),
  L2('Hijos: ahora pueden heredar heterocromía (un ojo de cada padre) y la piel pálida si uno de los dos la tiene.', 'Children: they can now inherit heterochromia (one eye from each parent) and pale skin if either parent has it.')], () => null]);
