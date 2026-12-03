// ================= 7.26: COCINA DE CASA A PANTALLA COMPLETA, NEVERA, LIBRO DE COCINA Y CAJA DEL SÚPER =================
// Sergio: «el trabajo de cocina hay que hacerlo mucho mejor»: una cocina en todas las casas, una pantalla entera para
// cocinar (mover la sartén con el dedo, ver tu mano, prender el fuego, voltear la carne, hornear), la comida se puede
// quemar (y la cocina también), horno y cocinas mejores que se compran para la casa, nevera con lista de compras,
// libro de cocina con todas las recetas y tus ingredientes, diario del cocinero y unas 50 recetas de 4-5 ingredientes.
// La caja del supermercado también pasa a una pantalla entera: arrastras los productos por el lector, pesas la fruta,
// embolsas (lo frágil arriba) y das el vuelto con las monedas.
//  · Reutiliza los 50 platos de la 4.34 (PL, IG): no se duplican. Las 43 recetas nuevas van al final de PL con la región
//    'casa' (en las hogueras salen como «solo en casa»). Los ingredientes nuevos van al final de IG.
//  · AGENTS.md dice que los oficios se juegan en el mapa; Sergio pidió expresamente estas dos pantallas enteras (anotado
//    en AGENTS.md como excepción).
SAVEKEYS.push('coc');
function cocD() { const P = G.P, c = P.coc = P.coc || {}; c.k = c.k || {}; c.fr = c.fr || {}; c.list = c.list || {}; c.list.r = c.list.r || []; c.list.x = c.list.x || {};
  c.log = c.log || []; c.best = c.best || {}; c.disc = c.disc || {}; c.rw = c.rw || {}; for (const k of ['n', 'np', 'nb', 'nf']) c[k] = c[k] || 0; if (typeof c.note !== 'string') c.note = ''; return c; }
function cocBase() { const M = G.map; if (!M) return null; return M.homeBase || (typeof homeBaseOf === 'function' ? homeBaseOf(M.id) : M.id); }
function cocK(base) { const c = cocD(), b = base || cocBase() || 'casa'; return c.k[b] = c.k[b] || { lv: 0, oven: 0, fire: 0 }; }
function cocJl() { const P = G.P; return (P.jobs && P.jobs.cocina || { lv: 1 }).lv; }
function cocLog(t) { const c = cocD(); c.log.unshift([typeof calDay === 'function' ? calDay() : 0, t]); if (c.log.length > 80) c.log.length = 80; }
const COC_TIERS = [
  [L2('Fogón de leña', 'Wood stove'), 0, L2('La cocina con la que viene la casa.', 'The kitchen the house comes with.')],
  [L2('Cocina de gas', 'Gas cooker'), 2500, L2('Zona perfecta +25 %, se pega y quema un 15 % más lento, +10 % de experiencia.', 'Perfect zone +25%, sticks and burns 15% slower, +10% XP.')],
  [L2('Cocina de acero', 'Steel range'), 9000, L2('Zona perfecta +50 %, quema un 30 % más lento, +20 % de experiencia, 20 % de plato extra.', 'Perfect zone +50%, burns 30% slower, +20% XP, 20% extra dish.')],
  [L2('Cocina de chef', 'Chef\'s kitchen'), 30000, L2('Zona perfecta +75 %, quema un 45 % más lento, +35 % de experiencia, 35 % de plato extra y rociadores: la cocina ya no se incendia.', 'Perfect zone +75%, burns 45% slower, +35% XP, 35% extra dish and sprinklers: the kitchen no longer catches fire.')]];
const COC_OVEN = 4000;
function cocBonus(base) { const lv = cocK(base).lv | 0; return { lv, zone: 1 + 0.25 * lv, burn: 1 - 0.15 * lv, xp: [0, 10, 20, 35][lv], extra: [0, 0, 0.2, 0.35][lv], safe: lv >= 3 }; }
function cocOvenHas(base) { if (cocK(base).oven) return true; const b = base || cocBase(); try { return [...bldMine().values()].some(r => (r.m === b || r.m === homeUpId(b)) && r.k === 'of_horno'); } catch (e) { return false; } }

// =====================================================================================
// INGREDIENTES NUEVOS: tipos de carne y despensa (al final de IG: la despensa de las hogueras también los vende)
// =====================================================================================
const IG2 = [['res', 'Lomo de res', 'Beef sirloin', '#a02a2a'], ['cerdo', 'Cerdo', 'Pork', '#e89a8a'], ['cordero', 'Cordero', 'Lamb', '#c8705a'], ['pavo', 'Pavo', 'Turkey', '#e0b080'],
  ['pato', 'Pato', 'Duck', '#d08a5a'], ['chorizo', 'Chorizo', 'Chorizo', '#b8402a'], ['tocino', 'Tocino', 'Bacon', '#e87a6a'], ['ajo', 'Ajo', 'Garlic', '#f0e8d8'],
  ['mantequilla', 'Mantequilla', 'Butter', '#ffe070'], ['aceite', 'Aceite', 'Oil', '#e8c030'], ['frijol', 'Frijoles', 'Beans', '#7a3a2a'], ['fideos', 'Fideos', 'Noodles', '#f0d890'],
  ['pimiento', 'Pimiento', 'Bell pepper', '#40a040'], ['champinon', 'Champiñones', 'Mushrooms', '#d8c8b0'], ['crema', 'Crema de leche', 'Cream', '#fff4e0'], ['harina', 'Harina', 'Flour', '#f4efe4'],
  ['chocolate', 'Chocolate', 'Chocolate', '#6a3a1a'], ['espinaca', 'Espinaca', 'Spinach', '#2a8a3a']];
const COC_MEAT = new Set(['carne', 'pollo', 'res', 'cerdo', 'cordero', 'pavo', 'pato', 'chorizo', 'tocino']);
for (const g of IG2) { const [id, es, en, c] = g; if (!ITEMS['ig_' + id]) it('ig_' + id, { n: L2(es, en), t: 'mat', stack: true, tier: 1, price: COC_MEAT.has(id) ? 12 : 6, icon: ['ofi', 'ig_' + id], ing: 1 }); if (!IG.some(q => q[0] === id)) IG.push(g); }
hookAround('drawIng', (next, p, id, c) => {
  if (!IG2.some(g => g[0] === id)) return next(p, id, c);
  const D = C, a = D(c), dk = D(shade(c, -0.35)), lt = D(shade(c, 0.4)), W = D('#fff4ec'), bone = D('#f4ecdc');
  if (id === 'res' || id === 'cordero') { p.ell(8, 9, 6, 4, a); p.ell(7, 8, 3, 2, lt); p.line(4, 10, 11, 7, W); if (id === 'cordero') { p.rect(12, 5, 3, 2, bone); p.set(14, 4, bone); } }
  else if (id === 'cerdo') { p.ell(7, 9, 5, 4, a); p.ell(7, 9, 3, 2, lt); p.ell(7, 9, 5.5, 4.5, a); p.ell(6, 8, 2.5, 1.5, lt); p.rect(11, 8, 4, 2, bone); p.set(15, 7, bone); p.set(15, 10, bone); }
  else if (id === 'pavo' || id === 'pato') { p.ball(7, 8, 5, 4.5, [dk, a, lt]); p.line(10, 11, 14, 14, bone); p.set(14, 13, bone); p.set(13, 14, bone); }
  else if (id === 'chorizo') { for (const x of [4, 8, 12]) p.ball(x, 9, 2.3, 3, [dk, a, lt]); p.set(6, 9, dk); p.set(10, 9, dk); }
  else if (id === 'tocino') { for (const y of [5, 9, 13]) { p.hl(2, y, 12, a); p.hl(2, y + 1, 12, W); for (let x = 3; x < 14; x += 4) p.set(x, y, lt); } }
  else if (id === 'ajo') { p.ball(8, 10, 5, 4, [D('#d8d0c0'), a, D('#ffffff')]); p.vl(8, 3, 4, D('#c8c0a8')); p.vl(6, 7, 6, D('#d8d0c0')); p.vl(10, 7, 6, D('#d8d0c0')); }
  else if (id === 'mantequilla') { p.rect(2, 7, 12, 6, D('#e8e8f0')); p.rect(3, 5, 10, 6, a); p.hl(3, 5, 10, lt); p.vl(12, 5, 6, dk); }
  else if (id === 'aceite') { p.rect(5, 6, 6, 9, a); p.rect(6, 3, 4, 3, D('#c8e0f0')); p.rect(6, 1, 4, 2, D('#3a8a3a')); p.hl(5, 10, 6, D('#3a8a3a')); p.vl(6, 7, 6, lt); }
  else if (id === 'frijol') { for (const [x, y] of [[4, 10], [8, 9], [11, 11], [6, 12], [10, 7], [5, 7]]) p.ell(x, y, 2, 1.4, a); p.set(8, 8, lt); p.set(4, 9, lt); }
  else if (id === 'fideos') { p.ell(8, 10, 6, 4, D(shade(c, -0.2))); for (let k = 0; k < 4; k++) p.ell(8, 10 - k, 5 - k, 3 - k * 0.6, k % 2 ? a : lt); }
  else if (id === 'pimiento') { p.ball(8, 9, 5, 5, [dk, a, lt]); p.rect(7, 2, 2, 3, D('#3a6a2a')); p.vl(8, 6, 7, dk); }
  else if (id === 'champinon') { p.ell(8, 7, 6, 3.5, D('#b89a78')); p.ell(8, 6, 5, 2.5, a); p.rect(6, 9, 4, 5, D('#f4ece0')); p.set(6, 5, D('#ffffff')); }
  else if (id === 'crema') { p.rect(4, 5, 8, 10, a); p.poly([[4, 5], [8, 1], [12, 5]], D('#d8c8b0')); p.hl(4, 9, 8, D('#c83a5a')); p.hl(4, 10, 8, D('#c83a5a')); }
  else if (id === 'harina') { p.poly([[3, 14], [4, 4], [12, 4], [13, 14]], a); p.hl(4, 4, 8, D('#c8b890')); p.rect(5, 8, 6, 3, D('#c8a050')); }
  else if (id === 'chocolate') { p.rect(3, 4, 10, 9, a); for (const x of [6, 9]) p.vl(x, 4, 9, dk); for (const y of [7, 10]) p.hl(3, y, 10, dk); p.hl(3, 4, 10, lt); }
  else if (id === 'espinaca') { p.poly([[2, 13], [5, 4], [10, 3], [8, 11]], a); p.poly([[7, 14], [11, 5], [14, 7], [11, 13]], lt); p.line(3, 12, 9, 4, dk); }
  else p.ball(8, 9, 5, 4, [dk, a, lt]);
  p.outline(D('#20140c')); return p; });

// =====================================================================================
// RECETAS NUEVAS DE CASA (43; la mayoría de 4-5 ingredientes). Formato de PL + [9] método + [10] secreta.
// Comprobadas contra las 50 de la 4.34: ceviche, lomo saltado, ají de gallina, causa, pachamanca, paella, tortilla…
// ya estaban y no se repiten.
// =====================================================================================
const PL_CASA = [
  // sartén
  ['chaufa', 'Arroz chaufa', 'Chaufa fried rice', 'casa', 'plate', ['#c89040', '#f0d040', '#40a040'], 'job', 2, [['ig_arroz', 2], ['ig_huevo', 1], ['ig_cebolla', 1], ['ig_cerdo', 1], ['ig_aceite', 1]], 'sarten'],
  ['tallarinsaltado', 'Tallarín saltado', 'Stir-fried noodles', 'casa', 'noodles', ['#e8c070', '#7a2a1a', '#e83a2a'], 'atk', 2, [['ig_fideos', 2], ['ig_res', 1], ['ig_cebolla', 1], ['tomate', 1], ['ig_aceite', 1]], 'sarten'],
  ['pollosaltado', 'Pollo saltado', 'Stir-fried chicken', 'casa', 'saltado', ['#f0c890', '#ffd870', '#f4f4ec'], 'spd', 2, [['ig_pollo', 1], ['ig_papa', 1], ['ig_cebolla', 1], ['tomate', 1], ['ig_arroz', 1]], 'sarten'],
  ['alopobre', 'Bistec a lo pobre', 'Steak «a lo pobre»', 'casa', 'plate', ['#7a2a1a', '#fff8e8', '#e8d040'], 'atk', 3, [['ig_res', 2], ['ig_huevo', 1], ['ig_platano', 1], ['ig_papa', 1], ['ig_arroz', 1]], 'sarten'],
  ['desayuno', 'Huevos con tocino', 'Bacon and eggs', 'casa', 'egg', ['#fff8e8', '#ffd040', '#e87a6a'], 'xp', 1, [['ig_huevo', 2], ['ig_tocino', 1], ['trigo', 1], ['ig_mantequilla', 1]], 'sarten'],
  ['omelette', 'Omelette de champiñones', 'Mushroom omelette', 'casa', 'egg', ['#ffe070', '#d8c8b0', '#2a8a3a'], 'def', 1, [['ig_huevo', 2], ['ig_champinon', 1], ['ig_queso', 1], ['ig_espinaca', 1]], 'sarten'],
  ['pescadofrito', 'Pescado frito', 'Fried fish', 'casa', 'fishplate', ['#d8a050', '#8ad040', '#ffe040'], 'hp', 2, [['sardina', 2], ['ig_harina', 1], ['ig_limon', 1], ['ig_aceite', 1]], 'sarten'],
  ['panqueques', 'Panqueques', 'Pancakes', 'casa', 'cake', ['#e8b060', '#6a3a1a', '#ffe070'], 'xp', 1, [['ig_harina', 1], ['ig_huevo', 1], ['ig_leche', 1], ['ig_mantequilla', 1], ['ig_azucar', 1]], 'sarten'],
  ['fajitas', 'Fajitas de res', 'Beef fajitas', 'casa', 'plate', ['#a02a2a', '#40a040', '#e83a2a'], 'aspd', 3, [['ig_res', 1], ['ig_pimiento', 1], ['ig_cebolla', 1], ['ig_harina', 1], ['ig_aji', 1]], 'sarten'],
  // parrilla
  ['chuleta', 'Chuleta de cerdo', 'Pork chop', 'casa', 'roast', ['#d8805a', '#ffe0a0', '#40a040'], 'hp', 2, [['ig_cerdo', 2], ['ig_ajo', 1], ['ig_limon', 1], ['ig_papa', 1]], 'parrilla'],
  ['bife', 'Bife a la parrilla', 'Grilled steak', 'casa', 'roast', ['#8a2a1a', '#ffd870', '#2a8a3a'], 'atk', 4, [['ig_res', 2], ['ig_ajo', 1], ['ig_mantequilla', 1], ['ig_papa', 1], ['ig_espinaca', 1]], 'parrilla'],
  ['choripan', 'Choripán', 'Choripán', 'casa', 'bread', ['#e0b060', '#b8402a', '#40a040'], 'gold', 1, [['ig_chorizo', 1], ['trigo', 1], ['ig_cebolla', 1], ['tomate', 1]], 'parrilla'],
  ['hamburguesa', 'Hamburguesa casera', 'Homemade burger', 'casa', 'burger', ['#d8a050', '#7a2a1a', '#40a040'], 'atk', 2, [['ig_res', 1], ['trigo', 1], ['ig_queso', 1], ['tomate', 1], ['ig_cebolla', 1]], 'parrilla'],
  ['brochetapollo', 'Brochetas de pollo', 'Chicken skewers', 'casa', 'skewer', ['#f0c890', '#40a040', '#e83a2a'], 'aspd', 2, [['ig_pollo', 1], ['ig_pimiento', 1], ['ig_cebolla', 1], ['ig_champinon', 1]], 'parrilla'],
  ['costillarcordero', 'Costillar de cordero', 'Grilled rack of lamb', 'casa', 'roast', ['#c8705a', '#ffe0a0', '#6ad040'], 'crit', 4, [['ig_cordero', 2], ['ig_ajo', 1], ['herb2', 1], ['ig_papa', 1]], 'parrilla'],
  ['parrillada', 'Parrillada mixta', 'Mixed grill', 'casa', 'roast', ['#8a2a1a', '#b8402a', '#f0c890'], 'hp', 5, [['ig_res', 1], ['ig_cerdo', 1], ['ig_chorizo', 1], ['ig_pollo', 1], ['ig_pimiento', 1]], 'parrilla'],
  // horno (hace falta horno: se compra para la casa o se coloca el Horno de leña del oficio)
  ['polloalabrasa', 'Pollo a la brasa', 'Peruvian rotisserie chicken', 'casa', 'roast', ['#b8602a', '#ffd870', '#40a040'], 'hp', 3, [['ig_pollo', 2], ['ig_ajo', 1], ['ig_aji', 1], ['ig_papa', 2]], 'horno'],
  ['lechon', 'Lechón al horno', 'Roast suckling pork', 'casa', 'roast', ['#c8603a', '#ffe0a0', '#e8803a'], 'def', 4, [['ig_cerdo', 2], ['ig_ajo', 1], ['ig_camote', 1], ['ig_limon', 1]], 'horno'],
  ['pavonavidad', 'Pavo navideño', 'Christmas turkey', 'casa', 'roast', ['#c87a3a', '#ffe0a0', '#c83a2a'], 'regen', 5, [['ig_pavo', 2], ['ig_mantequilla', 1], ['ig_papa', 1], ['uva', 1], ['ig_cebolla', 1]], 'horno'],
  ['lasana', 'Lasaña', 'Lasagna', 'casa', 'layer', ['#e8b040', '#c8302a', '#fff0c0'], 'def', 3, [['ig_fideos', 1], ['ig_res', 1], ['tomate', 1], ['ig_queso', 1], ['ig_crema', 1]], 'horno'],
  ['pizzacasera', 'Pizza casera', 'Homemade pizza', 'casa', 'pizza', ['#e8b060', '#c8302a', '#ffe070'], 'gold', 2, [['ig_harina', 1], ['tomate', 1], ['ig_queso', 1], ['ig_chorizo', 1], ['ig_champinon', 1]], 'horno'],
  ['pancasero', 'Pan casero', 'Homemade bread', 'casa', 'bread', ['#d8a050', '#f0d090', '#fff0c0'], 'regen', 1, [['ig_harina', 2], ['ig_mantequilla', 1], ['ig_leche', 1], ['ig_azucar', 1]], 'horno'],
  ['pielimon', 'Pie de limón', 'Lemon pie', 'casa', 'pie', ['#f8f0a0', '#fff8f0', '#c8a050'], 'crit', 2, [['ig_harina', 1], ['ig_limon', 2], ['ig_huevo', 1], ['ig_azucar', 1], ['ig_mantequilla', 1]], 'horno'],
  ['brownie', 'Brownie', 'Brownie', 'casa', 'cake', ['#5a2a10', '#6a3a1a', '#fff0c0'], 'xp', 2, [['ig_chocolate', 1], ['ig_harina', 1], ['ig_huevo', 1], ['ig_azucar', 1], ['ig_mantequilla', 1]], 'horno'],
  ['quiche', 'Quiche de espinaca', 'Spinach quiche', 'casa', 'pie', ['#e8c070', '#2a8a3a', '#fff0c0'], 'def', 3, [['ig_harina', 1], ['ig_huevo', 2], ['ig_espinaca', 1], ['ig_crema', 1], ['ig_tocino', 1]], 'horno'],
  ['pescadohorno', 'Pescado al horno', 'Baked fish', 'casa', 'fishplate', ['#f0d0b0', '#e83a2a', '#8ad040'], 'regen', 3, [['lubina', 1], ['tomate', 1], ['ig_ajo', 1], ['ig_aceite', 1], ['ig_limon', 1]], 'horno'],
  // olla
  ['tallarinesverdes', 'Tallarines verdes', 'Green noodles', 'casa', 'noodles', ['#4a9a3a', '#f0f0e0', '#a02a2a'], 'job', 2, [['ig_fideos', 2], ['ig_espinaca', 1], ['ig_queso', 1], ['ig_leche', 1], ['ig_res', 1]], 'olla'],
  ['carapulcra', 'Carapulcra', 'Carapulcra', 'casa', 'pot', ['#c88a4a', '#7a3a1a', '#ffe0a0'], 'hp', 3, [['ig_papa', 2], ['ig_cerdo', 1], ['ig_aji', 1], ['ig_ajo', 1], ['ig_cebolla', 1]], 'olla'],
  ['adobo', 'Adobo arequipeño', 'Arequipa pork adobo', 'casa', 'pot', ['#9a2a1a', '#e8803a', '#f4f4ec'], 'atk', 3, [['ig_cerdo', 2], ['ig_aji', 1], ['ig_ajo', 1], ['ig_cebolla', 1], ['ig_camote', 1]], 'olla'],
  ['arrozpato', 'Arroz con pato', 'Duck with rice', 'casa', 'plate', ['#3a7a2a', '#d08a5a', '#e8803a'], 'regen', 4, [['ig_pato', 1], ['ig_arroz', 2], ['ig_ajo', 1], ['ig_aji', 1], ['ig_espinaca', 1]], 'olla'],
  ['cremahongos', 'Crema de champiñones', 'Cream of mushroom soup', 'casa', 'bowl', ['#d8c8b0', '#fff4e0', '#2a8a3a'], 'regen', 1, [['ig_champinon', 2], ['ig_crema', 1], ['ig_mantequilla', 1], ['ig_ajo', 1]], 'olla'],
  ['frijolchorizo', 'Frijoles con chorizo', 'Beans with chorizo', 'casa', 'pot', ['#7a3a2a', '#b8402a', '#f4f4ec'], 'def', 2, [['ig_frijol', 2], ['ig_chorizo', 1], ['ig_cebolla', 1], ['ig_arroz', 1]], 'olla'],
  ['bolognesa', 'Espagueti a la boloñesa', 'Spaghetti bolognese', 'casa', 'noodles', ['#e8c070', '#a8301a', '#40a040'], 'atk', 2, [['ig_fideos', 2], ['ig_res', 1], ['tomate', 1], ['ig_ajo', 1], ['ig_cebolla', 1]], 'olla'],
  ['sudado', 'Sudado de pescado', 'Fish stew', 'casa', 'bowl', ['#e8803a', '#f8d8b8', '#40a040'], 'crit', 3, [['perca', 1], ['tomate', 1], ['ig_cebolla', 1], ['ig_aji', 1], ['ig_ajo', 1]], 'olla'],
  ['arrozleche', 'Arroz con leche', 'Rice pudding', 'casa', 'cup', ['#fff4e0', '#c87a3a', '#f0d090'], 'xp', 1, [['ig_arroz', 1], ['ig_leche', 2], ['ig_azucar', 1], ['ig_mantequilla', 1]], 'olla'],
  // tabla (sin fuego: cortar y mezclar)
  ['cesar', 'Ensalada César', 'Caesar salad', 'casa', 'bowl', ['#6ac050', '#f0d090', '#ffffff'], 'spd', 1, [['ig_espinaca', 1], ['ig_queso', 1], ['ig_pollo', 1], ['trigo', 1], ['ig_aceite', 1]], 'tabla'],
  ['triple', 'Sánguche triple', 'Triple sandwich', 'casa', 'bread', ['#f4ecd8', '#e83a2a', '#ffe070'], 'spd', 1, [['trigo', 1], ['tomate', 1], ['ig_huevo', 1], ['ig_aceite', 1], ['ig_espinaca', 1]], 'tabla'],
  ['salpicon', 'Salpicón de pollo', 'Chicken salpicón', 'casa', 'plate', ['#f0c890', '#e8803a', '#40a040'], 'def', 1, [['ig_pollo', 1], ['zanahoria', 1], ['ig_papa', 1], ['ig_limon', 1], ['ig_aceite', 1]], 'tabla'],
  // secretas: se descubren combinando ingredientes (🧪) o con el Recetario secreto (25 platos en casa)
  ['lomofino', 'Lomo fino del chef', 'Chef\'s tenderloin', 'casa', 'roast', ['#7a1a10', '#ffe0a0', '#5a2a5a'], 'atk', 5, [['ig_res', 2], ['ig_mantequilla', 1], ['ig_champinon', 1], ['uva', 1], ['ig_crema', 1]], 'parrilla', 1],
  ['tartachoco', 'Tarta de chocolate', 'Chocolate cake', 'casa', 'cake', ['#4a200c', '#6a3a1a', '#ffe0f0'], 'xp', 4, [['ig_chocolate', 2], ['ig_harina', 1], ['ig_huevo', 2], ['ig_crema', 1], ['ig_azucar', 1]], 'horno', 1],
  ['mole', 'Mole poblano', 'Mole poblano', 'casa', 'pot', ['#4a1a0a', '#e0b080', '#f4f4ec'], 'hp', 5, [['ig_pavo', 1], ['ig_chocolate', 1], ['ig_aji', 2], ['ig_ajo', 1], ['ig_maiz', 1]], 'olla', 1],
  ['ramencasero', 'Ramen casero', 'Homemade ramen', 'casa', 'noodles', ['#f0d890', '#e89a8a', '#ffd040'], 'regen', 4, [['ig_fideos', 1], ['ig_cerdo', 1], ['ig_huevo', 1], ['ig_champinon', 1], ['ig_cebolla', 1]], 'olla', 1],
  ['festinhogar', 'Festín del hogar', 'Home feast', 'casa', 'roast', ['#c87a3a', '#a02a2a', '#ffd040'], 'gold', 5, [['ig_pavo', 1], ['ig_res', 1], ['ig_cerdo', 1], ['ig_papa', 1], ['uva', 1]], 'horno', 1]];
if (typeof OF_REG !== 'undefined') OF_REG.casa = L2('solo en la cocina de casa', 'home kitchen only');
for (const d of PL_CASA) { if (PL.some(q => q[0] === d[0])) continue; PL.push(d); const [id, es, en, , , , , t] = d;
  for (const pf of [0, 1]) it((pf ? 'plp_' : 'pl_') + id, { n: L2(es, en) + (pf ? ' ★' : ''), t: 'cons', stack: true, tier: t, heal: 80 * t * t + 40, plato: id, perfect: pf, price: 30 * t * t + 20, icon: ['ofi', 'pl_' + id], rar: pf ? Math.min(5, t + 1) : t }); }
it('coc_quemado', { n: L2('Comida quemada', 'Burnt food'), t: 'cons', stack: true, tier: 1, heal: 5, price: 1, icon: ['food', 1], d: L2('Se te pasó el fuego… Al menos llena un poco.', 'You overdid the heat… At least it fills you up a bit.') });
// dibujos de plato nuevos
hookAround('drawDish', (next, p, tpl, c) => {
  if (!['noodles', 'egg', 'burger', 'pizza'].includes(tpl)) return next(p, tpl, c);
  const D = C, [a, b, g] = c.map(x => D(x)), pl = D('#f4f4f0'), plD = D('#c8c8d0');
  if (tpl === 'noodles') { p.ell(8, 9, 6.5, 2.5, D('#f0e8d8')); p.poly([[1, 9], [15, 9], [12, 14], [4, 14]], D('#c83a3a')); p.hl(4, 14, 8, D('#7a1a1a')); for (let k = 0; k < 4; k++) p.hl(3 + k, 8 - (k % 2), 10 - k * 2, k % 2 ? a : D(shade(c[0], 0.25))); p.set(6, 7, b); p.set(10, 7, b); p.set(8, 6, g); p.line(11, 2, 13, 8, D('#c8a070')); p.line(12, 2, 14, 8, D('#c8a070')); }
  else if (tpl === 'egg') { p.ell(8, 11, 7, 3.5, plD); p.ell(8, 10.5, 6.5, 3, pl); p.ell(6, 9, 3.5, 2.5, a); p.ball(6, 9, 1.5, 1.3, [D('#e8a020'), b]); p.rect(9, 9, 5, 1, g); p.rect(9, 11, 5, 1, g); p.rect(9, 10, 5, 1, D('#ffffff')); }
  else if (tpl === 'burger') { p.ell(8, 6, 6, 3.5, a); p.set(6, 4, D('#fff0c0')); p.set(9, 3, D('#fff0c0')); p.hl(2, 8, 12, g); p.rect(2, 9, 12, 2, b); p.hl(2, 11, 12, D('#ffd040')); p.rect(3, 12, 10, 2, a); }
  else if (tpl === 'pizza') { p.ell(8, 9, 7, 5, D(shade(c[0], -0.15))); p.ell(8, 9, 6, 4.2, D('#ffe070')); for (const [x, y] of [[5, 8], [10, 7], [8, 11], [11, 10], [6, 11]]) p.ell(x, y, 1.3, 1, b); p.set(8, 8, g); p.set(4, 10, g); p.line(8, 9, 15, 9, D(shade(c[0], -0.3))); }
  p.outline(D('#20140c')); return p; });

// método de cada receta (las 50 de la 4.34 por su plantilla, con excepciones)
const COC_MOVR = { tortilla: 'sarten', sandwich: 'sarten', papasrellenas: 'sarten', picarones: 'sarten', ceviche: 'tabla', tiradito: 'tabla', causa: 'tabla', huancaina: 'tabla', frutatropical: 'tabla', cevicheimperial: 'tabla' };
const COC_MTPL = { roast: 'parrilla', skewer: 'parrilla', pot: 'olla', bowl: 'olla', cup: 'olla', drink: 'olla', leaf: 'olla', cake: 'horno', bread: 'horno', pie: 'horno' };
function cocMeth(d) { return d[9] || COC_MOVR[d[0]] || COC_MTPL[d[4]] || 'sarten'; }
const COC_MN = { sarten: ['🍳', L2('Sartén', 'Frying pan')], parrilla: ['🥩', L2('Parrilla', 'Grill')], horno: ['🍞', L2('Horno', 'Oven')], olla: ['🍲', L2('Olla', 'Pot')], tabla: ['🔪', L2('Tabla de cortar', 'Cutting board')] };

// ---------- nevera: guarda ingredientes; la cocina usa inventario + nevera ----------
const COC_INGS = new Set(); for (const d of PL) for (const [id] of d[8]) COC_INGS.add(id); for (const g of IG) COC_INGS.add('ig_' + g[0]);
function cocHave(id) { return countItem(id) + (cocD().fr[id] || 0); }
function cocTake(id, n) { const F = cocD().fr, a = Math.min(F[id] || 0, n); if (a) { F[id] -= a; if (F[id] <= 0) delete F[id]; } if (n - a > 0) takeItem(id, n - a); }
function cocHasMats(d) { return d[8].every(([id, n]) => cocHave(id) >= n); }
function cocSecretOpen() { return !!cocD().rw.secret; }
function cocKnown(d) { return !d[10] || !!cocD().disc[d[0]] || cocSecretOpen(); }
function cocNeedLv(d) { return (typeof OF_DISH_LV !== 'undefined' && OF_DISH_LV[d[0]]) || PL_JLV[d[7]]; }
function cocLvOk(d) { return cocJl() >= cocNeedLv(d); }
// PL tiene algún id repetido de versiones viejas (tortilla, paella): se usa el primero, como plDef
function COC_PL() { const seen = new Set(); return PL.filter(d => !seen.has(d[0]) && seen.add(d[0])); }
function cocWhyNot(d, base) { if (!cocKnown(d)) return L2('Receta secreta: descúbrela combinando ingredientes (🧪).', 'Secret recipe: discover it by combining ingredients (🧪).'); if (!cocLvOk(d)) return L2('Necesitas Cocina ', 'You need Cooking ') + cocNeedLv(d); if (cocMeth(d) === 'horno' && !cocOvenHas(base)) return L2('Necesitas un horno (🛠 Mejoras).', 'You need an oven (🛠 Upgrades).'); if (!cocHasMats(d)) return L2('Te faltan ingredientes.', 'You are missing ingredients.'); return ''; }
function cocCan(d, base) { return !cocWhyNot(d, base); }
function cocIngN(id) { const I = ITEMS[id]; return I ? I.n : id; }
function cocStore(silent) { const P = G.P, F = cocD().fr; let n = 0; for (let i = P.inv.length - 1; i >= 0; i--) { const s = P.inv[i]; if (!s || !COC_INGS.has(s.id)) continue; F[s.id] = (F[s.id] || 0) + (s.q || 1); n += s.q || 1; P.inv.splice(i, 1); }
  uiDirty.inv = true; markDirty(true); if (!silent) toast(n ? '🧊 ' + L2('Guardaste ', 'You stored ') + n + L2(' ingredientes en la nevera', ' ingredients in the fridge') : L2('No llevas ingredientes', 'You carry no ingredients'), n ? 'loot' : 'warn'); return n; }
function cocPrice(id) { const I = ITEMS[id]; return Math.max(3, Math.round((typeof plIgPrice === 'function' ? plIgPrice() : 6) * 1.25 * ((I && I.price || 6) / 6))); }
const COC_BUY = () => IG.map(g => 'ig_' + g[0]).filter(id => ITEMS[id]);
function cocMissing() { const L = cocD().list, need = {}; for (const rid of L.r) { const d = plDef(rid); if (d) for (const [id, n] of d[8]) need[id] = (need[id] || 0) + n; } for (const id in L.x) need[id] = (need[id] || 0) + L.x[id];
  const out = []; for (const id in need) { const h = cocHave(id); out.push([id, need[id], h]); } return out.sort((a, b) => (a[2] >= a[1]) - (b[2] >= b[1])); }
function cocPin(id) { const L = cocD().list; const i = L.r.indexOf(id); if (i >= 0) L.r.splice(i, 1); else { L.r.push(id); if (L.r.length > 12) L.r.shift(); } markDirty(); return i < 0; }

let FR_TAB = 'in';
function fridgeOpen(tab) { if (tab) FR_TAB = tab; const P = G.P, c = cocD(), F = c.fr; let body = '';
  const row = (id, right) => `<div class="srow">${iconHTML(ITEMS[id] ? ITEMS[id].icon : ['bag'], 28)}<div class="sn"><b>${esc(cocIngN(id))}</b>${right[0]}</div>${right[1]}</div>`;
  if (FR_TAB === 'in') { const ids = Object.keys(F).filter(id => F[id] > 0 && ITEMS[id]).sort((a, b) => cocIngN(a).localeCompare(cocIngN(b)));
    body = `<div class="row"><button class="btn gold" id="frStore">🧊 ${L2('Guardar todos mis ingredientes', 'Store all my ingredients')}</button><button class="btn" id="frTakeAll">${L2('Sacarlo todo', 'Take everything')}</button></div>
      <p class="hint">${L2('La cocina de casa usa lo que hay en la nevera y lo que llevas encima. Lo de la nevera no ocupa sitio en tu bolsa.', 'The home kitchen uses what is in the fridge plus what you carry. Fridge items take no bag space.')}</p>
      <div class="slist">${ids.length ? ids.map(id => row(id, [`<small>×${F[id]}</small>`, `<button class="btn sm" data-frt="${id}">${L2('Sacar', 'Take')}</button>`])).join('') : `<p class="hint">${L2('La nevera está vacía.', 'The fridge is empty.')}</p>`}</div>`; }
  else if (FR_TAB === 'list') { const miss = cocMissing(), cost = miss.reduce((s, [id, n, h]) => s + Math.max(0, n - h) * (COC_BUY().includes(id) ? cocPrice(id) : 0), 0);
    const pins = c.list.r.map(rid => { const d = plDef(rid); return d ? `<span class="chip on" data-frunpin="${rid}">${iconHTML(['ofi', 'pl_' + rid], 16)} ${esc(L2(d[1], d[2]))} ✕</span>` : ''; }).join(' ');
    body = `<p class="hint">${L2('Apunta recetas desde el libro de cocina (📝) o ingredientes sueltos. Aquí ves lo que te falta.', 'Pin recipes from the cookbook (📝) or single ingredients. Here you see what you are missing.')}</p><div>${pins || `<small>${L2('Sin recetas apuntadas.', 'No pinned recipes.')}</small>`}</div>
      <div class="slist">${miss.map(([id, n, h]) => row(id, [`<small style="color:${h >= n ? '#c8ffb0' : '#ffb0a0'}">${h >= n ? '✔ ' : ''}${h}/${n}</small>`, c.list.x[id] ? `<button class="btn sm" data-frx="${id}">✕</button>` : ''])).join('') || ''}</div>
      <div class="row"><select id="frAdd">${COC_BUY().concat([...COC_INGS].filter(i => !/^ig_/.test(i) && ITEMS[i])).map(id => `<option value="${id}">${esc(cocIngN(id))}</option>`).join('')}</select><button class="btn sm" id="frAddB">+ ${L2('Apuntar', 'Add')}</button>
      ${cost ? `<button class="btn gold" id="frBuyMiss">🛒 ${L2('Pedir lo que falta', 'Order what is missing')} (${fmt(cost)} ${L2('oro', 'gold')})</button>` : ''}</div>
      <p class="hint">${L2('Notas:', 'Notes:')}</p><textarea id="frNote" maxlength="400" style="width:100%;min-height:4em">${esc(c.note)}</textarea>`; }
  else { body = `<p class="hint">${L2('Pedido a domicilio: llega directo a la nevera (un poco más caro que en la despensa o el súper).', 'Home delivery: it goes straight into the fridge (a little dearer than the pantry or the supermarket).')}</p>
      <div class="slist">${COC_BUY().map(id => row(id, [`<small>${L2('En casa', 'At home')}: ${cocHave(id)}</small>`, `<button class="btn sm" data-frb="${id}">×5 · ${fmt(cocPrice(id) * 5)}</button>`])).join('')}</div>`; }
  openModal(`<h2>🧊 ${L2('Nevera', 'Fridge')}</h2><div class="row"><button class="chip ${FR_TAB === 'in' ? 'on' : ''}" data-frtab="in">🧊 ${L2('Dentro', 'Inside')}</button><button class="chip ${FR_TAB === 'list' ? 'on' : ''}" data-frtab="list">📝 ${L2('Lista de compras', 'Shopping list')}</button><button class="chip ${FR_TAB === 'buy' ? 'on' : ''}" data-frtab="buy">🛒 ${L2('Pedido', 'Order')}</button></div>
    <div class="pvBody">${body}</div><div class="row"><span class="hint">💰 ${fmt(P.gold)}</span><button class="btn" id="mclose">${L2('Cerrar', 'Close')}</button></div>`, 'party');
  $('#mclose').onclick = closeModal; $$('#modal [data-frtab]').forEach(b => b.onclick = () => fridgeOpen(b.dataset.frtab));
  const on = (sel, f) => { const e = $(sel); if (e) e.onclick = f; };
  on('#frStore', () => { cocStore(); fridgeOpen(); });
  on('#frTakeAll', () => { for (const id of Object.keys(F)) { if (giveItem(id, F[id], true)) delete F[id]; else break; } markDirty(true); fridgeOpen(); });
  $$('#modal [data-frt]').forEach(b => b.onclick = () => { const id = b.dataset.frt; if (giveItem(id, 1, true)) { F[id]--; if (F[id] <= 0) delete F[id]; markDirty(); } fridgeOpen(); });
  $$('#modal [data-frunpin]').forEach(b => b.onclick = () => { cocPin(b.dataset.frunpin); fridgeOpen(); });
  $$('#modal [data-frx]').forEach(b => b.onclick = () => { delete c.list.x[b.dataset.frx]; markDirty(); fridgeOpen(); });
  on('#frAddB', () => { const id = $('#frAdd').value; c.list.x[id] = (c.list.x[id] || 0) + 1; markDirty(); fridgeOpen(); });
  const nt = $('#frNote'); if (nt) nt.oninput = () => { c.note = nt.value.slice(0, 400); markDirty(); };
  on('#frBuyMiss', () => { let cost = 0; const buy = []; for (const [id, n, h] of cocMissing()) if (h < n && COC_BUY().includes(id)) { buy.push([id, n - h]); cost += (n - h) * cocPrice(id); }
    if (P.gold < cost) { toast(L2('No tienes oro suficiente', 'Not enough gold'), 'warn'); return; } P.gold -= cost; for (const [id, n] of buy) F[id] = (F[id] || 0) + n; sfx('coin'); toast('🛒 ' + L2('Pedido en la nevera', 'Order in the fridge'), 'loot'); markDirty(true); fridgeOpen(); });
  $$('#modal [data-frb]').forEach(b => b.onclick = () => { const id = b.dataset.frb, cst = cocPrice(id) * 5; if (P.gold < cst) { toast(L2('No tienes oro suficiente', 'Not enough gold'), 'warn'); return; } P.gold -= cst; F[id] = (F[id] || 0) + 5; sfx('coin'); markDirty(true); fridgeOpen(); });
}

// ---------- libro de cocina y diario del cocinero (en la alacena de cada casa) ----------
let BK_TAB = 'rec', BK_M = 'all';
const COC_RW = [[1, 'gold', 150, L2('Primer plato en casa: 150 de oro', 'First home dish: 150 gold')], [10, 'cos', 'c_coc_panuelo', L2('10 platos: Pañuelo de cocina', '10 dishes: Kitchen headscarf')],
  [25, 'secret', 0, L2('25 platos: Recetario secreto (las 5 recetas secretas)', '25 dishes: Secret recipe book (the 5 secret recipes)')], [50, 'cos', 'c_coc_delantal', L2('50 platos: Delantal de cocina casera', '50 dishes: Home-cooking apron')],
  [100, 'gold', 8000, L2('100 platos: 8.000 de oro', '100 dishes: 8,000 gold')], [200, 'gold', 20000, L2('200 platos: 20.000 de oro', '200 dishes: 20,000 gold')]];
cosm('c_coc_panuelo', L2('Pañuelo de cocina', 'Kitchen headscarf'), 'head', OFC('bandana', '#d83a3a', '#f4f4f0', { cover: 'hat' }), { src: L2('Cocina de casa: 10 platos', 'Home kitchen: 10 dishes') });
cosm('c_coc_delantal', L2('Delantal de cocina casera', 'Home-cooking apron'), 'body', OFC('leather', '#f4f4f0', '#d83a3a'), { src: L2('Cocina de casa: 50 platos', 'Home kitchen: 50 dishes') });
for (const id of ['c_coc_panuelo', 'c_coc_delantal']) it('cosi_' + id, { n: COSM[id].n, t: 'cos', cos: id, price: 3000, icon: ['hanger'], rar: 3 });
function cocRewards() { const c = cocD(); for (const [n, k, v, t] of COC_RW) { if (c.n < n || c.rw[n]) continue; c.rw[n] = 1;
  if (k === 'gold') G.P.gold += v; else if (k === 'cos') giveCosmetic(v); else if (k === 'secret') c.rw.secret = 1;
  toast('🏅 ' + t, 'quest', 5); cocLog('🏅 ' + t); } }
function bookOpen(tab) { if (tab) BK_TAB = tab; const P = G.P, c = cocD(), base = cocBase(); let body = '';
  if (BK_TAB === 'rec') { const list = COC_PL().filter(d => BK_M === 'all' || cocMeth(d) === BK_M).slice().sort((a, b) => cocCan(b, base) - cocCan(a, base) || a[7] - b[7] || L2(a[1], a[2]).localeCompare(L2(b[1], b[2])));
    const chips = [['all', '📖 ' + L2('Todas', 'All')]].concat(Object.keys(COC_MN).map(k => [k, COC_MN[k][0] + ' ' + COC_MN[k][1]])).map(([k, t]) => `<button class="chip ${BK_M === k ? 'on' : ''}" data-bkm="${k}">${t}</button>`).join('');
    body = `<div class="row" style="flex-wrap:wrap">${chips}</div><div class="slist">${list.map(d => { const kn = cocKnown(d), why = cocWhyNot(d, base), pin = c.list.r.includes(d[0]), best = c.best[d[0]] || 0, cook = ofi().cook[d[0]] || 0;
      const mats = kn ? d[8].map(([id, n]) => `<span style="color:${cocHave(id) >= n ? '#c8ffb0' : '#ffb0a0'}">${esc(cocIngN(id))} ${cocHave(id)}/${n}</span>`).join(', ') : '? ? ?';
      return `<div class="srow">${iconHTML(['ofi', 'pl_' + d[0]], 32)}<div class="sn"><b>${kn ? esc(L2(d[1], d[2])) : '??? (' + L2('secreta', 'secret') + ')'}${cook ? ` <small>×${cook}</small>` : ''}${best ? ' <small style="color:#ffd040">' + '★'.repeat(best) + '</small>' : ''}</b>
        <small>${COC_MN[cocMeth(d)][0]} ${COC_MN[cocMeth(d)][1]} · ${plTxt(d)} · ${L2('Cocina', 'Cooking')} ${cocNeedLv(d)}${d[3] && d[3] !== 'casa' ? ' · ' + esc(OF_REG[d[3]]) : ''}</small><small>${mats}</small>${why ? `<small style="color:#ffc890">${esc(why)}</small>` : ''}</div>
        ${kn ? `<button class="btn sm ${pin ? 'gold' : ''}" data-bkpin="${d[0]}">📝</button>` : ''}</div>`; }).join('')}</div>`; }
  else if (BK_TAB === 'ing') { const have = {}; for (const s of P.inv) if (s && COC_INGS.has(s.id)) have[s.id] = (have[s.id] || 0) + (s.q || 1); for (const id in c.fr) have[id] = (have[id] || 0) + c.fr[id];
    const prod = P.inv.filter(s => s && /^(ofp_|pl_|plp_)/.test(s.id));
    body = `<p class="hint">${L2('Tus ingredientes (bolsa + nevera). El pescado sale de la pesca, las verduras del huerto y las hierbas de la herbolaria; la carne y la despensa, de la nevera (🛒), las hogueras y los supermercados.', 'Your ingredients (bag + fridge). Fish comes from fishing, vegetables from the garden and herbs from herbalism; meat and pantry goods from the fridge (🛒), campfires and supermarkets.')}</p>
      <div class="slist">${Object.keys(have).sort((a, b) => cocIngN(a).localeCompare(cocIngN(b))).map(id => `<div class="srow">${iconHTML(ITEMS[id].icon, 28)}<div class="sn"><b>${esc(cocIngN(id))}</b><small>×${have[id]}${c.fr[id] ? ' · 🧊 ' + c.fr[id] : ''} · ${PL.filter(d => d[8].some(m => m[0] === id)).length} ${L2('recetas', 'recipes')}</small></div></div>`).join('') || `<p class="hint">${L2('No tienes ingredientes.', 'You have no ingredients.')}</p>`}</div>
      <h4>🍽 ${L2('Tus platos y productos', 'Your dishes and products')}</h4><div class="slist">${prod.map(s => `<div class="srow">${iconHTML(ITEMS[s.id].icon, 28)}<div class="sn"><b>${esc(ITEMS[s.id].n)}</b><small>×${s.q || 1}</small></div></div>`).join('') || `<p class="hint">—</p>`}</div>`; }
  else { const known = COC_PL().filter(d => ofi().cook[d[0]]).length, K = cocK(base);
    body = `<div class="srow"><div class="sn"><b>👨‍🍳 ${L2('Cocina nivel', 'Cooking level')} ${cocJl()}</b><small>${L2('Platos en casa', 'Home dishes')}: ${c.n} · ★★★ ${c.np} · ${L2('quemados', 'burnt')} ${c.nb} · ${L2('incendios', 'fires')} ${c.nf}</small><small>${L2('Recetas probadas', 'Recipes tried')}: ${known}/${COC_PL().length} · ${L2('Tu cocina', 'Your kitchen')}: ${COC_TIERS[K.lv][0]}${cocOvenHas(base) ? ' + ' + L2('horno', 'oven') : ''}</small></div></div>
      <h4>🏅 ${L2('Recompensas', 'Rewards')}</h4><div class="slist">${COC_RW.map(([n, , , t]) => `<div class="srow"><div class="sn"><b style="color:${c.rw[n] ? '#c8ffb0' : '#ffffff'}">${c.rw[n] ? '✔' : Math.min(c.n, n) + '/' + n} · ${esc(t)}</b></div></div>`).join('')}</div>
      <h4>📔 ${L2('Diario', 'Diary')}</h4><div class="slist">${c.log.map(([d, t]) => `<div class="gsrc"><span><small>${L2('Día', 'Day')} ${d + 1}</small> · ${esc(t)}</span></div>`).join('') || `<p class="hint">${L2('Todavía no has cocinado en casa.', 'You have not cooked at home yet.')}</p>`}</div>`; }
  openModal(`<h2>📖 ${L2('Libro de cocina', 'Cookbook')}</h2><div class="row"><button class="chip ${BK_TAB === 'rec' ? 'on' : ''}" data-bkt="rec">📖 ${L2('Recetas', 'Recipes')} (${COC_PL().length})</button><button class="chip ${BK_TAB === 'ing' ? 'on' : ''}" data-bkt="ing">🧺 ${L2('Ingredientes y productos', 'Ingredients & products')}</button><button class="chip ${BK_TAB === 'dia' ? 'on' : ''}" data-bkt="dia">📔 ${L2('Diario del cocinero', 'Chef\'s diary')}</button></div>
    <div class="pvBody">${body}</div><div class="row"><button class="btn" id="mclose">${L2('Cerrar', 'Close')}</button></div>`, 'party');
  $('#mclose').onclick = closeModal; $$('#modal [data-bkt]').forEach(b => b.onclick = () => bookOpen(b.dataset.bkt)); $$('#modal [data-bkm]').forEach(b => b.onclick = () => { BK_M = b.dataset.bkm; bookOpen(); });
  $$('#modal [data-bkpin]').forEach(b => b.onclick = () => { const on = cocPin(b.dataset.bkpin); toast(on ? '📝 ' + L2('Apuntada en la lista de la nevera', 'Pinned to the fridge list') : L2('Quitada de la lista', 'Removed from the list'), 'loot'); bookOpen(); });
}

// ---------- muebles de la cocina de casa ----------
Object.assign(BK, { hfridge: { n: L2('Nevera', 'Fridge'), f: 'fridge', sys: 1, cat: 'x', L: 1 }, hoven: { n: L2('Horno', 'Oven'), f: 'kitoven', sys: 1, cat: 'x', L: 1 } }); BK_KEYS.push('hfridge', 'hoven');
hookAfter('newHomeMap', (M, id, upper) => { if (upper || !M || !M.fixed) return; try {
  const occ = hOcc(M), put = (k, x, y) => { const at = hFind(M, k, x, y, occ); if (!at) return; M.fixed.set(bkey(id, at[0], at[1], 1), { m: id, x: at[0], y: at[1], L: 1, k, sys: 1 }); occ.add(at[0] + ',' + at[1]); };
  put('hfridge', 11, 11); if (cocK(M.homeBase).oven) put('hoven', 9, 11); } catch (e) { if (typeof errOnce === 'function') errOnce('v726 cocina casa', e); } });
function cocAddOven() { const M = G.map; if (!M || !M.bnew || M.upperOf || !M.fixed) return; for (const r of M.fixed.values()) if (r.k === 'hoven') return; const occ = hOcc(M), at = hFind(M, 'hoven', 9, 11, occ); if (!at) return; M.fixed.set(bkey(M.id, at[0], at[1], 1), { m: M.id, x: at[0], y: at[1], L: 1, k: 'hoven', sys: 1 }); bldApply(M); }
hookAround('genFurn', (next, kind, f) => {
  if (kind !== 'fridge' && kind !== 'kitoven') return next(kind, f);
  let p, ax, ay; const D = C, st = ['#8a96a4', '#b8c2cc', '#dce4ea', '#f4f8fa'].map(h => D(h));
  if (kind === 'fridge') { p = new Pix(16, 34); p.rect(1, 2, 14, 31, st[2]); p.rect(1, 2, 14, 1, st[3]); p.vl(1, 2, 31, st[3]); p.vl(14, 2, 31, st[1]); p.hl(1, 12, 14, st[0]); p.rect(11, 5, 2, 5, st[0]); p.rect(11, 15, 2, 8, st[0]);
    p.rect(3, 16, 4, 3, D('#ffd040')); p.rect(4, 20, 5, 2, D('#ff7a9a')); p.set(3, 6, D('#5ad0ff')); p.hl(1, 32, 14, st[0]); ax = 8; ay = 33; }
  else { p = new Pix(18, 24); p.rect(1, 3, 16, 20, D('#3a3a44')); p.hl(1, 3, 16, D('#6a6a76')); p.rect(3, 9, 12, 9, D('#1a1a20')); p.rect(4, 10, 10, 7, D(f % 2 ? '#ff9a3a' : '#ff7a2a')); p.rect(5, 14, 8, 2, D('#c8702a'));
    p.hl(3, 7, 12, D('#c8c8d0')); for (const x of [4, 8, 12]) p.set(x, 5, D('#ffd040')); p.hl(1, 22, 16, D('#1a1a20')); ax = 9; ay = 23; }
  p.outline(OUTL); return { c: p.canvas(), ax, ay, light: kind === 'kitoven' ? '#ff9a3a' : undefined }; });
Object.assign(FURN_ACT, {
  cauldron: [L2('Cocinar (cocina de casa)', 'Cook (home kitchen)'), 'food', () => cocOpen()],
  counter: [L2('Cocinar (cocina de casa)', 'Cook (home kitchen)'), 'food', () => cocOpen()],
  kitoven: [L2('Hornear', 'Bake'), 'food', () => cocOpen('horno')],
  fridge: [L2('Nevera y lista de compras', 'Fridge and shopping list'), 'bag', () => fridgeOpen()],
  potshelf: [L2('Libro de cocina y diario', 'Cookbook and diary'), 'book', () => bookOpen()] });
if (!FURN_ACT.of_of_horno) FURN_ACT.of_of_horno = [L2('Hornear', 'Bake'), 'food', () => cocOpen('horno')];
// humo en la casa si la cocina se incendió
WORLD_DRAW.push((cx, cy) => { const M = G.map; if (!M || !M.bnew || M.upperOf || !G.P || !G.P.coc) return; const K = cocK(M.homeBase); if (!K.fire) return;
  for (const o of M.objs) { if (o.k !== 'furn' || o.f !== 'cauldron') continue; const sx = o.px - cx, sy = o.py - cy - 18; for (let k = 0; k < 6; k++) { const t = (G.t * 0.6 + k / 6) % 1; ctx.fillStyle = `rgba(40,36,34,${(0.55 * (1 - t)).toFixed(2)})`; ctx.beginPath(); ctx.arc(sx + Math.sin(t * 6 + k) * 6, sy - t * 36, 4 + t * 8, 0, 7); ctx.fill(); } } });
