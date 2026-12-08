// ================= 7.55 · MODELOS DE CASA Y ALA NUEVA (las dos ediciones) =================
// Pedido de Sergio: «un botón para tener distintos tipos de casas, más grandes y que por dentro no se vean iguales»
// y «dentro de la casa una zona tipo Stardew Valley». cfg.model (0-3) se guarda con la casa (P.homes[id]) y viaja con
// las visitas como cfg.land, así quien te visita ve lo mismo. La casa de siempre no se mueve (no cambian coordenadas
// de muebles ni de la familia): el modelo cambia paredes y suelo y abre una puerta al norte del salón hacia el ALA
// NUEVA, un mapa aparte (<casa>_ala) con taller, patio de granja vallado, máquinas artesanas y, en la Casona y la
// Mansión, más cuartos. Las máquinas convierten cosechas en productos que valen más (barril, tarro, prensa, telar).
SAVEKEYS.push('ala5');
// [nombre, precio, pared (HMAT), suelo (FLOORS), ancho y alto del ala, descripción]
const CASA5 = [
  [L2('Casa clásica', 'Classic house'), 0, 0, 0, 0, 0, L2('La de siempre.', 'The usual one.')],
  [L2('Casa de campo', 'Country house'), 90000, 2, 1, 34, 24, L2('Paredes claras y un ala con taller y patio de granja vallado (bancales, barriles y tarros).', 'Light walls and a wing with a workshop and a fenced farm patio (plots, kegs and jars).')],
  [L2('Casona', 'Manor'), 280000, 0, 2, 42, 28, L2('Ala más grande: taller, biblioteca, comedor de invitados y un patio de granja más amplio.', 'Bigger wing: workshop, library, guest dining room and a wider farm patio.')],
  [L2('Mansión', 'Mansion'), 850000, 3, 3, 50, 32, L2('La más grande: salón de baile, galería, biblioteca, comedor, taller y el patio de granja completo.', 'The biggest: ballroom, gallery, library, dining room, workshop and the full farm patio.')]];
const casa5M = cfg => clamp((cfg && cfg.model) | 0, 0, 3);
const ala5Id = base => base + '_ala';
const ala5Base = id => /_ala$/.test(id || '') ? id.slice(0, -4) : null;

// ---------- puerta al ala y cartel del catálogo en la casa ----------
hookAfter('newHomeMap', (M, id, upper) => { if (!M || upper || !M.bnew) return; const base = homeBaseOf(id), cfg = homeCfg(base); if (!cfg) return;
  if (base !== 'visita') putNear(M, 'board', 2, 16, [[0, 0]], { xact: 'casa5' });
  if (casa5M(cfg) > 0) { const k = bkey(id, 17, HY0, 1), r = M.fixed.get(k); if (r) r.k = 'hdoor_' + (M.hmat || 'wood'); putNear(M, 'ala5_puerta', 17, HY0 + 1, [[0, 0]], { xact: 'ala5go', solid: false }); }
  return M; });
XACT.casa5 = [() => '🏡 ' + L2('Catálogo de casas', 'House catalogue'), 'build', () => casa5Open()];
XACT.ala5go = [() => '🚪 ' + L2('Ir al ala nueva', 'Go to the new wing'), 'run', () => ala5Go(homeBaseOf(G.P.inside))];
XACT.ala5back = [() => '🚪 ' + L2('Volver a la casa', 'Back to the house'), 'run', () => { const P = G.P, base = ala5Base(P.inside); if (!base) return; transition(() => { const M = makeHome(base); P.inside = base; setMap(M, 17 * 16 + 8, (HY0 + 2) * 16 + 10, 'down'); }); }];
function casa5Open() { const P = G.P, base = homeBaseOf(P.inside), cfg = homeCfg(base); if (!cfg) return; const cur = casa5M(cfg);
  openModal(`<div class="frame"><h3>🏡 ${L2('Catálogo de casas', 'House catalogue')}</h3><p class="hint">${L2('Cada modelo cambia las paredes y el suelo y abre una puerta al norte del salón hacia un ala nueva. Tus muebles, tu familia y tu terreno se quedan donde están. Quien te visita lo ve igual.', 'Each model changes walls and floor and opens a door north of the living room to a new wing. Your furniture, family and land stay where they are. Visitors see it too.')}</p>
    ${CASA5.map((d, i) => `<div class="gsrc"><span><b>${i === cur ? '✓ ' : ''}${esc(d[0])}</b>${i ? ` · ${d[4]}×${d[5]}` : ''}<br><small>${esc(d[6])}</small></span>${i === cur ? `<b>${L2('Tu casa', 'Yours')}</b>` : `<button class="btn sm ${i > cur ? 'gold' : ''}" data-c5="${i}" ${i > cur && P.gold < d[1] ? 'disabled' : ''}>${i < cur ? L2('Volver', 'Switch') : fmt(d[1]) + ' ' + L2('oro', 'gold')}</button>`}</div>`).join('')}
    <div class="row"><button class="btn" id="mclose">${L2('Cerrar', 'Close')}</button></div></div>`);
  $('#mclose').onclick = closeModal;
  $$('#modal [data-c5]').forEach(b => b.onclick = () => { const i = +b.dataset.c5, d = CASA5[i], own = (cfg.models5 = cfg.models5 || [0]).includes(i);
    if (!own && i > cur) { if (P.gold < d[1]) return; P.gold -= d[1]; cfg.models5.push(i); }
    cfg.model = i; if (i) { cfg.wall = d[2]; cfg.floor = d[3]; } closeModal(); sfx('level'); banner('🏡 ' + d[0], i ? L2('Tu casa tiene ala nueva: puerta al norte del salón', 'Your house has a new wing: door north of the living room') : L2('Vuelves a la casa clásica', 'Back to the classic house')); markDirty(true);
    const x = P.x, y = P.y; transition(() => { delete G.maps[base]; delete G.maps[ala5Id(base)]; const M = makeHome(base); setMap(M, x, y, 'down'); }); }); }
XSPR.ala5_puerta = () => { const [c, g] = XC(16, 8); g.fillStyle = '#7a4a2a'; g.fillRect(1, 1, 14, 6); g.fillStyle = '#c89a5a'; g.fillRect(2, 2, 12, 4); g.fillStyle = '#ffd040'; g.fillRect(7, 3, 2, 2); return { c, ax: 8, ay: 7 }; };

// ---------- el ala nueva ----------
function ala5Go(base) { const P = G.P, cfg = homeCfg(base); if (!cfg || !casa5M(cfg)) return; transition(() => { const M = ala5Map(base); P.inside = M.id; setMap(M, (M.w >> 1) * 16 + 8, (M.h - 3) * 16 + 10, 'up'); }); }
hookAround('makeInterior', (next, id) => { const base = ala5Base(id); if (base && homeCfg(base) && casa5M(homeCfg(base))) return ala5Map(base); return next(id); });
function ala5Map(base) { const cfg = homeCfg(base), mdl = casa5M(cfg), d = CASA5[mdl], id = ala5Id(base), w = d[4], h = d[5], N = w * h, I = (x, y) => y * w + x;
  G.ents = G.ents.filter(e => e.map !== id || e.follow);
  const M = { id, w, h, ter: new Uint8Array(N).fill(T.GRASS), lvl: new Uint8Array(N), reg: new Uint8Array(N), flags: new Uint8Array(N), isWorld: false, chunks: new Map(), dark: 0.02, music: 'town', I, bnew: 1, ala5: base, inMask: new Uint8Array(N) };
  const mat = HMAT[cfg.wall || 0] || 'wood', fl = FLOORS[cfg.floor || 0] || FLOORS[0], liv = T[fl[1]] !== undefined ? T[fl[1]] : T.FLOOR;
  const fill = (x0, y0, x1, y1, t, m) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { M.ter[I(x, y)] = t; if (m) M.inMask[I(x, y)] = 1; } };
  const fixed = new Map(), add = (k, x, y) => { if (BK[k]) fixed.set(bkey(id, x, y, 1), { m: id, x, y, L: 1, k, sys: 1 }); };
  // edificio al norte (y 1-9) dividido en cuartos según el modelo; patio de granja al sur
  const by1 = 9, rooms = mdl === 1 ? [['taller', 1, w - 2]] : mdl === 2 ? [['biblio', 1, 12], ['taller', 13, 28], ['comedor', 29, w - 2]] : [['galeria', 1, 10], ['biblio', 11, 19], ['baile', 20, 33], ['comedor', 34, 41], ['taller', 42, w - 2]];
  fill(1, 1, w - 2, by1, T.PLANK, 1);
  for (let x = 0; x < w; x++) { add('hw_' + mat, x, 0); add(rooms.some(r => x === ((r[1] + r[2]) >> 1)) ? 'hdoor_' + mat : [3, 7].includes(x % 10) ? 'hwin_' + mat : 'hw_' + mat, x, by1 + 1); }
  for (let y = 1; y <= by1; y++) { add('hw_' + mat, 0, y); add('hw_' + mat, w - 1, y); }
  rooms.forEach(([k, x0, x1], i) => { if (i) for (let y = 1; y <= by1; y++) add(y === 5 ? 'hdoor_' + mat : 'hw_' + mat, x0 - 1 >= 1 ? x0 : x0, y);
    const a = i ? x0 + 1 : x0;
    if (k === 'baile' || k === 'galeria') fill(a, 1, x1, by1, T.CARPET, 1); else if (k === 'comedor' || k === 'biblio') fill(a, 1, x1, by1, liv, 1); else fill(a, 1, x1, by1, T.FLOOR, 1); });
  // patio: valla, caminos, campo labrado
  for (let x = 0; x < w; x++) add('hfence', x, h - 1); for (let y = by1 + 2; y < h - 1; y++) { add('bhedge', 0, y); add('bhedge', w - 1, y); }
  const cx = w >> 1; for (let y = by1 + 2; y < h - 1; y++) { M.ter[I(cx, y)] = T.DIRT; M.ter[I(cx - 1, y)] = T.DIRT; } for (let x = 2; x < w - 2; x++) M.ter[I(x, by1 + 2)] = T.DIRT;
  const fx0 = 3, fx1 = cx - 4, fy0 = by1 + 5, fy1 = h - 4;
  for (let x = fx0 - 1; x <= fx1 + 1; x++) { if (x !== ((fx0 + fx1) >> 1)) add('hfence', x, fy0 - 1); add('hfence', x, fy1 + 1); } for (let y = fy0; y <= fy1; y++) { add('hfence', fx0 - 1, y); add('hfence', fx1 + 1, y); }
  for (let y = fy0; y <= fy1; y++) for (let x = fx0; x <= fx1; x++) if ((y - fy0) % 3 !== 2) add('soil', x, y);
  if (mdl >= 2) { const gx0 = cx + 3, gx1 = w - 4; for (let y = fy0; y <= fy1; y++) for (let x = gx0; x <= gx1; x++) if ((y - fy0) % 3 !== 2 && (x - gx0) % 6 !== 5) add('soil', x, y); for (let x = gx0 - 1; x <= gx1 + 1; x++) { add('hfence', x, fy0 - 1); add('hfence', x, fy1 + 1); } }
  M.fixed = fixed; M.exit = { x: -9, y: -9 }; initMapObjs(M); G.maps[id] = M;
  // muebles y decorado (no se mueven)
  const put = (f, x, y, o) => putNear(M, f, x, y, [[0, 0]], o);
  for (const [k, x0, x1] of rooms) { const m_ = (x0 + x1) >> 1;
    if (k === 'taller') { const spots = []; for (const y of [3, 8]) for (let x = x0 + 2; x <= x1 - 2; x += 2) spots.push([x, y]); spots.slice(0, 8).forEach(([x, y], n) => put(n % 4 === 0 ? 'ala5_keg' : n % 4 === 1 ? 'ala5_jar' : n % 4 === 2 ? 'ala5_press' : 'ala5_loom', x, y, { xact: 'ala5m', mk: ['keg', 'jar', 'press', 'loom'][n % 4], mi: k + n }));
      add('hchest', x0 + 1, 6); add('hchest', x1 - 1, 6); put('barrels', m_, 6); }
    else if (k === 'biblio') { for (let x = x0 + 1; x < x1; x += 2) put('bookshelf', x, 1); put('table', m_, 5); put('chair', m_ - 1, 5); put('chair', m_ + 2, 5); put('rug', m_, 7, { solid: false }); put('lamp', x0 + 1, 8); }
    else if (k === 'comedor') { put('table', m_ - 1, 4); put('table', m_ + 1, 4); for (const dx of [-2, 3]) put('chair', m_ + dx, 4); put('fireplace', m_, 1); put('plant', x1 - 1, 8); put('plant', x0 + 1, 8); }
    else if (k === 'baile') { for (const y of [2, 6]) { put('pillar', x0 + 2, y); put('pillar', x1 - 2, y); } put('rug', m_, 5, { solid: false }); put('throne', m_, 1); put('plant', x0 + 1, 8); put('plant', x1 - 1, 8); }
    else if (k === 'galeria') { for (let y = 2; y <= 8; y += 3) { put('armorstand', x0 + 1, y); put('pillar', x1 - 1, y); } put('rug', m_, 5, { solid: false }); } }
  put('ala5_espanta', ((fx0 + fx1) >> 1), (fy0 + fy1) >> 1, { solid: false }); for (const x of [cx - 3, cx + 2]) put('lamp', x, by1 + 3); put('flowers', 2, by1 + 3); put('flowers', w - 3, by1 + 3);
  if (mdl >= 3) put('of_of_estanque', w - 8, by1 + 3);
  put('ala5_puerta', cx, h - 2, { xact: 'ala5back', solid: false });
  bldApply(M); M.wdist = null; return M; }

// ---------- máquinas artesanas ----------
// [máquina, entrada, salida, minutos reales]
const ART5 = [['keg', 'uva', 'ala_vino', 20], ['keg', 'melon', 'ala_zumo', 16], ['keg', 'frutaestelar', 'ala_nectar', 30], ['keg', 'ofm_miel', 'ala_hidromiel', 25],
  ['jar', 'zanahoria', 'ala_conserva', 10], ['jar', 'tomate', 'ala_salsa', 10], ['jar', 'calabaza', 'ala_crema', 12], ['jar', 'trigo', 'ala_masa', 8],
  ['press', 'ig_leche', 'ig_queso', 8], ['loom', 'ofm_lana', 'tela_fina', 12]];
const ART5_N = { keg: L2('Barril de fermentar', 'Keg'), jar: L2('Tarro de conservas', 'Preserves jar'), press: L2('Prensa de queso', 'Cheese press'), loom: L2('Telar', 'Loom') };
for (const [id, es, en, sh, c1, c2, pr] of [['ala_vino', 'Vino de uva', 'Grape wine', 'bottle', '#7a2a5a', '#c8a070', 1400], ['ala_zumo', 'Zumo de melón', 'Melon juice', 'bottle', '#f0d040', '#c8a070', 1700],
  ['ala_nectar', 'Néctar estelar', 'Star nectar', 'bottle', '#a0e0ff', '#ffffff', 2600], ['ala_hidromiel', 'Hidromiel', 'Mead', 'bottle', '#e0a020', '#8a5a2a', 900],
  ['ala_conserva', 'Conserva de zanahoria', 'Pickled carrots', 'jar', '#f08030', '#c8a070', 520], ['ala_salsa', 'Salsa de tomate', 'Tomato sauce', 'jar', '#e83a2a', '#c8a070', 720],
  ['ala_crema', 'Crema de calabaza', 'Pumpkin soup jar', 'jar', '#e88a20', '#c8a070', 980], ['ala_masa', 'Masa madre', 'Sourdough', 'bowl', '#e8c860', '#8a5a2a', 330]])
  it(id, { n: L2(es, en), t: 'mat', stack: true, tier: 3, price: pr, icon: ['ofp', sh, c1, c2], rar: 2 });
const ala5Key = o => (G.map && G.map.ala5) + ':' + o.mi;
function ala5St(o) { const P = G.P; P.ala5 = P.ala5 || {}; return P.ala5[ala5Key(o)] || null; }
XACT.ala5m = [o => { const s = ala5St(o), n = ART5_N[o.mk]; if (G.map && G.map.ala5 === 'visita') return n; if (!s) return '⚙ ' + n + ' · ' + L2('vacío', 'empty'); const left = s.t - Date.now(); return left <= 0 ? '✨ ' + n + ' · ' + L2('¡listo!', 'ready!') : '⏳ ' + n + ' · ' + Math.ceil(left / 60000) + ' min'; }, 'build', o => ala5Use(o)];
function ala5Use(o) { const P = G.P; if (G.map && G.map.ala5 === 'visita') return toast(L2('Es de tu anfitrión.', 'It belongs to your host.'), 'info'); const s = ala5St(o);
  if (s) { if (s.t > Date.now()) return toast(L2('Aún falta: ', 'Still: ') + Math.ceil((s.t - Date.now()) / 60000) + ' min', 'info');
    giveItem(s.out, s.n); delete P.ala5[ala5Key(o)]; gainJobXp(o.mk === 'loom' ? 'sastreria' : o.mk === 'press' ? 'cocina' : 'agricultura', 30 * s.n); sfx('pickup'); toast('📦 ' + s.n + ' ' + ITEMS[s.out].n, 'loot', 3); markDirty(true); return; }
  const opts = ART5.filter(r => r[0] === o.mk);
  openModal(`<div class="frame"><h3>⚙ ${esc(ART5_N[o.mk])}</h3><p class="hint">${L2('Mete hasta 5 de una vez. Cuando esté listo, vuelve a tocar la máquina. El producto vale bastante más que la cosecha.', 'Put in up to 5 at once. When it is ready, tap the machine again. The product is worth much more than the crop.')}</p>
    ${opts.map((r, i) => { const have = countItem(r[1]); return `<div class="gsrc"><span><b>${esc(ITEMS[r[1]] ? ITEMS[r[1]].n : r[1])} → ${esc(ITEMS[r[2]] ? ITEMS[r[2]].n : r[2])}</b><br><small>${r[3]} min · ${L2('tienes ', 'you have ')}${have}</small></span><button class="btn sm gold" data-a5="${i}" ${have ? '' : 'disabled'}>${L2('Meter ', 'Put in ')}${Math.min(5, have) || ''}</button></div>`; }).join('')}
    <div class="row"><button class="btn" id="mclose">${L2('Cerrar', 'Close')}</button></div></div>`);
  $('#mclose').onclick = closeModal;
  $$('#modal [data-a5]').forEach(b => b.onclick = () => { const r = opts[+b.dataset.a5], n = Math.min(5, countItem(r[1])); if (!n) return; takeItem(r[1], n);
    P.ala5[ala5Key(o)] = { out: r[2], n, t: Date.now() + r[3] * 60000 }; closeModal(); sfx('coin'); toast('⚙ ' + ART5_N[o.mk] + ': ' + r[3] + ' min', 'info'); markDirty(true); }); }
// dibujos
XSPR.ala5_keg = () => { const [c, g] = XC(16, 22); g.fillStyle = '#6a3a1a'; g.fillRect(2, 3, 12, 18); g.fillStyle = '#8a5a2a'; g.fillRect(3, 3, 10, 18); g.fillStyle = '#3a3a44'; g.fillRect(2, 6, 12, 2); g.fillRect(2, 16, 12, 2); g.fillStyle = '#c8a070'; g.fillRect(6, 10, 4, 3); g.fillStyle = '#2a1a0a'; g.fillRect(7, 1, 2, 3); return { c, ax: 8, ay: 21 }; };
XSPR.ala5_jar = () => { const [c, g] = XC(14, 18); g.fillStyle = '#8ac8d8'; g.fillRect(2, 5, 10, 12); g.fillStyle = '#c8e8f0'; g.fillRect(3, 6, 2, 9); g.fillStyle = '#e88a20'; g.fillRect(4, 10, 6, 6); g.fillStyle = '#6a4a2a'; g.fillRect(1, 2, 12, 3); return { c, ax: 7, ay: 17 }; };
XSPR.ala5_press = () => { const [c, g] = XC(16, 22); g.fillStyle = '#5a3a1e'; g.fillRect(2, 2, 2, 19); g.fillRect(12, 2, 2, 19); g.fillRect(2, 2, 12, 3); g.fillStyle = '#8a8a96'; g.fillRect(7, 5, 2, 6); g.fillStyle = '#7a5a3a'; g.fillRect(4, 11, 8, 3); g.fillStyle = '#f0d070'; g.fillRect(4, 15, 8, 5); return { c, ax: 8, ay: 21 }; };
XSPR.ala5_loom = () => { const [c, g] = XC(20, 22); g.fillStyle = '#6a4a2a'; g.fillRect(1, 4, 2, 17); g.fillRect(17, 4, 2, 17); g.fillRect(1, 4, 18, 2); g.fillRect(1, 15, 18, 2); g.fillStyle = '#e8e0d0'; for (let x = 4; x < 17; x += 2) g.fillRect(x, 6, 1, 9); g.fillStyle = '#c84a6a'; g.fillRect(4, 10, 13, 3); return { c, ax: 10, ay: 21 }; };
XSPR.ala5_espanta = () => { const [c, g] = XC(20, 30); g.fillStyle = '#6a4a2a'; g.fillRect(9, 8, 2, 21); g.fillRect(2, 12, 16, 2); g.fillStyle = '#c8a050'; g.fillRect(6, 11, 8, 9); g.fillStyle = '#e8c878'; g.beginPath(); g.arc(10, 7, 4, 0, 7); g.fill(); g.fillStyle = '#7a3a2a'; g.fillRect(4, 2, 12, 2); g.fillRect(7, 0, 6, 3); g.fillStyle = '#2a1a0a'; g.fillRect(8, 6, 1, 1); g.fillRect(11, 6, 1, 1); g.fillStyle = '#e8c860'; g.fillRect(1, 13, 2, 3); g.fillRect(17, 13, 2, 3); return { c, ax: 10, ay: 29 }; };
if (typeof GSIS !== 'undefined') GSIS.unshift(['casa755', '🏡 ' + L2('Modelos de casa y ala nueva', 'House models and new wing'), () => [
  L2('En el jardín de tu casa (a la izquierda) está el Catálogo de casas: Casa de campo (90.000), Casona (280.000) y Mansión (850.000). Puedes volver a un modelo que ya compraste gratis.', 'In your garden (left side) is the House catalogue: Country house (90,000), Manor (280,000) and Mansion (850,000). You can switch back to a model you already bought for free.'),
  L2('Cada modelo cambia paredes y suelo y abre una puerta al norte del salón hacia el ala nueva: taller con máquinas artesanas, patio de granja vallado con bancales y espantapájaros y, en la Casona y la Mansión, biblioteca, comedor, salón de baile y galería.', 'Each model changes walls and floor and opens a door north of the living room to the new wing: workshop with artisan machines, fenced farm patio with plots and a scarecrow and, in the Manor and Mansion, library, dining room, ballroom and gallery.'),
  L2('Máquinas: barril (uva, melón, fruta estelar, miel → vino, zumo, néctar, hidromiel), tarro (zanahoria, tomate, calabaza, trigo → conservas), prensa (leche → queso) y telar (lana → tela). Mete hasta 5 y vuelve cuando esté listo.', 'Machines: keg (grape, melon, star fruit, honey → wine, juice, nectar, mead), jar (carrot, tomato, pumpkin, wheat → preserves), press (milk → cheese) and loom (wool → cloth). Put in up to 5 and come back when it is ready.')], () => null]);
