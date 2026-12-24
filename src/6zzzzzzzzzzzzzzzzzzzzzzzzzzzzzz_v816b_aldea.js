// ============================================================
// 8.16 · NAVIDAD (b): LA ALDEA DE LOS ELFOS (el Polo Norte crece al este: 64 → 100 casillas, v810b)
// Sergio: «expande el Polo Norte por los lados, que haya casas de elfos de Santa; que se vea así: casas iluminadas en la
// noche, decoradas» (fotos: cabañas de troncos con torres puntiagudas, casa roja y blanca de vigas, farolas de piedra).
// - Arte HD a 2× como el resto del Polo (xmArt): 3 cabañas de troncos con torre (rosa, verde y dorada), la Casa del Taller
//   (vigas rojas y murales de Papá Noel y los duendes), farolas de piedra y madera, el establo de Rodolfo y pinos con luces.
// - De noche (19:00-6:00 del reloj del juego) el Polo Norte se oscurece y se encienden ventanas, farolas, torres y luces de
//   colores sobre los tejados. Coste: un fillRect y un drawImage ('lighter') por luz que se ve; los brillos son lienzos
//   guardados (xmGlow) y el arte se pinta una vez (y en ratos libres al entrar).
// - Duendes y duendas nuevos con frases nuevas (8), y frases nuevas para los de siempre.
// Las misiones de la aldea (chocolate de la Señora Noel y la ronda de Rodolfo) están en v816c.
// ============================================================
const X16P = { log: ['#3e2414', '#5a3420', '#74462a', '#8e5a36', '#a8703f'], logB: ['#4a3426', '#6a4a34', '#8a6446', '#a87e5a', '#c49a72'], logD: ['#2e1a10', '#442818', '#5a3620', '#70462a', '#865836'],
  slate: ['#1a2440', '#26365a', '#344a78', '#4e6898'], shing: ['#40200e', '#5e3016', '#7e4420', '#9c5a2c'], moss: ['#1a3a2a', '#24503a', '#30684a', '#40845e'],
  stone: ['#44444e', '#5c5c68', '#767682', '#9494a0'], snow: ['#c8d6ea', '#dfe9f6', '#eef5ff', '#ffffff'] };
// troncos horizontales con vetas y los extremos redondos
function x16Logs(r, el, x, y, w, h, P) { for (let yy = y; yy < y + h; yy += 8) { r(x, yy, w, 8, P[2]); r(x, yy, w, 2, P[3]); r(x + 2, yy, w - 4, 1, P[4]); r(x, yy + 6, w, 2, P[1]);
  for (let k = 0; k < w / 22; k++) { const gx = x + ((yy * 7 + k * 37) % Math.max(1, w - 10)); r(gx, yy + 3, 7, 1, P[1]); r(gx + 2, yy + 4, 3, 1, P[3]); }
  el(x + 2, yy + 4, 4, 4, P[3]); el(x + 2, yy + 4, 2, 2, P[1]); el(x + w - 2, yy + 4, 4, 4, P[3]); el(x + w - 2, yy + 4, 2, 2, P[1]); } }
// ventana encendida con cruz, alféizar nevado y contraventanas
function x16Win(r, el, x, y, w, h, fr, sh) { r(x - 3, y - 3, w + 6, h + 6, '#20120a'); r(x - 2, y - 2, w + 4, h + 4, fr); r(x, y, w, h, '#f0a83a'); r(x, y, w, Math.round(h * 0.6), '#ffc85a'); r(x + 2, y + 2, Math.round(w / 2) - 3, Math.round(h / 2) - 3, '#ffe9a8');
  r(x + (w >> 1) - 1, y, 2, h, fr); r(x, y + (h >> 1) - 1, w, 2, fr); r(x + 3, y + h - 5, w - 6, 3, '#d8803a'); r(x - 5, y + h + 2, w + 10, 3, '#20120a'); el(x + w / 2, y + h + 2, w / 2 + 5, 2, '#f4f9ff');
  if (sh) for (const sx of [x - 11, x + w + 3]) { r(sx, y - 2, 8, h + 4, '#20120a'); r(sx + 1, y - 1, 6, h + 2, sh); for (let k = y + 2; k < y + h; k += 4) r(sx + 1, k, 6, 1, xmK(sh, 0.7)); } }
// tira de luces de colores a lo largo de una línea
function x16LightLine(r, el, pts, step) { for (let i = 0; i + 3 < pts.length; i += 2) { const x0 = pts[i], y0 = pts[i + 1], x1 = pts[i + 2], y1 = pts[i + 3], L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.floor(L / (step || 11)));
  for (let k = 0; k <= n; k++) { const u = k / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u + Math.sin(u * 3.14) * 3; r(x - 0.5, y - 3, 1, 2, '#1a2a1a'); el(x, y, 2.5, 2.5, XM_LIGHTS[(k + i) % 5]); r(x - 1, y - 1, 1, 1, '#ffffff'); } } }
// tejado de dos aguas con tejas o pizarra (recortado al triángulo), nieve gruesa encima, goterones y carámbanos
function x16Roof(g, r, el, poly, x0, x1, yb, yt, P, snowy) { const cx = (x0 + x1) / 2; poly([x0 - 4, yb + 2, cx, yt - 2, x1 + 4, yb + 2, x1 + 4, yb + 10, cx, yt + 6, x0 - 4, yb + 10], '#1a100a');
  g.save(); g.beginPath(); g.moveTo(x0, yb); g.lineTo(cx, yt); g.lineTo(x1, yb); g.closePath(); g.clip(); r(x0, yt, x1 - x0, yb - yt, P[1]);
  for (let y = yt; y < yb; y += 7) { r(x0, y, x1 - x0, 2, P[2]); for (let x = x0 + ((y / 7) % 2) * 5; x < x1; x += 10) r(x, y + 2, 1, 5, P[0]); } r(cx, yt, (x1 - x0) / 2, yb - yt, 'rgba(0,0,0,.16)'); g.restore();
  if (snowy) { const S = X16P.snow; poly([x0 - 4, yb + 2, cx, yt - 4, x1 + 4, yb + 2, x1 - 6, yb + 2, cx, yt + 10, x0 + 6, yb + 2], S[2]); poly([x0 - 2, yb, cx, yt - 3, cx, yt + 4, x0 + 8, yb], S[3]);
    for (let x = x0; x <= x1; x += 9) el(x, yb + 3, 5, 3, S[x % 2 ? 3 : 2]); for (let x = x0 + 4; x < x1; x += 13) poly([x, yb + 4, x + 3, yb + 4, x + 1.5, yb + 10 + (x % 3) * 2], '#cfe8ff');
    for (const s of [-1, 1]) for (let k = 1; k < 5; k++) { const t = k / 5; el(cx + s * (x1 - x0) / 2 * t, yt + (yb - yt) * t - 2, 6, 2.5, S[3]); } } }
// torre de la cabaña: troncos, ventana encendida y aguja de pizarra con estrella
function x16Tower(g, r, el, poly, cx, yb, P, sp, star) { x16Logs(r, el, cx - 18, yb - 40, 36, 40, P); x16Win(r, el, cx - 7, yb - 32, 14, 18, '#5a2a14', null);
  poly([cx - 26, yb - 38, cx, yb - 96, cx + 26, yb - 38], '#140c08'); poly([cx - 23, yb - 40, cx, yb - 92, cx + 23, yb - 40], sp[1]); poly([cx, yb - 92, cx + 23, yb - 40, cx, yb - 40], sp[0]);
  for (let k = 0; k < 6; k++) { const y = yb - 46 - k * 8, hw = 21 - k * 3.4; r(cx - hw, y, hw * 2, 1, sp[2]); } poly([cx - 23, yb - 40, cx, yb - 92, cx - 3, yb - 60, cx - 18, yb - 42], 'rgba(255,255,255,.55)');
  el(cx, yb - 40, 26, 3, X16P.snow[3]); r(cx - 1, yb - 104, 2, 12, '#c8a040'); if (star) { const s = 5; g.fillStyle = '#ffd23a'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? s * 0.45 : s; g.lineTo(cx + Math.cos(a) * rr, yb - 106 + Math.sin(a) * rr); } g.closePath(); g.fill(); } }
// cabaña de troncos con torre (variantes: troncos, contraventanas, puerta, pizarra de la torre)
function x16Cabin(o) { return (g, r, el, poly) => { const P = o.logs, S = X16P.snow; el(96, 220, 90, 5, 'rgba(40,60,90,.3)');
  x16Logs(r, el, 14, 116, 164, 96, P); r(10, 206, 172, 12, X16P.stone[1]); for (let x = 12; x < 180; x += 14) { r(x, 207, 12, 5, X16P.stone[2]); r(x + 7, 212, 12, 5, X16P.stone[0]); }
  // chimenea de piedra (aquí baja Rodolfo con el héroe: v816c)
  r(140, 52, 22, 52, '#2a2a30'); for (let y = 54; y < 104; y += 6) for (let x = 142; x < 160; x += 9) r(x + ((y / 6) % 2) * 4, y, 8, 5, X16P.stone[(x + y) % 3 ? 2 : 1]); r(138, 48, 26, 6, X16P.stone[0]); el(151, 48, 14, 4, S[3]); r(144, 46, 14, 3, '#1a1414');
  x16Roof(g, r, el, poly, 2, 190, 122, 50, o.roof, true);
  x16Tower(g, r, el, poly, 96, 78, P, o.spire, o.star);
  // puerta con corona y farolillos
  r(76, 148, 40, 66, '#20120a'); r(80, 152, 32, 62, o.door); r(80, 152, 32, 3, xmK(o.door, 1.35)); for (const [x, y] of [[84, 158], [98, 158], [84, 186], [98, 186]]) { r(x, y, 10, 22, xmK(o.door, 0.78)); r(x, y, 10, 1, xmK(o.door, 1.25)); } el(106, 184, 2, 2, '#ffd23a');
  g.lineWidth = 5; g.strokeStyle = '#1f6a3a'; g.beginPath(); g.arc(96, 168, 9, 0, 7); g.stroke(); g.lineWidth = 2; g.strokeStyle = '#2f8a4a'; g.beginPath(); g.arc(95, 167, 9, 3.6, 5.6); g.stroke();
  for (let a = 0; a < 6; a++) el(96 + Math.cos(a) * 9, 168 + Math.sin(a) * 9, 1.6, 1.6, a % 2 ? '#ff3a4a' : '#ffd23a'); el(96, 177, 4, 3, '#c81e2a'); r(94, 178, 2, 6, '#c81e2a'); r(98, 178, 2, 5, '#a01420');
  for (const lx of [66, 120]) { r(lx, 160, 8, 3, '#20120a'); r(lx + 1, 163, 6, 12, '#20120a'); r(lx + 2, 164, 4, 9, '#ffd77a'); r(lx + 2, 164, 2, 4, '#fff4c8'); }
  r(70, 212, 52, 6, X16P.stone[2]); r(70, 212, 52, 2, X16P.stone[3]);
  x16Win(r, el, 28, 146, 32, 30, o.trim, o.shut); x16Win(r, el, 132, 146, 32, 30, o.trim, o.shut);
  // guirnalda de abeto con luces sobre la puerta y tira de luces en los aleros
  g.strokeStyle = '#1f5a34'; g.lineWidth = 5; g.beginPath(); g.moveTo(72, 146); g.quadraticCurveTo(96, 160, 120, 146); g.stroke(); for (let k = 0; k < 6; k++) el(76 + k * 8, 148 + Math.sin(k * 0.6 + 0.3) * 4, 2, 2, XM_LIGHTS[k % 5]);
  x16LightLine(r, el, [6, 128, 96, 58, 186, 128], 11);
  for (const [x, y] of [[20, 206], [176, 206]]) { el(x, y, 10, 5, S[2]); el(x - 2, y - 2, 6, 3, S[3]); } }; }
// la Casa del Taller (como la casa roja y blanca de vigas de la foto): murales de Papá Noel, del árbol y de los duendes
function x16Alaska(g, r, el, poly, ln) { const S = X16P.snow, R = '#b81e24', RD = '#7a1218'; el(160, 204, 152, 6, 'rgba(40,60,90,.3)');
  r(10, 92, 300, 112, '#f2eee4'); r(10, 92, 300, 6, '#d8d2c4'); for (let x = 10; x < 310; x += 4) r(x, 98 + (x % 8), 1, 1, '#e4dccc');
  // vigas rojas (entramado)
  for (const x of [10, 62, 114, 200, 252, 302]) { r(x, 92, 8, 112, R); r(x + 1, 92, 2, 112, '#e04048'); r(x + 6, 92, 2, 112, RD); }
  for (const y of [92, 140, 196]) { r(10, y, 300, 8, R); r(10, y, 300, 2, '#e04048'); r(10, y + 6, 300, 2, RD); }
  for (const [x0, x1] of [[18, 62], [70, 114], [208, 252], [260, 302]]) { g.strokeStyle = R; g.lineWidth = 5; g.beginPath(); g.moveTo(x0, 148); g.lineTo(x1, 196); g.moveTo(x1, 148); g.lineTo(x0, 196); g.stroke(); }
  // murales: Papá Noel, el árbol, duendes y el trineo
  const santa = (x, y) => { el(x, y + 18, 11, 12, '#c81e2a'); r(x - 11, y + 18, 22, 3, '#ffffff'); r(x - 2, y + 8, 4, 20, '#ffffff'); el(x, y, 7, 7, '#f0c8a0'); el(x, y + 6, 8, 6, '#ffffff'); poly([x - 8, y - 3, x + 8, y - 3, x + 12, y - 14], '#c81e2a'); el(x + 12, y - 14, 3, 3, '#ffffff'); r(x - 8, y - 4, 16, 3, '#ffffff'); r(x - 3, y - 1, 2, 2, '#1a1a1a'); r(x + 2, y - 1, 2, 2, '#1a1a1a'); r(x - 4, y + 22, 8, 3, '#2a1a10'); };
  santa(40, 108); santa(232, 108);
  poly([92, 104, 78, 134, 106, 134], '#1f6a3a'); poly([92, 104, 92, 134, 106, 134], '#165230'); r(89, 134, 6, 4, '#6a4024'); for (const [x, y, c] of [[88, 118, '#ff3a4a'], [96, 124, '#ffd23a'], [85, 128, '#4aa8ff'], [99, 112, '#ff7ad0']]) el(x, y, 2, 2, c); el(92, 102, 3, 3, '#ffd23a');
  const elf = (x, y, c) => { el(x, y + 14, 6, 8, c); el(x, y + 4, 5, 5, '#f0c8a0'); poly([x - 6, y + 1, x + 6, y + 1, x + 2, y - 10], c); el(x + 2, y - 10, 2, 2, '#ffd23a'); r(x - 2, y + 3, 1, 1, '#1a1a1a'); r(x + 2, y + 3, 1, 1, '#1a1a1a'); r(x - 6, y + 20, 4, 3, '#c81e2a'); r(x + 2, y + 20, 4, 3, '#c81e2a'); };
  elf(270, 112, '#2a8a4a'); elf(288, 116, '#c81e2a'); xmGiftBox(r, 276, 124, 12, 10, '#3a7ae0', '#1e4a9a', '#ffd23a');
  // trineo con renos en la franja de abajo
  for (const [x, y] of [[30, 172], [270, 172]]) { g.strokeStyle = '#c8a040'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 14, y + 10); g.lineTo(x + 14, y + 10); g.stroke(); poly([x - 12, y, x + 10, y, x + 14, y - 6, x + 12, y + 8, x - 12, y + 8], '#c81e2a'); xmGiftBox(r, x - 8, y - 8, 9, 8, '#2a8a4a', '#185a2e', '#ffd23a');
    el(x + 24, y + 2, 7, 4, '#8a5a34'); el(x + 31, y - 3, 3, 3, '#8a5a34'); r(x + 32, y - 9, 1, 5, '#d8c090'); el(x + 34, y - 3, 1.5, 1.5, '#ff3a4a'); for (const lx of [19, 23, 27]) r(x + lx, y + 5, 1, 5, '#6a3e22'); }
  // puerta doble acristalada con guirnalda
  r(136, 144, 48, 60, '#20120a'); r(140, 148, 40, 56, '#6a3a1e'); for (const x of [143, 162]) { r(x, 152, 15, 48, '#9ad0f0'); r(x, 152, 15, 30, '#ffd77a'); r(x + 2, 154, 5, 12, '#fff4c8'); }
  g.strokeStyle = '#1f5a34'; g.lineWidth = 6; g.beginPath(); g.moveTo(132, 144); g.quadraticCurveTo(160, 158, 188, 144); g.stroke(); for (let k = 0; k < 7; k++) el(136 + k * 8, 147 + Math.sin(k * 0.5 + 0.2) * 5, 2, 2, XM_LIGHTS[k % 5]);
  r(128, 200, 64, 6, X16P.stone[2]); r(128, 200, 64, 2, X16P.stone[3]);
  for (const x of [80, 216]) x16Win(r, el, x - 12, 104, 24, 26, R, null);
  // tejado: alero rojo, nieve, buhardillas y el hastial central con ventana redonda
  poly([0, 96, 40, 40, 280, 40, 320, 96], RD); poly([4, 94, 42, 44, 278, 44, 316, 94], '#9a1a20'); for (let y = 50; y < 94; y += 7) r(20, y, 280, 2, '#7e141a');
  poly([0, 96, 40, 38, 280, 38, 320, 96, 306, 96, 274, 52, 46, 52, 14, 96], S[2]); r(40, 36, 240, 8, S[3]); for (let x = 2; x < 318; x += 9) el(x, 98, 5, 3, S[x % 2 ? 3 : 2]); for (let x = 8; x < 312; x += 12) poly([x, 100, x + 3, 100, x + 1.5, 107 + (x % 4) * 2], '#cfe8ff');
  for (const x of [64, 256]) { r(x - 20, 52, 40, 22, '#f2eee4'); r(x - 20, 52, 4, 22, R); r(x + 16, 52, 4, 22, R); x16Win(r, el, x - 8, 56, 16, 14, R, null); poly([x - 26, 54, x, 30, x + 26, 54], RD); poly([x - 24, 52, x, 32, x + 24, 52, x + 18, 52, x, 40, x - 18, 52], S[2]); }
  poly([112, 42, 160, 0, 208, 42], RD); poly([116, 40, 160, 6, 204, 40], '#f2eee4'); r(156, 6, 8, 34, R); poly([112, 42, 160, 0, 208, 42, 200, 42, 160, 8, 120, 42], S[3]);
  el(160, 26, 11, 11, '#20120a'); el(160, 26, 9, 9, '#ffc85a'); el(158, 24, 4, 4, '#ffe9a8'); r(159, 17, 2, 18, '#20120a'); r(151, 25, 18, 2, '#20120a');
  r(268, 10, 18, 34, '#7a2a20'); for (let y = 12; y < 44; y += 6) for (let x = 268; x < 286; x += 9) r(x + ((y / 6) % 2) * 4, y, 8, 5, (x + y) % 3 ? '#9a3a2a' : '#8a3226'); el(277, 10, 11, 4, S[3]); r(271, 8, 12, 3, '#1a1414');
  x16LightLine(r, el, [4, 100, 40, 44, 280, 44, 316, 100], 12); x16LightLine(r, el, [114, 44, 160, 4, 206, 44], 10);
  for (const [x, y] of [[16, 202], [304, 202]]) { el(x, y, 12, 5, S[2]); el(x - 3, y - 2, 7, 3, S[3]); } }
// farola de piedra y madera con farolillo (foto 1)
function x16Lamp(g, r, el, poly) { const S = X16P.snow, St = X16P.stone; el(16, 90, 11, 2, 'rgba(40,60,90,.3)'); r(3, 58, 26, 32, St[0]); for (let y = 58; y < 90; y += 7) for (let x = 3; x < 29; x += 9) { r(x + ((y / 7) % 2) * 4, y + 1, 8, 5, St[(x + y) % 3 ? 2 : 1]); r(x + ((y / 7) % 2) * 4, y + 1, 8, 1, St[3]); }
  el(16, 58, 15, 3, S[2]); el(14, 57, 9, 2, S[3]); r(9, 24, 14, 34, '#6a3218'); r(10, 24, 3, 34, '#9a5028'); r(13, 26, 2, 30, '#4a2210'); r(18, 26, 2, 30, '#4a2210');
  r(5, 9, 22, 18, '#20120a'); r(7, 11, 18, 14, '#ffc85a'); r(9, 13, 7, 6, '#fff3c0'); r(15, 11, 2, 14, '#20120a'); r(7, 17, 18, 2, '#20120a'); poly([1, 10, 16, 0, 31, 10], '#20120a'); el(16, 4, 10, 3, S[3]); r(4, 25, 24, 3, '#20120a');
  for (let k = 0; k < 4; k++) { r(22 + (k % 2), 30 + k * 7, 3, 4, '#1f6a3a'); el(23, 31 + k * 7, 1, 1, k % 2 ? '#ff3a4a' : '#ffd23a'); } }
// establo de Rodolfo: granero de troncos con el portón abierto (heno y luz dentro) y cartel con una nariz roja
function x16Stable(g, r, el, poly) { const S = X16P.snow, P = X16P.logD; el(112, 164, 106, 5, 'rgba(40,60,90,.3)'); x16Logs(r, el, 12, 70, 200, 94, P); r(8, 156, 208, 10, X16P.stone[1]);
  x16Roof(g, r, el, poly, 0, 224, 76, 14, X16P.moss, true);
  r(78, 92, 68, 72, '#20120a'); g.fillStyle = '#20120a'; g.beginPath(); g.arc(112, 96, 34, Math.PI, 0); g.fill(); g.fillStyle = '#c87a2a'; g.beginPath(); g.arc(112, 98, 30, Math.PI, 0); g.fill(); r(82, 98, 60, 66, '#c87a2a');
  r(82, 120, 60, 44, '#a8601e'); for (let k = 0; k < 9; k++) el(88 + k * 6, 150 - (k % 3) * 3, 6, 4, k % 2 ? '#e8c050' : '#d8a83a'); for (let k = 0; k < 14; k++) r(86 + k * 4, 140 + (k % 3) * 2, 1, 8, '#f0d070');
  for (const x of [54, 148]) { r(x, 96, 22, 66, '#7a1e1a'); r(x + 2, 98, 18, 62, '#9a2a22'); g.strokeStyle = '#eadcb8'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 2, 98); g.lineTo(x + 20, 160); g.moveTo(x + 20, 98); g.lineTo(x + 2, 160); g.stroke(); }
  r(84, 46, 56, 22, '#20120a'); r(86, 48, 52, 18, '#8a5a34'); r(86, 48, 52, 3, '#a8723f'); el(112, 57, 7, 6, '#c81e2a'); el(110, 55, 3, 2, '#ff8a8a'); for (const s of [-1, 1]) { g.strokeStyle = '#d8c090'; g.lineWidth = 2; g.beginPath(); g.moveTo(112 + s * 9, 54); g.lineTo(112 + s * 16, 46); g.lineTo(112 + s * 20, 48); g.stroke(); }
  for (const x of [30, 194]) { r(x - 4, 110, 8, 3, '#20120a'); r(x - 3, 113, 6, 12, '#20120a'); r(x - 2, 114, 4, 9, '#ffd77a'); }
  x16LightLine(r, el, [4, 80, 112, 20, 220, 80], 12); for (const [x, y] of [[18, 162], [206, 162]]) { el(x, y, 11, 5, S[2]); el(x - 2, y - 2, 6, 3, S[3]); } }
// [ancho, alto, ancla x, ancla y] en píxeles lógicos (el arte va a 2×)
XM_ART.cabRosa = [96, 112, 48, 110, x16Cabin({ logs: X16P.log, roof: X16P.shing, spire: X16P.slate, door: '#8a1e1e', trim: '#5a2a14', shut: '#b8282a', star: 1 })];
XM_ART.cabVerde = [96, 112, 48, 110, x16Cabin({ logs: X16P.logB, roof: X16P.slate, spire: X16P.shing, door: '#2a6a3a', trim: '#b8282a', shut: '#2a6a3a', star: 0 })];
XM_ART.cabOro = [96, 112, 48, 110, x16Cabin({ logs: X16P.logD, roof: X16P.moss, spire: X16P.slate, door: '#b8282a', trim: '#b8282a', shut: null, star: 1 })];
XM_ART.taller = [160, 104, 80, 102, x16Alaska];
XM_ART.lampara = [16, 46, 8, 45, x16Lamp];
XM_ART.estRod = [112, 84, 56, 82, x16Stable];
// luces de noche de cada pieza: [dx, dy, radio, color] desde el ancla, en píxeles lógicos
const X16_LIT = { cabRosa: [[-25, -30, 20, 'w'], [25, -30, 20, 'w'], [0, -87, 16, 'w'], [-13, -25, 9, 'w'], [14, -25, 9, 'w'], [0, -62, 62, '#ff4ab8']],
  cabVerde: [[-25, -30, 20, 'w'], [25, -30, 20, 'w'], [0, -87, 16, 'w'], [-13, -25, 9, 'w'], [14, -25, 9, 'w'], [0, -62, 62, '#3aff8a']],
  cabOro: [[-25, -30, 20, 'w'], [25, -30, 20, 'w'], [0, -87, 16, 'w'], [-13, -25, 9, 'w'], [14, -25, 9, 'w'], [0, -62, 62, '#b06aff']],
  taller: [[0, -89, 14, 'w'], [-48, -71, 14, 'w'], [48, -71, 14, 'w'], [0, -14, 26, 'w'], [-40, -43, 16, 'w'], [28, -43, 16, 'w'], [0, -60, 86, '#ff3a5a']],
  lampara: [[0, -36, 26, 'w']], estRod: [[0, -20, 40, 'w'], [-41, -23, 10, 'w'], [41, -23, 10, 'w'], [0, -50, 60, '#ff3a3a']],
  farol: [[0, -31, 22, 'w']], casa: [[-19, -22, 18, 'w'], [19, -22, 18, 'w']], establo: [[-24, -24, 16, 'w'], [24, -24, 16, 'w']],
  fab: [[-50, -38, 18, 'w'], [-33, -38, 18, 'w'], [41, -38, 18, 'w'], [58, -38, 18, 'w'], [0, -86, 14, 'w']], pineL: [[0, -40, 24, '#ffd23a']], portal: [[0, -26, 34, '#8ad8ff']] };

// ---------- la aldea (al construir el Polo Norte) ----------
const X16V = { houses: [], chim: [] };
hookAfter('xmMakePolo', (M) => { if (!M || M.x16v) return; M.x16v = 1; const I = (x, y) => y * M.w + x;
  const set = (x, y, k) => { if (x < 2 || y < 2 || x >= M.w - 2 || y >= M.h - 2) return; if (M.xk[I(x, y)] === 0) M.xk[I(x, y)] = k; };
  const path = (x0, y0, x1, y1, wd) => { for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) for (let a = 0; a < wd; a++) for (let b = 0; b < wd; b++) set(x + a, y + b, 1); };
  const solid = (x, y) => { M.ter[I(x, y)] = T.IWALL; };
  // calles: la del lago sigue hacia el este, una plaza pequeña y el camino al establo del norte
  path(44, 33, 60, 33, 2); path(60, 31, 96, 31, 3); path(79, 12, 79, 31, 3); path(62, 20, 96, 20, 2);
  for (let y = 22; y <= 30; y++) for (let x = 73; x <= 87; x++) if (Math.hypot((x - 80) / 6.5, (y - 26.5) / 4.2) <= 1) set(x, y, 4);
  // casas: fila norte (puerta a la calle), fila sur y fila alta; [arte, x, y de la base, número de chimenea]
  const H = [['cabRosa', 66, 28], ['taller', 88, 28], ['cabVerde', 67, 42], ['cabOro', 78, 42], ['cabRosa', 89, 42], ['cabVerde', 67, 17], ['cabOro', 92, 17]];
  X16V.houses = []; for (const [k, x, y] of H) { const wide = k === 'taller', hw = wide ? 4 : 2, fp = []; for (let dy = -3; dy <= 0; dy++) for (let dx = -hw - (wide ? 1 : 1); dx <= hw; dx++) fp.push([dx, dy]);
    const ob = xmPut(M, k, x, y, { fp, fade: wide ? [150, 200] : [90, 220] }); X16V.houses.push({ k, x, y, e: ob.xmE });
    ipObj(M, 'rs7_inv', x, y + 1, { solid: false, xact: 'xm_casita', hi: X16V.houses.length - 1 }); }
  // establo de Rodolfo al final del camino del norte
  xmPut(M, 'estRod', 80, 10, { fp: (() => { const a = []; for (let dy = -3; dy <= 0; dy++) for (let dx = -3; dx <= 3; dx++) if (!(dy === 0 && Math.abs(dx) <= 1)) a.push([dx, dy]); return a; })() });
  M.x16rod = [80, 12];
  // farolas a lo largo de las calles y pinos con luces entre las casas
  for (const x of [62, 70, 76, 84, 94]) { xmPut(M, 'lampara', x, 30); xmPut(M, 'lampara', x, 34); }
  for (const [x, y] of [[77, 13], [83, 13], [72, 22], [86, 22]]) xmPut(M, 'lampara', x, y);
  for (const [x, y, k] of [[72, 27, 'pineL'], [61, 38, 'pineL'], [73, 41, 'pineS'], [84, 40, 'pineL'], [96, 37, 'pineS'], [62, 24, 'pineL'], [74, 16, 'pineS'], [86, 16, 'pineL'], [96, 24, 'pineL'], [70, 9, 'pine'], [90, 9, 'pine'], [64, 12, 'pineS'], [96, 12, 'pineS']]) { xmDeco(M, k, x, y); solid(x, y); }
  for (const [x, y] of [[80, 26]]) xmPut(M, 'arbolS', x, y, { fp: [[-1, 0], [0, 0], [1, 0]] });
  for (const [x, y] of [[71, 35], [86, 35], [63, 26], [95, 27]]) xmPut(M, 'regalos', x, y, { fp: [[-1, 0], [0, 0], [1, 0]] });
  for (const [x, y] of [[65, 37], [91, 35], [75, 24]]) xmPut(M, 'muneco', x, y);
  xmPut(M, 'cartel', 60, 29, { xact: 'xm_aldea' }); xmPut(M, 'cartel', 76, 12, { xact: 'xm_rod_cartel' });
  M.x16lit = 1; });
// árbol mediano de la plaza de la aldea (con luces y estrella)
XM_ART.arbolS = [48, 84, 24, 82, (g, r, el, poly) => { el(48, 164, 34, 5, 'rgba(40,60,90,.3)'); r(42, 140, 12, 24, '#4a2c18'); r(36, 152, 24, 10, '#8a1a24'); r(36, 152, 24, 2, '#c8303c');
  for (let t = 0; t < 4; t++) { const y0 = 146 - t * 30, hw = 44 - t * 9; poly([48, y0 - 44, 48 - hw, y0, 48 + hw, y0], '#123a26'); poly([48, y0 - 40, 48 - hw + 6, y0 - 3, 48, y0 - 5], '#24683f'); for (let k = -hw + 5; k < hw - 5; k += 8) el(48 + k, y0 - 2, 5, 2.5, '#eef5ff');
    for (let j = 0; j < 6; j++) { const u = j / 5, x = 48 - hw + 8 + u * (2 * hw - 16), y = y0 - 10 + Math.sin(u * 3.14) * 4; el(x, y, 2.5, 2.5, XM_LIGHTS[(j + t) % 5]); r(x - 1, y - 1, 1, 1, '#ffffff'); }
    for (let j = 0; j < 3; j++) el(48 + (j - 1) * hw * 0.5, y0 - 24 + (j % 2) * 5, 3.5, 3.5, ['#d8283a', '#3a7ae0', '#ffd23a'][(j + t) % 3]); }
  const s = 9; g.fillStyle = '#ffd23a'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? s * 0.45 : s; g.lineTo(48 + Math.cos(a) * rr, 10 + Math.sin(a) * rr); } g.closePath(); g.fill(); el(46, 8, 2, 2, '#fff8d0'); }];
X16_LIT.arbolS = [[0, -36, 34, '#ffd23a'], [0, -76, 14, 'w']];
XACT.xm_aldea = [() => '🏘 ' + L2('Aldea de los Elfos', 'Elf Village'), 'house', () => xMsg('🏘 ' + L2('Aldea de los Elfos', 'Elf Village'), L2('Aquí viven los duendes de Papá Noel. Cada casa enciende de noche las luces de su color para que los trineos encuentren el camino. Al norte, el establo de Rodolfo; en la plaza, la Casa del Taller con sus murales.', 'Santa\'s elves live here. At night every house lights up in its own colour so the sleighs can find their way. To the north, Rudolph\'s stable; on the square, the Workshop House with its murals.'))];
XACT.xm_casita = [() => '🏠 ' + L2('Casa de los elfos', 'Elves\' house'), 'house', (o) => { if (typeof x16Chimney === 'function' && x16Chimney(o)) return; const L = [L2('Huele a canela. Dentro se oye a alguien roncar.', 'It smells of cinnamon. Inside, someone is snoring.'), L2('En la ventana hay un calcetín colgado con un nombre bordado.', 'A stocking with an embroidered name hangs in the window.'), L2('La puerta tiene un cartel: «No molestar: envolviendo».', 'The door has a sign: "Do not disturb: wrapping".'), L2('Se oye una caja de música dentro. Suena a villancico.', 'A music box is playing inside. It sounds like a carol.')];
  toast('🏠 ' + L[(o && o.hi || 0) % L.length], 'info', 4); }];

// ---------- la noche del Polo Norte: oscuro y todo encendido ----------
function x16NightK() { const h = (G.time / 60) % 24; return h >= 19 || h < 6 ? 1 : h >= 18 ? h - 18 : h < 7 ? 7 - h : 0; }
const X16_W = '#ffcc6a';
// noche del Polo: el oscuro, los huecos de luz (destination-out) y el tinte de color se componen en un lienzo pequeño
// (1/4) que va en su propio <canvas> encima del juego y lo escala la GPU del teléfono. Pintarlo dentro del lienzo del juego
// (una o dos pasadas a pantalla completa) bajaba la noche de 60 a 30 fps con CPU ×6. X16N.ex: luces de otros (la nariz de Rodolfo).
const X16N = { c: null, s: 4, on: 0, ex: [] };
function x16NightEl() { if (X16N.c) return X16N.c; const c = document.createElement('canvas'); c.id = 'x16night'; c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;display:none;image-rendering:auto'; const gm = document.getElementById('game'); if (gm && gm.parentNode) gm.parentNode.insertBefore(c, gm.nextSibling); else document.body.appendChild(c); X16N.c = c; return c; }
function x16NightShow(v) { if (X16N.on === v) return; X16N.on = v; x16NightEl().style.display = v ? 'block' : 'none'; }
V33_TICKS.push(() => { if (X16N.on && (!G.map || G.map.id !== 'xm_polo' || x16NightK() <= 0)) x16NightShow(0); });
WORLD_DRAW.push((cx, cy) => { const M = G.map; if (!M || M.id !== 'xm_polo') { x16NightShow(0); return; } const k = x16NightK(); if (k <= 0) { x16NightShow(0); return; }
  const c = x16NightEl(), s = X16N.s, w = Math.ceil(VW / s), h = Math.ceil(VH / s); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const g = c.getContext('2d');
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(10,16,44,' + (0.52 * k).toFixed(3) + ')'; g.fillRect(0, 0, w, h); g.imageSmoothingEnabled = true;
  const low = typeof OPT !== 'undefined' && OPT.on, tw = Math.floor(G.t * 1.6) % 2, L = [];
  for (const e of G.ents) { if (e.type !== 'xmf' || e.map !== M.id) continue; const Lt = X16_LIT[e.fk]; if (!Lt) continue; const sx = e.x - cx, sy = e.y - cy; if (sx < -140 || sy < -40 || sx > VW + 140 || sy > VH + 180) continue;
    for (const [dx, dy, R, c2] of Lt) { if (low && R > 40) continue; L.push([c2 === 'w' ? X16_W : c2, sx + dx, sy + dy, R > 40 ? R * (tw ? 1 : 0.94) : R, (R > 40 ? 0.42 : 0.85) * k]); } }
  if (M.tree && xmS().st >= 8) { const sx = M.tree.x - cx, sy = M.tree.y - cy; if (sx > -120 && sx < VW + 120 && sy > -40 && sy < VH + 240) { L.push(['#ffd23a', sx, sy - 80, 70, 0.85 * k], ['#fff2a0', sx, sy - 174, 22, 0.85 * k]); } }
  for (const x of X16N.ex) L.push(x); X16N.ex.length = 0;
  g.globalCompositeOperation = 'destination-out'; for (const [, x, y, r, a] of L) { g.globalAlpha = Math.min(1, a * 1.1); g.drawImage(xmGlow('#ffffff', 24), (x - r) / s, (y - r) / s, 2 * r / s, 2 * r / s); }
  g.globalCompositeOperation = 'source-over'; for (const [c2, x, y, r, a] of L) { g.globalAlpha = Math.min(1, a * 0.9); g.drawImage(xmGlow(c2, 24), (x - r) / s, (y - r) / s, 2 * r / s, 2 * r / s); }
  c.style.opacity = G.fade > 0 ? String(Math.max(0, 1 - G.fade)) : ''; x16NightShow(1); });

// ---------- duendes y duendas de la aldea ----------
const X16_ELF = [ // [es, en, aspecto g/peinado/pelo/piel, frases]
  [L2('Elfa Escarcha', 'Frost the Elf'), ['f', 3, 'blanco', 0], [L2('En la aldea cada casa tiene su color de luz: el de la mía es el rosa. ¡De noche se ve desde la fábrica!', 'In the village every house has its own light colour: mine is pink. At night you can see it from the factory!'), L2('Rodolfo duerme en el establo del norte. Si ves una luz roja moverse entre los pinos, es él.', 'Rudolph sleeps in the northern stable. If you see a red light moving among the pines, that\'s him.')]],
  [L2('Elfo Turrón', 'Nougat the Elf'), ['m', 1, 'castano', 1], [L2('En diciembre hacemos turno doble. En enero dormimos tres semanas seguidas.', 'In December we work double shifts. In January we sleep for three weeks straight.'), L2('Las chimeneas de la aldea son más anchas de lo normal. Por si acaso, ya sabes quién.', 'The village chimneys are wider than normal. Just in case, you know who.')]],
  [L2('Elfa Brisa', 'Breeze the Elf'), ['f', 1, 'rubio', 0], [L2('La Señora Noel invita a chocolate caliente a quien la ayuda. Y a veces... cae una estrellita del cielo.', 'Mrs. Claus treats whoever helps her to hot chocolate. And sometimes... a little star falls from the sky.'), L2('Dicen que las estrellitas que caen del Gran Árbol buscan a alguien de buen corazón para quedarse con él.', 'They say the little stars that fall from the Great Tree look for someone kind-hearted to stay with.')]],
  [L2('Elfo Piñón', 'Pinecone the Elf'), ['m', 2, 'negro', 2], [L2('Krampus nunca entra en la aldea: le dan miedo las luces. Por eso no las apagamos nunca.', 'Krampus never comes into the village: the lights scare him. That\'s why we never turn them off.'), L2('Mi abuelo fue el primer duende que montó en trineo. Se cayó en la primera curva.', 'My grandfather was the first elf to ride a sleigh. He fell off at the first bend.')]],
  [L2('Elfa Mazapán', 'Marzipan the Elf'), ['f', 4, 'rojo', 1], [L2('Las cabañas aguantan cualquier ventisca: las hicimos con pinos que el viento ya había tumbado.', 'The cabins can stand any blizzard: we built them from pines the wind had already knocked down.'), L2('Cuando nieva mucho, los tejados parecen pasteles con nata. Me entra hambre solo de mirarlos.', 'When it snows a lot, the roofs look like cakes with cream. Just looking at them makes me hungry.')]],
  [L2('Elfo Abeto', 'Fir the Elf'), ['m', 3, 'rubio', 0], [L2('La Casa del Taller tiene a Papá Noel pintado en las paredes. La pintamos entre todos... yo hice la barba.', 'The Workshop House has Santa painted on its walls. We all painted it together... I did the beard.'), L2('De noche, asómate a las ventanas: los duendes pequeños se quedan despiertos escribiendo cartas.', 'At night, peek through the windows: the little elves stay up writing letters.')]],
  [L2('Elfa Lucero', 'Morning Star the Elf'), ['f', 0, 'castano', 3], [L2('Cuido del establo. La nariz de Rodolfo brilla desde la noche en que nació: una chispa de la Estrella le cayó en la punta.', 'I look after the stable. Rudolph\'s nose has glowed since the night he was born: a spark from the Star landed on its tip.'), L2('Con nieve cerrada, sin esa nariz el trineo no vería ni sus propias campanas.', 'In thick snow, without that nose the sleigh couldn\'t even see its own bells.')]],
  [L2('Elfo Jengibre', 'Ginger the Elf'), ['m', 0, 'rojo', 1], [L2('¿Has probado las galletas de la Señora Noel? Yo me como la masa antes de hornearla. Shhh.', 'Have you tried Mrs. Claus\'s cookies? I eat the dough before it\'s baked. Shhh.'), L2('Contamos a los niños que se portan bien con un ábaco gigante. Este año nos faltan bolitas.', 'We count the well-behaved children on a giant abacus. This year we\'re running out of beads.')]]];
X16_ELF.forEach(([n, a, lines], i) => { const id = 'xm_elf' + (8 + i); XM_ELF_APP[8 + i] = a; XM_ELF_N[8 + i] = n; NPCS[id] = { n, title: L2('Aldea de los Elfos', 'Elf Village'), look: LK({}), lines, quests: [] };
  NPCS[id].atlas = () => getAtlas('XMN_' + id, () => { const [app, cos] = xmNpcLook(id), L = xmNpcCos(() => heroLook('guerrero', app, { weapon: 0 }, cos, {})); L.weapon = null; L.back = null; return xmNpcCos(() => buildAtlas(L, XM_ANIMS, drawHero)); }); });
// frases nuevas para los duendes de siempre
[L2('¿Sabías que en la aldea hay una casa para cada color de lazo? La mía es la del lazo verde.', 'Did you know the village has a house for every ribbon colour? Mine is the green ribbon one.'), L2('Esta noche toca ronda de chimeneas. Rodolfo está nerviosísimo.', 'Tonight is chimney-round night. Rudolph is super nervous.'),
 L2('Si te portas bien, la Señora Noel te deja repetir chocolate.', 'If you\'re good, Mrs. Claus lets you have a second cup of chocolate.'), L2('Hemos contado los copos de nieve de hoy. Ya íbamos por un millón cuando nos perdimos.', 'We counted today\'s snowflakes. We\'d reached a million when we lost count.'),
 L2('Las luces de la aldea no se apagan nunca. Ni de día: así no se nos olvida encenderlas.', 'The village lights never go off. Not even by day: that way we never forget to turn them on.'), L2('Papá Noel prueba todos los juguetes antes de envolverlos. Sobre todo los trenes.', 'Santa tests every toy before it\'s wrapped. Especially the trains.'),
 L2('Cuando Krampus ruge, los pinos se sacuden la nieve. Luego hay que volver a ponérsela.', 'When Krampus roars, the pines shake off their snow. Then we have to put it back.'), L2('Mi trabajo es atar lazos. Mi sueño es atar lazos más rápido.', 'My job is tying bows. My dream is tying bows faster.')].forEach((l, i) => { const N = NPCS['xm_elf' + i]; if (N && N.lines) N.lines.push(l); });
hookAfter('xmEnterPolo', (r, M) => { if (!M || M.id !== 'xm_polo') return; G.ents = G.ents.filter(e => !(e.map === M.id && e.x16elf));
  const W = [[8, 66, 32, [[66, 32], [74, 32], [74, 33], [66, 33]]], [9, 88, 32, [[88, 32], [94, 32]]], [10, 80, 29, null, 'cheer'], [11, 71, 33, [[71, 33], [63, 33], [63, 32]]], [12, 77, 37, null, 'gather'], [13, 90, 37, [[90, 37], [84, 37], [84, 33]]], [14, 82, 13, null, 'idle'], [15, 92, 21, [[92, 21], [70, 21]]]];
  for (const [i, x, y, path, work] of W) { const e = xmNpc('xm_elf' + i, M, x, y, work ? { work } : {}); if (!e) continue; e.x16elf = 1; if (path) e.xmPath = path; if (work === 'gather') { e.xmMute = 0; } } });
// el arte pesado de la aldea se prepara en ratos libres al entrar (sin tirones)
hookAfter('xmEnterPolo', () => { if (X16V.warm) return; X16V.warm = 1; const ks = ['cabRosa', 'cabVerde', 'cabOro', 'taller', 'lampara', 'estRod', 'arbolS']; let i = 0;
  const step = () => { if (i >= ks.length) return; try { xmHd(ks[i++]); } catch (e) { } if (window.requestIdleCallback) requestIdleCallback(step, { timeout: 500 }); else setTimeout(step, 40); }; setTimeout(step, 300); });
