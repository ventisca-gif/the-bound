// ============================================================
// 7.66 · Restaurante propio de verdad y dash del PvP (las dos ediciones, solo ganchos)
//  Pedido de Sergio: «el restaurante da poco dinero… parece una casa… más mesas, contratar chef y meseros, una sala de
//  cocina, abrir y expandir, invitar a jugadores».
//  - El local (makeResto) es ahora un restaurante: cocina separada con suelo de piedra y fogones, pase con lámparas,
//    salón con mesas y sillas, barra, pizarra con la carta, ventanas y la entrada con el atril de turnos.
//  - Ampliaciones RS7_EX (Local → Salón → Gran salón → Palacio del sabor): más tamaño y mesas (6 → 20); cada una pide
//    un nivel del restaurante (prestigio) y oro. Las paga el dueño.
//  - Personal (RS7_ST): chefs que cocinan solos lo que piden las mesas y lo dejan en el pase, y meseros que lo llevan.
//    Se contratan una vez y cobran un sueldo por turno. Con al menos un chef y un mesero el local abre solo mientras no
//    estás y la caja junta oro (máx. 12 h, se recoge en el atril).
//  - Carta de 8 platos (se abren con el nivel); cada cliente paga el plato + propina por paciencia. Grupos de 1-2.
//  - Socios: hasta 2 + ampliación (máx. 5). Los socios reciben el tamaño y el personal del dueño por la presencia
//    (o.rsx), sin tocar las reglas de Firebase.
//  - PvP: tras un golpe entre jugadores (pvpActive, 8 s) el dash (dodgeRoll) tarda 2 s en volver.
// ============================================================

const RS7_EX = [
  { w: 26, h: 20, tb: 6, lv: 1, cost: 0, n: () => L2('Local', 'Eatery') },
  { w: 32, h: 22, tb: 10, lv: 2, cost: 400000, n: () => L2('Salón', 'Dining hall') },
  { w: 38, h: 24, tb: 14, lv: 3, cost: 1200000, n: () => L2('Gran salón', 'Grand hall') },
  { w: 44, h: 26, tb: 20, lv: 4, cost: 3500000, n: () => L2('Palacio del sabor', 'Palace of flavour') }];
const RS7_ST = {
  chef: { ico: '👨‍🍳', cost: 150000, wage: 500, max: [1, 1, 2, 3], n: () => L2('Chef', 'Chef'), d: () => L2('cocina solo lo que piden las mesas y lo deja en el pase', 'cooks what the tables order by himself and leaves it at the pass') },
  mesero: { ico: '🤵', cost: 80000, wage: 300, max: [1, 2, 3, 4], n: () => L2('Mesero', 'Waiter'), d: () => L2('lleva los platos del pase a las mesas', 'takes the dishes from the pass to the tables') } };
// 8 platos: los 4 de siempre y 4 que se abren con el nivel del restaurante
const RS7_DISH = [['🍜', 500], ['🍣', 650], ['🥘', 600], ['🍰', 550], ['🍛', 800], ['🥩', 1100], ['🍕', 900], ['🍲', 1300]];
const RS7_DN = () => [L2('Ramen', 'Ramen'), L2('Sushi', 'Sushi'), L2('Guiso', 'Stew'), L2('Pastel', 'Cake'), L2('Curry', 'Curry'), L2('Filete', 'Steak'), L2('Pizza', 'Pizza'), L2('Sopa marina', 'Seafood soup')];
const RS7_PAT = 32, RS7_SHIFT = 120, RS7_BOXH = 16;
const rs7Dishes = lv => Math.min(8, 3 + lv);
const rs7Price = (d, lv) => Math.round(RS7_DISH[d][1] * (1 + 0.3 * (lv - 1)));
function rs7C() { const P = G.P; P.restC = P.restC || { xp: 0 }; const C = P.restC; C.ex = clamp(C.ex | 0, 0, RS7_EX.length - 1); C.st = C.st || {}; for (const k in RS7_ST) C.st[k] = clamp(C.st[k] | 0, 0, RS7_ST[k].max[RS7_ST[k].max.length - 1]); return C; }
const rs7Own = () => { const R = rsMe(); return !!(R && R.o === evMe()); };
const rs7Staffed = C => C.st.chef > 0 && C.st.mesero > 0;
function rs7Rate(C) { const lv = rsLv(C.xp), tb = RS7_EX[C.ex].tb; if (!rs7Staffed(C)) return 0; const f = Math.min(1, (C.st.chef * 4 + C.st.mesero * 3) / tb); return Math.round(tb * 280 * (1 + 0.35 * (lv - 1)) * f); }   // oro por hora con el local abierto solo
function rs7Box(C) { if (!rs7Staffed(C) || !C.bt) return 0; const h = Math.min(RS7_BOXH, Math.max(0, (Date.now() - C.bt) / 3600000)); return Math.floor(rs7Rate(C) * h); }

// ---------- personal ----------
NPCS.rs7_chef = { n: L2('Chef', 'Chef'), title: L2('Tu restaurante', 'Your restaurant'), look: LK({ g: 'm', hair: HAIRS.castano, outfit: 'apron', main: P5(['#d8d8d8', '#e8e8e8', '#f4f4f4', '#ffffff', '#ffffff']) }), lines: [L2('¡Oído cocina!', 'Order up!'), L2('Los fogones no descansan.', 'The stoves never rest.')], quests: [] };
NPCS.rs7_chefa = { n: L2('Chef', 'Chef'), title: L2('Tu restaurante', 'Your restaurant'), look: LK({ g: 'f', hair: HAIRS.negro, outfit: 'apron', main: P5(['#d8d8d8', '#e8e8e8', '#f4f4f4', '#ffffff', '#ffffff']) }), lines: [L2('¡Oído cocina!', 'Order up!')], quests: [] };
NPCS.rs7_mesero = { n: L2('Mesero', 'Waiter'), title: L2('Tu restaurante', 'Your restaurant'), look: LK({ g: 'm', hair: HAIRS.negro, outfit: 'tunic', main: P5(['#141418', '#1e1e24', '#2a2a32', '#3a3a44', '#f4f4f4']) }), lines: [L2('¿Mesa para cuántos?', 'Table for how many?')], quests: [] };
NPCS.rs7_mesera = { n: L2('Mesera', 'Waitress'), title: L2('Tu restaurante', 'Your restaurant'), look: LK({ g: 'f', hair: HAIRS.rubio, outfit: 'dress', main: P5(['#141418', '#1e1e24', '#2a2a32', '#3a3a44', '#f4f4f4']) }), lines: [L2('¡Enseguida se lo traigo!', 'I\'ll bring it right away!')], quests: [] };

// ---------- el local ----------
function rs7Make(on, lv, ex) { const id = rsMapId(on); if (G.maps[id] && G.maps[id]._lv === lv && G.maps[id]._ex === ex) return G.maps[id]; G.ents = G.ents.filter(e => e.map !== id);
  const E = RS7_EX[ex], w = E.w, h = E.h, N = w * h, I = (x, y) => y * w + x, cx = w >> 1, KY = 6;
  const M = { id, w, h, ter: new Uint8Array(N).fill(T.IWALL), lvl: new Uint8Array(N), reg: new Uint8Array(N), flags: new Uint8Array(N), isWorld: false, chunks: new Map(), dark: 0, music: 'town', I, camps: [], bossAt: [], halos: [], temples: [], _lv: lv, _ex: ex, resto: on, rs7: 1 };
  for (let y = 2; y < h - 1; y++) for (let x = 1; x < w - 1; x++) M.ter[I(x, y)] = y < KY ? T.COBBLE : y === KY ? T.IWALL : T.FLOOR;
  for (const x of [2, 3, cx - 1, cx, cx + 1]) M.ter[I(x, KY)] = x <= 3 ? T.COBBLE : T.FLOOR;   // puerta de la cocina y hueco del pase
  M.exit = { x: -9, y: -9 }; prepPalettes(M); initMapObjs(M);
  // cocina
  const nd = rs7Dishes(lv); M.stoves = []; for (let i = 0; i < nd; i++) { const x = 5 + i * 2; if (x > w - 6) break; const o = rs7Put(M, 'stove', x, 2); M.stoves.push({ i, x: o.px, y: o.py + 14 }); }
  rs7Put(M, 'fridge', 2, 2); rs7Put(M, 'sink', w - 4, 3); rs7Put(M, 'shelf', w - 3, 2 + (w > 30 ? 0 : 1)); if (w > 30) rs7Put(M, 'shelf', w - 6, 2);
  const po = rs7Put(M, 'pass', cx, KY, { xact: 'rs7pass' }); M.pass = { x: po.px, y: po.py + 16, ky: po.py - 12, list: [] };
  // salón
  rs7Put(M, 'menu', 3, KY + 1, { xact: 'rs7menu' }); rs7Put(M, 'bar', w - 6, KY + 1);
  ipObj(M, 'isl_exit', cx, h - 2, { solid: false, xact: 'rsexit' }); rs7Put(M, 'podium', cx - 3, h - 3, { xact: 'rsshift' });
  rs7Put(M, 'plant', 1, h - 3); rs7Put(M, 'plant', w - 2, h - 3); rs7Put(M, 'plant', 1, KY + 1); if (lv >= 2) rs7Put(M, 'plant', w - 2, KY + 4); if (lv >= 3) for (const x of [1, w - 2]) rs7Put(M, 'lamp', x, KY + 8); if (lv >= 4) ipObj(M, 'rs_tank', cx + 4, h - 3); if (lv >= 5) ipObj(M, 'isl_fountain', w - 4, h - 4);
  const spots = []; for (let y = KY + 3; y <= h - 5; y += 4) for (let k = 4; k < w; k += 6) for (const x of [cx - k, cx + k]) if (x >= 3 && x <= w - 4) spots.push([x, y]);
  spots.sort((a, b) => Math.abs(a[0] - cx) - Math.abs(b[0] - cx) || a[1] - b[1]);
  M.tables = []; M.seats = []; for (const [x, y] of spots.slice(0, E.tb)) { const o = rs7Put(M, 'table', x, y, { xact: 'rs8sit' }); const tb = { x: o.px, y: o.py + 6, seats: [] };
    for (const s of [-1, 1]) { const c = rs7Put(M, s < 0 ? 'chairR' : 'chairL', x + s, y, { solid: false }); const st = { x: c.px, y: c.py - 1, dir: s < 0 ? 'right' : 'left', tb, cust: null }; tb.seats.push(st); M.seats.push(st); }
    M.tables.push(tb); }
  M.door = { x: cx * 16 + 8, y: (h - 2) * 16 + 4 }; M.spawn = { x: cx * 16 + 8, y: (h - 3) * 16 + 4 };
  M.kitch = { x: (cx - 2) * 16 + 8, y: 4 * 16 + 4 }; M.wait = { x: cx * 16 + 8, y: (KY + 2) * 16 + 4 };
  M.wdist = null; G.maps[id] = M; return M; }
hookAround('makeResto', (next, on, lv) => rs7Make(on, lv, rs7C().ex));
function rs7StaffSpawn(M) { if (!M || !M.rs7) return; const C = rs7C(), mine = G.ents.filter(e => e.rs7s && e.map === M.id && !e.remove); for (const e of mine) e.remove = true; M.staff = [];
  for (let i = 0; i < C.st.chef; i++) { const e = spawnNPC(i % 2 ? 'rs7_chefa' : 'rs7_chef', M.kitch.x + i * 24, M.kitch.y, M.id, { face: 'up' }); if (e) { e.scene = 1; e.rs7s = 'chef'; e.noTag = 0; e.job7 = null; M.staff.push(e); } }
  for (let i = 0; i < C.st.mesero; i++) { const e = spawnNPC(i % 2 ? 'rs7_mesera' : 'rs7_mesero', M.wait.x - 30 + i * 20, M.wait.y + 6, M.id, { face: 'down' }); if (e) { e.scene = 1; e.rs7s = 'mesero'; e.job7 = null; M.staff.push(e); } } }
hookBefore('rsGo', (on, lv) => { const P = G.P; if (actBusy()) return HOOK_SKIP; closeModal(); const ex = rs7C().ex;
  transition(() => { if (P.map === 'world') { P.retX = P.x; P.retY = P.y; } else if (!P.retX) { P.retX = RS6.door ? RS6.door.x : WAYSTONES[0].x * 16; P.retY = RS6.door ? RS6.door.y + 24 : WAYSTONES[0].y * 16; }
    P.inside = null; P.rsVisit = on; const M = makeResto(on, lv); setMap(M, M.spawn.x, M.spawn.y, 'up'); rs7StaffSpawn(M); banner('🍜 ' + on, RS_N[lv] + ' · ' + RS7_EX[ex].n()); rs7BoxHint(); }); return HOOK_SKIP; });
// si se carga la partida dentro del restaurante, el personal vuelve
hookAfter('setMap', () => { const M = G.map; try { if (M && M.rs7 && !(M.staff || []).some(e => !e.remove && G.ents.includes(e))) rs7StaffSpawn(M); } catch (e) { errOnce('rs7staff', e); } });

// ---------- caja (el local abre solo con personal) ----------
function rs7BoxHint() { if (!rs7Own()) return; const C = rs7C(), b = rs7Box(C); if (b > 0) setTimeout(() => toast('💰 ' + L2('La caja del restaurante tiene ', 'The restaurant till has ') + fmt(b) + L2(' de oro: recógelo en el atril de turnos.', ' gold: collect it at the shift stand.'), 'quest', 5), 900); }
function rs7Collect() { const C = rs7C(), b = rs7Box(C); if (!rs7Own() || b <= 0) return false; G.P.gold += b; C.bt = Date.now(); markDirty(true); sfx('coin'); banner('💰 ' + L2('Caja del restaurante', 'Restaurant till'), '+' + fmt(b) + L2(' de oro', ' gold')); return true; }
XACT.rsshift[0] = () => ACT.k ? '' : (rs7Own() && rs7Box(rs7C()) > 0 ? '💰 ' + L2('Recoger la caja', 'Collect the till') : '🍽 ' + L2('Empezar un turno', 'Start a shift'));

// ---------- turno ----------
hookBefore('rsShift', () => { const P = G.P, M = G.map; if (!M || !M.rs7) return; if (rs7Collect()) return HOOK_SKIP; if (actBusy()) return HOOK_SKIP;
  const R = rsMe(); if (!R || (rsMapId(R.on) !== M.id && rsMapId(R.on) + '_vip' !== M.id)) { toast(L2('Solo los socios trabajan en este restaurante.', 'Only partners work in this restaurant.'), 'warn'); return HOOK_SKIP; }
  const C = rs7C(); Object.assign(ACT, { k: 'rest7', t: RS7_SHIFT, hand: null, cook: null, served: 0, earn: 0, tips: 0, lost: 0, next: 1, lv: M._lv, onAtk: () => { rs7Atk(); return true; } });
  M.pass.list = []; for (const e of M.staff || []) e.job7 = null;
  banner('🍽 ' + L2('¡Restaurante abierto!', 'Restaurant open!'), (M.staff && M.staff.length ? L2('Tu personal cocina y sirve. ', 'Your staff cook and serve. ') : '') + L2('Fogón (⚔ y espera) o pase (⚔) → mesa del cliente (⚔).', 'Stove (⚔ and wait) or pass (⚔) → customer\'s table (⚔).')); sfx('quest'); netPresence(true); return HOOK_SKIP; });
V6_PRES.push(o => { if (ACT.k === 'rest7') o.rsb = 1; const P = G.P; if (P && P.rest && P.rest.o === evMe() && P.restC) { const C = rs7C(); o.rsx = [P.rest.o, C.ex, C.st.chef, C.st.mesero]; } });
V6_RECVS.push((r, pr) => { const P = G.P; if (!P || !P.rest || P.rest.o === evMe() || !Array.isArray(pr.rsx) || pr.rsx[0] !== P.rest.o) return; const C = rs7C(), ex = clamp(pr.rsx[1] | 0, 0, RS7_EX.length - 1);
  const ch = clamp(pr.rsx[2] | 0, 0, RS7_ST.chef.max[ex]), ms = clamp(pr.rsx[3] | 0, 0, RS7_ST.mesero.max[ex]); if (C.ex !== ex || C.st.chef !== ch || C.st.mesero !== ms) { C.ex = ex; C.st.chef = ch; C.st.mesero = ms; markDirty(); } });
const rs7Wait = M => M.seats.filter(s => s.cust && s.cust.ph === 'wait' && !s.cust.done);
// lo que falta por cocinar: pedidos que esperan menos lo que ya está en el pase, en la mano o en el fuego
function rs7Need(M, B) { const n = new Array(8).fill(0); for (const s of rs7Wait(M)) n[s.cust.dish]++;
  for (const d of M.pass.list) n[d]--; if (B.hand !== null) n[B.hand]--; if (B.cook) n[B.cook.i]--; for (const e of M.staff || []) if (e.job7 && e.job7.dish !== undefined && e.job7.ph !== 'idle') n[e.job7.dish]--; return n; }
function rs7Serve(M, B, s, by) { const c = s.cust, lv = M._lv, team = rsTeam(), price = rs7Price(c.dish, lv), tip = Math.round(price * 0.35 * Math.max(0, c.pat) / RS7_PAT * (team ? 1.5 : 1));
  B.earn += price; B.tips += tip; B.served++; c.done = 1; c.ph = 'eat'; c.et = 3 + Math.random() * 2; floatText(s.x, s.y - 40, '😋 +' + fmt(price + tip), '#ffd040'); if (!by) sfx('coin'); }
function rs7Atk() { const B = ACT, P = G.P, M = G.map; setAnim(P, 'atk'); const near = (o, r) => Math.hypot(P.x - o.x, P.y - o.y) < r;
  if (B.hand !== null) { const s = rs7Wait(M).find(s => s.cust.dish === B.hand && near(s, 30)) || rs7Wait(M).find(s => s.cust.dish === B.hand && near(s.tb, 30));
    if (s) { for (const e of M.staff || []) if (e.job7 && e.job7.seat === s && e.job7.ph === 'carry') { M.pass.list.push(e.job7.dish); e.job7 = null; } rs7Serve(M, B, s); B.hand = null; return; }
    if (rs7Wait(M).some(s => near(s.tb, 30))) { floatText(P.x, P.y - 44, L2('¡No pedí eso!', 'I did not order that!'), '#ff8a8a'); sfx('hurt'); return; } }
  if (near(M.pass, 34)) { if (B.hand !== null) { M.pass.list.push(B.hand); B.hand = null; sfx('ui'); return; } const W = rs7Wait(M); const k = M.pass.list.findIndex(d => W.some(s => s.cust.dish === d)); if (k >= 0 || M.pass.list.length) { B.hand = M.pass.list.splice(k >= 0 ? k : 0, 1)[0]; floatText(P.x, P.y - 44, RS7_DISH[B.hand][0], '#ffffff'); sfx('ui'); return; } }
  const st = M.stoves.find(s => near(s, 24)); if (st) { if (B.hand !== null) { floatText(P.x, P.y - 40, L2('Ya llevas un plato', 'You are already carrying a dish'), '#ffe08a'); return; } B.cook = { i: st.i, p: 0, s: st }; sfx('ui'); return; }
  floatText(P.x, P.y - 40, L2('Ve a un fogón, al pase o a una mesa', 'Go to a stove, the pass or a table'), '#ffe08a'); }
XACT.rs7pass = [() => ACT.k === 'rest7' ? '🍽 ' + L2('Pase', 'Pass') : '', 'food', () => rs7Atk()];
XACT.rs7menu = [() => '📋 ' + L2('Carta y gestión', 'Menu and management'), 'food', () => rs7Manage()];
function rs7Staff(M, B, dt) { const team = rsTeam();
  for (const e of M.staff || []) { if (e.remove) continue;
    if (e.rs7s === 'chef') { let j = e.job7;
      if (!j) { const n = rs7Need(M, B); let d = -1, best = 0; for (let i = 0; i < M.stoves.length; i++) if (n[i] > best) { best = n[i]; d = i; } if (d >= 0 && M.pass.list.length < 6) { j = e.job7 = { dish: d, ph: 'go', p: 0, s: M.stoves[d] }; } else { npcStep(e, M.kitch.x, M.kitch.y, 50, dt); continue; } }
      if (j.ph === 'go') { npcStep(e, j.s.x, j.s.y + 4, 70, dt); if (aDist(e, { x: j.s.x, y: j.s.y + 4 }) < 4) { j.ph = 'cook'; e.dir = 'up'; } }
      else if (j.ph === 'cook') { j.p += dt / (team ? 2.6 : 3.4); if (Math.random() < dt * 4) part(j.s.x, j.s.y - 30, { vz: 30, g: -20, life: 0.6, c: '#e8e8e8', s: 2 }); if (j.p >= 1) j.ph = 'pass'; }
      else if (j.ph === 'pass') { npcStep(e, M.pass.x, M.pass.ky + 10, 75, dt); if (aDist(e, { x: M.pass.x, y: M.pass.ky + 10 }) < 4) { M.pass.list.push(j.dish); e.job7 = null; e.dir = 'down'; } } }
    else { let j = e.job7;
      if (!j) { const claimed = new Set((M.staff || []).map(q => q.job7 && q.job7.seat).filter(Boolean)); const W = rs7Wait(M).filter(s => !claimed.has(s)); const s = W.find(s => M.pass.list.includes(s.cust.dish));
        if (s) j = e.job7 = { seat: s, dish: s.cust.dish, ph: 'fetch' }; else { npcStep(e, M.wait.x + ((M.staff.indexOf(e) % 4) - 1.5) * 22, M.wait.y + 6, 50, dt); continue; } }
      if (!j.seat.cust || j.seat.cust.done || j.seat.cust.ph !== 'wait') { if (j.ph === 'carry') M.pass.list.push(j.dish); e.job7 = null; continue; }
      if (j.ph === 'fetch') { npcStep(e, M.pass.x, M.pass.y, 85, dt); if (aDist(e, M.pass) < 5) { const k = M.pass.list.indexOf(j.dish); if (k < 0) { e.job7 = null; continue; } M.pass.list.splice(k, 1); j.ph = 'carry'; } }
      else if (j.ph === 'carry') { const t = { x: j.seat.x + (j.seat.dir === 'right' ? -12 : 12), y: j.seat.y + 2 }; npcStep(e, t.x, t.y, 85, dt); if (aDist(e, t) < 5) { rs7Serve(M, B, j.seat, e); e.job7 = null; } } } } }
V33_TICKS.push(dt => { if (ACT.k !== 'rest7') return; dt = Math.min(0.05, dt || 0.016); const B = ACT, P = G.P, M = G.map; if (!M || !M.rs7 || P.dead) { rs7End(false); return; } B.t -= dt; const team = rsTeam();
  if (B.cook) { if (Math.hypot(P.x - B.cook.s.x, P.y - B.cook.s.y) < 26) { B.cook.p += dt / (team ? 1.3 : 2.0); if (Math.random() < dt * 6) part(B.cook.s.x, B.cook.s.y - 30, { vz: 30, g: -20, life: 0.6, c: '#e8e8e8', s: 2 }); if (B.cook.p >= 1) { B.hand = B.cook.i; floatText(P.x, P.y - 44, RS7_DISH[B.hand][0] + ' ' + L2('¡listo!', 'ready!'), '#ffffff'); sfx('coin'); B.cook = null; } } }
  // llegan grupos de 1-2 a una mesa libre
  B.next -= dt; if (B.next <= 0 && B.t > 10) { const free = M.tables.filter(t => t.seats.every(s => !s.cust)); if (free.length) { const tb = pick(free), n = Math.random() < 0.55 ? 2 : 1, nd = M.nd || M.stoves.length;
      for (let k = 0; k < n; k++) { const s = tb.seats[k], crit = rs8Crit(M, B), e = actNpc(crit ? 'rs8_critic' : 'parroquiano' + Math.floor(Math.random() * 6), M.door.x + (k ? 10 : -6), M.door.y, M.id); const pt = (RS7_PAT + M._lv * 2) * (crit ? 0.7 : M.vip ? 1.3 : 1); if (e) s.cust = { e, dish: rs8Dish(M, nd), pat: pt, pm: pt, ph: 'come', crit }; } }
    B.next = Math.max(1.6, 6.5 - M._lv * 0.45 - M.tables.length * 0.18) * (0.75 + Math.random() * 0.5) * (M.vip ? 2.6 : 1); }
  rs8Guests(M, B);
  for (const s of M.seats) { const c = s.cust; if (!c) continue;
    if (c.rem && (c.ph === 'leave' || c.ph === 'eat')) { s.cust = null; continue; }   // 7.88: jugador invitado (no se mueve ni se borra aquí)
    if (c.ph === 'come') { npcStep(c.e, s.x, s.y, 60, dt); if (aDist(c.e, s) < 3) { c.ph = 'wait'; c.e.dir = s.dir; setAnim(c.e, 'sit'); } }
    else if (c.ph === 'wait') { c.pat -= dt; c.e.dir = s.dir; if (c.pat <= 0) { B.lost++; floatText(s.x, s.y - 40, L2('Me voy…', 'I\'m leaving…'), '#ff8a8a'); c.ph = 'leave'; } }
    else if (c.ph === 'eat') { c.et -= dt; if (c.et <= 0) c.ph = 'leave'; }
    else { npcStep(c.e, M.door.x, M.door.y + 14, 70, dt); c.lt = (c.lt || 0) + dt; if (c.lt > 3 || aDist(c.e, { x: M.door.x, y: M.door.y + 14 }) < 4) { c.e.remove = true; s.cust = null; } } }
  if (G.ents.some(e => e.remove && e.map === M.id)) G.ents = G.ents.filter(q => !q.remove);
  rs7Staff(M, B, dt);
  mgHud(`🍽 ${B.hand !== null ? RS7_DISH[B.hand][0] + ' ' : ''}${B.cook ? '🔥 ' + Math.round(B.cook.p * 100) + '% · ' : ''}😋 ${B.served} · 💰 ${fmt(B.earn + B.tips)}${team ? ' · 👥' : ''} · ${Math.ceil(B.t)} s`); if (B.t <= 0) rs7End(true); });
function rs7End(fin) { const B = ACT, P = G.P, M = G.map; if (B.k !== 'rest7') return; if (M && M.seats) for (const s of M.seats) { if (s.cust && s.cust.e && !s.cust.rem) s.cust.e.remove = true; s.cust = null; } if (M && M.pass) M.pass.list = []; for (const e of (M && M.staff) || []) e.job7 = null;
  G.ents = G.ents.filter(q => !q.remove); const team = rsTeam(); actClean(); actEnd(); netPresence(true); if (!fin) return;
  const C = rs7C(), wage = rs7Own() ? C.st.chef * RS7_ST.chef.wage + C.st.mesero * RS7_ST.mesero.wage : 0, tot = Math.max(0, Math.round(B.earn + B.tips - wage));
  P.gold += tot; const R = rsMe(), add = B.served * 10 + (team ? B.served * 5 : 0), lv0 = rsLv(C.xp); C.xp += add; const lv1 = rsLv(C.xp);
  openModal(`<div class="frame"><h3>🍽 ${L2('Cierre del turno', 'End of shift')}</h3><p>😋 ${B.served} ${L2('clientes servidos', 'customers served')}${B.lost ? ' · 😠 ' + B.lost + L2(' se fueron', ' left') : ''}</p>
    <div class="gsrc"><span>${L2('Platos', 'Dishes')}</span><b>${fmt(B.earn)}</b></div><div class="gsrc"><span>${L2('Propinas', 'Tips')}</span><b>${fmt(B.tips)}</b></div>${wage ? `<div class="gsrc"><span>${L2('Sueldos del personal', 'Staff wages')}</span><b>-${fmt(Math.round(wage))}</b></div>` : ''}
    <div class="gsrc"><span><b>${L2('Ganancia', 'Profit')}</b></span><b>💰 ${fmt(tot)}</b></div><p class="hint">+${add} ${L2('de prestigio', 'prestige')}${lv1 > lv0 ? ' · ' + L2('¡nivel ', 'level ') + lv1 + '! ' + esc(RS_N[lv1]) : ''}</p>
    <div class="row"><button class="btn gold" id="rs7Ok">${L2('Seguir', 'Continue')}</button></div></div>`); $('#rs7Ok').onclick = closeModal; sfx('quest'); markDirty(true);
  if (R && evNet()) clanReq('ev/rs/' + R.o + '/xp').then(x => { const nx = Math.max(0, +x || 0) + add; C.xp = Math.max(C.xp, nx); return clanReq('ev/rs/' + R.o + '/xp', { m: 'PUT', b: nx }); }).catch(() => { });
  if (lv1 > lv0 && M && M.resto) setTimeout(() => { if (G.map === M) rsGo(M.resto, lv1); }, 400); }
// textos y emojis de los pedidos guardados como imagen (dibujar emojis con fillText en cada fotograma es caro en móviles)
const R7TX = new Map();
function r7Txt(t, x, y, col, sz) { sz = sz || 9; const k = t + '|' + col + '|' + sz; let c = R7TX.get(k);
  if (!c) { if (R7TX.size > 200) R7TX.clear(); const s2 = 2, m = mkCanvas(4, 4).getContext('2d'); m.font = 'bold ' + sz + 'px sans-serif'; const W = Math.ceil(m.measureText(t).width) + 8, H = Math.ceil(sz * 1.5) + 6;
    c = mkCanvas(W * s2, H * s2); const g = c.getContext('2d'); g.scale(s2, s2); g.font = 'bold ' + sz + 'px sans-serif'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = 'rgba(10,6,4,0.9)'; g.strokeText(t, W / 2, sz + 3); g.fillStyle = col; g.fillText(t, W / 2, sz + 3); c.w2 = W; c.h2 = H; c.by = sz + 3; R7TX.set(k, c); }
  ctx.drawImage(c, Math.round(x - c.w2 / 2), Math.round(y - c.by), c.w2, c.h2); }
WORLD_DRAW.push((cx, cy) => { const M = G.map; if (!M || !M.rs7) return; const B = ACT, on = B.k === 'rest7';
  if (M.pass.list.length) M.pass.list.slice(0, 6).forEach((d, i) => r7Txt(RS7_DISH[d][0], M.pass.x - cx - 15 + (i % 3) * 15, M.pass.ky - cy + 6 - Math.floor(i / 3) * 9, '#fff', 10));
  if (!on) return;
  for (const s of M.seats) { const c = s.cust; if (!c || c.ph !== 'wait') continue; const x = s.x - cx, y = s.y - cy - 40; bubble(x, y, 22, 16); r7Txt(RS7_DISH[c.dish][0], x, y - 4, '#000', 10); ctx.fillStyle = c.pat > 10 ? '#3ac04a' : '#e83a3a'; ctx.fillRect(x - 11, y + 2, 22 * Math.max(0, Math.min(1, c.pat / (c.pm || RS7_PAT + M._lv * 2))), 2); }
  for (const s of M.stoves) r7Txt(RS7_DISH[s.i][0], s.x - cx, s.y - cy - 36, '#ffffff', B.cook && B.cook.s === s ? 13 : 9);
  for (const e of M.staff || []) { const j = e.job7; if (!j) continue; if (e.rs7s === 'chef' && j.ph === 'cook') { const x = j.s.x - cx, y = j.s.y - cy - 46; ctx.fillStyle = '#1a1a1e'; ctx.fillRect(x - 14, y, 28, 3); ctx.fillStyle = '#ff9a3a'; ctx.fillRect(x - 14, y, 28 * j.p, 3); } else if (j.ph === 'carry' || j.ph === 'pass') r7Txt(RS7_DISH[j.dish][0], e.x - cx + 9, e.y - cy - 28, '#fff', 10); }
  if (B.cook) { const x = B.cook.s.x - cx, y = B.cook.s.y - cy - 46; ctx.fillStyle = '#1a1a1e'; ctx.fillRect(x - 14, y, 28, 4); ctx.fillStyle = '#ffd040'; ctx.fillRect(x - 14, y, 28 * B.cook.p, 4); }
  if (B.hand !== null) r7Txt(RS7_DISH[B.hand][0], G.P.x - cx + 10, G.P.y - cy - 30, '#fff', 11); });

// ---------- gestión: ampliar, contratar, carta ----------
function rs7Manage() { const P = G.P, R = rsMe(); if (!R) return toast(L2('Primero abre tu restaurante.', 'Open your restaurant first.'), 'warn'); const C = rs7C(), lv = rsLv(C.xp), own = rs7Own(), E = RS7_EX[C.ex], NX = RS7_EX[C.ex + 1], DN = RS7_DN(), nd = rs7Dishes(lv), box = rs7Box(C);
  openModal(`<div class="frame"><h3>🍜 ${esc(R.on)} · ${esc(E.n())}</h3><p class="hint">${L2('Nivel ', 'Level ')}${lv}/5 · ${esc(RS_N[lv])} · ${E.tb} ${L2('mesas', 'tables')}${own ? '' : ' · ' + L2('Solo el dueño amplía y contrata.', 'Only the owner expands and hires.')}</p>
    <h4>🏗 ${L2('Ampliar el local', 'Expand the place')}</h4>${NX ? `<div class="gsrc"><span><b>${esc(NX.n())}</b> · ${NX.tb} ${L2('mesas', 'tables')}<br><small>${L2('Pide nivel ', 'Needs level ')}${NX.lv} · ${fmt(NX.cost)} ${L2('de oro', 'gold')}</small></span>${own ? `<button class="btn sm gold" id="rs7Ex" ${lv < NX.lv ? 'disabled' : ''}>${L2('Ampliar', 'Expand')}</button>` : ''}</div>` : `<p class="hint">${L2('Tu local ya es el más grande.', 'Your place is already the biggest.')}</p>`}
    <h4>👥 ${L2('Personal del restaurante', 'Restaurant staff')}</h4>${Object.entries(RS7_ST).map(([k, S]) => { const n = C.st[k], mx = S.max[C.ex]; return `<div class="gsrc"><span>${S.ico} <b>${esc(S.n())}</b> ${n}/${mx}<br><small>${esc(S.d())} · ${L2('sueldo ', 'wage ')}${fmt(S.wage)}${L2(' por turno', ' per shift')}</small></span>${own ? (n < mx ? `<button class="btn sm gold" data-rs7h="${k}">${L2('Contratar', 'Hire')} (${fmt(S.cost)})</button>` : '') + (n > 0 ? `<button class="btn sm" data-rs7f="${k}">${L2('Despedir', 'Dismiss')}</button>` : '') : ''}</div>`; }).join('')}
    ${own ? `<h4>💰 ${L2('Caja', 'Till')}</h4><p class="hint">${rs7Staffed(C) ? L2('Con chef y mesero el local abre solo mientras no estás: ', 'With a chef and a waiter the place opens by itself while you are away: ') + fmt(rs7Rate(C)) + L2(' de oro por hora (máx. ', ' gold per hour (max ') + RS7_BOXH + ' h).' : L2('Contrata al menos un chef y un mesero para que el local abra solo mientras no estás.', 'Hire at least a chef and a waiter so the place opens by itself while you are away.')}</p>${box > 0 ? `<div class="row"><button class="btn gold" id="rs7Box">💰 ${L2('Recoger', 'Collect')} ${fmt(box)}</button></div>` : ''}` : ''}
    <h4>📋 ${L2('Carta', 'Menu')}</h4><div class="row wrap">${RS7_DISH.map((d, i) => `<span class="btn sm" style="cursor:default;${i < nd ? '' : 'opacity:.45'}">${d[0]} ${esc(DN[i])} · ${i < nd ? fmt(rs7Price(i, lv)) : '🔒 ' + L2('nivel ', 'level ') + Math.max(1, i - 2)}</span>`).join('')}</div>
    <div class="row"><button class="btn" id="rs7X">${L2('Cerrar', 'Close')}</button></div></div>`);
  $('#rs7X').onclick = closeModal; const bx = $('#rs7Box'); if (bx) bx.onclick = () => { rs7Collect(); rs7Manage(); };
  const ex = $('#rs7Ex'); if (ex) ex.onclick = () => { if (ACT.k) return actBusy(); if (P.gold < NX.cost) return toast(L2('No tienes oro suficiente.', 'Not enough gold.'), 'warn'); P.gold -= NX.cost; C.ex++; markDirty(true); netPresence(true); sfx('quest'); banner('🏗 ' + L2('¡Local ampliado!', 'Place expanded!'), NX.n() + ' · ' + NX.tb + ' ' + L2('mesas', 'tables')); if (G.map && G.map.rs7) rsGo(R.on, lv); else rs7Manage(); };
  $$('#modal [data-rs7h]').forEach(b => b.onclick = () => { const k = b.dataset.rs7h, S = RS7_ST[k]; if (ACT.k) return actBusy(); if (P.gold < S.cost) return toast(L2('No tienes oro suficiente.', 'Not enough gold.'), 'warn'); P.gold -= S.cost; C.st[k]++; if (rs7Staffed(C) && !C.bt) C.bt = Date.now(); markDirty(true); netPresence(true); sfx('coin'); toast(S.ico + ' ' + L2('¡Contratado! ', 'Hired! ') + S.n(), 'quest'); if (G.map && G.map.rs7) rs7StaffSpawn(G.map); rs7Manage(); });
  $$('#modal [data-rs7f]').forEach(b => b.onclick = () => { const k = b.dataset.rs7f; if (ACT.k) return actBusy(); C.st[k] = Math.max(0, C.st[k] - 1); if (!rs7Staffed(C)) C.bt = 0; markDirty(true); netPresence(true); if (G.map && G.map.rs7) rs7StaffSpawn(G.map); rs7Manage(); }); }

// ---------- ventana del restaurante (🌐 › Restaurante y la puerta de Albor): gestión, caja y hasta 5 socios ----------
hookBefore('rsOpen', () => { rs7Open(); return HOOK_SKIP; });
function rs7Open() { const P = G.P, R = rsMe(), invs = [...G.remote.values()].filter(r => Array.isArray(r.rsi) && r.rsi[0] === NET.myId);
  rsLoad().then(() => { const C = rs7C(), lv = rsLv(C.xp), I = RS6.info, mem = I && I.m ? Object.values(I.m) : [], near = [...G.remote.values()].filter(r => r.map === P.map && r.id && r.name), cap = 3 + C.ex, box = rs7Own() ? rs7Box(C) : 0;
    openModal(`<div class="frame"><h3>🍜 ${L2('Tu restaurante', 'Your restaurant')}</h3><p class="hint">${L2('Abre tu restaurante, amplíalo, contrata chefs y meseros e invita a tus amigos como socios. En cada turno los clientes llegan en grupos, se sientan y piden: cocina en los fogones (⚔ y espera) o recoge del pase lo que hizo tu chef, y llévalo a su mesa con ⚔. Cada cliente paga su plato y deja propina si no esperó mucho. Si un socio trabaja a la vez, cocináis más rápido y las propinas suben un 50 %.', 'Open your restaurant, expand it, hire chefs and waiters and invite your friends as partners. In each shift customers arrive in groups, sit down and order: cook at the stoves (⚔ and wait) or take what your chef made from the pass, and take it to their table with ⚔. Each customer pays for the dish and tips if they did not wait long. If a partner works at the same time, you cook faster and tips go up 50%.')}</p>
      ${R ? `<p><b>${esc(R.on)}</b> · ${L2('nivel ', 'level ')}${lv}/5 · ${esc(RS_N[lv])} · ${esc(RS7_EX[C.ex].n())} (${RS7_EX[C.ex].tb} ${L2('mesas', 'tables')}) · 👨‍🍳 ${C.st.chef} 🤵 ${C.st.mesero}<br><small>${L2('Socios: ', 'Partners: ')}${esc(mem.join(', ') || R.on)}</small></p>
        <div class="row wrap"><button class="btn gold" id="rsGo">🍜 ${L2('Entrar al restaurante', 'Enter the restaurant')}</button><button class="btn" id="rs7M">📋 ${L2('Gestionar', 'Manage')}</button>${box > 0 ? `<button class="btn gold" id="rs7B">💰 ${fmt(box)}</button>` : ''}${R.o === evMe() ? '' : `<button class="btn sm" id="rsLeave">${L2('Dejar la sociedad', 'Leave the partnership')}</button>`}</div>
        ${R.o === evMe() && mem.length < cap ? `<h4>${L2('Invitar a un socio (jugadores en tu mapa)', 'Invite a partner (players on your map)')} · ${Math.max(1, mem.length)}/${cap}</h4>${near.map(r => `<div class="gsrc"><span>${esc(r.name)}</span><button class="btn sm" data-rsi="${esc(r.id)}">${RS6.inv === r.id ? L2('Invitado…', 'Invited…') : L2('Invitar', 'Invite')}</button></div>`).join('') || `<p class="hint">${L2('No hay jugadores en este mapa.', 'No players on this map.')}</p>`}` : ''}`
      : `<div class="row"><button class="btn gold" id="rsNew">${L2('Abrir mi restaurante', 'Open my restaurant')} (${fmt(RS_COST)})</button></div>`}
      ${invs.map(r => `<div class="gsrc"><span>🍜 ${esc(r.name)} ${L2('te invita a su restaurante', 'invites you to their restaurant')}</span><button class="btn sm gold" data-rsa="${esc(r.id)}">${L2('Aceptar', 'Accept')}</button></div>`).join('')}
      <div class="row"><button class="btn" id="rsX">${L2('Cerrar', 'Close')}</button></div></div>`);
    $('#rsX').onclick = closeModal; const go = $('#rsGo'); if (go) go.onclick = () => rsGo(R.on, lv); const mg = $('#rs7M'); if (mg) mg.onclick = rs7Manage; const bb = $('#rs7B'); if (bb) bb.onclick = () => { rs7Collect(); rs7Open(); };
    const nw = $('#rsNew'); if (nw) nw.onclick = () => { if (P.gold < RS_COST) return toast(L2('No tienes oro suficiente.', 'Not enough gold.'), 'warn'); P.gold -= RS_COST; P.rest = { o: evMe(), on: cleanStr(P.name, 20) }; P.restC = { xp: 0, ex: 0, st: {} }; markDirty(true); if (evNet()) clanReq('ev/rs/' + P.rest.o, { m: 'PUT', b: { n: P.rest.on, xp: 0, m: { [evMe()]: P.rest.on }, t: clanTs } }).catch(() => { }); banner('🍜 ' + L2('¡Restaurante abierto!', 'Restaurant opened!'), RS_N[1]); sfx('quest'); rs7Open(); };
    const lv_ = $('#rsLeave'); if (lv_) lv_.onclick = () => { if (evNet()) clanReq('ev/rs/' + R.o + '/m/' + evMe(), { m: 'DELETE' }).catch(() => { }); P.rest = null; P.restC = null; markDirty(true); rs7Open(); };
    $$('#modal [data-rsi]').forEach(b => b.onclick = () => { RS6.inv = b.dataset.rsi; RS6.invT = G.t; netPresence(true); toast(L2('Invitación enviada.', 'Invitation sent.'), 'info'); rs7Open(); });
    $$('#modal [data-rsa]').forEach(b => b.onclick = () => { const r = [...G.remote.values()].find(q => q.id === b.dataset.rsa); if (!r || !Array.isArray(r.rsi)) return; if (P.rest && P.rest.o === evMe()) return toast(L2('Ya tienes tu propio restaurante.', 'You already have your own restaurant.'), 'warn'); P.rest = { o: r.rsi[1], on: r.rsi[2] }; P.restC = { xp: 0 }; markDirty(true); if (evNet()) clanReq('ev/rs/' + P.rest.o + '/m/' + evMe(), { m: 'PUT', b: cleanStr(P.name, 20) || '?' }).catch(() => { }); banner('🍜 ' + L2('¡Ahora eres socio!', 'You are a partner now!'), P.rest.on); sfx('quest'); rs7Open(); }); }); }

// ---------- PvP: el dash tarda 2 s en volver mientras pelea con otro jugador ----------
const PVP_DASHCD = 2; let _rs7dcd = 0;
hookBefore('dodgeRoll', () => { _rs7dcd = G.P ? (G.P.dashCd || 0) : 0; });
hookAfter('dodgeRoll', () => { const P = G.P; if (!P || _rs7dcd > 0 || !(P.dashCd > 0) || typeof pvpActive !== 'function' || !pvpActive()) return; P.dashCd = Math.max(P.dashCd, PVP_DASHCD); });
V33_TICKS.push(() => { const b = document.getElementById('bDash'); if (!b) return; const P = G.P, cd = P && P.dashCd > 0.05 ? Math.ceil(P.dashCd * 10) / 10 : 0; /* 8.14: el número sale siempre (antes solo en PvP) */ const t = cd ? cd.toFixed(1) : '';
  if (b.dataset.cd7 === t) return; b.dataset.cd7 = t; let s = b.querySelector('.cd7'); if (!t) { if (s) s.remove(); return; } if (!s) { s = document.createElement('span'); s.className = 'cd7'; s.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.55);border-radius:50%;color:#fff;font-weight:bold;font-size:.9em;pointer-events:none'; b.appendChild(s); } s.textContent = t; const fr = Math.min(1, cd / (P.dashCdM || cd || 1)); s.style.background = `conic-gradient(rgba(0,0,0,.62) ${Math.round(fr * 360)}deg, rgba(0,0,0,.22) 0)`; });

// =====================================================================================
// Aspecto HD del local (pedido de Sergio: «restaurante refinado HD, otra textura de suelo y paredes, mesas con un pixel
// art más moderno»). El suelo y las paredes se pintan a doble resolución por trozos (rs7Chunk, sustituye al trozo en
// storeChunk). Los muebles son entidades `rs7f` dibujadas a 2× (RS7_HD, drawEnt) y ordenadas con los personajes; el
// objeto del mapa queda invisible (`rs7_inv`) y conserva la colisión y la acción.
// =====================================================================================
XSPR.rs7_inv = () => { const [c] = XC(2, 2); return { c, ax: 1, ay: 1 }; };
const R7 = { hd: {}, h: (x, y, s) => { let n = (x * 374761393 + y * 668265263 + (s || 0) * 2147483647) | 0; n = (n ^ (n >>> 13)) * 1274126177 | 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; } };
const r7hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
// lienzo HD: w×h lógicos → 2w×2h píxeles; r() rellena en píxeles HD
function r7Art(w, h, fn) { const c = mkCanvas(w * 2, h * 2), g = c.getContext('2d'); const r = (x, y, ww, hh, col) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, ww | 0, hh | 0); };
  const el = (cx, cy, rx, ry, col) => { g.fillStyle = col; for (let y = -ry; y <= ry; y++) { const k = Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry))), hw = Math.round(rx * k); g.fillRect(cx - hw, cy + y, hw * 2, 1); } };
  fn(g, r, el); r7Outline(c, '#24160f'); return c; }
function r7Outline(c, col) { const g = c.getContext('2d'), W = c.width, H = c.height, im = g.getImageData(0, 0, W, H), d = im.data, o = new Uint8ClampedArray(d), [R, G_, B] = r7hex(col);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (d[i + 3] > 40) continue; let n = 0; if (x > 0 && d[i - 1] > 40) n++; if (x < W - 1 && d[i + 7] > 40) n++; if (y > 0 && d[i - W * 4 + 3] > 40) n++; if (y < H - 1 && d[i + W * 4 + 3] > 40) n++; if (n) { o[i] = R; o[i + 1] = G_; o[i + 2] = B; o[i + 3] = 235; } }
  im.data.set(o); g.putImageData(im, 0, 0); }
const RS7_ART = {
  // mesa redonda con mantel, dos servicios, vela y rosa
  table: [30, 26, 15, 24, (g, r, el) => { el(30, 47, 25, 4, 'rgba(0,0,0,.28)');
    for (let x = 6; x < 54; x++) { const f = Math.sin(x * 0.55) > 0.3; r(x, 22, 1, 20 + (f ? 1 : 0), f ? '#d9cfbc' : '#ebe4d4'); } r(6, 41, 48, 2, '#cfc3ad');
    el(30, 22, 25, 11, '#d8cfbd'); el(30, 21, 25, 11, '#f7f2e8'); el(30, 19, 21, 8, '#fffdf8');
    for (const px of [15, 45]) { el(px, 21, 6, 3, '#c8ccd4'); el(px, 21, 5, 2, '#ffffff'); el(px, 21, 2, 1, '#e8ecf2'); r(px - 9, 19, 1, 5, '#b8bcc4'); r(px + 8, 19, 1, 5, '#b8bcc4'); }
    r(21, 13, 2, 5, '#e8f4ff'); r(20, 12, 4, 1, '#c8e0f0'); r(21, 17, 2, 1, '#8a1e2e'); r(37, 13, 2, 5, '#e8f4ff'); r(36, 12, 4, 1, '#c8e0f0');
    r(28, 12, 4, 8, '#f8f0d8'); r(27, 19, 6, 2, '#c89a3a'); r(26, 20, 8, 1, '#a87a2a'); r(29, 9, 2, 3, '#ffb040'); r(29, 8, 2, 2, '#fff0a0'); r(30, 7, 1, 1, '#ffffff');
    r(33, 14, 3, 6, '#9ad0e0'); r(34, 10, 1, 4, '#3a7a3a'); r(33, 8, 3, 3, '#c82a3a'); r(34, 8, 1, 1, '#ff5a6a'); }],
  chairR: [14, 22, 7, 21, (g, r, el) => { el(14, 42, 10, 2, 'rgba(0,0,0,.25)'); r(3, 2, 6, 30, '#5a3420'); r(4, 3, 4, 28, '#7a4a2c'); r(5, 4, 2, 24, '#8a1e2e'); r(5, 4, 1, 22, '#b03040');
    r(3, 24, 22, 7, '#5a3420'); r(4, 22, 20, 5, '#8a1e2e'); r(4, 22, 20, 2, '#b03040'); r(6, 23, 4, 1, '#d05060'); r(4, 31, 3, 12, '#4a2a18'); r(21, 31, 3, 12, '#4a2a18'); r(5, 31, 1, 10, '#7a4a2c'); r(3, 0, 6, 3, '#c89a3a'); }],
  pass: [48, 34, 24, 33, (g, r, el) => { r(0, 30, 96, 38, '#6a6e78'); r(0, 26, 96, 8, '#d8dce4'); r(0, 26, 96, 2, '#ffffff'); for (let x = 0; x < 96; x += 3) r(x, 29, 1, 4, '#c0c4cc');
    for (let x = 4; x < 92; x += 16) { r(x, 36, 12, 28, '#7a7e88'); r(x + 1, 37, 10, 1, '#9a9ea8'); } r(0, 64, 96, 4, '#3a3e48');
    for (const x of [16, 48, 80]) { r(x - 1, 0, 2, 10, '#2a2a30'); r(x - 7, 9, 14, 5, '#3a3a40'); r(x - 6, 13, 12, 3, '#ff9a3a'); r(x - 4, 14, 8, 2, '#ffe0a0'); g.fillStyle = 'rgba(255,170,80,.22)'; g.beginPath(); g.moveTo(x - 6, 16); g.lineTo(x + 6, 16); g.lineTo(x + 12, 27); g.lineTo(x - 12, 27); g.fill(); } }],
  stove: [24, 32, 12, 31, (g, r, el) => { r(0, 14, 48, 50, '#1e2026'); r(0, 14, 48, 3, '#3a3e48'); r(2, 18, 44, 20, '#2a2c34');
    for (const [x, y] of [[12, 24], [36, 24], [12, 33], [36, 33]]) { el(x, y, 8, 3, '#0e0f12'); el(x, y, 6, 2, '#3a3e48'); el(x, y, 3, 1, '#1a1c22'); }
    r(2, 40, 44, 22, '#b8bcc4'); r(2, 40, 44, 2, '#e8ecf2'); r(6, 46, 36, 12, '#1a1c22'); r(8, 48, 32, 8, '#3a2210'); r(10, 50, 28, 4, '#e86a2a'); r(10, 50, 28, 1, '#ffb060');
    for (let i = 0; i < 4; i++) { r(7 + i * 10, 42, 4, 3, '#2a2c34'); r(8 + i * 10, 42, 2, 1, '#e8ecf2'); } r(0, 62, 48, 2, '#0e0f12'); }],
  bar: [64, 40, 32, 39, (g, r, el) => { r(4, 0, 120, 30, '#3a2214'); r(6, 2, 116, 26, '#24140c'); for (const y of [10, 20]) r(6, y, 116, 2, '#7a4a2c');
    const B = ['#2a7a3a', '#a82a2a', '#e8c040', '#2a4aa8', '#7a2aa8', '#e88a3a', '#e8e8e8']; for (let i = 0; i < 16; i++) { const x = 9 + i * 7, y = i % 2 ? 12 : 2, c = B[i % B.length]; r(x, y + 2, 4, 8, c); r(x + 1, y + 3, 1, 5, '#ffffff55'); r(x + 1, y, 2, 3, c); }
    r(0, 36, 128, 44, '#4a2a18'); for (let x = 2; x < 126; x += 18) { r(x, 46, 14, 26, '#5e3820'); r(x + 1, 47, 12, 1, '#8a5a34'); r(x + 1, 47, 1, 24, '#8a5a34'); }
    r(0, 32, 128, 8, '#e8e4dc'); r(0, 32, 128, 2, '#ffffff'); for (let x = 3; x < 126; x += 11) r(x, 34, 6, 1, '#b8b2a8'); r(0, 40, 128, 2, '#c89a3a'); r(0, 76, 128, 4, '#c89a3a'); }],
  menu: [22, 32, 11, 31, (g, r, el) => { r(8, 40, 3, 24, '#5a3420'); r(33, 40, 3, 24, '#5a3420'); r(20, 38, 3, 22, '#4a2a18'); r(2, 2, 40, 40, '#7a4a2c'); r(3, 3, 38, 38, '#a87a48'); r(5, 5, 34, 34, '#1e2a24');
    g.fillStyle = '#f4f0e8'; g.font = 'bold 7px monospace'; g.textAlign = 'center'; g.fillText('MENU', 22, 13); r(9, 15, 26, 1, '#c89a3a'); for (let i = 0; i < 5; i++) { r(8, 19 + i * 4, 18 - (i % 2) * 5, 1, '#d8dcd8'); r(30, 19 + i * 4, 5, 1, '#ffd070'); } }],
  podium: [26, 30, 13, 29, (g, r, el) => { r(8, 18, 36, 42, '#4a2a18'); r(10, 22, 32, 36, '#6a3e22'); r(12, 24, 28, 30, '#7a4a2c'); r(8, 18, 36, 3, '#c89a3a'); r(8, 56, 36, 4, '#c89a3a');
    r(4, 12, 44, 8, '#3a2214'); r(4, 12, 44, 2, '#8a5a34'); r(14, 7, 16, 6, '#f4ecd8'); r(14, 7, 8, 6, '#ffffff'); r(22, 7, 1, 6, '#c8b898'); r(36, 0, 2, 12, '#c89a3a'); r(32, 0, 10, 4, '#2a6a4a'); r(33, 3, 8, 1, '#ffe8a0');
    g.fillStyle = '#ffd040'; g.font = 'bold 6px monospace'; g.textAlign = 'center'; g.fillText('TURNO', 26, 42); }],
  plant: [18, 34, 9, 33, (g, r, el) => { el(18, 64, 11, 3, 'rgba(0,0,0,.25)'); r(9, 44, 18, 20, '#e8e4dc'); r(9, 44, 18, 3, '#ffffff'); r(11, 47, 2, 15, '#ffffff'); r(24, 47, 2, 15, '#c8c4bc'); r(9, 52, 18, 2, '#c89a3a');
    const L = [[18, 10, 8, 6], [10, 18, 7, 5], [26, 18, 7, 5], [14, 28, 7, 5], [24, 30, 7, 5], [18, 22, 6, 5], [8, 32, 6, 4], [28, 36, 6, 4]]; r(17, 14, 2, 30, '#4a3a20');
    for (const [x, y, rx, ry] of L) { el(x, y, rx, ry, '#1e5a2a'); el(x - 1, y - 1, rx - 2, ry - 2, '#2e8a3a'); el(x - 2, y - 2, 2, 1, '#6ac86a'); } }],
  lamp: [14, 40, 7, 39, (g, r, el) => { el(14, 78, 8, 2, 'rgba(0,0,0,.3)'); r(12, 20, 4, 56, '#2a2a30'); r(13, 20, 1, 56, '#6a6a72'); r(6, 74, 16, 4, '#c89a3a'); r(2, 2, 24, 20, '#f4e0b0'); r(4, 4, 20, 16, '#fff4d0'); r(2, 2, 24, 2, '#c89a3a'); r(2, 20, 24, 2, '#c89a3a'); }],
  fridge: [20, 34, 10, 33, (g, r, el) => { r(0, 0, 40, 68, '#b8bcc4'); r(2, 2, 36, 26, '#e8ecf2'); r(2, 30, 36, 36, '#e8ecf2'); r(2, 2, 1, 64, '#ffffff'); r(33, 8, 2, 14, '#6a6e78'); r(33, 36, 2, 18, '#6a6e78'); r(6, 6, 10, 4, '#9ad0e0'); }],
  sink: [26, 26, 13, 25, (g, r, el) => { r(0, 18, 52, 34, '#9a9ea8'); r(0, 14, 52, 8, '#e8ecf2'); r(6, 16, 40, 6, '#6a8ab0'); r(8, 17, 36, 2, '#9ac0e0'); r(24, 0, 3, 16, '#c8ccd4'); r(20, 0, 10, 3, '#c8ccd4'); for (let x = 4; x < 48; x += 12) r(x, 26, 10, 22, '#8a8e98'); }],
  shelf: [30, 30, 15, 29, (g, r, el) => { r(0, 0, 60, 60, '#5a3420'); r(3, 3, 54, 54, '#2e1a10'); const C = ['#e8c040', '#c84a3a', '#3a8a4a', '#e8e8e8', '#a86a3a', '#4a6ac8'];
    for (let s = 0; s < 3; s++) { r(3, 18 + s * 18, 54, 3, '#8a5a34'); for (let i = 0; i < 7; i++) { const h = 8 + ((i * 7 + s * 3) % 5); r(6 + i * 7, 18 + s * 18 - h, 5, h, C[(i + s) % C.length]); r(7 + i * 7, 19 + s * 18 - h, 1, h - 2, '#ffffff44'); } } }],
};
const RS7_ART_FLIP = { chairL: 'chairR' };
function r7Hd(k) { if (R7.hd[k]) return R7.hd[k]; const src = RS7_ART[RS7_ART_FLIP[k] || k]; const [w, h, ax, ay, fn] = src; let c = r7Art(w, h, fn);
  if (RS7_ART_FLIP[k]) { const f = mkCanvas(c.width, c.height), g = f.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); c = f; }
  return (R7.hd[k] = { c, ax: RS7_ART_FLIP[k] ? w - ax : ax, ay }); }
// pone el objeto invisible (colisión y acción) y la entidad HD que se ve
function rs7Put(M, k, x, y, o) { const ob = ipObj(M, 'rs7_inv', x, y, o); const e = { type: 'rs7f', fk: k, x: ob.px, y: ob.py, map: M.id, noShadow: 1, rs7f: 1 }; G.ents.push(e); return ob; }
hookBefore('drawEnt', (e, cx, cy) => { if (e.type !== 'rs7f') return; try { const s = r7Hd(e.fk); ctx.drawImage(s.c, Math.round(e.x - s.ax - cx), Math.round((e.ry !== undefined ? e.ry : e.y) - s.ay - cy), s.c.width / 2, s.c.height / 2); } catch (err) { errOnce('rs7f', err); } return HOOK_SKIP; });

// ---------- suelo y paredes a 2× ----------
const R7P = { wal: ['#6a4426', '#704828', '#764c2a', '#6e4626', '#7a502c'] };
// cada casilla se pinta una vez por tipo (rs7TileKey) y se guarda; el trozo solo copia casillas
const R7T = {};
function rs7TileKey(M, tx, ty) { const t = M.ter[ty * M.w + tx], KY = 6, rw = M.w >> 1;
  if (t === T.IWALL) { if (tx === 0) return 'eL'; if (tx === M.w - 1) return 'eR'; if (ty === M.h - 1) return 'eB'; return ty < KY ? 'k' + Math.min(ty, 1) : 'd' + (tx % 5 === 3 ? 's' : ''); }
  if (t === T.COBBLE) return 'c'; if (Math.abs(tx - rw) <= 1 && ty > KY && ty < M.h - 1) return 'r' + (tx - rw);
  return 'p' + ((tx + ty) % 2) + Math.floor(R7.h(tx, ty, 11) * 6); }
function rs7Tile(key, sc) { const id = key + '@' + sc; if (R7T[id]) return R7T[id]; const S = 16 * sc, c = mkCanvas(S, S), g = c.getContext('2d'), im = g.createImageData(S, S), d = im.data, e1 = sc > 1 ? 0.5 : 0.01;
  const H = r7hex, WAL = R7P.wal.map(H), CRM = H('#efe8da'), CHR = H('#3a3e48'), GLD = H('#c89a3a'), WP = H('#1f4a3a'), WP2 = H('#2c5e4a'), WN = H('#4a2a18'), WN2 = H('#6a3e22'), SUB = H('#ece6d8'), SUBG = H('#b8bcc4'), RUN = H('#7a1a26'), RUN2 = H('#a02a36'), CAP = H('#2e1c12');
  const k0 = key[0], vr = +key.slice(2) || 0;
  for (let Y = 0; Y < S; Y++) for (let X = 0; X < S; X++) { const lx = X / sc, ly = Y / sc, i = (Y * S + X) * 4; let rgb = CAP, k = 1;
    if (k0 === 'e') { const b = (key === 'eL' && lx > 13) || (key === 'eR' && lx < 3) || (key === 'eB' && ly < 3); rgb = b ? GLD : CAP; k = b ? 1 : 0.92 + 0.06 * R7.h(X, Y, 3); }
    else if (k0 === 'k') { const row = key[1] === '1' ? 16 : 0, by = row + ly, bx = lx + (Math.floor(by / 6) % 2 ? 6 : 0), gr = by % 6 < e1 * 2 || bx % 12 < e1 * 2;
      if (!row && ly < 4) { rgb = CHR; k = ly < 1 ? 1.6 : 1; } else if (row && ly > 11) { rgb = SUBG; k = ly > 14 ? 0.6 : 1; } else { rgb = gr ? SUBG : SUB; k = gr ? 1 : by % 6 < 2 ? 1.04 : 0.98; } }
    else if (k0 === 'd') { if (ly < 2) rgb = CRM; else if (ly < 3) rgb = GLD; else if (ly < 9) { const dm = (Math.abs(lx % 8 - 4) + Math.abs(ly % 8 - 4)) < 2.2, st = lx < e1 * 2; rgb = st ? GLD : dm ? WP2 : WP; k = st ? 0.8 : 1; }
      else if (ly < 10) { rgb = GLD; k = 1.1; } else if (ly > 14) rgb = CAP; else { rgb = lx < 1.5 || lx > 14.5 ? WN : WN2; k = lx < 1 || ly < 10.5 ? 1.25 : lx > 14.5 || ly > 14 ? 0.7 : 1; }
      if (key === 'ds' && lx >= 6 && lx < 10 && ly >= 3 && ly < 9) { rgb = ly < 5 ? H('#ffe8a0') : GLD; k = 1; if (lx < 7 || lx >= 9) if (ly >= 5) rgb = WP; } }
    else if (k0 === 'c') { const q = Math.floor(lx / 8) + Math.floor(ly / 8), jx = lx % 8, jy = ly % 8; if (jx < e1 || jy < e1) { rgb = SUBG; k = 0.7; } else { rgb = q % 2 ? CHR : SUB; k = jx < 2.5 && jy < 2.5 ? 1.12 : 1; } }
    else if (k0 === 'r') { const du = Math.abs((+key.slice(1)) * 16 + lx - 8); if (du > 18) { rgb = GLD; k = 0.9; } else if (du > 16) { rgb = RUN; k = 0.8; } else rgb = du > 13 && du < 14.5 ? GLD : (Math.floor(ly / 4) + Math.floor(du / 4)) % 2 ? RUN2 : RUN; }
    else { const hz = key[1] === '0', a = hz ? ly : lx, b = hz ? lx : ly, pl = Math.floor(a / 4), seam = (a % 4) < e1 || b < e1, edge = (a % 4) > 3.5 - e1;
      rgb = WAL[Math.floor(R7.h(vr * 4 + pl, hz ? 1 : 2, 5) * WAL.length)]; k = (seam ? 0.72 : edge ? 0.88 : a % 4 < 1.2 ? 1.07 : 1) * (0.97 + 0.04 * Math.sin(b * 0.9 + R7.h(vr, pl, 7) * 6) + 0.02 * Math.sin(b * 3.1 + pl)); }
    d[i] = Math.min(255, rgb[0] * k); d[i + 1] = Math.min(255, rgb[1] * k); d[i + 2] = Math.min(255, rgb[2] * k); d[i + 3] = 255; }
  g.putImageData(im, 0, 0); return (R7T[id] = c); }
function rs7Chunk(M, cx, cy) { const sc = HDS > 1 && !(typeof OPT !== 'undefined' && OPT.on) ? 2 : 1, S = CHP * sc, T16 = 16 * sc, c = mkCanvas(S, S), g = c.getContext('2d'); g.fillStyle = '#2e1c12'; g.fillRect(0, 0, S, S);
  for (let ty = cy * 8; ty < cy * 8 + 8 && ty < M.h; ty++) for (let tx = cx * 8; tx < cx * 8 + 8 && tx < M.w; tx++) g.drawImage(rs7Tile(rs7TileKey(M, tx, ty), sc), (tx - cx * 8) * T16, (ty - cy * 8) * T16);
  c.v723 = 1; return c; }
// el trozo HD sale directamente de renderChunk (sin pintar antes el suelo normal ni pasarlo por la pasada HD de la 7.16)
hookAround('renderChunk', (next, M, cx, cy) => { if (M && (M.rs7 || M.sd7)) { try { return M.rs7 ? rs7Chunk(M, cx, cy) : sd7Chunk(M, cx, cy); } catch (err) { errOnce('r7chunk', err); } } return next(M, cx, cy); });
// luz cálida de las lámparas colgantes sobre las mesas
// (el brillo se pinta una vez en un lienzo y se copia: crear degradados en cada fotograma costaba ~3 ms a CPU ×4)
function r7Glow() { if (R7.glow) return R7.glow; const c = mkCanvas(60, 60), g = c.getContext('2d'), gr = g.createRadialGradient(30, 30, 2, 30, 30, 30); gr.addColorStop(0, 'rgba(255,190,110,.16)'); gr.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = gr; g.fillRect(0, 0, 60, 60); return (R7.glow = c); }
WORLD_DRAW.push((cx, cy) => { const M = G.map; if (!M || !M.rs7 || !M.tables || (typeof OPT !== 'undefined' && OPT.on)) return; const gl = r7Glow(), op = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter';
  for (const tb of M.tables) { const x = tb.x - cx, y = tb.y - cy - 14; if (x < -40 || y < -40 || x > VW + 40 || y > VH + 40) continue; ctx.drawImage(gl, x - 30, y - 30); }
  ctx.globalCompositeOperation = op; });
// el arte HD y las casillas se preparan en ratos libres después de empezar la partida (antes, al entrar por primera vez: tirón de ~200 ms)
function r7Warm() { const sc = HDS > 1 && !(typeof OPT !== 'undefined' && OPT.on) ? 2 : 1, jobs = [];
  for (const k in RS7_ART) jobs.push(() => r7Hd(k)); jobs.push(() => r7Hd('chairL'));
  for (const k of ['eL', 'eR', 'eB', 'k0', 'k1', 'd', 'ds', 'c', 'r-1', 'r0', 'r1']) jobs.push(() => rs7Tile(k, sc)); for (let h = 0; h < 2; h++) for (let v = 0; v < 6; v++) jobs.push(() => rs7Tile('p' + h + v, sc));
  for (const k of ['Wb', 'Wf', 'Wc00', 'Wc10', 'Wc01', 'Wc11', 'S0', 'S1', 'S2', 'S3']) jobs.push(() => sd7Tile(k, sc)); for (let v = 0; v < 6; v++) for (let o = 0; o < 2; o++) jobs.push(() => sd7Tile('P' + v + o, sc));
  for (let m = 0; m < 16; m++) jobs.push(() => sd7Tile('C' + m.toString(2).padStart(4, '0'), sc));
  const step = dl => { const t0 = performance.now(); while (jobs.length && performance.now() - t0 < 6) { try { jobs.shift()(); } catch (e) { errOnce('r7warm', e); jobs.length = 0; } } if (jobs.length) idle(); }, idle = () => window.requestIdleCallback ? requestIdleCallback(step, { timeout: 3000 }) : setTimeout(step, 200);
  idle(); }
hookAfter('startGame', () => { if (!R7.warm) { R7.warm = 1; setTimeout(r7Warm, 8000); } });

// =====================================================================================
// Sede del gremio en HD (pedido de Sergio, misma técnica que el restaurante): suelo de roble, alfombra carmesí con
// ribete dorado, losas de piedra en las alas y paredes con zócalo pintados a 2× por casillas, y los muebles fijos de la
// sede (trono, columnas, mesas, estanterías, armeros, chimenea, tablón, cofre, trofeos, muñecos…) como entidades HD.
// El estandarte (lleva el emblema del gremio) y los muebles que ponen los socios en los huecos se quedan como están.
// =====================================================================================
Object.assign(RS7_ART, {
  throne: [34, 46, 17, 44, (g, r, el) => { el(34, 88, 26, 3, 'rgba(0,0,0,.3)'); r(10, 4, 48, 60, '#a8781e'); r(12, 6, 44, 56, '#e8b83a'); r(16, 10, 36, 50, '#7a1424'); r(18, 12, 32, 46, '#a01e32'); r(20, 14, 8, 40, '#b8283e');
    r(30, 0, 8, 8, '#e8b83a'); r(32, 2, 4, 4, '#3a8ad8'); r(12, 0, 6, 8, '#e8b83a'); r(50, 0, 6, 8, '#e8b83a'); r(14, 2, 2, 2, '#c82a3a'); r(52, 2, 2, 2, '#c82a3a'); for (let y = 18; y < 56; y += 8) r(33, y, 2, 2, '#e8b83a');
    r(4, 52, 60, 14, '#a8781e'); r(6, 50, 56, 10, '#e8b83a'); r(8, 54, 52, 10, '#a01e32'); r(8, 54, 52, 2, '#c8344a'); r(0, 46, 10, 30, '#e8b83a'); r(58, 46, 10, 30, '#e8b83a'); r(2, 48, 6, 26, '#a8781e'); r(60, 48, 6, 26, '#a8781e');
    r(6, 66, 56, 6, '#a8781e'); r(6, 66, 56, 2, '#e8b83a'); for (const x of [6, 54]) { r(x, 72, 8, 16, '#a8781e'); r(x + 1, 72, 3, 14, '#e8b83a'); r(x - 1, 84, 10, 4, '#7a5410'); } }],
  pillar: [16, 44, 8, 43, (g, r, el) => { el(16, 86, 11, 2, 'rgba(0,0,0,.3)'); r(2, 76, 28, 10, '#c8c0b0'); r(0, 82, 32, 6, '#a89e8c'); r(2, 76, 28, 2, '#e8b83a'); r(5, 12, 22, 64, '#e8e2d6');
    for (let x = 7; x < 26; x += 4) { r(x, 12, 1, 64, '#c8c0b0'); r(x + 1, 12, 1, 64, '#f8f4ec'); } r(5, 12, 2, 64, '#b8b0a0'); r(25, 12, 2, 64, '#d0c8b8');
    r(0, 4, 32, 8, '#e8e2d6'); r(0, 0, 32, 5, '#c8c0b0'); r(0, 10, 32, 2, '#e8b83a'); r(2, 6, 4, 4, '#b8b0a0'); r(26, 6, 4, 4, '#b8b0a0'); }],
  btable: [32, 22, 16, 20, (g, r, el) => { el(32, 42, 28, 3, 'rgba(0,0,0,.3)'); r(2, 8, 60, 18, '#5a3420'); r(2, 6, 60, 6, '#7a4a2c'); r(2, 6, 60, 1, '#9a6a40'); r(6, 26, 4, 14, '#3a2214'); r(54, 26, 4, 14, '#3a2214');
    r(24, 6, 16, 20, '#8a1e2e'); r(24, 6, 16, 1, '#b03040'); r(24, 24, 16, 2, '#e8b83a'); el(12, 10, 6, 2, '#e8ecf2'); el(52, 10, 6, 2, '#e8ecf2'); r(10, 7, 4, 2, '#c86a2a'); r(50, 7, 3, 2, '#3a8a3a');
    r(31, 0, 2, 9, '#e8b83a'); r(27, 4, 10, 2, '#e8b83a'); for (const x of [27, 31, 35]) { r(x, 0, 2, 4, '#f8f0d8'); r(x, -2, 2, 2, '#ffb040'); } r(18, 3, 2, 5, '#e8b83a'); r(44, 3, 2, 5, '#e8b83a'); r(17, 2, 4, 2, '#c8a030'); r(43, 2, 4, 2, '#c8a030'); }],
  bookshelf: [32, 40, 16, 38, (g, r, el) => { r(0, 0, 64, 78, '#4a2a18'); r(0, 0, 64, 4, '#e8b83a'); r(3, 6, 58, 68, '#24140c'); const C = ['#8a1e2e', '#1e4a8a', '#2a6a3a', '#a8781e', '#5a2a6a', '#c8c0b0', '#7a4a2c'];
    for (let s = 0; s < 4; s++) { const y0 = 6 + s * 17; r(3, y0 + 15, 58, 3, '#6a3e22'); let x = 5; while (x < 58) { const w = 3 + Math.floor(R7.h(x, s, 21) * 4), h = 10 + Math.floor(R7.h(x, s, 22) * 5), c = C[Math.floor(R7.h(x, s, 23) * C.length)]; if (x + w > 59) break; if (R7.h(x, s, 24) < 0.12) { r(x, y0 + 15 - h + 3, w + 3, 3, c); x += w + 4; continue; } r(x, y0 + 15 - h, w, h, c); r(x, y0 + 17 - h, w, 1, '#e8b83a'); r(x, y0 + 15 - h, 1, h, '#ffffff33'); x += w + 1; } }
    r(0, 74, 64, 4, '#3a2214'); }],
  weaprack: [32, 40, 16, 38, (g, r, el) => { el(32, 76, 26, 2, 'rgba(0,0,0,.3)'); r(4, 10, 56, 6, '#5a3420'); r(4, 50, 56, 6, '#5a3420'); r(4, 10, 56, 1, '#8a5a34'); r(6, 10, 4, 66, '#4a2a18'); r(54, 10, 4, 66, '#4a2a18');
    const sw = (x, c) => { r(x, 14, 3, 46, '#d8dce4'); r(x + 1, 14, 1, 44, '#ffffff'); r(x - 3, 58, 9, 3, '#e8b83a'); r(x, 61, 3, 8, '#5a3420'); r(x, 69, 3, 3, c); }; sw(16, '#c82a3a'); sw(26, '#3a6ac8');
    r(37, 6, 2, 64, '#6a3e22'); r(33, 8, 10, 12, '#a8acb4'); r(33, 8, 4, 12, '#d8dce4'); r(48, 2, 2, 70, '#6a3e22'); r(46, 0, 6, 8, '#d8dce4'); r(47, 0, 4, 2, '#ffffff');
    el(14, 36, 9, 11, '#8a1e2e'); el(14, 36, 7, 9, '#a8781e'); el(14, 36, 3, 4, '#e8b83a'); }],
  armorstand: [18, 34, 9, 33, (g, r, el) => { el(18, 66, 12, 2, 'rgba(0,0,0,.3)'); r(16, 54, 4, 10, '#4a2a18'); r(8, 62, 20, 4, '#5a3420'); r(10, 22, 16, 30, '#9aa0aa'); r(11, 23, 6, 28, '#d8dce4'); r(10, 36, 16, 2, '#e8b83a');
    r(4, 20, 8, 8, '#b8bcc4'); r(24, 20, 8, 8, '#b8bcc4'); r(5, 21, 3, 3, '#ffffff'); r(25, 21, 3, 3, '#e8ecf2'); r(4, 28, 6, 18, '#9aa0aa'); r(26, 28, 6, 18, '#9aa0aa');
    r(11, 6, 14, 16, '#9aa0aa'); r(12, 7, 6, 14, '#d8dce4'); r(12, 13, 12, 2, '#2a2c34'); r(16, 0, 4, 7, '#c82a3a'); r(17, -1, 4, 3, '#e8485a'); r(10, 52, 6, 4, '#7a7e88'); r(20, 52, 6, 4, '#7a7e88'); }],
  fireplace: [36, 36, 18, 34, (g, r, el) => { r(0, 10, 72, 60, '#8a8478'); for (let y = 12; y < 68; y += 7) for (let x = (y % 14 ? 0 : 6); x < 72; x += 12) { r(x, y, 11, 6, '#9e988a'); r(x, y, 11, 1, '#b8b2a4'); }
    r(14, 26, 44, 42, '#1a1210'); r(16, 28, 40, 40, '#2a1a12'); el(36, 66, 18, 4, '#ff7a2a'); r(22, 58, 28, 8, '#5a3420'); for (const [x, h, c] of [[26, 18, '#ff8a2a'], [33, 26, '#ffb040'], [40, 20, '#ff8a2a'], [30, 12, '#fff0a0'], [37, 16, '#fff0a0']]) { r(x, 60 - h, 5, h, c); r(x + 1, 58 - h, 3, 3, c); }
    r(0, 4, 72, 8, '#5a3420'); r(0, 4, 72, 2, '#8a5a34'); r(0, 11, 72, 2, '#e8b83a'); r(8, 0, 6, 5, '#e8b83a'); r(58, 0, 6, 5, '#c8c0b0'); r(30, 0, 12, 5, '#3a6ac8'); }],
  rug: [48, 30, 24, 29, (g, r, el) => { el(48, 30, 46, 28, '#5a1018'); el(48, 30, 44, 26, '#e8b83a'); el(48, 30, 42, 24, '#8a1e2e'); el(48, 30, 34, 18, '#1e2a5a'); el(48, 30, 32, 16, '#8a1e2e'); el(48, 30, 22, 10, '#e8b83a'); el(48, 30, 20, 9, '#a01e32'); el(48, 30, 8, 4, '#e8b83a');
    for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; r(48 + Math.cos(a) * 38 - 1, 30 + Math.sin(a) * 21 - 1, 3, 3, '#e8b83a'); } }],
  sede_board: [34, 36, 17, 35, (g, r, el) => { r(8, 50, 4, 22, '#4a2a18'); r(56, 50, 4, 22, '#4a2a18'); r(0, 0, 68, 52, '#5a3420'); r(0, 0, 68, 3, '#e8b83a'); r(4, 5, 60, 43, '#b8884a');
    for (let i = 0; i < 40; i++) r(4 + R7.h(i, 1, 31) * 58, 5 + R7.h(i, 2, 31) * 41, 1, 1, '#9a6a34'); const P = [[8, 8, 16, 18, '#f4ecd8'], [28, 7, 14, 16, '#fff8e8'], [46, 9, 14, 20, '#f4ecd8'], [12, 28, 18, 14, '#fff8e8'], [36, 27, 20, 16, '#f0e4c8']];
    for (const [x, y, w, h, c] of P) { r(x + 1, y + 1, w, h, 'rgba(0,0,0,.25)'); r(x, y, w, h, c); for (let l = 4; l < h - 2; l += 3) r(x + 2, y + l, w - 4 - (l % 2) * 3, 1, '#8a8478'); r(x + w / 2 - 1, y - 1, 2, 2, '#c82a3a'); } }],
  sede_cofre: [22, 18, 11, 17, (g, r, el) => { el(22, 34, 18, 2, 'rgba(0,0,0,.3)'); r(2, 14, 40, 20, '#6a3e22'); r(2, 4, 40, 12, '#7a4a2c'); r(4, 2, 36, 4, '#8a5a34'); r(2, 14, 40, 2, '#3a2214');
    for (const x of [8, 34]) r(x, 2, 3, 32, '#e8b83a'); r(2, 24, 40, 2, '#e8b83a'); r(18, 12, 8, 10, '#e8b83a'); r(20, 15, 4, 4, '#3a2214'); r(5, 5, 30, 1, '#a87a4a'); }],
  sede_pedestal: [16, 22, 8, 21, (g, r, el) => { el(16, 42, 11, 2, 'rgba(0,0,0,.3)'); r(2, 34, 28, 8, '#a89e8c'); r(6, 8, 20, 26, '#e8e2d6'); r(8, 8, 2, 26, '#f8f4ec'); r(22, 8, 4, 26, '#c8c0b0'); r(2, 2, 28, 7, '#d0c8b8'); r(2, 2, 28, 2, '#e8b83a'); }],
  tr_trofeo: [22, 30, 11, 29, (g, r, el) => { el(22, 58, 13, 2, 'rgba(0,0,0,.3)'); r(8, 50, 28, 8, '#a89e8c'); r(12, 36, 20, 14, '#e8e2d6'); r(12, 36, 20, 2, '#e8b83a'); r(18, 30, 8, 6, '#c8941e'); r(15, 28, 14, 3, '#e8b83a');
    el(22, 10, 12, 10, '#c8941e'); el(22, 9, 11, 9, '#f0c040'); r(12, 2, 20, 6, '#f0c040'); r(16, 3, 3, 12, '#fff0a0'); r(4, 6, 6, 3, '#c8941e'); r(4, 6, 3, 10, '#c8941e'); r(34, 6, 6, 3, '#c8941e'); r(37, 6, 3, 10, '#c8941e'); r(20, 18, 4, 10, '#c8941e'); r(19, 8, 6, 5, '#e83a4a'); }],
  sede_muneco: [18, 30, 9, 29, (g, r, el) => { el(18, 58, 12, 2, 'rgba(0,0,0,.3)'); r(16, 30, 4, 28, '#5a3420'); r(10, 54, 16, 4, '#4a2a18'); r(4, 22, 28, 4, '#6a3e22'); r(9, 14, 18, 22, '#d8b860'); for (let y = 16; y < 36; y += 3) r(9, y, 18, 1, '#b89840');
    r(8, 20, 20, 2, '#8a5a34'); r(8, 30, 20, 2, '#8a5a34'); el(18, 24, 5, 5, '#e8e8e8'); el(18, 24, 3, 3, '#c82a3a'); el(18, 24, 1, 1, '#ffffff'); el(18, 7, 7, 7, '#d8b860'); r(13, 6, 3, 2, '#3a2214'); r(20, 6, 3, 2, '#3a2214'); r(12, 0, 12, 3, '#8a5a34'); }],
});
const SD7_MAP = { throne: 'throne', pillar: 'pillar', plant: 'plant', lamp: 'lamp', table: 'btable', bookshelf: 'bookshelf', weaprack: 'weaprack', armorstand: 'armorstand', fireplace: 'fireplace', rug: 'rug', sede_board: 'sede_board', sede_cofre: 'sede_cofre', sede_pedestal: 'sede_pedestal', tr_trofeo: 'tr_trofeo', sede_muneco: 'sede_muneco' };
hookAfter('makeSede', M => { try { if (!M || !M.sede) return; M.sd7 = 1; M.chunks.clear(); for (const o of M.objs) { if (o.k !== 'furn' || !SD7_MAP[o.f] || o.slot) continue; const fk = SD7_MAP[o.f];
      const e = { type: 'rs7f', fk, x: o.px, y: o.py, map: M.id, noShadow: 1, rs7f: 1 }; if (fk === 'rug') { e.ry = o.py; e.y = o.py - 30; } G.ents.push(e); o.f0 = o.f; o.f = 'rs7_inv'; } } catch (e) { errOnce('sd7', e); } });
// casillas de la sede
function sd7TileKey(M, tx, ty) { const t = M.ter[ty * M.w + tx], at = (x, y) => (x < 0 || y < 0 || x >= M.w || y >= M.h) ? T.IWALL : M.ter[y * M.w + x];
  if (t === T.IWALL) { if (ty === M.h - 1 || tx === 0 || tx === M.w - 1) return 'Wb'; const below = at(tx, ty + 1); if (below !== T.IWALL) return 'Wf'; return 'Wc' + (at(tx - 1, ty) !== T.IWALL ? 1 : 0) + (at(tx + 1, ty) !== T.IWALL ? 1 : 0); }
  if (t === T.CARPET) return 'C' + [at(tx, ty - 1), at(tx + 1, ty), at(tx, ty + 1), at(tx - 1, ty)].map(q => q === T.CARPET ? 0 : 1).join('');
  if (t === T.COBBLE) return 'S' + Math.floor(R7.h(tx, ty, 41) * 4);
  return 'P' + Math.floor(R7.h(tx, ty, 43) * 6) + (ty % 2); }
function sd7Tile(key, sc) { const id = 'sd' + key + '@' + sc; if (R7T[id]) return R7T[id]; const S = 16 * sc, c = mkCanvas(S, S), g = c.getContext('2d'), im = g.createImageData(S, S), d = im.data, e1 = sc > 1 ? 0.5 : 0.01, H = r7hex;
  const OAK = ['#9a6a3a', '#a0703e', '#946436', '#a87842', '#8e6034'].map(H), GLD = H('#e8b83a'), GLD2 = H('#a8781e'), CR = H('#8a1e2e'), CR2 = H('#a42638'), CR3 = H('#701624'), ST = H('#8e8a80'), ST2 = H('#a8a498'), STD = H('#5e5a52'), CAP = H('#2a1c14'), WN = H('#5a3420'), WN2 = H('#7a4a2c');
  const k0 = key[0], vr = +key[1] || 0;
  for (let Y = 0; Y < S; Y++) for (let X = 0; X < S; X++) { const lx = X / sc, ly = Y / sc, i = (Y * S + X) * 4; let rgb = CAP, k = 1;
    if (key === 'Wb') { rgb = CAP; k = 0.9 + 0.08 * R7.h(X, Y, 3); }
    else if (k0 === 'W' && key[1] === 'c') { const L = key[2] === '1', R = key[3] === '1'; rgb = (L && lx < 2) || (R && lx > 14) ? GLD2 : CAP; k = (L && lx < 1) || (R && lx > 15) ? 1.3 : 0.95 + 0.06 * Math.sin(ly * 0.7); }
    else if (key === 'Wf') { if (ly < 2) { rgb = GLD; } else if (ly < 9) { const row = Math.floor((ly - 2) / 3.5), bx = (lx + (row % 2 ? 4 : 0)) % 8, j = bx < e1 * 2 || ((ly - 2) % 3.5) < e1 * 2; rgb = j ? STD : ST; k = j ? 1 : (((ly - 2) % 3.5) < 1 ? 1.12 : 1) * (0.95 + 0.08 * R7.h(Math.floor((lx + (row % 2 ? 4 : 0)) / 8), row, 5)); }
      else if (ly < 10) { rgb = GLD; } else if (ly > 14.5) rgb = CAP; else { rgb = lx % 8 < 1 ? WN : WN2; k = ly < 10.8 ? 1.2 : 1; } }
    else if (k0 === 'C') { const b = key.slice(1).split('').map(Number), dN = b[0] ? ly : 99, dE = b[1] ? 15.99 - lx : 99, dS = b[2] ? 15.99 - ly : 99, dW = b[3] ? lx : 99, dm = Math.min(dN, dE, dS, dW);
      if (dm < 1) { rgb = CR3; } else if (dm < 3) { rgb = GLD; k = dm < 1.5 ? 0.85 : 1; } else if (dm < 4) { rgb = CR3; } else { const p = (Math.abs(lx % 8 - 4) + Math.abs(ly % 8 - 4)); rgb = p < 1.6 ? GLD2 : p < 3 ? CR2 : CR; k = 0.98 + 0.03 * R7.h(X, Y, 2); } }
    else if (k0 === 'S') { const sx = lx < 8 ? 0 : 1, sy = ly < 8 + (sx ? 2 : -1) ? 0 : 1, jx = Math.min(lx % 8, 8 - lx % 8), jy = Math.abs(ly - (8 + (sx ? 2 : -1))); const j = jx < e1 * 2 || jy < e1 * 2 || ly < e1 || lx < e1;
      rgb = j ? STD : (R7.h(sx + vr * 2, sy, 9) < 0.5 ? ST : ST2); k = j ? 1 : 0.94 + 0.08 * R7.h(Math.floor(lx / 2), Math.floor(ly / 2), vr + 50); }
    else { const pl = Math.floor(ly / 4), off = Math.floor(R7.h(vr, pl + (+key[2]) * 4, 44) * 16), seam = ly % 4 < e1 * 2 || ((lx + off) % 16) < e1 * 2;
      rgb = OAK[Math.floor(R7.h(vr * 4 + pl, +key[2], 45) * OAK.length)]; k = seam ? 0.66 : (ly % 4 < 1 ? 1.1 : ly % 4 > 3.4 ? 0.88 : 1) * (0.97 + 0.04 * Math.sin(lx * 0.8 + pl * 2 + vr) + 0.02 * Math.sin(lx * 2.7 + pl)); }
    d[i] = Math.min(255, rgb[0] * k); d[i + 1] = Math.min(255, rgb[1] * k); d[i + 2] = Math.min(255, rgb[2] * k); d[i + 3] = 255; }
  g.putImageData(im, 0, 0); return (R7T[id] = c); }
function sd7Chunk(M, cx, cy) { const sc = HDS > 1 && !(typeof OPT !== 'undefined' && OPT.on) ? 2 : 1, S = CHP * sc, T16 = 16 * sc, c = mkCanvas(S, S), g = c.getContext('2d'); g.fillStyle = '#2a1c14'; g.fillRect(0, 0, S, S);
  for (let ty = cy * 8; ty < cy * 8 + 8 && ty < M.h; ty++) for (let tx = cx * 8; tx < cx * 8 + 8 && tx < M.w; tx++) g.drawImage(sd7Tile(sd7TileKey(M, tx, ty), sc), (tx - cx * 8) * T16, (ty - cy * 8) * T16);
  c.v723 = 1; return c; }

