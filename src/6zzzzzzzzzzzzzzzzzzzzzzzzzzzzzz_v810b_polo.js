// ============================================================
// 8.10 · NAVIDAD (b): arte HD y mapas — portal navideño, Polo Norte y Fábrica de Santa
// Técnica de la 7.66 (restaurante): suelo por casillas precalculadas a 2× que salen de renderChunk, y edificios y
// adornos como entidades HD (type 'xmf') con el objeto del mapa invisible (rs7_inv) para chocar y para su acción.
// Nada caro por fotograma: el arte se pinta una vez (y en ratos libres, xmWarm); las luces que parpadean son 2 lienzos
// guardados que se alternan; los brillos, lienzos con 'lighter' (sin degradados en cada fotograma).
// ============================================================
const XMA = { hd: {}, t: {} };
const xmH = (x, y, s) => { let n = (x * 374761393 + y * 668265263 + (s || 0) * 2147483647) | 0; n = (n ^ (n >>> 13)) * 1274126177 | 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
// tono a partir de [r,g,b] multiplicado
const xmK = (c, k) => { const h = c.length === 7 ? c : '#888888', R = parseInt(h.slice(1, 3), 16), G2 = parseInt(h.slice(3, 5), 16), B = parseInt(h.slice(5, 7), 16); return `rgb(${Math.min(255, R * k) | 0},${Math.min(255, G2 * k) | 0},${Math.min(255, B * k) | 0})`; };
// ---------- piezas comunes ----------
function xmPine(g, r, el, poly, cx, by, s, snow, lights) {   // pino nevado: capas de ramas, nieve encima y (opcional) luces
  const L = [['#123a26', '#1a5234', '#24683f'], ['#164430', '#1f5c3a', '#2a7448']];
  r(cx - 3 * s, by - 10 * s, 6 * s, 10 * s, '#4a2c18'); r(cx - 2 * s, by - 10 * s, 2 * s, 10 * s, '#6a4024');
  const tiers = 4; for (let t = 0; t < tiers; t++) { const y0 = by - 10 * s - t * 15 * s, hw = (26 - t * 5) * s, ht = 24 * s, P = L[t % 2];
    poly([cx, y0 - ht, cx - hw, y0, cx + hw, y0], P[0]); poly([cx, y0 - ht + 2 * s, cx - hw + 4 * s, y0 - 2 * s, cx, y0 - 3 * s], P[2]); poly([cx, y0 - ht + 2 * s, cx, y0 - 3 * s, cx + hw - 4 * s, y0 - 2 * s], P[1]);
    if (snow) { for (let k = -hw + 3 * s; k < hw - 3 * s; k += 5 * s) el(cx + k, y0 - 2 * s + Math.abs(k) * 0.05, 4 * s, 2 * s, '#eef5ff'); poly([cx, y0 - ht, cx - 6 * s, y0 - ht + 8 * s, cx + 6 * s, y0 - ht + 8 * s], '#f4f9ff'); el(cx - hw * 0.4, y0 - ht * 0.45, 3 * s, 1.5 * s, '#ffffff'); }
    if (lights) for (let k = 0; k < 4; k++) { const lx = cx + (k - 1.5) * hw * 0.42, ly = y0 - 4 * s - (k % 2) * 4 * s; el(lx, ly, 2 * s, 2 * s, lights[(t + k) % lights.length]); r(lx - s, ly - s, s, s, '#ffffff'); } } }
function xmGiftBox(r, x, y, w, h, c1, c2, rib) { r(x, y, w, h, c2); r(x + 1, y, w - 2, h - 2, c1); r(x + 1, y, w - 2, 3, xmK(c1, 1.25)); const rx = x + (w >> 1) - 2; r(rx, y, 4, h, rib); r(rx + 1, y, 1, h, '#fff7c0'); r(x, y + (h >> 1) - 1, w, 3, rib); r(rx - 4, y - 4, 4, 4, rib); r(rx + 4, y - 4, 4, 4, rib); }
function xmCandy(g, r, x, y, h) { for (let k = 0; k < h; k += 2) r(x, y + k, 4, 2, (k >> 1) % 3 === 0 ? '#e0283a' : '#fff6f6'); r(x, y, 4, h, 'rgba(0,0,0,0)'); g.strokeStyle = '#fff6f6'; g.lineWidth = 4; g.beginPath(); g.arc(x + 8, y, 6, Math.PI, 0); g.stroke(); g.strokeStyle = '#e0283a'; g.setLineDash([3, 3]); g.beginPath(); g.arc(x + 8, y, 6, Math.PI, 0); g.stroke(); g.setLineDash([]); }
const XM_LIGHTS = ['#ff3a4a', '#ffd23a', '#3ad06a', '#4aa8ff', '#ff7ad0'];
// ---------- edificios y adornos (w, h lógicos; ax, ay ancla; fn en píxeles HD) ----------
const XM_ART = {
  pine: [40, 76, 20, 74, (g, r, el, poly) => { el(40, 146, 26, 5, 'rgba(40,60,90,.28)'); xmPine(g, r, el, poly, 40, 148, 1.3, true); }],
  pineS: [28, 52, 14, 50, (g, r, el, poly) => { el(28, 100, 18, 4, 'rgba(40,60,90,.28)'); xmPine(g, r, el, poly, 28, 100, 0.9, true); }],
  pineL: [40, 76, 20, 74, (g, r, el, poly) => { el(40, 146, 26, 5, 'rgba(40,60,90,.28)'); xmPine(g, r, el, poly, 40, 148, 1.3, true, XM_LIGHTS); }],
  // farol de hierro con luz cálida y guirnalda
  farol: [12, 40, 6, 38, (g, r, el) => { el(12, 76, 8, 2, 'rgba(40,60,90,.3)'); r(10, 20, 4, 56, '#2a2a34'); r(11, 20, 1, 56, '#5a5a6a'); r(6, 72, 12, 4, '#2a2a34'); r(4, 8, 16, 14, '#2a2a34'); r(6, 10, 12, 10, '#ffd77a'); r(7, 11, 4, 8, '#fff4c8'); r(2, 4, 20, 4, '#2a2a34'); r(8, 0, 8, 4, '#2a2a34'); el(12, 6, 10, 3, '#f4f9ff');
    for (let k = 0; k < 6; k++) { r(14 + (k % 2) * 2, 28 + k * 6, 4, 3, '#1f6a3a'); r(15, 29 + k * 6, 2, 1, k % 2 ? '#ff3a4a' : '#ffd23a'); } r(8, 24, 8, 5, '#c81e2a'); r(10, 25, 4, 3, '#ff4a5a'); }],
  // bastón de caramelo gigante
  baston: [14, 34, 7, 32, (g, r, el) => { el(10, 66, 8, 2, 'rgba(40,60,90,.3)'); for (let y = 18; y < 66; y += 2) r(6, y, 7, 2, ((y >> 1) % 4 < 2) ? '#e0283a' : '#fff6f6'); r(6, 18, 2, 48, 'rgba(255,255,255,.35)');
    g.lineWidth = 7; g.strokeStyle = '#fff6f6'; g.beginPath(); g.arc(15, 18, 8.5, Math.PI, 0); g.stroke(); g.strokeStyle = '#e0283a'; g.setLineDash([4, 4]); g.beginPath(); g.arc(15, 18, 8.5, Math.PI, 0); g.stroke(); g.setLineDash([]); }],
  // muñeco de nieve con bufanda y sombrero
  muneco: [24, 34, 12, 32, (g, r, el) => { el(24, 64, 16, 4, 'rgba(40,60,90,.3)'); el(24, 50, 15, 13, '#dfe9f6'); el(22, 48, 13, 11, '#ffffff'); el(24, 28, 11, 10, '#dfe9f6'); el(22, 27, 9, 8, '#ffffff'); el(24, 12, 8, 8, '#dfe9f6'); el(23, 11, 6, 6, '#ffffff');
    r(20, 9, 2, 2, '#1a1a22'); r(26, 9, 2, 2, '#1a1a22'); r(23, 12, 7, 2, '#ff8a2a'); r(23, 13, 4, 1, '#d8601a'); r(14, 18, 20, 4, '#c81e2a'); r(26, 18, 4, 10, '#c81e2a'); r(14, 19, 20, 1, '#ff5a64'); r(17, 0, 14, 6, '#1a1a22'); r(14, 5, 20, 2, '#1a1a22'); r(17, 4, 14, 1, '#c81e2a');
    for (const y of [26, 32, 46, 52]) r(23, y, 2, 2, '#1a1a22'); g.strokeStyle = '#5a3a1a'; g.lineWidth = 2; g.beginPath(); g.moveTo(12, 30); g.lineTo(2, 22); g.moveTo(36, 30); g.lineTo(46, 24); g.stroke(); }],
  // montón de regalos
  regalos: [30, 20, 15, 18, (g, r, el) => { el(30, 38, 26, 3, 'rgba(40,60,90,.3)'); xmGiftBox(r, 4, 16, 22, 20, '#d8283a', '#8a1420', '#ffd23a'); xmGiftBox(r, 30, 12, 24, 24, '#2a8a4a', '#185a2e', '#ff3a4a'); xmGiftBox(r, 18, 4, 18, 16, '#3a7ae0', '#1e4a9a', '#fff6f6'); xmGiftBox(r, 46, 24, 12, 12, '#ffd23a', '#b08a10', '#d8283a'); }],
  // montón de nieve para recoger bolas
  nieve: [18, 10, 9, 8, (g, r, el) => { el(18, 16, 16, 4, 'rgba(60,90,130,.22)'); el(18, 12, 15, 7, '#cddbee'); el(16, 10, 13, 6, '#eef4fc'); el(14, 8, 6, 3, '#ffffff'); for (const [x, y] of [[6, 14], [26, 15], [30, 13]]) el(x, y, 3, 2, '#e4edf8'); el(24, 5, 3, 2, '#dbe6f4'); el(10, 6, 3, 2, '#ffffff'); }],
  // fuerte de nieve (minijuego)
  fuerte: [36, 18, 18, 16, (g, r, el) => { el(36, 32, 32, 4, 'rgba(60,90,130,.25)'); for (let k = 0; k < 7; k++) { el(8 + k * 10, 22 - (k % 2) * 2, 7, 8, '#c8d6ea'); el(7 + k * 10, 20 - (k % 2) * 2, 6, 6, '#f2f7fd'); } r(4, 22, 64, 8, '#d6e2f2'); r(4, 22, 64, 2, '#ffffff'); for (let k = 0; k < 8; k++) r(6 + k * 8, 25 + (k % 2), 6, 1, '#b4c6de'); }],
  // cartel de madera
  cartel: [20, 28, 10, 26, (g, r, el) => { el(20, 54, 10, 2, 'rgba(40,60,90,.3)'); r(18, 18, 4, 36, '#5a3a20'); r(2, 4, 36, 18, '#6a4428'); r(4, 6, 32, 14, '#8a5a34'); r(4, 6, 32, 2, '#a8723f'); for (let x = 8; x < 34; x += 8) r(x, 10, 5, 2, '#4a2a14'); el(20, 4, 18, 3, '#f4f9ff'); }],
  // valla de madera nevada (tramo)
  valla: [16, 14, 8, 12, (g, r, el) => { r(0, 10, 32, 4, '#6a4428'); r(0, 18, 32, 4, '#6a4428'); r(0, 10, 32, 1, '#9a6a3c'); for (const x of [2, 26]) { r(x, 4, 5, 22, '#5a3a20'); r(x + 1, 4, 1, 22, '#8a5a34'); el(x + 2, 4, 4, 2, '#f4f9ff'); } r(0, 9, 32, 2, '#eef5ff'); }],
  // puesto de la Señora Noel (toldo de rayas, galletas y chocolate)
  puesto: [48, 40, 24, 38, (g, r, el) => { el(48, 76, 40, 4, 'rgba(40,60,90,.3)'); r(8, 34, 80, 42, '#6a4428'); r(10, 36, 76, 38, '#8a5a34'); r(8, 34, 80, 6, '#a8723f'); for (let x = 12; x < 84; x += 12) r(x, 44, 2, 28, '#6a4428');
    r(4, 10, 88, 4, '#5a3a20'); for (let k = 0; k < 8; k++) { r(4 + k * 11, 12, 11, 14, k % 2 ? '#fff6f6' : '#d8283a'); el(9 + k * 11, 26, 5, 3, k % 2 ? '#fff6f6' : '#d8283a'); } r(4, 4, 88, 8, '#f4f9ff'); r(6, 6, 84, 3, '#ffffff'); r(8, 26, 4, 50, '#5a3a20'); r(84, 26, 4, 50, '#5a3a20');
    for (let k = 0; k < 5; k++) { el(20 + k * 7, 32, 3, 3, '#c07a3a'); r(19 + k * 7, 31, 1, 1, '#ffffff'); } for (let k = 0; k < 3; k++) { r(58 + k * 9, 26, 7, 8, '#d23040'); r(59 + k * 9, 25, 5, 2, '#fff2f2'); } }],
  // trineo de Papá Noel cargado de regalos
  trineo: [64, 40, 32, 36, (g, r, el, poly) => { el(64, 74, 58, 5, 'rgba(40,60,90,.3)'); g.strokeStyle = '#c8a040'; g.lineWidth = 4; g.beginPath(); g.moveTo(8, 66); g.lineTo(108, 66); g.quadraticCurveTo(124, 66, 122, 50); g.stroke(); g.strokeStyle = '#f0d070'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(8, 65); g.lineTo(106, 65); g.stroke();
    for (const x of [26, 86]) r(x, 54, 4, 12, '#a07a28'); poly([10, 30, 100, 30, 112, 22, 116, 40, 104, 58, 18, 58, 6, 44], '#9a1420'); poly([12, 32, 98, 32, 110, 25, 112, 40, 102, 54, 20, 54, 10, 44], '#d8283a'); poly([12, 32, 98, 32, 96, 38, 14, 38], '#ff5a64');
    g.strokeStyle = '#ffd23a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(14, 46); g.quadraticCurveTo(58, 56, 104, 44); g.stroke(); for (let x = 20; x < 100; x += 14) { el(x, 48 + Math.sin(x * 0.1) * 2, 3, 3, '#ffd23a'); }
    poly([100, 30, 118, 8, 124, 12, 112, 34], '#9a1420'); el(121, 10, 4, 4, '#ffd23a'); xmGiftBox(r, 22, 14, 18, 18, '#2a8a4a', '#185a2e', '#ffd23a'); xmGiftBox(r, 42, 6, 22, 26, '#3a7ae0', '#1e4a9a', '#ff3a4a'); xmGiftBox(r, 66, 16, 16, 16, '#ffd23a', '#b08a10', '#d8283a'); xmGiftBox(r, 82, 20, 14, 12, '#ff7ad0', '#b04a90', '#fff6f6');
    el(36, 4, 12, 7, '#8a5a34'); el(36, 3, 10, 5, '#a87444'); r(26, 4, 20, 14, '#8a5a34'); el(30, 2, 4, 3, '#ffd23a'); }],
  // establo de renos (madera roja, tejado nevado, heno)
  establo: [80, 64, 40, 62, (g, r, el, poly) => { el(80, 122, 76, 6, 'rgba(40,60,90,.3)'); r(10, 52, 140, 70, '#7a1e1a'); for (let x = 10; x < 150; x += 10) { r(x, 52, 9, 70, '#9a2a22'); r(x, 52, 2, 70, '#b8382c'); } r(10, 52, 140, 4, '#5a1612');
    poly([0, 56, 80, 6, 160, 56], '#4a2a1a'); poly([4, 54, 80, 10, 156, 54], '#6a3e22'); poly([0, 56, 80, 6, 160, 56, 160, 48, 80, 0, 0, 48], '#eef5ff'); for (let k = 0; k < 10; k++) el(8 + k * 16, 56, 7, 3, '#ffffff');
    r(56, 70, 48, 52, '#3a1a10'); r(58, 72, 22, 50, '#8a5a34'); r(80, 72, 22, 50, '#7a4e2c'); g.strokeStyle = '#eadcb8'; g.lineWidth = 3; for (const x0 of [58, 80]) { g.beginPath(); g.moveTo(x0, 72); g.lineTo(x0 + 22, 122); g.moveTo(x0 + 22, 72); g.lineTo(x0, 122); g.stroke(); }
    r(18, 66, 28, 20, '#2a1a10'); r(20, 68, 24, 16, '#ffd77a'); r(31, 68, 2, 16, '#2a1a10'); r(20, 75, 24, 2, '#2a1a10'); r(114, 66, 28, 20, '#2a1a10'); r(116, 68, 24, 16, '#ffd77a'); r(127, 68, 2, 16, '#2a1a10'); r(116, 75, 24, 2, '#2a1a10');
    el(80, 30, 12, 12, '#1f6a3a'); el(80, 30, 7, 7, '#7a1e1a'); r(78, 40, 4, 8, '#c81e2a'); el(130, 112, 14, 9, '#d8b048'); el(128, 108, 10, 6, '#f0d070'); for (let k = 0; k < 6; k++) r(120 + k * 4, 104 + (k % 2) * 3, 1, 6, '#b08a30'); }],
  // casa de Papá Noel (cabaña con chimenea, ventanas cálidas, corona)
  casa: [72, 70, 36, 68, (g, r, el, poly) => { el(72, 134, 68, 6, 'rgba(40,60,90,.3)'); for (let y = 60; y < 134; y += 8) { r(12, y, 120, 8, '#7a4a28'); r(12, y, 120, 2, '#9a6238'); r(12, y + 6, 120, 2, '#5a3218'); }
    r(100, 0, 18, 40, '#6a6a74'); for (let y = 2; y < 40; y += 6) for (let x = 100; x < 118; x += 9) r(x + ((y / 6) % 2) * 4, y, 8, 5, '#8a8a96'); el(109, 0, 10, 4, '#f4f9ff');
    poly([0, 64, 72, 10, 144, 64], '#5a1a14'); poly([6, 62, 72, 16, 138, 62], '#8a2a1e'); for (let k = 0; k < 7; k++) r(10 + k * 18, 40 + Math.abs(k - 3) * 6, 16, 3, '#6a1e16'); poly([0, 64, 72, 10, 144, 64, 144, 56, 72, 2, 0, 56], '#eef5ff'); for (let k = 0; k < 9; k++) el(6 + k * 17, 64, 8, 4, '#ffffff'); for (let k = 0; k < 9; k++) r(8 + k * 16, 66, 2, 4 + (k % 3) * 2, '#d8ecff');
    r(58, 82, 28, 52, '#3a1e10'); r(60, 84, 24, 50, '#9a1e22'); r(60, 84, 24, 3, '#c83038'); el(80, 110, 2, 2, '#ffd23a'); el(72, 74, 10, 10, '#1f6a3a'); el(72, 74, 6, 6, '#3a1e10'); el(72, 66, 3, 3, '#ff3a4a'); r(68, 82, 8, 4, '#c81e2a');
    for (const x of [22, 98]) { r(x - 2, 80, 28, 26, '#3a1e10'); r(x, 82, 24, 22, '#ffd77a'); r(x + 2, 84, 8, 8, '#fff4c8'); r(x + 11, 82, 2, 22, '#3a1e10'); r(x, 92, 24, 2, '#3a1e10'); el(x + 12, 106, 15, 3, '#f4f9ff'); }
    for (let k = 0; k < 14; k++) el(10 + k * 9.5, 70 + Math.sin(k) * 1.5, 2, 2, XM_LIGHTS[k % 5]); }],
  // Fábrica de Santa: nave grande de ladrillo, tejado nevado, reloj, chimeneas, portón y letrero
  fab: [144, 100, 72, 96, (g, r, el, poly) => { el(144, 194, 140, 8, 'rgba(40,60,90,.3)');
    for (let y = 70; y < 194; y += 6) for (let x = 12; x < 276; x += 14) { const o = ((y / 6) % 2) * 7; r(x + o, y, 13, 5, xmH(x, y, 3) < 0.5 ? '#9a3a2a' : '#8a3226'); r(x + o, y, 13, 1, '#b04a36'); } r(12, 70, 264, 124, 'rgba(0,0,0,0)');
    for (const x of [40, 236]) { r(x - 4, 0, 24, 70, '#6a3a2a'); r(x - 6, 0, 28, 8, '#4a2a1e'); el(x + 8, 0, 14, 4, '#f4f9ff'); }
    poly([0, 76, 40, 30, 248, 30, 288, 76], '#2a3a5a'); poly([6, 74, 44, 34, 244, 34, 282, 74], '#3a5078'); for (let k = 0; k < 12; k++) r(30 + k * 20, 48, 2, 26, '#2a3a5a'); poly([0, 76, 40, 30, 248, 30, 288, 76, 288, 68, 248, 22, 40, 22, 0, 68], '#eef5ff'); for (let k = 0; k < 17; k++) el(4 + k * 17, 76, 9, 4, '#ffffff');
    poly([104, 30, 144, 0, 184, 30], '#7a1e1a'); poly([108, 30, 144, 4, 180, 30], '#a82a22'); el(144, 22, 14, 14, '#e8d8b0'); el(144, 22, 12, 12, '#fff8e8'); r(143, 13, 2, 9, '#2a1a10'); r(144, 21, 7, 2, '#2a1a10'); el(144, 22, 2, 2, '#c81e2a'); el(144, 1, 6, 3, '#f4f9ff');
    r(104, 120, 80, 74, '#3a1e10'); r(108, 124, 72, 70, '#6a3e1e'); for (let x = 108; x < 180; x += 12) r(x, 124, 2, 70, '#4a2814'); r(108, 124, 72, 4, '#8a5a30'); r(141, 124, 6, 70, '#3a1e10'); el(132, 162, 2, 2, '#ffd23a'); el(156, 162, 2, 2, '#ffd23a');
    poly([104, 120, 144, 100, 184, 120], '#1f6a3a'); r(100, 86, 88, 22, '#5a3a20'); r(102, 88, 84, 18, '#c81e2a'); r(102, 88, 84, 3, '#ff4a5a'); for (let k = 0; k < 9; k++) el(108 + k * 9.5, 106, 2, 2, XM_LIGHTS[k % 5]);
    for (const x of [30, 64, 214, 248]) { r(x - 2, 96, 30, 40, '#3a1e10'); r(x, 98, 26, 36, '#ffd77a'); r(x + 2, 100, 10, 12, '#fff4c8'); r(x + 12, 98, 2, 36, '#3a1e10'); r(x, 114, 26, 2, '#3a1e10'); el(x + 13, 136, 16, 3, '#f4f9ff');
      el(x + 13, 96, 15, 4, '#1f6a3a'); for (let k = 0; k < 4; k++) el(x + 3 + k * 7, 97, 1.5, 1.5, XM_LIGHTS[(k + x) % 5]); }
    for (let k = 0; k < 28; k++) el(16 + k * 9.5, 80 + Math.sin(k * 0.8) * 2, 2, 2, XM_LIGHTS[k % 5]); xmGiftBox(r, 70, 168, 20, 18, '#2a8a4a', '#185a2e', '#ffd23a'); xmGiftBox(r, 196, 164, 24, 22, '#d8283a', '#8a1420', '#ffd23a'); xmGiftBox(r, 216, 174, 14, 12, '#3a7ae0', '#1e4a9a', '#fff6f6'); }],
  // cueva de Krampus: roca oscura, carámbanos, cadenas y ojos que brillan dentro
  cueva: [64, 52, 32, 50, (g, r, el, poly) => { el(64, 100, 60, 5, 'rgba(20,10,20,.4)'); poly([0, 100, 10, 40, 34, 10, 70, 0, 100, 14, 122, 44, 128, 100], '#2a2430'); poly([8, 100, 16, 46, 38, 18, 70, 8, 96, 20, 116, 48, 120, 100], '#3e3644'); for (let k = 0; k < 10; k++) el(18 + k * 10, 30 + xmH(k, 1, 2) * 50, 6, 3, '#4e4556');
    el(64, 78, 30, 28, '#0a060c'); r(34, 78, 60, 22, '#0a060c'); el(52, 70, 3, 2, '#ffcc33'); el(66, 70, 3, 2, '#ffcc33'); r(51, 69, 1, 1, '#fff6c0'); r(65, 69, 1, 1, '#fff6c0'); poly([20, 40, 34, 10, 70, 0, 100, 14, 112, 36, 96, 26, 70, 12, 40, 22], '#eef5ff');
    for (let k = 0; k < 8; k++) poly([38 + k * 7, 50, 41 + k * 7, 50, 39.5 + k * 7, 58 + (k % 3) * 4], '#cfe6ff'); g.strokeStyle = '#6a6a74'; g.lineWidth = 3; g.setLineDash([4, 2]); g.beginPath(); g.moveTo(30, 60); g.quadraticCurveTo(64, 84, 98, 60); g.stroke(); g.setLineDash([]); }],
  // portal navideño: aro de hielo con luces, lazo rojo y acebo
  portal: [36, 52, 18, 50, (g, r, el) => { el(36, 102, 30, 4, 'rgba(40,60,90,.35)'); g.lineWidth = 9; g.strokeStyle = '#7ab0e0'; g.beginPath(); g.ellipse(36, 52, 26, 44, 0, 0, 7); g.stroke(); g.lineWidth = 5; g.strokeStyle = '#d8f0ff'; g.beginPath(); g.ellipse(36, 52, 26, 44, 0, 0, 7); g.stroke();
    g.lineWidth = 2; g.strokeStyle = '#ffffff'; g.beginPath(); g.ellipse(34, 48, 24, 41, 0, 3.4, 4.6); g.stroke(); for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283; el(36 + Math.cos(a) * 26, 52 + Math.sin(a) * 44, 2.5, 2.5, XM_LIGHTS[k % 5]); }
    el(36, 10, 9, 6, '#c81e2a'); el(27, 8, 6, 4, '#e0303c'); el(45, 8, 6, 4, '#e0303c'); r(33, 12, 3, 10, '#c81e2a'); r(37, 12, 3, 9, '#a01420'); for (const [x, y] of [[20, 14], [52, 14]]) { el(x, y, 6, 3, '#1f6a3a'); el(x + 2, y - 2, 2, 2, '#ff3a4a'); }
    r(14, 96, 44, 6, '#cfe0f4'); r(14, 96, 44, 2, '#ffffff'); }],
  // árbol gigante de la plaza (sin luces: las luces y la estrella se ponen según la historia)
  arbol: [72, 128, 36, 124, (g, r, el, poly) => { el(72, 246, 58, 8, 'rgba(40,60,90,.3)'); r(62, 214, 20, 32, '#4a2c18'); r(64, 214, 6, 32, '#6a4024'); r(46, 232, 52, 14, '#8a1a24'); r(48, 232, 48, 3, '#c8303c');
    for (let t = 0; t < 6; t++) { const y0 = 218 - t * 34, hw = 66 - t * 10, ht = 52; poly([72, y0 - ht, 72 - hw, y0, 72 + hw, y0], '#123a26'); poly([72, y0 - ht + 4, 72 - hw + 8, y0 - 4, 72, y0 - 6], '#24683f'); poly([72, y0 - ht + 4, 72, y0 - 6, 72 + hw - 8, y0 - 4], '#1a5234');
      for (let k = -hw + 6; k < hw - 6; k += 9) el(72 + k, y0 - 3, 6, 3, '#eef5ff'); }
    poly([72, 6, 60, 26, 84, 26], '#f4f9ff'); }],
  // luces del árbol gigante (capa aparte para encenderlas por partes)
  // (se crean en xmTreeLights)
};
// luces y estrella del árbol gigante: n = cuántas ramas encendidas (0-6), fr = fotograma del parpadeo (0/1)
function xmTreeLights(n, fr) { const k = 'tl' + n + fr; if (XMA.hd[k]) return XMA.hd[k];
  const c = xmArt(72, 128, (g, r, el) => { g.lineWidth = 2; for (let t = 0; t < Math.min(6, n); t++) { const y0 = 218 - t * 34, hw = 66 - t * 10;
      g.strokeStyle = '#ffd23a'; g.beginPath(); g.moveTo(72 - hw + 12, y0 - 10); g.quadraticCurveTo(72, y0 - 2, 72 + hw - 12, y0 - 18); g.stroke();
      for (let j = 0; j < 7; j++) { const u = j / 6, x = 72 - hw + 12 + u * (2 * hw - 24), y = y0 - 10 + (y0 - 18 - (y0 - 10)) * u + Math.sin(u * 3.14) * 6; const col = XM_LIGHTS[(j + t + fr * 2) % 5]; el(x, y, 3, 3, (j + fr) % 3 === 0 ? '#ffffff' : col); }
      for (let j = 0; j < 4; j++) { const x = 72 + (j - 1.5) * hw * 0.5, y = y0 - 26 + (j % 2) * 6; el(x, y, 4, 4, ['#d8283a', '#3a7ae0', '#ffd23a', '#c060e0'][(j + t) % 4]); r(x - 2, y - 2, 2, 2, '#ffffff'); } }
    if (n >= 6) { const s = fr ? 12 : 11; g.fillStyle = '#ffd23a'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? s * 0.45 : s; g.lineTo(72 + Math.cos(a) * rr, 8 + Math.sin(a) * rr); } g.closePath(); g.fill(); el(70, 6, 3, 3, '#fff8d0'); } }, false);
  return (XMA.hd[k] = { c, ax: 36, ay: 124 }); }
function xmHd(k) { if (XMA.hd[k]) return XMA.hd[k]; const src = XM_ART[k]; if (!src) return null; const [w, h, ax, ay, fn] = src; const c = xmArt(w, h, fn, '#1c1420'); return (XMA.hd[k] = { c, ax, ay }); }
// brillo cálido (una vez) para faroles, ventanas y portal
function xmGlow(col, R) { const k = 'gl' + col + R; if (XMA.hd[k]) return XMA.hd[k]; const c = mkCanvas(R * 2, R * 2), g = c.getContext('2d'), gr = g.createRadialGradient(R, R, 1, R, R, R); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, R * 2, R * 2); return (XMA.hd[k] = c); }
// remolino del portal: 6 fotogramas guardados
function xmSwirl(fr) { const k = 'sw' + fr; if (XMA.hd[k]) return XMA.hd[k]; const c = mkCanvas(52, 88), g = c.getContext('2d');
  g.save(); g.beginPath(); g.ellipse(26, 44, 22, 40, 0, 0, 7); g.clip(); g.fillStyle = 'rgba(150,210,255,.35)'; g.fillRect(0, 0, 52, 88);
  for (let i = 0; i < 26; i++) { const a = i * 0.9 + fr * 0.55, rr = (i % 13) * 3.1; const x = 26 + Math.cos(a) * rr * 0.62, y = 44 + Math.sin(a) * rr * 1.1; g.fillStyle = i % 3 ? 'rgba(255,255,255,.85)' : 'rgba(255,215,90,.9)'; g.fillRect(Math.round(x), Math.round(y), i % 4 ? 1 : 2, i % 4 ? 1 : 2); }
  g.restore(); return (XMA.hd[k] = c); }
// ---------- entidades HD ----------
function xmPut(M, k, x, y, o) { const ob = ipObj(M, 'rs7_inv', x, y, Object.assign({ fp: [[0, 0]] }, o || {})); const e = { type: 'xmf', fk: k, x: ob.px, y: ob.py, map: M.id, noShadow: 1, xmf: 1 }; if (o && o.fade) e.fade = o.fade; G.ents.push(e); ob.xmE = e; return ob; }
function xmDeco(M, k, x, y, o) { const e = Object.assign({ type: 'xmf', fk: k, x: x * 16 + 8, y: y * 16 + 14, map: M.id, noShadow: 1, xmf: 1 }, o || {}); G.ents.push(e); return e; }
hookBefore('drawEnt', (e, cx, cy) => { if (e.type !== 'xmf') return; try {
  const P = G.P; let a = 1;
  if (e.fade && P && P.y < e.y - 4 && P.y > e.y - e.fade[1] && Math.abs(P.x - e.x) < e.fade[0]) a = 0.42;   // si el héroe está detrás, se vuelve transparente (no tapa)
  if (a < 1) ctx.globalAlpha = a;
  if (e.fk === 'arbolG') { const s = xmHd('arbol'); const x = Math.round(e.x - s.ax - cx), y = Math.round(e.y - s.ay - cy); ctx.drawImage(s.c, x, y, s.c.width / 2, s.c.height / 2);
    const n = e.lit ? e.lit() : 6; if (n > 0) { const L = xmTreeLights(n, (Math.floor(G.t * 1.6) % 2)); ctx.drawImage(L.c, x, y, L.c.width / 2, L.c.height / 2); } }
  else if (e.fk === 'portal') { const s = xmHd('portal'); const x = Math.round(e.x - s.ax - cx), y = Math.round(e.y - s.ay - cy); ctx.drawImage(xmSwirl(Math.floor(G.t * 8) % 6), x + 10, y + 8); ctx.drawImage(s.c, x, y, s.c.width / 2, s.c.height / 2); }
  else { const s = xmHd(e.fk); if (s) ctx.drawImage(s.c, Math.round(e.x - s.ax - cx), Math.round(e.y - s.ay - cy), s.c.width / 2, s.c.height / 2); }
  if (a < 1) ctx.globalAlpha = 1;
} catch (err) { errOnce('xmf', err); } return HOOK_SKIP; });

// ============================================================
// SUELO HD del Polo Norte (casillas a 2× guardadas por tipo)
// M.xk: 0 nieve · 1 camino · 2 hielo · 3 nieve profunda (borde, sólido) · 4 plaza · 5 roca de la cueva (sólida)
// interior (fábrica): 10 tablas · 11 alfombra · 12 pared · 13 zócalo
// ============================================================
const XM_P = { sn: [232, 240, 250], sn2: [214, 226, 242], sh: [196, 212, 234], pa: [204, 214, 228], pa2: [184, 196, 214], ic: [150, 206, 236], ic2: [190, 228, 248], dp: [222, 232, 246], pz: [150, 154, 170], pz2: [176, 180, 196], rk: [62, 54, 70] };
function xmTileKey(M, tx, ty) { const at = (x, y) => (x < 0 || y < 0 || x >= M.w || y >= M.h) ? 3 : M.xk[y * M.w + x], k = at(tx, ty);
  if (k === 1 || k === 2 || k === 4) { const m = (at(tx, ty - 1) === k ? 1 : 0) | (at(tx + 1, ty) === k ? 2 : 0) | (at(tx, ty + 1) === k ? 4 : 0) | (at(tx - 1, ty) === k ? 8 : 0); return 'k' + k + 'm' + m + 'v' + ((xmH(tx, ty, 5) * 4) | 0); }
  if (k >= 10) { if (k === 12) return 'w' + (ty % 3 === 0 ? 'a' : ty % 3 === 1 ? 'b' : 'c') + (tx % 4); if (k === 11) { const m = (at(tx, ty - 1) === 11 ? 1 : 0) | (at(tx + 1, ty) === 11 ? 2 : 0) | (at(tx, ty + 1) === 11 ? 4 : 0) | (at(tx - 1, ty) === 11 ? 8 : 0); return 'r' + m; } return 'f' + ((tx + ty) % 2) + ((xmH(tx, ty, 9) * 5) | 0); }
  return 'k' + k + 'v' + ((xmH(tx, ty, 3) * 8) | 0); }
function xmTile(key, sc) { const id = key + '@' + sc; if (XMA.t[id]) return XMA.t[id];
  const S = 16 * sc, c = mkCanvas(S, S), g = c.getContext('2d'), im = g.createImageData(S, S), d = im.data, kk = key[0];
  const k = kk === 'k' ? +key[1] : -1, m = kk === 'r' ? +key.slice(1) : key.includes('m') ? +key.split('m')[1].split('v')[0] : 15, v = +(key.split('v')[1] || 0);
  for (let Y = 0; Y < S; Y++) for (let X = 0; X < S; X++) { const lx = X / sc, ly = Y / sc, i = (Y * S + X) * 4; let rgb = XM_P.sn, f = 1;
    const n1 = xmH((v * 16 + lx) | 0, ly | 0, 21), n2 = xmH(lx >> 2, ly >> 2, v + 7);
    // distancia al borde de la zona (para mezclar con la nieve)
    const eT = (m & 1) ? 99 : ly, eR = (m & 2) ? 99 : 15.99 - lx, eB = (m & 4) ? 99 : 15.99 - ly, eL = (m & 8) ? 99 : lx, ed = Math.min(eT, eR, eB, eL);
    if (kk === 'k' && (k === 0 || k === 3)) { rgb = k === 3 ? XM_P.dp : (n2 < 0.3 ? XM_P.sn2 : XM_P.sn); f = 0.97 + n1 * 0.05 + Math.sin((lx + v * 3) * 0.7 + ly * 0.35) * 0.012;
      if (k === 3) f *= 0.92 + 0.08 * Math.sin(lx * 0.4 + ly * 0.9 + v); if (n1 > 0.985) { rgb = [255, 255, 255]; f = 1; } else if (n1 > 0.97) { rgb = [200, 230, 255]; f = 1; } }
    else if (kk === 'k' && k === 1) { const sh = (Math.sin(lx * 1.3 + v) + Math.sin(ly * 1.1)) * 0.012; rgb = n2 < 0.4 ? XM_P.pa2 : XM_P.pa; f = 0.98 + n1 * 0.04 + sh;
      if (((lx + v * 5) % 8 < 2 && (ly + v) % 6 < 2) && n1 > 0.5) f *= 0.92;   // huellas
      if (ed < 2.5) { const t = ed / 2.5; rgb = [XM_P.sn[0] + (rgb[0] - XM_P.sn[0]) * t, XM_P.sn[1] + (rgb[1] - XM_P.sn[1]) * t, XM_P.sn[2] + (rgb[2] - XM_P.sn[2]) * t]; if (ed > 2 && ed < 2.5) f *= 0.96; } }
    else if (kk === 'k' && k === 2) { rgb = n2 < 0.5 ? XM_P.ic : XM_P.ic2; f = 0.97 + n1 * 0.05; const st = (lx + ly * 0.6 + v * 4) % 11; if (st < 0.9) { rgb = [236, 250, 255]; f = 1; } if (xmH(lx | 0, ly | 0, v + 40) > 0.992) { rgb = [110, 160, 200]; }
      if (ed < 2) { rgb = ed < 1.2 ? [244, 250, 255] : [205, 228, 245]; f = 1; } }
    else if (kk === 'k' && k === 4) { const bx = (lx + ((ly >> 2) % 2) * 2) % 4, by = ly % 4, seam = bx < 0.6 || by < 0.6; rgb = seam ? XM_P.sn2 : (xmH(((lx + ((ly >> 2) % 2) * 2) >> 2) + v * 7, ly >> 2, 31) < 0.5 ? XM_P.pz : XM_P.pz2); f = seam ? 1.02 : (bx < 1.4 && by < 1.4 ? 1.12 : 1) * (0.97 + n1 * 0.05);
      if (ed < 1.5) { rgb = [236, 242, 250]; f = 1; } }
    else if (kk === 'k' && k === 5) { rgb = XM_P.rk; f = 0.85 + n1 * 0.2 + (n2 < 0.2 ? 0.15 : 0); }
    else if (kk === 'f') { const pl = Math.floor(ly / 4), seam = ly % 4 < 0.6 || ((lx + pl * 5 + (+key[2]) * 3) % 16) < 0.6; rgb = [[150, 96, 56], [138, 88, 50], [160, 104, 60], [144, 92, 52], [132, 84, 48]][(pl + (+key[2])) % 5]; f = seam ? 0.7 : 0.96 + 0.05 * Math.sin(lx * 0.8 + pl * 2) + (ly % 4 < 1.4 ? 0.06 : 0); }
    else if (kk === 'r') { const ee = Math.min((m & 1) ? 99 : ly, (m & 2) ? 99 : 15.99 - lx, (m & 4) ? 99 : 15.99 - ly, (m & 8) ? 99 : lx); rgb = ee < 1.2 ? [210, 170, 60] : ee < 2.2 ? [120, 20, 30] : [176, 34, 46]; f = ee >= 2.2 ? 0.96 + 0.06 * (((lx >> 1) + (ly >> 1)) % 2) : 1; }
    else if (kk === 'w') { const row = key[1], tx4 = +key[2]; if (row === 'a') { rgb = (Math.floor((lx + tx4 * 16) / 4) % 2) ? [236, 226, 214] : [196, 40, 52]; f = ly < 1.5 ? 1.15 : 1; if (ly < 1.2) rgb = [90, 50, 30]; }
      else if (row === 'b') { rgb = (Math.floor((lx + tx4 * 16) / 4) % 2) ? [236, 226, 214] : [196, 40, 52]; if (tx4 === 1 && lx > 3 && lx < 13 && ly > 2 && ly < 14) { rgb = ly < 4 || lx < 4.5 || lx > 11.5 ? [90, 50, 30] : (ly > 9 ? [240, 248, 255] : [120, 170, 220]); if (lx > 7.5 && lx < 8.5) rgb = [90, 50, 30]; } }
      else { rgb = ly < 6 ? ((Math.floor((lx + tx4 * 16) / 4) % 2) ? [236, 226, 214] : [196, 40, 52]) : ly < 8 ? [200, 160, 60] : [100, 58, 34]; f = ly > 8 ? 0.95 + (ly > 14 ? -0.2 : 0) : 1; } }
    d[i] = Math.min(255, rgb[0] * f); d[i + 1] = Math.min(255, rgb[1] * f); d[i + 2] = Math.min(255, rgb[2] * f); d[i + 3] = 255; }
  g.putImageData(im, 0, 0); return (XMA.t[id] = c); }
function xmChunk(M, cx, cy) { const sc = HDS > 1 && !(typeof OPT !== 'undefined' && OPT.on) ? 2 : 1, S = CHP * sc, T16 = 16 * sc, c = mkCanvas(S, S), g = c.getContext('2d'); g.fillStyle = '#dfe9f6'; g.fillRect(0, 0, S, S);
  for (let ty = cy * 8; ty < cy * 8 + 8 && ty < M.h; ty++) for (let tx = cx * 8; tx < cx * 8 + 8 && tx < M.w; tx++) g.drawImage(xmTile(xmTileKey(M, tx, ty), sc), (tx - cx * 8) * T16, (ty - cy * 8) * T16);
  c.v723 = 1; return c; }
hookAround('renderChunk', (next, M, cx, cy) => { if (M && M.xm) { try { return xmChunk(M, cx, cy); } catch (err) { errOnce('xmchunk', err); } } return next(M, cx, cy); });
// el arte y las casillas se preparan en ratos libres (no al entrar)
function xmWarm() { if (!xmLive()) return; const sc = HDS > 1 && !(typeof OPT !== 'undefined' && OPT.on) ? 2 : 1, jobs = [];
  for (const k in XM_ART) jobs.push(() => xmHd(k)); for (let n = 0; n <= 6; n++) for (let f = 0; f < 2; f++) jobs.push(() => xmTreeLights(n, f)); for (let f = 0; f < 6; f++) jobs.push(() => xmSwirl(f));
  for (let v = 0; v < 8; v++) jobs.push(() => xmTile('k0v' + v, sc));
  const step = () => { const t0 = performance.now(); while (jobs.length && performance.now() - t0 < 6) { try { jobs.shift()(); } catch (e) { errOnce('xmwarm', e); jobs.length = 0; } } if (jobs.length) idle(); }, idle = () => window.requestIdleCallback ? requestIdleCallback(step, { timeout: 3000 }) : setTimeout(step, 200);
  idle(); }
hookAfter('startGame', () => { if (!XMA.warm) { XMA.warm = 1; setTimeout(xmWarm, 9000); } });

// ============================================================
// MAPAS
// ============================================================
const XM_POLO = 'xm_polo', XM_FAB = 'xm_fab';
// Polo Norte (64×46): portal al sur, plaza con el árbol gigante en el centro, fábrica al norte, casa de Papá Noel al
// noroeste, cueva de Krampus al noreste, establo y trineo al oeste, lago helado al este, campo de bolas de nieve al suroeste.
const XMP = { portal: [32, 42], tree: [32, 23], santa: [36, 26], fabDoor: [32, 12], casa: [12, 11], cave: [54, 8], arena: [50, 15], stable: [10, 25], sleigh: [11, 33], lake: [44, 21, 57, 31], field: [5, 34, 20, 41], stall: [23, 27] };
function xmMakePolo() { if (G.maps[XM_POLO]) return G.maps[XM_POLO]; G.ents = G.ents.filter(e => e.map !== XM_POLO);
  const w = 64, h = 46, N = w * h, I = (x, y) => y * w + x;
  const M = { id: XM_POLO, w, h, ter: new Uint8Array(N).fill(T.FLOOR), lvl: new Uint8Array(N), reg: new Uint8Array(N), flags: new Uint8Array(N), isWorld: false, chunks: new Map(), dark: 0, music: 'town', I, camps: [], bossAt: [], halos: [], temples: [], xm: 1, xk: new Uint8Array(N) };
  const set = (x, y, k, solid) => { if (x < 0 || y < 0 || x >= w || y >= h) return; M.xk[I(x, y)] = k; if (solid) M.ter[I(x, y)] = T.IWALL; };
  // borde: nieve profunda (sólida) de 2 casillas con un bosque de pinos encima
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (x < 2 || y < 2 || x >= w - 2 || y >= h - 2) set(x, y, 3, true);
  // caminos
  const path = (x0, y0, x1, y1, wd) => { for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) for (let a = 0; a < wd; a++) for (let b = 0; b < wd; b++) if (M.xk[I(x + a, y + b)] === 0) set(x + a, y + b, 1); };
  path(31, 26, 31, 43, 3); path(31, 13, 31, 20, 3); path(12, 24, 28, 24, 3); path(36, 24, 46, 24, 3); path(12, 14, 12, 24, 3); path(46, 13, 46, 24, 3); path(46, 13, 52, 13, 3); path(14, 30, 14, 36, 3); path(36, 33, 44, 33, 2);
  // plaza alrededor del árbol
  for (let y = 18; y <= 29; y++) for (let x = 25; x <= 39; x++) if (Math.hypot((x - 32) / 7.5, (y - 23.5) / 6) <= 1) set(x, y, 4);
  // lago helado
  for (let y = XMP.lake[1]; y <= XMP.lake[3]; y++) for (let x = XMP.lake[0]; x <= XMP.lake[2]; x++) if (Math.hypot((x - 50.5) / 7.2, (y - 26) / 5.4) <= 1) set(x, y, 2);
  // roca de la cueva
  for (let y = 2; y <= 7; y++) for (let x = 49; x <= 58; x++) set(x, y, 5, true);
  M.exit = { x: -9, y: -9 }; prepPalettes(M); initMapObjs(M);
  // --- edificios ---
  xmPut(M, 'fab', 32, 11, { fp: (() => { const a = []; for (let dy = -5; dy <= 0; dy++) for (let dx = -8; dx <= 8; dx++) if (!(dy === 0 && Math.abs(dx) <= 1)) a.push([dx, dy]); return a; })() });
  ipObj(M, 'rs7_inv', 32, 12, { solid: false, xact: 'xm_fab_in' });
  xmPut(M, 'casa', 12, 10, { fp: (() => { const a = []; for (let dy = -4; dy <= 0; dy++) for (let dx = -4; dx <= 4; dx++) a.push([dx, dy]); return a; })(), xact: 'xm_casa' });
  xmPut(M, 'establo', 9, 22, { fp: (() => { const a = []; for (let dy = -3; dy <= 0; dy++) for (let dx = -4; dx <= 4; dx++) a.push([dx, dy]); return a; })() });
  xmPut(M, 'trineo', 11, 32, { fp: [[-3, 0], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [3, 0], [-2, -1], [-1, -1], [0, -1], [1, -1], [2, -1]], xact: 'xm_trineo' });
  xmPut(M, 'cueva', 54, 8, { fp: [[-3, 0], [-2, 0], [2, 0], [3, 0]] });
  const tree = xmPut(M, 'arbol', 32, 23, { fp: [[-1, 0], [0, 0], [1, 0]], xact: 'xm_arbol', fade: [70, 230] }); tree.xmE.fk = 'arbolG'; tree.xmE.lit = () => Math.min(6, xmS().st >= 8 ? 6 : Math.max(0, (xmS().st | 0) - 1)); M.tree = tree.xmE;
  xmPut(M, 'puesto', 23, 27, { fp: [[-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0]], xact: 'xm_puesto' });
  // portal de vuelta
  const pe = xmDeco(M, 'portal', XMP.portal[0], XMP.portal[1]); ipObj(M, 'rs7_inv', XMP.portal[0], XMP.portal[1], { solid: false, xact: 'xm_portal_back' });
  // --- adornos ---
  const pine = (x, y, k) => { if (x < 0 || y < 0 || x >= w || y >= h) return; xmDeco(M, k || (xmH(x, y, 4) < 0.35 ? 'pineS' : 'pine'), x, y, { x: x * 16 + 8 + ((xmH(x, y, 9) - 0.5) * 8) | 0 }); };
  for (let x = 0; x < w; x += 2) { pine(x, 1); if (x % 4 === 0) pine(x + 1, h - 1); }
  for (let y = 3; y < h; y += 2) { pine(0, y); pine(w - 1, y); if (y % 4 === 1) { pine(1, y + 1, 'pineS'); pine(w - 2, y + 1, 'pineS'); } }
  for (const [x, y, k] of [[20, 18, 'pineL'], [44, 18, 'pineL'], [20, 30, 'pineL'], [43, 35, 'pine'], [26, 38, 'pine'], [38, 39, 'pineS'], [5, 18, 'pine'], [22, 6, 'pineS'], [42, 6, 'pineS'], [58, 36, 'pine'], [60, 18, 'pineS'], [3, 30, 'pineS'], [24, 14, 'pineL'], [40, 14, 'pineL']])
    { xmDeco(M, k, x, y); M.ter[I(x, y)] = T.IWALL; }
  for (const [x, y] of [[29, 16], [35, 16], [29, 30], [35, 30], [29, 36], [35, 36], [20, 24], [44, 24], [14, 18], [46, 18]]) { xmPut(M, 'farol', x, y); }
  for (const [x, y] of [[30, 40], [34, 40], [28, 33], [36, 33], [26, 21], [38, 21]]) xmPut(M, 'baston', x, y);
  for (const [x, y] of [[40, 28], [22, 21], [18, 40]]) xmPut(M, 'muneco', x, y);
  for (const [x, y] of [[29, 27], [35, 27], [36, 12], [27, 12]]) xmPut(M, 'regalos', x, y, { fp: [[-1, 0], [0, 0], [1, 0]] });
  for (const [x, y] of [[16, 36], [26, 34], [40, 37], [50, 36], [22, 10], [38, 9]]) xmDeco(M, 'nieve', x, y);
  M.piles = [[16, 36], [26, 34], [40, 37], [50, 36], [22, 10], [38, 9], [8, 38], [19, 35]].map(([x, y]) => ({ x: x * 16 + 8, y: y * 16 + 10 }));
  for (const [x, y] of [[8, 38], [19, 35]]) xmDeco(M, 'nieve', x, y);
  for (const [x, y] of [[7, 36], [11, 40], [17, 38]]) xmPut(M, 'fuerte', x, y, { fp: [[-1, 0], [0, 0], [1, 0]] });
  for (let x = 4; x <= 16; x += 2) xmPut(M, 'valla', x, 27); xmPut(M, 'cartel', 34, 37, { xact: 'xm_cartel' }); xmPut(M, 'cartel', 47, 16, { xact: 'xm_cartel_k' });
  M.spawn = { x: XMP.portal[0] * 16 + 8, y: (XMP.portal[1] - 1) * 16 + 4 }; M.wdist = null; G.maps[XM_POLO] = M; return M; }
// Fábrica de Santa por dentro (30×18): cintas con juguetes, mesas donde trabajan los duendes, mesas de envolver,
// estanterías de juguetes, la lista de Papá Noel, horno de galletas y tobogán de regalos.
const XMFP = { belt: [4, 6, 25], wrap: [[7, 13], [14, 13], [21, 13]], benches: [[5, 10], [10, 10], [19, 10], [24, 10]] };
function xmMakeFab() { if (G.maps[XM_FAB]) return G.maps[XM_FAB]; G.ents = G.ents.filter(e => e.map !== XM_FAB);
  const w = 30, h = 18, N = w * h, I = (x, y) => y * w + x;
  const M = { id: XM_FAB, w, h, ter: new Uint8Array(N).fill(T.FLOOR), lvl: new Uint8Array(N), reg: new Uint8Array(N), flags: new Uint8Array(N), isWorld: false, chunks: new Map(), dark: 0, music: 'town', I, camps: [], bossAt: [], halos: [], temples: [], xm: 1, xk: new Uint8Array(N).fill(10) };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (y < 3) { M.xk[I(x, y)] = 12; M.ter[I(x, y)] = T.IWALL; } if (x === 0 || x === w - 1 || y === h - 1) { M.ter[I(x, y)] = T.IWALL; M.xk[I(x, y)] = 12; } }
  for (let y = 8; y <= 16; y++) for (let x = 13; x <= 16; x++) M.xk[I(x, y)] = 11;   // alfombra roja hasta la puerta
  for (let y = 15; y <= 16; y++) for (let x = 3; x <= 26; x++) M.xk[I(x, y)] = 11;
  M.exit = { x: -9, y: -9 }; prepPalettes(M); initMapObjs(M);
  // cinta transportadora (fila 6) y máquina de juguetes al principio; cesta al final
  for (let x = XMFP.belt[1]; x <= XMFP.belt[2]; x++) xmPut(M, 'cinta', x, XMFP.belt[0]);
  xmPut(M, 'maquina', 3, 5, { fp: [[0, 0], [1, 0], [0, 1], [1, 1]] }); xmPut(M, 'cesta', 27, 6, { xact: 'xm_cesta' });
  for (const [x, y] of XMFP.benches) xmPut(M, 'mesa', x, y, { fp: [[0, 0], [1, 0]] });
  XMFP.wrap.forEach(([x, y], i) => xmPut(M, 'envolver' + i, x, y, { fp: [[0, 0], [1, 0]], xact: 'xm_envolver', wi: i }));
  for (const x of [3, 8, 21, 26]) xmPut(M, 'estante', x, 3, { fp: [[0, 0], [1, 0]] });
  xmPut(M, 'lista', 15, 3, { fp: [[0, 0], [1, 0]], xact: 'xm_lista' }); xmPut(M, 'horno', 12, 3, { fp: [[0, 0], [1, 0]] }); xmPut(M, 'tobogan', 18, 4, { fp: [[0, 0], [1, 0]] });
  for (const x of [2, 27]) xmPut(M, 'pineL', x, 15); xmPut(M, 'regalos', 5, 15, { fp: [[-1, 0], [0, 0], [1, 0]] }); xmPut(M, 'regalos', 24, 15, { fp: [[-1, 0], [0, 0], [1, 0]] });
  ipObj(M, 'rs7_inv', 14, h - 2, { solid: false, xact: 'xm_fab_out' }); ipObj(M, 'rs7_inv', 15, h - 2, { solid: false, xact: 'xm_fab_out' });
  M.spawn = { x: 15 * 16, y: (h - 3) * 16 + 4 }; M.wdist = null; G.maps[XM_FAB] = M; return M; }
// --- arte de la fábrica ---
Object.assign(XM_ART, {
  cinta: [16, 14, 8, 10, (g, r) => { r(0, 6, 32, 16, '#3a3a44'); r(0, 8, 32, 10, '#5a5a66'); r(0, 8, 32, 2, '#7a7a88'); for (let x = 0; x < 32; x += 8) r(x, 10, 4, 6, '#4a4a54'); r(0, 22, 32, 4, '#2a2a30'); for (const x of [4, 20]) r(x, 22, 6, 6, '#c8a040'); }],
  cesta: [20, 18, 10, 16, (g, r, el) => { el(20, 34, 18, 3, 'rgba(0,0,0,.25)'); r(4, 12, 32, 22, '#8a5a30'); for (let x = 6; x < 36; x += 5) r(x, 12, 2, 22, '#6a4020'); r(2, 10, 36, 4, '#a8723f'); xmGiftBox(r, 8, 2, 12, 10, '#d8283a', '#8a1420', '#ffd23a'); xmGiftBox(r, 20, 0, 12, 12, '#3a7ae0', '#1e4a9a', '#fff6f6'); }],
  maquina: [32, 34, 8, 30, (g, r, el) => { r(2, 8, 56, 56, '#3a4a6a'); r(4, 10, 52, 52, '#5a6a8e'); r(4, 10, 52, 4, '#7a8ab0'); el(20, 30, 10, 10, '#c8a040'); el(20, 30, 6, 6, '#3a4a6a'); el(40, 40, 8, 8, '#d8b048'); el(40, 40, 4, 4, '#3a4a6a'); for (let k = 0; k < 8; k++) { const a = k * 0.785; r(20 + Math.cos(a) * 11 - 2, 30 + Math.sin(a) * 11 - 2, 4, 4, '#c8a040'); }
    r(10, 50, 40, 8, '#2a2a34'); for (let k = 0; k < 4; k++) el(16 + k * 9, 54, 2, 2, XM_LIGHTS[k]); r(26, 0, 8, 10, '#6a6a74'); el(30, 0, 6, 3, '#cfcfd8'); }],
  mesa: [32, 20, 8, 16, (g, r, el) => { el(32, 38, 28, 3, 'rgba(0,0,0,.25)'); r(4, 14, 56, 8, '#8a5a30'); r(4, 14, 56, 2, '#b07a44'); for (const x of [6, 54]) r(x, 22, 4, 16, '#5a3a20'); r(10, 6, 10, 8, '#d8283a'); r(11, 4, 8, 3, '#ffd23a'); el(30, 10, 5, 5, '#3a7ae0'); el(30, 4, 3, 3, '#ffd0a0'); r(40, 8, 12, 6, '#2a8a4a'); for (const x of [41, 49]) el(x, 15, 2, 2, '#1a1a1a'); r(44, 4, 2, 4, '#c0c0c8'); r(42, 3, 6, 2, '#8a8a96'); }],
  envolver0: [32, 20, 8, 16, (g, r, el) => { el(32, 38, 28, 3, 'rgba(0,0,0,.25)'); r(4, 12, 56, 10, '#c8b896'); r(4, 12, 56, 2, '#eadcb8'); for (const x of [6, 54]) r(x, 22, 4, 16, '#8a6a40'); r(10, 4, 18, 8, '#d8283a'); r(10, 4, 18, 2, '#ff6a74'); el(44, 8, 8, 6, '#d8283a'); el(44, 8, 4, 3, '#ffd23a'); r(4, 22, 56, 3, '#d8283a'); }],
  envolver1: [32, 20, 8, 16, (g, r, el) => { el(32, 38, 28, 3, 'rgba(0,0,0,.25)'); r(4, 12, 56, 10, '#c8b896'); r(4, 12, 56, 2, '#eadcb8'); for (const x of [6, 54]) r(x, 22, 4, 16, '#8a6a40'); r(10, 4, 18, 8, '#2a8a4a'); r(10, 4, 18, 2, '#5ac07a'); el(44, 8, 8, 6, '#2a8a4a'); el(44, 8, 4, 3, '#ffd23a'); r(4, 22, 56, 3, '#2a8a4a'); }],
  envolver2: [32, 20, 8, 16, (g, r, el) => { el(32, 38, 28, 3, 'rgba(0,0,0,.25)'); r(4, 12, 56, 10, '#c8b896'); r(4, 12, 56, 2, '#eadcb8'); for (const x of [6, 54]) r(x, 22, 4, 16, '#8a6a40'); r(10, 4, 18, 8, '#3a7ae0'); r(10, 4, 18, 2, '#7ab0ff'); el(44, 8, 8, 6, '#3a7ae0'); el(44, 8, 4, 3, '#ffd23a'); r(4, 22, 56, 3, '#3a7ae0'); }],
  estante: [32, 40, 8, 38, (g, r, el) => { r(2, 4, 60, 72, '#5a3a20'); r(4, 6, 56, 68, '#7a5030'); for (const y of [24, 46, 68]) { r(4, y, 56, 4, '#9a6a3c'); }
    for (let k = 0; k < 4; k++) { el(10 + k * 13, 18, 4, 5, XM_LIGHTS[k]); r(8 + k * 13, 10, 4, 3, '#ffd0a0'); } for (let k = 0; k < 3; k++) xmGiftBox(r, 8 + k * 17, 34, 12, 12, ['#d8283a', '#2a8a4a', '#3a7ae0'][k], '#3a1a10', '#ffd23a'); for (let k = 0; k < 4; k++) { r(8 + k * 13, 56, 9, 10, '#c8a060'); r(10 + k * 13, 52, 5, 4, '#a07040'); } }],
  lista: [32, 40, 8, 38, (g, r, el) => { r(2, 2, 60, 50, '#5a3a20'); r(5, 5, 54, 44, '#f4ead4'); for (let y = 12; y < 46; y += 5) { r(9, y, 30 + (y % 3) * 4, 2, '#5a4a40'); r(48, y - 1, 4, 4, y % 10 ? '#2a8a4a' : '#d8283a'); } r(18, 6, 28, 4, '#c81e2a'); el(32, 2, 4, 3, '#c8a040'); r(30, 52, 4, 24, '#5a3a20'); }],
  horno: [32, 40, 8, 38, (g, r, el) => { r(2, 8, 60, 68, '#8a3a2a'); for (let y = 10; y < 76; y += 6) for (let x = 2; x < 62; x += 10) r(x + ((y / 6) % 2) * 5, y, 9, 5, '#a84a36'); r(14, 34, 36, 28, '#1a0e0a'); el(32, 52, 14, 8, '#ff7a2a'); el(32, 54, 9, 5, '#ffd23a'); r(10, 30, 44, 4, '#5a5a66'); r(22, 0, 20, 10, '#5a5a66'); for (let k = 0; k < 4; k++) { el(18 + k * 9, 26, 3, 3, '#c07a3a'); } }],
  tobogan: [32, 36, 8, 34, (g, r, el) => { r(4, 4, 18, 64, '#c81e2a'); r(6, 4, 4, 64, '#ff4a5a'); g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(22, 20); g.lineTo(60, 62); g.lineTo(52, 70); g.lineTo(22, 36); g.closePath(); g.fill(); xmGiftBox(r, 44, 50, 12, 12, '#2a8a4a', '#185a2e', '#fff6f6'); }],
});
// --- entrar y salir ---
function xmGoPolo(from) { const P = G.P; if (!xmLive()) { toast(L2('El portal navideño ya se cerró. ¡Hasta la próxima Navidad!', 'The Christmas portal has closed. See you next Christmas!'), 'info'); return; } if (actBusy()) return; if (P.mount) { P.mount = null; calcStats(P); if (typeof mountBtn === 'function') mountBtn(); }
  closeModal(); transition(() => { if (P.map === 'world') { P.retX = P.x; P.retY = P.y + 20; } P.inside = null; P.xmVisit = 1; const M = xmMakePolo(); setMap(M, M.spawn.x, M.spawn.y, 'up'); if (typeof xmEnterPolo === 'function') xmEnterPolo(M); }); }
function xmBackWorld() { const P = G.P; transition(() => { P.xmVisit = 0; P.inside = null; const p = XM_ALB.portal; setMap(G.world, P.retX || p[0] * 16 + 8, P.retY || (p[1] + 1) * 16 + 8, 'down'); markDirty(); }); }
SAVEKEYS.push('xmVisit');
XACT.xm_portal_back = [() => '🌀 ' + L2('Volver a Albor', 'Back to Albor'), 'ways', () => xmBackWorld()];
XACT.xm_fab_in = [() => '🏭 ' + L2('Entrar a la Fábrica de Santa', 'Enter Santa\'s Factory'), 'ways', () => { const P = G.P; if (actBusy()) return; transition(() => { const M = xmMakeFab(); setMap(M, M.spawn.x, M.spawn.y, 'up'); if (typeof xmEnterFab === 'function') xmEnterFab(M); }); }];
XACT.xm_fab_out = [() => '⤵ ' + L2('Salir al Polo Norte', 'Go out to the North Pole'), 'ways', () => { if (ACT.k) return; transition(() => { const M = xmMakePolo(); setMap(M, (XMP.fabDoor[0]) * 16 + 8, (XMP.fabDoor[1] + 1) * 16 + 8, 'down'); }); }];
XACT.xm_cartel = [() => '🪧 ' + L2('Leer el cartel', 'Read the sign'), 'book', () => xMsg('🪧 ' + XMT.polo(), L2('↑ Fábrica de Santa · ← Casa de Papá Noel y establo · → Lago helado · ↗ Cueva de Krampus · ↙ Campo de bolas de nieve · ↓ Portal a Albor', '↑ Santa\'s Factory · ← Santa\'s house and stable · → Frozen lake · ↗ Krampus\'s cave · ↙ Snowball field · ↓ Portal to Albor'))];
XACT.xm_cartel_k = [() => '🪧 ' + L2('Leer el cartel', 'Read the sign'), 'book', () => xMsg('⚠ ' + L2('Cueva de Krampus', 'Krampus\'s cave'), L2('«Prohibido el paso a niños traviesos». Alguien ha tachado «niños» y ha escrito «héroes».', '"No naughty children allowed." Someone crossed out "children" and wrote "heroes".'))];
// al cargar una partida guardada dentro del Polo Norte o la fábrica: vuelves al Polo Norte (o a Albor si el evento terminó)
hookAround('selvaRestoreStay', (next, P) => { const r = next(P); if (r) return r; try { if (P && (P.map === XM_POLO || P.map === XM_FAB)) { if (xmLive()) { const M = xmMakePolo(); return { map: M, x: M.spawn.x, y: M.spawn.y }; } const p = XM_ALB.portal; P.xmVisit = 0; return { map: G.world, x: p[0] * 16 + 8, y: (p[1] + 1) * 16 + 8 }; } } catch (e) { errOnce('xmstay', e); } return r; });
// Albor: dónde van el portal y el árbol (hierba libre junto a la plaza, sin tapar caminos)
const XM_ALB = { portal: [132, 153], tree: [129, 148] };
