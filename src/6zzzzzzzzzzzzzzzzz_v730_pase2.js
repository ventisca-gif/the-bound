// ================= 7.30: PASE DE BATALLA 2 (Invierno), ropa navideña, conjunto carmesí, efectos de arma =================
// - Los dos pases duran 55 días (hasta el 27/01/2027). Después ya no suben ni dan recompensas; lo ganado se queda.
//   Se guarda la hora más alta vista (P.passSeen) para que atrasar el reloj del teléfono no reabra la temporada.
// - Los PB ganados sirven a la vez para el pase 1 y el pase 2 (mismas misiones).
// - Bailes: brazos con codo (danceJoints) en TODOS los bailes; con los brazos arriba las manos salen junto a la cabeza.
// - Efectos de arma (P.wfx / P.wfxOwn): valen para cualquier arma. Se dibujan aparte del sprite (capa de efectos),
//   al atacar (medialunas) y con chispas suaves junto a la mano. Se ven también en línea (presencia 'wf').
// - Armario › ⚔ Armas: aspectos de arma de la Torre de los Portales (WSKINS) y efectos de arma con vista previa.
SAVEKEYS.push('pass2', 'passSeen', 'wfx', 'wfxOwn');

// ---------- bailes: brazos con codo en todos ----------
hookAfter('heroPose', (ps, dir, anim) => { if (ps && typeof anim === 'string' && anim.startsWith('dz_')) ps.danceJoints = true; });

// ---------- temporada (55 días) ----------
const PASS_END = { 1: new Date(2027, 0, 27, 23, 59, 59).getTime(), 2: new Date(2027, 0, 27, 23, 59, 59).getTime() };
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

// ---------- pase 2: recompensas ----------
const PASS2_LV = 60, PASS2_XP = 500;
const PR2 = [
  ['gold', 800], ['cos', 'c_nv_gorro_noel'], ['dance', 'villancico'], ['item', 'pocion2', 5], ['cos', 'c_nv_jersey_reno'], ['wfx', 'caramelo'], ['cos', 'c_nv_pantalon_noel'], ['gold', 2000], ['cos', 'c_nv_botas_noel'], ['cos', 'c_nv_traje_noel'],
  ['dance', 'campanas'], ['cos', 'c_nv_gorro_lana'], ['item', 'piedra1', 3], ['cos', 'c_nv_orejeras'], ['cos', 'c_nv_jersey_arbol'], ['wfx', 'luces'], ['cos', 'c_nv_gorro_elfo'], ['cos', 'c_nv_tunica_elfo'], ['cos', 'c_nv_mallas_elfo'], ['cos', 'c_nv_zapatos_elfo'],
  ['gold', 4000], ['dance', 'reno'], ['cos', 'c_nv_astas'], ['cos', 'c_nv_reno_traje'], ['cos', 'c_nv_pantalon_reno'], ['cos', 'c_nv_pezunas'], ['item', 'piedra2', 2], ['wfx', 'escarcha'], ['cos', 'c_nv_gorro_elfa'], ['cos', 'c_nv_vestido_elfa'],
  ['cos', 'c_nv_falda_elfa'], ['gold', 8000], ['dance', 'patinaje'], ['cos', 'c_nv_abrigo_nieve'], ['cos', 'c_nv_botas_nieve'], ['cos', 'c_nv_capa_copos'], ['cos', 'c_nv_corona_acebo'], ['item', 'pocion3', 10], ['cos', 'c_nv_gorro_mama'], ['cos', 'c_nv_vestido_noel'],
  ['cos', 'c_nv_falda_noel'], ['cos', 'c_nv_capa_noel'], ['wfx', 'estrella'], ['gold', 15000], ['dance', 'bola'], ['cos', 'c_nv_saco'], ['cos', 'c_nv_tiara_copo'], ['cos', 'c_nv_vestido_hielo'], ['cos', 'c_nv_alas_hielo'], ['wfx', 'aurora'],
  ['item', 'piedra3', 2], ['dance', 'estrella'], ['gold', 25000], ['wfx', 'sombra'], ['cos', 'c_cr_botas'], ['cos', 'c_cr_pantalon'], ['cos', 'c_cr_tunica'], ['cos', 'c_cr_alas'], ['cos', 'c_cr_aureola'], ['wfx', 'carmesi'],
];
function pr2Name(r) { return r[0] === 'wfx' ? L2('Efecto de arma: ', 'Weapon effect: ') + WFX[r[1]].n : r[0] === 'dance' ? L2('Baile: ', 'Dance: ') + DANCES[r[1]].n : r[0] === 'gold' ? fmt(r[1]) + L2(' oro', ' gold') : prName(r); }
function pass2State() { const P = G.P; P.pass2 = P.pass2 && typeof P.pass2 === 'object' ? P.pass2 : { xp: 0, lv: 0 }; P.pass2.lv = clamp(P.pass2.lv | 0, 0, PASS2_LV); P.pass2.xp = Math.max(0, +P.pass2.xp || 0); return P.pass2; }
function grantPass2(lv) { const r = PR2[lv - 1], P = G.P; if (!r) return;
  if (r[0] === 'gold') P.gold += r[1]; else if (r[0] === 'dance') { danceCollection(P); if (!P.dances.includes(r[1])) P.dances.push(r[1]); } else if (r[0] === 'cos') giveCosmetic(r[1], true); else if (r[0] === 'wfx') wfxGive(r[1], true); else if (ITEMS[r[1]]) giveItem(r[1], r[2] || 1, true);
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
  return iconHTML(r[0] === 'dance' ? ['note', '#ff7ab0'] : prIcon(r), 30);
}
function p2Render(B) {
  const P = G.P, S = pass2State(), S1 = passState(), lock = passLocked(2), sel = P2UI.sel >= 0 ? PR2[P2UI.sel] : null;
  const ms = S1.ms.map(m => { const t = PM[m.i]; return `<div class="p2ms"><b>${esc(msText(m))}</b><small>${Math.min(m.p, t[2])}/${t[2]} · +${t[3]} PB</small><div class="bar xp"><i style="width:${(100 * Math.min(1, m.p / t[2])).toFixed(0)}%"></i></div></div>`; }).join('');
  const track = PR2.map((r, i) => { const lv = i + 1, got = S.lv >= lv; return `<div role="button" class="p2c ${got ? 'got' : ''} ${lv === S.lv + 1 ? 'next' : ''} ${r[0] === 'wfx' ? 'fx' : ''} ${lv % 10 === 0 ? 'big' : ''} ${P2UI.sel === i ? 'sel' : ''}" data-p2c="${i}"><small>${L2('Nv.', 'Lv.')}${lv}</small><div class="p2th">${p2Thumb(r)}</div><span>${esc(pr2Name(r))}</span>${got ? '<i>✓</i>' : lock ? '<i>🔒</i>' : ''}</div>`; }).join('');
  const pct = S.lv >= PASS2_LV ? 100 : (100 * S.xp / PASS2_XP);
  let det = '';
  if (sel) { const got = S.lv > P2UI.sel; det = `<div class="p2det"><div class="p2th big">${p2Thumb(sel)}</div><div><b>${esc(pr2Name(sel))}</b><small>${L2('Nivel ', 'Level ')}${P2UI.sel + 1} · ${got ? '✓ ' + L2('Conseguido', 'Earned') : lock ? '🔒 ' + L2('Temporada terminada', 'Season over') : L2('Sube el pase para conseguirlo', 'Level up the pass to get it')}</small></div>${sel[0] === 'cos' || sel[0] === 'wfx' ? `<button class="btn sm gold" id="p2try">👁 ${L2('Probar en el armario', 'Try in wardrobe')}</button>` : sel[0] === 'dance' ? `<button class="btn sm gold" id="p2dz" ${P.dances.includes(sel[1]) ? '' : 'disabled'}>💃 ${L2('Bailar', 'Dance')}</button>` : ''}</div>`; }
  B.innerHTML = `<div class="frame passw p2w">${p2TabsHTML()}
    <div class="p2hero"><div class="p2snow"></div><div class="p2ttl"><b>❄ ${L2('Pase de Batalla 2', 'Battle Pass 2')}</b><span>${L2('Temporada de Invierno', 'Winter Season')}</span><small class="${lock ? 'p2end' : ''}">${passLeftTxt(2)}</small></div>
      <div class="p2lv"><div class="p2num">${S.lv}<small>/${PASS2_LV}</small></div><div class="bar xp big"><i style="width:${pct.toFixed(1)}%"></i></div><small>${S.lv >= PASS2_LV ? L2('¡Pase completado!', 'Pass complete!') : lock ? L2('Ya no se ganan PB', 'No more PB') : S.xp + '/' + PASS2_XP + ' PB'}</small></div></div>
    <p class="hint">${L2('Los PB que ganas jugando valen para los dos pases a la vez. Cada pase dura 55 días; al terminar, las recompensas que faltan se bloquean y las que ya tienes se quedan para siempre.', 'The PB you earn count for both passes at once. Each pass lasts 55 days; when it ends, missing rewards are locked and the ones you have stay forever.')}</p>
    ${det}<div class="p2track">${track}</div>
    <h3>${L2('Misiones del pase', 'Pass missions')}</h3><div class="p2mss">${ms}</div></div>`;
  p2Bind(B);
  B.querySelectorAll('[data-p2c]').forEach(c => c.onclick = () => { const i = +c.dataset.p2c; P2UI.sel = P2UI.sel === i ? -1 : i; sfx('ui'); renderPanel(); });
  const tb = B.querySelector('#p2try'); if (tb) tb.onclick = () => { const r = sel; if (r[0] === 'cos') { wdMode = 'cos'; wdSlot = COSM[r[1]].slot; W28.sel = r[1]; W28.sets = false; } else { wdMode = 'wpn'; W30.sel = 'fx:' + r[1]; } panelTab = 'wardrobe'; renderPanel(); sfx('ui'); };
  const dz = B.querySelector('#p2dz'); if (dz) dz.onclick = () => { closePanel(); doDance(sel[1]); };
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
  const skins = WSKINS.map(([t, n, c]) => { const own = P.wskins.includes(t), on = P.wskin === t, id = 'sk:' + t; return `<div role="button" class="w28c ${own ? '' : 'lock'} ${on ? 'on' : ''} ${sel === id ? 'sel' : ''}" data-w30="${id}"><canvas class="w30sk" width="40" height="40" data-t="${t}"></canvas><span>${esc(n)}</span><i>${own ? (on ? '⭐' : '✓') : '🔒'}</i></div>`; }).join('');
  const fxs = Object.keys(WFX).map(k => { const own = P.wfxOwn.includes(k), on = P.wfx === k, id = 'fx:' + k; return `<div role="button" class="w28c ${own ? '' : 'lock'} ${on ? 'on' : ''} ${sel === id ? 'sel' : ''}" data-w30="${id}"><div class="w30fxb">${wfxIcon(k, 40)}</div><span>${esc(WFX[k].n)}</span><i>${own ? (on ? '⭐' : '✓') : '🔒'}</i></div>`; }).join('');
  let nm = L2('Tu arma', 'Your weapon'), src = L2('Toca un aspecto o un efecto para verlo. Los efectos valen para cualquier arma y los ven tus amigos en línea.', 'Tap a look or an effect to preview it. Effects work with any weapon and your friends see them online.'), acts = '';
  if (sel && sel.startsWith('sk:')) { const t = +sel.slice(3), w = WSKINS.find(x => x[0] === t); if (w) { const own = P.wskins.includes(t), on = P.wskin === t; nm = '⚔ ' + w[1];
    src = own ? (on ? '⭐ ' + L2('Lo llevas puesto', 'You are using it') : '✓ ' + L2('Lo tienes', 'You own it')) : '🔒 ' + L2(`Tienda del Portal (Torre de los Portales): ${w[2]} esencias · también sale en cofres de portal`, `Portal Shop (Portal Tower): ${w[2]} essences · also in portal chests`);
    acts = own ? `<button class="w28b g" id="w30use">${on ? L2('Quitar', 'Remove') : L2('Usar', 'Use')}</button>` : `<button class="w28b ${ess >= w[2] ? 'g' : ''}" id="w30buy" ${ess >= w[2] ? '' : 'disabled'}>💠 ${L2('Comprar', 'Buy')} (${ess}/${w[2]})</button>`; } }
  if (sel && sel.startsWith('fx:')) { const k = sel.slice(3), D = WFX[k]; if (D) { const own = P.wfxOwn.includes(k), on = P.wfx === k; nm = '✨ ' + D.n;
    src = own ? (on ? '⭐ ' + L2('Activo en tu arma', 'Active on your weapon') : '✓ ' + L2('Lo tienes', 'You own it')) : '🔒 ' + L2('Se consigue: ', 'How to get: ') + WFX_SRC;
    acts = own ? `<button class="w28b g" id="w30fx">${on ? L2('Quitar', 'Remove') : L2('Usar', 'Use')}</button>` : `<button class="w28b p" id="w30how">🧭 ${L2('Cómo conseguirlo', 'How to get it')}</button>`; } }
  B.innerHTML = `<div class="wdwrap w28 w30"><div class="frame w28L"><div class="w28prev"><canvas id="w30cv" width="120" height="96"></canvas></div><div class="w28nm">${esc(nm)}</div><div class="w28src">${src}</div><div class="w28acts">${acts}<button class="w28b" id="w30clr">${L2('Quitar prueba', 'Stop trying')}</button></div></div>
    <div class="frame w28R">${w28TabsHTML()}<div class="w28grid w30g"><h4 class="w30h">⚔ ${L2('Aspectos de arma · Torre de los Portales', 'Weapon looks · Portal Tower')} <small>${P.wskins.length}/${WSKINS.length} · 💠 ${ess}</small></h4>${skins}<h4 class="w30h">✨ ${L2('Efectos de arma · para cualquier arma', 'Weapon effects · for any weapon')} <small>${P.wfxOwn.length}/${Object.keys(WFX).length}</small></h4>${fxs}</div></div></div>`;
  w28BindTabs(B);
  B.querySelectorAll('[data-w30]').forEach(b => b.onclick = () => { W30.sel = W30.sel === b.dataset.w30 ? null : b.dataset.w30; W30.t = 0; sfx('ui'); renderPanel(); });
  B.querySelectorAll('canvas.w30sk').forEach(cv => { try { const A = w30Atlas(P, +cv.dataset.t), x = cv.getContext('2d'); x.imageSmoothingEnabled = false; const fw = A.fw, fh = A.fh; x.drawImage(A.img, (A.idx.atk + 1) * fw, 0, fw, fh, (40 - fw) / 2, 40 - fh, fw, fh); } catch (e) { errOnce('w30sk', e); } });
  const g = id => B.querySelector(id);
  if (g('#w30use')) g('#w30use').onclick = () => { const t = +sel.slice(3); wskinSet(P.wskin === t ? null : t); sfx('equip'); renderPanel(); };
  if (g('#w30buy')) g('#w30buy').onclick = () => { const t = +sel.slice(3), w = WSKINS.find(x => x[0] === t); if (!w || P.wskins.includes(t) || countItem('esencia_portal') < w[2]) return; takeItem('esencia_portal', w[2]); P.wskins.push(t); sfx('coin'); wskinSet(t); toast('⚔ ' + w[1], 'quest'); renderPanel(); };
  if (g('#w30fx')) g('#w30fx').onclick = () => { const k = sel.slice(3); wfxSet(P.wfx === k ? null : k); sfx('equip'); renderPanel(); };
  if (g('#w30how')) g('#w30how').onclick = () => { toast('🧭 ' + WFX_SRC, 'info', 5); sfx('ui'); };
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
.p2c small{color:#9ad8ff}.p2c span{max-height:2.3em;overflow:hidden}.p2c>i{position:absolute;top:2px;right:4px;font-style:normal;color:#7ae07a}.p2c.got{background:#1a3a2a;border-color:#7ae07a}.p2c.next{border-color:#ffd040;box-shadow:0 0 0 2px #ffd04066}.p2c.big{border-color:#ff6a6a;background:#3a1a24}.p2c.fx{background:#2a1a3a;border-color:#c080ff}.p2c.sel{outline:2px solid #fff}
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
  L2('⏳ Los dos pases duran 55 días (hasta el 27 de enero de 2027). Los PB valen para los dos a la vez. Al terminar, las recompensas que faltan se bloquean; lo que ganaste se queda.', '⏳ Both passes last 55 days (until 27 January 2027). PB count for both at once. When they end, missing rewards are locked; what you earned stays.'),
  L2('⚔ Armario › Armas: los aspectos de arma de la Torre de los Portales (también se compran ahí con esencias) y los efectos de arma, que valen para cualquier arma y se ven en línea.', '⚔ Wardrobe › Weapons: Portal Tower weapon looks (also bought there with essences) and weapon effects, which work with any weapon and are seen online.'),
  L2('💃 Todos los bailes mueven los brazos con codo; con los brazos arriba las manos salen junto a la cabeza.', '💃 All dances move the arms with elbows; with arms up the hands show beside the head.'),
]]);
