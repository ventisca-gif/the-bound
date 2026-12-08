// ================= v7.60: SUPERVIVENCIA 2 (las dos ediciones, solo ganchos) =================
// Todo esto pasa solo en los mapas de Supervivencia (M.svr) con un personaje de Supervivencia (svOn()):
//  - Nadar (más despacio y con más hambre) y botes (🛶, se fabrican en la mesa de trabajo) para cruzar el agua.
//  - Cama: dormir de noche pasa a la mañana, cura y fija el punto de reaparición.
//  - Monstruos de la noche que solo existen aquí: zombis, esqueletos arqueros y arañas. Al amanecer se deshacen.
//    No aparecen sobre tus suelos ni cerca de tus antorchas.
//  - Guía que te acompaña (Nilo): consejos según lo que te pase. Se puede ocultar.
//  - Suelos nuevos para cambiar la textura del suelo (césped, arena, tierra, nieve, ladrillo, musgo, tablones),
//    planos de casitas y bloques sin oro (lo que costaba oro cuesta troncos o piedra de más).
//  - Barra de hambre.

// ---------- nadar y botes ----------
it('sv_bote', { n: L2('Bote', 'Boat'), t: 'mat', stack: true, tier: 1, price: 20, icon: ['log', 1], d: L2('Llévalo en el inventario: en el agua vas en bote, mucho más rápido que nadando. Solo en Supervivencia.', 'Carry it in your inventory: on water you ride the boat, much faster than swimming. Survival only.') });
const svWaterAt = (M, x, y) => { const i = tileAt(M, Math.floor(x / 16), Math.floor(y / 16)); return i >= 0 && (M.ter[i] === T.WATER || M.ter[i] === T.DEEP); };
const svBoat = () => countItem('sv_bote') > 0;
hookAround('blockedFor', (next, M, tx, ty, L) => { if (SV.swim && M === SV.swim) { const i = tileAt(M, tx, ty); if (i >= 0 && (M.ter[i] === T.WATER || M.ter[i] === T.DEEP) && !M.solidO[i]) return false; } return next(M, tx, ty, L); });
hookAround('moveEnt', (next, M, e, dx, dy) => { if (!M || !M.svr || (e !== G.P && !e.svGuide) || !svOn()) return next(M, e, dx, dy);
  if (e === G.P && svWaterAt(M, e.x, e.y)) { const f = svBoat() ? 1.3 : 0.55; dx *= f; dy *= f; }
  SV.swim = M; try { return next(M, e, dx, dy); } finally { SV.swim = null; } });
const SV_BOAT = () => EXTRA_SPR.boat({ v: 0 });
hookAround('drawEnt', (next, e, cx, cy, ...a) => { const M = G.map;
  if (!M || !M.svr || !e || !(e.type === 'player' || e.type === 'remote' || e.svGuide) || typeof ctx === 'undefined' || !svWaterAt(M, e.x, e.y)) return next(e, cx, cy, ...a);
  const boat = e === G.P ? svBoat() : e.type === 'remote' ? !!e.svb : false, bob = Math.sin(G.t * 2 + e.x * 0.05) * 1.5;
  if (boat) { const s = SV_BOAT(); ctx.drawImage(s.c, Math.round(e.x - s.ax - cx), Math.round(e.y - s.ay - cy + bob)); const a0 = e.anim, z0 = e.z; if (a0 === 'walk' || a0 === 'idle') e.anim = 'sit'; e.z = (z0 || 0) + 4 - bob;
    try { return next(e, cx, cy, ...a); } finally { e.anim = a0; e.z = z0; if (a0 === 'walk' && Math.random() < 0.25) part(e.x - DIRV[e.dir][0] * 16, e.y + 2, { vz: 6, life: 0.6, c: '#e0f8ff', s: 2 }); } }
  // nadando: solo se ve de la cintura para arriba, con ondas alrededor
  const wy = Math.round(e.y - cy - 8 + bob), x = Math.round(e.x - cx); ctx.save(); ctx.beginPath(); ctx.rect(x - 60, wy - 120, 120, 120); ctx.clip(); ctx.translate(0, 6);
  try { next(e, cx, cy, ...a); } finally { ctx.restore(); }
  ctx.save(); ctx.strokeStyle = 'rgba(230,248,255,.75)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(x, wy + 1, 9 + Math.sin(G.t * 3) * 1.2, 3, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  if (e.anim === 'walk' && Math.random() < 0.2) part(e.x + (Math.random() - 0.5) * 10, e.y - 6, { vz: 8, life: 0.5, c: '#e0f8ff', s: 2 }); });

// ---------- cama: dormir de noche ----------
const SV_BEDS = new Set(['bed', 'bigbed', 'kidbed']);
const svNight = () => { const h = (G.time / 60) % 24; return h >= 19 || h < 6; };
function svBedNear() { const P = G.P, M = G.map; if (!M || !M.objs) return null; const dv = DIRV[P.dir], fx = P.x + dv[0] * 12, fy = P.y + dv[1] * 10 - 2;
  return M.objs.find(o => o.k === 'furn' && SV_BEDS.has(o.f) && !o.hidden && (o.fp || [[0, 0]]).some(([dx, dy]) => dist2(o.px + dx * 16, o.py + dy * 16 - 4, fx, fy) < 22 * 22)) || null; }
function svSleep(o) { const P = G.P, M = G.map; if (!M || !M.svr || P.dead) return;
  P.sv.home = [M.svr.X0 * 16 + o.px, M.svr.Y0 * 16 + o.py + 20]; P.sv.homeL = SV.lay; markDirty(true);
  if (!svNight()) { toast('🛏 ' + L2('Punto de reaparición guardado en tu cama. Solo se puede dormir de noche.', 'Respawn point saved at your bed. You can only sleep at night.'), 'quest', 4); return; }
  const near = G.ents.some(m => m.type === 'mob' && m.map === M.id && !m.remove && !m.dying && m.hp > 0 && !m.passive && dist2(m.x, m.y, P.x, P.y) < 160 * 160);
  if (near) { sfx('hurt'); toast(L2('No puedes dormir: hay monstruos cerca.', 'You cannot sleep: there are monsters nearby.'), 'warn', 3); return; }
  transition(() => { const day = Math.floor(G.time / 1440), h = (G.time / 60) % 24; G.time = (h >= 19 ? day + 1 : day) * 1440 + 6 * 60 + 5; P.hp = P.S.maxhp; P.mp = P.S.maxmp; P.poison = P.burn = 0; P.sv.hun = Math.max(0, (P.sv.hun || 0) - 12);
    for (const m of G.ents) if (m.svNight) m.remove = true; uiDirty.hud = true; markDirty(true); setTimeout(() => banner('🛏 ' + L2('Buenos días', 'Good morning'), L2('Has dormido hasta el amanecer.', 'You slept until dawn.')), 300); }); }
hookAfter('interactTarget', t => { if ((t && (t.kind === 'npc' || t.kind === 'xact' || t.kind === 'svbench')) || !svOn() || !G.map || !G.map.svr || G.P.dead) return; const o = svBedNear(); if (o) return { kind: 'svbed', o, label: svNight() ? L2('Dormir', 'Sleep') : L2('Cama', 'Bed'), icon: 'hammer' }; });
hookBefore('doInteract', () => { if (!svOn()) return; const t = interactTarget(); if (t && t.kind === 'svbed') { svSleep(t.o); return HOOK_SKIP; } if (t && t.kind === 'npc' && t.e && t.e.svGuide) { svGuideTalk(); return HOOK_SKIP; } });

// ---------- monstruos de la noche (solo en Supervivencia) ----------
HLOOKS.sv_zombi = { body: 'normal', skin: pal(['#2a4228', '#46623a', '#62804c', '#86a468']), hair: HAIRS.negro, hairStyle: 'short', eyes: 'brillo', outfit: 'rogue', main: pal(['#0e1a30', '#18284a', '#22385e', '#2e4a78', '#3e5e92']), sec: pal(['#2a1a10', '#3e2818', '#543822', '#6e4a2e', '#8a603c']), cloth: pal(['#1a1410', '#2a2018', '#3a2e22', '#4c3e2e', '#605040']), weapon: null, blush: false };
HLOOKS.sv_esq = Object.assign({}, HLOOKS.esqueleto, { weapon: { k: 'bow', tier: 2 } });
const SV_NM = { sv_zombi: [L2('Zombi', 'Zombie'), ['hum', 'sv_zombi'], 1.35, 1.15, 1.0, 34, 'aggro', [['hueso', 0.15], ['food1', 0.2]]], sv_esqueleto: [L2('Esqueleto arquero', 'Skeleton archer'), ['hum', 'sv_esq'], 1.0, 1.2, 0.9, 44, 'ranged', [['hueso', 0.5]]], sv_arana: [L2('Araña nocturna', 'Night spider'), ['bst', 'spider2', ['#0a0606', '#2a1414', '#4a2020', '#ff3a3a'], 0.9], 0.9, 1.1, 0.9, 66, 'aggro', [['seda', 0.5]]] };
for (const id in SV_NM) { const [n, art, hp, atk, def, spd, ai, drops] = SV_NM[id]; MOBS[id] = { n, art, reg: ['svnoche'], lv: [1, MAXLV], hp, atk, def, spd, ai, fam: id, group: 1, drops, svOnly: 1 }; if (id === 'sv_arana') MOBS[id].poison = 1; }
function svTorchNear(M, tx, ty, r) { for (const o of M.objs) if (o.k === 'furn' && (o.f === 'btorch' || o.f === 'lamp' || o.f === 'fireplace' || o.f === 'campfire') && !o.hidden && Math.abs(o.tx - tx) <= r && Math.abs(o.ty - ty) <= r) return true; return false; }
function svNightTick(dt) { const P = G.P, M = G.map; if (!M || !M.svr || P.dead || G.paused) return;
  const mine = G.ents.filter(e => e.type === 'mob' && e.svNight && !e.remove && e.hp > 0);
  for (const m of mine) if (m.map !== M.id || dist2(m.x, m.y, P.x, P.y) > 720 * 720) m.remove = true;
  if (!svNight() || darkness() < 0.3 || M.svr.L) { if (mine.length) for (const m of mine) if (!m.remove) { m.remove = true; burst(m.x, m.y - 10, 8, { sp: 30, up: 40, g: -20, life: 0.8, c: ['#ffb040', '#5a5a5a', '#2a2a2a'] }); } return; }
  SV.nt = (SV.nt || 0) + dt; if (SV.nt < 3.5) return; SV.nt = 0;
  const D = svDiff(), cap = { facil: 3, normal: 5, dificil: 7, imposible: 9 }[D[0]] || 5; if (mine.length >= cap) return;
  const w = svWorldPos(); if (!w) return; const d = Math.hypot(w[0] / 16, w[1] / 16);
  for (let k = 0; k < 14; k++) { const a = Math.random() * 6.283, r = 10 + Math.random() * 7, tx = Math.floor(P.x / 16 + Math.cos(a) * r), ty = Math.floor(P.y / 16 + Math.sin(a) * r), i = tileAt(M, tx, ty);
    if (i < 0 || tx < 2 || ty < 2 || tx > M.w - 3 || ty > M.h - 3) continue; const t = M.ter[i];
    if (SOLID_T[t] || WATERY[t] || t === T.LAVA || t === T.STAIRS || M.solidO[i] || M.objAt[i] >= 0 || bldAt(M, tx, ty, 0) || svTorchNear(M, tx, ty, 5)) continue;
    const q = Math.random(), mid = q < 0.45 ? 'sv_zombi' : q < 0.7 ? 'sv_esqueleto' : q < 0.88 || !MOBS.sv_hongob ? 'sv_arana' : 'sv_hongob', lv = clamp(svLv(d) + 1, 1, MAXLV);
    const m = spawnMob(mid, lv, tx * 16 + 8, ty * 16 + 8, M.lvl[i], null); m.map = M.id; m.home = { x: m.x, y: m.y }; m.svNight = 1; m.svm = 1; m.aggroR = Math.max(m.aggroR || 0, 150); m.elite = 0;
    burst(m.x, m.y - 6, 6, { sp: 20, up: 20, g: 40, life: 0.5, c: ['#3a2a1a', '#5a4a3a'] }); break; } }

// ---------- guía que te acompaña ----------
NPCS.sv_guia = { n: L2('Nilo, el guía', 'Nilo the guide'), title: L2('Guía de Supervivencia', 'Survival guide'), look: LK({ hair: HAIRS.castano, hairStyle: 'short', outfit: 'tunic', main: P5(['#1a3a1a', '#2a5a2a', '#3a7a3a', '#4e9a4a', '#6aba62']), sec: P5(['#3a2410', '#5a3a1a', '#7a5228', '#9a6c38', '#b8884c']) }), lines: [L2('¡Vamos! Te acompaño.', 'Come on! I will go with you.')] };
function svGuideTick() { const P = G.P, M = G.map; const want = svOn() && M && M.svr && !P.dead && !P.sv.noGuide;
  if (!want) { if (SV.guide) { SV.guide.remove = true; G.ents = G.ents.filter(e => e !== SV.guide); SV.guide = null; } return; }
  if (!SV.guide || !G.ents.includes(SV.guide)) { const e = spawnNPC('sv_guia', P.x + 18, P.y + 2, M.id, { L: P.L || 0 }); if (!e) return; e.svGuide = 1; e.wander = 0; e.noTalkIcon = 1; SV.guide = e; } }
hookBefore('updateNPC', (e, dt) => { if (!e || !e.svGuide) return; const P = G.P, M = G.map; if (!M) return HOOK_SKIP;
  if (e.map !== P.map) { e.map = P.map; e.x = P.x + 18; e.y = P.y + 2; e.L = P.L || 0; }
  const dv = DIRV[P.dir] || [0, 1], tx = P.x - dv[0] * 22 + (dv[1] ? 16 : 0), ty = P.y - dv[1] * 16 + (dv[1] ? 0 : 4), dx = tx - e.x, dy = ty - e.y, L = Math.hypot(dx, dy);
  if (L > 170) { e.x = tx; e.y = ty; e.L = P.L || 0; } else if (L > 2) { const sp = Math.min(L * 6, ((P.S && P.S.spd) || 70) * 1.3); if (!moveEnt(M, e, dx / L * sp * dt, dy / L * sp * dt) && L > 40) { e.x = tx; e.y = ty; e.L = P.L || 0; } }
  e.dir = L > 6 ? dirFromVec(dx, dy) : P.dir; const walking = L > 6; setAnim(e, walking ? 'walk' : 'idle', true); e.loopAnim = true; stepAnim(e, dt, walking ? 8 : 2); return HOOK_SKIP; });
function svGuideTips() { const P = G.P, S = P.sv, M = G.map, tips = [], mine = [...bldMine().values()];
  const has = k => mine.some(r => r.k === k) || countItem('bk_' + k) > 0, hun = S.hun === undefined ? 100 : S.hun;
  if (hun < 40) tips.push('🍗 ' + L2('Tienes hambre. Pesca, recoge cultivos o cocina junto a tu mesa de trabajo; también puedes comer pescado crudo desde el botón ⛏.', 'You are hungry. Fish, gather crops or cook next to your workbench; you can also eat raw fish from the ⛏ button.'));
  if (svNight()) tips.push('🌙 ' + L2('Es de noche: salen zombis, esqueletos arqueros y arañas. Sobre tus suelos y cerca de tus antorchas no aparecen. Si tienes cama, duerme hasta el amanecer.', 'It is night: zombies, skeleton archers and spiders come out. They do not appear on your floors or near your torches. If you have a bed, sleep until dawn.'));
  if (!has('workbench')) tips.push('🪵 ' + L2('Tala árboles hasta tener 4 troncos y fabrica una Mesa de trabajo (⛏ › Fabricar › Bloques y muebles). Colócala con el martillo de construcción.', 'Chop trees until you have 4 logs and craft a Workbench (⛏ › Craft › Blocks and furniture). Place it with the build hammer.'));
  if (![...SV_BEDS].some(has)) tips.push('🛏 ' + L2('Fabrica una cama con troncos: dormir de noche te lleva a la mañana y fija tu punto de reaparición.', 'Craft a bed with logs: sleeping at night takes you to the morning and sets your respawn point.'));
  if (!svBoat()) tips.push('🛶 ' + L2('El agua se cruza nadando (despacio y da hambre) o en bote: 6 troncos en la mesa de trabajo.', 'Water can be crossed by swimming (slow and makes you hungry) or by boat: 6 logs at the workbench.'));
  tips.push('🏠 ' + L2('Construye tu casa: suelos (también césped, arena, tierra, nieve…), paredes, puertas y antorchas con el martillo. En ⛏ › Fabricar hay planos de casitas que se montan solas.', 'Build your house: floors (also grass, sand, dirt, snow…), walls, doors and torches with the hammer. In ⛏ › Craft there are hut blueprints that build themselves.'));
  tips.push('⛏ ' + L2('Cuanto más lejos del inicio, mejores menas y árboles, pero monstruos más fuertes. Lo que fabriques es tu fuerza.', 'The farther from the start, the better the ores and trees, but the stronger the monsters. What you craft is your strength.'));
  return tips.slice(0, 4); }
function svGuideTalk() { const P = G.P; sfx('ui');
  openModal(`<div class="frame"><h3>🧭 ${esc(NPCS.sv_guia.n)}</h3>${svGuideTips().map(t => `<p>${esc(t)}</p>`).join('')}
    <div class="row"><button class="btn gold" id="mclose">${L2('¡Gracias!', 'Thanks!')}</button><button class="btn" id="svGHide">${L2('Que no me siga', 'Stop following me')}</button></div></div>`);
  $('#mclose').onclick = closeModal; $('#svGHide').onclick = () => { P.sv.noGuide = 1; markDirty(true); closeModal(); toast(L2('Puedes volver a llamar a Nilo desde el botón ⛏.', 'You can call Nilo again from the ⛏ button.'), 'info', 4); }; }

// ---------- suelos nuevos, planos de casitas y bloques sin oro ----------
const SV_FL = { fl_cesped: [L2('Césped', 'Grass'), 'piedra', ['#2e5a24', '#3e7a30', '#529a3c', '#74b850']], fl_arena: [L2('Suelo de arena', 'Sand floor'), 'piedra', ['#b09460', '#d0b47c', '#e2c892', '#f2dcaa']], fl_tierra: [L2('Suelo de tierra', 'Dirt floor'), 'piedra', ['#4e3820', '#6a4c2c', '#86623a', '#a07a4c']],
  fl_nieve: [L2('Suelo de nieve', 'Snow floor'), 'piedra', ['#a8b8cc', '#ccd8e6', '#e6eef8', '#ffffff']], fl_ladrillo: [L2('Suelo de ladrillo', 'Brick floor'), 'piedra', ['#5a2418', '#8a3a28', '#a84a34', '#c8b8a0']], fl_musgo: [L2('Piedra con musgo', 'Mossy stone'), 'piedra', ['#3e4a3a', '#5a6458', '#76807a', '#5a8a3a']], fl_tablon: [L2('Tablones claros', 'Light planks'), 'log', ['#8a6440', '#b08454', '#c8a070', '#e0bc8c']] };
for (const k in SV_FL) { const [n, mat, P4] = SV_FL[k]; BK[k] = { n, L: 0, cost: [[mat, 1]], tool: mat === 'log' ? 'tala' : 'mineria', tier: 1, cat: 'x', svCat: 'suelo', svOnly: 1, svP4: P4 }; BK_KEYS.push(k); it('bk_' + k, { n, t: 'mat', bk: k, stack: true, tier: 1, price: 5, icon: ['bk', k] }); }
const SV_FLC = {};
hookAround('floorSpr', (next, k, v) => { const b = BK[k]; if (!b || !b.svP4) return next(k, v); const key = k + v; if (SV_FLC[key]) return SV_FLC[key]; const p = new Pix(16, 16), P4 = b.svP4.map(c => C(c)), h = (a, b2, s) => hash2(a + v * 31, b2, s);
  p.rect(0, 0, 16, 16, P4[1]);
  if (k === 'fl_ladrillo') { for (let y = 0; y < 16; y += 4) { p.hl(0, y, 16, P4[3]); const o = (y >> 2) % 2 ? 4 : 0; for (let x = o; x < 16; x += 8) p.vl(x, y, 4, P4[3]); for (let x = 0; x < 16; x++) if (h(x, y, 7) < 0.3) p.set(x, y + 2, P4[2]); } }
  else if (k === 'fl_tablon') { p.rect(0, 0, 16, 16, P4[2]); for (let y = 0; y < 16; y += 4) { p.hl(0, y, 16, P4[1]); p.hl(0, y + 1, 16, P4[3]); p.vl(((y >> 2) * 5 + v * 7) % 16, y + 1, 3, P4[0]); } }
  else if (k === 'fl_musgo') { p.hl(0, 0, 16, P4[0]); p.vl(0, 0, 16, P4[0]); p.hl(0, 8, 16, P4[0]); p.vl(v ? 6 : 10, 0, 8, P4[0]); p.vl(v ? 11 : 4, 8, 8, P4[0]); for (let n = 0; n < 22; n++) { const x = Math.floor(h(n, 1, 3) * 16), y = Math.floor(h(n, 2, 4) * 16); p.set(x, y, P4[3]); if (n % 3 === 0) p.set(Math.min(15, x + 1), y, P4[3]); } }
  else { for (let n = 0; n < 34; n++) p.set(Math.floor(h(n, 1, 5) * 16), Math.floor(h(n, 2, 6) * 16), n % 3 === 0 ? P4[0] : n % 3 === 1 ? P4[2] : P4[3]);
    if (k === 'fl_cesped') for (let n = 0; n < 6; n++) { const x = Math.floor(h(n, 3, 8) * 15), y = 2 + Math.floor(h(n, 4, 9) * 13); p.vl(x, y - 2, 2, P4[3]); p.set(x + 1, y - 1, P4[2]); } }
  return (SV_FLC[key] = p.canvas()); });
// lo que en el modo Normal cuesta oro, en Supervivencia cuesta troncos o piedra de más (allí no hay tiendas); los suelos nuevos solo salen en Supervivencia
const SV_BKO = {};
function svBkCosts(on) { for (const k of BK_KEYS) { const b = BK[k]; if (!b) continue; if (!SV_BKO[k]) SV_BKO[k] = { cost: b.cost, gold: b.gold };
  const o = SV_BKO[k]; if (b.svOnly) { b.cat = on ? b.svCat : 'x'; continue; } if (!o.gold || b.cat === 'x' || b.sys) continue;
  if (on) { const mat = b.tool === 'mineria' ? 'piedra' : 'log', n = clamp(Math.ceil(o.gold / 80), 1, 12), c = (o.cost || []).map(x => x.slice()), f = c.find(x => x[0] === mat); if (f) f[1] += n; else c.push([mat, n]); b.cost = c; b.gold = 0; }
  else { b.cost = o.cost; b.gold = o.gold; } } }
hookAfter('startGame', () => { try { svBkCosts(svOn()); } catch (e) { errOnce('sv bk', e); } });
// planos de casitas: se montan solas delante de ti (suelo dentro, paredes alrededor y puerta abajo)
const SV_HUTS = [['wood', L2('Casita de madera (5×5)', 'Wooden hut (5×5)'), 'log', 30, 'w_wood', 'door_wood', 'fl_wood'], ['stone', L2('Casita de piedra (5×5)', 'Stone hut (5×5)'), 'piedra', 40, 'w_stone', 'door_stone', 'fl_stone'], ['big', L2('Casa de madera (7×6) con ventanas', 'Wooden house (7×6) with windows'), 'log', 52, 'w_wood', 'door_wood', 'fl_wood']];
function svHutPlan(h) { const P = G.P, M = G.map, big = h[0] === 'big', W = big ? 7 : 5, H = big ? 6 : 5, dv = DIRV[P.dir] || [0, 1], ptx = Math.floor(P.x / 16), pty = Math.floor(P.y / 16);
  const x0 = dv[0] > 0 ? ptx + 2 : dv[0] < 0 ? ptx - 1 - W : ptx - (W >> 1), y0 = dv[1] > 0 ? pty + 2 : dv[1] < 0 ? pty - 1 - H : pty - (H >> 1), out = [], L0 = M.lvl[tileAt(M, ptx, pty)];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const tx = x0 + x, ty = y0 + y, edge = x === 0 || y === 0 || x === W - 1 || y === H - 1, door = edge && y === H - 1 && x === (W >> 1), win = big && edge && y === 0 && (x === 2 || x === W - 3);
    out.push({ x: tx, y: ty, k: door ? h[5] : win ? 'w_woodwin' : edge ? h[4] : h[6] }); if (!edge || door) out.push({ x: tx, y: ty, k: h[6] }); }
  // árboles, rocas y arbustos del sitio se quitan solos (como con el martillo); otras cosas no
  const clr = new Map(); let ok = true;
  for (const r of out) { const i = tileAt(M, r.x, r.y); if (i < 0 || M.lvl[i] !== L0 || (r.x === ptx && r.y === pty) || !bldZone(M, r.x, r.y) || !bldGroundOk(M, r.x, r.y) || bldAt(M, r.x, r.y, BK[r.k].L)) { ok = false; break; }
    const oi = M.objAt[i]; if (oi >= 0) { const o = M.objs[oi]; if (!o || o.bk || !CLR_K.has(o.k)) { ok = false; break; } clr.set(o.id, o); } }
  return { ok, out, clr: [...clr.values()] }; }
function svBuildHut(h) { const P = G.P, M = G.map; if (!M || !M.svr) return; const have = h[2] === 'log' ? logCount() : countItem(h[2]);
  if (have < h[3]) { sfx('hurt'); toast(L2('Te faltan materiales', 'You are missing materials') + ': ' + h[3] + ' ' + (h[2] === 'log' ? L2('troncos', 'logs') : ITEMS[h[2]].n), 'warn', 3); return; }
  const pl = svHutPlan(h); if (!pl.ok) { sfx('hurt'); toast(L2('No cabe aquí: busca un sitio llano y despejado delante de ti (sin árboles ni rocas) dentro de la zona donde se puede construir.', 'It does not fit here: find a flat, clear spot in front of you (no trees or rocks) inside the area where you can build.'), 'warn', 5); return; }
  for (const o of pl.clr) bldPut({ m: M.id, x: o.tx, y: o.ty, L: 2, k: 'clr' }); if (pl.clr.length) { bldSave(); bldApply(M); }
  if (pl.out.some(r => !bldCanPlace(M, r.k, r.x, r.y))) { for (const o of pl.clr) bldDel(M.id, o.tx, o.ty, 2); bldSave(); bldApply(M); sfx('hurt'); toast(L2('No cabe aquí: busca un sitio llano y despejado delante de ti (sin árboles ni rocas) dentro de la zona donde se puede construir.', 'It does not fit here: find a flat, clear spot in front of you (no trees or rocks) inside the area where you can build.'), 'warn', 5); return; }
  for (const o of pl.clr) { if (o.k === 'tree') giveItem('log' + Math.min(11, WOODT[o.sp] || 1), 2, true); else if (o.k === 'rock') giveItem('piedra', 3, true); }
  if (h[2] === 'log') takeLogs(h[3]); else takeItem(h[2], h[3]);
  for (const r of pl.out) bldPut({ m: M.id, x: r.x, y: r.y, L: BK[r.k].L, k: r.k }); bldSave(); bldApply(M); sfx('forge'); closeModal(); banner('🏠 ' + h[1], L2('¡Tu casita está lista!', 'Your hut is ready!')); markDirty(true); }
function svBoatCraft() { if (!svNearBench()) return; if (logCount() < 6) { sfx('hurt'); toast(L2('Te faltan materiales', 'You are missing materials') + ': 6 ' + L2('troncos', 'logs'), 'warn', 3); return; } takeLogs(6); giveItem('sv_bote', 1); sfx('forge'); toast('🛶 ' + L2('¡Bote listo! Llévalo en el inventario y entra al agua.', 'Boat ready! Carry it in your inventory and go into the water.'), 'loot', 4); markDirty(true); }
// filas nuevas en ⛏ › Fabricar
hookAfter('svCraftMenu', () => { try { const L = document.querySelector('#modal .slist'); if (!L || L.querySelector('[data-svh]')) return; const near = svNearBench(), d = document.createElement('div');
  d.innerHTML = `<div class="srow ${near ? '' : 'dim'}"><div class="sn"><b>🛶 ${L2('Bote', 'Boat')}</b><small>6 ${L2('troncos', 'logs')} · ${L2('para cruzar el agua deprisa', 'to cross water quickly')}</small></div><button class="btn sm" id="svBoatB" ${near ? '' : 'disabled'}>${L2('Fabricar', 'Craft')}</button></div>
    ${SV_HUTS.map((h, i) => `<div class="srow"><div class="sn"><b>🏠 ${esc(h[1])}</b><small>${h[3]} ${h[2] === 'log' ? L2('troncos', 'logs') : esc(ITEMS[h[2]].n)} · ${L2('se monta delante de ti', 'builds in front of you')}</small></div><button class="btn sm" data-svh="${i}">${L2('Construir', 'Build')}</button></div>`).join('')}`;
  const after = L.firstElementChild ? L.firstElementChild.nextSibling : null; while (d.firstChild) L.insertBefore(d.firstChild, after); const bb = L.querySelector('#svBoatB'); if (bb) bb.onclick = svBoatCraft; L.querySelectorAll('[data-svh]').forEach(b => b.onclick = () => svBuildHut(SV_HUTS[+b.dataset.svh])); } catch (e) { errOnce('sv craft2', e); } });
// el guía se puede volver a llamar desde el menú ⛏
hookAfter('svMenu', () => { try { const P = G.P; if (!P.sv || !P.sv.noGuide) return; const row = document.querySelector('#modal .row'); if (!row || row.querySelector('#svGShow')) return; const b = document.createElement('button'); b.className = 'btn'; b.id = 'svGShow'; b.textContent = '🧭 ' + L2('Llamar al guía', 'Call the guide'); b.onclick = () => { P.sv.noGuide = 0; markDirty(true); closeModal(); }; row.appendChild(b); } catch (e) { } });
// el bote se ve en los demás jugadores
hookAfter('socialPresence', (r, o) => { if (o && svOn() && G.map && G.map.svr) o.svb = svBoat() ? 1 : 0; });
hookAfter('socialRecv', (res, r, pr) => { if (r) r.svb = pr && pr.svb ? 1 : 0; });

// ---------- tick ----------
V33_TICKS.push(dt => { const P = G.P; if (!P) return; svGuideTick(); if (!svOn() || !G.map || !G.map.svr) return;
  try { svNightTick(dt || 0.016); } catch (e) { errOnce('sv night', e); }
  if (svWaterAt(G.map, P.x, P.y) && !svBoat() && !P.dead && !G.paused) P.sv.hun = Math.max(0, (P.sv.hun === undefined ? 100 : P.sv.hun) - (dt || 0.016) * 0.12); });

// ---------- que Supervivencia no toque el progreso del modo Normal ----------
// botones del mundo normal que en Supervivencia no tienen sentido (torre, taxi, casa, vida en la ciudad, historia, transformaciones, modos online del mundo)
{ const st = document.createElement('style'); st.textContent = `body.gmsv #bTower,body.gmsv #bV77Taxi,body.gmsv #bV74Home,body.gmsv #bV74Life,body.gmsv #bPtW,body.gmsv #bCor,body.gmsv #bBook,body.gmsv #bTrans,body.gmsv #bTree,body.gmsv #bOnl,body.gmsv #bkOpen,body.gmsv #mountBtn{display:none!important}`; document.head.appendChild(st); }
// «¿Qué hago ahora?» da los consejos del guía
document.addEventListener('click', ev => { if (!svOn() || !ev.target || !ev.target.closest || !ev.target.closest('#bQh')) return; ev.preventDefault(); ev.stopImmediatePropagation(); try { document.body.classList.remove('hubOpen'); } catch (e) { } svGuideTalk(); }, true);
// sin pasar objetos entre modos: ni el baúl compartido entre héroes, ni el mercado de jugadores, ni el correo con alguien que juega el otro modo
const svNoShare = () => toast('⛏ ' + L2('En Supervivencia el progreso va aparte: no se pueden pasar objetos con el modo Normal.', 'In Survival progress is separate: items cannot be passed to or from Normal mode.'), 'warn', 4);
hookBefore('openBank', () => { if (svOn()) { svNoShare(); return HOOK_SKIP; } });
hookBefore('openMarket', () => { if (svOn()) { svNoShare(); return HOOK_SKIP; } });
hookBefore('mailSend', r => { if (svOn() || (r && r.svs)) { svNoShare(); return HOOK_SKIP; } });
// el Salón de héroes y las clasificaciones guardan tu personaje del modo Normal (no el nivel de Supervivencia)
hookBefore('netHero', () => { if (svOn()) return HOOK_SKIP; });
// modo daltónico desde el arranque (título y creación incluidos), en cualquier modo
hookAfter('refreshTitle', () => { try { cbApply(); } catch (e) { } });
hookAfter('startGame', () => { try { cbApply(); } catch (e) { } });
setTimeout(() => { try { cbApply(); } catch (e) { } }, 0);
