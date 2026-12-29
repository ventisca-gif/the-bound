// ============================================================
// 8.68 (Ventisca) · PARTE VI «El borde de lo pintado» (nivel 400-500) y la base de las partes VI y VII.
// Textos: H68T (…_v868a_hilos_data.js, generado por tools/dev/historia/gen.py en los 7 idiomas). Canon: docs/LORE.md reglas 34-38.
//  · Nudos (H6P): puntos con acción que solo salen mientras su misión está activa; al tocarlos se ve una visión ilustrada (CN_SC).
//  · Lienya abre el paso a los tres desiertos (P.cbRet) y acompaña dentro.
//  · Escenas: h6Luego(f) espera a que no haya diálogo, menú, otra escena ni pelea y la pone con h6Cine (se para el tiempo y se puede saltar).
// ============================================================
const H6 = { cola: [], ent: {}, ly: null, w: 0 };
const h6T = k => H68T[k], h6L = k => { const o = []; for (let i = 1; H68T[k + i]; i++) o.push(H68T[k + i]); return o; };
const h6D = id => !!(G.P && G.P.quests && G.P.quests.done[id]), h6A = id => !!(G.P && G.P.quests && G.P.quests.active[id]);
// ---------- misiones ----------
// [id, da, nivel, previa, entrega, objetivos]
const H6Q = [], H6_CIT = { cb_momia: ['ln_desierto', 1], cb_oni: ['jp_osore', 1], cb_calaca: ['mx_desierto', 0] };
const h6F = (f, k, m, x, y) => ({ t: 'flag', f, txt: h6T(k), loc: [x, y], hm: m }), h6B = (b, m, x, y) => Object.assign({ t: 'boss', b }, m ? { loc: [x, y], hm: m } : {});
const h6K = m => { const [z, i] = H6_CIT[m]; return { t: 'kill', m, n: 12, loc: CB[z].zones[i].c, hm: z }; };
function h6Mision(id, giver, lv, pre, turnin, obj, rew) { const i = H6Q.length; H6Q.push(id);
  q(id, { n: h6T(id + '.n'), main: 1, giver, lv, pre, turnin, desc: h6T(id + '.d'), obj, rew: Object.assign({ xp: 7000000 + i * 800000, gold: 650000 + i * 100000 }, rew || {}), offer: h6L(id + '.o'), prog: [h6T(id + '.p')], done: h6L(id + '.f') });
  const N = NPCS[giver]; (N.quests = N.quests || []).push(id); STORY_QUESTS.push(QUESTS[id]); }
const H6_BOSS = [175, 60];
h6Mision('bp1', 'pintora_mael', 400, 'tsp5', 'lienya', [h6F('bp_lny', 'bp1.k', 'sin_pintar', TSP_ZONES.find(z => z.k === 'blanco').c[0] + 3, TSP_ZONES.find(z => z.k === 'blanco').c[1] - 9)]);
h6Mision('bp2', 'lienya', 404, 'bp1', 'lienya', [h6B('castellano_obsidiana')]);
h6Mision('bp3', 'lienya', 410, 'bp2', 'lienya', [h6F('bp3_1', 'bp3.k1', 'ln_desierto', 46, 60), h6F('bp3_2', 'bp3.k2', 'ln_desierto', 104, 52), h6F('bp3_3', 'bp3.k3', 'ln_desierto', 138, 82), h6K('cb_momia')]);
h6Mision('bp4', 'lienya', 440, 'bp3', 'lienya', [h6B('cb_dunas', 'ln_desierto', ...H6_BOSS)]);
h6Mision('bp5', 'lienya', 454, 'bp4', 'lienya', [h6B('reina_cristal')]);
h6Mision('bp6', 'lienya', 455, 'bp5', 'lienya', [h6F('bp6_1', 'bp6.k1', 'jp_osore', 46, 78), h6F('bp6_2', 'bp6.k2', 'jp_osore', 100, 54), h6F('bp6_3', 'bp6.k3', 'jp_osore', 140, 80), h6K('cb_oni')]);
h6Mision('bp7', 'lienya', 460, 'bp6', 'lienya', [h6B('cb_onirey', 'jp_osore', ...H6_BOSS)]);
h6Mision('bp8', 'lienya', 480, 'bp7', 'lienya', [h6F('bp8_1', 'bp8.k1', 'mx_desierto', 42, 62), h6F('bp8_2', 'bp8.k2', 'mx_desierto', 98, 54), h6F('bp8_3', 'bp8.k3', 'mx_desierto', 138, 82), h6K('cb_calaca')]);
h6Mision('bp9', 'lienya', 495, 'bp8', 'lienya', [h6B('cb_coatl', 'mx_desierto', ...H6_BOSS)]);
h6Mision('bp10', 'lienya', 500, 'bp9', undefined, [{ t: 'talk', npc: 'tj_ovidia' }]);
// ---------- nudos: bandera → [misión, mapa, x, y, dibujo, visión] ----------
const H6P = {};
const h6Punto = (f, id, m, x, y, art, txt, sc) => { H6P[f] = { f, q: id, m, x, y, art, txt, sc, p: null }; };
for (const [id, m, art] of [['bp3', 'ln_desierto', 'nudo'], ['bp6', 'jp_osore', 'torre'], ['bp8', 'mx_desierto', 'altar']]) for (let i = 1; i <= 3; i++) { const o = QUESTS[id].obj[i - 1]; h6Punto(`${id}_${i}`, id, m, o.loc[0], o.loc[1], art, `${id}.s${i}`, `h6_${id}_${i}`); }
// 0 = no sale, 1 = pendiente (brilla), 2 = hecho (queda en el mapa)
function h6Est(f) { const P = G.P, o = H6P[f]; if (!P || !o) return 0; if (P.quests.done[o.q]) return 2; const A = P.quests.active[o.q]; if (!A) return 0; const i = QUESTS[o.q].obj.findIndex(b => b.f === f); return (A.p[i] || 0) >= 1 ? 2 : 1; }
// la casilla libre más cercana, con sitio delante para ponerse
function h6Libre(M, x, y) { const ok = (a, b) => { const i = tileAt(M, a, b); return i >= 0 && !blockedFor(M, a, b, M.lvl[i]) && !SOLID_T[M.ter[i]] && M.ter[i] !== T.WATER && M.ter[i] !== T.DEEP && !(M.objAt[i] >= 0); };
  for (let r = 0; r < 26; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.max(Math.abs(i), Math.abs(j)) === r && ok(x + i, y + j) && ok(x + i, y + j + 1) && ok(x + i - 1, y + j) && ok(x + i + 1, y + j)) return [x + i, y + j]; return [x, y]; }
const h6Mapa = m => G.map && (m === 'world' ? G.map.isWorld : G.map.id === m);
V33_TICKS.push(dt => { const P = G.P, M = G.map; if (!P || !M || !P.quests || svOn()) return; H6.w -= dt || 0.016; if (H6.w > 0) return; H6.w = 0.4;
  if (h6A('bp1') && lny().st >= 2 && !(P.quests.active.bp1.p[0] >= 1)) { questEvent('flag', { f: 'bp_lny' }); markDirty(true); }
  for (const f in H6P) { const o = H6P[f], s = h6Mapa(o.m) ? h6Est(f) : 0; let e = H6.ent[f]; if (e && !G.ents.includes(e)) e = H6.ent[f] = null; if (!s) { if (e) { e.remove = true; H6.ent[f] = null; } continue; }
    if (!o.p || o.pM !== M) { o.p = h6Libre(M, o.x, o.y); o.pM = M; const ob = QUESTS[o.q].obj.find(b => b.f === f); if (ob) ob.loc = [o.p[0], o.p[1]]; }
    const k = 'h6' + o.art + (s - 1); if (!e) { e = H6.ent[f] = { type: 'rs7f', fk: k, x: o.p[0] * 16 + 8, y: o.p[1] * 16 + 14, map: M.isWorld ? 'world' : M.id, noShadow: 1, rs7f: 1, h6: f }; G.ents.push(e); } e.fk = k; e.h6s = s; } });
const h6Brilla = () => { if (H6.gl) return H6.gl; const c = mkCanvas(96, 96), g = c.getContext('2d'); for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const d = Math.hypot(x - 23.5, y - 23.5) / 24; if (d >= 1) continue; const a = Math.round((1 - d) * 5 + ((x + y) % 2 ? 0.35 : -0.35)) / 5 * 0.34; if (a > 0) { g.fillStyle = `rgba(190,235,255,${a.toFixed(3)})`; g.fillRect(x * 2, y * 2, 2, 2); } } return (H6.gl = c); };
WORLD_DRAW.push((cx, cy) => { if (OPT.on) return; for (const f in H6.ent) { const e = H6.ent[f]; if (!e || e.h6s !== 1 || !h6Mapa(e.map)) continue; const x = e.x - cx, y = e.y - cy; if (x < -40 || y < -40 || x > VW + 40 || y > VH + 60) continue; const op = ctx.globalCompositeOperation, k = 1 + Math.sin(G.t * 2.4) * 0.08; ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(h6Brilla(), Math.round(x - 24 * k), Math.round(y - 12 - 24 * k), 48 * k, 48 * k); ctx.globalCompositeOperation = op;
    if (Math.random() < 0.06) part(e.x + (Math.random() - 0.5) * 18, e.y - 8, { vz: 16, g: -5, life: 1.3, c: Math.random() < 0.5 ? '#c8f0ff' : '#ffffff' }); } });
hookAround('interactTarget', (next, ...a) => { const P = G.P; if (!P || P.dead || XCN.on || CINE.on) return next(...a); let b = null, d = 32; for (const f in H6.ent) { const e = H6.ent[f]; if (!e || e.h6s !== 1 || !h6Mapa(e.map)) continue; const r = Math.hypot(P.x - e.x, (P.y - e.y) * 1.1); if (r < d) { d = r; b = e; } } if (!b) return next(...a);
  const o = H6P[b.h6]; return { kind: 'xact', label: h6T('ui.toca') + ': ' + QUESTS[o.q].obj.find(x => x.f === o.f).txt, icon: 'eye', o: { xact: 'h6_toca', f: o.f, px: b.x, py: b.y } }; });
XACT.h6_toca = [o => h6T('ui.toca'), 'eye', o => { const p = H6P[o.f], P = G.P; if (!p || h6Est(o.f) !== 1 || CINE.on) return; P.dir = dirFromVec(o.px - P.x, o.py - P.y); setAnim(P, 'gather'); sfx('quest'); burst(o.px, o.py - 10, 18, { sp: 40, up: 50, g: -10, life: 1, c: ['#c8f0ff', '#ffffff', '#8ad0ff'] });
  h6Marca(o.f); h6Vision(p); }];
function h6Marca(f) { questEvent('flag', { f }); markDirty(true); }
function h6Vision(p) { const L = h6L(p.txt), n = QUESTS[p.q].obj.find(x => x.f === p.f).txt; cinePlay(L.map((txt, i) => ({ s: p.sc, txt, title: i ? '' : n, h: i })), () => { const P = G.P; if (P) P.ifr = Math.max(P.ifr || 0, 1.5); }); }
// el reproductor pasa (x, t, k, ch): estas escenas necesitan saber qué frase va
{ const F = {}; globalThis.h6Sc = (id, f) => { F[id] = f; CN_SC[id] = (x, t, k) => { const s = CINE.list[CINE.i] || {}; f(x, t, k, s.h | 0); }; }; }
// ---------- escenas en cola ----------
function h6Luego(f, espera) { H6.cola.push([f, G.t + (espera || 0.6)]); }
V33_TICKS.push(() => { const c = H6.cola[0], P = G.P; if (!c || !P || G.t < c[1] || P.dead || G.paused || G.fading || G.fade > 0.05 || XCN.on || CINE.on || SCENE || !$('#dialog').hidden || !$('#modal').hidden || !$('#panel').hidden) return; H6.cola.shift(); try { c[0](); } catch (e) { errOnce('h6', e); } });
hookAfter('startGame', () => { H6.cola.length = 0; for (const f in H6.ent) H6.ent[f] = null; for (const f in H6P) H6P[f].pM = null; H6.ly = null; });
// escena de la historia: si te trasladas a mitad se cierra sola (con su final: premios y pistas)
function h6Cine(steps, done) { if (XCN.on) { if (done) done(); return; } H6.cine = 1; xmCine(steps, () => { H6.cine = 0; if (done) done(); }); }
hookAfter('setMap', () => { if (H6.cine && XCN.on) { try { xcSkip(); } catch (e) { errOnce('h6cine', e); } H6.cine = 0; if (XCN.on) xcEnd(); } });
const h6Say = (id, k) => ({ say: id, tx: h6T(k) }), h6Nar = k => ({ say: null, n: '', tx: h6T(k) });
// ---------- Lienya: abre el paso y acompaña ----------
const H6_DES = [['ln_desierto', ['bp3', 'bp4']], ['jp_osore', ['bp6', 'bp7']], ['mx_desierto', ['bp8', 'bp9']]];
function h6Paso(id) { const P = G.P, D = CB[id]; closeDialog(); sfx('cast'); const M = makeCombat(id); if (!CB[P.map]) { const sp = P.map === 'sin_pintar'; P.cbRet = { m: 'sin_pintar', x: sp ? P.x : (TSP_GATE[0] + 5) * 16 + 8, y: sp ? P.y : (TSP_GATE[1] - 1) * 16 + 8 }; }
  transition(() => { P.inside = M.id; setMap(M, 12 * 16 + 8, 72 * 16, 'right'); banner(D.n, L2('Nivel ', 'Level ') + D.zones[0].lv[0] + ' - ' + BOSSES[D.boss.id].lv); markDirty(true); }); }
DLG_HOOKS.push((npc, opts) => { if (npc.id !== 'lienya' || npc.noTalk || !G.P || lny().st < 2 || !h6D('bp2')) return; const fin = h6D('bp10') || h6D('bp9');
  for (const [id, qs] of H6_DES.slice().reverse()) if (id !== G.P.map && (fin || qs.some(k => h6A(k) || h6D(k) || canOffer(k)))) opts.unshift({ label: '👁 ' + h6T('go.ask') + ': ' + CB[id].n, icon: ['eye', '#c8f0ff'], fn: () => { typeText(h6T('go.txt'), () => setTimeout(() => { if (!$('#dialog').hidden) h6Paso(id); }, 700)); } }); });
{ const _s = XACT.cb_salir[2]; XACT.cb_salir[2] = function (o) { const P = G.P, R = P.cbRet; if (!R || R.m !== 'sin_pintar') return _s.apply(this, arguments); const M = makeSinPintar(); transition(() => { P.inside = M.id; setMap(M, R.x, R.y, 'down'); }); }; }
const h6Va = m => { const d = H6_DES.find(x => x[0] === m), i = d ? 0 : -1; if (i < 0) return false; const a = ['bp3', 'bp4', 'bp5', 'bp6', 'bp7', 'bp8', 'bp9', 'bp10'], ini = a.indexOf(d[1][0]); return h6D('bp2') && !h6D('bp10') && (h6A(d[1][0]) || h6D(d[1][0]) || (ini === 0 || h6D(a[ini - 1]))); };
V33_TICKS.push(dt => { const P = G.P, M = G.map; if (!P || !M || svOn()) return; let e = H6.ly; if (e && (e.remove || !G.ents.includes(e))) e = H6.ly = null;
  if (!M.cbt || !CB[M.id] || !h6Va(M.id)) { if (e) { e.remove = true; H6.ly = null; } return; }
  if (!e || e.map !== M.id) { if (e) e.remove = true; e = H6.ly = spawnNPC('lienya', P.x - 34, P.y + 6, M.id, { face: 'down' }); if (e) e.h6c = 1; return; }
  if (XCN.on || G.paused || SCENE) return; const dx = P.x - e.x, dy = P.y - e.y, d = Math.hypot(dx, dy); if (d > 300) { e.x = P.x - DIRV[P.dir][0] * 40; e.y = P.y - DIRV[P.dir][1] * 40; e.anim = 'idle'; return; }
  if (d > (e.h6m ? 42 : 66)) { e.h6m = 1; npcStep(e, P.x, P.y, d > 130 ? 150 : 84, Math.min(0.05, dt || 0.016)); e.anim = 'walk'; e.af = Math.floor(G.t * 6) % 4; } else if (e.h6m) { e.h6m = 0; e.anim = 'idle'; e.af = 0; } });
{ const D = Object.getOwnPropertyDescriptor(NPCS.lienya, 'lines'); Object.defineProperty(NPCS.lienya, 'lines', { configurable: true, get() { const L = D.get.call(this); return H6.ly && G.P && CB[G.P.map] ? [h6T('lny.1'), h6T('lny.2'), h6T('lny.3')] : L; } }); }
// bp10: el pincel de Lienya (al aceptar) · la escena funciona donde esté ella
hookAfter('acceptQuest', (r, id) => { if (id === 'bp10') h6Luego(() => { const e = G.ents.find(x => x.id === 'lienya' && !x.remove && x.map === G.map.id) || null, n = NPCS.lienya.n, L = k => ({ say: e, n, tx: h6T(k) }); h6Cine([h6Nar('bp10.s1'), L('bp10.s2'), { say: 'P', tx: '', ask: [[h6T('bp10.a1'), [L('bp10.b1')]], [h6T('bp10.a2'), [L('bp10.b2')]]] }, { fn: () => { if (e) burst(e.x, e.y - 16, 24, { sp: 30, up: 60, g: -14, life: 1.4, c: ['#ffe98a', '#ffffff', '#c8f0ff'] }); } }, h6Nar('bp10.s3')]); }, 0.4); });
// ---------- guía: adónde ir ----------
const H6_NPC = { lienya: () => H6.ly && G.map && H6.ly.map === G.map.id ? [G.map.id, H6.ly.x / 16, H6.ly.y / 16] : ['sin_pintar', TSP_GATE[0] + 6, TSP_GATE[1] - 2], pintora_mael: () => ['sin_pintar', TSP_GATE[0] + 3, TSP_GATE[1] - 2], tejedora_ultima: () => ['cielo', SKY_ISLES[3].c[0], SKY_ISLES[3].c[1] + 3] };
// desde el mapa en que estás, el siguiente punto hacia [mapa, x, y]
function h6Ruta(m, x, y) { const c = curMapId(); if (c === m) return [x, y]; if (CB[c]) return [10, 71]; if (c === 'tj_reves') return RV.sal; if (c === 'world' && (m === 'sin_pintar' || CB[m])) return TSP_WPOS.gate; if (c === 'world' && m === 'tj_reves') return RV.costura; if (c === 'sin_pintar') return CB[m] ? [TSP_GATE[0] + 6, TSP_GATE[1] - 2] : TSP_GATE; return storyMapWaypoint({ x, y, m: m === 'sin_pintar' || m === 'tj_reves' || CB[m] ? 'world' : m }); }
// el cálculo se guarda un cuarto de segundo: lo piden la flecha, el cartel y el mapa en cada fotograma
function h6Meta() { const P = G.P, k = (P && P.track) + curMapId(); if (H6.mk === k && G.t >= H6.mt && G.t < H6.mt + 0.25) return H6.mv; H6.mk = k; H6.mt = G.t; return (H6.mv = h6Meta0()); }
function h6Meta0() { const P = G.P, id = P && P.track; if (!id || !H6Q.includes(id) || !P.quests.active[id]) return undefined; const Q = QUESTS[id]; let n = null, o = null; if (questReady(id)) n = turnInNpc(Q); else { o = Q.obj.find((x, i) => objCount(Q, i) < (x.n || 1)); if (!o) return null; if (o.t === 'talk') n = o.npc; else if (o.hn) n = o.hn; }
  let a; if (n) a = H6_NPC[n] ? H6_NPC[n]() : (w => w ? ['world', w[0], w[1]] : null)(npcWorldPos(n)); else if (o.hm) a = [o.hm, o.loc[0], o.loc[1]]; else if (o.t === 'kill' && o.fam) { const c = nearestCampOf(o.m, o.fam); a = c ? ['world', c.x, c.y] : null; } else if (o.t === 'boss') { const b = G.world.bosses.find(x => x.id === o.b); a = b ? ['world', b.x, b.y] : null; }
  const loc = a && h6Ruta(...a); return loc ? { loc, label: n ? NPCS[n].n : o.txt || '' } : null; }
hookAround('trackedTarget', next => { const t = h6Meta(); return t === undefined ? next() : t; });
hookAfter('drawGuide', (r, cx, cy) => { const P = G.P, M = G.map; if (!M || M.isWorld || !P || P.wp || P.dead || G.fade > 0.05 || XCN.on) return; const t = h6Meta(); if (t && t.loc && Math.hypot(t.loc[0] * 16 - P.x, t.loc[1] * 16 - P.y) > 96) drawWpArrow(cx, cy, t.loc); });
hookAfter('npcWorldPos', (r, id) => { if (id === 'lienya' && !r && G.map && G.map.isWorld) return TSP_WPOS.gate; });
hookAfter('storyNpcPoint', (r, id) => { if (r) return; if (id === 'lienya') return { m: 'sin_pintar', loc: [TSP_GATE[0] + 6, TSP_GATE[1] - 2] }; });
hookAfter('storyMapWaypoint', (r, wp) => { if (!r && wp && wp.m === 'sin_pintar' && curMapId() === 'world') return TSP_WPOS.gate; });
// ---------- dibujos de los puntos (HD, se pintan una vez) ----------
const h6Hilo = (g, r, pts, a, b) => { for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0))); for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n; r(x, y, 2, 2, (k + i) % 5 < 2 ? b : a); } } };
const h6Ovillo = (g, r, el, x, y, R, C) => { el(x, y, R, R, C[0]); el(x - 1, y - 1, R - 1, R - 1, C[1]); for (let k = -2; k <= 2; k++) for (let a = -1.3; a < 1.3; a += 0.09) { const X = Math.round(x + Math.sin(a) * R * 0.86 + k * R * 0.2), Y = Math.round(y + Math.cos(a) * R * 0.8 * (k % 2 ? 1 : -1) * 0.55); if ((X - x) ** 2 + (Y - y) ** 2 < R * R * 0.86) r(X, Y, 1, 2, k % 2 ? C[2] : C[0]); } el(x - R * 0.35, y - R * 0.4, Math.max(1, Math.round(R * 0.2)), 1, C[3]); };
const H6_GRIS = ['#3e4660', '#7a86a8', '#b4c0dc', '#ffffff'];
const h6Flor = (r, el, x, y, c, l) => { r(x, y, 2, 10, '#3a7a3a'); r(x - 3, y + 5, 3, 2, '#5aa04a'); for (const [a, b] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) el(x + 1 + a, y + b, 3, 3, c); el(x + 1, y, 2, 2, l); };
Object.assign(RS7_ART, {
  h6nudo0: [30, 26, 15, 22, (g, r, el) => { el(30, 44, 26, 5, 'rgba(0,0,0,.22)'); h6Hilo(g, r, [[4, 42], [14, 36], [24, 40], [38, 34], [54, 42]], '#8a96b8', '#dce6fa'); h6Ovillo(g, r, el, 30, 26, 15, H6_GRIS); h6Hilo(g, r, [[18, 14], [12, 6], [22, 4], [26, 13]], '#8a96b8', '#ffffff'); el(30, 42, 22, 4, '#c8a868'); el(30, 41, 18, 2, '#e4c890'); }],
  h6nudo1: [30, 26, 15, 22, (g, r, el) => { el(30, 44, 24, 4, 'rgba(0,0,0,.2)'); el(30, 42, 22, 4, '#c8a868'); el(30, 41, 18, 2, '#e4c890'); h6Flor(r, el, 16, 26, '#f0e050', '#fff8c0'); h6Flor(r, el, 30, 18, '#ffd23a', '#fff4b0'); h6Flor(r, el, 43, 28, '#f0a0d0', '#fff0fa'); h6Flor(r, el, 36, 31, '#ffffff', '#ffe060'); }],
  h6torre0: [30, 36, 15, 32, (g, r, el) => { el(30, 64, 24, 4, 'rgba(0,0,0,.28)'); for (const [y, w, h] of [[58, 20, 7], [46, 15, 6], [36, 12, 5]]) { el(30, y, w, h, '#4a4c5a'); el(29, y - 1, w - 1, h - 1, '#7c8090'); el(27, y - 3, Math.round(w * 0.6), 2, '#a8acbc'); } h6Hilo(g, r, [[48, 62], [42, 50], [16, 46], [18, 38], [44, 34], [40, 24], [30, 20]], '#8a96b8', '#ffffff'); el(50, 63, 6, 4, '#4a4c5a'); el(49, 62, 5, 3, '#8c90a0'); }],
  h6torre1: [30, 44, 15, 40, (g, r, el) => { el(30, 80, 24, 4, 'rgba(0,0,0,.28)'); for (const [y, w, h] of [[74, 20, 7], [62, 15, 6], [52, 12, 5], [43, 9, 4], [36, 6, 3]]) { el(30, y, w, h, '#4a4c5a'); el(29, y - 1, w - 1, h - 1, '#8a8ea0'); el(27, y - 3, Math.round(w * 0.6), 2, '#c0c4d2'); } r(48, 44, 2, 36, '#a87a4a'); const cols = ['#ff5a6a', '#ffd23a', '#5ab8ff', '#7ae08a']; for (let k = 0; k < 4; k++) { const a = k * 1.571 + 0.4; el(49 + Math.cos(a) * 6, 40 + Math.sin(a) * 6, 5, 5, cols[k]); } el(49, 40, 2, 2, '#ffffff'); el(30, 28, 3, 4, '#ffe9a0'); el(30, 27, 1, 2, '#ffffff'); }],
  h6altar0: [40, 34, 20, 30, (g, r, el) => { el(40, 61, 36, 5, 'rgba(0,0,0,.25)'); r(10, 38, 60, 20, '#5a3a28'); r(12, 38, 56, 3, '#a87648'); r(12, 41, 56, 15, '#7a4e30'); for (let x = 20; x < 66; x += 12) r(x, 42, 1, 14, '#5a3a28'); r(20, 24, 40, 14, '#6a4430'); r(20, 24, 40, 3, '#b88454'); h6Hilo(g, r, [[8, 56], [20, 34], [40, 20], [60, 34], [74, 54]], '#8a96b8', '#ffffff'); r(37, 12, 6, 12, '#e8e0d0'); r(37, 12, 2, 12, '#ffffff'); }],
  h6altar1: [48, 46, 24, 42, (g, r, el) => { el(48, 85, 42, 5, 'rgba(0,0,0,.25)'); r(12, 58, 72, 24, '#7a1e4a'); r(12, 58, 72, 4, '#e0508a'); for (let x = 12; x < 84; x += 8) { el(x + 4, 63, 4, 3, '#ffd23a'); } for (let x = 18; x < 80; x += 15) { el(x + 3, 73, 4, 4, '#f8f0e0'); r(x + 1, 72, 2, 2, '#3a1020'); r(x + 4, 72, 2, 2, '#3a1020'); r(x + 1, 76, 5, 1, '#3a1020'); }
    r(26, 40, 44, 18, '#a02e64'); r(26, 40, 44, 3, '#ff7ab0'); for (let k = 0; k < 26; k++) { const a = Math.PI + k / 25 * Math.PI, x = 48 + Math.cos(a) * 36, y = 44 + Math.sin(a) * 34; el(x, y, 4, 4, k % 2 ? '#ff8a1a' : '#ffb02a'); el(x - 1, y - 1, 1, 1, '#ffe08a'); } r(40, 22, 16, 18, '#c89a3a'); r(42, 24, 12, 14, '#2a3a5a'); el(48, 30, 3, 3, '#e8d0b0'); r(44, 34, 8, 4, '#5a7aa0');
    for (const [x, y] of [[20, 48], [74, 48], [33, 32], [62, 32]]) { r(x, y, 4, 10, '#fff4e0'); el(x + 2, y - 3, 2, 3, '#ffb03a'); el(x + 2, y - 2, 1, 1, '#ffffff'); } }],
  h6estaca0: [26, 36, 13, 33, (g, r, el) => { el(26, 66, 18, 4, 'rgba(0,0,0,.25)'); r(22, 14, 8, 52, '#6a4426'); r(22, 14, 3, 52, '#a87848'); r(20, 10, 12, 6, '#c8343a'); r(20, 10, 12, 2, '#ff7a6a'); for (let y = 24; y < 62; y += 8) r(22, y, 8, 2, '#f4ead0'); h6Hilo(g, r, [[30, 20], [40, 30], [44, 46], [48, 64]], '#8a5a2a', '#e8c080'); el(12, 58, 7, 5, '#7a4a30'); r(4, 40, 18, 12, '#e8d8b0'); r(4, 40, 18, 2, '#fff8e0'); for (let y = 44; y < 51; y += 3) r(7, y, 12, 1, '#6a5a40'); r(12, 52, 2, 14, '#6a4426'); }],
});
RS7_ART.h6estaca1 = RS7_ART.h6estaca0;
