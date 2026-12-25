// ============================================================
// 8.33 · LOS DOS PUGS, COMIDA PARA LAS MASCOTAS Y VARIAS MASCOTAS EN CASA (las dos ediciones)
// Sergio: «el primer día que te den este pug de mascota y a los que ya hayan pasado el día 1 que también se lo den; los dos
// estilos, serán mascotas distintas; que puedas darles comida y que se puedan quedar en casa como cada mascota».
// - Pug Canela (estilo The Bound) y Pug Bruno (estilo Esculpido): hojas a 2× de tools/art/mascotas/hornear_pugs.py, con
//   caminata de 8 cuadros, mordisco y su propia animación de comer. La hoja solo se abre si alguien lleva o ve un pug.
// - Regalo: van dentro del regalo diario la primera vez (P.pugG). Quien ya lo recogía los recibe una sola vez al entrar.
// - Comida: 🐾 Mascotas › Dar de comer, o en casa. Croquetas (Dina, en Albor) o cualquier plato. Cada mascota come 3 veces
//   al día y sube su vínculo; el cuenco se ve en el mapa y la mascota come de verdad.
// - En casa: antes solo cabía una (P.petHome); ahora hasta 4 (las demás en P.petHomeX).
// ============================================================
SAVEKEYS.push('pugG', 'petFed', 'petHomeX');
const PUG_IDX = { walk: 0, atk: 8, idle: 16, hurt: 16, eat: 20 }, PUG_FR = { walk: 8, atk: 8, idle: 4, hurt: 1, eat: 4 }, PUG_ATL = {};
Object.assign(PETS, {
  pug_canela: { n: L2('Pug Canela', 'Cinnamon the Pug'), d: L2('+5 % de vida máxima. Le encantan las croquetas.', '+5% max HP. Loves kibble.'), price: 0, gift1: 1, look: { b: '#d2ae80', b2: '#fdf0d6' } },
  pug_bruno: { n: L2('Pug Bruno', 'Bruno the Pug'), d: L2('Muerde a tus enemigos (25 % de tu ataque).', 'Bites your enemies (25% of your attack).'), price: 0, gift1: 1, act: 'bite', look: { b: '#d8b98e', b2: '#fffaf0' } },
});
hookAfter('petStats', (r, P, S) => { if (P && P.pet === 'pug_canela') S.maxhp = Math.round(S.maxhp * 1.05); });
// ---------- dibujo: hoja a 2× con la fila derecha en espejo; a la mitad para el modo optimizado ----------
function pugAtlas(k) { if (PUG_ATL[k]) return PUG_ATL[k]; const S = PUG_SRC[k], N = 24, w = S.w >> 1, h = S.h >> 1, lo = mkCanvas(w * N, h * 4), hi = mkCanvas(S.w * N, S.h * 4), I = new Image();
  const A = PUG_ATL[k] = { pug: k, img: lo, hi, ok: 0, cb: [], fw: w, fh: h, ax: w >> 1, ay: S.ay >> 1, idx: PUG_IDX, frames: PUG_FR, blitHD(c, col, row, x, y, W, H) { c.drawImage(hi, col * S.w, row * S.h, S.w, S.h, x, y, W, H); } };
  I.onload = () => { const g = hi.getContext('2d'); g.imageSmoothingEnabled = false; for (let r = 0; r < 3; r++) g.drawImage(I, 0, r * S.h, S.w * N, S.h, 0, (r === 2 ? 3 : r) * S.h, S.w * N, S.h);
    for (let c = 0; c < N; c++) { g.save(); g.translate((c + 1) * S.w, 2 * S.h); g.scale(-1, 1); g.drawImage(I, c * S.w, S.h, S.w, S.h, 0, 0, S.w, S.h); g.restore(); }
    const l = lo.getContext('2d'); l.imageSmoothingEnabled = true; l.drawImage(hi, 0, 0, lo.width, lo.height); A.ok = 1; for (const f of A.cb.splice(0)) try { f(); } catch (e) { errOnce('pug', e); } };
  I.src = S.src; return A; }
hookAround('petAtlas', (next, k) => typeof PUG_SRC === 'object' && PUG_SRC[k] ? pugAtlas(k) : next(k));
// retrato quieto en un lienzo de la interfaz
function pugFace(cv, k) { const A = pugAtlas(k), f = () => { const S = PUG_SRC[k], x = cv.getContext('2d'); x.clearRect(0, 0, cv.width, cv.height); x.imageSmoothingEnabled = false; const w = Math.min(S.w, 52), h = Math.min(S.ay + 2, 50), z = Math.min(cv.width / w, cv.height / h); x.drawImage(A.hi, 16 * S.w + (S.w - w) / 2, S.ay + 2 - h, w, h, (cv.width - w * z) / 2, cv.height - h * z, w * z, h * z); }; if (A.ok) f(); else A.cb.push(f); }
// ---------- comida ----------
XM_ICON_EXTRA.croquetas = (g, r, el) => { el(32, 47, 24, 11, '#7a1018'); r(8, 36, 48, 12, '#a01822'); el(32, 36, 24, 9, '#e84a4a'); el(32, 36, 20, 7, '#5a0c14'); r(12, 41, 3, 8, '#f07a6a'); r(25, 47, 14, 4, '#fff0d8'); el(25, 47, 3, 3, '#fff0d8'); el(25, 51, 3, 3, '#fff0d8'); el(39, 47, 3, 3, '#fff0d8'); el(39, 51, 3, 3, '#fff0d8');
  for (const [x, y, c] of [[20, 33, 0], [28, 36, 1], [37, 35, 0], [44, 33, 1], [24, 27, 1], [33, 28, 0], [41, 27, 1], [30, 20, 0], [37, 21, 1]]) { el(x, y, 5, 5, '#4a2410'); el(x, y - 1, 4, 4, c ? '#a8682e' : '#c08040'); r(x - 2, y - 4, 3, 2, '#f0c080'); } };
it('croquetas', { n: L2('Croquetas para mascotas', 'Pet kibble'), t: 'mat', stack: true, price: 60, rar: 1, icon: ['xmi', 'croquetas'], d: L2('La comida favorita de cualquier mascota. Dásela en 🐾 Mascotas › Dar de comer. La vende Dina, en Albor.', 'Any pet\'s favorite food. Feed it in 🐾 Pets › Feed. Sold by Dina in Albor.') });
const PF_MAX = 3, PF_BOWL = [];
function pfToday(k) { const P = G.P, d = v6Today(); if (!P.petFed || P.petFed.d !== d) P.petFed = { d, n: {} }; return P.petFed.n[k] | 0; }
const pfBond = id => id === 'croquetas' ? 8 : Math.min(10, 4 + Math.floor((ITEMS[id].food || 0) / 5));
function pfFoods() { const m = new Map(); for (const s of G.P.inv) if (s && ITEMS[s.id] && (s.id === 'croquetas' || (ITEMS[s.id].t === 'cons' && ITEMS[s.id].food > 0))) m.set(s.id, (m.get(s.id) || 0) + (s.q || 1)); return [...m].sort((a, b) => (b[0] === 'croquetas') - (a[0] === 'croquetas') || ITEMS[a[0]].price - ITEMS[b[0]].price); }
// el cuenco, a 2×: lleno, a medias y vacío
function pfBowl(i) { if (!PF_BOWL[i]) PF_BOWL[i] = r7Art(18, 13, (g, r, el) => { el(18, 17, 15, 6, '#7a1018'); r(3, 11, 30, 7, '#b01c28'); el(18, 11, 15, 5, '#f05a50'); el(18, 11, 12, 3, '#4a0a12'); r(6, 14, 2, 5, '#ff9a88'); r(13, 17, 10, 2, '#fff0d8'); r(12, 16, 2, 4, '#fff0d8'); r(22, 16, 2, 4, '#fff0d8');
  if (i < 2) for (const [x, y, c] of (i ? [[12, 11, 0], [18, 12, 1], [24, 11, 0]] : [[10, 10, 0], [15, 11, 1], [21, 11, 0], [26, 10, 1], [14, 7, 1], [19, 6, 0], [23, 7, 1]])) { el(x, y, 3, 2, '#5a2e14'); el(x, y - 1, 2, 2, c ? '#b07034' : '#cc8c48'); r(x - 1, y - 2, 1, 1, '#ffd8a0'); } }); return PF_BOWL[i]; }
function pfStart(e, k, id) { const P = G.P; e.eat = 3.4; e.eatK = k; e.biteT = 0; e.goal = null; e.dir = e.x < P.x ? 'right' : 'left'; e.z = 0; setAnim(e, e.atlas && e.atlas.pug ? 'eat' : 'idle'); pfBowl(0); pfBowl(1); pfBowl(2); }
function pfTick(e, dt) { e.eat -= dt; e.eatN = (e.eatN || 0) + dt; stepAnim(e, dt, e.atlas && e.atlas.pug ? 9 : 4); if (!(e.atlas && e.atlas.pug)) e.z = Math.max(0, Math.sin(G.t * 14)) * 1.6;
  if (e.eat > .7 && e.eatN > .22) { e.eatN = 0; const s = e.dir === 'left' ? -1 : 1; part(e.x + s * (17 + Math.random() * 5), e.y - 3, { z: 4, vz: 26, vx: (Math.random() - .5) * 26, life: .4, c: Math.random() < .5 ? '#cc8c48' : '#8a5020', s: 1 }); }
  if (e.eat <= 0) { e.eat = 0; e.z = 0; setAnim(e, 'idle'); for (let i = 0; i < 4; i++) floatText(e.x + (Math.random() - .5) * 18, e.y - 22 - i * 4, '♥', '#ff7ab0'); sfx('quest'); } }
hookBefore('petTick', dt => { const e = PETE, P = G.P; if (!e || (!e.eat && !e.biteT)) return;
  if (e.remove || !P || P.dead || P.riding || e.map !== P.map || e.pid !== P.pet || dist2(e.x, e.y, P.x, P.y) > 170 * 170) { e.eat = 0; e.biteT = 0; return; }
  if (e.eat > 0) pfTick(e, dt); else { e.biteT = Math.max(0, e.biteT - dt); stepAnim(e, dt, 15); if (!e.biteT) setAnim(e, 'idle'); } return HOOK_SKIP; });
hookAfter('petTick', (r, dt) => { const e = PETE; if (!e || !e.atlas || !e.atlas.pug) return; if (e.anim === 'atk' && !e.biteT) { e.biteT = .5; e.af = 1; } else if (e.anim === 'walk') e.at += dt * .5; });   // el mordisco se ve entero; 8 cuadros de paso
hookBefore('updateRemoteExtra', (e, dt) => { if (e && e.eat > 0 && e.type === 'hpet') { pfTick(e, dt); return HOOK_SKIP; } });
hookAfter('drawEnt', (r, e, cx, cy) => { if (!e || !(e.eat > 0)) return; const s = e.scale || 1, d = e.dir === 'left' ? -1 : 1, c = pfBowl(e.eat > 2.2 ? 0 : e.eat > 1 ? 1 : 2); ctx.drawImage(c, Math.round(e.x - cx + d * 18 * s - 9), Math.round(e.y - cy - 8), 18, 13); });
function petFeed(k, id, e) { const P = G.P; if (!PETS[k] || !ITEMS[id] || countItem(id) < 1) return false; const n = pfToday(k); if (n >= PF_MAX) { toast(PETS[k].n + ': ' + L2('está llena, vuelve mañana.', 'is full, come back tomorrow.'), 'info'); return false; }
  takeItem(id, 1); P.petFed.n[k] = n + 1; const b = pfBond(id), k0 = P.pet; P.pet = k; try { addBond(b); } finally { P.pet = k0; } if (e && !e.remove && e.map === P.map) pfStart(e, k, id);
  toast('🍖 ' + PETS[k].n + ': ' + L2('¡qué rico!', 'yummy!') + ' ♥ +' + b + ' (' + (n + 1) + '/' + PF_MAX + ' ' + L2('hoy', 'today') + ')', 'quest'); markDirty(true); return true; }
function pfOpen(k, e) { const P = G.P, L = pfFoods(), n = pfToday(k);
  openModal(`<div class="frame"><h3>🍖 ${L2('Dar de comer', 'Feed')} · ${esc(PETS[k].n)}</h3><p class="hint">${L2('Cada mascota come 3 veces al día. Comer sube su vínculo: crece y se hace más fuerte.', 'Each pet eats 3 times a day. Eating raises its bond: it grows and gets stronger.')} <b>${n}/${PF_MAX}</b></p><div class="slist">${n >= PF_MAX ? `<p class="hint">😴 ${L2('Hoy ya ha comido bastante.', 'It has eaten enough today.')}</p>` : L.length ? L.map(([id, q]) => `<div class="srow">${iconHTML(ITEMS[id].icon, 28)}<div class="sn"><b>${esc(ITEMS[id].n)}</b><small>×${q} · ♥ +${pfBond(id)}</small></div><button class="btn sm gold" data-pf="${id}">${L2('Dar', 'Give')}</button></div>`).join('') : `<p class="hint">${L2('No llevas comida. Dina, la cuidadora de mascotas de Albor, vende croquetas; también sirve cualquier plato cocinado.', 'You have no food. Dina, the pet keeper in Albor, sells kibble; any cooked dish works too.')}</p>`}</div><div class="row">${!L.length && n < PF_MAX ? `<button class="btn" id="pfGo">🧭 ${L2('Ir con Dina', 'Go to Dina')}</button>` : ''}<button class="btn" id="pfX">${L2('Cerrar', 'Close')}</button></div></div>`);
  $('#pfX').onclick = closeModal; const g = $('#pfGo'); if (g) g.onclick = () => { closeModal(); const d = G.world && (G.world.npcDefs || []).find(q => q.id === 'cuidadora'); if (d) setWp({ loc: [d.x, d.y], m: 'world', t: '🐾 Dina' }); };
  $$('#modal [data-pf]').forEach(b => b.onclick = () => { closeModal(); petFeed(k, b.dataset.pf, e); }); }
DLG_HOOKS.push((npc, opts) => { if (npc.id !== 'cuidadora') return; opts.push({ label: L2('Comprar 5 croquetas (300 de oro)', 'Buy 5 pet kibble (300 gold)'), icon: ['paw'], fn: () => { const P = G.P; if (P.gold < 300) { toast(L2('No tienes suficiente oro', 'Not enough gold'), 'warn'); return; } if (!giveItem('croquetas', 5)) return; P.gold -= 300; sfx('coin'); markDirty(true); } }); });
// ---------- varias mascotas en casa ----------
const PH_MAX = 4, phX = P => (P.petHomeX = Array.isArray(P.petHomeX) ? P.petHomeX.filter((k, i, a) => PETS[k] && k !== P.petHome && a.indexOf(k) === i) : []);
const phAll = P => P.petHome && PETS[P.petHome] ? [P.petHome, ...phX(P)] : [];
function phSpawn(M) { const P = G.P; if (!M || !P || !P.petHome) return; const S = G.ents, base = S.find(e => e.type === 'hpet' && e.map === M.id && !e.remove); if (!base) return;
  const bx = Math.floor(base.x / 16), by = Math.floor((base.y - 1) / 16), used = new Set(S.filter(e => e.map === M.id && !e.remove && (e.type === 'hpet' || e.type === 'kid' || e.type === 'npc')).map(e => Math.floor(e.x / 16) + ',' + Math.floor((e.y - 1) / 16)));
  const free = (x, y) => { const i = tileAt(M, x, y); return i >= 0 && !SOLID_T[M.ter[i]] && !(M.objAt && M.objAt[i] >= 0) && (!M.inMask || M.inMask[i] || M.ter[i] === T.FLOOR || M.ter[i] === T.CARPET) && !used.has(x + ',' + y); };
  for (const k of phX(P)) { if (S.some(e => e.type === 'hpet' && e.map === M.id && e.pid === k && !e.remove)) continue; let q = null; for (let r = 1; r < 8 && !q; r++) for (let dy = -r; dy <= r && !q; dy++) for (let dx = -r; dx <= r; dx++) if (free(bx + dx, by + dy)) { q = [bx + dx, by + dy]; break; }
    if (!q) q = [bx, by]; used.add(q.join()); const ev = petEvo(k), e = { type: 'hpet', pid: k, atlas: petAtlas(k), x: q[0] * 16 + 8, y: q[1] * 16 + 10, L: base.L || 0, map: M.id, dir: 'down', anim: 'idle', af: 0, at: 0, wt: 1 + Math.random() * 2, name: PETS[k].n }; if (ev) e.scale = PET_EVO[ev][2]; S.push(e); } }
hookAfter('makeHome', (M, id) => { if (id !== 'visita' && M && M.id !== 'visita') phSpawn(M); });
hookBefore('petStayHome', () => { const P = G.P; if (!P.pet || !P.petHome || P.petHome === P.pet) return; P.petHomeX = [P.petHome, ...phX(P)].filter(k => k !== P.pet).slice(0, PH_MAX - 1); });
// llevarse una que estaba en casa (desde su tarjeta o en persona) la quita de allí; las demás se quedan donde estaban
hookBefore('setPet', k => { const P = G.P; if (!P || !k || !PETS[k]) return; const X = phX(P); if (P.petHome === k) P.petHome = X.shift() || null; else if (X.includes(k)) X.splice(X.indexOf(k), 1); else return; for (const e of G.ents) if (e.type === 'hpet' && e.pid === k) e.remove = true; });
hookAround('petTakeAlong', next => { const P = G.P, k = P.petHome, st = G.ents.filter(e => e.type === 'hpet' && !e.remove && e.pid !== k); next(); for (const e of st) { e.remove = false; if (!G.ents.includes(e)) G.ents.push(e); } if (!P.petHome) P.petHome = phX(P).shift() || null; phX(P); markDirty(); });
hookBefore('doInteract', it => { it = it || interactTarget(); if (!it || it.kind !== 'hpet' || !it.e) return; const P = G.P, k = it.e.pid, X = phX(P); if (k !== P.petHome && X.includes(k)) { X[X.indexOf(k)] = P.petHome; P.petHome = k; } });
hookAfter('doInteract', () => { const p = $('#hpPlay'), P = G.P; if (!p || $('#modal').hidden || $('#hpFeed')) return; const e = G.ents.find(q => q.type === 'hpet' && !q.remove && q.map === P.map && q.pid === P.petHome); if (!e) return;
  const b = document.createElement('button'); b.className = 'btn'; b.id = 'hpFeed'; b.textContent = '🍖 ' + L2('Dar de comer', 'Feed'); b.onclick = () => pfOpen(e.pid, e); p.insertAdjacentElement('afterend', b); });
// ---------- panel 🐾 Mascotas ----------
hookAfter('renderPets', (r, B) => { const P = G.P, H = B || $('#mbody'); if (!H || !P) return; const home = phAll(P);
  H.querySelectorAll('[data-petc]').forEach(cv => { const k = cv.dataset.petc, D = PETS[k]; if (!D) return; if (PUG_SRC[k]) pugFace(cv, k); const c = cv.closest('.petc'), sm = c && c.querySelectorAll('.sn small'), lab = sm && sm[sm.length - 1]; if (!lab) return;
    if (D.gift1 && !(P.pets || []).includes(k)) lab.textContent = '🎁 ' + L2('Regalo diario del primer día', 'First-day daily gift'); else if (home.includes(k) && P.pet !== k) lab.textContent = '🏠 ' + L2('En casa', 'At home'); });
  const pat = H.querySelector('#petPat'); if (pat && P.pet && !H.querySelector('#petFeedB')) { const b = document.createElement('button'); b.className = 'btn sm'; b.id = 'petFeedB'; b.textContent = '🍖 ' + L2('Dar de comer', 'Feed') + ' ' + pfToday(P.pet) + '/' + PF_MAX; b.onclick = () => { closePanel(); pfOpen(P.pet, PETE); }; pat.insertAdjacentElement('afterend', b); }
  if (home.length > 1) { const p = document.createElement('p'); p.className = 'hint'; p.textContent = '🏠 ' + L2('En casa', 'At home') + ' (' + home.length + '/' + PH_MAX + '): ' + home.map(k => PETS[k].n).join(', '); H.appendChild(p); } });
// ---------- regalo del primer día ----------
function pugGive() { const P = G.P; if (!P || P.pugG) return; P.pugG = 1; givePet('pug_canela', true); givePet('pug_bruno', true); giveItem('croquetas', 10, true); banner('🐶 ' + L2('¡Dos pugs para ti!', 'Two pugs for you!'), L2('Elige cuál te acompaña en 🐾 Mascotas. El otro puede quedarse en casa.', 'Choose which one joins you in 🐾 Pets. The other can stay at home.')); sfx('level'); markDirty(true); }
const pugCard = () => `<div class="pugcard"><p>🐶 <b>${L2('Tus primeras mascotas', 'Your first pets')}</b></p><div class="pugrow">${['pug_canela', 'pug_bruno'].map(k => `<div><canvas width="104" height="100" data-pugf="${k}"></canvas><b>${esc(PETS[k].n)}</b><small>${esc(PETS[k].d)}</small></div>`).join('')}</div><p>+ 10 ${esc(ITEMS.croquetas.n)}</p></div>`;
const pugPaint = () => $$('#modal [data-pugf]').forEach(cv => pugFace(cv, cv.dataset.pugf));
hookAfter('dailyCheck', () => { const P = G.P; if (!P || !P.S || P.pugG || P.ghost || svOn()) return; const m = $('#modal'), b = $('#dlOk');
  if (!m.hidden && b) { if (b.dataset.pug) return; b.dataset.pug = '1'; b.closest('.row').insertAdjacentHTML('beforebegin', pugCard()); pugPaint(); const f = b.onclick; b.onclick = () => { f(); pugGive(); }; return; }
  if (!P.dailyR || !m.hidden || !$('#dialog').hidden || !$('#panel').hidden || ACT.k || SCENE || qolBusy()) return;   // ya había recogido su primer regalo antes de la 8.33
  openModal(`<div class="frame"><h3>🎁 ${L2('Regalo del primer día', 'First-day gift')}</h3><p class="hint">${L2('Ahora el primer regalo diario trae dos mascotas. Como tú ya lo recogiste, aquí tienes las tuyas.', 'The first daily gift now includes two pets. You already collected yours, so here they are.')}</p>${pugCard()}<div class="row"><button class="btn gold" id="pugOk">🎁 ${L2('Recoger', 'Collect')}</button></div></div>`); pugPaint(); $('#pugOk').onclick = () => { closeModal(); pugGive(); }; });
{ const st = document.createElement('style'); st.textContent = '.pugcard{border:1px solid #ffd040;border-radius:.5em;padding:.3em .6em;margin:.4em 0;background:rgba(255,208,64,.08);text-align:center}.pugcard p{margin:.25em 0}.pugrow{display:flex;gap:.8em;justify-content:center}.pugrow>div{flex:1;max-width:13em;display:flex;flex-direction:column;align-items:center}.pugrow canvas{width:5.2em;height:5em;image-rendering:pixelated}'; document.head.appendChild(st); }
if (typeof GSIS !== 'undefined') GSIS.unshift(['v833pug', '🐶 ' + L2('Pugs, comida y mascotas en casa', 'Pugs, pet food and pets at home'), () => [
  L2('El primer regalo diario trae dos mascotas: Pug Canela (+5 % de vida) y Pug Bruno (muerde a tus enemigos). Elige cuál te acompaña en 🐾 Mascotas.', 'The first daily gift includes two pets: Cinnamon the Pug (+5% HP) and Bruno the Pug (bites your enemies). Choose which one joins you in 🐾 Pets.'),
  L2('Dar de comer: en 🐾 Mascotas o en casa. Sirven las croquetas de Dina (Albor) y cualquier plato cocinado. Cada mascota come 3 veces al día y sube su vínculo.', 'Feeding: in 🐾 Pets or at home. Dina\'s kibble (Albor) and any cooked dish work. Each pet eats 3 times a day and its bond grows.'),
  L2('En tu casa se pueden quedar hasta 4 mascotas a la vez: juega con ellas, dales de comer o llévate la que quieras.', 'Up to 4 pets can stay at your home at once: play with them, feed them or take any of them with you.')], () => null]);
