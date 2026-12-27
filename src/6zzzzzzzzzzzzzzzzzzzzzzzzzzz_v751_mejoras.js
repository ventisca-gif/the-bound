// ================= 7.51: PEDIDOS DE SERGIO TRAS LA 7.50 (las dos ediciones) =================
// 1) Torre de los Portales: el vestíbulo vuelve a ser blanco con sus cuadros y los 13 portales vuelven a estar en él
//    (en dos filas que caben en la sala; ver 6zzzz…_v750_torre.js). Las mazmorras tienen un tramo más (3 caminos + jefe),
//    son más largas y cada camino tiene un recoveco con un cofre.
// 2) Experiencia de la torre: los monstruos de las mazmorras dan menos (van en grupos muy juntos) y el cofre final da
//    menos nivel. Medido: una mazmorra completa daba ~1,1 niveles a su nivel; ahora ~0,45.
// 3) Oro de los encargos: el tablón del gremio (Kael), los encargos de las facciones y las misiones semanales del gremio
//    pagaban menos que matar esos monstruos por tu cuenta (13 monstruos = 884 de oro y el encargo daba 618 a nivel 60).
// 4) Bodas: la ceremonia busca un sitio despejado junto a la plaza (sin casas, puestos ni árboles encima) y aparta a
//    los vecinos que estaban en medio.
// 5) Nombres: los rankings, gremios y jugadores online ocultan nombres groseros (español e inglés) o polémicos, y al
//    crear un personaje no se permiten.
// 6) Mundo espiritual: tras encender las tres llamas, la flecha amarilla te lleva al portal del centro para salir.
// 7) Guía de curación: si tienes heridas, contusiones o enfermedades sale el botón 🩹 con dónde curarte y la flecha.
// 8) Casa: terreno ampliable con oro (huerto trasero, corral y granja), que también ven los que te visitan.
// 9) Pantalla de muerte nueva (blanca, «Despierta, héroe…») y fama: los vecinos recuerdan tus hazañas.

// =====================================================================================
// 2) EXPERIENCIA DE LAS MAZMORRAS DE LA TORRE
// =====================================================================================
const DG6_XPM = 0.55, DG6_BOSSXP = 0.8, DG6_CHESTXP = 0.35;
hookBefore('killMob', m => { if (!m || m._dg6 || !m.map) return; const C = CAVES[m.map]; if (!C || !C.dg) return; m._dg6 = 1; m.xp = Math.max(1, Math.round((m.xp || 0) * (m.boss ? DG6_BOSSXP : DG6_XPM))); });
let DG6_CHEST = 0;
{ const f = XACT.dg_reward && XACT.dg_reward[2]; if (f) XACT.dg_reward[2] = o => { DG6_CHEST = 1; try { return f(o); } finally { DG6_CHEST = 0; } }; }
hookAround('gainXp', (next, n, ...a) => next(DG6_CHEST ? Math.round(n * DG6_CHESTXP) : n, ...a));

// cofre del recoveco de cada camino (uno por recorrido)
XACT.dg5_cofre = [L2('Cofre escondido', 'Hidden chest'), 'bag', o => { if (o.opened) return; o.opened = 1; o.hidden = true; const P = G.P, C = CAVES[G.map.id] || {}, lv = (C.lv && C.lv[1]) || P.lv;
  const g = Math.round(900 * (1 + lv / 20)); P.gold += g; giveItem('esencia_portal', 1 + Math.floor(lv / 120)); if (ITEMS.pocion1) giveItem(lv > 80 && ITEMS.pocion3 ? 'pocion3' : 'pocion1', 2);
  floatText(o.px, o.py - 30, '+' + fmt(g) + L2(' oro', ' gold'), '#ffd040', true); sfx('coin'); markDirty(); }];
hookAfter('makeCave', (M, id) => { const D = CAVES[id]; if (!M || !D || !D.stage || !M._alc || M._alcDone) return; M._alcDone = 1; putNear(M, 'tr_cofre', M._alc[0], M._alc[1], [[0, 0]], { xact: 'dg5_cofre' }); });

// =====================================================================================
// 3) ORO DE LOS ENCARGOS
// =====================================================================================
hookAfter('boardQuests', (out, lv) => { if (!Array.isArray(out)) return; for (const q of out) { const o = q.obj && q.obj[0], n = (o && o.n) || 8; if (!q.rew) continue;
  const g = o && o.t === 'kill' ? (400 + lv * 95) * n / 10 : o && o.t === 'job' ? (350 + lv * 80) * n / 8 : (500 + lv * 110) * n / 6;
  q.rew.gold = Math.max(q.rew.gold || 0, Math.round(g)); } });
hookAfter('facDone', () => { const P = G.P; if (!P) return; const extra = 1100 + P.lv * 220; P.gold += extra; floatText(P.x, P.y - 54, '+' + fmt(extra) + L2(' oro (gremio)', ' gold (guild)'), '#ffd040', true); });
if (typeof CG_MISS !== 'undefined') for (const m of CG_MISS) m[3] *= 3;

// =====================================================================================
// 4) BODAS EN UN SITIO DESPEJADO
// =====================================================================================
const WED6_SPOT = {}, WED6_R = [-8, -5, 8, 7];
// coste de un sitio: casas, muros y agua lo descartan; objetos sólidos pesan mucho y los pequeños poco. Se elige el más barato cerca.
function wed6Cost(W, x, y) { let c = 0; for (let dy = WED6_R[1]; dy <= WED6_R[3]; dy++) for (let dx = WED6_R[0]; dx <= WED6_R[2]; dx++) { const xx = x + dx, yy = y + dy; if (xx < 1 || yy < 1 || xx >= W.w - 1 || yy >= W.h - 1) return 1e9;
  const i = yy * W.w + xx, t = W.ter[i]; if (SOLID_T[t] || t === T.WATER || t === T.DEEP) { c += 40; continue; } if (W.solidO && W.solidO[i]) c += Math.abs(dx) <= 2 ? 60 : 25; else if (W.objAt && W.objAt[i] >= 0) c += Math.abs(dx) <= 2 ? 6 : 2; if (W.flags && !(W.flags[i] & 2)) c += 3; } return c; }
function wed6Spot(tk, px, py) { if (WED6_SPOT[tk]) return WED6_SPOT[tk]; const W = G.world; let best = [px, py], bc = W && W.ter ? wed6Cost(W, px, py) : 0;
  if (W && W.ter) for (let dy = -22; dy <= 22; dy++) for (let dx = -22; dx <= 22; dx++) { const c = wed6Cost(W, px + dx, py + dy) + Math.hypot(dx, dy) * 1.5; if (c < bc) { bc = c; best = [px + dx, py + dy]; } }
  return (WED6_SPOT[tk] = best); }
let WED6_ON = 0;
// durante la boda los monstruos no entran en la ceremonia
hookAfter('wedTick', () => { const W = typeof WED !== 'undefined' && WED; if (!W || !W.D) return; const cx = W.D.px * 16 + 8, cy = W.D.py * 16 + 8, R = 15 * 16;
  for (const m of G.ents) { if (m.type !== 'mob' || m.map !== 'world' || m.dead) continue; const dx = m.x - cx, dy = m.y - cy, d = Math.hypot(dx, dy); if (d >= R) continue; const k = R / Math.max(1, d); m.x = cx + dx * k; m.y = cy + dy * k; m.target = null; } });
hookAround('townPlaza', (next, tk) => { const r = next(tk); return WED6_ON && r ? wed6Spot(tk, r[0], r[1]) : r; });
hookAround('wedDecor', (next, tk, list) => { WED6_ON = 1; let D; try { D = next(tk, list); } finally { WED6_ON = 0; }
  try { if (D && G.world) { const x0 = (D.px + WED6_R[0] - 1) * 16, x1 = (D.px + WED6_R[2] + 1) * 16, y0 = (D.py + WED6_R[1] - 1) * 16, y1 = (D.py + WED6_R[3] + 1) * 16;
    for (const e of G.ents) { if (e.type !== 'npc' || e.map !== 'world' || e.wedTmp || e.wedDeco || e.scene || e.hidden) continue; if (e.x < x0 || e.x > x1 || e.y < y0 || e.y > y1) continue;
      e.x = e.x < (x0 + x1) / 2 ? x0 - 24 : x1 + 24; if (e.home) e.home = { x: e.x, y: e.y }; }
    // adornos pequeños del suelo (flores, hierba, carteles bajos) se apartan mientras dura la boda
    const W = G.world, hid = []; for (const o of W.objs || []) { if (o.hidden || o.solid !== false && W.solidO[o.ty * W.w + o.tx]) continue; if (o.tx < D.px + WED6_R[0] || o.tx > D.px + WED6_R[2] || o.ty < D.py + WED6_R[1] || o.ty > D.py + WED6_R[3]) continue; o.hidden = true; hid.push(o); }
    if (hid.length) setTimeout(() => { for (const o of hid) o.hidden = false; }, 120000); } } catch (e) { }
  return D; });

// =====================================================================================
// 5) NOMBRES GROSEROS O POLÉMICOS
// =====================================================================================
// Se compara el nombre sin tildes, en minúsculas, cambiando 0→o, 1→i, 3→e, 4→a, 5→s, 7→t, @→a, $→s y sin letras repetidas.
// BAD_SUB: si aparece dentro del nombre. BAD_WORD: solo si es una palabra entera (para no tapar «Casandra» por «ass»).
function nameNorm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[0@4]/g, c => c === '0' ? 'o' : 'a').replace(/1|!|\|/g, 'i').replace(/3/g, 'e').replace(/[5$]/g, 's').replace(/7/g, 't').replace(/(.)\1+/g, '$1'); }
const BAD_SUB = ['puta', 'puto', 'putit', 'mierda', 'pendej', 'cabron', 'cojon', 'verga', 'polla', 'chinga', 'mamaguev', 'malparid', 'gonorrea', 'hijueput', 'hdp', 'culiao', 'culero',
  'maricon', 'marica', 'zorra', 'perra', 'follar', 'folla', 'pajer', 'mamada', 'mamon', 'huevon', 'weon', 'conchetu', 'ctm', 'csm', 'ptm', 'violad', 'pedofil', 'nazi', 'hitler',
  'fuck', 'fck', 'shit', 'bitch', 'cunt', 'dick', 'pussy', 'whore', 'slut', 'nigga', 'faggot', 'retard', 'rapist', 'porn', 'penis', 'vagin', 'boob', 'jerkoff', 'motherf', 'bastard', 'asshole',
  'diddy', 'puffdaddy', 'epstein', 'binladen', 'osama', 'alqaeda', 'stalin', 'mussolini', 'pinochet', 'kimjong', 'jongun', 'putin', 'pabloescobar', 'chapoguzman', 'elchapo', 'holocaust',
  'blackpink', 'jungkook', 'taehyung', 'jhope', 'straykids', 'squidgame', 'samsung', 'hybe',
  'trump', 'biden', 'obama', 'bukele', 'milei', 'xijinping', 'netanyahu', 'hamas', 'jesucristo', 'allah', 'mahoma'];
const BAD_WORD = ['asshole', 'culo', 'pito', 'teta', 'tetas', 'sexo', 'sex', 'cono', 'joto', 'trolo', 'idiota', 'imbecil', 'estupido', 'kys', 'cum', 'fag', 'hoe', 'wtf', 'stfu', 'hdp', 'ctm', 'csm', 'ptm', 'rape', 'cock', 'tits', 'nig', 'isis', 'kkk', 'bts', 'jimin', 'maduro', 'kim jong un'].map(w => nameNorm(w).replace(/[^a-zñ ]/g, ''));
const BAD_SUBN = BAD_SUB.map(b => nameNorm(b).replace(/[^a-zñ]/g, ''));
function nameBad(s) { if (!s) return false; const n = nameNorm(s), flat = n.replace(/[^a-zñ]/g, ''), words = n.split(/[^a-zñ]+/).filter(Boolean);
  if (BAD_SUBN.some(bb => bb.length >= 4 ? flat.includes(bb) : words.includes(bb) || flat === bb)) return true;
  return words.some(w => BAD_WORD.includes(w)) || BAD_WORD.includes(flat) || BAD_WORD.some(w => w.includes(' ') && n.includes(w)); }
function nameSafe(s) { if (!nameBad(s)) return s; let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return L2('Cazador ', 'Hunter ') + (h % 9000 + 1000); }
// todo lo que llega del servidor de rankings/gremios pasa por aquí: los campos de nombre se cambian si son groseros
function nameScrub(v, d) { if (d > 6 || !v || typeof v !== 'object') return v; for (const k in v) { const x = v[k]; if (typeof x === 'string' && (k === 'n' || k === 'name' || k === 'nm' || k === 'pn' || k === 'f' || k === 'from' || k === 'by')) v[k] = nameSafe(x); else if (x && typeof x === 'object') nameScrub(x, d + 1); } return v; }
if (typeof fetch === 'function' && !window._v751fetch) { window._v751fetch = 1; const _f = window.fetch.bind(window);
  window.fetch = function (url, opt) { const p = _f(url, opt); const u = typeof url === 'string' ? url : (url && url.url) || ''; if (!/firebaseio\.com/.test(u) || (opt && opt.method && opt.method !== 'GET')) return p;
    return p.then(r => { if (!r || !r.ok) return r; return r.clone().text().then(t => { try { const j = JSON.parse(t); nameScrub(j, 0); return new Response(JSON.stringify(j), { status: r.status, statusText: r.statusText, headers: r.headers }); } catch (e) { return r; } }, () => r); }); }; }
hookAfter('socialRecv', (_r, r) => { if (r && typeof r.name === 'string') { const s = nameSafe(r.name); if (s !== r.name) r.name = s; } });
// al crear el personaje
document.addEventListener('click', ev => { const b = ev.target && ev.target.closest && ev.target.closest('#ccGo'); if (!b) return; const inp = document.querySelector('#ccName'), nm = (inp && inp.value) || (typeof CC !== 'undefined' && CC.name) || '';
  if (nameBad(nm)) { ev.stopImmediatePropagation(); ev.preventDefault(); if (inp) { inp.classList.add('bad'); inp.focus(); } const m = document.querySelector('#ccMsg'); const t = L2('Ese nombre no está permitido. Elige otro.', 'That name is not allowed. Choose another one.'); if (m) m.textContent = t; else toast(t, 'warn'); } }, true);
// el nombre propio que ya existe: se muestra a los demás cambiado (lo hacen sus juegos); a ti te avisa una vez
V33_TICKS.push(() => { const P = G.P; if (!P || P._nbadW || !P.name) return; P._nbadW = 1; if (nameBad(P.name)) toast(L2('Tu nombre sale como «', 'Your name shows as "') + nameSafe(P.name) + L2('» para los demás jugadores: no está permitido en los rankings.', '" to other players: it is not allowed in the rankings.'), 'warn', 8); });

// =====================================================================================
// 6) MUNDO ESPIRITUAL: FLECHA HACIA LA SALIDA
// =====================================================================================
hookBefore('drawGuide', () => { const M = G.map; if (M && M.spirit && M.braz && M.braz.length && M.braz.every(b => b.lit)) return HOOK_SKIP; });
WORLD_DRAW.push((cx, cy) => { const P = G.P, M = G.map; if (!P || !M || !M.spirit || !M.braz || !M.braz.length || P.dead || !M.braz.every(b => b.lit)) return;
  const ox = 23 * 16, oy = 17 * 16, t = G.t; ctx.save();
  for (let k = 0; k < 14; k++) { const a = t * 2.2 + k * 0.45, r = 6 + (k % 7) * 2; ctx.fillStyle = ['#fff4c0', '#ffe060', '#ffffff', '#c8e0ff'][k % 4]; ctx.fillRect(Math.round(ox - cx + Math.cos(a) * r), Math.round(oy - cy - 14 + Math.sin(a) * r * 1.5), 2, 2); }
  ctx.globalAlpha = 0.25 + Math.sin(t * 3) * 0.1; ctx.fillStyle = '#fff8d0'; ctx.fillRect(Math.round(ox - cx - 5), Math.round(oy - cy - 60), 10, 56); ctx.restore();
  if (dist2(ox, oy, P.x, P.y) > 44 * 44) drawWpArrow(cx, cy, [(ox - 8) / 16, (oy - 8) / 16]);
  else { const s = textSprite(L2('Volver a la vida', 'Return to life'), '#fff4c0'); ctx.drawImage(s, Math.round(ox - cx - s.width / 2), Math.round(oy - cy - 72)); } });

// =====================================================================================
// 7) GUÍA DE CURACIÓN (heridas, contusiones, enfermedades)
// =====================================================================================
function heal6List() { const P = G.P; if (!P) return []; const out = []; try { if (typeof injRecords === 'function') for (const a of injRecords(P)) out.push(a.n); } catch (e) { }
  try { for (const k in P.ills || {}) if (typeof ILL !== 'undefined' && ILL[k]) out.push(ILL[k].n || k); } catch (e) { } return out; }
function heal6Iris() { const e = G.ents.find(e => e.id === 'medica_iris' && e.map === 'world'); return e ? [Math.round((e.x - 8) / 16), Math.round((e.y - 8) / 16)] : null; }
function heal6Open() { const P = G.P, L_ = heal6List(), at = heal6Iris();
  openModal(`<div class="frame"><h3>🩹 ${L2('Dónde curarte', 'Where to heal')}</h3>
    ${L_.length ? `<p>${L2('Tienes: ', 'You have: ')}<b>${L_.map(esc).join(', ')}</b></p>` : `<p>${L2('Ahora mismo estás sano.', 'You are healthy right now.')}</p>`}
    <div class="gsrc"><span><b>👩‍⚕️ ${L2('Iris, la médica de Albor', 'Iris, Albor’s doctor')}</b><br><small>${L2('Junto a la plaza de Aldea Albor. Cura todo de una vez (fracturas 3.000, esguinces 1.200, contusiones 600, y las enfermedades).', 'By the Albor Village square. Heals everything at once (fractures 3,000, sprains 1,200, bruises 600, plus illnesses).')}</small></span>${at ? `<button class="btn sm gold" id="h6go">📍 ${L2('Llévame', 'Take me')}</button>` : ''}</div>
    <div class="gsrc"><span><b>⏳ ${L2('Descansar', 'Rest')}</b><br><small>${L2('Las lesiones también se curan solas: contusión 1 día de juego, esguince 2 y fractura 4. Dormir en tu casa pasa la noche.', 'Injuries also heal on their own: bruise 1 in-game day, sprain 2 and fracture 4. Sleeping at home skips the night.')}</small></span></div>
    <div class="row"><button class="btn" id="mclose">${L2('Cerrar', 'Close')}</button></div></div>`, 'party');
  $('#mclose').onclick = closeModal; const g = $('#h6go'); if (g) g.onclick = () => { closeModal(); setWp({ loc: at, t: L2('Iris (médica)', 'Iris (doctor)'), m: 'world' }); toast(L2('Sigue la flecha amarilla hasta Iris.', 'Follow the yellow arrow to Iris.'), 'info', 4); }; }
let heal6T = 0;
V33_TICKS.push(dt => { heal6T -= dt || 0; if (heal6T > 0) return; heal6T = 1; const P = G.P, H = $('#bBit'); if (!P || !H || !H.parentElement) return; let b = $('#bHeal');
  if (!b) { b = document.createElement('button'); b.id = 'bHeal'; b.className = 'bitbtn sm'; b.title = L2('Dónde curarte', 'Where to heal'); b.innerHTML = '🩹'; b.onclick = () => heal6Open(); H.parentElement.appendChild(b); }
  const n = heal6List().length; b.hidden = !n; if (n) { const l = $('#bLast'), k = (l && !l.hidden && l.offsetWidth ? l : H), t = H.offsetTop + 'px', x = k.offsetLeft + k.offsetWidth + 6 + 'px'; if (b.style.top !== t) b.style.top = t; if (b.style.left !== x) b.style.left = x; } if (n && !P._heal6Tip) { P._heal6Tip = 1; toast('🩹 ' + L2('Estás herido: toca 🩹 (junto a la Bitácora) para ver dónde curarte.', 'You are hurt: tap 🩹 (next to the Logbook) to see where to heal.'), 'info', 6); } if (!n) P._heal6Tip = 0; });
GSIS.unshift(['cura751', '🩹 ' + L2('Dónde curarte', 'Where to heal'), () => [L2('Con heridas, contusiones o enfermedades sale el botón 🩹 junto a la Bitácora: dice qué tienes, cuánto cuesta curarlo con Iris (Aldea Albor) y te pone la flecha hasta ella. También se curan solas con los días.', 'With injuries, bruises or illnesses the 🩹 button appears next to the Logbook: it shows what you have, what Iris (Albor Village) charges and points the arrow to her. They also heal on their own over the days.')]]);

// =====================================================================================
// 8) CASA: TERRENO AMPLIABLE (huerto trasero, corral y granja)
// =====================================================================================
// cfg.land (0-3) se guarda con la casa (P.homes[id]) y viaja con las visitas (la Bitácora manda cfg), así quien te visita lo ve.
const LAND6 = [null, [30000, 12, L2('Huerto trasero', 'Back garden')], [120000, 11, L2('Corral', 'Animal pen')], [350000, 11, L2('Granja completa', 'Full farm')]];
function land6W(L) { let w = 0; for (let k = 1; k <= L; k++) w += LAND6[k][1]; return w; }
hookAfter('newHomeMap', (M, id, upper) => { if (!M || upper || !M.bnew) return; const cfg = homeCfg(homeBaseOf(id)), L = clamp((cfg && cfg.land) | 0, 0, 3);
  const w0 = M.w, h = M.h, w = w0 + land6W(L), N = w * h, I = (x, y) => y * w + x;
  const M2 = Object.assign({}, M, { w, ter: new Uint8Array(N).fill(T.GRASS), lvl: new Uint8Array(N), reg: new Uint8Array(N), flags: new Uint8Array(N), inMask: new Uint8Array(N), I, chunks: new Map() });
  for (let y = 0; y < h; y++) for (let x = 0; x < w0; x++) { M2.ter[I(x, y)] = M.ter[y * w0 + x]; M2.inMask[I(x, y)] = M.inMask[y * w0 + x]; }
  const fixed = new Map(), add = (k, x, y) => { if (BK[k]) fixed.set(bkey(id, x, y, 1), { m: id, x, y, L: 1, k, sys: 1 }); };
  for (const [key, r] of M.fixed) { if (L && r.x === w0 - 1 && r.y > 0 && r.y < h - 1) continue; fixed.set(key, r); }
  if (L) { for (let x = w0 - 1; x < w; x++) { add('bhedge', x, 0); add('hfence', x, h - 1); } for (let y = 1; y < h - 1; y++) add('bhedge', w - 1, y);
    for (let x = w0 - 1; x < w - 1; x++) M2.ter[I(x, 10)] = T.DIRT; // camino que cruza el terreno
    let x0 = w0;
    // 1) huerto trasero: bancales de cultivo, flores y una valla baja
    { for (const y of [4, 5, 15, 16]) for (let x = x0 + 1; x < x0 + 10; x++) if (x !== x0 + 5) add('soil', x, y); for (let x = x0 + 1; x < x0 + 10; x++) { add('hfence', x, 3); add('hfence', x, 17); } add('flowers', x0 + 5, 7); add('flowers', x0 + 5, 13); x0 += LAND6[1][1]; }
    // 2) corral con animales (dan huevos, leche y lana una vez al día)
    if (L >= 2) { for (let x = x0; x < x0 + 10; x++) { add('hfence', x, 3); add('hfence', x, 9); } for (let y = 4; y < 9; y++) { add('hfence', x0, y); if (y !== 6) add('hfence', x0 + 9, y); }
      add('of_gallinero', x0 + 2, 5); add('of_establo', x0 + 5, 7); add('of_corral', x0 + 2, 13); add('flowers', x0 + 7, 14); x0 += LAND6[2][1]; }
    // 3) granja completa: colmena, estanque, invernadero y más bancales
    if (L >= 3) { add('of_colmena', x0 + 2, 5); add('of_estanque', x0 + 6, 5); add('of_invernadero', x0 + 3, 14); for (const y of [17, 18]) for (let x = x0 + 1; x < x0 + 9; x++) add('soil', x, y); add('flowers', x0 + 8, 13); } }
  M2.fixed = fixed; M2.objs = []; initMapObjs(M2);
  // cartel para comprar la siguiente ampliación (junto al seto de la derecha)
  if (L < 3 && homeBaseOf(id) !== 'visita') putNear(M2, 'board', w - 3, h - 4, [[0, 0]], { xact: 'land6' });
  return M2; });
XACT.land6 = [() => { const cfg = homeCfg(homeBaseOf(G.map && G.map.id)), L = (cfg && cfg.land) | 0, n = LAND6[L + 1]; return n ? L2('Ampliar terreno: ', 'Expand land: ') + n[2] : ''; }, 'build', () => land6Open()];
function land6Open() { const P = G.P, base = homeBaseOf(G.map && G.map.id), cfg = homeCfg(base); if (!cfg) return; const L = (cfg.land | 0), n = LAND6[L + 1];
  const rows = [1, 2, 3].map(k => { const d = LAND6[k], have = L >= k; return `<div class="gsrc"><span><b>${have ? '✓ ' : ''}${esc(d[2])}</b><br><small>${[null, L2('Más terreno a la derecha de la casa con 32 bancales de cultivo y flores.', 'More land to the right of the house with 32 crop plots and flowers.'), L2('Corral vallado con gallinero, establo con vaca y ovejas (huevos, leche, queso y lana cada día).', 'Fenced pen with henhouse, cow stable and sheep (eggs, milk, cheese and wool every day).'), L2('Colmena, estanque de peces, invernadero y 16 bancales más.', 'Beehive, fish pond, greenhouse and 16 more plots.')][k]} · ${fmt(d[0])} ${L2('oro', 'gold')}</small></span>${!have && k === L + 1 ? `<button class="btn sm gold" id="l6buy" ${P.gold < d[0] ? 'disabled' : ''}>${L2('Comprar', 'Buy')}</button>` : ''}</div>`; }).join('');
  openModal(`<div class="frame"><h3>🌾 ${L2('Ampliar el terreno', 'Expand the land')}</h3><p class="hint">${L2('El terreno nuevo se abre a la derecha del jardín. Quien visite tu casa lo verá igual. Puedes seguir construyendo encima (cultivos, animales y muebles).', 'The new land opens to the right of the garden. Anyone visiting your house sees it too. You can keep building on it (crops, animals and furniture).')}</p>${rows}<div class="row"><button class="btn" id="mclose">${L2('Cerrar', 'Close')}</button></div></div>`, 'party');
  $('#mclose').onclick = closeModal; const b = $('#l6buy'); if (b && n) b.onclick = () => { if (P.gold < n[0]) return; P.gold -= n[0]; cfg.land = L + 1; closeModal(); sfx('level'); banner('🌾 ' + n[2], L2('Tu terreno ha crecido', 'Your land has grown')); markDirty(true);
    const x = P.x, y = P.y; transition(() => { delete G.maps[base]; const M = makeHome(base); setMap(M, x, y, 'down'); }); }; }
GSIS.unshift(['casa751', '🌾 ' + L2('Terreno de la casa', 'House land'), () => [L2('En el jardín de tu casa, junto al seto de la derecha, hay un cartel para ampliar el terreno con oro: Huerto trasero (30.000), Corral (120.000) y Granja completa (350.000). Cada ampliación trae bancales, animales o granja ya puestos y espacio para construir. Quien te visita ve tu terreno igual.', 'In your house garden, by the right hedge, a sign lets you expand the land with gold: Back garden (30,000), Animal pen (120,000) and Full farm (350,000). Each one brings plots, animals or farm buildings and room to build. Visitors see your land too.')]]);

// =====================================================================================
// 9) FAMA: LOS VECINOS RECUERDAN TUS HAZAÑAS
// =====================================================================================
SAVEKEYS.push('fama', 'famaLog');
const FAMA_RK = [[0, L2('Desconocido', 'Unknown')], [20, L2('Conocido en la aldea', 'Known in the village')], [80, L2('Héroe de la región', 'Hero of the region')], [250, L2('Leyenda del reino', 'Legend of the kingdom')], [700, L2('Mito vivo', 'Living myth')]];
function famaRank(P) { const f = (P && P.fama) || 0; let r = 0; FAMA_RK.forEach((x, i) => { if (f >= x[0]) r = i; }); return r; }
function famaAdd(n, deed) { const P = G.P; if (!P) return; const r0 = famaRank(P); P.fama = (P.fama || 0) + n; if (deed) { P.famaLog = (P.famaLog || []).filter(d => d.n !== deed.n || d.t !== deed.t); P.famaLog.push(deed); if (P.famaLog.length > 12) P.famaLog.shift(); }
  const r1 = famaRank(P); if (r1 > r0) banner('⭐ ' + FAMA_RK[r1][1], L2('Cada vez más gente conoce tu historia', 'More and more people know your story')); }
hookAfter('bossKilled', (_r, m) => { const B = m && BOSSES[m.mid]; if (B) famaAdd(4, { t: 'boss', n: String(B.n || m.mid) }); });
hookAfter('completeQuest', (_r, id) => { const Q = typeof QD === 'function' ? QD(id) : null; if (!Q) return; if (Q.main) famaAdd(6, { t: 'quest', n: String(Q.n || '') }); else if (!Q.board) famaAdd(1); });
hookAfter('endWedding', () => { const P = G.P; if (P && P.spouse) famaAdd(5, { t: 'wed', n: typeof nick === 'function' ? nick(P.spouse) : P.spouse }); });
function famaLine(P) { const L_ = (P.famaLog || []).slice(-6), d = L_.length ? L_[Math.floor(Math.random() * L_.length)] : null, n = P.name;
  if (d && d.t === 'boss') return pick([L2('¿Tú eres ' + n + '? ¡Dicen que venciste a ' + d.n + '!', 'Are you ' + n + '? They say you defeated ' + d.n + '!'), L2('Mi abuelo no se cree que alguien tumbara a ' + d.n + '.', 'My grandpa can\'t believe someone took down ' + d.n + '.'), L2('¡Mira, ' + n + ', quien acabó con ' + d.n + '!', 'Look, it\'s ' + n + ', who finished off ' + d.n + '!')]);
  if (d && d.t === 'quest') return pick([L2('Aún se cuenta lo de «' + d.n + '». ¡Gracias, ' + n + '!', 'People still tell the tale of "' + d.n + '". Thanks, ' + n + '!'), L2('En la taberna hablan de ti y de «' + d.n + '».', 'At the tavern they talk about you and "' + d.n + '".')]);
  if (d && d.t === 'wed') return L2('¡Qué bonita fue tu boda con ' + d.n + '!', 'Your wedding with ' + d.n + ' was so lovely!');
  if (d && d.t === 'death') return L2('Dicen que volviste del otro lado. Tu hilo no se rompe, ' + n + '.', 'They say you came back from the other side. Your thread doesn\'t break, ' + n + '.');
  return pick([L2('¡Buenas, ' + n + '! Por aquí ya te conocemos.', 'Hello, ' + n + '! Everyone knows you around here.'), L2('Los niños juegan a ser ' + n + '.', 'Kids play at being ' + n + '.')]); }
let fama6T = 0;
V33_TICKS.push(dt => { fama6T -= dt || 0; if (fama6T > 0) return; fama6T = 5; const P = G.P; if (!P || P.dead || !G.map || famaRank(P) < 1 || (typeof WED !== 'undefined' && WED)) return;
  if (Math.random() > 0.18 + famaRank(P) * 0.08) return; let best = null, bd = 70 * 70;
  for (const e of G.ents) { if (e.type !== 'npc' || e.map !== P.map || e.hidden || e.scene || e.ghostly || (e.chat && G.t - (e.chatT || 0) < 6)) continue; const d = dist2(e.x, e.y, P.x, P.y); if (d < bd) { bd = d; best = e; } }
  if (!best) return; P.famaSaid = P.famaSaid || {}; const day = calDay(); if (P.famaSaid[best.id] === day) return; P.famaSaid[best.id] = day; best.chat = famaLine(P); best.chatT = G.t; });

// =====================================================================================
// 9b) PANTALLA DE MUERTE NUEVA (blanca, «Despierta, héroe…»)
// =====================================================================================
const DEATH6_LINES = [[L2('Despierta, héroe.', 'Wake up, hero.'), L2('Tu hilo tiene mucho por recorrer y muchas aventuras por contar.', 'Your thread has a long way to go and many adventures left to tell.')],
  [L2('Aún no es tu final.', 'This is not your end yet.'), L2('El Vínculo tira de ti. Hay gente que espera tus historias.', 'The Bond pulls you back. People are waiting for your stories.')],
  [L2('Levántate, héroe.', 'Rise, hero.'), L2('Las leyendas también caen… y por eso se levantan.', 'Legends fall too… that is why they rise.')],
  [L2('La luz te llama.', 'The light is calling.'), L2('Tu historia no termina aquí: solo cambia de página.', 'Your story does not end here: it just turns the page.')]];
hookAround('showDeath', next => { const P = G.P; if (!P) return next(); const town = TOWNS.find(t => t.k === (P.lastTown || 'albor')), L_ = DEATH6_LINES[(P.stats && P.stats.deaths || 0) % DEATH6_LINES.length], rk = famaRank(P);
  const told = (P.famaLog || []).slice(-3).reverse().map(d => d.n).filter(Boolean);
  openModal(`<div class="death d6"><div class="d6glow"></div><h1>${esc(L_[0])}</h1><p class="d6sub">${esc(L_[1])}</p>
    ${rk ? `<p class="d6fame">⭐ ${esc(FAMA_RK[rk][1])}${told.length ? ' · ' + L2('En los pueblos aún cuentan: ', 'Towns still talk about: ') + told.map(esc).join(', ') : ''}</p>` : ''}
    <p class="d6loss">${L2('La marca del Vínculo te devuelve a la vida… pero algo de tu experiencia se pierde en el camino.', 'The mark of the Bond brings you back… but some of your experience is lost on the way.')}</p>
    <button class="btn gold big" id="rev">${L2('Revivir en ', 'Revive in ')}${esc(town ? town.n : 'Aldea Albor')}</button></div>`, 'deathm d6m');
  $('#rev').onclick = () => { closeModal(); revive(); famaAdd(1, { t: 'death', n: 'death' }); const f = document.createElement('div'); f.className = 'd6flash'; document.body.appendChild(f); setTimeout(() => f.remove(), 1600); }; });
{ const st = document.createElement('style'); st.id = 'd6css';
  st.textContent = `.modal.d6m{background:radial-gradient(ellipse at 50% 45%,rgba(255,255,255,.97),rgba(236,240,255,.94) 55%,rgba(200,210,240,.92))!important;animation:d6in 1.6s ease-out both}
.modal.d6m #mbody{background:none!important;border:none!important;box-shadow:none!important}
.death.d6{color:#2a2440;text-align:center;position:relative;padding:18px 10px;max-width:560px;margin:auto}
.death.d6 h1{color:#3a2a10;font-size:30px;letter-spacing:1px;text-shadow:0 0 18px #fff8c0,0 0 4px #ffffff;animation:d6t 2.4s ease-out both}
.death.d6 .d6sub{font-size:16px;color:#3a3458;margin:10px 0 14px;animation:d6t 3.2s ease-out both}
.death.d6 .d6fame{color:#8a5a00;font-size:13px}.death.d6 .d6loss{color:#6a6480;font-size:12px}
.death.d6 .d6glow{position:absolute;left:50%;top:-30px;width:180px;height:180px;margin-left:-90px;border-radius:50%;background:radial-gradient(circle,rgba(255,240,170,.75),rgba(255,255,255,0) 70%);animation:d6p 3s ease-in-out infinite;pointer-events:none}
.d6flash{position:fixed;inset:0;background:#fff;z-index:99999;pointer-events:none;animation:d6out 1.5s ease-out forwards}
@keyframes d6in{from{opacity:0}to{opacity:1}}@keyframes d6t{0%,30%{opacity:0;transform:translateY(6px)}100%{opacity:1;transform:none}}@keyframes d6p{50%{transform:scale(1.15);opacity:.7}}@keyframes d6out{from{opacity:1}to{opacity:0}}`;
  document.head.appendChild(st); }
GSIS.unshift(['fama751', '⭐ ' + L2('Fama', 'Fame'), () => [L2('Vencer jefes, terminar la historia, casarte y volver de la muerte te da fama. Con fama, los vecinos te reconocen y comentan tus hazañas al pasar. Rangos: Conocido en la aldea, Héroe de la región, Leyenda del reino y Mito vivo.', 'Defeating bosses, finishing story quests, getting married and coming back from death earn fame. With fame, villagers recognise you and talk about your deeds as you pass. Ranks: Known in the village, Hero of the region, Legend of the kingdom and Living myth.')]]);

// =====================================================================================
// 10) ESCALERAS DE LA CASA (Sergio: «se crean dos escaleras juntas y no se puede subir o bajar»)
// =====================================================================================
// La casa nueva (6zl_house) ya tiene su escalera a la planta alta y el sistema de pisos (v438) ponía otra fuera, junto al
// seto; además, al subir aparecías encima de la escalera siguiente. Ahora: en la planta baja solo está la escalera de la
// casa; la escalera para construir/subir los pisos extra está en la planta alta, en el cuarto de la izquierda; al subir
// llegas junto a la escalera de bajada y al bajar, junto a la de subida. Los pisos extra se numeran desde el 3.
function st6Free(M, o) { o.hidden = true; for (const [dx, dy] of o.fp || [[0, 0]]) { const i = M.I(o.tx + dx, o.ty + dy); if (i >= 0 && i < M.w * M.h) { M.solidO[i] = 0; if (M.objAt[i] === o.id) M.objAt[i] = -1; } } }
hookAfter('makeHome', (M, id) => { if (!M || !M.bnew || M._st6) return; M._st6 = 1;
  for (const o of M.objs) if (o.xact === 'hs_up' && !o.hidden) st6Free(M, o);
  if (M.upperOf && homeBaseOf(id) !== 'visita') putNear(M, 'hs_up', 7, 6, [[0, 0]], { xact: 'hs_up', base: M.upperOf, fl: 1, st6: 1 }); });
XACT.hs_up = [o => { const n = o.fl + 1, show = n + 1; return hFloors(o.base) >= n ? L2('Subir al piso ', 'Go up to floor ') + show : L2('Construir el piso ', 'Build floor ') + show + ' (' + fmt(FLOOR_COST[n]) + ')'; }, 'run', o => { const P = G.P, n = o.fl + 1, c = homeCfg(o.base); if (!c) return;
  if ((c.floors || 1) < n) { if (P.gold < FLOOR_COST[n]) { toast(L2('Necesitas ', 'You need ') + fmt(FLOOR_COST[n]) + L2(' de oro', ' gold'), 'warn'); return; } P.gold -= FLOOR_COST[n]; c.floors = n; banner(L2('¡Piso ', 'Floor ') + (n + 1) + L2(' construido!', ' built!'), FLOOR_N[n]); sfx('level'); markDirty(true); }
  const M = makeFloor(o.base, n); transition(() => { P.inside = o.base; setMap(M, 3 * 16 + 8, 3 * 16 + 14, 'down'); }); }];
XACT.hs_down = [L2('Bajar', 'Go down'), 'run', o => { const P = G.P, n = o.fl - 1;
  if (n <= 1) { const up = homeUpId(o.base), M = makeHome(up), s = M.objs.find(q => q.xact === 'hs_up' && !q.hidden); transition(() => { P.inside = up; setMap(M, s ? s.px : 8 * 16, s ? s.py + 18 : 7 * 16, 'down'); }); return; }
  const M = makeFloor(o.base, n), s = M.objs.find(q => q.xact === 'hs_up'); transition(() => { P.inside = o.base; setMap(M, s ? s.px : (M.w - 3) * 16 + 8, s ? s.py + 18 : 4 * 16, 'down'); }); }];
