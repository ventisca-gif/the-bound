// ================= 7.30: PASE DE BATALLA 2 (Invierno), ropa navideña, conjunto carmesí, efectos de arma =================
// - Los dos pases duran 75 días (hasta el 16/02/2027). Después ya no suben ni dan recompensas; lo ganado se queda.
//   Se guarda la hora más alta vista (P.passSeen) para que atrasar el reloj del teléfono no reabra la temporada.
// - Los PB ganados sirven a la vez para el pase 1 y el pase 2 (mismas misiones).
// - Bailes: brazos con codo (danceJoints) en TODOS los bailes; con los brazos arriba las manos salen junto a la cabeza.
// - Efectos de arma (P.wfx / P.wfxOwn): valen para cualquier arma. Se dibujan aparte del sprite (capa de efectos),
//   al atacar (medialunas) y con chispas suaves junto a la mano. Se ven también en línea (presencia 'wf').
// - Armario › ⚔ Armas: aspectos de arma de la Torre de los Portales (WSKINS) y efectos de arma con vista previa.
SAVEKEYS.push('pass2', 'passSeen', 'wfx', 'wfxOwn');

// ---------- bailes: brazos con codo en todos ----------
hookAfter('heroPose', (ps, dir, anim) => { if (ps && typeof anim === 'string' && anim.startsWith('dz_')) ps.danceJoints = true; });

// ---------- temporada (75 días) ----------
const PASS_END = { 1: new Date(2027, 1, 16, 23, 59, 59).getTime(), 2: new Date(2027, 1, 16, 23, 59, 59).getTime() };   // 8.19: +20 días (antes 27 de enero)
function passNow() { const P = G.P, n = Date.now(); if (!P) return n; if (!(P.passSeen >= n)) P.passSeen = n; return P.passSeen; }
function passLocked(k) { return passNow() > PASS_END[k]; }
function passLeftTxt(k) {
  const ms = PASS_END[k] - passNow(); if (ms <= 0) return L2('Temporada terminada · recompensas bloqueadas', 'Season over · rewards locked');
  const d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5);
  return '⏳ ' + (d > 0 ? L2(`Quedan ${d} días y ${h} h`, `${d} days ${h} h left`) : L2(`Quedan ${h} h`, `${h} h left`));
}

// ---------- paletas ----------
const NVR = h => w29Ramp(h);
const NVW = ['#8a94a6', '#c0c8d6', '#e2e6ee', '#f4f6fa', '#ffffff'].map(h => C(h));
const NVP = {
  rojo: NVR('#c8202c'), verde: NVR('#1e8a3a'), verdeOsc: NVR('#145c2a'), oro: NVR('#e8b830'), marron: NVR('#7a4a26'), beige: NVR('#d8b888'),
  negro: NVR('#2a2a32'), hielo: NVR('#8ad0f0'), azul: NVR('#2a5aa8'), blanco: NVW, rosa: NVR('#e05a8a'),
  vino: NVR('#7a0e1a'), carmesi: NVR('#d81828'), sombra: NVR('#2a0a12'),
};

// ---------- detalles sobre la prenda (siguen los píxeles de la prenda en cada fotograma y estructura) ----------
function nvDeco(p, A, s, slot) {
  const y0 = slot === 'feet' ? A.base - 5 : slot === 'legs' ? A.legTop : A.torsoTop, y1 = slot === 'feet' ? A.base + 1 : A.base - (slot === 'legs' ? 2 : 1);
  const M = w29Mask(p, A, s.m, y0, y1); if (!M.length) return;
  const S = s.s || s.m, W = NVW, front = !A.side && !A.up, cx = Math.round(A.cx);
  const groups = slot === 'body' ? [M] : w29Groups(M);
  for (const g of groups) {
    if (g.length < 3) continue;
    const ys = g.map(q => q[1]), t = Math.min(...ys), b = Math.max(...ys), row = y => g.filter(q => q[1] === y), has = (x, y) => g.some(q => q[0] === x && q[1] === y);
    for (const d of s.nvd) {
      if (d === 'fur_hem') { row(b).forEach(([x, y]) => p.set(x, y, (x + y) % 2 ? W[3] : W[4])); row(b - 1).forEach(([x, y]) => p.set(x, y, (x + y) % 3 ? W[3] : W[2])); }
      else if (d === 'fur_top') row(t).forEach(([x, y]) => p.set(x, y, (x + y) % 2 ? W[4] : W[3]));
      else if (d === 'fur_mid' && front) { for (let y = t + 1; y <= b; y++) { if (has(cx - 1, y)) p.set(cx - 1, y, W[3]); if (has(cx, y)) p.set(cx, y, W[4]); } }
      else if (d === 'belt' && slot === 'body') { const y = Math.round(A.waistY); row(y).forEach(([x]) => p.set(x, y, NVP.negro[1])); if (front && has(cx, y)) { p.set(cx - 1, y, NVP.oro[3]); p.set(cx, y, NVP.oro[4]); } }
      else if (d === 'zig') { const y = Math.round(t + (b - t) * (slot === 'body' ? 0.4 : 0.5)); row(y).forEach(([x]) => { const up = x % 4 < 2; if (has(x, y + (up ? 0 : 1))) p.set(x, y + (up ? 0 : 1), S[4]); if (has(x, y + (up ? 1 : 0))) p.set(x, y + (up ? 1 : 0), S[2]); }); }
      else if (d === 'dots') g.forEach(([x, y]) => { if ((x * 3 + y * 5) % 11 === 0 && y > t) p.set(x, y, W[4]); });
      else if (d === 'stripes') g.forEach(([x, y]) => { if (y % 2 === 0) p.set(x, y, S[(x % 3) ? 3 : 4]); });
      else if (d === 'trim') { for (let y = t; y <= b; y++) { const r = row(y); if (!r.length) continue; const xs = r.map(q => q[0]); p.set(Math.min(...xs), y, S[3]); p.set(Math.max(...xs), y, S[2]); } row(b).forEach(([x, y]) => p.set(x, y, S[3])); }
      else if (d === 'hemchk') row(b).forEach(([x, y]) => p.set(x, y, x % 2 ? S[3] : S[1]));
      else if (d === 'buttons' && front) { for (let y = t + 2; y < Math.min(b, t + 9); y += 2) if (has(cx, y)) p.set(cx, y, NVP.oro[4]); }
      else if (d === 'tree' && front) { const y = t + 2; for (let i = 0; i < 4; i++) for (let x = -i; x <= i; x++) if (has(cx + x, y + i)) p.set(cx + x, y + i, (x + i) % 3 === 0 && i > 0 ? NVP.rojo[4] : NVP.verde[i === 0 ? 4 : 3]); p.set(cx, y - 1, NVP.oro[4]); }
      else if (d === 'rune' && front) { const y = t + 3; [[0, 0], [-1, 1], [1, 1], [0, 2], [0, 1]].forEach(([x, k]) => { if (has(cx + x, y + k)) p.set(cx + x, y + k, x === 0 && k === 1 ? S[4] : S[3]); }); }
      else if (d === 'belly' && front) { for (let y = t + 3; y < b - 1; y++) for (let x = -1; x <= 1; x++) if (has(cx + x, y)) p.set(cx + x, y, S[x === 0 ? 4 : 3]); }
    }
  }
}
function nvWrap(slot, k) {
  const old = FITK[slot] && FITK[slot][k];
  const draw = function (p, A, s) { if (old) old.draw.apply(this, arguments); if (s && s.nvd) nvDeco(p, A, s, slot); };
  if (old) FITK[slot][k] = Object.assign({}, old, { draw }); else fitKind(slot, k, draw);
}
// el torso se adorna al final del dibujo (abrigos y vestidos tienen partes que se pintan después de la ranura)
hookAfter('drawHero', (r, p, L) => { const T = L && L.top; if (T && T.nvd && p && p.meta && p.meta.torsoTop != null) { const A = Object.assign({}, p.meta); if (A.cx == null) A.cx = A.hx; nvDeco(p, A, T, 'body'); } });
['pants', 'skirt'].forEach(k => nvWrap('legs', k));
['boots', 'shoes'].forEach(k => nvWrap('feet', k));

// ---------- tocados nuevos (cabeza clásica; el ajuste automático los escala) ----------
// gorro de Papá Noel / Mamá Noel: banda de peluche, cono que cae a un lado y pompón
function nvConeHat(p, A, s, tall) {
  const { hx, headTop, side, up, d } = A, y0 = Math.round(headTop) + 1, m = s.m, W = NVW, dl = side ? -d : 1;
  const H = tall ? 7 : 6;
  for (let i = 0; i < H; i++) { const half = Math.max(0, Math.round(5.5 - i * (5.5 / H) * 1.05)), sh = i > H / 2 ? Math.round((i - H / 2) * 0.9) * dl : 0, y = y0 - 1 - i;
    for (let x = -half; x <= half; x++) p.set(hx + x + sh, y, x === -half ? m[4] : x === half ? m[1] : (x === half - 1 ? m[2] : m[3])); }
  const tipX = hx + Math.round((H / 2) * 0.9 + 1) * dl, tipY = y0 - H;
  if (s.bell) { p.set(tipX, tipY, NVP.oro[4]); p.set(tipX + dl, tipY, NVP.oro[3]); p.set(tipX, tipY + 1, NVP.oro[2]); p.set(tipX + dl, tipY + 1, NVP.oro[1]); }
  else { p.ball(tipX + dl, tipY + 1, 1.6, 1.6, W); }
  const B = s.band || W;
  for (let x = -7; x <= 7; x++) { p.set(hx + x, y0, (x + 9) % 2 ? B[4] : B[3]); p.set(hx + x, y0 + 1, (x + 9) % 3 ? B[3] : B[2]); }
  if (s.holly && !up) { const hx2 = hx + (side ? -d * 3 : 4); p.set(hx2, y0 - 1, NVP.verde[3]); p.set(hx2 + 1, y0 - 1, NVP.verde[2]); p.set(hx2 - 1, y0 - 1, NVP.verde[4]); p.set(hx2, y0, NVP.rojo[4]); p.set(hx2 + 1, y0, NVP.rojo[3]); }
}
fitKind('head', 'nv_santa', (p, A, s) => nvConeHat(p, A, s, false));
fitKind('head', 'nv_elfo', (p, A, s) => nvConeHat(p, A, s, true));
// diadema de reno: astas con dos puntas
fitKind('head', 'nv_reno', (p, A, s) => {
  const { hx, headTop, side, d } = A, y0 = Math.round(headTop) + 1, m = s.m;
  p.hl(hx - 6, y0, 13, NVP.negro[2]);
  const antler = (bx, sg) => { for (let i = 0; i < 6; i++) p.set(bx + Math.round(i * 0.5) * sg, y0 - 1 - i, i < 3 ? m[2] : m[3]);
    p.set(bx + sg * 2, y0 - 4, m[3]); p.set(bx + sg * 3, y0 - 5, m[4]); p.set(bx + sg * 4, y0 - 6, m[4]); p.set(bx - sg, y0 - 5, m[3]); p.set(bx - sg, y0 - 6, m[4]); };
  if (side) antler(hx - d, -d); else { antler(hx - 4, -1); antler(hx + 4, 1); }
  if (s.ears !== 0 && !side) { p.set(hx - 7, y0 + 1, m[2]); p.set(hx + 7, y0 + 1, m[2]); }
});
// gorro de lana con pompón y puño de punto
fitKind('head', 'nv_beanie', (p, A, s) => {
  const { hx, headTop } = A, y0 = Math.round(headTop), m = s.m, S = s.s || NVW;
  for (let y = 0; y < 5; y++) { const half = Math.round(Math.sqrt(Math.max(0, 1 - Math.pow((4 - y) / 5, 2))) * 7); for (let x = -half; x <= half; x++) p.set(hx + x, y0 - 1 + y, y >= 3 ? ((x + 9) % 2 ? S[3] : S[2]) : (x + y) % 3 === 0 ? m[2] : m[3]); }
  p.ball(hx, y0 - 2, 2, 1.8, S);
});
// orejeras de peluche
fitKind('head', 'nv_muffs', (p, A, s) => {
  const { hx, headTop, ey, side, up, d } = A, y0 = Math.round(headTop), m = s.m;
  for (let x = -6; x <= 6; x++) { const e = Math.round(Math.abs(x) * Math.abs(x) / 14); p.set(hx + x, y0 + e, NVP.negro[3]); }
  if (side) p.ball(A.dir === 'left' ? hx + 3 : hx - 4, ey + 1, 2, 2.2, m); else { p.ball(hx - 7, ey, 2.2, 2.4, m); p.ball(hx + 7, ey, 2.2, 2.4, m); if (up) return; }
});
// corona de acebo
fitKind('head', 'nv_holly', (p, A) => {
  const { hx, headTop } = A, y0 = Math.round(headTop) + 1, G1 = NVP.verde, R1 = NVP.rojo;
  for (let x = -6; x <= 6; x++) { const e = Math.abs(x) > 4 ? 1 : 0; p.set(hx + x, y0 + e, (x + 9) % 2 ? G1[3] : G1[2]); p.set(hx + x, y0 - 1 + e, (x + 9) % 3 ? G1[4] : G1[3]); }
  [-4, 0, 4].forEach(x => { p.set(hx + x, y0 - 1, R1[4]); p.set(hx + x + 1, y0 - 1, R1[3]); });
});
// tiara copo de nieve
fitKind('head', 'nv_flake', (p, A) => {
  const { hx, headTop, side, up } = A, y0 = Math.round(headTop) + 1, I = NVP.hielo, W = NVW;
  for (let x = -6; x <= 6; x++) p.set(hx + x, y0 + (Math.abs(x) > 4 ? 1 : 0), (x + 9) % 2 ? I[3] : W[3]);
  if (up) return; const fx = side ? hx : hx, fy = y0 - 3;
  [[0, 0], [0, -1], [0, -2], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1], [-2, 0], [2, 0]].forEach(([x, y]) => p.set(fx + x, fy + y, x === 0 && y === 0 ? W[4] : (x === 0 || y === 0) ? W[3] : I[4]));
});
// aureola carmesí con púas y un ala (flota sobre la cabeza)
fitKind('head', 'nv_crimhalo', (p, A, s) => {
  const { hx, headTop, side, d } = A, y0 = Math.round(headTop) - 4, m = s.m || NVP.carmesi;
  for (let i = -5; i <= 5; i++) { const e = Math.abs(i) < 4 ? 1 : 0; p.set(hx + i, y0 - e, m[4]); p.set(hx + i, y0 + e, m[2]); }
  [-4, -2, 0, 2, 4].forEach((x, j) => { const L = j === 2 ? 3 : 2; for (let k = 1; k <= L; k++) p.set(hx + x, y0 - 1 - k, k === L ? m[4] : m[3]); });
  const wx = hx + (side ? -d * 6 : 6), sg = side ? -d : 1;
  for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) p.set(wx + sg * (i + 1), y0 - 2 + r + Math.round(i * 0.3) * (r === 0 ? -1 : 0), r === 0 ? m[4] : m[r === 1 ? 3 : 2]);
}, { float: 1 });

// ---------- espalda: saco de regalos ----------
fitKind('back', 'nv_sack', (p, A, s) => {
  const { cx, tx0, tw, torsoTop: ty, th, side, up, d } = A, m = s.m || NVP.rojo, tie = NVP.oro;
  const blob = (x0, y0, w, h) => { for (let y = 0; y < h; y++) { const k = Math.sin(Math.PI * (y + 1) / (h + 1)), half = Math.max(1, Math.round(w / 2 * (0.55 + 0.45 * k))); for (let x = -half; x <= half; x++) p.set(Math.round(x0 + x), y0 + y, x === -half ? m[4] : x === half ? m[1] : (x + y) % 5 === 0 ? m[2] : m[3]); } p.hl(Math.round(x0) - 1, y0 + 1, 3, tie[3]); p.set(Math.round(x0), y0 - 1, tie[4]); };
  if (up) { blob(cx + 1, ty - 3, tw + 2, th + 2); return; }
  if (side) { blob(cx - d * (tw / 2 + 2), ty - 2, 7, th + 1); return; }
  blob(tx0 + tw - 1, ty - 4, 8, th);
});

// ---------- cosméticos ----------
const NVC = { src: L2('Pase de Batalla 2 · Invierno', 'Battle Pass 2 · Winter') };
const NV_COS = [
  // cabeza
  ['c_nv_gorro_noel', 'Gorro de Papá Noel', 'Santa Hat', 'head', () => ({ k: 'nv_santa', m: NVP.rojo, cover: 'hat' })],
  ['c_nv_gorro_mama', 'Gorro de Mamá Noel', 'Mrs. Claus Hat', 'head', () => ({ k: 'nv_santa', m: NVP.rosa, holly: 1, cover: 'hat' })],
  ['c_nv_gorro_elfo', 'Gorro de Elfo', 'Elf Hat', 'head', () => ({ k: 'nv_elfo', m: NVP.verde, band: NVP.rojo, bell: 1, cover: 'hat' })],
  ['c_nv_gorro_elfa', 'Gorro de Elfa', 'Elf Girl Hat', 'head', () => ({ k: 'nv_elfo', m: NVP.rojo, band: NVP.verde, bell: 1, holly: 1, cover: 'hat' })],
  ['c_nv_astas', 'Diadema de Reno', 'Reindeer Antlers', 'head', () => ({ k: 'nv_reno', m: NVP.marron })],
  ['c_nv_gorro_lana', 'Gorro de Lana Nevado', 'Snowy Beanie', 'head', () => ({ k: 'nv_beanie', m: NVP.azul, s: NVW, cover: 'hat' })],
  ['c_nv_orejeras', 'Orejeras de Nieve', 'Snow Earmuffs', 'head', () => ({ k: 'nv_muffs', m: NVP.rosa })],
  ['c_nv_corona_acebo', 'Corona de Acebo', 'Holly Wreath', 'head', () => ({ k: 'nv_holly' })],
  ['c_nv_tiara_copo', 'Tiara Copo de Nieve', 'Snowflake Tiara', 'head', () => ({ k: 'nv_flake' })],
  ['c_cr_aureola', 'Aureola Carmesí', 'Crimson Halo', 'head', () => ({ k: 'nv_crimhalo', m: NVP.carmesi })],
  // torso
  ['c_nv_traje_noel', 'Traje de Papá Noel', 'Santa Suit', 'body', () => ({ k: 'coat', m: NVP.rojo, s: NVW, nvd: ['fur_hem', 'fur_mid', 'belt'] })],
  ['c_nv_vestido_noel', 'Vestido de Mamá Noel', 'Mrs. Claus Dress', 'body', () => ({ k: 'dress', m: NVP.rojo, s: NVW, nvd: ['fur_hem', 'fur_top', 'belt'] })],
  ['c_nv_tunica_elfo', 'Túnica de Elfo', 'Elf Tunic', 'body', () => ({ k: 'tunic', m: NVP.verde, s: NVP.rojo, nvd: ['hemchk', 'belt', 'buttons'] })],
  ['c_nv_vestido_elfa', 'Vestido de Elfa', 'Elf Dress', 'body', () => ({ k: 'dress', m: NVP.verde, s: NVP.rojo, nvd: ['hemchk', 'fur_top', 'belt'] })],
  ['c_nv_jersey_reno', 'Jersey de Reno', 'Reindeer Sweater', 'body', () => ({ k: 'sweater', m: NVP.rojo, s: NVW, cuff: NVW, band: NVW, r: NVW, nvd: ['dots'] })],
  ['c_nv_jersey_arbol', 'Jersey del Árbol', 'Tree Sweater', 'body', () => ({ k: 'sweater', m: NVP.verdeOsc, s: NVP.oro, cuff: NVP.rojo, band: NVP.rojo, r: NVP.oro, nvd: ['tree'] })],
  ['c_nv_abrigo_nieve', 'Abrigo de Nieve', 'Snow Coat', 'body', () => ({ k: 'coat', m: NVP.azul, s: NVW, nvd: ['fur_top', 'fur_hem', 'buttons'] })],
  ['c_nv_reno_traje', 'Traje de Reno', 'Reindeer Suit', 'body', () => ({ k: 'coat', m: NVP.marron, s: NVP.beige, nvd: ['belly', 'fur_top'] })],
  ['c_nv_vestido_hielo', 'Vestido de Hada de Hielo', 'Ice Fairy Dress', 'body', () => ({ k: 'dress', m: NVP.hielo, s: NVW, nvd: ['dots', 'fur_hem'] })],
  ['c_cr_tunica', 'Túnica Carmesí', 'Crimson Robe', 'body', () => ({ k: 'robe', m: NVP.vino, s: NVP.carmesi, nvd: ['trim', 'rune'] })],
  // piernas
  ['c_nv_pantalon_noel', 'Pantalón de Papá Noel', 'Santa Trousers', 'legs', () => ({ k: 'pants', m: NVP.rojo, s: NVW, nvd: ['fur_hem'] })],
  ['c_nv_mallas_elfo', 'Mallas de Elfo a Rayas', 'Striped Elf Tights', 'legs', () => ({ k: 'pants', m: NVP.rojo, s: NVW, nvd: ['stripes'] })],
  ['c_nv_falda_noel', 'Falda de Mamá Noel', 'Mrs. Claus Skirt', 'legs', () => ({ k: 'skirt', m: NVP.rojo, s: NVW, nvd: ['fur_hem'] })],
  ['c_nv_falda_elfa', 'Falda de Elfa', 'Elf Skirt', 'legs', () => ({ k: 'skirt', m: NVP.verde, s: NVP.rojo, nvd: ['hemchk'] })],
  ['c_nv_pantalon_reno', 'Pantalón de Reno', 'Reindeer Trousers', 'legs', () => ({ k: 'pants', m: NVP.marron, s: NVP.beige, nvd: ['fur_hem'] })],
  ['c_cr_pantalon', 'Calzas Carmesí', 'Crimson Leggings', 'legs', () => ({ k: 'pants', m: NVP.sombra, s: NVP.carmesi, nvd: ['trim'] })],
  // pies
  ['c_nv_botas_noel', 'Botas de Papá Noel', 'Santa Boots', 'feet', () => ({ k: 'boots', m: NVP.negro, s: NVW, nvd: ['fur_top'] })],
  ['c_nv_zapatos_elfo', 'Zapatos de Elfo', 'Elf Shoes', 'feet', () => ({ k: FITK.feet.of_curlshoes ? 'of_curlshoes' : 'shoes', m: NVP.verde, s: NVP.oro })],
  ['c_nv_botas_nieve', 'Botas de Nieve', 'Snow Boots', 'feet', () => ({ k: 'boots', m: NVP.azul, s: NVW, nvd: ['fur_top'] })],
  ['c_nv_pezunas', 'Botas Pezuña de Reno', 'Reindeer Hoof Boots', 'feet', () => ({ k: 'boots', m: NVP.marron, s: NVP.negro, nvd: ['hemchk'] })],
  ['c_cr_botas', 'Botas Carmesí', 'Crimson Boots', 'feet', () => ({ k: 'boots', m: NVP.vino, s: NVP.oro, nvd: ['fur_top'] })],
  // espalda
  ['c_nv_saco', 'Saco de Regalos', 'Gift Sack', 'back', () => ({ k: 'nv_sack', m: NVP.rojo })],
  ['c_nv_capa_copos', 'Capa de Copos', 'Snowflake Cape', 'back', () => ({ k: 'cape', o: NVP.azul, i: NVP.hielo, tr: NVW, emb: NVW })],
  ['c_nv_capa_noel', 'Capa de Mamá Noel', 'Mrs. Claus Cape', 'back', () => ({ k: 'cape', o: NVP.rojo, i: NVP.vino, tr: NVW })],
  ['c_nv_alas_hielo', 'Alas de Escarcha', 'Frost Wings', 'back', () => ({ k: 'wings', o: NVP.hielo })],
  ['c_cr_alas', 'Alas Demoníacas Carmesí', 'Crimson Demon Wings', 'back', () => ({ k: 'wings', o: NVP.carmesi, demon: 1 })],
];
for (const [id, es, en, slot, vis] of NV_COS) cosm(id, L2(es, en), slot, vis, NVC);
// igual que los demás vestidos y túnicas: en Titán y Compacto de lado la mano queda delante del torso
if (typeof FIT_OK_NEW !== 'undefined') for (const id of ['c_nv_vestido_noel', 'c_nv_vestido_elfa', 'c_nv_vestido_hielo', 'c_nv_tunica_elfo']) { FIT_OK_NEW[id + '|m5'] = 1; FIT_OK_NEW[id + '|m8'] = 1; }

// ---------- bailes nuevos (32 fotogramas, brazos con codo) ----------
function nvDancePose(key, f, dir, L) {
  const ps = danceShopPose('_', f, dir, L), t = (f % 32) / 32 * Math.PI * 2, s = Math.sin(t), c = Math.cos(t), s2 = Math.sin(t * 2), side = dir === 'left' || dir === 'right';
  if (key === 'villancico') { const up = f >= 16, u = up ? Math.min(1, (f - 16) / 4) : Math.max(0, 1 - f / 4) * 0;
    if (!up) { ps.lax = 2; ps.rax = -2; ps.lay = -4 + s2 * 0.5; ps.ray = -4 + s2 * 0.5; } else { ps.lax = -4 + s * 2; ps.rax = 4 + s * 2; ps.lay = -10 - u * 3; ps.ray = -10 - u * 3; }
    ps.lean = s; ps.bob = -Math.max(0, s2) * 0.8; ps.lfx = s * 1.2; ps.rfx = s * 1.2; }
  if (key === 'campanas') { const sh = Math.sin(t * 8) * 1.2, a = s > 0;
    ps.lax = a ? -3 + sh : -1; ps.lay = a ? -13 : -1 - Math.abs(s) * 2; ps.rax = a ? 1 : 3 + sh; ps.ray = a ? -1 - Math.abs(s) * 2 : -13;
    ps.lfy = -Math.max(0, s2) * 2; ps.rfy = -Math.max(0, -s2) * 2; ps.bob = -Math.abs(s2) * 0.8; ps.lean = a ? -1 : 1; }
  if (key === 'reno') { ps.lax = -3; ps.rax = 3; ps.lay = -14; ps.ray = -14; ps.elbowL = -1; ps.elbowR = 1; ps.jump = Math.max(0, s2) * 2; ps.lfx = -Math.max(0, s2); ps.rfx = Math.max(0, s2); ps.lean = s * 0.8; }
  if (key === 'patinaje') { ps.lax = -6; ps.rax = 6; ps.lay = -5 + s * 2.5; ps.ray = -5 - s * 2.5; ps.lean = s * 1.5; ps.lfx = s * 3; ps.rfx = -s * 3; ps.lfy = -Math.max(0, c) * 2; ps.rfy = -Math.max(0, -c) * 2; ps.bob = -Math.abs(s2) * 0.6; }
  if (key === 'bola') { const ph = f % 32;
    if (ph < 10) { ps.crouch = 3; ps.lax = 1; ps.rax = -1; ps.lay = 2; ps.ray = 2; ps.lean = 1; }
    else if (ph < 18) { const k = (ph - 10) / 8; ps.crouch = 3 * (1 - k); ps.lax = -3; ps.lay = -4; ps.rax = 4 + k; ps.ray = -6 - k * 8; ps.lean = -k; }
    else if (ph < 24) { const k = (ph - 18) / 6; ps.lax = -4; ps.lay = -3; ps.rax = 5 - k * 7; ps.ray = -14 + k * 9; ps.lean = k * 2; ps.rfx = k * 2; }
    else { ps.lax = -2; ps.lay = -2; ps.rax = -1; ps.ray = -3; ps.lean = 1; ps.bob = -Math.max(0, s2); } }
  if (key === 'estrella') { const u = (1 - c) / 2;
    ps.lax = -2 - 5 * u; ps.lay = -1 - 13 * u; ps.rax = 2 + 5 * u; ps.ray = -1 - 13 * u; ps.jump = u * 2.5; ps.lfx = -2 * u; ps.rfx = 2 * u; ps.crouch = (1 - u) * Math.max(0, s2) * 1.5; }
  if (side) { ps.lax *= 0.65; ps.rax *= 0.65; }
  return ps;
}
const NV_DANCES = { villancico: ['Villancico', 'Carol'], campanas: ['Campanas', 'Jingle Bells'], reno: ['Salto de Reno', 'Reindeer Hop'], patinaje: ['Patinaje sobre Hielo', 'Ice Skating'], bola: ['Bola de Nieve', 'Snowball'], estrella: ['Estrella Fugaz', 'Shooting Star'] };
for (const k in NV_DANCES) { DANCES[k] = { n: L2(NV_DANCES[k][0], NV_DANCES[k][1]), frames: 32, fps: 12.5, pose: (ps, f, dir, L) => Object.assign(ps, nvDancePose(k, f, dir, L)) }; ANIMS['dz_' + k] = [0, 32]; }
const nvDanceOk = e => e && e.anim === 'dance' && (e.type === 'player' || e.type === 'remote') && typeof e.dk === 'string' && Object.prototype.hasOwnProperty.call(NV_DANCES, e.dk);
hookAround('animN', (next, e, a) => a === 'dance' && nvDanceOk(e) ? 32 : next(e, a));
hookAround('stepAnim', (next, e, dt, fps) => next(e, dt, nvDanceOk(e) ? 12.5 : fps));

// ---------- efectos de arma ----------
const WFX = {
  carmesi: { n: L2('Medialunas Carmesí', 'Crimson Crescents'), c: ['#3a0408', '#8a0a14', '#e01828', '#ff7a6a', '#fff0e0'], pc: ['#ff3a2a', '#ffb070', '#8a0a14'], n2: 3 },
  escarcha: { n: L2('Filo de Escarcha', 'Frost Edge'), c: ['#0a2a4a', '#2a6aa8', '#6ac8ff', '#c8f0ff', '#ffffff'], pc: ['#ffffff', '#c8f0ff', '#6ac8ff'], n2: 2 },
  caramelo: { n: L2('Bastón de Caramelo', 'Candy Cane'), c: ['#5a0a10', '#c81828', '#ffffff', '#ffd0d8', '#ffffff'], pc: ['#ff4050', '#ffffff'], n2: 2, stripe: 1 },
  luces: { n: L2('Luces Navideñas', 'Christmas Lights'), c: ['#0a2a10', '#1e6a2a', '#3aa04a', '#a0f0a0', '#ffffff'], pc: ['#ff4040', '#40e040', '#ffd040', '#40a0ff', '#ff60c0'], n2: 2, bulbs: 1 },
  estrella: { n: L2('Estela de Estrella', 'Star Trail'), c: ['#4a3000', '#b08020', '#ffd040', '#fff0a0', '#ffffff'], pc: ['#ffd040', '#fff0a0', '#ffffff'], n2: 2 },
  aurora: { n: L2('Aurora Boreal', 'Northern Lights'), c: ['#04303a', '#10a080', '#40f0c0', '#c080ff', '#ffffff'], pc: ['#40f0c0', '#c080ff', '#80c0ff'], n2: 3 },
  sombra: { n: L2('Tajo Sombrío', 'Shadow Cut'), c: ['#0a0414', '#2a0a4a', '#7a2ad0', '#c080ff', '#f0d0ff'], pc: ['#7a2ad0', '#2a0a4a', '#c080ff'], n2: 3 },
};
const WFX_SRC = L2('Pase de Batalla 2 · Invierno', 'Battle Pass 2 · Winter');
function wfxGive(k, silent) { const P = G.P; if (!P || !WFX[k]) return false; P.wfxOwn = Array.isArray(P.wfxOwn) ? P.wfxOwn : []; if (P.wfxOwn.includes(k)) return false; P.wfxOwn.push(k); if (!silent) toast('✨ ' + L2('Efecto de arma: ', 'Weapon effect: ') + WFX[k].n, 'quest', 5); markDirty(true); return true; }
function wfxSet(k) { const P = G.P; P.wfx = k && WFX[k] && (P.wfxOwn || []).includes(k) ? k : null; markDirty(true); netPresence(true); }
function wfxSpawn(e, ang, k) { const D = WFX[k]; if (!D) return; addFx({ type: 'wfx', k, x: e.x, y: e.y - 10, ang, dur: 0.34, r: 22 });
  for (let i = 0; i < 6; i++) { const a = ang + (Math.random() - 0.5) * 1.6, sp = 30 + Math.random() * 40; part(e.x + Math.cos(a) * 16, e.y - 4 + Math.sin(a) * 10, { z: 8 + Math.random() * 6, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6, vz: 10 + Math.random() * 20, g: 20, life: 0.5 + Math.random() * 0.3, c: D.pc[i % D.pc.length], s: D.bulbs ? 2 : 1 }); } }
const WFX_CTX = ctx;
// medialunas (se dibujan con el resto de efectos, no en el sprite)
function wfxDraw(f, cx, cy, g) {
  const ctx = g || WFX_CTX; const D = WFX[f.k]; if (!D) return; const x = f.x - cx, y = f.y - cy, k = f.t / f.dur, c = D.c;
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(1, 0.72);
  for (let i = 0; i < D.n2; i++) {
    const dl = i * 0.16, kk = clamp((k - dl) / (1 - dl), 0, 1); if (kk <= 0) continue;
    const al = 1 - kk, sw = Math.min(1, kk * 3.2), arc = 2.3, a0 = f.ang - arc / 2 + (i % 2 ? 0.25 : -0.1), a1 = a0 + arc * sw, r = f.r * (1 + i * 0.22) + kk * 5, off = r * 0.34;
    const ox = Math.cos(f.ang) * off, oy = Math.sin(f.ang) * off;
    const cres = (R, R2) => { ctx.beginPath(); ctx.arc(0, 0, R, a0, a1); ctx.arc(-ox, -oy, R2, a1, a0, true); ctx.closePath(); };
    ctx.globalAlpha = al * 0.55; ctx.fillStyle = c[1]; cres(r + 2, r * 0.9); ctx.fill();
    ctx.globalAlpha = al * 0.9; ctx.fillStyle = c[2]; cres(r, r * 0.92); ctx.fill();
    ctx.globalAlpha = al; ctx.lineCap = 'round';
    if (D.stripe) { ctx.lineWidth = 3; ctx.setLineDash([3, 3]); ctx.strokeStyle = '#c81828'; ctx.beginPath(); ctx.arc(0, 0, r - 1, a0, a1); ctx.stroke(); ctx.setLineDash([]); }
    ctx.strokeStyle = c[4]; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(0, 0, r, a0 + (a1 - a0) * 0.15, a1); ctx.stroke();
    if (D.bulbs) for (let j = 0; j < 6; j++) { const a = a0 + (a1 - a0) * (j + 0.5) / 6; ctx.fillStyle = D.pc[j % D.pc.length]; ctx.fillRect(Math.round(Math.cos(a) * r) - 1, Math.round(Math.sin(a) * r) - 1, 3, 3); }
  }
  ctx.restore(); ctx.globalAlpha = 1;
}
hookBefore('drawFx', (f, cx, cy) => { if (f && f.type === 'wfx') { wfxDraw(f, cx, cy, WFX_CTX); return HOOK_SKIP; } });
function wfxAng(e) { const t = e.target; if (t && !t.dying && t.map === e.map && Math.hypot(t.x - e.x, t.y - e.y) < 200) return Math.atan2(t.y - e.y, t.x - e.x); const v = DIRV[e.dir] || [0, 1]; return Math.atan2(v[1], v[0]); }
hookAfter('basicAttack', () => { const P = G.P; if (!P || !P.wfx || !WFX[P.wfx] || P.anim !== 'atk' || P.af !== 0 || P.at > 0.001 || (P._wfxT && G.t - P._wfxT < 0.1)) return; P._wfxT = G.t; wfxSpawn(P, wfxAng(P), P.wfx); });
function wfxSparkle(e, k, rate, dt) { const D = WFX[k]; if (!D || Math.random() > dt * rate) return; const hx = e.dir === 'left' ? -7 : e.dir === 'right' ? 7 : e.dir === 'up' ? -6 : 7;
  part(e.x + hx + (Math.random() - 0.5) * 6, e.y + 1, { z: 8 + Math.random() * 8, vz: 8 + Math.random() * 8, vx: (Math.random() - 0.5) * 6, life: 0.6 + Math.random() * 0.4, c: D.pc[(Math.random() * D.pc.length) | 0], s: 1 }); }
hookAfter('updatePlayer', (r, dt) => { const P = G.P; if (P && P.wfx && WFX[P.wfx] && !P.dead && !P.ghost && !P.riding && P.anim !== 'dance') wfxSparkle(P, P.wfx, 2.2, dt || 0.016); });
hookAfter('updateRemotes', (r, dt) => { const P = G.P; if (!P || !G.remote) return; for (const e of G.remote.values()) { if (!e.wfx || e.map !== P.map) { e._wfxA = e.anim; continue; }
  if (e.anim === 'atk' && e._wfxA !== 'atk') wfxSpawn(e, wfxAng(e), e.wfx); e._wfxA = e.anim; if (e.anim !== 'dance' && !e.rd) wfxSparkle(e, e.wfx, 1.4, dt || 0.016); } });
hookAfter('socialPresence', (r, o) => { const P = G.P; if (P && P.wfx && WFX[P.wfx]) o.wf = P.wfx; });
hookAfter('socialRecv', (x, r, pr) => { r.wfx = typeof pr.wf === 'string' && Object.prototype.hasOwnProperty.call(WFX, pr.wf) ? pr.wf : null; });
function wfxIcon(k, size) { const D = WFX[k], c = D.c; return `<span class="w30fx" style="width:${size}px;height:${size}px;background:radial-gradient(circle at 35% 40%,${c[4]} 0,${c[2]} 30%,${c[1]} 60%,transparent 72%)"></span>`; }

// ---------- monturas navideñas: reno de nariz roja y trineo volador (recompensas finales del pase 2) ----------
SAVEKEYS.push('nvEmo');
const NV_PLAY = typeof PLAY_EDITION !== 'undefined' && PLAY_EDITION;
MOUNTS.nv_reno = { n: NV_PLAY ? L2('Reno Farolito', 'Little Lantern Reindeer') : L2('Rodolfo, el reno', 'Rodolfo the Reindeer'), sp: 2.0, fly: 1, nv: 'reno', pass2: 1, col: ['#3a2010', '#6a3e1e', '#9a6232', '#c8925a'], mane: '#e8d8b8' };
MOUNTS.nv_trineo = { n: L2('Trineo Volador', 'Flying Sleigh'), sp: 2.25, fly: 1, nv: 'trineo', pass2: 1, col: ['#3a2010', '#6a3e1e', '#9a6232', '#c8925a'], mane: '#e8d8b8' };
const NVM = { b: ['#3a2010', '#6a3e1e', '#9a6232', '#c8925a'].map(h => C(h)), be: C('#e8d0a8'), an: C('#d8c0a0'), anD: C('#8a6a4a'), nose: C('#ff2a2a'), noseH: C('#ffb0a0'), eye: C('#0a0a10'),
  red: NVP.rojo, gold: NVP.oro, sack: NVR('#8a5a2a') };
// reno mirando a la izquierda (x0 = desplazamiento, s = escala del cuerpo)
function nvReindeerSide(p, x0, y0, f, big) {
  const B = NVM.b, sc = big ? 1 : 0.72, leg = [0, 2, 0, -2][f % 4], L = (x, y) => [x0 + x * sc, y0 + y * sc];
  const [bx, by] = L(20, 16); p.ball(bx, by, 13 * sc, 6 * sc, [B[0], B[1], B[2], B[2]]); const [ux, uy] = L(20, 19); p.ball(ux, uy, 8 * sc, 2.4 * sc, [NVM.be, NVM.be, NVM.be, NVM.be]);
  for (const [x, o] of [[10, leg], [14, -leg], [26, -leg], [30, leg]]) { const [lx, ly] = L(x + o * 0.4, 20); p.rect(Math.round(lx), Math.round(ly), 2, Math.round(9 * sc), B[1]); p.rect(Math.round(lx), Math.round(ly + 8 * sc), 2, 2, B[0]); }
  const [n0x, n0y] = L(9, 12), [n1x, n1y] = L(5, 4), [n2x, n2y] = L(2, 6), [n3x, n3y] = L(7, 15); p.poly([[n0x, n0y], [n1x, n1y], [n2x, n2y], [n3x, n3y]], B[2]);
  const [hx, hy] = L(3, 6); p.ball(hx, hy, 4.4 * sc + 0.6, 3.4 * sc + 0.4, [B[1], B[2], B[2], B[3]]);
  const [ex, ey] = L(2, 5); p.set(Math.round(ex), Math.round(ey), NVM.eye);
  const [nx, ny] = L(-1, 7); p.ball(nx, ny, 1.6, 1.4, [NVM.nose, NVM.nose, NVM.nose, NVM.noseH]);
  // astas
  const [ax, ay] = L(5, 2); const a = Math.round(ax), b = Math.round(ay);
  for (let i = 0; i < 5; i++) p.set(a + Math.round(i * 0.4), b - i, NVM.an); p.set(a + 2, b - 4, NVM.an); p.set(a + 3, b - 5, NVM.an); p.set(a - 1, b - 3, NVM.an); p.set(a - 2, b - 4, NVM.an); p.set(a + 1, b - 2, NVM.anD);
  // collar rojo con cascabeles
  const [cx, cy] = L(8, 11); p.line(Math.round(cx) - 1, Math.round(cy) - 2, Math.round(cx) + 2, Math.round(cy) + 3, NVM.red[2]); p.set(Math.round(cx) + 1, Math.round(cy) + 2, NVM.gold[4]); p.set(Math.round(cx), Math.round(cy) + 1, NVM.gold[3]);
  const [tx, ty] = L(33, 12); p.rect(Math.round(tx), Math.round(ty), 2, 2, C('#f4f0e8'));
  return [bx, by];
}
function nvReindeerFront(p, cx, y0, f, up, big) {
  const B = NVM.b, sc = big ? 1 : 0.8, leg = [0, 1, 0, -1][f % 4];
  p.ball(cx, y0 + 10 * sc, 7 * sc, 8 * sc, [B[0], B[1], B[2], B[2]]); for (const [x, o] of [[-5, leg], [3, -leg]]) p.rect(Math.round(cx + x * sc), Math.round(y0 + 15 * sc), 2, Math.round(7 * sc + o), B[1]);
  if (!up) { p.ball(cx, y0 + 2 * sc, 4.5 * sc, 5 * sc, [B[1], B[2], B[2], B[3]]); p.set(Math.round(cx - 2), Math.round(y0 + 1 * sc), NVM.eye); p.set(Math.round(cx + 2), Math.round(y0 + 1 * sc), NVM.eye); p.ball(cx, y0 + 5 * sc, 1.6, 1.5, [NVM.nose, NVM.nose, NVM.nose, NVM.noseH]); p.hl(Math.round(cx - 4 * sc), Math.round(y0 + 8 * sc), Math.round(8 * sc), NVM.red[2]); p.set(Math.round(cx), Math.round(y0 + 9 * sc), NVM.gold[4]); }
  else p.rect(Math.round(cx) - 1, Math.round(y0 + 16 * sc), 2, 3, C('#f4f0e8'));
  for (const sg of [-1, 1]) { const a = Math.round(cx + sg * 3 * sc), b = Math.round(y0 - 2 * sc); for (let i = 0; i < 4; i++) p.set(a + sg * Math.round(i * 0.5), b - i, NVM.an); p.set(a + sg * 2, b - 4, NVM.an); p.set(a + sg * 3, b - 3, NVM.an); p.set(a - sg, b - 3, NVM.an); }
}
// 7.35: el jinete va sentado: la parte delantera de la montura (desde la fila «belt») se dibuja encima de sus piernas
// (drawEnt de 6u_arena.js usa s.foreground y s.rideZ). x0/x1 limitan las columnas (de lado, solo el trineo, no el reno).
function nvSeat(o, belt, rideZ, x0, x1) { const c = o.c, fg = mkCanvas(c.width, c.height), g = fg.getContext('2d'); x0 = x0 || 0; x1 = x1 == null ? c.width : x1;
  g.drawImage(c, x0, belt, x1 - x0, c.height - belt, x0, belt, x1 - x0, c.height - belt); o.foreground = fg; o.rideZ = rideZ; return o; }
hookAround('genMount', (next, k, dir, f) => {
  const D = MOUNTS[k]; if (!D || !D.nv) return next(k, dir, f);
  return spr('mntnv' + k + dir + f, () => {
    const side = dir === 'left' || dir === 'right', up = dir === 'up';
    if (D.nv === 'reno') {
      const p = new Pix(side ? 46 : 26, 36);
      if (side) { nvReindeerSide(p, 6, 10, f, true); p.rect(21, 19, 9, 2, NVM.red[2]); p.hl(21, 21, 9, NVM.gold[3]); p.set(25, 22, NVM.gold[4]); }
      else nvReindeerFront(p, 13, 8, f, up, true);
      p.outline(OUTL); const o = { c: p.canvas(), ax: side ? 26 : 13, ay: 33 };
      return side ? o : nvSeat(o, up ? 14 : 10, 9); // de frente/espalda la cabeza o la grupa del reno tapan las piernas
    }
    // trineo
    if (side) {
      const p = new Pix(66, 40), R = NVM.red, G1 = NVM.gold, bob = f % 2;
      nvReindeerSide(p, 0, 14 + bob, f, false);
      p.line(20, 22 + bob, 33, 25, G1[2]); p.line(20, 24 + bob, 33, 27, G1[1]);
      // saco de regalos atrás
      p.ball(57, 13, 6, 6, NVM.sack); p.rect(55, 6, 4, 2, G1[3]); p.rect(51, 9, 4, 4, NVP.verde[3]); p.hl(51, 11, 4, G1[4]); p.rect(60, 8, 3, 3, NVP.azul[3]);
      // cuerpo del trineo
      for (let y = 18; y <= 32; y++) { const t = (y - 18) / 14, x0 = Math.round(34 - Math.sin(t * Math.PI) * 4 + (y > 28 ? (y - 28) : 0)), x1 = 63 - (y < 21 ? 21 - y : 0); for (let x = x0; x <= x1; x++) p.set(x, y, x === x0 ? R[4] : x >= x1 - 1 ? R[1] : (y === 18 ? R[4] : (x + y) % 9 === 0 ? R[2] : R[3])); }
      p.hl(32, 18, 30, G1[4]); p.hl(34, 30, 28, G1[3]); for (let x = 40; x < 60; x += 6) p.set(x, 24, G1[4]);
      // patines dorados
      p.hl(30, 36, 34, G1[3]); p.hl(30, 37, 34, G1[1]); p.set(29, 35, G1[3]); p.set(28, 34, G1[3]); p.set(28, 33, G1[4]); p.set(29, 32, G1[3]); p.vl(38, 33, 3, G1[2]); p.vl(56, 33, 3, G1[2]);
      p.outline(OUTL); return nvSeat({ c: p.canvas(), ax: 46, ay: 35 }, 21, 3, 27);
    }
    const p = new Pix(36, 48), R = NVM.red, G1 = NVM.gold;
    if (up) { p.ball(18, 10, 7, 6, NVM.sack); p.rect(16, 3, 4, 2, G1[3]); p.rect(10, 8, 4, 4, NVP.verde[3]); p.rect(23, 7, 4, 4, NVP.azul[3]); }
    for (let y = 16; y <= 33; y++) for (let x = 3; x <= 32; x++) { if ((y < 18 && (x < 5 || x > 30))) continue; p.set(x, y, x === 3 ? R[4] : x === 32 ? R[1] : y === 16 ? R[4] : (x + y) % 9 === 0 ? R[2] : R[3]); }
    p.hl(3, 16, 30, G1[4]); p.hl(3, 31, 30, G1[3]); p.set(17, 23, G1[4]); p.set(18, 23, G1[4]); p.set(17, 24, G1[3]); p.set(18, 24, G1[3]);
    for (const x of [5, 29]) { p.vl(x, 34, 3, G1[2]); p.set(x, 37, G1[3]); }
    if (!up) nvReindeerFront(p, 18, 34, f, false, false);
    p.outline(OUTL); return nvSeat({ c: p.canvas(), ax: 18, ay: 33 }, 20, 3);
  });
});
// estela de chispas al volar
V33_TICKS.push(() => { const P = G.P; if (!P || !P.mount || !MOUNTS[P.mount] || !MOUNTS[P.mount].nv || !mountOf(P) || Math.random() > 0.45) return;
  const bk = P.dir === 'left' ? 18 : P.dir === 'right' ? -18 : 0, by = P.dir === 'up' ? 10 : P.dir === 'down' ? -6 : 0; part(P.x + bk + (Math.random() - 0.5) * 8, P.y + by, { z: 10 + Math.random() * 8, vz: -4, life: 0.8, c: ['#ffd040', '#ffffff', '#ff4040', '#7ae07a'][(Math.random() * 4) | 0], s: 1 }); });
function nvGiveMount(k) { const P = G.P; P.mounts = P.mounts || []; if (!MOUNTS[k] || P.mounts.includes(k)) return; P.mounts.push(k); P.lastMount = k; if (typeof mountBtn === 'function') mountBtn(); markDirty(true); }
// en el establo no se venden: se indica que son del pase
hookAfter('openModal', () => { document.querySelectorAll('#modal [data-egg]').forEach(b => { const D = MOUNTS[b.dataset.egg]; if (D && D.pass2) { const sp = document.createElement('span'); sp.className = 'hint'; sp.textContent = (G.P.mounts || []).includes(b.dataset.egg) ? L2('Tuyo', 'Yours') : L2('Pase de Batalla 2', 'Battle Pass 2'); b.replaceWith(sp); } }); });
function nvMountImg(k) { try { const s = genMount(k, 'left', 0); return `<img class="p2mt" src="${s.c.toDataURL()}" alt="">`; } catch (e) { errOnce('nvmt', e); return iconHTML(['star', '#ffd040'], 30); } }

// ---------- gestos navideños (con efectos; los ven los demás en línea) ----------
const NV_EMO = {
  regalos: { n: L2('Lanzar regalos', 'Throw gifts'), a: 'cheer', t: 2.2, ic: '🎁' },
  nevada: { n: L2('Nevada mágica', 'Magic snowfall'), a: 'wave', t: 2.8, ic: '❄' },
  arbol: { n: L2('Árbol de luces', 'Tree of lights'), a: 'cheer', t: 3, ic: '🎄' },
  muerdago: { n: L2('Muérdago', 'Mistletoe'), a: 'cheer', t: 2.6, ic: '💋' },
  fuegos: { n: L2('Luces de fiesta', 'Party lights'), a: 'cheer', t: 2.4, ic: '✨' },
};
function nvEmoGive(k) { const P = G.P; if (!NV_EMO[k]) return; P.nvEmo = Array.isArray(P.nvEmo) ? P.nvEmo : []; if (!P.nvEmo.includes(k)) P.nvEmo.push(k); markDirty(true); }
function nvEmoFx(e, k) { const D = NV_EMO[k]; if (!D) return; addFx({ type: 'nvemo', k, x: e.x, y: e.y, dur: D.t, seed: Math.random() * 9 }); if (k === 'regalos') sfx('coin'); else if (k === 'fuegos') sfx('cast'); }
function nvEmoDo(k) { const P = G.P; if (!P || P.dead || P.job || P.fishing || !(P.nvEmo || []).includes(k) || !NV_EMO[k]) return; doEmote(NV_EMO[k].a); P.emoteT = NV_EMO[k].t; P._neSeq = (P._neSeq || 0) + 1; P._neK = k; nvEmoFx(P, k); netPresence(true); }
function nvGift(c, x, y, col, rib) { c.fillStyle = col; c.fillRect(Math.round(x) - 3, Math.round(y) - 3, 6, 5); c.fillStyle = rib; c.fillRect(Math.round(x) - 1, Math.round(y) - 3, 2, 5); c.fillRect(Math.round(x) - 3, Math.round(y) - 1, 6, 1); c.fillRect(Math.round(x) - 2, Math.round(y) - 5, 2, 2); c.fillRect(Math.round(x), Math.round(y) - 5, 2, 2); }
function nvEmoDraw(f, cx, cy) {
  const c = WFX_CTX, x = Math.round(f.x - cx), y = Math.round(f.y - cy), T = f.t, k = T / f.dur;
  c.save(); c.globalAlpha = k > 0.85 ? (1 - k) / 0.15 : 1;
  if (f.k === 'regalos') { const cols = [['#d81828', '#ffd040'], ['#1e8a3a', '#ffffff'], ['#2a5aa8', '#ffd040'], ['#e05a8a', '#ffffff'], ['#e8b830', '#d81828']]; f.pop = f.pop || [];
    for (let i = 0; i < 5; i++) { const t0 = i * 0.18, u = clamp((T - t0) / 0.9, 0, 1); if (T < t0) continue; const a = -Math.PI / 2 + (i - 2) * 0.55 + Math.sin(f.seed + i) * 0.1, dist = 44 * u, gx = x + Math.cos(a) * dist * 1.1, gy = y + Math.sin(a + Math.PI / 2) * 6 * u - 18 - Math.sin(u * Math.PI) * 30 + u * 18;
      if (u < 1) nvGift(c, gx, gy, cols[i][0], cols[i][1]); else if (!f.pop[i]) { f.pop[i] = 1; burst(f.x + Math.cos(a) * 48, f.y, 10, { sp: 40, up: 50, g: 80, life: 0.9, c: [cols[i][0], cols[i][1], '#ffffff'] }); } } }
  else if (f.k === 'nevada') { c.fillStyle = 'rgba(240,248,255,0.85)'; for (const [dx, r] of [[-8, 6], [0, 8], [9, 6]]) { c.beginPath(); c.ellipse(x + dx, y - 52, r, r * 0.6, 0, 0, 7); c.fill(); }
    if (Math.random() < 0.7) part(f.x + (Math.random() - 0.5) * 50, f.y + (Math.random() - 0.5) * 16, { z: 44, vz: -18, g: 0, vx: (Math.random() - 0.5) * 8, life: 2, c: Math.random() < 0.5 ? '#ffffff' : '#c8f0ff', s: Math.random() < 0.3 ? 2 : 1 }); }
  else if (f.k === 'arbol') { const g = Math.min(1, T / 0.5), tx = x + 18, base = y; const h = Math.round(30 * g);
    c.fillStyle = '#6a3e1e'; c.fillRect(tx - 1, base - 4, 3, 4); for (let i = 0; i < 3; i++) { const w = (12 - i * 3) * g, yy = base - 4 - i * h / 3.4; c.fillStyle = i % 2 ? '#1e8a3a' : '#145c2a'; c.beginPath(); c.moveTo(tx - w, yy); c.lineTo(tx + w + 1, yy); c.lineTo(tx + 0.5, yy - h / 2.4); c.closePath(); c.fill(); }
    const L = ['#ff4040', '#ffd040', '#40a0ff', '#ff60c0', '#7ae07a']; for (let i = 0; i < 9; i++) { const yy = base - 6 - (i * 3) * g, xx = tx + Math.round(Math.sin(i * 2.3 + f.seed) * (10 - i) * g * 0.8); if (((T * 6 + i) | 0) % 2) { c.fillStyle = L[i % 5]; c.fillRect(xx, yy, 2, 2); } }
    c.fillStyle = '#ffd040'; const sy = base - 4 - h - 1; c.fillRect(tx - 1, sy - 1, 3, 3); c.fillRect(tx, sy - 3, 1, 7); c.fillRect(tx - 3, sy, 7, 1); }
  else if (f.k === 'muerdago') { const yy = y - 54 + Math.sin(T * 4) * 1.5; c.fillStyle = '#1e8a3a'; c.beginPath(); c.ellipse(x - 4, yy, 4, 2, -0.5, 0, 7); c.fill(); c.beginPath(); c.ellipse(x + 4, yy, 4, 2, 0.5, 0, 7); c.fill(); c.fillStyle = '#d81828'; c.fillRect(x - 1, yy - 1, 2, 2); c.fillRect(x + 1, yy + 1, 2, 2); c.fillStyle = '#e8b830'; c.fillRect(x, yy - 6, 1, 5);
    if (Math.random() < 0.18) burst(f.x + (Math.random() - 0.5) * 10, f.y - 34, 1, { sp: 10, up: 30, g: -20, life: 1.1, c: ['#ff5a8a', '#ffb0c8', '#d81828'] }); }
  else if (f.k === 'fuegos') { const cols = ['#ff4040', '#7ae07a', '#ffd040', '#40a0ff', '#ff60c0']; f.b = f.b || [];
    for (let i = 0; i < 4; i++) { const t0 = i * 0.45, u = (T - t0) / 0.7; if (u < 0 || u > 1) continue; const bx = x + Math.sin(f.seed + i * 2.1) * 26, by = y - 50 - (i % 2) * 10, r = 4 + u * 16; if (!f.b[i]) { f.b[i] = 1; sfx('ui'); }
      c.globalAlpha = 1 - u; for (let j = 0; j < 10; j++) { const a = j / 10 * Math.PI * 2 + i; c.fillStyle = cols[(i + j) % 5]; c.fillRect(Math.round(bx + Math.cos(a) * r), Math.round(by + Math.sin(a) * r * 0.8), 2, 2); } c.globalAlpha = 1; } }
  c.restore();
}
hookBefore('drawFx', (f, cx, cy) => { if (f && f.type === 'nvemo') { nvEmoDraw(f, cx, cy); return HOOK_SKIP; } });
hookAfter('socialPresence', (r, o) => { const P = G.P; if (P && P._neSeq && NV_EMO[P._neK]) o.ne = [P._neK, P._neSeq]; });
hookAfter('socialRecv', (x, r, pr) => { const a = pr.ne; if (!Array.isArray(a) || !Object.prototype.hasOwnProperty.call(NV_EMO, a[0])) return; const sq = +a[1] || 0; if (r._neSeq === undefined) { r._neSeq = sq; return; } if (sq !== r._neSeq) { r._neSeq = sq; if (G.P && r.map === G.P.map) nvEmoFx(r, a[0]); } });
hookAfter('emoPopHTML', h => { const P = G.P, own = (P && P.nvEmo || []).filter(k => NV_EMO[k]); if (!own.length) return h + `<b>❄ ${L2('Gestos navideños', 'Christmas gestures')}</b><small>${L2('Se consiguen en el Pase de Batalla 2.', 'Get them in Battle Pass 2.')}</small>`;
  return h + `<b>❄ ${L2('Gestos navideños', 'Christmas gestures')}</b><div class="emorow">${own.map(k => `<button class="btn sm" data-nve="${k}">${NV_EMO[k].ic} ${esc(NV_EMO[k].n)}</button>`).join('')}</div>`; });
hookAfter('toggleEmoPop', () => { const pop = document.getElementById('emoPop'); if (!pop || pop.hidden) return; pop.querySelectorAll('[data-nve]').forEach(b => b.onclick = () => { pop.hidden = true; nvEmoDo(b.dataset.nve); }); });
// los bailes navideños llevan su propio efecto
const NV_DFX = { villancico: ['#ffffff', '#c8f0ff'], campanas: ['#ffd040', '#fff0a0'], reno: ['#ff4040', '#ffd040'], patinaje: ['#c8f0ff', '#ffffff', '#8ad0f0'], bola: ['#ffffff', '#e8f0ff'], estrella: ['#ffd040', '#ffffff', '#ff60c0'] };
function nvDanceFx(e, dt) { const cols = NV_DFX[e.dk]; if (!cols || Math.random() > dt * 6) return; const snow = e.dk === 'villancico' || e.dk === 'patinaje' || e.dk === 'bola';
  part(e.x + (Math.random() - 0.5) * 30, e.y + (Math.random() - 0.5) * 8, snow ? { z: 40, vz: -14, g: 0, vx: (Math.random() - 0.5) * 6, life: 1.8, c: cols[(Math.random() * cols.length) | 0], s: 1 } : { z: 20 + Math.random() * 14, vz: 14, g: -6, life: 0.9, c: cols[(Math.random() * cols.length) | 0], s: Math.random() < 0.3 ? 2 : 1 }); }
hookAfter('updatePlayer', (r, dt) => { const P = G.P; if (P && P.anim === 'dance' && P.dk && NV_DFX[P.dk]) nvDanceFx(P, dt || 0.016); });
hookAfter('updateRemotes', (r, dt) => { const P = G.P; if (!P || !G.remote) return; for (const e of G.remote.values()) if (e.map === P.map && e.anim === 'dance' && e.dk && NV_DFX[e.dk]) nvDanceFx(e, dt || 0.016); });

// ---------- pase 2: recompensas ----------
const PASS2_LV = 60, PASS2_XP = 500;
const PR2 = [
  ['gold', 800], ['cos', 'c_nv_gorro_noel'], ['dance', 'villancico'], ['emo', 'nevada'], ['cos', 'c_nv_jersey_reno'], ['wfx', 'caramelo'], ['cos', 'c_nv_pantalon_noel'], ['gold', 2000], ['cos', 'c_nv_botas_noel'], ['cos', 'c_nv_traje_noel'],
  ['dance', 'campanas'], ['cos', 'c_nv_gorro_lana'], ['emo', 'arbol'], ['cos', 'c_nv_orejeras'], ['cos', 'c_nv_jersey_arbol'], ['wfx', 'luces'], ['cos', 'c_nv_gorro_elfo'], ['cos', 'c_nv_tunica_elfo'], ['cos', 'c_nv_mallas_elfo'], ['cos', 'c_nv_zapatos_elfo'],
  ['gold', 4000], ['dance', 'reno'], ['cos', 'c_nv_astas'], ['cos', 'c_nv_reno_traje'], ['cos', 'c_nv_pantalon_reno'], ['cos', 'c_nv_pezunas'], ['emo', 'muerdago'], ['wfx', 'escarcha'], ['cos', 'c_nv_gorro_elfa'], ['cos', 'c_nv_vestido_elfa'],
  ['cos', 'c_nv_falda_elfa'], ['gold', 8000], ['dance', 'patinaje'], ['cos', 'c_nv_abrigo_nieve'], ['cos', 'c_nv_botas_nieve'], ['cos', 'c_nv_capa_copos'], ['cos', 'c_nv_corona_acebo'], ['emo', 'fuegos'], ['cos', 'c_nv_gorro_mama'], ['cos', 'c_nv_vestido_noel'],
  ['cos', 'c_nv_falda_noel'], ['cos', 'c_nv_capa_noel'], ['wfx', 'estrella'], ['wfx', 'sombra'], ['dance', 'bola'], ['cos', 'c_nv_saco'], ['cos', 'c_nv_tiara_copo'], ['cos', 'c_nv_vestido_hielo'], ['cos', 'c_nv_alas_hielo'], ['wfx', 'aurora'],
  ['cos', 'c_cr_botas'], ['dance', 'estrella'], ['emo', 'regalos'], ['cos', 'c_cr_pantalon'], ['cos', 'c_cr_tunica'], ['cos', 'c_cr_alas'], ['cos', 'c_cr_aureola'], ['wfx', 'carmesi'], ['mnt', 'nv_reno'], ['mnt', 'nv_trineo'],
];
function pr2Name(r) { return r[0] === 'mnt' ? L2('Montura: ', 'Mount: ') + MOUNTS[r[1]].n : r[0] === 'emo' ? L2('Gesto: ', 'Gesture: ') + NV_EMO[r[1]].n : r[0] === 'item' && ITEMS[r[1]] ? ITEMS[r[1]].n + (r[2] > 1 ? ' ×' + r[2] : '') : r[0] === 'wfx' ? L2('Efecto de arma: ', 'Weapon effect: ') + WFX[r[1]].n : r[0] === 'dance' ? L2('Baile: ', 'Dance: ') + DANCES[r[1]].n : r[0] === 'gold' ? fmt(r[1]) + L2(' oro', ' gold') : prName(r); }
function pass2State() { const P = G.P; P.pass2 = P.pass2 && typeof P.pass2 === 'object' ? P.pass2 : { xp: 0, lv: 0 }; P.pass2.lv = clamp(P.pass2.lv | 0, 0, PASS2_LV); P.pass2.xp = Math.max(0, +P.pass2.xp || 0); return P.pass2; }
function grantPass2(lv) { const r = PR2[lv - 1], P = G.P; if (!r) return;
  if (r[0] === 'gold') P.gold += r[1]; else if (r[0] === 'dance') { danceCollection(P); if (!P.dances.includes(r[1])) P.dances.push(r[1]); } else if (r[0] === 'cos') giveCosmetic(r[1], true); else if (r[0] === 'wfx') wfxGive(r[1], true); else if (r[0] === 'mnt') nvGiveMount(r[1]); else if (r[0] === 'emo') nvEmoGive(r[1]); else if (ITEMS[r[1]]) giveItem(r[1], r[2] || 1, true);
  banner('❄ ' + L2('Pase 2 · nivel ', 'Pass 2 · level ') + lv, pr2Name(r)); sfx('level'); markDirty(true); }
function pass2Xp(n) { if (!G.P || passLocked(2)) return; const S = pass2State(); if (S.lv >= PASS2_LV) return; S.xp += n; while (S.lv < PASS2_LV && S.xp >= PASS2_XP) { S.xp -= PASS2_XP; S.lv++; grantPass2(S.lv); } if (S.lv >= PASS2_LV) S.xp = 0; uiDirty.hud = true; }
// los PB valen para los dos pases; acabada la temporada ya no suben
hookBefore('passXp', n => { if (!G.P) return; pass2Xp(n); if (passLocked(1)) return HOOK_SKIP; });
hookBefore('passEvent', () => { if (G.P && passLocked(1) && passLocked(2)) return HOOK_SKIP; });

// ---------- pase: pestañas Pase 1 / Pase 2 ----------
const P2UI = { tab: 2, sel: -1 };
function p2TabsHTML() {
  const a = [[1, '🌋', L2('Pase 1 · Volcán', 'Pass 1 · Volcano')], [2, '❄', L2('Pase 2 · Invierno', 'Pass 2 · Winter')]];
  return `<div class="p2tabs">${a.map(([k, ic, n]) => `<button class="p2tab ${P2UI.tab === k ? 'on' : ''}" data-p2t="${k}"><b>${ic}</b>${n}<small>${passLeftTxt(k)}</small></button>`).join('')}</div>`;
}
function p2Bind(B) { B.querySelectorAll('[data-p2t]').forEach(b => b.onclick = () => { P2UI.tab = +b.dataset.p2t; P2UI.sel = -1; sfx('ui'); renderPanel(); }); }
function p2Thumb(r) {
  if (r[0] === 'cos' && COSM[r[1]]) { const sl = COSM[r[1]].slot; return `<img class="p2im" data-sl="${sl}" data-th="${r[1]}" alt="">`; }
  if (r[0] === 'wfx') return wfxIcon(r[1], 34);
  if (r[0] === 'mnt') return nvMountImg(r[1]);
  if (r[0] === 'emo') return `<span class="p2emo">${NV_EMO[r[1]].ic}</span>`;
  return iconHTML(r[0] === 'dance' ? ['note', '#ff7ab0'] : prIcon(r), 30);
}
function p2Render(B) {
  const P = G.P, S = pass2State(), S1 = passState(), lock = passLocked(2), sel = P2UI.sel >= 0 ? PR2[P2UI.sel] : null;
  const ms = S1.ms.map(m => { const t = PM[m.i]; return `<div class="p2ms"><b>${esc(msText(m))}</b><small>${Math.min(m.p, t[2])}/${t[2]} · +${t[3]}${L2(' PB', ' BP')}</small><div class="bar xp"><i style="width:${(100 * Math.min(1, m.p / t[2])).toFixed(0)}%"></i></div></div>`; }).join('');
  const track = PR2.map((r, i) => { const lv = i + 1, got = S.lv >= lv; return `<div role="button" class="p2c ${got ? 'got' : ''} ${lv === S.lv + 1 ? 'next' : ''} ${r[0] === 'wfx' ? 'fx' : r[0] === 'mnt' ? 'mnt' : ''} ${lv % 10 === 0 ? 'big' : ''} ${P2UI.sel === i ? 'sel' : ''}" data-p2c="${i}"><small>${L2('Nv.', 'Lv.')}${lv}</small><div class="p2th">${p2Thumb(r)}</div><span>${esc(pr2Name(r))}</span>${got ? '<i>✓</i>' : lock ? '<i>🔒</i>' : ''}</div>`; }).join('');
  const pct = S.lv >= PASS2_LV ? 100 : (100 * S.xp / PASS2_XP);
  let det = '';
  if (sel) { const got = S.lv > P2UI.sel; det = `<div class="p2det"><div class="p2th big">${p2Thumb(sel)}</div><div><b>${esc(pr2Name(sel))}</b><small>${L2('Nivel ', 'Level ')}${P2UI.sel + 1} · ${got ? '✓ ' + L2('Conseguido', 'Earned') : lock ? '🔒 ' + L2('Temporada terminada', 'Season over') : L2('Sube el pase para conseguirlo', 'Level up the pass to get it')}</small></div>${sel[0] === 'cos' || sel[0] === 'wfx' ? `<button class="btn sm gold" id="p2try">👁 ${L2('Probar en el armario', 'Try in wardrobe')}</button>` : sel[0] === 'emo' ? `<button class="btn sm gold" id="p2emo" ${(P.nvEmo || []).includes(sel[1]) ? '' : 'disabled'}>${NV_EMO[sel[1]].ic} ${L2('Usar', 'Use')}</button>` : sel[0] === 'mnt' ? `<button class="btn sm gold" id="p2mnt" ${(P.mounts || []).includes(sel[1]) ? '' : 'disabled'}>🛷 ${L2('Montar', 'Ride')}</button>` : sel[0] === 'dance' ? `<button class="btn sm gold" id="p2dz" ${P.dances.includes(sel[1]) ? '' : 'disabled'}>💃 ${L2('Bailar', 'Dance')}</button>` : ''}</div>`; }
  B.innerHTML = `<div class="frame passw p2w">${p2TabsHTML()}
    <div class="p2hero"><div class="p2snow"></div><div class="p2ttl"><b>❄ ${L2('Pase de Batalla 2', 'Battle Pass 2')}</b><span>${L2('Temporada de Invierno', 'Winter Season')}</span><small class="${lock ? 'p2end' : ''}">${passLeftTxt(2)}</small></div>
      <div class="p2lv"><div class="p2num">${S.lv}<small>/${PASS2_LV}</small></div><div class="bar xp big"><i style="width:${pct.toFixed(1)}%"></i></div><small>${S.lv >= PASS2_LV ? L2('¡Pase completado!', 'Pass complete!') : lock ? L2('Ya no se ganan PB', 'You can no longer earn BP') : S.xp + '/' + PASS2_XP + L2(' PB', ' BP')}</small></div></div>
    <p class="hint">${L2('Los PB que ganas jugando valen para los dos pases a la vez. Cada pase dura 75 días; al terminar, las recompensas que faltan se bloquean y las que ya tienes se quedan para siempre.', 'The BP you earn count for both passes at once. Each pass lasts 75 days; when it ends, missing rewards are locked and the ones you have stay forever.')}</p>
    ${det}<div class="p2track">${track}</div>
    <h3>${L2('Misiones del pase', 'Pass missions')}</h3><div class="p2mss">${ms}</div></div>`;
  p2Bind(B);
  B.querySelectorAll('[data-p2c]').forEach(c => c.onclick = () => { const i = +c.dataset.p2c; P2UI.sel = P2UI.sel === i ? -1 : i; sfx('ui'); renderPanel(); });
  const tb = B.querySelector('#p2try'); if (tb) tb.onclick = () => { const r = sel; if (r[0] === 'cos') { wdMode = 'cos'; wdSlot = COSM[r[1]].slot; W28.sel = r[1]; W28.sets = false; } else { wdMode = 'wpn'; W30.sel = 'fx:' + r[1]; } panelTab = 'wardrobe'; renderPanel(); sfx('ui'); };
  const dz = B.querySelector('#p2dz'); if (dz) dz.onclick = () => { closePanel(); doDance(sel[1]); };
  const be = B.querySelector('#p2emo'); if (be) be.onclick = () => { closePanel(); nvEmoDo(sel[1]); };
  const bm = B.querySelector('#p2mnt'); if (bm) bm.onclick = () => { closePanel(); const P2 = G.P; if (typeof mountRide === 'function' && P2.mount) mountRide(sel[1]); else { P2.lastMount = sel[1]; if (!P2.mount) toggleMount(); } };
  B.querySelectorAll('img.p2im').forEach(im => W28_Q.push(im)); if (!W28_RUN) w28Pump();
  const nx = B.querySelector(P2UI.sel >= 0 ? '.p2c.sel' : '.p2c.next'); if (nx) setTimeout(() => nx.scrollIntoView({ block: 'nearest', inline: 'center' }), 30);
}
hookAround('renderPass', (next, B) => {
  if (P2UI.tab === 2) { p2Render(B); return; }
  const r = next(B);
  try { const fr = B.querySelector('.frame'); if (fr) { fr.insertAdjacentHTML('afterbegin', p2TabsHTML()); p2Bind(fr); if (passLocked(1)) { const h = fr.querySelector('.hint'); if (h) h.insertAdjacentHTML('afterend', `<p class="p2lock">🔒 ${L2('La temporada del Volcán terminó: el pase ya no sube ni da recompensas. Lo que ganaste se queda.', 'The Volcano season is over: the pass no longer levels up or gives rewards. What you earned stays.')}</p>`); } } } catch (e) { errOnce('p2tabs', e); }
  return r;
});

// ---------- armario: pestaña ⚔ Armas ----------
const W30 = { sel: null };
W28_TABS.splice(5, 0, ['wpn', '⚔', 'Armas', 'Weapons']); W28_MODES.wpn = 1;
const W30_TH = new Map();
function w30Gear(P, tier) { const g = gearTiers(P); if (tier) { g.weapon = tier; g.ws = undefined; } return g; }
function w30Atlas(P, tier) {
  const app = normApp(P.app), gear = w30Gear(P, tier), cos = P.cos || {}, key = 'W30' + heroKey(P.cls, app, gear, cos, P.hideHelm);
  let A = W30_TH.get(key); if (A) return A;
  A = buildAtlas(heroLook(P.cls, app, gear, cos, { hideHelm: P.hideHelm }), ['atk', 'idle'], drawHero); W30_TH.set(key, A);
  while (W30_TH.size > 4) { const k0 = W30_TH.keys().next().value, a = W30_TH.get(k0), i = typeof HD_LIVE !== 'undefined' ? HD_LIVE.indexOf(a) : -1; if (i >= 0) HD_LIVE.splice(i, 1); W30_TH.delete(k0); }
  return A;
}
function w30Render(B) {
  const P = G.P; P.wskins = P.wskins || []; P.wfxOwn = Array.isArray(P.wfxOwn) ? P.wfxOwn : [];
  const sel = W30.sel, ess = countItem('esencia_portal');
  const specialSkins = typeof V732_SHOP_SKINS === 'undefined' ? {} : V732_SHOP_SKINS;
  const availableSkins = WSKINS.concat(Object.entries(specialSkins).map(([id, skin]) => [+id, skin.n, null]));
  const skins = availableSkins.map(([t, n, c]) => { const own = P.wskins.includes(t), on = P.wskin === t, id = 'sk:' + t; return `<div role="button" class="w28c ${own ? '' : 'lock'} ${on ? 'on' : ''} ${sel === id ? 'sel' : ''}" data-w30="${id}"><canvas class="w30sk" width="40" height="40" data-t="${t}"></canvas><span>${esc(n)}</span><i>${own ? (on ? '⭐' : '✓') : '🔒'}</i></div>`; }).join('');
  const fxs = Object.keys(WFX).map(k => { const own = P.wfxOwn.includes(k), on = P.wfx === k, id = 'fx:' + k; return `<div role="button" class="w28c ${own ? '' : 'lock'} ${on ? 'on' : ''} ${sel === id ? 'sel' : ''}" data-w30="${id}"><div class="w30fxb">${wfxIcon(k, 40)}</div><span>${esc(WFX[k].n)}</span><i>${own ? (on ? '⭐' : '✓') : '🔒'}</i></div>`; }).join('');
  let nm = L2('Tu arma', 'Your weapon'), src = L2('Toca un aspecto o un efecto para verlo. Los efectos valen para cualquier arma y los ven tus amigos en línea.', 'Tap a look or an effect to preview it. Effects work with any weapon and your friends see them online.'), acts = '';
  if (sel && sel.startsWith('sk:')) { const t = +sel.slice(3), w = availableSkins.find(x => x[0] === t); if (w) { const own = P.wskins.includes(t), on = P.wskin === t; nm = '⚔ ' + w[1];
    src = own ? (on ? '⭐ ' + L2('Lo llevas puesto', 'You are using it') : '✓ ' + L2('Lo tienes', 'You own it')) : '🔒 ' + (specialSkins[t]?.source || L2(`Tienda del Portal (Torre de los Portales): ${w[2]} esencias · también sale en cofres de portal`, `Portal Shop (Portal Tower): ${w[2]} essences · also in portal chests`));
    acts = own ? `<button class="w28b g" id="w30use">${on ? L2('Quitar', 'Remove') : L2('Usar', 'Use')}</button>` : specialSkins[t] ? '' : `<button class="w28b ${ess >= w[2] ? 'g' : ''}" id="w30buy" ${ess >= w[2] ? '' : 'disabled'}>💠 ${L2('Comprar', 'Buy')} (${ess}/${w[2]})</button>`; } }
  if (sel && sel.startsWith('fx:')) { const k = sel.slice(3), D = WFX[k]; if (D) { const own = P.wfxOwn.includes(k), on = P.wfx === k; nm = '✨ ' + D.n;
    src = own ? (on ? '⭐ ' + L2('Activo en tu arma', 'Active on your weapon') : '✓ ' + L2('Lo tienes', 'You own it')) : '🔒 ' + L2('Se consigue: ', 'How to get: ') + (D.src || WFX_SRC);
    acts = own ? `<button class="w28b g" id="w30fx">${on ? L2('Quitar', 'Remove') : L2('Usar', 'Use')}</button>` : `<button class="w28b p" id="w30how">🧭 ${L2('Cómo conseguirlo', 'How to get it')}</button>`; } }
  B.innerHTML = `<div class="wdwrap w28 w30"><div class="frame w28L"><div class="w28prev"><canvas id="w30cv" width="120" height="96"></canvas></div><div class="w28nm">${esc(nm)}</div><div class="w28src">${src}</div><div class="w28acts">${acts}<button class="w28b" id="w30clr">${L2('Quitar prueba', 'Stop trying')}</button></div></div>
    <div class="frame w28R">${w28TabsHTML()}<div class="w28grid w30g"><h4 class="w30h">⚔ ${(Object.keys(specialSkins).length ? L2('Aspectos de arma', 'Weapon looks') : L2('Aspectos de arma · Torre de los Portales', 'Weapon looks · Portal Tower'))} <small>${P.wskins.length}/${availableSkins.length} · 💠 ${ess}</small></h4>${skins}<h4 class="w30h">✨ ${L2('Efectos de arma · para cualquier arma', 'Weapon effects · for any weapon')} <small>${P.wfxOwn.length}/${Object.keys(WFX).length}</small></h4>${fxs}</div></div></div>`;
  w28BindTabs(B);
  B.querySelectorAll('[data-w30]').forEach(b => b.onclick = () => { W30.sel = W30.sel === b.dataset.w30 ? null : b.dataset.w30; W30.t = 0; sfx('ui'); renderPanel(); });
  B.querySelectorAll('canvas.w30sk').forEach(cv => { try { const A = w30Atlas(P, +cv.dataset.t), x = cv.getContext('2d'); x.imageSmoothingEnabled = false; const fw = A.fw, fh = A.fh; x.drawImage(A.img, (A.idx.atk + 1) * fw, 0, fw, fh, (40 - fw) / 2, 40 - fh, fw, fh); } catch (e) { errOnce('w30sk', e); } });
  const g = id => B.querySelector(id);
  if (g('#w30use')) g('#w30use').onclick = () => { const t = +sel.slice(3); wskinSet(P.wskin === t ? null : t); sfx('equip'); renderPanel(); };
  if (g('#w30buy')) g('#w30buy').onclick = () => { const t = +sel.slice(3), w = WSKINS.find(x => x[0] === t); if (!w || P.wskins.includes(t) || countItem('esencia_portal') < w[2]) return; takeItem('esencia_portal', w[2]); P.wskins.push(t); sfx('coin'); wskinSet(t); toast('⚔ ' + w[1], 'quest'); renderPanel(); };
  if (g('#w30fx')) g('#w30fx').onclick = () => { const k = sel.slice(3); wfxSet(P.wfx === k ? null : k); sfx('equip'); renderPanel(); };
  if (g('#w30how')) g('#w30how').onclick = () => { toast('🧭 ' + ((WFX[(W30.sel || '').slice(3)] || {}).src || WFX_SRC), 'info', 5); sfx('ui'); };
  g('#w30clr').onclick = () => { W30.sel = null; sfx('ui'); renderPanel(); };
  W30.t = W30.t || 0;
}
// vista previa: el personaje ataca con el aspecto y el efecto elegidos
function w30Preview(dt) {
  const P = G.P, cv = $('#w30cv'); if (!P || !cv || $('#panel').hidden || panelTab !== 'wardrobe') return;
  W30.t = (W30.t || 0) + dt; const sel = W30.sel || '', tier = sel.startsWith('sk:') ? +sel.slice(3) : (P.wskin && (P.wskins || []).includes(P.wskin) ? P.wskin : 0), fx = sel.startsWith('fx:') ? sel.slice(3) : P.wfx;
  let A; try { A = w30Atlas(P, tier); } catch (e) { errOnce('w30prev', e); return; }
  const x = cv.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, cv.width, cv.height);
  const cyc = W30.t % 1.1, f = cyc < 0.36 ? Math.min(3, Math.floor(cyc / 0.09)) : -1, fw = A.fw, fh = A.fh, px = 30, py = cv.height - fh - 4;
  if (f >= 0 && A.idx.atk != null) x.drawImage(A.img, (A.idx.atk + f) * fw, 2 * fh, fw, fh, px, py, fw, fh); else x.drawImage(A.img, A.idx.idle * fw, 2 * fh, fw, fh, px, py, fw, fh);
  if (fx && WFX[fx] && cyc < 0.42) wfxDraw({ k: fx, x: px + fw / 2 + 4, y: py + fh - 12, ang: 0, r: 22, t: cyc, dur: 0.42 }, 0, 0, x);
  if (fx && WFX[fx]) { const D = WFX[fx]; for (let i = 0; i < 5; i++) { const a = W30.t * 2 + i * 1.26; x.fillStyle = D.pc[i % D.pc.length]; x.globalAlpha = 0.5 + 0.5 * Math.sin(W30.t * 5 + i); x.fillRect(Math.round(px + fw / 2 + 10 + Math.cos(a) * 6), Math.round(py + fh - 16 - ((W30.t * 12 + i * 5) % 14)), 1, 1); } x.globalAlpha = 1; }
}
hookAround('renderWardrobe', (next, B) => { if (wdMode === 'wpn') { w30Render(B); return; } return next(B); });
hookAround('drawWardrobePreview', (next, dt) => { if (wdMode === 'wpn') { w30Preview(dt); return; } return next(dt); });

{ const st = document.createElement('style'); st.textContent = `
.p2tabs{display:flex;gap:.4em;margin-bottom:.5em}.p2tab{flex:1;display:flex;flex-direction:column;align-items:center;background:#2e1c14;border:2px solid #6a4a2a;border-radius:.5em;color:#e8d8b8;font:inherit;font-size:.82em;padding:.3em;min-height:0;line-height:1.2}.p2tab b{font-size:1.4em}.p2tab small{font-size:.75em;color:#c8b8a0}.p2tab.on{border-color:#9ad8ff;background:#1c3450;color:#fff}
.p2w{background:linear-gradient(#14243a,#0e1828)!important;border-color:#9ad8ff!important}
.p2hero{position:relative;overflow:hidden;display:flex;gap:.8em;align-items:center;justify-content:space-between;padding:.6em .8em;border:2px solid #9ad8ff;border-radius:.6em;background:linear-gradient(135deg,#1c3a6a,#3a6aa8 55%,#c8202c 140%)}
.p2snow{position:absolute;inset:0;pointer-events:none;background-image:radial-gradient(#fff 1px,transparent 1.5px),radial-gradient(#fff 1px,transparent 1.5px);background-size:22px 22px,37px 37px;background-position:0 0,11px 17px;opacity:.35;animation:p2s 6s linear infinite}@keyframes p2s{to{background-position:0 44px,11px 91px}}
.p2ttl{position:relative;display:flex;flex-direction:column}.p2ttl b{font-size:1.25em;color:#fff;text-shadow:0 2px 0 #0a1830}.p2ttl span{color:#ffd27a}.p2ttl small{color:#d0e8ff}.p2ttl .p2end{color:#ff9a9a}
.p2lv{position:relative;min-width:40%;text-align:center}.p2num{font-size:1.9em;color:#fff;line-height:1}.p2num small{font-size:.5em;color:#d0e8ff}.p2lv small{color:#d0e8ff}
.p2track{display:flex;gap:.4em;overflow-x:auto;padding:.4em .1em .6em}.p2c{position:relative;flex:none;width:84px;display:flex;flex-direction:column;align-items:center;gap:2px;background:#16263c;border:2px solid #3a5a80;border-radius:.5em;padding:4px 3px;font-size:.66em;text-align:center;color:#d8e8ff;cursor:pointer;line-height:1.1}
.p2c small{color:#9ad8ff}.p2c span{max-height:2.3em;overflow:hidden}.p2c>i{position:absolute;top:2px;right:4px;font-style:normal;color:#7ae07a}.p2c.got{background:#1a3a2a;border-color:#7ae07a}.p2c.next{border-color:#ffd040;box-shadow:0 0 0 2px #ffd04066}.p2c.big{border-color:#ff6a6a;background:#3a1a24}.p2c.fx{background:#2a1a3a;border-color:#c080ff}.p2c.mnt{background:#3a2a10;border-color:#ffd040;box-shadow:0 0 6px #ffd04088}.p2mt{image-rendering:pixelated;max-height:44px}.p2emo{font-size:26px;line-height:1}.p2c.sel{outline:2px solid #fff}
.p2th{width:62px;height:46px;display:flex;align-items:center;justify-content:center;background:#0c1626;border-radius:4px}.p2th.big{width:86px;height:64px;flex:none}.p2th img{image-rendering:pixelated;max-width:100%;max-height:100%}
.p2det{display:flex;gap:.6em;align-items:center;background:#16263c;border:2px solid #9ad8ff;border-radius:.5em;padding:.4em;margin:.3em 0}.p2det b{color:#fff;display:block}.p2det small{color:#c8d8f0}.p2det>div:nth-child(2){flex:1}
.p2mss{display:grid;grid-template-columns:repeat(auto-fill,minmax(14em,1fr));gap:.4em}.p2ms{background:#16263c;border:2px solid #3a5a80;border-radius:.5em;padding:.35em}.p2ms b{display:block;font-size:.85em}.p2ms small{color:#9ad8ff;font-size:.75em}
.p2lock{background:#3a1a1a;border:2px solid #ff6a6a;border-radius:.4em;padding:.4em;color:#ffd0d0}
.w30fx{display:inline-block;border-radius:50%;filter:drop-shadow(0 0 3px #fff8)}.w30fxb{width:62px;height:52px;display:flex;align-items:center;justify-content:center;background:#1a100c;border-radius:4px}
.w30 canvas.w30sk{image-rendering:pixelated;width:62px;height:52px;background:#1a100c;border-radius:4px;object-fit:contain}
.w30h{grid-column:1/-1;margin:.2em 0 0;color:#ffd27a;font-size:.85em}.w30h small{color:#c8b8a0;font-weight:normal}
.w30 #w30cv{width:100%;max-width:300px;image-rendering:pixelated}`; document.head.appendChild(st); }

if (typeof GSIS !== 'undefined') GSIS.unshift(['v730_pase2', '❄ ' + L2('Pase de Batalla 2 y efectos de arma (7.30)', 'Battle Pass 2 and weapon effects (7.30)'), () => [
  L2('❄ Pase de Batalla 2 · Temporada de Invierno: 60 niveles con ropa navideña (Papá Noel, Mamá Noel, elfo y elfa, reno, jerséis, hada de hielo), el conjunto Carmesí, 6 bailes nuevos y 7 efectos de arma. Ábrelo en el Pase con la pestaña ❄.', '❄ Battle Pass 2 · Winter Season: 60 levels with Christmas clothes (Santa, Mrs. Claus, elf, reindeer, sweaters, ice fairy), the Crimson set, 6 new dances and 7 weapon effects. Open it in the Pass with the ❄ tab.'),
  L2('🛷 Recompensas finales del pase 2: ' + MOUNTS.nv_reno.n + ' y el Trineo Volador, monturas que vuelan (también sobre el agua) y dejan una estela de luces. 5 gestos navideños con efectos (lanzar regalos, nevada, árbol de luces, muérdago, luces de fiesta) en el botón de gestos; los bailes navideños llevan nieve, cascabeles o estrellas.', '🛷 Final rewards of pass 2: ' + MOUNTS.nv_reno.n + ' and the Flying Sleigh, mounts that fly (also over water) and leave a trail of lights. 5 Christmas gestures with effects (throw gifts, snowfall, tree of lights, mistletoe, party lights) in the gestures button; Christmas dances carry snow, bells or stars.'),
  L2('⏳ Los dos pases duran 75 días (hasta el 16 de febrero de 2027). Los PB valen para los dos a la vez. Al terminar, las recompensas que faltan se bloquean; lo que ganaste se queda.', '⏳ Both passes last 75 days (until 16 February 2027). PB count for both at once. When they end, missing rewards are locked; what you earned stays.'),
  L2('⚔ Armario › Armas: los aspectos de arma de la Torre de los Portales (también se compran ahí con esencias) y los efectos de arma, que valen para cualquier arma y se ven en línea.', '⚔ Wardrobe › Weapons: Portal Tower weapon looks (also bought there with essences) and weapon effects, which work with any weapon and are seen online.'),
  L2('💃 Todos los bailes mueven los brazos con codo; con los brazos arriba las manos salen junto a la cabeza.', '💃 All dances move the arms with elbows; with arms up the hands show beside the head.'),
]]);

// v7.30: textos de las misiones del pase en inglés (sirven a los dos pases)
const PM_EN = { 'Derrota {n} enemigos': 'Defeat {n} enemies', 'Derrota {n} enemigos de élite': 'Defeat {n} elite enemies', 'Derrota a un jefe': 'Defeat a boss',
  'Tala {n} árboles': 'Chop {n} trees', 'Mina {n} vetas': 'Mine {n} veins', 'Recolecta {n} hierbas': 'Gather {n} herbs', 'Pesca {n} peces': 'Catch {n} fish',
  'Fabrica {n} objetos': 'Craft {n} items', 'Completa {n} misión': 'Complete {n} quest', 'Habla con {n} personas': 'Talk to {n} people', 'Baila una vez': 'Dance once',
  'Derrota {n} enemigos en una cueva': 'Defeat {n} enemies in a cave', 'Viaja {n} vez en tren': 'Ride the train {n} time', 'Excava {n} montículos': 'Dig {n} mounds', 'Cosecha {n} veces': 'Harvest {n} times' };
hookAfter('msText', (r, m) => { if (!LANG_EN || !m || !PM[m.i]) return; const t = PM[m.i], en = PM_EN[t[4]]; return en ? en.replace('{n}', t[2]) : undefined; });
