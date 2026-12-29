// ================= 8.75 (solo APK) · LOS VECINOS NUEVOS DE BELLWOOD =================
// Ventisca (29 dic 2026), con la foto de una multitud: «borramos los NPC de Bellwood y reemplaza por estos nuevos, caminando por la vereda, lore, historia…
// 15 o más diferentes… verifica cuánto sale para poner lo mismo en cantidad… evita que salgan jugadores de portales». Mismos sitios, mismas horas y misma
// cantidad que antes (60 en la ciudad, 14 en el barrio, 16 en el valle); los de tiendas, misiones e historia no se tocan. Los vecinos de dentro de las casas
// conservan nombre, frases y para qué sirven, y estrenan aspecto. 24 vecinos distintos con el dibujo de los jugadores; los que se repiten comparten atlas.
const VNC = { lila: pal(['#3c4486', '#5a66b4', '#7c8ad8', '#a0aef0', '#c8d2ff']), hueso: pal(['#8a8478', '#b8b2a4', '#dcd8cc', '#f2efe6', '#ffffff']), rojo: pal(['#4a060c', '#780e18', '#a81824', '#cc3038', '#ee6a64']), sol: pal(['#8a6a14', '#b8941e', '#e0c03c', '#f4e06c', '#fff4a8']), avellana: pal(['#4a2a0c', '#744414', '#9c6420', '#c08434', '#e0ac60']), agua: pal(['#0a4450', '#126476', '#1c889a', '#3cb0c0', '#80dce4']), carbon: pal(['#141418', '#24242c', '#383844', '#52525f', '#787888']), lima: pal(['#4a5a0a', '#6c8212', '#92aa20', '#b8cc3c', '#dcec78']), naranja: pal(['#6a2a08', '#9c4410', '#d06a1c', '#f0903c', '#ffc080']), rosa: pal(['#7a1e50', '#aa3474', '#d8569c', '#f084be', '#ffbcdf']), hoja: pal(['#1c4a1c', '#2e6c2a', '#46943c', '#68b858', '#9cdc88']), cielo: pal(['#24507a', '#3a72a6', '#5a96cc', '#84b8e4', '#b8dcf8']), oliva: pal(['#2e3a18', '#465626', '#627438', '#829450', '#a8b878']), uva: pal(['#3a1450', '#5a2478', '#7c389e', '#a058c4', '#cc90ec']), tejano: pal(['#1c2a4a', '#2c406c', '#40588e', '#5c78b0', '#88a0d0']), tierra: pal(['#2c1c10', '#46301c', '#64462a', '#84603c', '#a88458']), marino: pal(['#101838', '#1c2858', '#2c3c7c', '#4458a0', '#6c80c8']) };
const vnSet = (p, x, y, c) => { if (dcOp(p, x, y)) p.set(x, y, c); };
// ropa de calle: un tipo con variantes (q). m: tela principal y mangas, i: lo de dentro o el adorno
fitKind('body', 'vn_calle', (p, A, s) => { const { tx0, tw, torsoTop: ty, th, cx, side, up, d } = A, R = tx0 + tw - 1, wy = Math.round(A.waistY), m = s.m, i = s.i || VNC.hueso, S = (x, y, c) => vnSet(p, x, y, c), q = s.q, f = d > 0 ? R : tx0;
  for (let x = tx0; x <= R; x++) { S(x, wy + 1, m[x < cx ? 2 : 1]); S(x, wy, m[x < cx ? 3 : 1]); } if (!up && !side) for (let y = ty + 3; y < wy; y += 3) S(tx0 + 1, y, m[4]);
  if (q === 'peto') { for (let y = ty; y <= wy + 1; y++) { const bajo = y >= ty + 3, a = side ? tx0 : cx - Math.floor(tw / 2) + 2, b = side ? R : cx + Math.ceil(tw / 2) - 3; if (bajo) for (let x = a; x <= b; x++) S(x, y, i[x === a ? 4 : x >= b - 1 ? 1 : x < cx ? 3 : 2]); else if (side) S(cx, y, i[2]); else { S(a, y, i[3]); S(b, y, i[1]); } } if (!up && !side) { p.set(cx + 1, ty + 4, VNC.hueso[4]); p.set(cx + 1, ty + 5, VNC.hueso[2]); p.set(tx0 + 2, ty + 3, GOLD[3]); p.set(R - 2, ty + 3, GOLD[3]); } }
  else if (q === 'abierta') { if (up) { for (let y = ty + 1; y <= wy; y++) S(cx, y, m[1]); return; } if (side) { for (let y = ty; y <= wy; y++) { S(f, y, i[3]); S(f - d, y, m[y % 3 ? 1 : 0]); } return; }
    for (let y = ty; y <= wy + 1; y++) { const w = 1 + Math.round((y - ty) / Math.max(1, th) * 1.4); for (let x = cx - 1 - w; x <= cx + w; x++) S(x, y, i[x < cx - 1 ? 4 : x > cx ? 2 : 3]); S(cx - 2 - w, y, m[4]); S(cx + w + 1, y, m[0]); } if (s.b) for (let y = ty + 2; y < wy; y += 2) p.set(cx, y, VNC.carbon[0]); }
  else if (q === 'uni') { // chaqueta universitaria: hombros con franjas, cremallera y letra
    if (side) { for (let y = ty; y < ty + 3; y++) S(cx, y, y % 2 ? VNC.carbon[1] : VNC.hueso[4]); for (let x = tx0; x <= R; x++) S(x, wy + 1, VNC.carbon[x < cx ? 2 : 1]); return; } for (const k of [-1, 1]) for (let y = ty; y < ty + 4; y++) { const x = k < 0 ? tx0 : R; S(x, y, y % 2 ? VNC.carbon[1] : VNC.hueso[4]); S(x - k, y, y % 2 ? VNC.hueso[3] : m[1]); }
    for (let x = tx0; x <= R; x++) S(x, wy + 1, VNC.carbon[x < cx ? 2 : 1]); for (let x = cx - 2; x <= cx + 1; x++) S(x, ty, x % 2 ? VNC.carbon[1] : VNC.hueso[4]); if (up) { for (let k = 0; k < 4; k++) { S(cx - 2 + k, ty + 3, VNC.hueso[4]); S(cx - 2, ty + 3 + k, VNC.hueso[4]); S(cx - 2 + k, ty + 6, VNC.hueso[3]); } return; } for (let y = ty + 1; y <= wy; y++) S(cx - 1, y, m[0]); for (const [x, y] of [[2, 3], [1, 4], [2, 5], [3, 3], [3, 5]]) S(cx + x - 0, ty + y, VNC.hueso[4]); }
  else if (q === 'capucha') { if (side) { for (let x = 0; x < 3; x++) S(f - d * x, wy - 1, m[0]); return; } if (up) return; S(cx - 2, ty + 1, m[4]); S(cx + 1, ty + 1, m[4]); S(cx - 2, ty + 2, m[4]); S(cx + 1, ty + 2, m[3]); for (let x = cx - 3; x <= cx + 2; x++) S(x, wy - 2, m[0]); for (const x of [cx - 4, cx + 3]) S(x, wy - 1, m[0]); for (let x = cx - 3; x <= cx + 2; x++) S(x, wy - 1, m[3]); }
  else if (q === 'cuello') { for (let x = side ? cx - 2 : cx - 2; x <= (side ? cx + 1 : cx + 1); x++) S(x, ty, i[x < cx ? 4 : 2]); if (up) return; if (side) { S(f, ty + 4, m[4]); return; } S(cx - 2, ty + 1, i[3]); S(cx + 1, ty + 1, i[2]); S(cx - 1, ty + 1, i[3]); S(cx, ty + 1, i[2]); S(cx - 1, ty + 2, i[2]); for (let k = 0; k < 3; k++) { S(cx - 4 + k, ty + 4 + (k >> 1), m[1]); S(cx + 3 - k, ty + 4 + (k >> 1), m[0]); } }
  else if (q === 'franja') { const h = ty + 3; for (let x = tx0; x <= R; x++) { S(x, h, i[x < cx ? 3 : 2]); S(x, h + 1, i[x < cx ? 2 : 1]); } if (!up && !side) { S(cx - 1, ty, i[3]); S(cx, ty, i[2]); } }
  else if (q === 'rayas') { for (let y = ty + 1; y <= wy; y += 2) for (let x = tx0; x <= R; x++) S(x, y, i[x < cx ? 3 : 1]); }
  else if (q === 'cruz') { for (const k of [-1, 1]) if (!side) { for (let y = ty; y <= wy; y++) S(k < 0 ? tx0 : R, y, i[k < 0 ? 2 : 1]); } if (up || side) { if (side) for (let y = ty; y <= wy; y++) S(cx, y, i[1]); return; } for (let k = 0; k < 4; k++) { S(cx - 3 + k, ty + k, i[1]); S(cx + 2 - k, ty + k, i[0]); } for (let x = tx0; x <= R; x++) S(x, wy + 1, i[1]); }
  else if (q === 'corbata') { if (up || side) return; for (let y = ty; y <= wy; y++) S(cx, y, m[1]); S(cx - 1, ty, i[3]); S(cx, ty, i[2]); for (let y = ty + 1; y < wy; y++) { S(cx - 1, y, i[y % 2 ? 3 : 2]); } S(cx, wy - 1, i[1]); }
}, {});
// sombrero de tela con ala corta y auriculares al cuello · casco blanco de moto con visera · gafas de color
fitKind('head', 'vn_pescador', (p, A, s) => { const { hx, hy, hrx, hry, side, up, d } = A, m = s.m, cy = Math.round(hy - hry * .36), bx = side ? hx - d * .4 : hx - .5, r = hrx + .8, top = Math.round(hy - hry - 1);
  for (let y = top; y <= cy; y++) { const u = (cy - y) / (cy - top), w = r * (1 - u * u * .34); for (let x = Math.round(bx - w); x <= Math.round(bx + w); x++) { const v = (x - bx) / r; p.set(x, y, m[y === top ? 4 : y > cy - 2 ? (v < 0 ? 1 : 0) : v < -.4 ? 4 : v < .1 ? 3 : v < .6 ? 2 : 1]); } }
  for (let j = 0; j < 3; j++) { const w = r + 1 + j * .7; for (let x = Math.round(bx - w); x <= Math.round(bx + w); x++) if (up || j < 2 || side || Math.abs(x - bx) > 3) p.set(x, cy + 1 + j, m[j === 0 ? 3 : j === 1 ? (x < bx ? 2 : 1) : 0]); }
  if (s.au) { const N = VNC.carbon, y = Math.round(hy + hry); for (const x of side ? [hx - d] : [hx - 5, hx + 4]) for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) p.set(Math.round(x + i), y + j, N[j ? 1 + i % 2 : 4]); } }, {});
fitKind('head', 'vn_casco', (p, A, s) => { const { hx, hy, hrx, hry, side, up, d } = A, m = s.m, bx = side ? hx : hx - .5, rx = hrx + 1.6, ry = hry + 1.4, cy = hy - .5, G_ = s.i; for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(bx - rx); x <= Math.ceil(bx + rx); x++) { const u = (x - bx) / rx, v = (y + .5 - cy) / ry; if (u * u + v * v > 1) continue; const cara = !up && v > -.28 && v < .62 && (side ? u * d > -.1 : Math.abs(u) < .74); if (cara) { if (v > .5 || v < -.16) p.set(x, y, G_[1]); continue; } const l = -u * .7 - v * .8; p.set(x, y, m[l > .75 ? 4 : l > .2 ? 3 : l > -.4 ? 2 : 1]); } if (!side) for (let y = Math.floor(cy - ry) + 1; y < cy - ry * .3; y++) { p.set(Math.round(hx - 1), y, G_[3]); p.set(Math.round(hx), y, G_[2]); } }, {});
fitKind('head', 'vn_gafas', (p, A, s) => { if (A.up) return; const { hx, hrx, side, d } = A, m = s.m, ey = Math.round(A.ey ?? A.hy), E = (A.eyes || []).length ? A.eyes : side ? [hx + d * (hrx - 3)] : [hx - 4, hx + 3]; for (const x0 of E) { const x = Math.round(x0); for (let j = -2; j <= 3; j++) for (let i = -2; i <= 2; i++) { const bo = Math.abs(i) === 2 || j === -2 || j === 3; if (!bo || (Math.abs(i) === 2 && (j === -2 || j === 3))) continue; p.set(x + i, ey + j, m[j < 0 ? 3 : 1]); } p.set(x + 1, ey - 1, m[4]); } if (!side) p.set(Math.round(hx - .5), ey, m[2]); else for (let k = 0; k < 4; k++) p.set(Math.round(hx - d * k), ey, m[1]); }, { face: true });
const vnR = (q, m, i, o) => ({ k: 'vn_calle', q, m: VNC[m], i: VNC[i], s: VNC[m], ...(o || {}) }), vnG = (k, m, o) => ({ k, m: VNC[m] || CLOTH[m], cover: 'hat', ...(o || {}) });
// [sexo, piel, peinado, pelo, cuerpo, ojos, parte de arriba, [pantalón, color], [calzado, color], cabeza]
const VN_HS = (g, n) => Math.max(0, (g === 'm' ? HS_M : HS_F).findIndex(h => h.n === n || (Array.isArray(h.n) && h.n[0] === n)));
const VN = {
  abuela: ['f', 0, 33, 'gris', 0, 'azul', vnR('abierta', 'lila', 'hueso', { b: 1 }), ['pants', 'carbon'], ['shoes', 'tierra'], vnG('vn_gafas', 'uva', { cover: 0 })],
  peto: ['m', 0, 0, 'cobre', 0, 'verde', vnR('peto', 'sol', 'rojo'), ['pants', 'rojo'], ['boots', 'tierra'], vnG('cap', 'rojo')],
  uni: ['m', 2, 5, 'negro', 3, 'cafe', vnR('uni', 'rojo'), ['pants', 'carbon'], ['shoes', 'hueso']],
  puas: ['f', 2, 26, 'negro', 1, 'violeta', vnR('cruz', 'rojo', 'carbon'), ['pants', 'carbon'], ['boots', 'carbon']],
  capucha: ['m', 0, 2, 'rubio', 0, 'azul', vnR('capucha', 'avellana'), ['pants', 'sol'], ['shoes', 'hueso'], { k: 'hood', m: VNC.avellana, s: VNC.avellana, cover: 'hood' }],
  jersey: ['f', 2, 11, 'cobre', 0, 'cafe', vnR('cuello', 'agua', 'hueso'), ['pants', 'tejano'], ['shoes', 'hueso']],
  rubio: ['m', 0, 4, 'rubio', 2, 'azul', vnR('abierta', 'sol', 'hueso'), ['pants', 'tierra'], ['shoes', 'carbon']],
  cascos: ['m', 0, 2, 'castano', 0, 'cafe', vnR('abierta', 'lima', 'sol'), ['pants', 'marino'], ['shoes', 'hueso'], vnG('vn_pescador', 'marino', { au: 1 })],
  tirantes: ['m', 0, 1, 'naranja', 2, 'verde', vnR('franja', 'sol', 'sol'), ['shorts', 'oliva'], ['shoes', 'tierra']],
  chaquetaN: ['m', 0, 10, 'cobre', 1, 'cafe', vnR('abierta', 'carbon', 'naranja'), ['pants', 'tejano'], ['shoes', 'carbon']],
  dependienta: ['f', 0, 12, 'naranja', 0, 'verde', vnR('peto', 'hoja', 'rosa'), ['pants', 'hueso'], ['shoes', 'rosa'], vnG('vn_gafas', 'cielo', { cover: 0 })],
  deportista: ['f', 2, 0, 'castano', 1, 'cafe', vnR('cuello', 'cielo', 'cielo'), ['skirt', 'hueso'], ['shoes', 'hueso']],
  lechuza: ['m', 0, 0, 'castano', 0, 'verde', vnR('cuello', 'lima', 'hueso'), ['pants', 'carbon'], ['boots', 'tierra'], vnG('cap', 'lima')],
  oficinista: ['m', 1, 4, 'negro', 0, 'cafe', vnR('corbata', 'hueso', 'agua'), ['pants', 'carbon'], ['shoes', 'carbon']],
  motera: ['f', 1, 2, 'negro', 0, 'gris', vnR('abierta', 'naranja', 'carbon'), ['pants', 'naranja'], ['boots', 'carbon'], { k: 'vn_casco', m: VNC.hueso, i: VNC.marino, cover: 'full' }],
  azulita: ['f', 0, 2, 'azul', 1, 'azul', vnR('capucha', 'hueso'), ['pants', 'uva'], ['shoes', 'marino']],
  rayas: ['f', 1, 38, 'castano', 0, 'verde', vnR('rayas', 'hueso', 'rojo'), ['shorts', 'tejano'], ['sandals', 'tierra']],
  sudadera: ['f', 0, 43, 'negro', 3, 'turquesa', vnR('capucha', 'agua'), ['pants', 'lima'], ['shoes', 'hueso'], { k: 'hood', m: VNC.agua, s: VNC.agua, cover: 'hood' }],
  explorador: ['m', 2, 14, 'negro', 3, 'cafe', vnR('franja', 'sol', 'sol'), ['shorts', 'oliva'], ['boots', 'sol'], vnG('ranger', 'lima', { s: VNC.rojo })],
  verde: ['m', 0, 0, 'rubio', 2, 'verde', vnR('franja', 'oliva', 'oliva'), ['pants', 'tierra'], ['shoes', 'tierra']],
  cremallera: ['m', 1, 32, 'negro', 0, 'azul', vnR('abierta', 'cielo', 'marino'), ['pants', 'agua'], ['shoes', 'hueso']],
  morado: ['m', 1, 16, 'castano', 0, 'cafe', vnR('cuello', 'uva', 'uva'), ['pants', 'tejano'], ['shoes', 'carbon']],
  camiseta: ['m', 3, 9, 'negro', 1, 'cafe', vnR('franja', 'hueso', 'hueso'), ['shorts', 'carbon'], ['shoes', 'rojo']],
  roja: ['f', 2, 4, 'castano', 2, 'cafe', vnR('cuello', 'rojo', 'sol'), ['skirt', 'rojo'], ['sandals', 'tierra']],
  // dentro de las casas
  papa: ['m', 0, 4, 'castano', 3, 'cafe', vnR('cuello', 'hoja', 'hueso'), ['pants', 'tierra'], ['shoes', 'tierra']],
  mama: ['f', 0, 60, 'rubio', 0, 'azul', vnR('abierta', 'rosa', 'hueso'), ['pants', 'tejano'], ['shoes', 'hueso']],
  danny: ['m', 0, 2, 'castano', 0, 'verde', vnR('rayas', 'marino', 'cielo'), ['shorts', 'avellana'], ['shoes', 'rojo'], vnG('cap', 'marino')],
  vivian: ['f', 1, 43, 'negro', 1, 'gris', vnR('abierta', 'carbon', 'hueso'), ['skirt', 'carbon'], ['boots', 'carbon']],
  rose: ['f', 0, 40, 'blanco', 2, 'azul', vnR('abierta', 'uva', 'rosa', { b: 1 }), ['skirt', 'uva'], ['shoes', 'tierra'], vnG('vn_gafas', 'avellana', { cover: 0 })],
  frank: ['m', 2, 5, 'negro', 3, 'cafe', vnR('peto', 'hueso', 'rojo'), ['pants', 'tejano'], ['shoes', 'carbon']],
  lucy: ['f', 0, 3, 'rojo', 3, 'verde', vnR('peto', 'sol', 'tejano'), ['shorts', 'tejano'], ['shoes', 'rojo']],
  kyle: ['m', 0, 25, 'rubio', 1, 'azul', vnR('capucha', 'naranja'), ['pants', 'carbon'], ['shoes', 'hueso'], vnG('vn_pescador', 'carbon', { au: 1 })],
  zoe: ['f', 3, 9, 'negro', 1, 'violeta', vnR('uni', 'uva'), ['pants', 'carbon'], ['shoes', 'rosa']],
  dex: ['m', 1, 7, 'negro', 1, 'cafe', vnR('cruz', 'carbon', 'rojo'), ['pants', 'carbon'], ['boots', 'carbon']],
  nina: ['f', 1, 37, 'rosa', 1, 'turquesa', vnR('abierta', 'rojo', 'carbon'), ['skirt', 'carbon'], ['boots', 'rojo']],
  gus: ['m', 2, 14, 'negro', 3, 'cafe', vnR('peto', 'cielo', 'marino'), ['pants', 'marino'], ['boots', 'tierra'], vnG('cap', 'marino')],
  wren: ['f', 0, 5, 'castano', 3, 'verde', vnR('corbata', 'uva', 'sol'), ['skirt', 'carbon'], ['shoes', 'carbon']],
  milo: ['m', 2, 16, 'negro', 0, 'cafe', vnR('corbata', 'uva', 'sol'), ['pants', 'carbon'], ['shoes', 'carbon'], vnG('vn_gafas', 'carbon', { cover: 0 })],
  claire: ['f', 0, 65, 'rubio', 0, 'azul', vnR('abierta', 'marino', 'hueso'), ['skirt', 'marino'], ['shoes', 'carbon']],
  harold: ['m', 0, 3, 'gris', 3, 'gris', vnR('corbata', 'carbon', 'rojo'), ['pants', 'carbon'], ['shoes', 'carbon']],
  june: ['f', 2, 13, 'negro', 1, 'cafe', vnR('cuello', 'cielo', 'hueso'), ['pants', 'marino'], ['shoes', 'hueso'], vnG('vn_gafas', 'rojo', { cover: 0 })],
  pixel: ['f', 0, 50, 'turquesa', 1, 'rosa', vnR('capucha', 'carbon'), ['shorts', 'rosa'], ['boots', 'carbon']]
};
function vnLook(k) { const V = VN[k], [g, skin, hs, hair, bt, eyes, top, bot, shoe, head] = V, L = heroLook('mago', normApp({ g, skin, hs, hair, bt, eyes, top: [0, 'azul'], bot: [0, 'azul'], shoe: [0, 'azul'] }), {}, {}, {}); L.top = top; L.bot = { k: bot[0], m: VNC[bot[1]], s: uMulP(VNC[bot[1]], 0.7) }; L.feet = { k: shoe[0], m: VNC[shoe[1]], s: VNC.hueso }; L.head = head || null; L.weapon = null; delete L.back; delete L.scarf; return L; }
const vnAtlas = k => getAtlas('VN' + k, () => buildAtlas(vnLook(k), ['idle', 'walk'], drawHero));
const VN_CALLE = Object.keys(VN).slice(0, 24), vnPon = (id, k) => { const D = NPCS[id]; if (D && VN[k]) { D.vn = k; D.atlas = () => vnAtlas(k); } };
// ---------- lo que cuentan: historia de Bellwood ----------
const VN_L = [
  L2('Mi abuelo decía que el castillo ya estaba aquí antes que la ciudad. La ciudad creció a su espalda, sin mirarlo mucho.', 'My grandfather said the castle was here before the city. The city grew up behind its back, without looking at it too much.'),
  L2('Los Caballeros Eternos llevan siglos esperando una pelea. A veces compran batidos con la armadura puesta.', 'The Forever Knights have been waiting for a fight for centuries. Sometimes they buy smoothies in full armor.'),
  L2('La noche de la estrella todos los perros se callaron a la vez. Luego cayó, dorada, entre los pinos.', 'The night of the star, every dog went quiet at once. Then it fell, golden, among the pines.'),
  L2('Dicen que dentro de aquella estrella había un brazalete. Y que alguien se lo puso.', 'They say there was a bracelet inside that star. And that someone put it on.'),
  L2('¿Quién manda una estrella a una ciudad como esta? Yo todavía me lo pregunto.', 'Who sends a star to a city like this one? I still wonder.'),
  L2('Hace cuarenta años, en la calle de las tiendas, una chica arreglaba radios. Se llamaba Nora.', 'Forty years ago, on the shopping street, a girl used to fix radios. Her name was Nora.'),
  L2('Nora me arregló la radio cuando yo era niño. Después de aquel verano nadie volvió a verla.', 'Nora fixed my radio when I was a kid. After that summer nobody ever saw her again.'),
  L2('Pregúntale a Max por Nora. O mejor no: se queda mirando las tuberías un buen rato.', 'Ask Max about Nora. Or better not: he stares at the pipes for quite a while.'),
  L2('Bajo la fontanería se oyen máquinas. Max dice que es la caldera. Ninguna caldera zumba así.', 'You can hear machines under the plumbing shop. Max says it is the boiler. No boiler hums like that.'),
  L2('En las alcantarillas vive algo que mastica. Mi vecino le deja pan. El pan desaparece.', 'Something that chews lives in the sewers. My neighbor leaves it bread. The bread disappears.'),
  L2('El Doctor Animal venía a comprar latas de comida para hámster. Veinte cajas. Debimos sospechar.', 'Doctor Animal used to come and buy cans of hamster food. Twenty boxes. We should have suspected something.'),
  L2('El circo llegó una noche y nadie lo vio montar la carpa. La risa sí la oímos todos.', 'The circus came one night and nobody saw them raise the tent. The laugh, though, we all heard it.'),
  L2('En el desierto hay una pirámide que no sale en ningún mapa viejo. En los nuevos tampoco sabían dónde ponerla.', 'There is a pyramid in the desert that is not on any old map. On the new ones they did not know where to put it either.'),
  L2('Nadia lleva meses midiendo la pirámide. Dice que respira. Yo digo que le hacen falta vacaciones.', 'Nadia has been measuring the pyramid for months. She says it breathes. I say she needs a vacation.'),
  L2('El día que la ciudad se quedó sin sonido, mi hija se puso a golpear cacerolas. Luego golpeamos todos.', 'The day the city lost its sound, my daughter started banging pots. Then we all did.'),
  L2('Una nave se llevó hasta el ruido de mis zapatos. Lo recuperamos gritando. Aún estoy afónico.', 'A ship took even the sound of my shoes. We got it back by shouting. I am still hoarse.'),
  L2('Vi a alguien crecer más alto que el banco. Me saludó con la mano. Le devolví el saludo, claro.', 'I saw someone grow taller than the bank. They waved at me. I waved back, of course.'),
  L2('Hubo una semana en que alguien con un brazalete rojo rompía escaparates. La misma persona bajó mi cometa de un árbol.', 'There was a week when someone with a red bracelet was smashing shop windows. The same person got my kite down from a tree.'),
  L2('De noche salen los Huéspedes. Van de cuatro en cuatro y te miran con un solo ojo verde: si uno salta, apártate.', 'The Hosts come out at night. They go in fours and stare at you with a single green eye: if one leaps, get out of the way.'),
  L2('Algo cayó del cielo en el pantano con una armadura blanca. Las ranas ya no cantan ese lado.', 'Something in white armor fell from the sky into the swamp. The frogs no longer sing on that side.'),
  L2('En el desierto hay uno con un brazo de cristal y otro de lava. No se ponen de acuerdo ni entre ellos.', 'In the desert there is one with a crystal arm and a lava arm. They cannot even agree with each other.'),
  L2('Si ves un charco verde que te mira, no es un charco. Es de un Huésped, y busca casa.', 'If you see a green puddle looking at you, it is not a puddle. It belongs to a Host, and it is looking for a home.'),
  L2('Desde que se abrió el portal, mi radio pilla una emisora que no existe. Ponen una sola nota.', 'Since the portal opened, my radio picks up a station that does not exist. It plays a single note.'),
  L2('Aquí pasan cosas rarísimas y al día siguiente abrimos la tienda igual. Eso es Bellwood.', 'The strangest things happen here, and the next day we open the shop anyway. That is Bellwood.')];
const VN_N = { m: ['Hank', 'Marcus', 'Toby', 'Ray', 'Elliot', 'Cole', 'Theo', 'Dennis', 'Omar', 'Vince', 'Jesse', 'Bruno', 'Sam', 'Curtis', 'Miles', 'Andre', 'Pete', 'Gil', 'Rowan', 'Dale'], f: ['Agnes', 'Tasha', 'Priya', 'Joan', 'Carla', 'Beth', 'Yuki', 'Paige', 'Dana', 'Rosa', 'Kim', 'Tara', 'Lola', 'Erin', 'Maya', 'Noor'] };
{ let nm = 0, nf = 0; for (let i = 2; i <= 100; i++) { const D = NPCS['bw_' + i]; if (!D) continue; const k = VN_CALLE[(i * 7 + (i > 24 ? i >> 3 : 0)) % 24], g = VN[k][0], a = (i * 5) % 24; D.n = g === 'm' ? VN_N.m[nm++ % 20] : VN_N.f[nf++ % 16]; vnPon('bw_' + i, k); D.lines = [VN_L[a], VN_L[(a + 7) % 24], VN_L[(a + 15) % 24]]; } }
for (const [id, k] of [['bbr_papa', 'papa'], ['bbr_mama', 'mama'], ['bbr_nino', 'danny'], ['bbr_arquitecta', 'vivian'], ['bbr_abuela', 'rose'], ['bbr_cocinero', 'frank'], ['bbr_nina', 'lucy'], ['bbr_gamer1', 'kyle'], ['bbr_gamer2', 'zoe'], ['bbr_bajista', 'dex'], ['bbr_cantante', 'nina'], ['bbr_mecanico', 'gus'], ['bv_alumna', 'wren'], ['bv_alumno', 'milo'], ['bv_recepcion', 'claire'], ['bv_ejecutivo', 'harold'], ['bv_becaria', 'june'], ['bv_gamer', 'pixel']]) vnPon(id, k);
// ---------- paseo por la vereda: van y vienen a lo largo de su acera, se paran un rato y siguen ----------
let vnT = 0;
V33_TICKS.push(dt => { if ((vnT += dt) < 0.35) return; vnT = 0; const M = G.map, P = G.P; if (!M || !M.bw || !P || !BW_MAPAS[M.id]) return;
  for (const e of G.ents) { if (e.type !== 'npc' || e.map !== M.id || !/^bw_\d+$/.test(e.id) || e.v74keep || e.scene || e.follow || e.id === 'bw_1') continue; if (!e.vnP) { e.vnP = { d: e.id.length + e.id.charCodeAt(4) & 1 ? 1 : -1, t: G.t + Math.random() * 6 }; e.wander = e.wander || 1; } e.st = 9; const I = e.vnP; if (I.t > G.t + 20) I.t = G.t;
    if (I.va && !e.wt) { I.va = 0; if (Math.abs(e.x - I.x) > 6) I.d = -I.d; I.t = G.t + 1 + Math.random() * 5; } if (e.wt || G.t < I.t || dist2(e.x, e.y, P.x, P.y) > 360000) continue;
    let x = e.x + I.d * (40 + Math.random() * 90); if (Math.abs(x - e.home.x) > 150) { I.d = -I.d; x = e.home.x + I.d * (30 + Math.random() * 90); } if (Math.abs(e.y - e.home.y) > 3) x = e.home.x; e.wt = { x, y: e.home.y }; I.x = x; I.va = 1; } });
// ---------- fuera de Bellwood los «Jugadores cazadores»: ninguno en la ciudad, el barrio, el valle, el pantano, el lago ni los interiores ----------
const vnBw = id => !!(id && (BW_MAPAS[id] || BW_IN[id]));
hookAround('aihCount', (next, M) => M && vnBw(M.id) ? 0 : next(M));
hookAround('aihCountId', (next, id) => vnBw(id) ? 0 : next(id));
// los que en una partida vieja vivían o estaban de viaje en Bellwood vuelven al mundo (los que eran de allí ya no se crean)
hookBefore('aihPop', () => { const W = G.P && G.P.aihW; if (!W || vnBw.ok === W) return; vnBw.ok = W; for (const k in W) if (W[k] && vnBw(W[k].m)) W[k].m = 'world'; });
