// ================= 7.18: EL MUNDO RESPONDE =================
// Ideas que Sergio pidió todas juntas (las mascotas callejeras no: ya existen los gatos callejeros domesticables de 6zz9zzf_mundo):
//  1. Clima con consecuencias: charcos tras la lluvia que reflejan el cielo y salpican, barro mojado que frena un poco y arcoíris al
//     salir el sol.
//  2. Constelaciones: de noche, en un sitio alto, ⚔ «Mirar las estrellas»; 12 constelaciones propias (3 por estación) en un álbum.
//  3. Caravana semanal de Mirela: cada día de la semana en un pueblo distinto, con objetos raros que cambian cada semana.
//  4. Rastreo: huellas frescas de un monstruo que llevan a su guarida, donde espera un Alfa.
//  5. Estaciones visibles: copas naranjas en otoño, flores en primavera, nieve en las copas y ríos helados (se cruzan) en invierno.
//  6. Ecos del mundo: los aldeanos recuerdan lo que hiciste (encuentros, rumores, Alfas, estrellas).
// Todo en el mundo principal (el clima y las estaciones solo existen ahí), salvo los ecos, que valen en cualquier pueblo.
SAVEKEYS.push('v719');
const V719 = { wet: 0, mud: false, wasRain: false, rb: null, sky: null, trail: null, trailNext: 0, carav: null, caravKey: '', season: -1, puddleT: 0, splashT: 0, tick: 0 };
function v719S() { const P = G.P; if (!P.v719 || typeof P.v719 !== 'object') P.v719 = {}; const S = P.v719; S.st = S.st || {}; S.mem = S.mem || []; return S; }
function v719Season() { try { return G.P && G.P.cal ? calDate().season : 2; } catch (e) { return 2; } }
function v719Rain() { const w = typeof curWx === 'function' ? curWx() : 'clear'; return (w === 'rain' || w === 'storm') && (typeof wxIntensity === 'undefined' || wxIntensity > 0.4); }
function v719TownAt(x, y) { const tx = x / 16, ty = y / 16; return TOWNS.find(t => tx >= t.x0 - 2 && tx <= t.x1 + 2 && ty >= t.y0 - 2 && ty <= t.y1 + 2) || null; }
function v719NearTown(x, y) { let b = TOWNS[0], bd = 1e12; for (const t of TOWNS) { const d = dist2((t.x0 + t.x1) / 2, (t.y0 + t.y1) / 2, x / 16, y / 16); if (d < bd) { bd = d; b = t; } } return b; }

// ---------- 6. ecos del mundo ----------
function v719Mem(k, o) { try { const S = v719S(); S.mem.unshift(Object.assign({ k, d: typeof calDay === 'function' ? calDay() : 0 }, o || {})); if (S.mem.length > 12) S.mem.length = 12; markDirty(); } catch (e) { } }
function v719Echo(npc) { const P = G.P, S = P && P.v719; if (!S || !S.mem || !S.mem.length || !npc || npc.type !== 'npc' || npc.v718enc || npc.v718camp || npc.v719 || npc.aih || npc.scene) return null;
  const day = typeof calDay === 'function' ? calDay() : 0, here = P.map === 'world' ? v719TownAt(npc.x, npc.y) : null, M = S.mem.filter(m => day - (m.d || 0) <= 21);
  if (!M.length) return null; const mine = here && M.find(m => m.k === 'nino' && m.town === here.k);
  const m = mine || (Math.random() < 0.3 ? pick(M) : null); if (!m) return null; const n = m.n || '';
  const L = { nino: mine ? L2('¡Tú eres quien trajo a ' + n + ' de vuelta! Su mamá no para de contarlo en todo el pueblo.', 'You are the one who brought ' + n + ' back! Their mum tells everyone in town.') : L2('Me contaron que llevaste a un niño perdido hasta su casa. ¡Qué buena persona!', 'I heard you took a lost child home. What a good soul!'),
    merc: L2((n || 'Un mercader') + ' pasó por aquí contando que le arreglaste la rueda del carro.', (n || 'A merchant') + ' came by saying you fixed their cart wheel.'),
    herido: L2((n || 'Un aventurero') + ' dice que le ayudaste en el camino. Te debe una.', (n || 'An adventurer') + ' says you helped them on the road. They owe you one.'),
    cofre: L2('Oí que encontraste un cofre enterrado junto al camino. ¡Qué suerte!', 'I heard you found a chest buried by the road. Lucky you!'),
    alfa: L2('¿Fuiste tú quien cazó al Alfa ' + n + '? ¡Los cazadores no hablan de otra cosa!', 'Was it you who hunted the Alpha ' + n + '? The hunters talk of nothing else!'),
    estrella: L2('Dicen que conoces las estrellas. ¿Es verdad que viste ' + n + '?', 'They say you know the stars. Is it true you saw ' + n + '?'),
    caravana: L2('Mirela, la de la caravana, dice que eres su mejor cliente.', 'Mirela from the caravan says you are her best customer.') }[m.k];
  return L || null; }
hookAround('dialogMenu', (next, greet, ...r) => { if (typeof greet === 'string' && greet && typeof dlg !== 'undefined' && dlg && dlg.npc) { try { const e = v719Echo(dlg.npc); if (e) greet = e; } catch (er) { } } return next(greet, ...r); });

// ---------- 1. charcos, barro y arcoíris ----------
function v719WetTick(dt) { const rain = v719Rain();
  V719.wet = rain ? Math.min(1, V719.wet + dt * 0.08) : Math.max(0, V719.wet - dt / 160);
  const h = ((G.time || 0) / 60) % 24; if (V719.wasRain && !rain && h > 7 && h < 17.5 && G.map && G.map.isWorld) V719.rb = { t0: G.t, dur: 75 }; V719.wasRain = rain;
  const P = G.P, M = G.map; V719.mud = !!(M && M.isWorld && V719.wet > 0.3 && v718Ter(M, P.x, P.y) === T.MUD);
  // barro mojado: se devuelve el 18 % de lo que avanzó el jugador en este fotograma (sin tocar moveEnt, que usan todos)
  const L0 = V719.lastP; if (V719.mud && L0 && L0.m === P.map && !P.dashT && Math.hypot(P.x - L0.x, P.y - L0.y) < 12) { P.x = L0.x + (P.x - L0.x) * 0.82; P.y = L0.y + (P.y - L0.y) * 0.82; }
  V719.lastP = { x: P.x, y: P.y, m: P.map }; }
function v719Puddle(M, tx, ty) { const i = tileAt(M, tx, ty); if (i < 0 || M.objAt[i] >= 0 || (M.flags && M.flags[i] & 8)) return 0; const t = M.ter[i], h = v713h(tx, ty, 131);
  return (t === T.DIRT || t === T.COBBLE || t === T.MUD) ? (h < 0.07 ? h / 0.07 + 0.4 : 0) : t === T.GRASS ? (h < 0.02 ? h / 0.02 + 0.4 : 0) : 0; }
function v719DrawPuddles(M, cx, cy) { const w = V719.wet; if (w < 0.08 || !M.isWorld) return; const P = G.P, dk = typeof darkness === 'function' ? darkness() : 0, rain = v719Rain();
  const sky = dk > 0.3 ? [40, 56, 96] : [150, 192, 232], hi = dk > 0.3 ? [120, 140, 190] : [226, 240, 255];
  const tx0 = Math.floor(cx / 16), ty0 = Math.floor(cy / 16), tx1 = tx0 + Math.ceil(VW / 16) + 1, ty1 = ty0 + Math.ceil(VH / 16) + 1; let splash = false;
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) { const s = v719Puddle(M, tx, ty); if (!s) continue;
    const px = tx * 16 + 4 + Math.floor(v713h(tx, ty, 132) * 8), py = ty * 16 + 5 + Math.floor(v713h(tx, ty, 133) * 6), rw = Math.max(1.5, 7 * s * Math.min(1, w * 1.3)), rh = rw * 0.42, x = px - cx, y = py - cy;
    ctx.fillStyle = v718Css([38, 30, 22], 0.35); ctx.beginPath(); ctx.ellipse(x, y + 0.5, rw + 0.8, rh + 0.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = v718Css(sky, 0.78); ctx.beginPath(); ctx.ellipse(x, y, rw, rh, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = v718Css(hi, 0.7); ctx.fillRect(Math.round(x - rw * 0.4), Math.round(y - rh * 0.3), Math.max(1, Math.round(rw * 0.5)), 1);
    if (rain && Math.sin(G.t * 3 + tx * 7 + ty * 3) > 0.6) { const k = (G.t * 1.7 + tx) % 1; ctx.strokeStyle = v718Css(hi, 0.6 * (1 - k)); ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(x + rw * 0.2, y, 1 + k * rw * 0.6, (1 + k * rw * 0.6) * 0.42, 0, 0, Math.PI * 2); ctx.stroke(); }
    if (Math.abs(P.x - px) < rw && Math.abs(P.y - py) < rh + 2) splash = true; }
  if (splash && P.anim === 'walk' && G.t > V719.splashT) { V719.splashT = G.t + 0.28; burst(P.x, P.y, 5, { sp: 22, up: 28, g: 120, life: 0.4, c: ['#d8ecff', '#a8c8f0', '#ffffff'] }); } }
function v719DrawRainbow(M) { const R = V719.rb; if (!R || !M.isWorld) return; const t = G.t - R.t0; if (t > R.dur) { V719.rb = null; return; }
  const a = Math.min(1, t / 6, (R.dur - t) / 8) * 0.3, cx = VW * 0.62 - (G.cam.x % 4000) * 0.002, cy = VH * 1.25, r0 = VW * 0.62, cols = ['#ff4a4a', '#ff9a3a', '#ffe84a', '#5ad06a', '#4aa0ff', '#8a5aff'];
  ctx.save(); ctx.lineWidth = 3; for (let k = 0; k < cols.length; k++) { ctx.strokeStyle = cols[k]; ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(cx, cy, r0 - k * 3, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); } ctx.restore(); }

// ---------- 5. estaciones visibles ----------
const V719_SKIP_SP = new Set(['palma', 'pinonev', 'ceniza']);
const V719_TREE = new WeakMap();
function v719Recolor(cv, s, seed) { const c = mkCanvas(cv.width, cv.height), x = c.getContext('2d'); x.drawImage(cv, 0, 0); const img = x.getImageData(0, 0, c.width, c.height), d = img.data, W = c.width, H = c.height;
  const A = (X, Y) => X < 0 || Y < 0 || X >= W || Y >= H ? 0 : d[(Y * W + X) * 4 + 3];
  const AUT = [[[222, 122, 40], [196, 70, 36], [228, 178, 58]], [[230, 150, 50], [210, 96, 40], [240, 200, 80]], [[200, 84, 40], [170, 52, 36], [226, 140, 50]]][seed % 3];
  const snow = new Uint8Array(W * H);
  if (s === 0) for (let X = 0; X < W; X++) for (let Y = 0; Y < H; Y++) if (A(X, Y) > 100) { if (A(X, Y - 1) < 60 && A(X, Y - 2) < 60) { snow[Y * W + X] = 1; if (A(X, Y + 1) > 100 && ((X * 7 + seed) % 3)) snow[(Y + 1) * W + X] = 1; } }
  for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) { const i = (Y * W + X) * 4; if (d[i + 3] < 30) continue; const r = d[i], g = d[i + 1], b = d[i + 2]; const green = g > r * 1.08 && g > b * 1.1, lum = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
    if (s === 3 && green) { const h = v713h(X + seed * 31, Y, 141), P = h < 0.55 ? AUT[0] : h < 0.8 ? AUT[1] : AUT[2], k = 0.35 + lum * 1.25; d[i] = Math.min(255, P[0] * k); d[i + 1] = Math.min(255, P[1] * k); d[i + 2] = Math.min(255, P[2] * k); }
    else if (s === 1 && green && lum > 0.22 && v713h((X >> 1) + seed * 17, Y >> 1, 142) < 0.16) { const pk = v713h(X >> 1, (Y >> 1) + seed, 143) < 0.6, c = (X + Y) & 1; d[i] = pk ? 255 : 250; d[i + 1] = pk ? (c ? 160 : 196) : (c ? 236 : 248); d[i + 2] = pk ? (c ? 196 : 220) : 250; }
    else if (s === 0) { if (snow[Y * W + X]) { d[i] = 236; d[i + 1] = 244; d[i + 2] = 255; } else if (green) { const m = (r + g + b) / 3; d[i] = r * 0.7 + m * 0.3; d[i + 1] = g * 0.7 + m * 0.3; d[i + 2] = b * 0.7 + m * 0.3 + 8; } } }
  x.putImageData(img, 0, 0); return c; }
hookAfter('objSprite', (r, o) => { if (!o || o.k !== 'tree' || !r || !r.canopy || !G.map || !G.map.isWorld || o.st === 'stump' || V719_SKIP_SP.has(o.sp)) return;
  const s = V719.season; if (s < 0 || s === 2) return; let C = V719_TREE.get(r); if (!C) { C = {}; V719_TREE.set(r, C); }
  if (!C[s]) { try { C[s] = Object.assign({}, r, { canopy: v719Recolor(r.canopy, s, ((o.v | 0) + o.sp.length) % 3) }); } catch (e) { C[s] = r; } }
  return C[s]; });
// ríos helados en invierno: se pueden cruzar (blockedFor mira M.ice) y se pesca igual
function v719Ice(W) { const winter = V719.season === 0; if (!winter) { if (W.ice) { W.ice = null; v719Thaw(W); } return; } if (W.ice) return;
  const ice = new Uint8Array(W.w * W.h), skip = new Set(['desierto', 'volcan', 'selva', 'nhar']);
  for (let i = 0; i < ice.length; i++) if (W.ter[i] === T.WATER && W.riverMask && W.riverMask[i]) { const R = REGIONS[W.reg[i]]; if (!R || !skip.has(R.k)) ice[i] = 1; }
  W.ice = ice; }
function v719Thaw(W) { const P = G.P; if (!P || P.map !== 'world') return; const tx = Math.floor(P.x / 16), ty = Math.floor(P.y / 16); if (!blockedFor(W, tx, ty, -1)) return;
  for (let r = 1; r < 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const i = tileAt(W, tx + dx, ty + dy); if (i < 0 || SOLID_T[W.ter[i]] || W.solidO[i]) continue; P.x = (tx + dx) * 16 + 8; P.y = (ty + dy) * 16 + 8; P.L = W.lvl[i]; toast(L2('El hielo del río se derritió: saltas a la orilla.', 'The river ice melted: you jump to the bank.'), 'info', 2); return; } }
function v719DrawIce(M, cx, cy) { if (!M.ice) return; const tx0 = Math.floor(cx / 16), ty0 = Math.floor(cy / 16), tx1 = tx0 + Math.ceil(VW / 16) + 1, ty1 = ty0 + Math.ceil(VH / 16) + 1;
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) { const i = tileAt(M, tx, ty); if (i < 0 || !M.ice[i]) continue; const x = tx * 16 - cx, y = ty * 16 - cy;
    ctx.fillStyle = 'rgba(206,228,244,0.9)'; ctx.fillRect(x, y, 16, 16); ctx.fillStyle = 'rgba(236,246,255,0.9)'; ctx.fillRect(x + Math.floor(v713h(tx, ty, 151) * 10), y + 3 + Math.floor(v713h(tx, ty, 152) * 9), 4, 1);
    ctx.fillStyle = 'rgba(140,176,210,0.7)'; const a = Math.floor(v713h(tx, ty, 153) * 12), b = Math.floor(v713h(tx, ty, 154) * 12); ctx.fillRect(x + a, y + b, 3, 1); ctx.fillRect(x + a + 3, y + b + 1, 2, 1); if (v713h(tx, ty, 155) < 0.4) ctx.fillRect(x + b, y + a, 1, 3);
    if (i >= M.w && !M.ice[i - M.w] && SOLID_T[M.ter[i - M.w]] !== 1) { ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(x, y, 16, 1); } } }

// ---------- 2. constelaciones ----------
// puntos en una caja de 10 × 7 y las líneas entre ellos; 3 por estación (invierno, primavera, verano, otoño)
const V719_CONS = [
  ['ciervo', 0, L2('El Ciervo', 'The Stag'), [[2, 6], [3, 4], [5, 4], [7, 4], [8, 6], [6, 6], [7, 2], [8, 0], [9, 1], [6, 1]], [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [3, 6], [6, 7], [6, 8], [6, 9]]],
  ['farol', 0, L2('El Farol', 'The Lantern'), [[5, 0], [4, 1], [6, 1], [3, 3], [7, 3], [3, 6], [7, 6], [5, 4]], [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 6], [5, 6], [3, 4]]],
  ['buho', 0, L2('El Búho', 'The Owl'), [[3, 0], [7, 0], [3, 2], [7, 2], [5, 3], [2, 5], [8, 5], [5, 7]], [[0, 2], [1, 3], [2, 4], [3, 4], [2, 5], [3, 6], [5, 7], [6, 7]]],
  ['flor', 1, L2('La Flor', 'The Flower'), [[5, 3], [5, 0], [8, 2], [7, 5], [3, 5], [2, 2], [5, 7]], [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6]]],
  ['llave', 1, L2('La Llave', 'The Key'), [[1, 2], [2, 0], [3, 2], [2, 4], [5, 2], [9, 2], [9, 4], [7, 2], [7, 4]], [[0, 1], [1, 2], [2, 3], [3, 0], [2, 4], [4, 7], [7, 5], [5, 6], [7, 8]]],
  ['ballena', 1, L2('La Ballena', 'The Whale'), [[0, 3], [2, 1], [5, 1], [8, 3], [7, 5], [3, 5], [9, 1], [9, 5]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [3, 6], [3, 7]]],
  ['espada', 2, L2('La Espada', 'The Sword'), [[5, 0], [5, 2], [5, 4], [3, 5], [7, 5], [5, 5], [5, 7]], [[0, 1], [1, 2], [2, 5], [3, 5], [5, 4], [5, 6]]],
  ['arquero', 2, L2('El Arquero', 'The Archer'), [[3, 0], [3, 2], [3, 5], [1, 7], [5, 7], [6, 0], [7, 3], [6, 6], [9, 3]], [[0, 1], [1, 2], [2, 3], [2, 4], [5, 6], [6, 7], [1, 6], [6, 8]]],
  ['corona', 2, L2('La Corona', 'The Crown'), [[1, 6], [9, 6], [1, 2], [3, 4], [5, 1], [7, 4], [9, 2]], [[0, 1], [0, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 1]]],
  ['dragon', 3, L2('El Dragón Dormido', 'The Sleeping Dragon'), [[0, 4], [2, 3], [4, 4], [6, 3], [8, 4], [9, 6], [3, 1], [5, 1], [1, 5]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [1, 6], [6, 7], [7, 3], [0, 8]]],
  ['balanza', 3, L2('La Balanza', 'The Scales'), [[5, 0], [5, 6], [1, 2], [9, 2], [0, 4], [2, 4], [8, 4], [10, 4], [3, 6], [7, 6]], [[0, 1], [2, 3], [2, 4], [2, 5], [3, 6], [3, 7], [8, 9]]],
  ['barco', 3, L2('El Barco', 'The Ship'), [[1, 5], [9, 5], [8, 7], [2, 7], [5, 0], [5, 5], [8, 4], [2, 4]], [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [4, 6], [4, 7]]]];
function v719High(M, x, y) { const i = tileAt(M, Math.floor(x / 16), Math.floor(y / 16)); if (i < 0 || (M.flags[i] & 2)) return false; const R = REGIONS[M.reg[i]]; return (M.lvl[i] | 0) >= 1 || !!(R && (R.k === 'picos' || R.k === 'arxar' || R.k === 'colinas' || R.k === 'cristal')); }
function v719CanSky() { const P = G.P, M = G.map; if (!M || !M.isWorld || P.dead) return false; const h = ((G.time || 0) / 60) % 24; return (h >= 20 || h < 4.5) && !v719Rain() && v719High(M, P.x, P.y); }
function v719StartSky() { const P = G.P, S = v719S(), s = v719Season(), list = V719_CONS.filter(c => c[1] === s), nw = list.find(c => !S.st[c[0]]), C = nw || pick(list);
  P.emote = null; P.job = { kind: 'v719sky', t: 0, c: C[0], nw: !!nw }; P.dir = 'up'; setAnim(P, 'idle'); V719.sky = { c: C, t0: G.t, nw: !!nw }; }
function v719SkyTick(J, dt) { const P = G.P; J.t += dt; if (J.t < 4.2) return; P.job = null; const S = v719S(), C = V719_CONS.find(c => c[0] === J.c);
  if (J.nw && !S.st[C[0]]) { S.st[C[0]] = (typeof calDay === 'function' ? calDay() : 0) + 1; const n = Object.keys(S.st).length;
    v718Gold(50 + (P.lv || 1) * 5, '✨ ' + L2('Nueva constelación: ', 'New constellation: ') + C[2] + ' (' + n + '/12)'); v719Mem('estrella', { n: C[2] }); sfx('quest');
    if (n >= 12) toast(L2('¡Conoces las 12 constelaciones! Título «Astrónomo» desbloqueado.', 'You know all 12 constellations! «Astronomer» title unlocked.'), 'quest', 4); }
  else toast(L2('Ves de nuevo ', 'You see ') + C[2] + L2('. Las otras constelaciones de esta estación ya las conoces: vuelve en otra.', ' again. You know the other constellations of this season: come back in another.'), 'info', 3); markDirty(); }
function v719DrawSky() { const K = V719.sky; if (!K) return; const t = G.t - K.t0; if (t > 6) { V719.sky = null; return; } const a = Math.min(1, t / 0.8, (6 - t) / 1);
  ctx.save(); const g = ctx.createLinearGradient(0, 0, 0, VH * 0.75); g.addColorStop(0, `rgba(6,8,30,${(0.9 * a).toFixed(3)})`); g.addColorStop(1, 'rgba(6,8,30,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH * 0.75);
  for (let k = 0; k < 90; k++) { const x = v713h(k, 7, 161) * VW, y = v713h(k, 8, 161) * VH * 0.6, tw = 0.5 + 0.5 * Math.sin(G.t * (2 + k % 5) + k); ctx.globalAlpha = a * (0.3 + 0.6 * tw); ctx.fillStyle = k % 9 ? '#e8ecff' : '#ffe8b0'; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); }
  const C = K.c, bw = 120, bh = 70, ox = Math.round(VW / 2 - bw / 2), oy = 8, sx = bw / 10, sy = bh / 7, pt = q => [ox + q[0] * sx, oy + q[1] * sy], k = Math.max(0, Math.min(1, (t - 0.8) / 2.6));
  ctx.globalAlpha = a; ctx.strokeStyle = 'rgba(150,190,255,0.75)'; ctx.lineWidth = 1; const n = C[4].length, done = k * n;
  for (let e = 0; e < n; e++) { if (e >= done) break; const [p, q] = [pt(C[3][C[4][e][0]]), pt(C[3][C[4][e][1]])], f = Math.min(1, done - e); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f); ctx.stroke(); }
  ctx.globalCompositeOperation = 'lighter'; for (const q of C[3]) { const [x, y] = pt(q); ctx.drawImage(glowSprite(5, 'rgba(160,200,255,0.8)'), Math.round(x - 5), Math.round(y - 5)); ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); }
  ctx.globalCompositeOperation = 'source-over'; if (t > 3.4) { const s = textSprite(C[2], '#d8e4ff', '#0a0c24'); ctx.globalAlpha = a * Math.min(1, (t - 3.4) / 0.6); ctx.drawImage(s, Math.round(VW / 2 - s.width / 2), oy + bh + 4); }
  ctx.restore(); ctx.globalAlpha = 1; }
if (typeof TITLES !== 'undefined') { TITLES.push(['t_astronomo', L2('Astrónomo', 'Astronomer'), 'astral', P => Object.keys((P.v719 && P.v719.st) || {}).length >= 12, L2('Descubre las 12 constelaciones.', 'Discover the 12 constellations.')]);
  TITLES.push(['t_rastreador', L2('Rastreador', 'Tracker'), 'fuego', P => ((P.v719 && P.v719.alfa) || 0) >= 5, L2('Sigue el rastro y vence a 5 Alfas.', 'Follow the tracks and defeat 5 Alphas.')]); }

// ---------- 3. caravana semanal de Mirela ----------
const V719_RUTA = ['albor', 'puerto', 'arxar', 'sahrim', 'yarakai', 'brasa', 'albor'];
NPCS.v719_carav = { n: L2('Mirela la Caravanera', 'Mirela the Caravaneer'), title: L2('Caravana semanal', 'Weekly caravan'), look: LK({ g: 'f', hairStyle: 'long', hair: HAIRS.rojo || HAIRS.castano, outfit: 'dress', main: P5(['#1a3a3a', '#265252', '#346e6e', '#468a8a', '#5ea8a8']) }),
  lines: [L2('¡Bienvenido a mi caravana! Cada día de la semana estoy en un pueblo distinto y cada semana traigo cosas nuevas.', 'Welcome to my caravan! Each weekday I am in a different town, and every week I bring new things.')] };
if (typeof PE_SELL !== 'undefined') PE_SELL.v719_carav = [];
function v719Stock() { const P = G.P, wk = Math.floor((typeof calDay === 'function' ? calDay() : 0) / 7), lv = P.lv || 1;
  const pool = Object.keys(ITEMS).filter(k => { const I = ITEMS[k]; return I && (I.t === 'mat' || I.t === 'cons') && (I.rar | 0) >= 3 && I.price > 0 && I.price <= 6000 && (!I.lv || I.lv <= lv) && !I.quest && !I.troph && !/^(jp_|dawn|op_|df_|tm_|trofeo_)/.test(k); }).sort();
  const out = []; for (let k = 0; out.length < 6 && k < 60 && pool.length; k++) { const id = pool[Math.floor(v713h(wk, k, 171) * pool.length)]; if (!out.includes(id)) out.push(id); } return out; }
function v719CaravTick(M) { const P = G.P, h = ((G.time || 0) / 60) % 24, day = typeof calDay === 'function' ? calDay() : 0, tk = V719_RUTA[day % 7], open = M.isWorld && h >= 7 && h < 20, key = day + tk;
  if (V719.carav && (!open || V719.caravKey !== key || V719.carav.remove || V719.carav.map !== M.id)) { V719.carav.remove = true; G.ents = G.ents.filter(e => e !== V719.carav); V719.carav = null; }
  if (V719.carav || !open || V719.tick % 60 !== 11) return; const T0 = TOWNS.find(t => t.k === tk); if (!T0) return; const c = townCenter(tk); if (dist2(c.x * 16, c.y * 16, P.x, P.y) > 900 * 900) return;
  let s = null; for (let k = 0; k < 30 && !s; k++) { const q = freeSpot(c.x + 3, c.y + 3, 6); if (!q) continue; const tx = Math.floor(q.x / 16), ty = Math.floor(q.y / 16);
    if (![1, 2, 3].every(d => v718Free(M, tx - d, ty)) || G.ents.some(e => (e.type === 'npc' || e.type === 'kid') && e.map === M.id && dist2(e.x, e.y, q.x - 20, q.y) < 36 * 36)) continue; s = q; } if (!s) return; if (typeof PE_SELL !== 'undefined') { PE_SELL.v719_carav.length = 0; PE_SELL.v719_carav.push(...v719Stock()); }
  const e = spawnNPC('v719_carav', s.x, s.y, M.id, { face: 'down', wander: 0, L: s.L }); if (!e) return; e.scene = 1; e.v719 = 1; V719.carav = e; V719.caravKey = key; }
DLG_HOOKS.push((npc, opts) => { if (!npc || npc.id !== 'v719_carav') return; const day = typeof calDay === 'function' ? calDay() : 0;
  opts.push({ label: L2('¿Dónde estarás mañana?', 'Where will you be tomorrow?'), icon: ['map'], fn: () => { const t = TOWNS.find(q => q.k === V719_RUTA[(day + 1) % 7]); typeText(L2('Mañana me encuentras en ', 'Tomorrow you will find me in ') + (t ? t.n : '?') + L2('. Mi ruta: Albor, Puerto Coral, Arxar, Sahrim, Yarakai, Puerto Brasa y el domingo otra vez Albor.', '. My route: Albor, Coral Port, Arxar, Sahrim, Yarakai, Brasa Port and on Sunday Albor again.')); } }); });
// recordar a la caravanera al comprar 3 veces
hookAfter('giveItem', (r, id) => { const d = typeof dlg !== 'undefined' && dlg && dlg.npc; if (!d || d.id !== 'v719_carav' || !(PE_SELL.v719_carav || []).includes(id)) return; const S = v719S(); S.cv = (S.cv || 0) + 1; if (S.cv === 3) v719Mem('caravana'); });
function v719DrawWagon(cx, cy) { const e = V719.carav; if (!e || e.remove || e.map !== (G.map && G.map.id)) return; const s = v718Scr(e.x - 26, e.y, cx, cy, 40); if (!s) return; const [x, y] = s;
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x - 16, y, 32, 3); ctx.fillStyle = '#5a3a1e'; ctx.fillRect(x - 15, y - 12, 30, 9); ctx.fillStyle = '#7a5230'; ctx.fillRect(x - 14, y - 11, 28, 2);
  const cols = ['#d04a4a', '#f0d070', '#4a8ad0', '#f0d070', '#d04a4a']; for (let k = 0; k < 5; k++) { ctx.fillStyle = cols[k]; ctx.fillRect(x - 15 + k * 6, y - 26, 6, 14); } ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(x - 15, y - 26, 30, 2);
  for (const wx of [-10, 9]) { ctx.fillStyle = '#3a2a1a'; ctx.fillRect(x + wx - 3, y - 6, 7, 7); ctx.fillStyle = '#8a7a5a'; ctx.fillRect(x + wx - 1, y - 4, 3, 3); }
  ctx.fillStyle = '#c8a050'; ctx.fillRect(x + 16, y - 20, 1, 12); ctx.fillStyle = Math.sin(G.t * 3) > 0 ? '#ffe080' : '#ffd060'; ctx.fillRect(x + 15, y - 22, 3, 3); }

// ---------- 4. rastreo ----------
function v719TrailTick(M, dt) { const P = G.P, T_ = V719.trail;
  if (T_) { if (T_.m !== M.id || G.t - T_.t0 > 480 || Math.hypot(P.x - T_.den.x, P.y - T_.den.y) > 1100) { V719.trail = null; return; }
    for (let k = T_.seen; k < Math.min(T_.pts.length, T_.seen + 30); k++) if (dist2(T_.pts[k].x, T_.pts[k].y, P.x, P.y) < 40 * 40) T_.seen = k + 1;
    if (!T_.spawned && dist2(T_.den.x, T_.den.y, P.x, P.y) < 70 * 70) { T_.spawned = true; const def = MOBS[T_.mob], s = freeSpot(T_.den.x / 16, T_.den.y / 16, 2); if (!def || !s) { V719.trail = null; return; }
      const m = spawnMob(T_.mob, clamp(T_.lv + 3, 1, MAXLV), s.x, s.y, s.L, null, false); if (!m) return; m.elite = 1; m.hp = Math.round(m.hp * 5); m.maxhp = m.hp; m.atk = Math.round(m.atk * 1.35); m.xp *= 5; m.gold *= 8; m.name = L2('Alfa ', 'Alpha ') + m.name; m.noSafe = 1; m.v719alfa = 1;
      for (let k = 0; k < 2; k++) { const q = freeSpot(T_.den.x / 16, T_.den.y / 16, 3); if (q) { const mm = spawnMob(T_.mob, clamp(T_.lv, 1, MAXLV), q.x, q.y, q.L, null, false); if (mm) mm.noSafe = 1; } }
      toast('🐾 ' + L2('¡La guarida! El Alfa sale a defender su territorio.', 'The den! The Alpha comes out to defend its territory.'), 'warn', 3); sfx('boss'); }
    return; }
  if (!M.isWorld || G.t < V719.trailNext || P.dead) return; if (!V719.trailNext) { V719.trailNext = G.t + V718_R(150, 240); return; }
  V719.trailNext = G.t + V718_R(360, 560); const i0 = tileAt(M, Math.floor(P.x / 16), Math.floor(P.y / 16)); if (i0 < 0 || (M.flags[i0] & 2) || !v718Calm()) { V719.trailNext = G.t + 40; return; }
  let best = null, bs = 1e9; const ptx = P.x / 16, pty = P.y / 16;
  for (const c of M.camps || []) { const d = Math.hypot(c.x - ptx, c.y - pty); if (d < 16 || d > 40 || !MOBS[c.mob] || c.lv > (P.lv || 1) + 6) continue; const sc = Math.abs(c.lv - (P.lv || 1)) * 2 + d * 0.2; if (sc < bs) { bs = sc; best = c; } }
  if (!best) return; const dv = DIRV[P.dir] || [0, 1], sx = P.x + dv[0] * 30, sy = P.y + dv[1] * 30, ex = best.x * 16 + 8, ey = best.y * 16 + 8, L = Math.hypot(ex - sx, ey - sy), n = Math.floor(L / 11), pts = [], nx = -(ey - sy) / L, ny = (ex - sx) / L;
  for (let k = 0; k <= n; k++) { const f = k / n, w = Math.sin(f * Math.PI * 3) * 18 * Math.sin(f * Math.PI), side = k % 2 ? 2 : -2, x = sx + (ex - sx) * f + nx * (w + side), y = sy + (ey - sy) * f + ny * (w + side);
    const i = tileAt(M, Math.floor(x / 16), Math.floor(y / 16)); if (i < 0 || SOLID_T[M.ter[i]] || M.objAt[i] >= 0) continue; pts.push({ x, y, a: Math.atan2(ey - sy, ex - sx) }); }
  if (pts.length < 8) return; V719.trail = { m: M.id, pts, seen: 0, den: { x: ex, y: ey }, mob: best.mob, lv: best.lv, t0: G.t, spawned: false };
  toast('🐾 ' + L2('Huellas frescas de ' + MOBS[best.mob].n + '... Síguelas hasta su guarida.', 'Fresh tracks of ' + MOBS[best.mob].n + '... Follow them to its den.'), 'quest', 3); }
function v719DrawTrail(M, cx, cy) { const T_ = V719.trail; if (!T_ || T_.m !== M.id) return; const lim = Math.min(T_.pts.length, T_.seen + 14);
  for (let k = Math.max(0, T_.seen - 20); k < lim; k++) { const p = T_.pts[k], s = v718Scr(p.x, p.y, cx, cy, 4); if (!s) continue; const fresh = k >= T_.seen, pul = fresh ? 0.6 + 0.4 * Math.sin(G.t * 4 - k * 0.5) : 0.35;
    const [x, y] = s, P_ = [[0, 0, 3, 2], [-2, -2, 1, 1], [0, -3, 1, 1], [2, -3, 1, 1], [4, -2, 1, 1]];
    ctx.fillStyle = `rgba(236,214,160,${(0.45 * pul).toFixed(3)})`; for (const q of P_) ctx.fillRect(x + q[0] - 1, y + q[1] - 1, q[2] + 2, q[3] + 2);
    ctx.fillStyle = `rgba(64,30,14,${(0.95 * pul).toFixed(3)})`; for (const q of P_) ctx.fillRect(x + q[0], y + q[1], q[2], q[3]);
    if (fresh && k === T_.seen) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 + 0.3 * Math.sin(G.t * 6); ctx.drawImage(glowSprite(6, 'rgba(255,200,120,0.8)'), x - 5, y - 7); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; } }
  if (T_.spawned) return; const d = T_.den, s = v718Scr(d.x, d.y, cx, cy, 30); if (!s || T_.seen < T_.pts.length - 6) return; ctx.fillStyle = 'rgba(30,20,14,0.6)'; ctx.beginPath(); ctx.ellipse(s[0], s[1], 12, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d8d0c0'; ctx.fillRect(s[0] - 8, s[1] - 2, 3, 1); ctx.fillRect(s[0] + 5, s[1] + 1, 3, 1); }
hookAfter('killMob', (r, m) => { if (!m || !m.v719alfa || m.v719done) return; m.v719done = 1; const S = v719S(); S.alfa = (S.alfa || 0) + 1; const n = (m.name || '').replace(/^(Alfa|Alpha) /, '');
  setTimeout(() => { try { v718Gold(60 + (G.P.lv || 1) * 8, '🐾 ' + L2('¡Venciste al Alfa! Trofeo de rastreador.', 'You beat the Alpha! Tracker trophy.')); v718Gift(); v718Gift(); v719Mem('alfa', { n }); } catch (e) { } }, 400); V719.trail = null; });

// ---------- interacciones y trabajos ----------
hookAfter('interactTarget', r => { if (r) return; const P = G.P; if (!P || P.job || P.dead) return; if (v719CanSky()) return { kind: 'v719sky', label: L2('Mirar las estrellas', 'Stargaze'), icon: 'talk' }; });
hookBefore('doInteract', () => { const P = G.P; if (!P || P.dead || P.job || P.fishing) return; const it = interactTarget(); if (!it || it.kind !== 'v719sky') return; try { v719StartSky(); } catch (e) { errOnce('v719 estrellas', e); } return HOOK_SKIP; });
hookBefore('updateJob', dt => { const P = G.P, J = P && P.job; if (!J || J.kind !== 'v719sky') return; try { v719SkyTick(J, dt); } catch (e) { P.job = null; errOnce('v719 trabajo', e); } return HOOK_SKIP; });

// ---------- bitácora: cielo y caminos ----------
if (typeof BIT_TABS !== 'undefined') { BIT_TABS.push(['cielo', '✨', L2('Cielo', 'Sky')]);
  BIT_RENDER.cielo = () => { const P = G.P, S = (P && P.v719) || {}, st = S.st || {}, SN = [L2('Invierno', 'Winter'), L2('Primavera', 'Spring'), L2('Verano', 'Summer'), L2('Otoño', 'Autumn')], day = typeof calDay === 'function' ? calDay() : 0;
    const svg = C => `<svg viewBox="-1 -1 12 9" width="72" height="54" style="background:#0a0c24;border-radius:6px">${C[4].map(([a, b]) => `<line x1="${C[3][a][0]}" y1="${C[3][a][1]}" x2="${C[3][b][0]}" y2="${C[3][b][1]}" stroke="#8ab0ff" stroke-width=".25"/>`).join('')}${C[3].map(q => `<circle cx="${q[0]}" cy="${q[1]}" r=".35" fill="#fff"/>`).join('')}</svg>`;
    const cons = V719_CONS.map(C => `<div class="srow">${st[C[0]] ? svg(C) : '<div style="width:72px;height:54px;background:#0a0c24;border-radius:6px;display:flex;align-items:center;justify-content:center;color:#8a90b0">?</div>'}<div class="sn"><b>${st[C[0]] ? esc(C[2]) : '???'}</b><small>${SN[C[1]]}</small></div></div>`).join('');
    const ruta = V719_RUTA.map((k, i) => { const t = TOWNS.find(q => q.k === k); return `<b style="${i === day % 7 ? 'color:#ffd860' : ''}">${esc(WEEKDAYS[i].slice(0, 3))}: ${esc(t ? t.n : k)}</b>`; }).join(' · ');
    return `<p class="hint">${L2('De noche, en un sitio alto y sin lluvia, pulsa ⚔ para mirar las estrellas. Cada estación tiene 3 constelaciones.', 'At night, somewhere high and without rain, press ⚔ to stargaze. Each season has 3 constellations.')}</p>
      <h4>✨ ${L2('Constelaciones', 'Constellations')} ${Object.keys(st).length}/12</h4><div class="slist">${cons}</div>
      <h4>🐾 ${L2('Alfas vencidos', 'Alphas defeated')}: ${S.alfa || 0}</h4><p class="hint">${L2('A veces encuentras huellas frescas de un monstruo en el mundo: síguelas hasta su guarida.', 'Sometimes you find fresh monster tracks in the world: follow them to its den.')}</p>
      <h4>🛒 ${L2('Caravana de Mirela', 'Mirela\'s caravan')}</h4><p class="hint">${ruta}<br>${L2('De 7:00 a 20:00. Objetos raros nuevos cada semana.', 'From 7:00 to 20:00. New rare items every week.')}</p>`; }; }

// ---------- dibujo y lógica ----------
V8_UNDER.push((cx, cy) => { const M = G.map; if (!M || !G.P) return; try { v719DrawIce(M, cx, cy); v719DrawPuddles(M, cx, cy); v719DrawTrail(M, cx, cy); v719DrawWagon(cx, cy); } catch (e) { errOnce('v719 suelo', e); } });
V33_TICKS.push(() => { const M = G.map; if (!M || M._v719p) return; M._v719p = 1; const prev = M.drawPost, f = (cx, cy) => { if (prev) prev(cx, cy); try { if (G.map === M) v719DrawRainbow(M); } catch (e) { errOnce('v719 arcoíris', e); } }; if (prev) Object.assign(f, prev); M.drawPost = f; });
WORLD_DRAW.push(() => { try { v719DrawSky(); } catch (e) { errOnce('v719 cielo', e); } });
V33_TICKS.push(dt => { const P = G.P, M = G.map; if (!P || !M || !M.ter || G.paused) return; dt = Math.min(0.1, dt || 0.016); V719.tick++;
  try { const s = v719Season(); if (s !== V719.season) { V719.season = s; } if (G.world) v719Ice(G.world);
    v719WetTick(dt); v719CaravTick(M); v719TrailTick(M, dt); } catch (e) { errOnce('v719 mundo', e); } });
