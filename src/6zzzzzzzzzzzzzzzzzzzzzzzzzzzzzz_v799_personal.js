// ================= 7.99: PERSONAL DEL RESTAURANTE =================
// Cada chef, mesero, mesero VIP y el nuevo pianista del salón VIP tiene nombre, aspecto propio (peinado, colores,
// maquillaje y uniforme) y nivel. El dueño los viste en el Vestidor (📋 Carta y gestión › Tu equipo, o hablando con
// ellos). Se puede hablar con ellos (probar el plato del día, preguntar por el local, darles ánimos, pedir una
// canción). Suben de nivel cocinando y sirviendo: van más rápido y suben un poco la caja; al nivel 5 su uniforme pasa
// al Armario del jugador. Los turnos traen eventos: hora punta, familia de cuatro y cliente que se queja.
// Rendimiento: el aspecto del personal se dibuja con la calidad del jugador en atlas que se generan POR PARTES
// (≤2,5 ms por fotograma dentro del restaurante y en ratos libres al empezar) y se guardan en caché; hasta que está
// listo se ve su sprite de siempre. El detalle HD sale por el presupuesto normal (hdEnsure). Nada se dibuja con texto
// por fotograma: las notas del piano son una imagen prehecha. En red solo viaja un código corto de lo que el dueño
// cambió (presencia o.rs9 unos segundos), sin tocar las reglas de Firebase.

// ---------- pelo negro de verdad (el «negro» de siempre tira a azul) ----------
HAIRS.azabache = pal(['#020203', '#0a0a0c', '#16161a', '#2c2c32']);
{ const i = HAIR_ORDER.indexOf('negro'); HAIR_ORDER.splice(i < 0 ? HAIR_ORDER.length : i + 1, 0, 'azabache'); }
HAIR_N.azabache = L2('Negro azabache', 'Jet black');

// ---------- uniformes nuevos (tipos ajustados a las 8 estructuras con fitKind) ----------
const RS9C = {
  blk: P5(['#060608', '#0e0e12', '#18181e', '#26262e', '#383844']), wht: P5(['#a8a8b0', '#c8c8d0', '#e2e2e8', '#f2f2f6', '#ffffff']),
  blk2: P5(['#030305', '#08080c', '#101016', '#1a1a22', '#262630']), brn: P5(['#2a160c', '#4a2a16', '#6a3e22', '#8a5634', '#a87048']),
  crm: P5(['#b8a888', '#d4c4a4', '#e8dcc0', '#f4ecd8', '#fffaf0']), wine: P5(['#1a0408', '#300810', '#4a0c18', '#661424', '#842034']),
  gold: P5(['#6a4a10', '#9a7020', '#c89a3a', '#e8c060', '#fff0a0']), lace: C('#f4f4f8'), red: C('#c82030'), redD: C('#7a0c16'), pur: C('#9a3ac8'), purD: C('#4a1260'),
  plum: P5(['#120814', '#1e0e24', '#2e1638', '#40204c', '#563066']) };
// vestido de servicio: falda con vuelo, cuello, lazo y delantal con puntilla (s.s = delantal; sin s.s, vestido de gala)
fitKind('body', 'rs9_maid', (p, A, s) => { const { tx0, tw, torsoTop: ty, cx, side, up, legTop, d, waistY } = A, R = tx0 + tw - 1, m = s.m, ap = s.s, hem = legTop + 4;
  for (let y = legTop - 1; y <= hem; y++) { const e = Math.round((y - legTop + 1) * (side ? 1 : 2) / 5), x0 = side ? cx - 4 - (d > 0 ? e : 0) : tx0 - e, x1 = side ? cx + 3 + (d < 0 ? e : 0) : R + e;
    for (let x = x0; x <= x1; x++) p.set(x, y, y === hem ? (s.l && (x & 1) ? s.l : m[1]) : x === x0 ? m[1] : x === x1 ? m[3] : (x + y) % 3 === 0 ? m[1] : m[2]); }
  if (s.g) p.hl(side ? cx - 4 : tx0, waistY, side ? 8 : tw, s.g);
  if (up) { if (ap) { for (let x = cx - 3; x <= cx + 2; x++) p.set(x, waistY, ap[x === cx - 1 || x === cx ? 2 : 4]); p.set(cx - 2, waistY + 1, ap[3]); p.set(cx + 1, waistY + 1, ap[3]); p.set(cx - 2, waistY + 2, ap[2]); p.set(cx + 1, waistY + 2, ap[2]); }
    if (s.r) { p.set(cx - 1, ty, s.r); p.set(cx, ty, s.r); } return; }
  if (side) { const fx = d > 0 ? cx + 3 : cx - 4; if (ap) { for (let y = ty + 2; y < waistY; y++) p.set(d > 0 ? R : tx0, y, ap[4]); for (let y = waistY; y <= hem - 1; y++) { p.set(fx, y, y === hem - 1 && s.l ? s.l : ap[4]); p.set(fx - d, y, ap[3]); } p.hl(side ? cx - 4 : tx0, waistY, 8, ap[2]); }
    p.set(d > 0 ? R : tx0, ty, s.l || m[4]); return; }
  if (ap) { for (let y = ty + 2; y < waistY; y++) for (let x = cx - 2; x <= cx + 1; x++) p.set(x, y, ap[x === cx - 2 ? 3 : x === cx + 1 ? 2 : 4]);
    p.set(cx - 3, ty + 1, ap[3]); p.set(cx + 2, ty + 1, ap[3]); p.hl(tx0, waistY, tw, ap[2]);
    for (let y = waistY + 1; y <= hem - 1; y++) { const e = y > legTop ? 1 : 0; for (let x = cx - 3 - e; x <= cx + 2 + e; x++) p.set(x, y, y === hem - 1 && s.l ? ((x & 1) ? s.l : ap[2]) : ap[x === cx - 3 - e ? 3 : x === cx + 2 + e ? 2 : 4]); } }
  const col = s.l || m[4]; p.set(cx - 2, ty, col); p.set(cx + 1, ty, col); p.set(cx - 3, ty, col); p.set(cx + 2, ty, col);
  if (s.r) { p.set(cx - 2, ty + 1, s.r); p.set(cx - 1, ty + 1, s.rd || s.r); p.set(cx, ty + 1, s.rd || s.r); p.set(cx + 1, ty + 1, s.r); } }, { skin: true });
// chaleco de mesero sobre camisa blanca con pajarita; s.t = faldones de frac
fitKind('body', 'rs9_vest', (p, A, s) => { const { tx0, tw, torsoTop: ty, cx, side, up, legTop, d, waistY } = A, R = tx0 + tw - 1, m = s.m, W = RS9C.wht, b = s.b, bd = s.bd || s.b;
  if (s.t) { if (up) { for (let y = legTop - 1; y <= legTop + 4; y++) for (let x = tx0; x <= R; x++) if (!(y > legTop && (x === cx - 1 || x === cx))) p.set(x, y, x === tx0 ? m[1] : x === R ? m[3] : m[2]); }
    else if (side) { const x0 = d > 0 ? cx - 5 : cx + 3; for (let y = legTop - 1; y <= legTop + 5; y++) { p.set(x0, y, m[1]); p.set(x0 + 1, y, m[2]); } }
    else for (let y = legTop - 1; y <= legTop + 4; y++) { p.set(tx0 - 1, y, m[1]); p.set(tx0, y, m[2]); p.set(R, y, m[2]); p.set(R + 1, y, m[3]); } }
  if (up) return;
  if (side) { const fx = d > 0 ? R : tx0; for (let y = ty; y <= waistY; y++) p.set(fx, y, W[4]); p.set(fx, ty, b); p.set(fx + d, ty, bd); return; }
  const sw = s.t ? 2 : 1; for (let y = ty; y <= waistY; y++) { const w = y <= ty + 2 ? sw + 1 : sw; for (let x = cx - w; x < cx + w; x++) p.set(x, y, W[x < cx ? 4 : 3]); }
  if (s.t) for (let y = ty + 1; y <= ty + 4; y++) { p.set(cx - 3, y, m[4]); p.set(cx + 2, y, m[3]); }
  else for (let y = ty + 4; y < waistY; y += 2) p.set(cx - 2, y, s.g || m[4]);
  p.set(cx - 2, ty, b); p.set(cx - 1, ty, bd); p.set(cx, ty, bd); p.set(cx + 1, ty, b); p.set(cx - 2, ty + 1, b); p.set(cx + 1, ty + 1, b); });
// cofia de volantes (blanca o negra con puntilla)
fitKind('head', 'rs9_cofia', (p, A, s) => { const cx = A.hx, top = Math.round(A.headTop), m = s.m, w = Math.round(A.hrx * 0.9);
  for (let x = Math.round(cx - w); x <= Math.round(cx + w); x++) { p.set(x, top, m[3]); p.set(x, top + 1, m[2]); if ((x & 1) === 0) p.set(x, top - 1, s.l || m[4]); }
  if (A.up) { if (s.r) { p.set(Math.round(cx) - 1, top + 2, s.r); p.set(Math.round(cx), top + 2, s.r); p.set(Math.round(cx) - 1, top + 3, s.r); p.set(Math.round(cx), top + 4, s.r); } } });
cosm('c_rs9_cofia', L2('Cofia de volantes', 'Frilled maid cap'), 'head', () => ({ k: 'rs9_cofia', m: RS9C.wht, l: RS9C.lace }), { src: L2('Tu restaurante (personal de nivel 5)', 'Your restaurant (level 5 staff)') });
cosm('c_rs9_cofian', L2('Cofia gótica', 'Gothic maid cap'), 'head', () => ({ k: 'rs9_cofia', m: RS9C.blk2, l: RS9C.lace, r: RS9C.pur }), { src: L2('Tu restaurante (personal de nivel 5)', 'Your restaurant (level 5 staff)') });
cosm('c_rs9_maid', L2('Uniforme de bistró', 'Bistro uniform'), 'body', () => ({ k: 'rs9_maid', m: RS9C.blk, s: RS9C.wht, l: RS9C.lace }), { src: L2('Tu restaurante (personal de nivel 5)', 'Your restaurant (level 5 staff)') });
cosm('c_rs9_goth', L2('Uniforme gótico', 'Gothic uniform'), 'body', () => ({ k: 'rs9_maid', m: RS9C.blk2, s: RS9C.plum, l: RS9C.lace, r: RS9C.pur, rd: RS9C.purD }), { src: L2('Tu restaurante (personal de nivel 5)', 'Your restaurant (level 5 staff)') });
cosm('c_rs9_cafe', L2('Uniforme de cafetería', 'Café uniform'), 'body', () => ({ k: 'rs9_maid', m: RS9C.brn, s: RS9C.crm, l: RS9C.lace, r: RS9C.red, rd: RS9C.redD }), { src: L2('Tu restaurante (personal de nivel 5)', 'Your restaurant (level 5 staff)') });
cosm('c_rs9_vipd', L2('Vestido del salón VIP', 'VIP lounge dress'), 'body', () => ({ k: 'rs9_maid', m: RS9C.wine, g: RS9C.gold[3], l: RS9C.gold[4], r: RS9C.gold[3], rd: RS9C.gold[1] }), { src: L2('Tu restaurante (personal de nivel 5)', 'Your restaurant (level 5 staff)') });
cosm('c_rs9_vest', L2('Chaleco de mesero', 'Waiter waistcoat'), 'body', () => ({ k: 'rs9_vest', m: RS9C.blk, b: RS9C.red, bd: RS9C.redD }), { src: L2('Tu restaurante (personal de nivel 5)', 'Your restaurant (level 5 staff)') });
cosm('c_rs9_vestv', L2('Chaleco de sumiller', 'Sommelier waistcoat'), 'body', () => ({ k: 'rs9_vest', m: RS9C.wine, b: RS9C.gold[3], bd: RS9C.gold[1], g: RS9C.gold[3] }), { src: L2('Tu restaurante (personal de nivel 5)', 'Your restaurant (level 5 staff)') });
cosm('c_rs9_frac', L2('Frac de gala', 'Tailcoat'), 'body', () => ({ k: 'rs9_vest', m: RS9C.blk, b: RS9C.blk2[1], bd: RS9C.blk2[0], t: 1 }), { src: L2('Tu restaurante (personal de nivel 5)', 'Your restaurant (level 5 staff)') });

// uniformes del vestidor (el orden es fijo: se guarda el número)
const RS9_UNI = [
  { n: () => L2('Chef de toque', 'Chef with toque'), cos: { head: 'c_rs8_toque', body: 'c_of_coc_c', legs: 'c_of_coc_p' }, app: { shoe: [1, 'negro'] } },
  { n: () => L2('Cocina de pañuelo', 'Kitchen bandana'), cos: { head: 'c_of_coc_g', body: 'c_coc_delantal' }, app: { top: [1, 'blanco'], bot: [0, 'gris'], shoe: [1, 'negro'] } },
  { n: () => L2('Bistró', 'Bistro'), cos: { head: 'c_rs9_cofia', body: 'c_rs9_maid' }, app: { bot: [2, 'negro'], shoe: [1, 'negro'] } },
  { n: () => L2('Gótico', 'Gothic'), cos: { head: 'c_rs9_cofian', body: 'c_rs9_goth' }, app: { bot: [0, 'negro'], shoe: [0, 'negro'] } },
  { n: () => L2('Cafetería', 'Café'), cos: { head: 'c_rs9_cofia', body: 'c_rs9_cafe' }, app: { bot: [2, 'marron'], shoe: [1, 'marron'] } },
  { n: () => L2('Vestido VIP', 'VIP dress'), cos: { body: 'c_rs9_vipd' }, app: { bot: [2, 'negro'], shoe: [1, 'negro'] } },
  { n: () => L2('Chaleco y pajarita', 'Waistcoat and bow tie'), cos: { body: 'c_rs9_vest' }, app: { bot: [0, 'negro'], shoe: [1, 'negro'] } },
  { n: () => L2('Frac de gala', 'Tailcoat'), cos: { body: 'c_rs9_frac' }, app: { bot: [0, 'negro'], shoe: [1, 'negro'] } },
  { n: () => L2('Sumiller', 'Sommelier'), cos: { body: 'c_rs9_vestv' }, app: { bot: [0, 'negro'], shoe: [1, 'negro'] } },
  { n: () => L2('Ropa de calle', 'Street clothes'), cos: {}, app: {} }];
// estilos rápidos: peinado, colores, maquillaje y uniforme de una vez
const RS9_STY = [
  { n: () => L2('Mesera gótica', 'Gothic waitress'), a: { g: 'f', skin: 0, hs: 3, hair: 'azabache', eyes: 'violeta', pale: 1, mk: 1, lip: 1 }, u: 3 },
  { n: () => L2('Mesera bistró', 'Bistro waitress'), a: { g: 'f', skin: 1, hs: 4, hair: 'castano', eyes: 'cafe', lip: 2 }, u: 2 },
  { n: () => L2('Mesera de café', 'Café waitress'), a: { g: 'f', skin: 0, hs: 0, hair: 'rubio', eyes: 'azul' }, u: 4 },
  { n: () => L2('Mesera VIP', 'VIP waitress'), a: { g: 'f', skin: 2, hs: 7, hair: 'azabache', eyes: 'ambar', lip: 2 }, u: 5 },
  { n: () => L2('Mesero de chaleco', 'Waistcoat waiter'), a: { g: 'm', skin: 1, hs: 4, hair: 'castano', eyes: 'cafe' }, u: 6 },
  { n: () => L2('Mesero de gala', 'Formal waiter'), a: { g: 'm', skin: 0, hs: 3, hair: 'azabache', eyes: 'gris' }, u: 7 },
  { n: () => L2('Sumiller', 'Sommelier'), a: { g: 'm', skin: 3, hs: 0, hair: 'gris', eyes: 'ambar' }, u: 8 },
  { n: () => L2('Chef de toque', 'Toque chef'), a: { g: 'm', skin: 2, hs: 0, hair: 'castano', eyes: 'verde' }, u: 0 },
  { n: () => L2('Chefa de trenza', 'Braided chef'), a: { g: 'f', skin: 1, hs: 5, hair: 'rojo', eyes: 'verde' }, u: 1 },
  { n: () => L2('Pianista', 'Pianist'), a: { g: 'm', skin: 0, hs: 3, hair: 'blanco', eyes: 'azul' }, u: 7 }];

// ---------- pianista del salón VIP (nuevo puesto) ----------
RS7_ST.piano = { ico: '🎹', cost: 300000, wage: 600, max: [0, 0, 0, 0, 1, 1], n: () => L2('Pianista', 'Pianist'), d: () => L2('toca el piano del salón VIP: los clientes VIP esperan un 20 % más y dejan un 25 % más de propina', 'plays the VIP lounge piano: VIP customers wait 20% longer and tip 25% more') };
NPCS.rs9_piano = Object.assign({}, NPCS.rs7_mesero, { n: L2('Pianista', 'Pianist'), look: LK({ g: 'm', hair: HAIRS.blanco, outfit: 'tunic', main: P5(['#060608', '#0e0e12', '#18181e', '#26262e', '#f4f4f4']) }), lines: [L2('¿Algo de jazz para la cena?', 'Some jazz with dinner?')] });

// ---------- perfiles: nombre, aspecto, uniforme y experiencia de cada empleado ----------
const RS9_ROLES = ['chef', 'mesero', 'vip', 'piano'];
const RS9_RN = { chef: f => f ? L2('Chefa', 'Chef') : L2('Chef', 'Chef'), mesero: f => f ? L2('Mesera', 'Waitress') : L2('Mesero', 'Waiter'), vip: f => f ? L2('Mesera VIP', 'VIP waitress') : L2('Mesero VIP', 'VIP waiter'), piano: () => L2('Pianista', 'Pianist') };
const rs9RN = (role, pf) => RS9_RN[role](!!(pf && pf.a && pf.a.g === 'f'));
const RS9_NF = ['Lucía', 'Valeria', 'Camila', 'Renata', 'Ximena', 'Abril', 'Martina', 'Inés', 'Noa', 'Alma', 'Olivia', 'Elena'], RS9_NM = ['Mateo', 'Diego', 'Bruno', 'Tomás', 'Iker', 'Gael', 'Andrés', 'Joaquín', 'Hugo', 'Emilio', 'Rafael', 'Simón'];
const RS9_XP = [0, 25, 70, 150, 300];
const RS9 = { jobs: new Map(), rk: {}, rkS: {}, rp: {}, sent: -99, seen: '', fam: 0, taste: 0, song: 0, ed: 0, note: null, warm: 0 };
const rs9Lv = xp => { let l = 1; for (let i = 1; i < RS9_XP.length; i++) if ((xp | 0) >= RS9_XP[i]) l = i + 1; return l; };
const rs9Spd = pf => (1 + 0.08 * (rs9Lv(pf.xp) - 1)) * (pf.bo ? 1.2 : 1);
function rs9Hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
// por defecto: cada local tiene su propio personal (semilla = dueño), distinto entre sí y del resto de NPC
function rs9Def(own, role, i) { const r = k => rs9Hash(own + '|' + role + '|' + i + '|' + k), f = role === 'piano' ? 0 : i % 2 === 1;
  let st; if (role === 'chef') st = f ? 8 : 7; else if (role === 'vip') st = f ? 3 : (i % 4 === 2 ? 6 : 5); else if (role === 'piano') st = 9; else st = f ? [0, 1, 2][((i - 1) >> 1) % 3] : (i % 4 === 0 ? 4 : 5);
  const S = RS9_STY[st], a = Object.assign({}, S.a, { skin: SKIN_ORDER[r('sk') % SKIN_ORDER.length] }), keep = st === 0;
  if (!keep && i > 1) { const hp = ['castano', 'azabache', 'rubio', 'cobre', 'rojo', 'negro', 'platino', 'gris'].filter(h => HAIRS[h]); a.hair = hp[r('h') % hp.length]; a.eyes = EYE_ORDER[r('e') % EYE_ORDER.length]; a.hs = r('hs') % ((a.g === 'm' ? HS_M : HS_F).length); }
  if (keep) a.skin = 0;
  const nm = a.g === 'f' ? RS9_NF : RS9_NM; return { n: st === 0 && i === 1 ? 'Lilith' : nm[r('n') % nm.length], a, u: S.u, xp: 0 }; }
// de quién es el local que se ve y de dónde salen los perfiles (dueño: su partida; socio: copia sincronizada; invitado: presencia)
function rs9Ctx(M) { const P = G.P, g = P.rsGuest && M && M.resto === P.rsGuest.on ? P.rsGuest : null, R = rsMe(), own = g ? g.o : R ? R.o : '';
  const C = !g && R && P.restC ? rs7C() : null; return { own: own || '', C, sk: C ? C.sk : RS9.rk[own] || null, mine: !!(C && own === evMe()), pn: C ? C.st.piano | 0 : RS9.rp[own] | 0 }; }
function rs9Prof(X, role, i) { const L = X.sk && X.sk[role], pf = L && L[i];
  if (pf && pf.a) return pf; const d = rs9Def(X.own, role, i); if (pf && pf.xp) d.xp = pf.xp;
  if (X.mine && X.C) { const S = X.C.sk = X.C.sk || {}; (S[role] = S[role] || [])[i] = d; } return d; }
function rs9Look(pf) { const U = RS9_UNI[pf.u] || RS9_UNI[9], a = normApp(Object.assign({}, pf.a, U.app)), L = heroLook('', a, {}, U.cos, {}); L.weapon = null; L.back = null; L.scarf = null; L.mask = null; return L; }
const rs9Key = pf => { const U = RS9_UNI[pf.u] || RS9_UNI[9]; return 'RS9' + JSON.stringify(normApp(Object.assign({}, pf.a, U.app))) + '|' + pf.u; };
const rs9Title = (role, pf) => rs9RN(role, pf) + ' · ' + L2('Nv. ', 'Lv. ') + rs9Lv(pf.xp);
function rs9Lines(role, pf) { const u = pf.u;
  if (u === 3) return [L2('¿Mesa para dos… o para las sombras?', 'Table for two… or for the shadows?'), L2('El postre de hoy es tan oscuro como mi pelo.', 'Today\'s dessert is as dark as my hair.'), L2('Sonrío por dentro. Mucho.', 'I\'m smiling on the inside. A lot.')];
  if (role === 'chef') return [L2('¡Oído cocina!', 'Heard, chef!'), L2('El secreto está en no quemar el ajo.', 'The secret is not burning the garlic.'), L2('Si un plato vuelve, vuelve a salir mejor.', 'If a dish comes back, it goes out better.')];
  if (role === 'piano') return [L2('¿Algo de jazz para la cena?', 'Some jazz with dinner?'), L2('Este piano suena mejor cuando el salón está lleno.', 'This piano sounds better when the lounge is full.')];
  if (role === 'vip') return [L2('Bienvenido al salón VIP.', 'Welcome to the VIP lounge.'), L2('Aquí arriba las propinas brillan más.', 'Up here the tips shine brighter.')];
  return [L2('¡Enseguida sale!', 'Coming right up!'), L2('Tres mesas, dos platos y una sonrisa.', 'Three tables, two dishes and a smile.'), L2('Hoy la sala va a tope.', 'The floor is packed today.')]; }

// ---------- atlas del personal por partes (sin tirones) ----------
const RS9_AN = ['idle', 'walk', 'sit'];
function rs9Job(key, pf) { const L = rs9Look(pf), B = BODYP.normal, FW = B.fw, FH = B.fh, idx = {}, list = []; let col = 0; for (const a of RS9_AN) { idx[a] = col; col += ANIMS[a][1]; }
  const img = mkCanvas(FW * col, FH * 4); DIRS.forEach((dir, di) => { for (const a of RS9_AN) for (let f = 0; f < ANIMS[a][1]; f++) list.push([dir, di, a, f]); });
  return { key, L, img, x: img.getContext('2d'), idx, FW, FH, list, k: 0, ents: [] }; }
function rs9Step(J) { const [dir, di, a, f] = J.list[J.k++], p = new Pix(J.FW, J.FH);
  if (dir === 'right' && J.L.mirror !== false) { drawHero(p, J.L, 'left', a, f); p.flipX(); } else drawHero(p, J.L, dir, a, f); p.outline(OUTL, false); p.toCtx(J.x, (J.idx[a] + f) * J.FW, di * J.FH);
  if (J.k < J.list.length) return false;
  const A = { img: J.img, fw: J.FW, fh: J.FH, idx: J.idx, ax: J.FW >> 1, ay: J.FH - 4, hdL: J.L, hdDraw: drawHero, hdAnims: RS9_AN }; ATL.set(J.key, A); RS9.jobs.delete(J.key);
  for (const e of J.ents) if (!e.remove && e.pk9 === J.key) e.atlas = A; return true; }
function rs9Pump(ms) { const t0 = performance.now();
  for (const J of RS9.jobs.values()) { try { while (!rs9Step(J)) if (performance.now() - t0 >= ms) return; } catch (err) { RS9.jobs.delete(J.key); errOnce('rs9atlas', err); } if (performance.now() - t0 >= ms) return; } }
function rs9Want(e, pf) { const k = rs9Key(pf), A = ATL.get(k); if (e) e.pk9 = k; if (A) { if (e) e.atlas = A; return; } let J = RS9.jobs.get(k); if (!J) { J = rs9Job(k, pf); RS9.jobs.set(k, J); } if (e) J.ents.push(e); }
function rs9Idle() { if (!RS9.jobs.size) return; const go = () => { rs9Pump(5); rs9Idle(); }; if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 2000 }); else setTimeout(go, 120); }
// sprite de reserva mientras se dibuja: el de siempre, del mismo sexo que el perfil
const RS9_FB = { chef: ['rs7_chef', 'rs7_chefa'], mesero: ['rs7_mesero', 'rs7_mesera'], vip: ['rs8_vipw', 'rs8_vipwf'], piano: ['rs9_piano', 'rs7_mesera'] };

// ---------- vestir al personal al aparecer ----------
function rs9Apply(e, pf, role, i, X) { e.rs9 = { role, i, mine: X.mine }; e.pf9 = pf; e.def = Object.assign({}, NPCS[e.id], { n: pf.n, title: rs9Title(role, pf), lines: rs9Lines(role, pf) }); e.sp9 = rs9Spd(pf);
  const fb = RS9_FB[role][pf.a.g === 'f' ? 1 : 0]; if (fb !== e.id && NPCS[fb]) e.atlas = npcAtlas(fb); rs9Want(e, pf); }
function rs9Dress(M) { if (!M || !M.rs7) return; const X = rs9Ctx(M), n = {};
  for (const e of M.staff || []) { if (e.remove) continue; const role = e.rs7s === 'chef' ? 'chef' : M.vip ? 'vip' : 'mesero', i = n[role] = (n[role] || 0) + 1; rs9Apply(e, rs9Prof(X, role, i - 1), role, i - 1, X); }
  for (const e of G.ents) if (e.rs9p && e.map === M.id) e.remove = true; M.pian9 = null;
  if (M.vip && X.pn > 0) { const pi = G.ents.find(q => q.type === 'rs7f' && q.fk === 'piano' && q.map === M.id); if (pi) { const e = spawnNPC('rs9_piano', pi.x, pi.y + 3, M.id, { face: 'up' }); if (e) { e.scene = 1; e.rs9p = 1; e.noTag = 0; e.z = 4; setAnim(e, 'sit'); rs9Apply(e, rs9Prof(X, 'piano', 0), 'piano', 0, X); M.pian9 = e; } } }
  if (RS9.jobs.size) rs9Idle(); }
hookAfter('rs7StaffSpawn', (r, M) => { try { rs9Dress(M); } catch (err) { errOnce('rs9dress', err); } });
// antes de que empiece: dibuja en ratos libres el personal que ya tienes, para que al entrar ya esté listo
hookAfter('startGame', () => { if (RS9.warm) return; RS9.warm = 1; setTimeout(() => { try { const P = G.P; if (!P || !P.rest || !P.restC) return; const X = { own: P.rest.o, C: rs7C(), mine: P.rest.o === evMe() }; X.sk = X.C.sk; const C = X.C;
  for (const [role, n] of [['chef', C.st.chef], ['mesero', C.st.mesero], ['vip', C.st.vip | 0], ['piano', C.st.piano | 0]]) for (let i = 0; i < n; i++) rs9Want(null, rs9Prof(X, role, i)); rs9Idle(); } catch (err) { errOnce('rs9warm', err); } }, 15000); });

// ---------- niveles: platos cocinados y servidos ----------
function rs9Xp(e, n) { if (!e || !e.rs9 || !e.rs9.mine || !e.pf9) return; const pf = e.pf9, l0 = rs9Lv(pf.xp); pf.xp = (pf.xp | 0) + n; const l1 = rs9Lv(pf.xp); if (l1 === l0) return;
  e.sp9 = rs9Spd(pf); e.def.title = rs9Title(e.rs9.role, pf); floatText(e.x, e.y - 50, '⭐ ' + pf.n + ' · ' + L2('nivel ', 'level ') + l1, '#ffd040'); sfx('level'); markDirty();
  if (ACT.ev9) (ACT.ev9.up = ACT.ev9.up || []).push(pf.n + ' ' + l1);
  if (l1 === 5) { const U = RS9_UNI[pf.u]; let got = 0; for (const id of Object.values((U && U.cos) || {})) if (id.startsWith('c_rs9_') && giveCosmetic(id, true)) got++;
    if (got) banner('👗 ' + pf.n + L2(' llegó a nivel 5', ' reached level 5'), L2('Su uniforme ya está en tu Armario', 'Their uniform is now in your Wardrobe')); } }
hookBefore('rs7Staff', M => { for (const e of (M && M.staff) || []) if (e.rs7s === 'chef') e.ph9 = e.job7 ? e.job7.ph : null; });
hookAfter('rs7Staff', (r, M, B, dt) => { let team; for (const e of (M && M.staff) || []) { if (e.rs7s !== 'chef' || e.remove) continue;
  if (e.ph9 === 'pass' && !e.job7) rs9Xp(e, 1); else if (e.job7 && e.job7.ph === 'cook' && e.sp9 > 1) { if (team === undefined) team = rsTeam(); e.job7.p += (dt || 0) / (team ? 2.6 : 3.4) * (e.sp9 - 1); } } });
hookAround('npcStep', (next, e, x, y, sp, dt) => next(e, x, y, e && e.sp9 > 1 ? sp * e.sp9 : sp, dt));
// un equipo con nivel sube algo la caja (máx. +16 %)
hookAfter('rs7Rate', (r, C) => { if (!r || !C || !C.sk) return r; let s = 0, n = 0; for (const [role, k] of [['chef', C.st.chef], ['mesero', C.st.mesero]]) for (let i = 0; i < k; i++) { const pf = C.sk[role] && C.sk[role][i]; s += pf ? rs9Lv(pf.xp) - 1 : 0; n++; }
  return n ? Math.round(r * (1 + 0.04 * s / n)) : r; });

// ---------- eventos del turno ----------
function rs9Family(M, B) { const free = M.tables.filter(t => t.seats.length >= 2 && t.seats.every(s => !s.cust)); let best = null, bd = 1e9;
  for (let a = 0; a < free.length; a++) for (let b = a + 1; b < free.length; b++) { const d = Math.hypot(free[a].x - free[b].x, free[a].y - free[b].y); if (d < bd) { bd = d; best = [free[a], free[b]]; } }
  if (!best || bd > 130) return false; const id = ++RS9.fam, nd = M.nd || M.stoves.length || 1, pt = (RS7_PAT + M._lv * 2) * 1.4 * (M.vip ? 1.3 : 1);
  [...best[0].seats.slice(0, 2), ...best[1].seats.slice(0, 2)].forEach((s, k) => { const e = actNpc('parroquiano' + ((id + k) % 6), M.door.x + (k - 1.5) * 8, M.door.y, M.id); if (!e) return; if (k >= 2) e.scale = 0.8; s.cust = { e, dish: rs8Dish(M, nd), pat: pt, pm: pt, ph: 'come', fam: id }; });
  B.ev9.fid = id; B.ev9.fn = 0; B.ev9.fp = 0; banner('👨‍👩‍👧‍👦 ' + L2('¡Una familia de cuatro!', 'A family of four!'), L2('Si los sirves a los cuatro dejan un 50 % extra', 'Serve all four for a 50% bonus')); sfx('quest'); return true; }
function rs9Calm(s, B, by) { const c = s.cust; c.cmp = 0; c.ok9 = 1; c.pat = c.pm; if (B.ev9) B.ev9.ok = (B.ev9.ok | 0) + 1;
  floatText(s.x, s.y - 44, '🍮 ' + (by ? by.def.n + L2(' le invitó un postre', ' offered a dessert') : L2('¡Postre gratis!', 'Free dessert!')), '#8ae0a0'); sfx('ui'); if (by) rs9Xp(by, 3); }
V33_TICKS.push(dt => { const M = G.map; if (!M || !M.rs7) return; if (RS9.jobs.size) rs9Pump(2.5); const B = ACT; if (B.k !== 'rest7' || !M.seats) return; dt = Math.min(0.05, dt || 0.016);
  let E = B.ev9; if (!E) E = B.ev9 = { el: 0, rush: 30 + Math.random() * 40, fam: M.tables.length >= 2 && Math.random() < 0.7 ? 15 + Math.random() * 55 : -1, cmp: Math.random() < 0.75 ? 20 + Math.random() * 50 : -1, rt: 0 };
  E.el += dt;
  if (E.rush > 0 && E.el >= E.rush) { E.rush = -1; if (B.t > 25) { E.rt = 20; E.rd = 1; banner('⏰ ' + L2('¡Hora punta!', 'Rush hour!'), L2('20 s: llegan más clientes y las propinas valen el doble', '20 s: more customers arrive and tips are doubled')); sfx('horn'); } }
  if (E.rt > 0) { E.rt -= dt; B.next -= dt; }
  if (E.fam > 0 && E.el >= E.fam) E.fam = B.t > 30 && rs9Family(M, B) ? -1 : B.t > 30 ? E.el + 4 : -1;
  if (E.cmp > 0 && E.el >= E.cmp) { const s = rs7Wait(M).find(s => !s.cust.crit && !s.cust.rem && !s.cust.fam && !s.cust.cmp && s.cust.pat > s.cust.pm * 0.5);
    if (s) { s.cust.cmp = 1; s.cust.ct = 0; E.cmp = -1; floatText(s.x, s.y - 44, '😠 ' + L2('¡Esto tarda mucho!', 'This is taking forever!'), '#ff8a8a'); sfx('hurt'); toast('😠 ' + L2('Un cliente se queja: ve a su mesa con las manos vacías y pulsa ⚔ para invitarle un postre.', 'A customer is complaining: go to their table empty-handed and press ⚔ to offer a free dessert.'), 'warn', 6); } else E.cmp = B.t > 20 ? E.el + 5 : -1; }
  for (const s of M.seats) { const c = s.cust; if (!c) continue;
    if (c.cmp && c.ph === 'wait') { c.pat -= dt * 0.6; const t0 = c.ct; c.ct += dt; if (Math.floor(c.ct / 3) !== Math.floor(t0 / 3)) floatText(s.x, s.y - 44, '😠', '#ff8a8a');
      if (c.ct > 7) { const w = (M.staff || []).find(e => !e.remove && e.rs7s === 'mesero' && e.pf9 && rs9Lv(e.pf9.xp) >= 3); if (w) rs9Calm(s, B, w); } }
    if (M.pian9 && !c.p9 && !c.rem) { c.p9 = 1; c.pat *= 1.2; c.pm *= 1.2; } } });
// arreglar la queja con ⚔ (manos vacías, junto a su mesa)
hookBefore('rs7Atk', () => { const B = ACT, P = G.P, M = G.map; if (B.k !== 'rest7' || B.hand !== null || !M || !M.seats) return;
  const s = M.seats.find(s => s.cust && s.cust.cmp && s.cust.ph === 'wait' && (Math.hypot(P.x - s.x, P.y - s.y) < 30 || Math.hypot(P.x - s.tb.x, P.y - s.tb.y) < 30)); if (!s) return; setAnim(P, 'atk'); rs9Calm(s, B, null); return HOOK_SKIP; });
hookAfter('rs7Serve', (r, M, B, s, by) => { const c = s && s.cust; if (!c || !M || !B) return; if (by && by.rs9) rs9Xp(by, 1); const E = B.ev9; if (!E) return;
  const base = rs7Price(c.dish, M._lv), tip0 = Math.round(base * 0.35 * Math.max(0, c.pat) / RS7_PAT * (rsTeam() ? 1.5 : 1)); let add = 0, tag = '';
  if (E.rt > 0) { add += tip0; tag = '⏰ '; } if (c.ok9) { add += tip0; tag = '😊 '; } if (M.pian9) { add += Math.round(tip0 * 0.25); tag = tag || '🎹 '; }
  if (add > 0) { B.tips += add; floatText(s.x, s.y - 66, tag + '+' + fmt(add), '#bfe8ff'); }
  if (c.fam && c.fam === E.fid) { E.fn++; E.fp += base; if (E.fn >= 4) { const b = Math.round(E.fp * 0.5); B.earn += b; E.fh = (E.fh | 0) + 1; E.fid = 0; banner('👨‍👩‍👧‍👦 ' + L2('¡Familia feliz!', 'Happy family!'), '+' + fmt(b) + L2(' de oro extra', ' extra gold')); sfx('quest'); } } });
// cierre: sueldo del pianista, ánimos gastados y resumen de los eventos
hookBefore('rs7End', fin => { const B = ACT; RS9.last = null; if (B.k !== 'rest7' || !fin) return; const C = rs7C(), E = B.ev9 || {};
  RS9.last = { wage: rs7Own() && G.map && G.map.vip ? (C.st.piano | 0) * RS7_ST.piano.wage : 0, rush: E.rd ? 1 : 0, fam: E.fh | 0, ok: E.ok | 0, up: E.up || [] };
  if (C.sk) for (const k of RS9_ROLES) for (const pf of C.sk[k] || []) if (pf && pf.bo) pf.bo = 0; for (const e of (G.map && G.map.staff) || []) if (e.pf9) e.sp9 = rs9Spd(e.pf9); });
hookAfter('rs7End', () => { const L = RS9.last, P = G.P; if (!L) return; RS9.last = null; if (L.wage) P.gold = Math.max(0, P.gold - L.wage);
  const ok = document.getElementById('rs7Ok'), row = ok && ok.closest('.row'), bits = [L.rush ? '⏰ ' + L2('hora punta', 'rush hour') : '', L.fam ? '👨‍👩‍👧‍👦 ' + L.fam + L2(' familia feliz', ' happy family') : '', L.ok ? '🍮 ' + L.ok + L2(' queja resuelta', ' complaint solved') : '', ...L.up.map(u => '⭐ ' + u)].filter(Boolean);
  if (row && row.parentNode && (L.wage || bits.length)) { const d = document.createElement('div'); d.innerHTML = `${L.wage ? `<div class="gsrc"><span>${L2('Sueldo del pianista', 'Pianist wage')}</span><b>-${fmt(L.wage)}</b></div>` : ''}${bits.length ? `<p class="hint">${esc(bits.join(' · '))}</p>` : ''}`; row.parentNode.insertBefore(d, row); } });

// ---------- notas del piano (una imagen prehecha; 3-6 dibujos por fotograma solo en el salón VIP) ----------
function rs9Note() { if (RS9.note) return RS9.note; const c = mkCanvas(7, 10), g = c.getContext('2d'), r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  r(1, 7, 3, 2, '#1a1206'); r(0, 7, 4, 2, '#e8c060'); r(3, 1, 1, 7, '#e8c060'); r(4, 1, 2, 1, '#e8c060'); r(5, 2, 1, 2, '#e8c060'); r(1, 7, 2, 1, '#fff0a0'); return RS9.note = c; }
WORLD_DRAW.push((cx, cy) => { const M = G.map, e = M && M.vip && M.pian9; if (!e || e.remove || e.map !== M.id) return; const img = rs9Note(), n = G.t < RS9.song ? 6 : 3;
  for (let k = 0; k < n; k++) { const ph = (G.t * 0.45 + k / n) % 1; ctx.globalAlpha = Math.min(1, (1 - ph) * 1.6); ctx.drawImage(img, Math.round(e.x - cx - 3 + Math.sin(ph * 6 + k * 2) * 10), Math.round(e.y - cy - 34 - ph * 28)); } ctx.globalAlpha = 1; });

// ---------- hablar con el personal ----------
DLG_HOOKS.push((npc, opts) => { if (!npc.rs9 || !npc.pf9) return; const P = G.P, pf = npc.pf9, role = npc.rs9.role, own = npc.rs9.mine && rs7Own();
  if (role === 'chef') opts.unshift({ label: L2('Probar el plato del día', 'Taste the dish of the day'), icon: ['heart', '#ff8a5a'], fn: () => { const now = Date.now();
    if (now < RS9.taste) return typeText(pf.n + ': «' + L2('Aún se está haciendo, vuelve en un rato.', 'It\'s still cooking, come back in a bit.') + '»');
    RS9.taste = now + 180000; P.hp = Math.min(P.S.maxhp, P.hp + Math.round(P.S.maxhp * 0.4)); P.mp = Math.min(P.S.maxmp, P.mp + Math.round(P.S.maxmp * 0.4)); sfx('potion'); floatText(P.x, P.y - 44, '😋 +40 %', '#8ae0a0');
    const pd = rs8Pd(), d = RS7_DISH[pd >= 0 ? pd : 0]; typeText(pf.n + ': «' + L2('Prueba esto: ', 'Try this: ') + d[0] + ' ' + RS7_DN()[pd >= 0 ? pd : 0] + L2('. Recién salido del fogón.', '. Fresh off the stove.') + '» (' + L2('+40 % de vida y maná', '+40% HP and mana') + ')'); } });
  if (role === 'mesero' || role === 'vip') opts.unshift({ label: L2('¿Qué tal va el restaurante?', 'How is the restaurant doing?'), icon: ['talk'], fn: () => { const C = rs7C(), lv = rsLv(C.xp), box = own ? rs7Box(C) : 0, pd = rs8Pd();
    typeText(pf.n + ': «' + L2('Llevamos ', 'We have served ') + fmt(P.rs8sv | 0) + L2(' clientes servidos en tus turnos. El local es de nivel ', ' customers in your shifts. The place is level ') + lv + ' (' + RS_N[lv] + ').' + (pd >= 0 ? ' ' + L2('El plato del día es ', 'The dish of the day is ') + RS7_DISH[pd][0] + ' ' + RS7_DN()[pd] + '.' : '') + (box > 0 ? ' ' + L2('La caja tiene ', 'The till has ') + fmt(box) + L2(' de oro.', ' gold.') : '') + '»'); } });
  if (role === 'piano') opts.unshift({ label: L2('Pedir una canción', 'Request a song'), icon: ['star', '#e8c060'], fn: () => { RS9.song = G.t + 8; sfx('quest'); typeText(pf.n + ': «' + L2('Esta va por ti.', 'This one is for you.') + '» 🎹'); } });
  if (own && !pf.bo) { const cost = luxPr(300 * rs9Lv(pf.xp)); opts.push({ label: L2('Darle ánimos', 'Cheer them on') + ' (' + fmt(cost) + ' ' + L2('oro', 'gold') + ')', icon: ['coin'], fn: () => { if (P.gold < cost) return typeText(L2('No tienes oro suficiente.', 'Not enough gold.'));
    P.gold -= cost; pf.bo = 1; npc.sp9 = rs9Spd(pf); markDirty(true); sfx('buff'); typeText(pf.n + ': «' + L2('¡Gracias! En el próximo turno voy a ir volando.', 'Thanks! I\'ll be flying next shift.') + '» (+20 % ' + L2('de rapidez un turno', 'speed for one shift') + ')'); } }); }
  if (own) opts.unshift({ label: L2('Vestidor: cambiar su aspecto', 'Wardrobe: change their look'), icon: ['star', '#ff8ab0'], fn: () => { closeDialog(); rs9Edit(role, npc.rs9.i); } }); });

// ---------- vestidor ----------
function rs9Prev(cv, w) { if (!cv) return; const x = cv.getContext('2d'), L = rs9Look(w), hd = HDS > 1 && !(typeof OPT !== 'undefined' && OPT.on); x.imageSmoothingEnabled = false; x.clearRect(0, 0, cv.width, cv.height);
  ['down', 'left', 'right', 'up'].forEach((dir, k) => { const p = new Pix(48, 48); p.t = new Uint8Array(48 * 48); p.tg = 0; if (dir === 'right') { drawHero(p, L, 'left', 'idle', 0); p.flipX(); } else drawHero(p, L, dir, 'idle', 0); p.outline(OUTL, false);
    let q = p; if (hd) { try { q = hdDetail(p, hdMats(L)); try { hdOrn(q, p, L); } catch (e) { } } catch (e) { q = p; } } x.drawImage(q.canvas(), k * 96, 0, 96, 96); }); }
function rs9Edit(role, i) { if (!rs7Own()) return toast(L2('Solo el dueño puede vestir al personal.', 'Only the owner can dress the staff.'), 'warn'); if (ACT.k) return actBusy();
  const C = rs7C(), X = { own: evMe(), C, sk: C.sk, mine: true }, pf = rs9Prof(X, role, i), w = { n: pf.n, a: normApp(pf.a), u: pf.u }; EDIT_CLS = 'guerrero'; edTab = 'pelo'; RS9.ed = 1;
  const render = () => { const lv = rs9Lv(pf.xp), nx = RS9_XP[lv];
    openModal(`<div class="frame"><h3>👗 ${L2('Vestidor', 'Wardrobe')} · ${esc(rs9RN(role, w))}</h3>
      <div class="row"><input id="rs9N" maxlength="14" value="${esc(w.n)}" aria-label="${L2('Nombre', 'Name')}"><small>⭐ ${L2('Nivel ', 'Level ')}${lv}/5${nx ? ' · ' + (pf.xp | 0) + '/' + nx + ' XP' : ''}</small></div>
      <canvas id="rs9Pv" width="384" height="96" style="width:100%;max-width:384px;image-rendering:pixelated"></canvas>
      <p class="hint">${L2('Sube de nivel cocinando y sirviendo: va más rápido y sube la caja. Al nivel 5 su uniforme pasa a tu Armario.', 'Levels up by cooking and serving: works faster and raises the till. At level 5 their uniform goes to your Wardrobe.')}</p>
      <h4>${L2('Estilos rápidos', 'Quick styles')}</h4><div class="chips">${RS9_STY.map((s, k) => `<button class="chip" data-rs9s="${k}">${esc(s.n())}</button>`).join('')}</div>
      <h4>${L2('Uniforme', 'Uniform')}</h4><div class="chips">${RS9_UNI.map((u, k) => `<button class="chip ${w.u === k ? 'on' : ''}" data-rs9u="${k}">${esc(u.n())}</button>`).join('')}</div>
      ${appEditorHTML(w.a, [['pelo', L2('Pelo y maquillaje', 'Hair and makeup')], ['cuerpo', L2('Cuerpo y ojos', 'Body and eyes')]])}
      <div class="row"><button class="btn gold" id="rs9Ok">${L2('Guardar', 'Save')}</button><button class="btn" id="rs9No">${L2('Cancelar', 'Cancel')}</button></div></div>`, 'party');
    RS9.ed = 1; const inp = $('#rs9N'); inp.oninput = () => { w.n = inp.value; };
    bindAppEditor($('#mbody'), w.a, () => render());
    $$('#modal [data-rs9s]').forEach(b => b.onclick = () => { const S = RS9_STY[+b.dataset.rs9s]; w.a = normApp(Object.assign({}, S.a)); w.u = S.u; sfx('ui'); render(); });
    $$('#modal [data-rs9u]').forEach(b => b.onclick = () => { w.u = +b.dataset.rs9u; sfx('ui'); render(); });
    $('#rs9No').onclick = () => closeModal();
    $('#rs9Ok').onclick = () => { pf.n = cleanStr(String(w.n || '').trim(), 14) || pf.n; pf.a = normApp(w.a); pf.u = clamp(w.u | 0, 0, RS9_UNI.length - 1); pf.cu = 1; RS9.sent = G.t; markDirty(true); netPresence(true); sfx('quest'); closeModal();
      toast('👗 ' + pf.n + L2(' estrena aspecto', ' has a new look'), 'quest'); if (G.map && G.map.rs7) rs9Dress(G.map); };
    try { rs9Prev($('#rs9Pv'), w); } catch (err) { errOnce('rs9prev', err); } };
  render(); }
hookAfter('closeModal', () => { if (RS9.ed) { RS9.ed = 0; EDIT_CLS = null; } });
// 📋 Carta y gestión › Tu equipo
hookAfter('rs7Manage', () => { const fr = document.querySelector('#modal .frame'), x = document.getElementById('rs7X'); if (!fr || !x || fr.querySelector('#rs9Team')) return; const P = G.P, R = rsMe(); if (!R || !P.restC) return;
  const C = rs7C(), own = rs7Own(), X = { own: R.o, C, sk: C.sk, mine: R.o === evMe() }, rows = [];
  for (const [role, n] of [['chef', C.st.chef], ['mesero', C.st.mesero], ['vip', C.st.vip | 0], ['piano', C.st.piano | 0]]) for (let i = 0; i < n; i++) { const pf = rs9Prof(X, role, i), lv = rs9Lv(pf.xp), nx = RS9_XP[lv];
    rows.push(`<div class="gsrc"><span>${RS7_ST[role] ? RS7_ST[role].ico : ''} <b>${esc(pf.n)}</b> · ${esc(rs9RN(role, pf))} · ⭐ ${lv}<br><small>${esc((RS9_UNI[pf.u] || RS9_UNI[9]).n())}${nx ? ' · ' + (pf.xp | 0) + '/' + nx + ' XP' : ' · ' + L2('nivel máximo', 'max level')}${pf.bo ? ' · 💪' : ''}</small></span>${own ? `<button class="btn sm" data-rs9e="${role}:${i}">👗 ${L2('Vestir', 'Dress')}</button>` : ''}</div>`); }
  const d = document.createElement('div'); d.id = 'rs9Team';
  d.innerHTML = `<h4>🧑‍🍳 ${L2('Tu equipo', 'Your team')}</h4><p class="hint">${L2('Cada uno sube de nivel cocinando y sirviendo (más rapidez y más caja). Habla con ellos en el local para darles ánimos o pedirles algo.', 'Each one levels up by cooking and serving (more speed and a bigger till). Talk to them in the restaurant to cheer them on or ask for something.')}</p>${rows.join('') || `<p class="hint">${L2('Aún no has contratado a nadie.', 'You have not hired anyone yet.')}</p>`}`;
  { const rw = x.closest('.row'); rw.parentNode.insertBefore(d, rw); } d.querySelectorAll('[data-rs9e]').forEach(b => b.onclick = () => { const [role, i] = b.dataset.rs9e.split(':'); rs9Edit(role, +i); }); });

// ---------- presencia: pianista y aspecto cambiado por el dueño (código corto, solo unos segundos) ----------
function rs9Enc(pf) { const a = normApp(pf.a); return [a.g, a.skin, a.hs, a.hair, a.hair2 || '', a.eyes, a.eyes2 || '', a.pale ? 1 : 0, a.mk | 0, a.lip | 0, a.bt | 0, pf.u | 0, rs9Lv(pf.xp), pf.n]; }
function rs9Dec(v) { if (!Array.isArray(v) || v.length < 14) return null; const s = x => typeof x === 'string' ? x.slice(0, 16) : '';
  const a = normApp({ g: v[0] === 'm' ? 'm' : 'f', skin: v[1] | 0, hs: v[2] | 0, hair: s(v[3]), hair2: s(v[4]) || undefined, eyes: s(v[5]), eyes2: s(v[6]) || undefined, pale: v[7] ? 1 : 0, mk: v[8] | 0, lip: v[9] | 0, bt: v[10] | 0 });
  return { n: cleanStr(s(v[13]), 14) || '?', a, u: clamp(v[11] | 0, 0, RS9_UNI.length - 1), xp: RS9_XP[clamp((v[12] | 0) - 1, 0, 4)], cu: 1 }; }
function rs9Pack(C) { if (!C.sk) return null; const o = {}; let any = 0;
  for (const [role, n] of [['chef', C.st.chef], ['mesero', C.st.mesero], ['vip', C.st.vip | 0], ['piano', C.st.piano | 0]]) { const L = (C.sk[role] || []).slice(0, n).map(pf => pf && pf.cu ? rs9Enc(pf) : 0); while (L.length && !L[L.length - 1]) L.pop(); if (L.length) { o[role[0]] = L; any = 1; } }
  return any ? o : null; }
V6_PRES.push(o => { const P = G.P; if (!P || !P.rest || P.rest.o !== evMe() || !P.restC) return; const C = rs7C(); if (C.st.piano) o.rsx9 = [P.rest.o, C.st.piano | 0];
  const M = G.map; if (M && M.rs7) { const ids = [...G.remote.values()].filter(r => r.map === M.id).map(r => r.id).sort().join(','); if (ids && ids !== RS9.seen) RS9.sent = G.t; RS9.seen = ids; }
  if (G.t - RS9.sent < 10) { const pk = rs9Pack(C); if (pk) o.rs9 = [P.rest.o, pk]; } });
V6_RECVS.push((r, pr) => { const P = G.P; if (!P) return; const me = evMe();
  if (Array.isArray(pr.rsx9) && v6Key(pr.rsx9[0]) && pr.rsx9[0] !== me) { const own = pr.rsx9[0], n = clamp(pr.rsx9[1] | 0, 0, 1); RS9.rp[own] = n; if (P.rest && P.rest.o === own && P.restC) { const C = rs7C(); if ((C.st.piano | 0) !== n) { C.st.piano = n; markDirty(); } } }
  const v = pr.rs9; if (!Array.isArray(v) || !v6Key(v[0]) || v[0] === me || !v[1] || typeof v[1] !== 'object') return; const own = v[0], js = JSON.stringify(v[1]); if (js.length > 4000 || RS9.rkS[own] === js) return; RS9.rkS[own] = js;
  const sk = {}; for (const role of RS9_ROLES) { const L = v[1][role[0]]; if (Array.isArray(L)) sk[role] = L.slice(0, 9).map(x => rs9Dec(x) || null); }
  const ks = Object.keys(RS9.rk); if (ks.length > 8 && !RS9.rk[own]) delete RS9.rk[ks[0]]; RS9.rk[own] = sk;
  if (P.rest && P.rest.o === own && P.restC) { const C = rs7C(); C.sk = C.sk || {}; for (const role in sk) sk[role].forEach((pf, i) => { if (pf) (C.sk[role] = C.sk[role] || [])[i] = pf; }); markDirty(); }
  const M = G.map; if (M && M.rs7 && rs9Ctx(M).own === own) rs9Dress(M); });
