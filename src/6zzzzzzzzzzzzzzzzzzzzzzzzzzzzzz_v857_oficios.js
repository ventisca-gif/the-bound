'use strict';
// ===================== 8.57 — Oficios claros: la flecha solo lleva a lo que puedes usar =====================
// Sergio (27 dic 2026): «en tala me llevó a un árbol y no me deja… no explica bien si falta nivel o un hacha nueva».
// Causas: 1) la flecha contaba como roble los árboles de adorno, los cerezos y los secos (`WOODT[sp] || 1`), que no se
// talan; 2) decía «Has llegado» a 4 casillas y el hacha alcanza 2,6; 3) no miraba si se puede llegar hasta el árbol;
// 4) con dos árboles al lado, el hacha elegía el más cercano aunque no fuera de tu nivel.
// Ahora hay un solo sitio que decide qué se puede usar (`ofxNeed`) y lo usan la flecha, la casilla, el aviso y el menú.
// Un recurso nuevo no necesita nada: basta con `tree`/`ore` con su tier. No volver a escribir `WOODT[sp] || 1`.
const OFX = { idx: new WeakMap(), shore: null, seen: null, mark: null, near: 3, plan: {} };
const OFX_JOBS = ['tala', 'mineria', 'pesca'], OFX_K = { tala: 'tree', mineria: 'ore', excavacion: 'mound', herbo: 'herb' };
const OFX_IC = { tala: '🪓', mineria: '⛏', pesca: '🎣' };
const ofxN = id => { const n = ITEMS[id].n; return typeof i18nRun === 'function' ? i18nRun(n) : n; };   // nombre en el idioma elegido, también dentro de una frase
const ofxLv = job => (G.P.jobs[job] || { lv: 1 }).lv;
// tier de un objeto del mapa para un oficio; 0 = de adorno, no se puede usar nunca
function ofxTier(job, o) { if (!o || o.k !== OFX_K[job]) return 0; if (job === 'tala') return o.deco ? 0 : WOODT[o.sp] || 0; if (job === 'mineria') return ORE[o.tier] ? o.tier : 0; return o.tier || 0; }
// herramienta de cada potencia (ocTool mira los miles de objetos en cada llamada; aquí, una sola vez)
let OFX_TL = null; function ofxTool(job, p) { if (!OFX_TL) { OFX_TL = {}; for (const k in ITEMS) { const I = ITEMS[k]; if (I.t === 'tool' && I.tool) { const q = OFX_TL[I.tool] = OFX_TL[I.tool] || {}; if (!q[I.power]) q[I.power] = k; } } } return (OFX_TL[job] || {})[p]; }
// qué falta para un tier: ok, y si no, el nivel y la herramienta que pide
function ofxNeed(job, tier) {
  const P = G.P, lv = ofxLv(job), need = RESLV[tier] === undefined ? 999 : RESLV[tier], N = { lv, need, lvOk: lv >= need, toolOk: true, nt: 0, tool: null };
  if (job !== 'herbo') { N.nt = job === 'excavacion' ? Math.ceil(tier / 2) : toolNeed(job, tier); N.toolOk = bestTool(job) >= Math.max(1, N.nt); if (!N.toolOk) N.tool = ofxTool(job, Math.max(1, N.nt)) || null; }
  N.ok = N.lvOk && N.toolOk; N.tlv = N.tool ? ITEMS[N.tool].lv || 1 : 0; N.chLow = N.tlv > P.lv; return N;
}
const ofxUsable = (job, o) => { const t = ofxTier(job, o); return t > 0 && ofxNeed(job, t).ok; };
function ofxResName(job, tier, o) { if (o && o.sp === 'palma') return L2('Palmera', 'Palm tree'); return q3ResName(job, tier) || JOBS[job].n; }
// dónde se consigue la herramienta: ya la tienes, tienda o herrería
function ofxToolHow(id) { const P = G.P, I = ITEMS[id]; if (!I) return '';
  if ((I.lv || 1) > P.lv) return L2(`se usa desde el nivel ${I.lv} de personaje (tienes ${P.lv})`, `usable from character level ${I.lv} (you have ${P.lv})`);
  if (countItem(id) > 0) return L2('ya la tienes: equípala en la mochila', 'you already have it: equip it in the bag');
  const tk = Object.keys(SHOPS.store || {}).find(k => Array.isArray(SHOPS.store[k]) && SHOPS.store[k].includes(id) && townOf(k));
  return tk ? L2(`cómprala en la tienda de ${townOf(tk).n} o fórjala en la Herrería`, `buy it at the shop in ${townOf(tk).n} or craft it at the Forge`) : L2('fórjala en la Herrería', 'craft it at the Forge'); }
function ofxToolWp(id) { if (!id || countItem(id) > 0 || (ITEMS[id].lv || 1) > G.P.lv) return null; const tk = Object.keys(SHOPS.store || {}).find(k => Array.isArray(SHOPS.store[k]) && SHOPS.store[k].includes(id) && townOf(k));
  if (tk) { const W = G.world, d = (W.doors || []).find(d => d.to === 'tienda_' + tk); return { loc: d ? [d.x, d.y + 1] : townLoc(tk), m: 'world', t: ofxN(id) + ' · ' + townOf(tk).n }; }
  const f = JOB_GUIDE.herreria && JOB_GUIDE.herreria.find(); return f ? Object.assign({ m: 'world' }, f, { t: ITEMS[id].n + ' · ' + f.t }) : null; }
// frase con el motivo exacto
function ofxWhy(job, tier, o) { const N = ofxNeed(job, tier), nm = ofxResName(job, tier, o), cap = jobCap(job), a = [];
  if (!N.lvOk) a.push(L2(`${JOBS[job].n} nivel ${N.need} (tienes ${N.lv})`, `${JOBS[job].n} level ${N.need} (you have ${N.lv})`));
  if (!N.toolOk) a.push(N.tool ? `${ofxN(N.tool)}: ${ofxToolHow(N.tool)}` : L2('una herramienta mejor', 'a better tool'));
  return nm + '. ' + L2('Te falta: ', 'You need: ') + a.join(' + ') + (N.need > cap ? '. ' + ocMasteryLine(job) : ''); }

// ---------- sitios a los que se puede llegar ----------
const ofxLvl = (M, i) => M.ter[i] === T.STAIRS || (M.rail && M.rail[i]) ? -1 : M.lvl ? M.lvl[i] : 0;
const ofxFree = (M, x, y) => { const i = tileAt(M, x, y); return i >= 0 && !blockedFor(M, x, y, ofxLvl(M, i)); };
// ¿sale de aquí a algún lado? (busca 220 casillas; un hueco entre rocas no llega). Se guarda por casilla.
function ofxOpen(M, x, y) {
  let S = OFX.idx.get(M); if (!S) OFX.idx.set(M, S = {}); const K = S.open || (S.open = new Map()), i0 = tileAt(M, x, y), old = K.get(i0); if (old !== undefined) return old;
  const seen = new Set([i0]), q = [i0]; let ok = false;
  for (let a = 0; a < q.length; a++) { if (q.length >= 220) { ok = true; break; } const i = q[a], ix = i % M.w, iy = (i - ix) / M.w, L = ofxLvl(M, i);
    for (let k = 0; k < 4; k++) { const nx = ix + (k === 0) - (k === 1), ny = iy + (k === 2) - (k === 3), j = tileAt(M, nx, ny); if (j < 0 || seen.has(j) || !ofxFree(M, nx, ny)) continue; const l = ofxLvl(M, j); if (L >= 0 && l >= 0 && l !== L) continue; seen.add(j); q.push(j); } }
  for (const i of seen) K.set(i, ok); return ok;
}
// casilla donde ponerse para usar el objeto: a menos de 38 px de él (la casilla de la barra alcanza 42)
function ofxStand(M, o) { const cx = Math.floor(o.px / 16), cy = Math.floor((o.py - 6) / 16), C = [];
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const x = cx + dx, y = cy + dy, d = dist2(o.px, o.py - 6, x * 16 + 8, y * 16 + 8); if (d < 38 * 38) C.push([d - (dy > 0 ? 60 : 0), x, y]); }
  C.sort((a, b) => a[0] - b[0]); for (const [, x, y] of C) if (ofxFree(M, x, y) && ofxOpen(M, x, y)) return [x, y]; return null; }
// objetos de un oficio en un mapa, por tier (se hace una vez por mapa)
function ofxNodes(M, job) { let S = OFX.idx.get(M); if (!S) OFX.idx.set(M, S = {}); const c = S[job]; if (c && c.n === M.objs.length) return c.t;
  const t = {}; for (const o of M.objs) { const k = ofxTier(job, o); if (k) (t[k] = t[k] || []).push(o); } S[job] = { n: M.objs.length, t }; return t; }
// peligro de la zona para tu nivel (solo en el mundo)
function ofxDanger(M, x, y) { if (!M.isWorld) return false; const R = regionAt(x, y); return !!R && R.k !== 'mar' && R.lv[0] > G.P.lv + 8; }
function ofxFrom(M) { const P = G.P; if (G.map === M) return [P.x, P.y]; if (M.isWorld) return [P.retX || 118 * 16, P.retY || 154 * 16]; return [M.w * 8, M.h * 8]; }
// el más cercano que cumpla `vale`, sin ordenar la lista entera (hay miles): casi siempre sirve el primero
function ofxPick(L, dist, vale, max) { const no = new Set(); for (let k = 0; k < max; k++) { let b = -1, bd = Infinity; for (let i = 0; i < L.length; i++) { const d = dist(L[i]); if (d < bd && !no.has(i)) { bd = d; b = i; } } if (b < 0) return null; const r = vale(L[b], bd); if (r) return r; no.add(b); } return null; }
function ofxNearest(M, job, tier, any) { const L = ofxNodes(M, job)[tier]; if (!L) return null; const [px, py] = ofxFrom(M);
  // los recién talados vuelven a los 5 s: mejor otro cercano; las zonas demasiado peligrosas, fuera
  return ofxPick(L, o => o.hidden && !o.respawn ? Infinity : dist2(o.px, o.py, px, py) + (o.st === 'stump' || o.st === 'dep' || o.hidden ? 1.5e5 : 0), (o, d) => { if (!any && ofxDanger(M, o.tx, o.ty)) return null; const s = ofxStand(M, o); return s && { o, loc: s, tier, d: Math.sqrt(d) }; }, any ? 40 : 60); }

// ---------- pesca: orillas por hábitat ----------
function ofxPool(hab) { const lv = ofxLv('pesca'), rod = bestTool('pesca'); return FISH.filter(f => f[3].includes(hab) && RESLV[f[2]] <= lv && toolNeed('pesca', f[2]) <= rod); }
function ofxShores(M, filas) { let S = OFX.idx.get(M); if (!S) OFX.idx.set(M, S = {}); if (!S.sh) S.sh = { out: {}, y: 1 }; const H = S.sh, w = M.w; if (H.y >= M.h - 1) return H.out;
  const m0 = G.map, end = Math.min(M.h - 1, filas ? H.y + filas : M.h); if (M.isWorld && m0 !== M) G.map = M;   // habitatAt mira el mapa en el que estás
  try { for (; H.y < end; H.y++) for (let x = 1; x < w - 1; x++) { const i = H.y * w + x; if (SOLID_T[M.ter[i]]) continue; let q = -1;
    for (const j of [i + 1, i - 1, i + w, i - w]) if (M.ter[j] === T.WATER || M.ter[j] === T.DEEP) { q = j; break; }
    if (q < 0) continue; const h = habitatAt(q % w, Math.floor(q / w)); (H.out[h] = H.out[h] || []).push(i); } } finally { G.map = m0; }
  return H.out; }
// se prepara poco a poco mientras juegas (3 filas por tic), para que el menú abra al momento la primera vez
let ofxW = 0; V33_TICKS.push(() => { const W = G.world; if (ofxW > 2 || !W || !G.P || G.P.ghost || !G.map || (typeof svOn === 'function' && svOn())) return; if (ofxW === 0) { ofxNodes(W, 'tala'); ofxW = 1; } else if (ofxW === 1) { ofxNodes(W, 'mineria'); ofxW = 2; } else { ofxShores(W, 3); if (OFX.idx.get(W).sh.y >= W.h - 1) ofxW = 3; } });
// toda el agua que alcanza la caña desde esa orilla es del mismo hábitat (en las fronteras picaban peces de la zona vecina)
function ofxAgua(M, x, y, h) { const m0 = G.map; if (M.isWorld && m0 !== M) G.map = M; try { for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (hbWaterOk(M, tileAt(M, x + dx, y + dy)) && habitatAt(x + dx, y + dy) !== h) return false; } finally { G.map = m0; } return true; }
function ofxFish(M, solo) { if (!M.isWorld && !FISH_MAP[M.id]) return null; const [px, py] = ofxFrom(M), S = ofxShores(M); let best = null;
  for (const h in S) { if (solo && h !== solo) continue; const pool = ofxPool(h); if (!pool.length) continue; const t = Math.max(...pool.map(f => f[2])); const w = M.w, lim = best ? best.d + (t - best.tier) * 400 : Infinity;   // un tier más compensa 25 casillas
    const b = ofxPick(S[h], i => dist2((i % w) * 16 + 8, ((i / w) | 0) * 16 + 8, px, py), (i, d) => { const x = i % w, y = (i / w) | 0; if (d > lim * lim) return { d: Infinity }; return !ofxDanger(M, x, y) && ofxFree(M, x, y) && ofxOpen(M, x, y) && ofxAgua(M, x, y, h) && { loc: [x, y], tier: t, hab: h, pool, d: Math.sqrt(d) }; }, 40);
    if (b && b.loc && (!best || b.d < lim)) best = b; }
  return best; }

// ---------- plan de un oficio: a qué ir ahora, qué viene después y qué falta ----------
const OFX_AWAY = { 12: 'cielo', 13: 'reino_celeste', 14: 'velo_roto', 15: 'lima_norte', 16: 'cusco', 17: 'mexico', 18: 'velo_roto', 23: 'dawn', 24: 'dawn', 25: 'dawn' };
const ofxMapN = id => { const e = MAPW_LIST.find(e => e.id === id); return e ? e.n : id; };
const ofxMapOk = m => m === 'world' || MAPW_LIST.some(e => e.id === m);
// dónde está el agua de ese pez: el mundo, o un país que exista en esta edición (la de Play no tiene Japón ni el Mar de Dawn)
function ofxHabMap(h) { const S = ofxShores(G.world); return S[h] && S[h].length ? 'world' : Object.keys(FISH_MAP).find(m => FISH_MAP[m] === h && ofxMapOk(m)) || null; }
// ¿hay algo de ese tier en esta edición del juego? Si no, el menú no lo anuncia
function ofxHas(job, t) { const H = OFX.has = OFX.has || {}, k = job + t; if (H[k] === undefined) H[k] = job === 'pesca' ? FISH.some(f => f[2] === t && f[3].some(ofxHabMap)) : !!(ofxNodes(G.world, job)[t] || []).length || !!OFX_AWAY[t] && ofxMapOk(OFX_AWAY[t]); return H[k]; }
// el mejor pez que ya puedes sacar, si no está en la orilla de al lado
function ofxFishTop(now) { const L = [...new Set(FISH.flatMap(f => f[3]))].map(h => { const p = ofxPool(h); return { h, t: p.length ? Math.max(...p.map(f => f[2])) : 0, p }; }).filter(q => q.t > (now ? now.tier : 0)).map(q => (q.m = ofxHabMap(q.h), q)).filter(q => q.m && q.m !== curMapId() || q.m === 'world')
    .sort((a, b) => b.t - a.t || (b.m === 'world') - (a.m === 'world'));
  for (const q of L) { const M = G.maps[q.m], n = M && M.ter ? ofxFish(M, q.h) : null; if (q.m === 'world' && !n) continue; return { loc: n ? n.loc : [1, 1], q: n ? 0 : 1, m: q.m, t: q.p.filter(f => f[2] === q.t).map(f => f[1]).slice(0, 2).join(', ') }; } return null; }
function ofxPlan(job) { const M = G.map, W = G.world, P = G.P, lv = ofxLv(job), out = { job, lv, tool: eqTool(job), power: bestTool(job), now: null, next: 0, away: 0 };
  const T_ = Object.keys(RESLV).map(Number).filter(t => t > 0 && t <= 25 && ofxHas(job, t)), ok = T_.filter(t => ofxNeed(job, t).ok);
  out.can = ok; out.next = T_.find(t => !ofxNeed(job, t).ok) || 0;
  if (!out.power) return out;
  if (job === 'pesca') { const here = M && M !== W ? ofxFish(M) : null; out.now = here ? Object.assign(here, { m: M.id }) : Object.assign(ofxFish(W) || { none: 1 }, { m: 'world' }); if (out.now.none) out.now = null; out.top = ofxFishTop(out.now); return out; }
  const maps = M && M !== W && M.objs ? [M, W] : [W];
  for (const Q of maps) { for (let i = ok.length - 1; i >= 0 && !out.now; i--) { const n = ofxNearest(Q, job, ok[i]); if (n) { n.m = Q.isWorld ? 'world' : Q.id; out.now = n; } } if (out.now) break; }
  if (!out.now) for (let i = ok.length - 1; i >= 0 && !out.now; i--) { const n = ofxNearest(W, job, ok[i], true); if (n) { n.m = 'world'; out.now = n; } }
  const top = ok[ok.length - 1]; if (top && OFX_AWAY[top] && (!out.now || out.now.tier < top) && curMapId() !== OFX_AWAY[top] && ofxMapOk(OFX_AWAY[top])) out.away = top;
  return out; }
function ofxNowName(pl) { const n = pl.now; if (!n) return ''; return pl.job === 'pesca' ? n.pool.slice().sort((a, b) => b[2] - a[2]).map(f => f[1]).slice(0, 3).join(', ') : ofxResName(pl.job, n.tier, n.o); }
function ofxWhere(n) { const cur = curMapId(), R = n.m === 'world' ? regionAt(n.loc[0], n.loc[1]) : null, st = Math.max(1, Math.round(Math.hypot(n.loc[0] - G.P.x / 16, n.loc[1] - G.P.y / 16)));
  return (R ? R.n : n.m === 'world' ? '' : ofxMapN(n.m)) + (cur === n.m ? ' · ' + (st < 4 ? L2('aquí mismo', 'right here') : L2(`a ${st} pasos`, `${st} steps away`)) : ''); }
function ofxWp(pl) { const n = pl.now; return n && { loc: n.loc, m: n.m, t: pl.job === 'pesca' ? L2('Orilla para pescar: ', 'Fishing shore: ') + ofxNowName(pl) : ofxNowName(pl), j: pl.job, o: n.o }; }
const ofxFind = job => { const w = ofxWp(ofxPlan(job)); return w; };
for (const job of OFX_JOBS) if (JOB_GUIDE[job]) JOB_GUIDE[job].find = () => ofxFind(job);
// hierbas y montículos: también solo los que puedes recoger
for (const job of ['herbo', 'excavacion']) if (JOB_GUIDE[job]) { const t = JOB_GUIDE[job].find; JOB_GUIDE[job].find = () => { const W = G.world; let b = null;
  for (const k of Object.keys(ofxNodes(W, job)).map(Number)) { if (!ofxNeed(job, k).ok) continue; const n = ofxNearest(W, job, k); if (n && (!b || n.d < b.d)) b = n; }
  if (!b) return job === 'excavacion' && !bestTool(job) ? ofxToolWp('pala1') : null; const w = t(); return { loc: b.loc, m: 'world', t: w && w.t || JOBS[job].n, j: job, o: b.o }; }; }
// Tierras Tejidas: su tarjeta también elige árboles y vetas a los que se llega
hookAround('tjNearest', (next, pred) => { const W = G.world; if (!W) return null; const [px, py] = ofxFrom(W), C = []; for (const o of W.objs) if (!o.hidden && (o.k === 'tree' || o.k === 'ore') && pred(o)) C.push([dist2(o.px, o.py, px, py), o]);
  if (!C.length) return next(pred); C.sort((a, b) => a[0] - b[0]); for (const [, o] of C.slice(0, 40)) { const s = ofxStand(W, o); if (s) return s; } return null; });

// ---------- la flecha: sabe a qué te lleva, no se apaga antes de tiempo y pasa por la entrada de otros mapas ----------
const OFX_AIR = ['japon', 'lima', 'lima_norte', 'trujillo', 'cusco', 'machupicchu', 'mexico', 'xochimilco', 'espana', 'selva', 'brasil', 'ln_desierto', 'jp_osore', 'mx_desierto'], OFX_SEA = ['dawn', 'grand_line', 'skypiea', 'puerto_reves'];
hookAround('wpRoute', (next, wp) => { const r = next(wp); if (r || !wp) return r; const m = wp.m, cur = curMapId();
  if (cur === 'world') { if (m === 'reino_celeste') return next(Object.assign({}, wp, { m: 'cielo' })); if (m === 'sin_pintar' && typeof TSP_WPOS !== 'undefined') return TSP_WPOS.gate || null;
    if (OFX_AIR.includes(m) && typeof SA !== 'undefined' && MAPW_LIST.some(e => e.id === m)) return [SA.term.door, SA.term.y + SA.term.h + 1]; if (OFX_SEA.includes(m)) return storyWorldNpc('marina') || null; }
  return r; });
hookAfter('setWp', (r, d) => { const P = G.P, w = P && P.wp; OFX.mark = null; if (!d || !d.loc || !w) return; if (d.q) w.q = d.q; if (d.j) { w.j = d.j; OFX.mark = { o: d.o || null, m: w.m, t: G.t + 600 }; }
  if (curMapId() !== w.m) { const e = MAPW_LIST.find(e => e.id === w.m); if (w.m !== 'world' && e && e.how) toast('🧭 ' + e.n + ': ' + e.how, 'info', 6); else if (w.m === 'world' && !wpRoute(w)) toast('🧭 ' + L2('Está en el mundo principal: sal primero de este mapa.', 'It is in the main world: leave this map first.'), 'info', 5); } });
// recurso usable que alcanza la casilla ahora mismo
function ofxHere(job) { if (job === 'pesca') return hbFindWater(); if (job === 'tala' || job === 'mineria') { const o = hbFindRes(job); return o && ofxUsable(job, o) ? o : null; } const P = G.P, w = P.wp; return w && Math.hypot(P.x / 16 - w.x - 0.5, P.y / 16 - w.y - 0.5) < 1.6 ? 1 : null; }
// el destino era «en ese mapa»: ya dentro, el sitio exacto más cercano
function ofxResolve(w) { const M = G.map, q = w.q; w.q = 0; let n = null; if (w.j === 'pesca') n = ofxFish(M); else if (w.j) { n = ofxNearest(M, w.j, q, true); if (n) OFX.mark = { o: n.o, m: w.m, t: G.t + 600 }; } else { const [px, py] = ofxFrom(M), L = (M.camps || []).filter(c => c.mob === q).sort((a, b) => dist2(a.x * 16, a.y * 16, px, py) - dist2(b.x * 16, b.y * 16, px, py)); if (L[0]) n = { loc: [L[0].x, L[0].y] }; }
  if (n) { w.x = n.loc[0]; w.y = n.loc[1]; } else { G.P.wp = null; toast('🧭 ' + w.t + ': ' + ofxMapN(w.m), 'info', 4); } markDirty(); return !!n; }
hookAround('guideTarget', next => { const P = G.P, w = P && P.wp; if (w && w.q && curMapId() === w.m && !G.fading && !ofxResolve(w)) return next(); if (!w || !w.j || curMapId() !== w.m) return next();
  if (Math.hypot(P.x / 16 - w.x, P.y / 16 - w.y) < 4 && G.frame !== OFX.fr) { OFX.fr = G.frame; const h = ofxHere(w.j); if (h) { const t = w.t, j = w.j; P.wp = null; markDirty(); if (h.k) OFX.mark = { o: h, m: w.m, t: G.t + 20 };
      toast('✅ ' + t + '. ' + (OFX_IC[j] ? L2(`Pulsa ${OFX_IC[j]} en la barra de abajo.`, `Tap ${OFX_IC[j]} on the bottom bar.`) : L2('Púlsalo para recogerlo.', 'Tap to gather it.')), 'quest', 4); return next(); } }
  return { loc: [w.x, w.y], label: w.t }; });
// flechita dorada encima del árbol o la veta elegida
let OFX_PIN = null;
function ofxPin() { if (OFX_PIN) return OFX_PIN; const c = mkCanvas(26, 28), x = c.getContext('2d'); x.lineJoin = 'round'; const f = (col, k) => { x.fillStyle = col; x.beginPath(); x.moveTo(13, 26 - k); x.lineTo(2 + k, 13); x.lineTo(8 + k * 0.5, 13); x.lineTo(8 + k * 0.5, 2 + k); x.lineTo(18 - k * 0.5, 2 + k); x.lineTo(18 - k * 0.5, 13); x.lineTo(24 - k, 13); x.closePath(); x.fill(); }; f('#1a0e08', 0); f('#c07a10', 1.6); f('#ffd23a', 3); x.fillStyle = '#fff4c0'; x.fillRect(10, 5, 2, 9); return OFX_PIN = c; }
hookAfter('drawGuide', (r, cx, cy) => { const K = OFX.mark, P = G.P; if (!K || !K.o || !P) return; const o = K.o; if (G.t > K.t || o.st === 'stump' || o.st === 'dep' || (o.hidden && !P.wp)) { OFX.mark = null; return; }
  if (K.m !== curMapId()) return; const x = o.px - cx, y = o.py - cy; if (x < -20 || y < -40 || x > VW + 20 || y > VH + 90) return;
  ctx.drawImage(ofxPin(), Math.round(x) - 6.5, Math.round(y - (o.k === 'tree' ? 62 : 32) + Math.sin(G.t * 5) * 2), 13, 14); });

// ---------- la casilla elige lo que puedes usar y, si no puedes, dice por qué ----------
hookAround('hbFindRes', (next, job) => { const P = G.P, M = G.map; if (!M || !M.objs || !M.objAt || !OFX_K[job]) return next(job); const tx0 = Math.floor(P.x / 16), ty0 = Math.floor((P.y - 4) / 16); let best = null, bd = 42 * 42;
  for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const i = tileAt(M, tx0 + dx, ty0 + dy); if (i < 0) continue; const oi = M.objAt[i]; if (oi == null || oi < 0) continue; const o = M.objs[oi];
    if (!o || o.k !== OFX_K[job] || o.hidden || o.st === 'stump' || o.st === 'sapling' || o.st === 'dep') continue; const d = dist2(o.px, o.py - 6, P.x, P.y); if (d < bd && ofxUsable(job, o)) { bd = d; best = o; } }
  return best || next(job); });
// recurso tuyo recién recogido al lado
function ofxGone(job) { const P = G.P, M = G.map; if (!M || !M.objs || !M.objAt) return false; const tx0 = Math.floor(P.x / 16), ty0 = Math.floor((P.y - 4) / 16); for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const i = tileAt(M, tx0 + dx, ty0 + dy), oi = i < 0 ? -1 : M.objAt[i], o = oi >= 0 ? M.objs[oi] : null; if (o && (o.st === 'stump' || o.st === 'dep') && ofxUsable(job, o)) return true; } return false; }
// árbol de adorno, seco o cerezo al lado (los que no dan madera)
function ofxDecoNear() { const P = G.P, M = G.map; if (!M || !M.objs || !M.objAt) return null; const tx0 = Math.floor(P.x / 16), ty0 = Math.floor((P.y - 4) / 16); let b = null, bd = 42 * 42;
  for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const i = tileAt(M, tx0 + dx, ty0 + dy), oi = i < 0 ? -1 : M.objAt[i]; if (oi == null || oi < 0) continue; const o = M.objs[oi]; if (!o || o.k !== 'tree' || o.hidden || ofxTier('tala', o)) continue; const d = dist2(o.px, o.py - 6, P.x, P.y); if (d < bd) { bd = d; b = o; } } return b; }
hookBefore('hbGather', job => { const P = G.P; if (!P || P.dead || P.job || P.fishing || G.fading || (job !== 'tala' && job !== 'mineria') || !eqTool(job) || ($('#modal') && !$('#modal').hidden)) return;
  const o = hbFindRes(job), sv = typeof svOn === 'function' && svOn();
  if (o) { const t = ofxTier(job, o); if (t && !ofxNeed(job, t).ok) { toast('🔒 ' + ofxWhy(job, t, o), 'warn', 5); return HOOK_SKIP; } return; }
  if (sv) return; const K = OFX.mark, gone = K && K.o && (K.o.st === 'stump' || K.o.st === 'dep') && dist2(K.o.px, K.o.py, P.x, P.y) < 60 * 60; if (gone || ofxGone(job)) { toast('⏳ ' + L2('Acabas de recogerlo: vuelve a salir en 5 segundos.', 'You just gathered it: it comes back in 5 seconds.'), 'info', 2); return HOOK_SKIP; }
  const deco = job === 'tala' && ofxDecoNear(), w = ofxFind(job), at = w ? ofxWhere({ loc: w.loc, m: w.m }) : '';
  toast((deco ? '🌸 ' + L2('Este árbol es de adorno: no se puede talar.', 'This tree is decorative: it can’t be chopped.') : job === 'tala' ? L2('No hay ningún árbol a tu alcance.', 'No tree within reach.') : L2('No hay ninguna veta a tu alcance.', 'No ore vein within reach.'))
    + (w ? ' ' + L2('El más cercano para ti: ', 'Nearest one for you: ') + w.t + (at ? ' (' + at + ')' : '') + '.' : ''), 'info', 5);
  if (w && !P.wp) setWp(w); return HOOK_SKIP; });

// ---------- «Dónde conseguir»: primero lo que puedes hacer hoy, con el sitio bueno ----------
const OFX_REG = { archipielago: 'archipielago', submarino: 'submarino', cielo: 'cielo', sinpintar: 'sin_pintar', velo: 'velo_roto' };
function ofxMob(k) { const D = MOBS[k], P = G.P, W = G.world; if (!D) return null; const [px, py] = ofxFrom(W); let b = null, bs = Infinity;
  for (const c of W.camps) { if (c.mob !== k) continue; const hard = (c.lv || D.lv[0]) > P.lv + 5, s = (hard ? 1e6 : 0) + Math.hypot(c.x - px / 16, c.y - py / 16); if (s >= bs) continue; const p = ofxSnap(W, c.x, c.y); if (p && Math.hypot(p[0] - c.x, p[1] - c.y) < 5) { bs = s; b = { loc: p, m: 'world', t: D.n, hard }; } }
  if (b) return b; const hard = Array.isArray(D.lv) && D.lv[0] > P.lv + 5; try { const w = mobWhere(k); if (w && w.loc) return { loc: w.loc, m: w.m || 'world', t: D.n, hard }; } catch (e) { }
  const m = OFX_REG[(D.reg || [])[0]]; if (!m || !MAPW_LIST.some(e => e.id === m)) return null; const Q = G.maps[m], c = Q && Q.camps && Q.camps.find(c => c.mob === k); return { loc: c ? [c.x, c.y] : [Math.floor((Q ? Q.w : 100) / 2), Math.floor((Q ? Q.h : 100) / 2)], m, t: D.n, hard, q: c ? null : k }; }
// comienzos de las líneas de itemSources en el idioma elegido
let OFX_PR = null; const OFX_PRE = () => OFX_PR || (OFX_PR = { boss: L2('Jefe: ', 'Boss: '), shop: [L2('Fabricar', 'Craft'), L2('Se vende en ', 'Sold in ')],
  job: [L2('Minería: vetas de ', 'Mining: veins of '), L2('Tala: árboles de ', 'Woodcutting: trees of '), L2('Recolecta hierbas de nivel ', 'Gather herbs of level '), L2('Minería (pico de potencia ', 'Mining (pickaxe power '), L2('Tala (hacha de potencia ', 'Woodcutting (axe power '), JOBS.mineria.n + ' ', JOBS.tala.n + ' '] });
// la casilla libre más cercana a un punto (el centro de un pueblo puede ser una fuente o un lago)
function ofxSnap(M, x, y) { x = Math.floor(x); y = Math.floor(y); for (let r = 0; r <= 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) === r && ofxFree(M, x + dx, y + dy) && ofxOpen(M, x + dx, y + dy)) return [x + dx, y + dy]; return null; }
// el campamento que elige la flecha de «subir de nivel» también tiene que estar a tu alcance
hookAfter('mobWhere', (w, k) => { const W = G.world; if (!w || !w.loc || (w.m || 'world') !== 'world' || !W || !G.P || !W.camps) return; const p = ofxSnap(W, w.loc[0], w.loc[1]); if (p && Math.hypot(p[0] - w.loc[0], p[1] - w.loc[1]) < 5) return p[0] === w.loc[0] && p[1] === w.loc[1] ? undefined : Object.assign({}, w, { loc: p }); if (W.camps.some(c => c.mob === k)) { const q = ofxMob(k); if (q && q.m === 'world') return Object.assign({}, w, { loc: q.loc }); } });
hookAfter('itemSources', (out, id) => { if (!Array.isArray(out) || !out.length || !G.world || !G.P || !G.P.jobs) return; 
  const m = /^(ore|log|herb)(\d+)$/.exec(id), job = m && { ore: 'mineria', log: 'tala', herb: 'herbo' }[m[1]], mobs = Object.keys(MOBS).filter(k => (MOBS[k].drops || []).some(d => d[0] === id));
  const S = out.map((s, i) => { let [t, d, x] = s, r = 1; if (d && d.loc && (d.m || 'world') === 'world') { const p = ofxSnap(G.world, d.loc[0], d.loc[1]); if (p && (p[0] !== Math.floor(d.loc[0]) || p[1] !== Math.floor(d.loc[1]))) s = [t, d = Object.assign({}, d, { loc: p }), x]; } if (typeof t !== 'string') return [r, i, s];
    if (job && OFX_PRE().job.some(p => t.startsWith(p))) { const tier = +m[2], N = ofxNeed(job, tier), n = ofxNodes(G.world, job)[tier] ? ofxNearest(G.world, job, tier, true) : null;
      if (n) d = { loc: n.loc, m: 'world', t: ofxResName(job, tier) || gName(id), j: job, o: n.o }; else if (!d || !d.loc || (d.m || 'world') === 'world') d = OFX_AWAY[tier] && G.maps[OFX_AWAY[tier]] ? (q => q && { loc: q.loc, m: OFX_AWAY[tier], t: gName(id), j: job, o: q.o })(ofxNearest(G.maps[OFX_AWAY[tier]], job, tier, true)) : OFX_AWAY[tier] ? { loc: [1, 1], m: OFX_AWAY[tier], t: gName(id), j: job, q: tier } : null;
      r = N.ok ? 0 : 3; if (!N.ok) t += ' · 🔒 ' + (N.lvOk ? '' : JOBS[job].n + ' ' + N.need + L2(` (tienes ${N.lv})`, ` (you have ${N.lv})`)) + (N.toolOk || !N.tool ? '' : (N.lvOk ? '' : ' + ') + ofxN(N.tool)); return [r, i, x ? [t, d, x] : [t, d]]; }
    const k = mobs.find(k => t.includes(MOBS[k].n) && !t.startsWith('👹') && !t.startsWith(OFX_PRE().boss)); if (k) { const w = ofxMob(k); if (w) { d = { loc: w.loc, m: w.m, t: w.t, q: w.q }; r = w.hard ? 3 : 0; if (w.hard) t += ' · 🔒 ' + L2(`nivel ${MOBS[k].lv[0]}`, `level ${MOBS[k].lv[0]}`); } return [r, i, x ? [t, d, x] : [t, d]]; }
    if (t.startsWith(OFX_PRE().boss)) { const b = Object.keys(BOSSES).find(b => typeof BOSSES[b].n === 'string' && t.includes(BOSSES[b].n)); const hard = b && (BOSSES[b].lv || 0) > G.P.lv + 5; if (b) { let w = null; try { w = bossWhere(b); } catch (e) { } if (w && w.loc) d = { loc: w.loc, m: w.m || 'world', t: BOSSES[b].n }; } if (hard) t += ' · 🔒 ' + L2(`nivel ${BOSSES[b].lv}`, `level ${BOSSES[b].lv}`); return [hard ? 3 : 2, i, x ? [t, d, x] : [t, d]]; }
    return [OFX_PRE().shop.some(p => t.startsWith(p)) ? 1 : 2, i, s]; });
  S.sort((a, b) => a[0] - b[0] || a[1] - b[1]); return S.map(q => q[2]).filter(s => !(s[1] && OFX_SEA.includes(s[1].m) && !ofxMapOk(s[1].m))); });   // sin sitios que no existen en esta edición

// ---------- ▦ Atajos › ¿Qué hago ahora?: oficios y armadura en pocas líneas ----------
function ofxCard(k) { const P = G.P, pl = ofxPlan(k), J = P.jobs[k] || { lv: 1, xp: 0 }, cap = jobCap(k), pct = J.lv >= cap ? 100 : Math.min(100, Math.round((J.xp || 0) / jobXpToNext(J.lv) * 100)), tn = pl.tool && ITEMS[pl.tool];
  let h = `<div class="qhjob ofx"><div class="ofxh"><b>${OFX_IC[k]} ${esc(JOBS[k].n)} ${J.lv}</b><small>${tn ? esc(tn.n) : '❌ ' + L2('sin herramienta', 'no tool')}</small></div><span class="dbar"><b style="width:${pct}%"></b></span>`, go = '', wp = null;
  if (!pl.power) { const own = bestOwnedTool(k), id = ofxTool(k, 1); h += `<p class="ofxl no">🔒 ${esc(own ? L2(`Tienes ${ofxN(own)} en la mochila: equípala para empezar.`, `You have ${ofxN(own)} in the bag: equip it to start.`) : L2(`Te falta ${ofxN(id)}: te la da gratis la Anciana Mira.`, `You need ${ofxN(id)}: Old Mira gives it for free.`))}</p>`;
    go = own ? `<button class="btn sm gold" data-ofxeq="${own}">${L2('Equipar', 'Equip')} ${esc(ITEMS[own].n)}</button>` : `<button class="btn sm gold" data-ofxtool="${id}">➜ ${esc(ITEMS[id].n)}</button>`; }
  else if (pl.now) { h += `<p class="ofxl ok">✅ ${L2('Puedes ahora: ', 'You can now: ')}<b>${esc(ofxNowName(pl))}</b> <small>${esc(ofxWhere(pl.now))}</small></p>`; go = `<button class="btn sm gold" data-qhwp="${k}">➜ ${L2('Llévame', 'Take me')}</button>`; }
  else h += `<p class="ofxl no">🔒 ${L2('Nada a tu alcance en este mapa.', 'Nothing you can use on this map.')}</p>`;
  if (pl.away) h += `<p class="ofxl ok">⭐ ${L2('Mejor: ', 'Better: ')}<b>${esc(ofxResName(k, pl.away))}</b> <small>${esc(ofxMapN(OFX_AWAY[pl.away]))}</small></p>`, go += `<button class="btn sm" data-ofxaway="${k}|${pl.away}">⭐ ${esc(ofxResName(k, pl.away))}</button>`;
  if (pl.top) { (Q3.pezWp = pl.top); h += `<p class="ofxl ok">⭐ ${L2('Mejor: ', 'Better: ')}<b>${esc(pl.top.t)}</b> <small>${esc(pl.top.m === 'world' ? (regionAt(pl.top.loc[0], pl.top.loc[1]) || {}).n || '' : ofxMapN(pl.top.m))}</small></p>`; go += `<button class="btn sm" data-ofxpez="1">⭐ ${esc(pl.top.t.split(', ')[0])}</button>`; }
  if (pl.power && pl.next) { const N = ofxNeed(k, pl.next), a = [];
    a.push(N.lvOk ? `<span class="q3ok">✔ ${esc(JOBS[k].n)} ${N.need}</span>` : `<span class="q3no">✖ ${esc(JOBS[k].n)} ${N.need} (${L2('tienes ', 'you have ')}${N.lv})</span>`);
    const id = ofxTool(k, Math.max(1, N.nt)); if (id) a.push(N.toolOk ? `<span class="q3ok">✔ ${esc(tn ? tn.n : ITEMS[id].n)}</span>` : `<span class="q3no">✖ ${esc(ITEMS[id].n)}</span>`);
    h += `<p class="ofxl">🔒 ${L2('Después: ', 'Next: ')}<b>${esc(ofxResName(k, pl.next))}</b><br><small>${a.join(' · ')}</small>${N.toolOk ? '' : `<br><small>${esc(ofxToolHow(id))}</small>`}</p>`;
    if (!N.toolOk && ofxToolWp(id)) go += `<button class="btn sm" data-ofxtool="${id}">➜ ${esc(ITEMS[id].n)}</button>`; if (N.need > cap) { const M_ = ocMaster(k); h += `<p class="ofxl"><small>⭐ ${esc(ocMasteryLine(k))}</small></p>`; if (M_ && M_.wp) { (Q3.mastWp = Q3.mastWp || {})[k] = M_.wp; go += `<button class="btn sm" data-q3mast="${k}">⭐ ${L2('Maestría', 'Mastery')}</button>`; } } }
  return h + `<div class="row">${go}<button class="btn sm" data-qhg="${k}">🔍 ${L2('Más', 'More')}</button></div></div>`; }
hookAround('q3JobRow', (next, k) => OFX_JOBS.includes(k) ? ofxCard(k) : next(k));
// armadura: una línea por pieza y los materiales sumados una sola vez, cada uno con su sitio
hookAround('q3ArmorHTML', () => { const P = G.P, need = {}, rows = []; let gold = 0, ready = 0, done = 0; Q3.matWp = {};
  for (const [slot, nm] of Q3_SLOTS) { const r = q3BestRecipe(slot); if (!r) continue; const I = ITEMS[r.out], E = P.equip && P.equip[slot] && ITEMS[P.equip[slot].id];
    if (E && q3Score(E) >= q3Score(I)) { done++; rows.push(`<span class="q3ok">✔ ${esc(E.n)}</span>`); continue; }
    if (countItem(r.out) > 0) { rows.push(`<span class="q3ok">🎒 ${esc(I.n)}: ${L2('equípala', 'equip it')}</span>`); continue; }
    const jl = r.jlv && jobLv('herreria') < r.jlv ? ` (⚒ ${L2('Herrería nivel ', 'Smithing level ')}${r.jlv})` : '', ok = (r.mats || []).every(([id, n]) => countItem(id) >= n) && P.gold >= (r.gold || 0) && !jl; if (ok) ready++; gold += r.gold || 0;
    for (const [id, n] of r.mats || []) need[id] = (need[id] || 0) + n; rows.push(`<span class="${ok ? 'q3ok' : 'q3no'}">${ok ? '⚒' : '✖'} ${esc(I.n)}${jl}</span>`); }
  if (!rows.length) return ''; if (done === rows.length) return `<div class="gsrc q3arm"><span><b>🛡 ${L2('Tu armadura', 'Your armour')}</b><br><small>✅ ${L2('Llevas la mejor armadura de la Herrería para tu nivel.', 'You wear the best Forge armour for your level.')}</small></span></div>`;
  let h = `<div class="gsrc q3arm"><span><b>🛡 ${L2('Tu armadura', 'Your armour')}</b><p class="ofxl"><small>${rows.join(' · ')}</small></p>`; const ids = Object.keys(need), miss = ids.filter(id => countItem(id) < need[id]);
  if (ready) h += `<p class="ofxl ok">✅ ${L2('Ya puedes forjar: ', 'Ready to forge: ')}<b>${ready}</b></p>`;
  if (miss.length) { h += `<p class="ofxl">${L2('Para todo te falta:', 'For everything you still need:')}</p>`; for (const id of miss) { let s = null; try { const L = itemSources(id) || []; s = L.find(q => q[1] && q[1].loc && !/🔒/.test(q[0])) || L.find(q => q[1] && q[1].loc) || L[0]; } catch (e) { errOnce('ofx src', e); }
      const w = s && s[1] && s[1].loc ? s[1] : null; if (w) Q3.matWp[id] = Object.assign({ m: 'world' }, w); h += `<div class="ofxm"><small><b>${esc(gName(id))}</b> ${countItem(id)}/${need[id]}<br>${esc(s ? s[0] : L2('mira la Lupa', 'see the Magnifier'))}</small>${w ? `<button class="btn sm" data-q3mat="${id}">➜ ${L2('Llévame', 'Take me')}</button>` : ''}</div>`; } }
  if (P.gold < gold) h += `<p class="ofxl no">💰 ${fmt(P.gold)}/${fmt(gold)}</p>`;
  return h + `<div class="row"><button class="btn sm ${ready || !miss.length ? 'gold' : ''}" data-q3forge="1">➜ ${L2('Llévame a la Herrería', 'Take me to the Forge')}</button></div></span></div>`; });
hookAfter('qhOpen', () => { const M = $('#modal'); if (!M) return; M.querySelectorAll('[data-ofxtool]').forEach(b => b.onclick = () => { const id = b.dataset.ofxtool; let w = ofxToolWp(id); if (id.endsWith('1')) { const p = npcWorldPos('mira'); if (p) w = { loc: [Math.floor(p[0]), Math.floor(p[1]) + 1], m: 'world', t: NPCS.mira.n }; } if (w) { closeModal(); setWp(w); } });
  M.querySelectorAll('[data-ofxaway]').forEach(b => b.onclick = () => { const [k, t] = b.dataset.ofxaway.split('|'), m = OFX_AWAY[t], Q = G.maps[m], n = Q && Q.objs && ofxNearest(Q, k, +t, true); closeModal(); setWp({ loc: n ? n.loc : [1, 1], m, t: ofxResName(k, +t), j: k, o: n && n.o, q: n ? 0 : +t }); });
  M.querySelectorAll('[data-ofxpez]').forEach(b => b.onclick = () => { const w = Q3.pezWp; closeModal(); if (w) setWp({ loc: w.loc, m: w.m, q: w.q, j: 'pesca', t: L2('Orilla para pescar: ', 'Fishing shore: ') + w.t }); });
  M.querySelectorAll('[data-ofxeq]').forEach(b => b.onclick = () => { equipTool(b.dataset.ofxeq); closeModal(); qhOpen(); }); });
{ const st = document.createElement('style'); st.textContent = '.ofx .ofxh{display:flex;justify-content:space-between;align-items:baseline;gap:.5em}.ofx .ofxh b{font-size:1.1em}.ofxl{margin:.3em 0}.ofxl.ok{color:#a8f0a0}.ofxl.no{color:#ffb08a}.ofxl small{color:#e8dcc0}.ofxm{display:flex;justify-content:space-between;align-items:center;gap:.5em;margin:.3em 0;padding-top:.3em;border-top:1px solid rgba(220,180,110,.2)}.ofxm .btn{flex:none}'; document.head.appendChild(st); }
if (typeof GSIS !== 'undefined') GSIS.unshift(['oficios857', '🪓 ' + L2('Oficios: qué puedes usar y qué te falta', 'Jobs: what you can use and what you need'), () => [
  L2('▦ Atajos › ¿Qué hago ahora? › Oficios: ✅ lo que puedes talar, picar o pescar ahora y a cuántos pasos está; 🔒 lo que viene después, con el nivel de oficio y la herramienta que pide.', '▦ Shortcuts › What do I do now? › Jobs: ✅ what you can chop, mine or fish now and how many steps away it is; 🔒 what comes next, with the job level and tool it needs.'),
  L2('➜ Llévame solo te lleva a sitios que puedes usar. Al llegar, una flechita dorada marca el árbol o la veta.', '➜ Take me only leads to places you can use. When you arrive, a small golden arrow marks the tree or vein.'),
  L2('Los cerezos, los árboles secos y los de adorno de los pueblos no dan madera: el juego te lo dice y te señala el más cercano que sí.', 'Cherry trees, dead trees and town decorations give no wood: the game tells you and points to the nearest one that does.')], () => null]);
