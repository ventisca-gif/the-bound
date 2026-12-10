// ============================================================
// 7.88 · Restaurante más grande, segundo piso, invitados online y uniforme de chef (las dos ediciones, solo ganchos)
//  Pedido de Sergio: «el restaurante: invitar a jugadores si estamos en el online, agrándalo más con su HD, más meseros,
//  que gane más, segundo piso y más mecánicas; nueva ropa de chef que se gane ahí; todo se vea en el online».
//  - Ampliaciones nuevas (RS7_EX 4 y 5): «Casa de dos pisos» y «Gran casa del sabor». Abren el 2.º piso: Salón VIP
//    (mapa <resto>_vip, rs8MakeVip) con alfombra, papel pintado con damasco, ventanales con la ciudad de noche,
//    piano de cola, barra y montaplatos (los chefs de abajo mandan los platos; el jugador también puede pedirlos).
//    Escaleras HD en el salón (rs8up) y en el VIP (rs8down). Los platos del VIP valen ×1,8.
//  - Más personal: más chefs y meseros por ampliación y un puesto nuevo, el Mesero VIP (atiende el 2.º piso).
//  - Mecánicas: crítico gastronómico (🎩, poca paciencia, paga ×3 y da prestigio), plato del día (lo eliges en la carta:
//    lo piden más y paga ×1,4), racha de propinas (servir rápido seguido sube la propina hasta +50 %).
//  - Gana más: todo plato paga ×1,3; la caja (el local abierto sin ti) junta ×4 y hasta 16 h; el VIP también suma.
//  - Invitados online: invita a comer a jugadores de tu mapa (🌐 › Restaurante). Entran a tu restaurante, se sientan
//    a una mesa (🍽 «Sentarse a comer» cuando hay alguien sirviendo) y piden; quien hace el turno lo ve como un cliente
//    más (presencia rso/rsv). Al servirle, el invitado recupera vida y maná y gana +10 % de experiencia 20 min; el
//    restaurante cobra ×1,5 y gana prestigio. Se ve sentado a la mesa para todos (pose 'sit' por la presencia).
//  - Uniforme de Chef Ejecutivo (3 piezas: gorro con banda y estrella, chaqueta negra con botones dorados y pantalón con
//    franja dorada) por clientes servidos en tus turnos (100 / 300 / 600). Se ajusta a todas las estructuras (fitKind).
// ============================================================

RS7_EX.push({ w: 48, h: 28, tb: 24, lv: 5, cost: 8000000, n: () => L2('Casa de dos pisos', 'Two-storey house') },
  { w: 52, h: 30, tb: 28, lv: 5, cost: 20000000, n: () => L2('Gran casa del sabor', 'Grand house of flavour') });
// salón VIP del 2.º piso por ampliación
const RS8_VIP = { 4: { w: 30, h: 20, tb: 12 }, 5: { w: 42, h: 20, tb: 18 } };
RS7_ST.chef.max = [1, 2, 2, 3, 4, 5]; RS7_ST.mesero.max = [2, 3, 4, 5, 7, 9];
RS7_ST.vip = { ico: '🎩', cost: 400000, wage: 900, max: [0, 0, 0, 0, 3, 5], n: () => L2('Mesero VIP', 'VIP waiter'), d: () => L2('atiende el salón VIP del segundo piso', 'serves the VIP lounge upstairs') };
const RS8 = { inv: null, invT: 0, seen: {}, sv: [], done: new Set(), px: 0, py: 0 };
const RS8_UNI = [[100, 'c_rs8_toque'], [300, 'c_rs8_chef'], [600, 'c_rs8_pants']];
SAVEKEYS.push('rs8sv', 'rs8xp');

// ---------- personal y clientes nuevos ----------
NPCS.rs8_vipw = Object.assign({}, NPCS.rs7_mesero, { n: L2('Mesero VIP', 'VIP waiter'), look: LK({ g: 'm', hair: HAIRS.negro, outfit: 'tunic', main: P5(['#0a0a0e', '#121218', '#1c1c24', '#2a2a34', '#c89a3a']) }), lines: [L2('Bienvenido al salón VIP.', 'Welcome to the VIP lounge.')] });
NPCS.rs8_vipwf = Object.assign({}, NPCS.rs7_mesera, { n: L2('Mesera VIP', 'VIP waitress'), look: LK({ g: 'f', hair: HAIRS.castano, outfit: 'dress', main: P5(['#0a0a0e', '#121218', '#1c1c24', '#2a2a34', '#c89a3a']) }), lines: [L2('Bienvenido al salón VIP.', 'Welcome to the VIP lounge.')] });
NPCS.rs8_critic = Object.assign({}, NPCS.parroquiano0, { n: L2('Crítico gastronómico', 'Food critic'), title: L2('Tu restaurante', 'Your restaurant'), look: LK({ g: 'm', hair: HAIRS.blanco, outfit: 'robe', main: P5(['#1e0c2a', '#2e1440', '#421e5a', '#5a2c78', '#c89a3a']) }), lines: [L2('Mmm… veamos qué tal cocinan aquí.', 'Hmm… let\'s see how they cook here.')] });

// configuración del restaurante en el que estás (la tuya o la del anfitrión si eres invitado)
function rs8Cfg() { const P = G.P, g = P.rsGuest, M = G.map; if (g && M && M.resto === g.on) return { xp: 0, ex: g.ex, st: { chef: g.ch, mesero: g.ms, vip: g.vp }, pd: -1 }; return rs7C(); }
const rs8Pd = () => { const C = G.P.restC; return C && Number.isInteger(C.pd) ? C.pd : -1; };
function rs8Crit(M, B) { if (M._lv < 2 || (B.crc | 0) >= 2 || Math.random() > 0.06) return false; B.crc = (B.crc | 0) + 1; return true; }
function rs8Dish(M, nd) { const pd = rs8Pd(); if (pd >= 0 && pd < nd && Math.random() < 0.3) return pd; return Math.floor(Math.random() * nd); }

// ---------- arte HD nuevo (mismo estilo y técnica que RS7_ART: lienzo a 2×, contorno suave) ----------
const r8s = (c, k) => { const [R, G_, B] = r7hex(c); return `rgb(${Math.min(255, R * k) | 0},${Math.min(255, G_ * k) | 0},${Math.min(255, B * k) | 0})`; };
function r8Table(g, r, el, cloth, trim) { el(30, 47, 25, 4, 'rgba(0,0,0,.3)');
  for (let x = 6; x < 54; x++) { const f = Math.sin(x * 0.55) > 0.3; r(x, 22, 1, 20 + (f ? 1 : 0), f ? r8s(cloth, 0.78) : r8s(cloth, 0.9)); } r(6, 40, 48, 2, trim); r(6, 42, 48, 1, r8s(trim, 0.7));
  el(30, 22, 25, 11, r8s(cloth, 0.8)); el(30, 21, 25, 11, cloth); el(30, 19, 21, 8, r8s(cloth, 1.12)); el(30, 19, 17, 6, r8s(cloth, 1.18));
  for (const px of [15, 45]) { el(px, 21, 6, 3, '#d8c890'); el(px, 21, 5, 2, '#ffffff'); el(px, 21, 2, 1, '#e8ecf2'); r(px - 9, 19, 1, 5, '#e8c060'); r(px + 8, 19, 1, 5, '#e8c060'); }
  // copas de champán, cubitera dorada con botella y candelabro de dos velas
  for (const x of [21, 38]) { r(x, 12, 2, 5, '#f4f8ff'); r(x - 1, 11, 4, 1, '#d8e8f8'); r(x, 13, 2, 2, '#ffe8a0'); r(x, 17, 2, 1, '#c8d8e8'); }
  el(30, 16, 5, 3, '#a87a2a'); r(25, 10, 10, 6, '#c89a3a'); r(26, 10, 2, 6, '#ffe08a'); r(29, 2, 3, 9, '#1e3a2a'); r(29, 2, 1, 8, '#3a6a4a'); r(29, 0, 3, 2, '#e8c060');
  for (const x of [11, 49]) { r(x - 1, 13, 3, 6, '#c89a3a'); r(x, 8, 1, 5, '#f8f0d8'); r(x, 6, 1, 2, '#ffb040'); r(x, 5, 1, 1, '#fff0a0'); } }
Object.assign(RS7_ART, {
  vtable: [30, 26, 15, 24, (g, r, el) => r8Table(g, r, el, '#8a1a2c', '#c89a3a')],
  // escalera de madera con alfombra roja, varillas doradas y barandillas
  stairs: [32, 46, 16, 45, (g, r, el) => { el(32, 90, 30, 3, 'rgba(0,0,0,.32)'); r(8, 0, 48, 14, '#140c08'); r(8, 12, 48, 2, '#2a1a10');
    for (let i = 0; i < 9; i++) { const y = 82 - i * 8, k = 1 - i * 0.07; r(8, y - 3, 48, 3, r8s('#c89060', k)); r(8, y - 3, 48, 1, r8s('#f0c890', k)); r(8, y, 48, 5, r8s('#6a4024', k));
      r(19, y - 3, 26, 8, r8s('#8a1e2e', k)); r(19, y - 3, 26, 2, r8s('#c03848', k)); r(20, y - 1, 1, 6, r8s('#6a1420', k)); r(43, y - 1, 1, 6, r8s('#6a1420', k)); r(18, y + 1, 28, 1, r8s('#ffe08a', k)); r(17, y + 1, 1, 1, '#c89a3a'); r(46, y + 1, 1, 1, '#c89a3a'); }
    for (const x of [1, 57]) { r(x, 6, 6, 84, '#3a2214'); r(x + 1, 6, 2, 84, '#7a4a2c'); r(x + 4, 6, 1, 84, '#24140c'); for (let y = 16; y < 84; y += 9) { r(x + 1, y, 4, 2, '#5a3420'); r(x + 2, y, 1, 1, '#c89a3a'); } r(x - 1, 2, 8, 6, '#c89a3a'); r(x, 2, 6, 2, '#ffe08a'); r(x + 1, 0, 4, 2, '#e8c060'); }
    r(7, 8, 1, 82, '#4a2a18'); r(56, 8, 1, 82, '#4a2a18'); }],
  // hueco de la escalera en el salón VIP, con barandilla de madera y remates dorados
  stairsd: [34, 32, 17, 31, (g, r, el) => { r(4, 10, 60, 50, '#0e0806'); for (let i = 0; i < 6; i++) { const y = 14 + i * 7, k = 0.95 - i * 0.14; r(6, y, 56, 3, r8s('#c89060', k)); r(6, y + 3, 56, 4, r8s('#5a3420', k)); r(20, y, 28, 6, r8s('#8a1e2e', k)); r(20, y + 5, 28, 1, r8s('#ffe08a', k)); }
    r(0, 2, 68, 7, '#3a2214'); r(0, 2, 68, 2, '#8a5a34'); r(0, 8, 68, 1, '#24140c'); for (const x of [0, 62]) { r(x, 2, 6, 60, '#3a2214'); r(x + 1, 4, 2, 56, '#7a4a2c'); r(x - 1, 0, 8, 5, '#c89a3a'); r(x, 0, 6, 2, '#ffe08a'); }
    for (let x = 9; x < 60; x += 7) { r(x, 9, 2, 3, '#5a3420'); r(x, 9, 1, 3, '#a87a48'); } r(26, 52, 16, 6, '#c89a3a'); r(27, 53, 14, 4, '#2a1a10'); g.fillStyle = '#ffe08a'; g.font = 'bold 6px monospace'; g.textAlign = 'center'; g.fillText('1F', 34, 57); }],
  // montaplatos con marco de latón, puerta corredera abierta, campanilla y luz
  dumbw: [30, 42, 15, 41, (g, r, el) => { r(2, 2, 56, 56, '#6a4a1a'); r(4, 4, 52, 52, '#c89a3a'); r(5, 5, 50, 1, '#ffe08a'); r(8, 8, 44, 42, '#1a100a'); r(8, 8, 44, 8, '#2a1a10');
    for (let y = 10; y < 50; y += 3) r(52, y, 3, 2, '#8a8e98'); r(10, 32, 40, 3, '#8a8e98'); r(10, 32, 40, 1, '#d8dce4'); el(30, 28, 12, 3, 'rgba(255,200,120,.25)');
    r(26, 0, 8, 4, '#3a3a40'); r(27, 4, 6, 3, '#ffd070'); r(28, 5, 4, 1, '#fff6d8'); r(14, 18, 10, 4, '#3a3a40'); g.fillStyle = '#ffe08a'; g.font = 'bold 6px monospace'; g.textAlign = 'center'; g.fillText('↑↓', 19, 22);
    r(0, 58, 60, 26, '#3a2214'); r(2, 62, 56, 20, '#5a3420'); r(3, 63, 54, 1, '#8a5a34'); r(0, 54, 60, 5, '#ece6d8'); r(0, 54, 60, 1, '#ffffff'); r(0, 59, 60, 1, '#c89a3a');
    el(48, 52, 5, 3, '#c89a3a'); el(48, 51, 4, 2, '#ffe08a'); r(47, 47, 2, 2, '#c89a3a'); r(48, 49, 1, 1, '#ffffff'); }],
  // piano de cola negro lacado con la tapa abierta, teclado y banqueta
  piano: [44, 36, 22, 35, (g, r, el) => { el(44, 68, 40, 4, 'rgba(0,0,0,.32)'); g.fillStyle = '#0c0c10'; g.beginPath(); g.moveTo(8, 44); g.lineTo(80, 44); g.quadraticCurveTo(86, 22, 62, 16); g.lineTo(22, 16); g.quadraticCurveTo(6, 18, 8, 44); g.fill();
    g.fillStyle = '#1c1c24'; g.beginPath(); g.moveTo(12, 41); g.lineTo(76, 41); g.quadraticCurveTo(80, 24, 60, 20); g.lineTo(24, 20); g.quadraticCurveTo(12, 22, 12, 41); g.fill();
    g.fillStyle = '#2a2a36'; g.beginPath(); g.moveTo(24, 18); g.lineTo(72, 16); g.lineTo(38, 2); g.closePath(); g.fill(); g.strokeStyle = '#5a5a6e'; g.lineWidth = 1; g.beginPath(); g.moveTo(24, 18); g.lineTo(38, 2); g.lineTo(72, 16); g.stroke(); r(46, 10, 1, 10, '#8a8a96');
    r(16, 22, 30, 2, '#3a3a4a'); r(20, 25, 22, 1, '#4a4a5a'); r(10, 44, 68, 8, '#f4f0e8'); for (let x = 10; x < 78; x += 3) r(x, 44, 1, 8, '#c8c4bc'); for (let x = 12; x < 76; x += 6) if ((x / 6 | 0) % 7 !== 2) r(x, 44, 2, 5, '#141418');
    r(8, 52, 72, 4, '#0c0c10'); r(40, 53, 8, 1, '#c89a3a'); for (const x of [12, 74]) { r(x, 56, 4, 10, '#0c0c10'); r(x, 66, 4, 2, '#c89a3a'); } r(42, 58, 4, 4, '#c89a3a');
    r(30, 62, 28, 6, '#3a2214'); r(30, 60, 28, 3, '#8a1e2e'); r(30, 60, 28, 1, '#c03848'); r(32, 68, 2, 4, '#24140c'); r(54, 68, 2, 4, '#24140c'); }],
});

// ---------- suelo y paredes del salón VIP a 2× (mismas casillas precalculadas que rs7Tile) ----------
const R8T = {};
function rs8TileKey(M, tx, ty) { const t = M.ter[ty * M.w + tx], cx = M.w >> 1;
  if (t === T.IWALL) { if (tx === 0) return 'eL'; if (tx === M.w - 1) return 'eR'; if (ty === M.h - 1) return 'eB'; if (ty >= 3) return 'eB';
    const wx = (tx - 3) % 6; if (ty <= 1 && tx >= 3 && tx <= M.w - 11 && Math.abs(tx - cx) > 2 && (wx === 0 || wx === 1)) return 'vw' + wx + ty; return 'vk' + Math.min(2, ty); }
  if (ty === 3) return 'vb'; return 'vf' + (tx % 2) + (ty % 2); }
function rs8Tile(key, sc) { const id = key + '@' + sc; if (R8T[id]) return R8T[id]; const S = 16 * sc, c = mkCanvas(S, S), g = c.getContext('2d'), im = g.createImageData(S, S), d = im.data, H = r7hex;
  const NV = H('#1a2242'), NV2 = H('#222c54'), GD = H('#c89a3a'), GD2 = H('#ffe08a'), CR = H('#efe4cc'), WD = H('#3a2214'), WD2 = H('#5a3420'), CP = H('#5a1220'), CP2 = H('#6e1828'), CP3 = H('#8e2436'),
    SK0 = H('#0c1230'), SK1 = H('#2e3a74'), BLD = H('#0a0c18'), LIT = H('#ffd98a'), CT = H('#6e1222'), CT2 = H('#a42838'), MOON = H('#fff4d0'), WH = H('#ffffff');
  const k0 = key[1];
  for (let Y = 0; Y < S; Y++) for (let X = 0; X < S; X++) { const lx = X / sc, ly = Y / sc, i = (Y * S + X) * 4; let rgb = NV, k = 1;
    if (k0 === 'k') { const row = +key[2];
      if (row === 2) { if (ly < 1) rgb = GD2; else if (ly < 2.5) rgb = GD; else if (ly > 13) { rgb = WD; k = ly > 15 ? 0.7 : 0.92; } else { const px = lx % 8, edge = px < 1 || px > 7 || ly < 3.5 || ly > 12; rgb = edge ? WD : WD2; k = edge ? (px < 1 || ly < 3.5 ? 1.3 : 0.8) : 1 + 0.05 * Math.sin(ly * 1.7 + lx * 0.4); } }
      else if (row === 0 && ly < 4) { rgb = ly < 1 ? GD2 : ly < 2 ? CR : ly < 3.2 ? GD : WD; }
      else { const gy = ly + row * 16, dx = Math.abs(((lx + 8) % 16) - 8), dy = Math.abs(((gy + 8) % 16) - 8), dm = dx + dy;
        rgb = Math.floor(lx / 4) % 2 ? NV : NV2; if (Math.abs(dm - 5) < 0.55 || dm < 1.4) { rgb = GD; k = 0.78; } else if (Math.abs(dm - 5) < 1.1) k = 1.12; } }
    else if (k0 === 'w') { const gx = lx + (+key[2]) * 16, gy = ly + (+key[3]) * 16;
      if (gx < 3 || gx > 29) { rgb = gx < 3 ? (gx < 1.5 ? CT : CT2) : (gx > 30.5 ? CT : CT2); k = 0.82 + 0.28 * Math.abs(Math.sin(gx * 1.6 + gy * 0.04)); if (gy > 28) k *= 0.85; }
      else if (gy < 4) { rgb = gy > 3 ? GD : CT2; k = gy > 3 ? 1 : 0.9 + 0.2 * Math.abs(Math.sin(gx * 0.9)); if (gy > 2.4 && gy <= 3 && Math.floor(gx) % 2) rgb = GD2; }
      else if (gx < 5 || gx > 27 || gy < 6 || gy > 30) { rgb = GD; k = gx < 4 || gy < 5 ? 1.22 : 0.82; }
      else if (Math.abs(gx - 16) < 0.7 || Math.abs(gy - 18) < 0.7) { rgb = GD; k = 0.9; }
      else { const t = (gy - 6) / 24; rgb = [SK0[0] + (SK1[0] - SK0[0]) * t, SK0[1] + (SK1[1] - SK0[1]) * t, SK0[2] + (SK1[2] - SK0[2]) * t];
        const bh = 23 + 5 * R7.h(Math.floor(gx / 3), 3, 81); if (gy > bh) { rgb = BLD; if (Math.floor(gx) % 2 && Math.floor(gy) % 2 && R7.h(Math.floor(gx), Math.floor(gy), 82) > 0.55) rgb = LIT; }
        else if (Math.hypot(gx - 22, gy - 10) < 2.2) rgb = MOON; else if (gy < 20 && R7.h(Math.floor(gx * 2), Math.floor(gy * 2), 83) > 0.975) rgb = WH;
        if ((gx + gy) % 11 < 0.9 && gy <= bh) k = 1.3; } }
    else if (k0 === 'f') { const gx = lx + (+key[2]) * 16, gy = ly + (+key[3]) * 16, u = (gx + gy) % 16, v = (gx - gy + 32) % 16, cd = Math.abs(u - 8) + Math.abs(v - 8);
      const sm = 0.97 + 0.04 * Math.sin(gx * 0.7) * Math.sin(gy * 0.9); if (cd < 1.3) { rgb = GD; k = 0.8; } else if (cd < 2.6) { rgb = CP3; k = 0.92; } else if (u < 0.8 || v < 0.8) { rgb = CP2; k = 1.06 * sm; } else { rgb = CP; k = sm * (cd < 4.2 ? 1.08 : 1); } }
    else { rgb = ly > 12 && ly < 13.6 ? GD : CP2; k = ly < 4 ? 0.55 + 0.11 * ly : 1; }
    d[i] = Math.min(255, rgb[0] * k); d[i + 1] = Math.min(255, rgb[1] * k); d[i + 2] = Math.min(255, rgb[2] * k); d[i + 3] = 255; }
  g.putImageData(im, 0, 0); return (R8T[id] = c); }
hookAround('rs7TileKey', (next, M, tx, ty) => M && M.vip ? rs8TileKey(M, tx, ty) : next(M, tx, ty));
hookAround('rs7Tile', (next, key, sc) => key[0] === 'v' ? rs8Tile(key, sc) : next(key, sc));

// ---------- el salón VIP (2.º piso) ----------
function rs8MakeVip(on, lv, ex) { const id = rsMapId(on) + '_vip', old = G.maps[id]; if (old && old._lv === lv && old._ex === ex) return old; G.ents = G.ents.filter(e => e.map !== id);
  const V = RS8_VIP[ex] || RS8_VIP[4], w = V.w, h = V.h, N = w * h, I = (x, y) => y * w + x, cx = w >> 1, KY = 3;
  const M = { id, w, h, ter: new Uint8Array(N).fill(T.IWALL), lvl: new Uint8Array(N), reg: new Uint8Array(N), flags: new Uint8Array(N), isWorld: false, chunks: new Map(), dark: 0, music: 'town', I, camps: [], bossAt: [], halos: [], temples: [], _lv: lv, _ex: ex, resto: on, rs7: 1, vip: 1 };
  for (let y = KY; y < h - 1; y++) for (let x = 1; x < w - 1; x++) M.ter[I(x, y)] = T.FLOOR;
  M.exit = { x: -9, y: -9 }; prepPalettes(M); initMapObjs(M); M.stoves = []; M.nd = rs7Dishes(lv);
  const po = rs7Put(M, 'dumbw', cx, KY, { xact: 'rs7pass' }); M.pass = { x: po.px, y: po.py + 16, ky: po.py - 22, list: [] };
  rs7Put(M, 'bar', w - 6, KY); rs7Put(M, 'piano', 3, KY + 1); rs7Put(M, 'menu', cx + 3, KY, { xact: 'rs7menu' });
  for (const [x, y] of [[1, h - 3], [w - 2, h - 3], [w - 2, KY + 1]]) rs7Put(M, 'plant', x, y); for (const x of [1, w - 2]) rs7Put(M, 'lamp', x, KY + 6);
  const so = rs7Put(M, 'stairsd', cx, h - 3, { xact: 'rs8down' }); rs7Put(M, 'podium', cx - 4, h - 3, { xact: 'rsshift' });
  const spots = []; for (let y = KY + 3; y <= h - 5; y += 4) for (let k = 4; k < w; k += 6) for (const x of [cx - k, cx + k]) if (x >= 3 && x <= w - 4) spots.push([x, y]);
  spots.sort((a, b) => Math.abs(a[0] - cx) - Math.abs(b[0] - cx) || a[1] - b[1]);
  M.tables = []; M.seats = []; for (const [x, y] of spots.slice(0, V.tb)) { const o = rs7Put(M, 'vtable', x, y, { xact: 'rs8sit' }); const tb = { x: o.px, y: o.py + 6, seats: [] };
    for (const s of [-1, 1]) { const c = rs7Put(M, s < 0 ? 'chairR' : 'chairL', x + s, y, { solid: false }); const st = { x: c.px, y: c.py - 1, dir: s < 0 ? 'right' : 'left', tb, cust: null }; tb.seats.push(st); M.seats.push(st); }
    M.tables.push(tb); }
  M.door = { x: so.px, y: (h - 2) * 16 + 4 }; M.spawn = { x: so.px + 30, y: (h - 2) * 16 + 4 }; M.kitch = { x: M.pass.x - 30, y: M.pass.y }; M.wait = { x: cx * 16 + 8 + 76, y: (KY + 1) * 16 + 10 };
  G.maps[id] = M; return M; }
// escalera del salón (solo con las ampliaciones de dos pisos)
hookAfter('rs7Make', (M, on, lv, ex) => { if (!M || M.vip || ex < 4 || M._st8) return; M._st8 = 1; const o = rs7Put(M, 'stairs', (M.w >> 1) + 7, M.h - 3, { xact: 'rs8up' }); M.st8 = { x: o.px, y: o.py }; });
function rs8Floor(up) { const P = G.P, M = G.map; if (!M || !M.rs7) return; if (ACT.k) return toast(L2('Termina el turno antes de cambiar de piso.', 'Finish the shift before changing floors.'), 'warn');
  const on = M.resto, lv = M._lv, ex = M._ex; P.rs8sit = null;
  transition(() => { const N = up ? rs8MakeVip(on, lv, ex) : rs7Make(on, lv, ex); if (up) setMap(N, N.spawn.x, N.spawn.y, 'up'); else setMap(N, N.st8 ? N.st8.x - 28 : N.spawn.x, N.st8 ? N.st8.y + 10 : N.spawn.y, 'down');
    rs7StaffSpawn(N); if (up) banner('🍷 ' + L2('Salón VIP', 'VIP lounge'), L2('Segundo piso · los platos valen ×1,8', 'Second floor · dishes are worth ×1.8')); }); }
XACT.rs8up = [() => '⬆ ' + L2('Subir al salón VIP', 'Go up to the VIP lounge'), 'run', () => rs8Floor(true)];
XACT.rs8down = [() => '⬇ ' + L2('Bajar al salón', 'Go down to the dining hall'), 'run', () => rs8Floor(false)];
// personal del VIP (meseros VIP); como invitado se usa el personal del anfitrión
hookAround('rs7StaffSpawn', (next, M) => { const P = G.P, g = P.rsGuest && M && M.resto === P.rsGuest.on ? P.rsGuest : null, sv = P.restC;
  if (g) P.restC = { xp: 0, ex: g.ex, st: { chef: g.ch, mesero: g.ms, vip: g.vp } };
  try { if (M && M.vip) { const C = rs7C(); for (const e of G.ents) if (e.rs7s && e.map === M.id) e.remove = true; M.staff = [];
      for (let i = 0; i < C.st.vip; i++) { const e = spawnNPC(i % 2 ? 'rs8_vipwf' : 'rs8_vipw', M.wait.x - 30 + i * 20, M.wait.y + 6, M.id, { face: 'down' }); if (e) { e.scene = 1; e.rs7s = 'mesero'; e.job7 = null; M.staff.push(e); } } }
    else next(M); } finally { if (g) P.restC = sv; } });
// en el VIP los chefs de abajo mandan los platos por el montaplatos; el jugador también puede pedirlos (⚔ en el montaplatos)
hookAround('rs7Atk', (next) => { const B = ACT, P = G.P, M = G.map;
  if (M && M.vip && B.hand === null && !B.cook && !M.pass.list.length && Math.hypot(P.x - M.pass.x, P.y - M.pass.y) < 34) { const n = rs7Need(M, B); let d = -1, best = 0; for (let i = 0; i < M.nd; i++) if (n[i] > best) { best = n[i]; d = i; }
    if (d < 0) d = Math.floor(Math.random() * M.nd); setAnim(P, 'atk'); B.cook = { i: d, p: 0, s: { x: M.pass.x, y: M.pass.y } }; floatText(P.x, P.y - 44, '🔔 ' + RS7_DISH[d][0], '#ffe08a'); sfx('ui'); return; }
  return next(); });

// ---------- ganancias, crítico, plato del día, racha e invitados ----------
hookAfter('rs7Serve', (r, M, B, s, by) => { const c = s && s.cust; if (!c || !M) return; const pd = rs8Pd(), base = rs7Price(c.dish, M._lv), tip0 = Math.round(base * 0.35 * Math.max(0, c.pat) / RS7_PAT * (rsTeam() ? 1.5 : 1));
  const mul = 1.3 * (M.vip ? 1.8 : 1) * (c.crit ? 3 : 1) * (c.dish === pd ? 1.4 : 1) * (c.rem ? 1.5 : 1);
  if (!by) { B.stk = c.pat > (c.pm || RS7_PAT) * 0.5 ? (B.stk | 0) + 1 : 0; B.stkMax = Math.max(B.stkMax | 0, B.stk); } const sb = by ? 0 : Math.min(0.5, 0.05 * Math.max(0, (B.stk | 0) - 1));   // la racha es del jugador (no de los meseros)
  const extra = Math.round(base * (mul - 1)), tipx = Math.round(tip0 * (mul - 1) + tip0 * mul * sb); B.earn += extra; B.tips += tipx;
  if (extra + tipx > 0) floatText(s.x, s.y - 54, (c.crit ? '🎩 ' : c.rem ? '👥 ' : c.dish === pd ? '⭐ ' : M.vip ? '🍷 ' : '') + '+' + fmt(extra + tipx), c.crit ? '#ff9ae6' : '#ffe08a');
  if (!by && B.stk >= 5 && B.stk % 5 === 0) floatText(G.P.x, G.P.y - 56, '🔥 ' + L2('Racha ', 'Streak ') + 'x' + B.stk, '#ffb040');
  if (c.crit) { B.crit8 = (B.crit8 | 0) + 1; banner('🎩 ' + L2('¡El crítico quedó encantado!', 'The critic loved it!'), '⭐⭐⭐ ' + L2('+40 de prestigio', '+40 prestige')); sfx('quest'); }
  if (c.rem) { B.gst8 = (B.gst8 | 0) + 1; RS8.done.add(c.oid); RS8.sv = RS8.sv.filter(e => G.t - e[3] < 12).concat([[c.rem, c.oid, c.dish, G.t]]).slice(-6); netPresence(true); } });
function rs8Guests(M, B) { const nd = M.nd || M.stoves.length || 1, seen = new Set();
  for (const r of G.remote.values()) { const o = r.rso; if (!o || r.map !== M.id || o[0] !== M.id || RS8.done.has(o[3])) continue; const s = M.seats[o[1]]; if (!s) continue; seen.add(r.id);
    if (s.cust && !s.cust.rem) { if (!s.cust.done) { s.cust.done = 1; s.cust.ph = 'leave'; } continue; }   // un cliente del juego le deja el sitio
    if (!s.cust) { s.cust = { e: r, rem: r.id, oid: o[3], dish: clamp(o[2] | 0, 0, nd - 1), pat: 90, pm: 90, ph: 'wait', guest: 1 }; floatText(s.x, s.y - 44, '👥 ' + (r.name || ''), '#9ad0ff'); } }
  for (const s of M.seats) { const c = s.cust; if (c && c.rem && c.ph === 'wait' && !seen.has(c.rem)) s.cust = null; } }
// ritmo de los chefs para el VIP y fin de racha si un cliente se va
V33_TICKS.push(dt => { const M = G.map, B = ACT; if (!M || !M.rs7 || B.k !== 'rest7') return; dt = Math.min(0.05, dt || 0.016);
  if (B.lost !== B._l8) { B._l8 = B.lost; B.stk = 0; }
  if (!M.vip) return; const C = rs7C(); B.vc = (B.vc || 0) + dt * C.st.chef / (rsTeam() ? 4.5 : 6);
  while (B.vc >= 1) { B.vc -= 1; if (M.pass.list.length >= 6) { B.vc = 0; break; } const n = rs7Need(M, B); let d = -1, best = 0; for (let i = 0; i < M.nd; i++) if (n[i] > best) { best = n[i]; d = i; } if (d < 0) { B.vc = Math.min(B.vc, 0.6); break; } M.pass.list.push(d); } });
// sueldos del VIP, prestigio extra y uniforme al cerrar el turno
hookBefore('rs7End', fin => { const B = ACT, P = G.P; RS8.last = null; if (B.k !== 'rest7' || !fin) return; const C = rs7C(), xp = (B.crit8 | 0) * 40 + (B.gst8 | 0) * 25;
  C.xp += xp; P.rs8sv = (P.rs8sv | 0) + (B.served | 0); RS8.last = { crit: B.crit8 | 0, gst: B.gst8 | 0, stk: B.stkMax | 0, xp, wage: rs7Own() ? (C.st.vip | 0) * RS7_ST.vip.wage : 0 }; });
hookAfter('rs7End', () => { const L = RS8.last, P = G.P; if (!L) return; RS8.last = null; if (L.wage) P.gold = Math.max(0, P.gold - L.wage);
  rs8Uniform(); const ok = document.getElementById('rs7Ok'), row = ok && ok.closest('.row');
  if (row && row.parentNode && (L.crit || L.gst || L.stk >= 3 || L.wage)) { const d = document.createElement('div'); d.innerHTML = `${L.wage ? `<div class="gsrc"><span>${L2('Sueldos del salón VIP', 'VIP lounge wages')}</span><b>-${fmt(L.wage)}</b></div>` : ''}<p class="hint">${[L.crit ? '🎩 ' + L.crit + L2(' críticos encantados', ' delighted critics') : '', L.gst ? '👥 ' + L.gst + L2(' jugadores invitados servidos', ' guest players served') : '', L.stk >= 3 ? '🔥 ' + L2('mejor racha ', 'best streak ') + 'x' + L.stk : '', L.xp ? '+' + L.xp + L2(' de prestigio extra', ' extra prestige') : ''].filter(Boolean).join(' · ')}</p>`; row.parentNode.insertBefore(d, row); } });
function rs8Uniform() { const P = G.P, n = P.rs8sv | 0; for (const [need, id] of RS8_UNI) if (n >= need && COSM[id] && !(P.wardrobe || []).includes(id)) { giveCosmetic(id, true); banner('👨‍🍳 ' + L2('¡Uniforme de Chef Ejecutivo!', 'Executive Chef uniform!'), COSM[id].n + ' · ' + L2('míralo en el Armario', 'see it in the Wardrobe')); } }
hookAfter('rs7Rate', (r, C) => { if (!r) return r; const lv = rsLv(C.xp), V = RS8_VIP[C.ex]; let v = 0; if (V && C.st.vip) v = V.tb * 300 * (1 + 0.35 * (lv - 1)) * Math.min(1, C.st.vip * 4 / V.tb) * 1.8; return Math.round((r + v) * 4); });

// ---------- presencia online: personal VIP y plato del día, invitaciones, pedidos de invitados y platos servidos ----------
V6_PRES.push(o => { const P = G.P; if (P.rest && P.rest.o === evMe() && P.restC) { const C = rs7C(); o.rsx8 = [C.st.vip | 0, rs8Pd()]; }
  const R = rsMe(); if (RS8.inv && R && G.t - RS8.invT < 90) { const C = rs7C(); o.rsg = [RS8.inv, R.o, R.on, rsLv(C.xp), C.ex, C.st.chef, C.st.mesero, C.st.vip | 0]; }
  const S = P.rs8sit; if (S && !S.ate) o.rso = [S.map, S.si, S.dish, S.oid];
  const sv = RS8.sv.filter(e => G.t - e[3] < 10); if (sv.length) o.rsv = sv.map(e => e.slice(0, 3)); });
V6_RECVS.push((r, pr) => { const P = G.P; if (!P) return;
  if (P.rest && P.rest.o !== evMe() && Array.isArray(pr.rsx) && pr.rsx[0] === P.rest.o && Array.isArray(pr.rsx8)) { const C = rs7C(), v = clamp(pr.rsx8[0] | 0, 0, RS7_ST.vip.max[C.ex] | 0), pd = clamp(pr.rsx8[1] | 0, -1, 7); if (C.st.vip !== v || C.pd !== pd) { C.st.vip = v; C.pd = pd; markDirty(); } }
  const g = pr.rsg; r.rsg = Array.isArray(g) && typeof g[0] === 'string' && v6Key(g[1]) ? [g[0].slice(0, 12), g[1], cleanStr(g[2], 20), clamp(g[3] | 0, 1, 5), clamp(g[4] | 0, 0, RS7_EX.length - 1), clamp(g[5] | 0, 0, 5), clamp(g[6] | 0, 0, 9), clamp(g[7] | 0, 0, 5)] : null;
  if (r.rsg && r.rsg[0] === NET.myId && !RS8.seen[r.id]) { RS8.seen[r.id] = 1; toast('🍽 ' + r.name + L2(' te invita a comer a su restaurante (🌐 Modos online › Restaurante)', ' invites you to eat at their restaurant (🌐 Online modes › Restaurant)'), 'quest', 7); }
  const o = pr.rso; r.rso = Array.isArray(o) && typeof o[0] === 'string' ? [o[0].slice(0, 40), o[1] | 0, o[2] | 0, o[3] | 0] : null;
  if (Array.isArray(pr.rsv)) for (const e of pr.rsv.slice(0, 6)) if (Array.isArray(e) && e[0] === NET.myId) rs8Ate(r, e[1] | 0); });

// ---------- invitar a comer (🌐 › Restaurante) ----------
hookAfter('rs7Open', () => { let n = 0; const t = setInterval(() => { if (++n > 40 || rs8OpenExtra()) clearInterval(t); }, 100); });
function rs8OpenExtra() { const x = document.getElementById('rsX'); if (!x) return false; const fr = x.closest('.frame'); if (!fr || fr.querySelector('#rs8Inv')) return true; const P = G.P, R = rsMe();
  const near = [...G.remote.values()].filter(r => r.map === P.map && r.id && r.name), invs = [...G.remote.values()].filter(r => r.rsg && r.rsg[0] === NET.myId);
  if (!R && !invs.length) return true; const d = document.createElement('div'); d.id = 'rs8Inv';
  d.innerHTML = `${R ? `<h4>🍽 ${L2('Invitar a comer (jugadores en tu mapa)', 'Invite to eat (players on your map)')}</h4><p class="hint">${L2('Entran a tu restaurante como clientes: se sientan a una mesa y piden. Sírveles en un turno: recuperan vida y maná y ganan +10 % de experiencia 20 min; tú cobras ×1,5 y ganas prestigio.', 'They enter your restaurant as customers: they sit at a table and order. Serve them during a shift: they recover HP and mana and get +10% experience for 20 min; you earn ×1.5 and gain prestige.')}</p>${near.map(r => `<div class="gsrc"><span>${esc(r.name)}</span><button class="btn sm" data-rs8i="${esc(r.id)}">${RS8.inv === r.id && G.t - RS8.invT < 90 ? L2('Invitado…', 'Invited…') : L2('Invitar a comer', 'Invite to eat')}</button></div>`).join('') || `<p class="hint">${L2('No hay jugadores en tu mapa.', 'There are no players on your map.')}</p>`}` : ''}
    ${invs.map(r => `<div class="gsrc"><span>🍽 ${esc(r.name)} ${L2('te invita a comer en', 'invites you to eat at')} «${esc(r.rsg[2])}»</span><button class="btn sm gold" data-rs8a="${esc(r.id)}">${L2('Ir a comer', 'Go and eat')}</button></div>`).join('')}`;
  { const rw = x.closest('.row'); rw.parentNode.insertBefore(d, rw); } d.querySelectorAll('[data-rs8i]').forEach(b => b.onclick = () => { RS8.inv = b.dataset.rs8i; RS8.invT = G.t; netPresence(true); toast(L2('Invitación enviada.', 'Invitation sent.'), 'info'); b.textContent = L2('Invitado…', 'Invited…'); });
  d.querySelectorAll('[data-rs8a]').forEach(b => b.onclick = () => { const r = [...G.remote.values()].find(q => q.id === b.dataset.rs8a); if (r && r.rsg) rs8Visit(r.rsg); }); return true; }
function rs8Visit(g) { const P = G.P; if (actBusy()) return; if (typeof svOn === 'function' && svOn()) return; closeModal();
  transition(() => { if (P.map === 'world') { P.retX = P.x; P.retY = P.y; } else if (!P.retX) { P.retX = RS6.door ? RS6.door.x : WAYSTONES[0].x * 16; P.retY = RS6.door ? RS6.door.y + 24 : WAYSTONES[0].y * 16; }
    P.inside = null; P.rsVisit = g[2]; P.rsGuest = { o: g[1], on: g[2], lv: g[3], ex: g[4], ch: g[5], ms: g[6], vp: g[7] }; const M = rs7Make(g[2], g[3], g[4]); setMap(M, M.spawn.x, M.spawn.y, 'up'); rs7StaffSpawn(M);
    banner('🍽 ' + g[2], L2('Estás invitado: siéntate a una mesa cuando estén sirviendo.', 'You are a guest: sit at a table while they are serving.')); }); }
hookAfter('setMap', () => { const P = G.P, M = G.map; if (!P) return; if (!M || !M.rs7) { P.rsGuest = null; P.rs8sit = null; } else if (P.rs8sit && P.rs8sit.map !== M.id) P.rs8sit = null; });

// ---------- sentarse a comer ----------
const rs8Serving = M => [...G.remote.values()].some(r => r.map === M.id && r.rsb);
function rs8CanSit() { const M = G.map; return !!(M && M.rs7 && M.seats && ACT.k !== 'rest7' && !G.P.rs8sit && rs8Serving(M)); }
XACT.rs8sit = [() => rs8CanSit() ? '🍽 ' + L2('Sentarse a comer', 'Sit down to eat') : '', 'food', o => rs8Sit(o)];
function rs8Sit(o) { const P = G.P, M = G.map; if (!rs8CanSit()) return; const tb = M.tables.reduce((a, t) => !a || Math.hypot(t.x - o.px, t.y - o.py) < Math.hypot(a.x - o.px, a.y - o.py) ? t : a, null); if (!tb) return;
  const taken = new Set([...G.remote.values()].filter(r => r.rso && r.rso[0] === M.id).map(r => r.rso[1])), free = tb.seats.filter(s => !taken.has(M.seats.indexOf(s))).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y));
  if (!free.length) return toast(L2('Esa mesa está ocupada.', 'That table is taken.'), 'warn'); const s = free[0], nd = M.nd || rs7Dishes(M._lv), dish = Math.floor(Math.random() * nd);
  P.rs8sit = { map: M.id, si: M.seats.indexOf(s), dish, oid: 1 + Math.floor(Math.random() * 1e9) }; P.x = RS8.px = s.x; P.y = RS8.py = s.y; P.dir = s.dir; setAnim(P, 'sit'); netPresence(true);
  toast('🍽 ' + L2('Pediste ', 'You ordered ') + RS7_DISH[dish][0] + ' ' + RS7_DN()[dish] + L2('. Espera a que te sirvan (muévete para levantarte).', '. Wait to be served (move to stand up).'), 'info', 5); }
function rs8Stand(quiet) { const P = G.P; if (!P.rs8sit) return; P.rs8sit = null; setAnim(P, 'idle'); netPresence(true); if (!quiet) toast(L2('Te levantaste de la mesa.', 'You stood up from the table.'), 'info'); }
function rs8Ate(r, oid) { const P = G.P, S = P.rs8sit; if (!S || S.ate || oid !== S.oid) return; S.ate = G.t; P.hp = P.S.maxhp; P.mp = P.S.maxmp; P.rs8xp = Date.now() + 20 * 60000; markDirty();
  floatText(P.x, P.y - 44, '😋 ' + RS7_DISH[S.dish][0], '#ffe08a'); sfx('coin'); banner('😋 ' + L2('¡Qué rico!', 'Delicious!'), L2('Te sirvió ', 'Served by ') + (r.name || '') + L2(': vida y maná llenos y +10 % de experiencia 20 min', ': full HP and mana and +10% experience for 20 min')); netPresence(true); }
hookBefore('updatePlayer', () => { const P = G.P; if (P && P.rs8sit) { RS8.px = P.x; RS8.py = P.y; } });
hookAfter('updatePlayer', () => { const P = G.P, S = P && P.rs8sit; if (!S) return; const M = G.map, s = M && M.id === S.map && M.seats && M.seats[S.si]; if (!s) { P.rs8sit = null; return; }
  if (Math.hypot(P.x - RS8.px, P.y - RS8.py) > 1) { rs8Stand(!!S.ate); return; } P.x = s.x; P.y = s.y; P.dir = s.dir; if (P.anim !== 'sit') setAnim(P, 'sit'); if (S.ate && G.t - S.ate > 6) rs8Stand(true); });
hookAround('gainXp', (next, n, ...a) => next(G.P && G.P.rs8xp > Date.now() && n > 0 ? Math.round(n * 1.1) : n, ...a));
WORLD_DRAW.push((cx, cy) => { const P = G.P, S = P && P.rs8sit, M = G.map; if (!M || !M.rs7) return;
  if (S && !S.ate) { const x = P.x - cx, y = P.y - cy - 40; bubble(x, y, 22, 16); r7Txt(RS7_DISH[S.dish][0], x, y - 4, '#000', 10); }
  if (ACT.k !== 'rest7') return; for (const s of M.seats) { const c = s.cust; if (c && (c.crit || c.rem) && (c.ph === 'come' || c.ph === 'wait')) { const e = c.e; r7Txt(c.crit ? '🎩' : '👥', (c.ph === 'wait' ? s.x : e.x) - cx, (c.ph === 'wait' ? s.y : e.y) - cy - (c.ph === 'wait' ? 62 : 40), '#fff', 10); } } });

// ---------- carta: plato del día, salón VIP y uniforme ----------
hookAfter('rs7Manage', () => { const fr = document.querySelector('#modal .frame'), x = document.getElementById('rs7X'); if (!fr || !x || fr.querySelector('#rs8Mg')) return; const P = G.P, C = rs7C(), lv = rsLv(C.xp), nd = rs7Dishes(lv), DN = RS7_DN(), pd = rs8Pd(), own = rs7Own(), sv = P.rs8sv | 0;
  const d = document.createElement('div'); d.id = 'rs8Mg';
  d.innerHTML = `<h4>⭐ ${L2('Plato del día', 'Dish of the day')}</h4><p class="hint">${L2('Lo piden más y paga ×1,4. ', 'Ordered more often and pays ×1.4. ')}${own ? '' : L2('Lo elige el dueño.', 'The owner chooses it.')}</p><div class="row wrap">${RS7_DISH.slice(0, nd).map((dd, i) => `<button class="btn sm ${i === pd ? 'gold' : ''}" data-rs8pd="${i}" ${own ? '' : 'disabled'}>${dd[0]} ${esc(DN[i])}</button>`).join('')}</div>
    <h4>🍷 ${L2('Segundo piso: salón VIP', 'Second floor: VIP lounge')}</h4><p class="hint">${C.ex >= 4 ? RS8_VIP[C.ex].tb + L2(' mesas VIP con piano y montaplatos; los platos valen ×1,8. Sube por la escalera del salón. Contrata meseros VIP para que atiendan arriba.', ' VIP tables with a piano and a dumbwaiter; dishes are worth ×1.8. Go up the dining-hall stairs. Hire VIP waiters to serve upstairs.') : L2('Se abre con la ampliación «Casa de dos pisos».', 'Opens with the «Two-storey house» expansion.')}</p>
    <h4>🎩 ${L2('Críticos y rachas', 'Critics and streaks')}</h4><p class="hint">${L2('A veces llega un crítico gastronómico (🎩): tiene poca paciencia, pero paga ×3 y da +40 de prestigio. Si sirves rápido varias mesas seguidas, la racha (🔥) sube la propina hasta +50 %.', 'Sometimes a food critic arrives (🎩): little patience, but pays ×3 and gives +40 prestige. Serve several tables quickly in a row and the streak (🔥) raises tips up to +50%.')}</p>
    <h4>👨‍🍳 ${L2('Uniforme de Chef Ejecutivo', 'Executive Chef uniform')}</h4><p class="hint">${L2('Clientes servidos en tus turnos: ', 'Customers served in your shifts: ')}${fmt(sv)}</p><div class="row wrap">${RS8_UNI.map(([n, id]) => `<span class="btn sm" style="cursor:default;${sv >= n ? '' : 'opacity:.5'}">${sv >= n ? '✓' : '🔒 ' + n} ${esc(COSM[id] ? COSM[id].n : id)}</span>`).join('')}</div>`;
  { const rw = x.closest('.row'); rw.parentNode.insertBefore(d, rw); } d.querySelectorAll('[data-rs8pd]').forEach(b => b.onclick = () => { if (!own) return; const i = +b.dataset.rs8pd; C.pd = C.pd === i ? -1 : i; markDirty(true); netPresence(true); rs7Manage(); }); });

// ---------- uniforme de Chef Ejecutivo (se ajusta solo a todas las estructuras, 4 direcciones) ----------
fitKind('head', 'rs8_toque', (p, A, s) => { const { hx, hy, up, side, d } = A, m = s.m, B = s.s;
  roEll(p, hx, hy - 15, 6, 3.5, [m[2], m[2], m[4], m[4]], true); const K = FITK.head.of_toque; if (K) K.raw(p, A, s);
  roRow(p, hx - 7, hx + 7, hy - 6, B[1]); roRow(p, hx - 7, hx + 7, hy - 5, B[2]); roRow(p, hx - 7, hx + 7, hy - 4, GOLD[3]);
  if (!up) { const x = side ? hx + d * 4 : hx; roSet(p, x, hy - 6, GOLD[4]); roSet(p, x - 1, hy - 5, GOLD[3]); roSet(p, x + 1, hy - 5, GOLD[3]); roSet(p, x, hy - 5, GOLD[4]); } });
fitKind('body', 'rs8_chef', (p, A, s) => { const K = FITK.body.of_chef; if (K) K.raw(p, A, s); const T = roT(A), G4 = GOLD[4], G3 = GOLD[3];
  roRow(p, T.x0, T.x1, T.y1 - 1, G3);
  if (roFront(A)) { for (let y = T.y0 + 1; y < T.y1 - 1; y++) roSet(p, A.cx + 1, y, GOLD[2]); for (let y = T.y0 + 2; y < T.y1 - 1; y += 2) { roSet(p, A.cx - 3, y, G4); roSet(p, A.cx + 3, y, G4); } roSet(p, T.x0 + 1, T.y0 + 2, G3); roSet(p, T.x0 + 2, T.y0 + 2, G4); }
  else if (A.side) { const x = A.d > 0 ? T.x1 : T.x0; for (let y = T.y0 + 1; y < T.y1; y++) roSet(p, x, y, GOLD[2]); }
  else { roRow(p, T.x0 + 1, T.x1 - 1, T.y0 + 1, s.m[2]); } });
fitKind('legs', 'rs8_pants', (p, A, s) => { const cols = new Set(s.m), pts = roLegPix(p, A, cols, A.legTop, A.base - 3); if (A.side) return; const set = new Set(pts.map(([x, y]) => x + ',' + y));
  for (const [x, y] of pts) { const outL = x < A.cx && !set.has((x - 1) + ',' + y), outR = x > A.cx && !set.has((x + 1) + ',' + y); if (outL || outR) p.set(x, y, (y % 3) ? GOLD[3] : GOLD[4]); } });
cosm('c_rs8_toque', L2('Gorro de Chef Ejecutivo', 'Executive Chef toque'), 'head', () => ({ k: 'rs8_toque', m: ofRamp('#f6f6f2'), s: ofRamp('#26262e'), cover: 'hat' }), { src: L2('Tu restaurante (100 clientes)', 'Your restaurant (100 customers)') });
cosm('c_rs8_chef', L2('Chaqueta de Chef Ejecutivo', 'Executive Chef jacket'), 'body', () => ({ k: 'rs8_chef', m: ofRamp('#2a2a32'), s: ofRamp('#d8a838') }), { src: L2('Tu restaurante (300 clientes)', 'Your restaurant (300 customers)') });
cosm('c_rs8_pants', L2('Pantalón de Chef Ejecutivo', 'Executive Chef trousers'), 'legs', () => ({ k: 'rs8_pants', m: ofRamp('#24242c'), s: ofRamp('#d8a838') }), { src: L2('Tu restaurante (600 clientes)', 'Your restaurant (600 customers)') });

// ---------- arte nuevo preparado en ratos libres ----------
hookAfter('startGame', () => { if (RS8.warm) return; RS8.warm = 1; setTimeout(() => { const sc = HDS > 1 && !(typeof OPT !== 'undefined' && OPT.on) ? 2 : 1, jobs = ['vtable', 'stairs', 'stairsd', 'dumbw', 'piano'].map(k => () => r7Hd(k));
  for (const k of ['vk0', 'vk1', 'vk2', 'vb', 'vw00', 'vw01', 'vw10', 'vw11', 'vf00', 'vf01', 'vf10', 'vf11']) jobs.push(() => rs8Tile(k, sc));
  const step = () => { const t0 = performance.now(); while (jobs.length && performance.now() - t0 < 5) { try { jobs.shift()(); } catch (e) { errOnce('rs8warm', e); jobs.length = 0; } } if (jobs.length) idle(); }, idle = () => window.requestIdleCallback ? requestIdleCallback(step, { timeout: 3000 }) : setTimeout(step, 200);
  idle(); }, 12000); });
