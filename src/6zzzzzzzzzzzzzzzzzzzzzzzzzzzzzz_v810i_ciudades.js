// ============================================================
// 8.10 · NAVIDAD (i): árbol HD en Aldea Albor y decoración navideña con panetón en las ciudades (Lima, Lima Norte,
// Trujillo, Cusco, Machu Picchu, México y España). Solo mientras dura el evento (hasta el 31 de enero, fecha real):
// después no se pone y lo que quede se quita solo.
// Nada de esto bloquea el paso: el árbol de Albor solo es sólido en el tronco y se vuelve transparente si pasas por
// detrás; los adornos de las ciudades son de adorno (sin colisión) y se colocan lejos de puertas, objetos y caminos.
// ============================================================
// --- el árbol de Albor ---
function xmAlborTree() { const W = G.world; if (!W || W.xmTree || !xmLive()) return; W.xmTree = 1; const [tx, ty] = XM_ALB.tree;
  ipObj(W, 'rs7_inv', tx, ty, { solid: true, xact: 'xm_arbol_alb' });
  G.ents.push({ type: 'xmf', fk: 'arbolG', K: 0.5, x: tx * 16 + 8, y: ty * 16 + 14, map: 'world', noShadow: 1, xmf: 1, xmCity: 1, fade: [44, 128], lit: () => 6 });
  for (const [dx, dy, k] of [[-2, 0, 'regalos'], [2, 0, 'regalosP']]) G.ents.push({ type: 'xmf', fk: k === 'regalosP' ? 'regalos' : k, x: (tx + dx) * 16 + 8, y: (ty + dy) * 16 + 12, map: 'world', noShadow: 1, xmf: 1, xmCity: 1 }); }
XACT.xm_arbol_alb = [() => xmLive() ? '🎄 ' + L2('Árbol de Navidad de Albor', 'Albor Christmas tree') : '', 'star', () => { if (!xmLive()) return; xMsg('🎄 ' + L2('Árbol de Navidad de Albor', 'Albor Christmas tree'), L2('Los vecinos lo decoraron entre todos. Bajo el árbol hay una nota: «Para quien ayude a Papá Noel: el portal está junto al camino del norte».', 'The neighbours decorated it together. Under the tree there\'s a note: "For whoever helps Santa: the portal is by the north road".')); }];
hookAfter('xmAlborSetup', () => { try { xmAlborTree(); } catch (e) { errOnce('xmtree', e); } });
// --- arte de las ciudades: arbolito con maceta y luces, guirnalda de farola y puesto de panetón ---
Object.assign(XM_ART, {
  arbolC: [20, 40, 10, 38, (g, r, el, poly) => { el(20, 78, 14, 3, 'rgba(0,0,0,.25)'); r(12, 64, 16, 12, '#a8401e'); r(12, 64, 16, 3, '#d86a3a'); r(14, 74, 12, 2, '#6a2410');
    for (let t = 0; t < 4; t++) { const y0 = 64 - t * 14, hw = 16 - t * 3.4; poly([20, y0 - 20, 20 - hw, y0, 20 + hw, y0], '#1a5232'); poly([20, y0 - 19, 20 - hw + 3, y0 - 1, 20, y0 - 3], '#2e7a48');
      for (let j = 0; j < 3; j++) el(20 - hw + 5 + j * (hw - 5), y0 - 4 - (j % 2) * 3, 1.8, 1.8, XM_LIGHTS[(j + t) % 5]); }
    g.strokeStyle = '#ffd84a'; g.lineWidth = 1; for (let t = 0; t < 3; t++) { g.beginPath(); g.moveTo(8 + t * 2, 56 - t * 14); g.quadraticCurveTo(20, 60 - t * 14, 32 - t * 2, 50 - t * 14); g.stroke(); }
    g.fillStyle = '#ffd84a'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 2.2 : 5; g.lineTo(20 + Math.cos(a) * rr, 8 + Math.sin(a) * rr); } g.fill(); }],
  panet: [36, 42, 18, 40, (g, r, el) => { el(36, 82, 32, 4, 'rgba(0,0,0,.28)'); r(4, 40, 64, 40, '#6a4428'); r(6, 42, 60, 36, '#8a5a34'); r(4, 40, 64, 4, '#a8723f'); for (let x = 8; x < 66; x += 10) r(x, 46, 1, 30, '#6a4428');
    for (let k = 0; k < 7; k++) { r(2 + k * 10, 10, 10, 12, k % 2 ? '#f8f0f0' : '#c81e2a'); el(7 + k * 10, 22, 5, 3, k % 2 ? '#f8f0f0' : '#c81e2a'); } r(2, 8, 70, 3, '#b8860e'); r(4, 22, 3, 20, '#5a3418'); r(65, 22, 3, 20, '#5a3418');
    // panetones en su caja (azul y amarilla, como los de siempre) y uno abierto
    for (let k = 0; k < 4; k++) { const x = 10 + k * 13; r(x, 28, 11, 12, k % 2 ? '#2a5ac8' : '#e8b820'); r(x, 28, 11, 3, k % 2 ? '#4a7ae8' : '#ffd84a'); el(x + 5.5, 27, 5, 3, '#c8803a'); el(x + 5, 26, 3, 1.5, '#e8a85a'); r(x + 3, 33, 5, 3, '#ffffff'); }
    el(36, 48, 10, 5, '#c8803a'); r(26, 48, 20, 8, '#e8c070'); for (const [x, y, c] of [[29, 51, '#d8283a'], [34, 53, '#3a9a4a'], [39, 50, '#ff9a2a'], [42, 54, '#d8283a'], [31, 54, '#6a3a1a']]) r(x, y, 2, 2, c);
    r(50, 48, 12, 10, '#f4ead8'); r(51, 49, 10, 2, '#8a1a24'); r(52, 52, 8, 1, '#5a4a40'); r(52, 54, 6, 1, '#5a4a40'); }],
});
// --- colocar los adornos en una ciudad: lejos de puertas, objetos, NPCs fijos y caminos ---
const XM_CITY_IDS = () => Object.keys(typeof V74_CITY === 'object' ? V74_CITY : {});
function xmCitySpots(M, n, seed) { const out = [], sp = M.spawn || { x: (M.w >> 1) * 16, y: (M.h >> 1) * 16 }, sx = Math.floor(sp.x / 16), sy = Math.floor(sp.y / 16);
  const free = (x, y) => { if (x < 2 || y < 2 || x >= M.w - 2 || y >= M.h - 2) return false; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const i = (y + dy) * M.w + x + dx; if (blockedFor(M, x + dx, y + dy, 0) || (M.objAt && M.objAt[i] >= 0) || (M.path && M.path[i])) return false; } return true; };
  for (let k = 0; k < 900 && out.length < n; k++) { const a = xmH(k, seed, 3) * 6.283, d = 4 + xmH(seed, k, 5) * 30, x = Math.round(sx + Math.cos(a) * d), y = Math.round(sy + Math.sin(a) * d * 0.8);
    if (!free(x, y) || out.some(p => Math.abs(p[0] - x) + Math.abs(p[1] - y) < 6)) continue; if (G.ents.some(e => e.map === M.id && e.type === 'npc' && Math.hypot(e.x - x * 16, e.y - y * 16) < 40)) continue; out.push([x, y]); }
  return out; }
function xmCityDeco(M) { if (!M || M.xmCity || !xmLive() || !XM_CITY_IDS().includes(M.id)) return; M.xmCity = 1; let seed = 0; for (const ch of M.id) seed = seed * 31 + ch.charCodeAt(0) & 0xffff;
  const S = xmCitySpots(M, 9, seed); S.forEach(([x, y], i) => { const k = i === 0 ? 'panet' : i % 3 === 2 ? 'regalos' : 'arbolC';
    G.ents.push({ type: 'xmf', fk: k, x: x * 16 + 8, y: y * 16 + 14, map: M.id, noShadow: 1, xmf: 1, xmCity: 1, fade: k === 'arbolC' ? [14, 40] : null });
    if (k === 'panet') { for (const dx of [-1, 0, 1]) ipObj(M, 'rs7_inv', x + dx, y, { solid: false, xact: 'xm_paneton' }); } }); }
hookAfter('setMap', (r, M) => { try { if (M && M.isWorld) xmAlborTree(); xmCityDeco(M); } catch (e) { errOnce('xmcity', e); } });
// el puesto de panetón: a buen precio en oro durante la Navidad
XACT.xm_paneton = [() => xmLive() ? '🍞 ' + L2('Puesto de panetón', 'Panettone stall') : '', 'bag', () => { if (!xmLive()) return; const P = G.P, pr = 45;
  xMsg('🍞 ' + L2('Puesto de panetón', 'Panettone stall'), L2('¡Panetón recién llegado! Esponjoso, con frutas confitadas y pasas. Ideal con chocolate caliente. ', 'Freshly arrived panettone! Fluffy, with candied fruit and raisins. Perfect with hot chocolate. ') + pr + ' ' + L2('oro.', 'gold.'),
    [['🍞 ' + L2('Comprar uno', 'Buy one') + ' (' + pr + ')', () => { if (P.gold < pr) { toast(L2('No tienes oro suficiente.', 'Not enough gold.'), 'warn'); return; } if (P.inv.length >= INV_MAX && !countItem('paneton')) { toast(L2('Inventario lleno.', 'Inventory full.'), 'warn'); return; } P.gold -= pr; giveItem('paneton', 1); sfx('coin'); markDirty(); }]]); }];
// al acabar el evento se quitan solos
{ let acc = 0; V33_TICKS.push(dt => { acc += dt || 0.016; if (acc < 5) return; acc = 0; if (xmLive()) return; if (G.ents.some(e => e.xmCity)) G.ents = G.ents.filter(e => !e.xmCity); }); }
// Lupa › Ciudades y vida
if (typeof LUPA_CIU !== 'undefined') { const H = LUPA_CIU.find(e => e[0] === 'hoy'); if (H) { const f = H[2]; H[2] = () => { const out = f(); try { if (xmLive() && Array.isArray(out)) out.push('🎄 ' + L2('Navidad (hasta el 31 de enero): árboles con luces, regalos y puesto de panetón en todas las ciudades; árbol grande en Albor y portal al Polo Norte.', 'Christmas (until 31 January): trees with lights, gifts and a panettone stall in every city; a big tree in Albor and a portal to the North Pole.')); } catch (e) { } return out; }; } }
if (typeof LUPA_CIU !== 'undefined') LUPA_CIU.push(['navidad', '🎄 ' + L2('Navidad en las ciudades', 'Christmas in the cities'), () => [L2('Del 15 de diciembre al 31 de enero (fecha real) las ciudades se decoran: arbolitos con luces, montones de regalos y un puesto de panetón (45 de oro) cerca de la plaza.', 'From 15 December to 31 January (real date) the cities are decorated: little trees with lights, piles of gifts and a panettone stall (45 gold) near the square.'),
    L2('En Aldea Albor hay un árbol grande y el portal navideño al Polo Norte, con la historia de Papá Noel, minijuegos, Krampus y regalos únicos.', 'In Albor Village there is a big tree and the Christmas portal to the North Pole, with Santa\'s story, minigames, Krampus and unique gifts.'),
    L2('El 31 de enero todo se quita solo.', 'On 31 January it all goes away by itself.')]]);
