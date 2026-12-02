// ================= 7.17: VIDA EN EL MUNDO =================
// Ocho ideas que Sergio pidió todas juntas:
//  1. Huellas en nieve, arena y barro: tú, los monstruos, los NPC, los cazadores con IA y los demás jugadores. Se borran solas.
//  2. Bandadas de pájaros que se van volando si te acercas o peleas, y vuelven después.
//  3. Peces que saltan del agua con salpicadura; donde saltan es buen sitio para pescar (pican antes).
//  4. Sacudir árboles frutales (manzano, limonero, naranjo, platanera) con ⚔: animación nueva 'shake' del héroe para
//     todas las estructuras, ropa y armaduras (es una pose del motor: heroPose), caen frutas y el árbol se recarga.
//  5. Fogatas de noche junto a los caminos con viajeros: siéntate (más regeneración) y te cuentan un rumor que marca el
//     mapa (cofre escondido, monstruo raro o banco de peces).
//  6. Encuentros en el camino (mercader con el carro roto, niño perdido, aventurero herido): cortos, dan oro o un objeto
//     y no se repiten seguidos.
//  7. Viento visible: hojas que vuelan, pasto que se mece, árboles que se doblan; en tormenta caen ramas.
//  8. Animalitos que huyen según el bioma: conejos, ardillas, ranas en el pantano, lagartijas en el desierto, liebres blancas.
// Todo es local (no cambia el modo en línea) salvo la animación 'shake', que viaja como las demás (NET_ANIMS).
// Modo optimizado: menos huellas, pájaros y animalitos; sin hojas ni pasto que se mece.
SAVEKEYS.push('v718');
const V718 = { fp: [], fpT: new WeakMap(), flocks: [], jumps: [], spots: [], crit: [], leaves: [], streaks: [], drops: [], branches: [],
  sites: null, siteMap: null, campE: [], campAt: null, enc: null, encNext: 0, wind: 0, wdir: 1, gustT: 0, gustEnd: 0, mapId: null,
  tk: 0, nextJump: 0, nextBranch: 0, goodTip: 0, sitT: 0 };
const V718_R = (a, b) => a + Math.random() * (b - a);
function v718Opt() { return typeof OPT !== 'undefined' && OPT.on; }
function v718Ter(M, x, y) { if (!M || !M.ter) return -1; const i = tileAt(M, Math.floor(x / 16), Math.floor(y / 16)); return i < 0 ? -1 : M.ter[i]; }
function v718Hour() { return ((G.time || 0) / 60) % 24; }
function v718Day() { const h = v718Hour(); return h >= 6 && h < 19; }
function v718Night() { const h = v718Hour(); return h >= 19.5 || h < 5.5; }
const V718_OUT = new Set([T.GRASS, T.SAND, T.SNOW, T.DIRT, T.MUD, T.COBBLE, T.ASH]);
function v718Outdoor(M) { if (!M || !M.ter || M.home || M.dream || M.tower) return false; if (M.isWorld) return true; const P = G.P, t = v718Ter(M, P.x, P.y);
  return V718_OUT.has(t) || (M.lg && t === T.FLOOR && M.lg[tileAt(M, Math.floor(P.x / 16), Math.floor(P.y / 16))] === 0); }
function v718Free(M, tx, ty) { const i = tileAt(M, tx, ty); if (i < 0) return false; const t = M.ter[i]; if (t === T.WATER || t === T.DEEP || t === T.LAVA || t === T.VOID) return false;
  if (M.objAt && M.objAt[i] >= 0) return false; try { return !blockedFor(M, tx, ty, M.lvl ? M.lvl[i] : 0); } catch (e) { return false; } }
function v718Css(c, a) { return a === undefined ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a.toFixed(3)})`; }
function v718Scr(x, y, cx, cy, m = 24) { const sx = Math.round(x - cx), sy = Math.round(y - cy); return sx < -m || sy < -m || sx > VW + m || sy > VH + m ? null : [sx, sy]; }
function v718Gold(n, why) { const P = G.P; n = Math.max(1, Math.round(n)); P.gold += n; floatText(P.x, P.y - 40, '+' + fmt(n) + ' ' + L2('oro', 'gold'), '#ffd860'); sfx('coin'); if (why) toast(why + ' (+' + fmt(n) + ' ' + L2('oro', 'gold') + ')', 'quest', 2); markDirty(); }
function v718Gift() { const P = G.P, lv = P.lv || 1; const pots = ['pocion1', 'pocion2', 'pocion3', 'pocion4', 'pocion5'].filter(k => ITEMS[k] && (ITEMS[k].lv || 0) <= lv);
  const fr = ['manzana_roja', 'ig_limon', 'naranja_nieve', 'ig_platano'].filter(k => ITEMS[k]); const id = Math.random() < 0.6 && pots.length ? pots[pots.length - 1] : pick(fr.length ? fr : pots);
  if (id) giveItem(id, 1 + (Math.random() < 0.35 ? 1 : 0)); }
function v718Save() { const P = G.P; if (!P.v718 || typeof P.v718 !== 'object') P.v718 = {}; return P.v718; }

// ---------- 4. animación 'shake' del héroe (todas las estructuras, ropa, armaduras y armas: es una pose del motor) ----------
HERO_ANIMS.push('shake'); ANIMS.shake = [49, 2]; if (!NET_ANIMS.includes('shake')) NET_ANIMS.push('shake');
hookAround('heroPose', (next, dir, anim, f, L) => { if (anim !== 'shake') return next(dir, anim, f, L);
  const ps = next(dir, 'idle', 0, L); ps.noWeapon = 1; ps.wang = 0; ps.sway = 0; ps.armsUp = 0;
  if (dir === 'left' || dir === 'right') { const fw = dir === 'left' ? -1 : 1;   // agarra el tronco con las dos manos: empuja (0) y tira (1)
    ps.rax = fw * (f ? 4 : 6); ps.lax = fw * (f ? 3 : 5); ps.ray = f ? -2 : -3; ps.lay = f ? -1 : -2; ps.lean = f ? -1 : 2; ps.bob = f ? 0 : -1; ps.crouch = f ? 1 : 0; }
  else { const sh = f ? -1 : 1, hi = dir === 'up' ? -1 : 0;   // de frente y de espalda: manos juntas al tronco, lo mueve a un lado y al otro
    ps.rax = 2 + sh; ps.lax = -2 + sh; ps.ray = -3 + hi + (f ? 1 : 0); ps.lay = -3 + hi + (f ? 0 : 1); ps.lean = f ? -1 : 1; ps.bob = f ? 0 : -1; ps.crouch = f ? 1 : 0; }
  ps.eyes = f ? 'closed' : 'open'; return ps; });
// los NPC (drawHumanoid) no tenían pose de sentado: la usan los viajeros de la fogata y el aventurero herido
hookAround('poseFor', (next, dir, anim, f, L) => { if (anim !== 'sit') return next(dir, anim, f, L); const ps = next(dir, 'idle', 0, L); ps.crouch = 4; ps.sit = 1; ps.lay = 1; ps.ray = 1; ps.bob = 0; ps.noWeapon = 1; return ps; });
// en línea viaja en el estado del jugador (NET_ANIMS); los teléfonos con 7.16 lo ven quieto (ANIMS sin 'shake' → idle)

// ---------- 4. sacudir árboles frutales ----------
function v718Fruit(o) { return o && o.k === 'tree' && o.st !== 'stump' && o.st !== 'sapling' && typeof V714_FRUTA !== 'undefined' && V714_FRUTA[o.sp] && ((o.v | 0) % 4) !== 3; }
function v718Calm() { const P = G.P; if (G.t - (P.combatT || -99) < 4) return false;
  for (const m of G.ents) if (m.type === 'mob' && !m.dying && !m.ghost && m.map === P.map && dist2(m.x, m.y, P.x, P.y) < 90 * 90) return false; return true; }
function v718TreeFront() { const P = G.P, M = G.map; if (!M || !M.objAt || !M.objs) return null; const dv = DIRV[P.dir] || [0, 1], fx = P.x + dv[0] * 12, fy = P.y + dv[1] * 10 - 2;
  let best = null, bd = 30 * 30; const tx0 = Math.floor((fx - 16) / 16), tx1 = Math.floor((fx + 16) / 16), ty0 = Math.floor((fy - 14) / 16), ty1 = Math.floor((fy + 20) / 16);
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) { const i = tileAt(M, tx, ty); if (i < 0) continue; const oi = M.objAt[i]; if (oi < 0) continue; const o = M.objs[oi];
    if (!v718Fruit(o)) continue; const d = Math.min(dist2(o.px, o.py - 4, fx, fy), dist2(o.px, o.py - 4, P.x, P.y) * 1.2); if (d < bd) { bd = d; best = o; } }
  return best; }
function v718StartShake(o) { const P = G.P;
  if ((o.v718t || 0) > G.t) { toast(L2('A este árbol ya no le quedan frutas maduras. Vuelve en ', 'This tree has no ripe fruit left. Come back in ') + Math.max(1, Math.ceil((o.v718t - G.t) / 60)) + ' min.', 'info', 2); return; }
  if (P.fishing) stopFishing(); P.emote = null; P.job = { kind: 'v718shake', o, t: 0 }; P.dir = dirFromVec(o.px - P.x, o.py - 6 - P.y); setAnim(P, 'shake'); P.loopAnim = true; }
function v718ShakeTick(J, dt) { const P = G.P, o = J.o; J.t += dt; o.v718s = G.t + 0.2;
  if (Math.floor(J.t / 0.4) !== Math.floor((J.t - dt) / 0.4)) { burst(o.px + V718_R(-8, 8), o.py - 30, 4, { sp: 30, up: 10, g: 60, life: 0.9, c: ['#3a7a2a', '#5aa040', '#8ac060'] }); G.shake = Math.max(G.shake || 0, 0.4); }
  if (J.t < 1.6) return; const F = V714_FRUTA[o.sp], n = 2 + Math.floor(Math.random() * 3);
  for (let k = 0; k < n; k++) V718.drops.push({ m: G.map.id, x: o.px + V718_R(-14, 14), y: o.py + V718_R(-2, 8), z: V718_R(22, 38), vz: 0, c: F[2], c2: F[3], t: 0, land: 0, banana: o.sp === 'palma' });
  if (ITEMS[F[0]]) giveItem(F[0], n); sfx('pickup');
  if (Math.random() < 0.12) setTimeout(() => { try { v718Gold(10 + (P.lv || 1) * 2, L2('¡Entre las hojas había una moneda escondida!', 'A hidden coin fell from the leaves!')); } catch (e) { } }, 900);
  else if (Math.random() < 0.18 && G.map && v718Outdoor(G.map)) v718SpawnCrit(G.map, o.px + 6, o.py, 'ardilla', true);   // a veces salta una ardilla
  o.v718t = G.t + 240; P.job = null; setAnim(P, 'idle'); markDirty(); }

// ---------- interacciones nuevas (⚔): sacudir, sentarse en la fogata, abrir el cofre del rumor, recoger una rama ----------
hookAfter('interactTarget', r => { if (r) return; const P = G.P, M = G.map; if (!P || !M || P.dead || P.job) return;
  const fe = V718.campAt; if (fe && fe.m === M.id && dist2(fe.x, fe.y, P.x, P.y) < 30 * 30 && P.emote !== 'sit') return { kind: 'v718fire', label: L2('Sentarse', 'Sit down'), icon: 'talk' };
  const ch = (P.v718 || {}).ch; if (ch && M.isWorld && dist2(ch.x, ch.y, P.x, P.y) < 24 * 24) return { kind: 'v718chest', label: L2('Abrir', 'Open'), icon: 'coin' };
  for (const b of V718.branches) if (b.m === M.id && b.land && dist2(b.x, b.y, P.x, P.y) < 22 * 22) return { kind: 'v718branch', b, label: L2('Recoger rama', 'Pick up branch'), icon: 'herb' };
  if (!v718Calm()) return; const o = v718TreeFront(); if (o) return { kind: 'v718shake', o, label: L2('Sacudir', 'Shake'), icon: 'herb' }; });
hookBefore('doInteract', () => { const P = G.P; if (!P || P.dead || P.job || P.fishing) return; const it = interactTarget(); if (!it || typeof it.kind !== 'string' || it.kind.slice(0, 4) !== 'v718') return;
  try { if (it.kind === 'v718shake') v718StartShake(it.o); else if (it.kind === 'v718fire') { doEmote('sit'); V718.sitT = 0; toast(L2('Te sientas junto al fuego: recuperas vida y maná más rápido.', 'You sit by the fire: you recover HP and MP faster.'), 'info', 2); }
    else if (it.kind === 'v718chest') v718OpenChest(); else if (it.kind === 'v718branch') { it.b.gone = 1; giveItem('log1', 1); sfx('pickup'); } } catch (e) { errOnce('v718 acción', e); }
  return HOOK_SKIP; });
hookBefore('updateJob', dt => { const P = G.P, J = P && P.job; if (!J || typeof J.kind !== 'string' || J.kind.slice(0, 4) !== 'v718') return;
  try { if (J.kind === 'v718shake') v718ShakeTick(J, dt); else if (J.kind === 'v718fix') v718FixTick(J, dt); else P.job = null; } catch (e) { P.job = null; errOnce('v718 trabajo', e); } return HOOK_SKIP; });

// ---------- 7. viento ----------
// tormenta 1, viento de otoño 0,85, lluvia 0,4, nieve 0,25, nublado 0,12; con buen tiempo hay ráfagas suaves de vez en cuando
function v718WindTick(dt) { const w = typeof curWx === 'function' && G.map && G.map.isWorld ? curWx() : 'clear', base = { storm: 1, wind: 0.85, rain: 0.4, snow: 0.25, cloudy: 0.12 }[w] || 0;
  if (G.t > V718.gustT) { V718.gustT = G.t + V718_R(35, 80); V718.gustEnd = G.t + V718_R(5, 9); if (Math.random() < 0.3) V718.wdir = -V718.wdir; }
  const gust = G.t < V718.gustEnd ? 0.35 * Math.sin(Math.PI * (1 - (V718.gustEnd - G.t) / 9)) : 0, tgt = Math.max(base * (0.8 + 0.2 * Math.sin(G.t * 0.7)), gust);
  V718.wind += (tgt - V718.wind) * Math.min(1, dt * 0.8); }
hookAround('treeSway', (next, d) => { let w = next(d); const k = V718.wind; if (k > 0.02) w = w * (1 + k * 2.2) + V718.wdir * k * 2.2 * (0.65 + 0.35 * Math.sin(G.t * (1.6 + k) + d.px * 0.013));
  if (d.v718s > G.t) w += Math.sin(G.t * 40 + d.px) * 2.6; return w; });
// pasto que se mece: las puntas claras de las matas de 7.13 se guardan al pintar cada bloque y se mueven con el viento
hookAfter('v713Pasto', (r, M, x, cx, cy) => { if (!M || !x || !x.getImageData) return; try {
  const img = x.getImageData(0, 0, 128, 128).data, tips = [];
  for (let ty = 0; ty < 8; ty++) for (let tx = 0; tx < 8; tx++) { const gx = cx * 8 + tx, gy = cy * 8 + ty, i = tileAt(M, gx, gy); if (i < 0 || !v713IsG(M, i) || (M.solidO && M.solidO[i]) || (typeof v717Tex === 'function' && v717Tex(M, i))) continue;
    for (let k = 0; k < 2; k++) { if (v713h(gx, gy, 11 + k) > (k ? 0.22 : 0.58)) continue; const t = V713_TM[Math.floor(v713h(gx, gy, 21 + k) * V713_TM.length)], ox = tx * 16 + Math.floor(v713h(gx, gy, 31 + k) * 14) - 3, oy = ty * 16 + Math.floor(v713h(gx, gy, 41 + k) * 14) - 2;
      for (let yy = 0; yy < Math.min(4, t.length); yy++) for (let xx = 0; xx < t[yy].length; xx++) { if (t[yy][xx] !== 'L') continue; const X = ox + xx, Y = oy + yy; if (X < 0 || Y < 0 || X > 127 || Y > 127) continue;
        const q = (Y * 128 + X) * 4; tips.push(cx * 128 + X, cy * 128 + Y, img[q], img[q + 1], img[q + 2], yy); } } }
  if (!M._v718g) M._v718g = new Map(); const G2 = M._v718g; G2.set(cx + ',' + cy, tips); if (G2.size > 160) G2.delete(G2.keys().next().value);
} catch (e) { errOnce('v718 pasto', e); } });
function v718DrawGrass(M, cx, cy) { const k = V718.wind; if (k < 0.22 || !M._v718g || v718Opt()) return; const c0 = Math.floor(cx / 128), c1 = Math.floor((cx + VW) / 128), r0 = Math.floor(cy / 128), r1 = Math.floor((cy + VH) / 128);
  for (let ry = r0; ry <= r1; ry++) for (let rx = c0; rx <= c1; rx++) { const tips = M._v718g.get(rx + ',' + ry); if (!tips) continue;
    for (let i = 0; i < tips.length; i += 6) { const X = tips[i], Y = tips[i + 1], dx = Math.round(Math.sin(G.t * (3 + k * 3) + X * 0.09 + Y * 0.05) * k * 1.4 + V718.wdir * k * (1.2 - tips[i + 5] * 0.25)); if (!dx) continue;
      ctx.fillStyle = `rgb(${tips[i + 2]},${tips[i + 3]},${tips[i + 4]})`; ctx.fillRect(X + dx - cx, Y - cy, 1, 1); } } }
// hojas que vuelan y rachas de aire
function v718LeafTick(M, dt) { const k = V718.wind, max = v718Opt() ? 0 : Math.round(36 * k);
  if (V718.leaves.length < max && Math.random() < dt * 14 * k) { const t = v718Ter(M, G.P.x, G.P.y); if (t !== T.SAND && t !== T.SNOW) { const fromSide = Math.random() < 0.6;
    V718.leaves.push({ x: (fromSide ? (V718.wdir > 0 ? -6 : VW + 6) : V718_R(0, VW)) + G.cam.x, y: (fromSide ? V718_R(0, VH) : -6) + G.cam.y, z: V718_R(4, 30), t: 0, ph: Math.random() * 6, c: pick(['#5a9a3a', '#7ab048', '#c8a83a', '#d0782a', '#a8c050']) }); } }
  for (const L of V718.leaves) { L.t += dt; L.x += (V718.wdir * (34 + k * 110) + Math.sin(L.t * 3 + L.ph) * 14) * dt; L.y += (12 + Math.cos(L.t * 2.4 + L.ph) * 18) * dt; }
  V718.leaves = V718.leaves.filter(L => L.t < 9 && L.x > G.cam.x - 20 && L.x < G.cam.x + VW + 20 && L.y < G.cam.y + VH + 20);
  if (k > 0.5 && !v718Opt() && V718.streaks.length < 6 && Math.random() < dt * 3 * k) V718.streaks.push({ x: G.cam.x + (V718.wdir > 0 ? -40 : VW + 40), y: G.cam.y + V718_R(10, VH - 10), t: 0, len: V718_R(18, 40) });
  for (const s of V718.streaks) { s.t += dt; s.x += V718.wdir * 260 * dt; } V718.streaks = V718.streaks.filter(s => s.t < 2.4); }
// tormenta: caen ramas (aviso con sombra; si te dan, quitan poco y nunca matan) y se pueden recoger como leña
function v718BranchTick(M, dt) { const P = G.P;
  if (typeof curWx === 'function' && curWx() === 'storm' && M.isWorld && G.t > V718.nextBranch) { V718.nextBranch = G.t + V718_R(7, 14);
    const tx0 = Math.floor(P.x / 16), ty0 = Math.floor(P.y / 16), cand = [];
    for (let dy = -7; dy <= 7; dy++) for (let dx = -10; dx <= 10; dx++) { const i = tileAt(M, tx0 + dx, ty0 + dy); if (i < 0) continue; const oi = M.objAt[i]; if (oi < 0) continue; const o = M.objs[oi]; if (o.k === 'tree' && o.st !== 'stump' && o.st !== 'sapling') cand.push(o); }
    if (cand.length) { const o = pick(cand), near = Math.random() < 0.45, x = near ? P.x + V718_R(-10, 10) : o.px + V718_R(-14, 14), y = near ? P.y + V718_R(-4, 6) : o.py + V718_R(2, 10);
      V718.branches.push({ m: M.id, x, y, z: 60, t: 0, land: 0, a: V718_R(-0.5, 0.5) }); } }
  for (const b of V718.branches) { b.t += dt; if (!b.land && b.t > 0.75) { b.z -= 260 * dt; if (b.z <= 0) { b.z = 0; b.land = G.t; burst(b.x, b.y, 6, { sp: 40, up: 30, g: 120, life: 0.5, c: ['#6a4a2a', '#3a7a2a'] }); sfx('chop');
        if (b.m === P.map && !P.dead && dist2(b.x, b.y, P.x, P.y) < 13 * 13 && P.S) { const d = Math.max(1, Math.round(P.S.maxhp * 0.03)); P.hp = Math.max(1, P.hp - d); floatText(P.x, P.y - 34, '-' + d, '#ff8070'); G.shake = 2; toast(L2('¡Te cayó una rama encima!', 'A branch fell on you!'), 'warn', 1.5); } } } }
  V718.branches = V718.branches.filter(b => !b.gone && (!b.land || G.t - b.land < 40) && b.m === P.map); }

// ---------- 1. huellas ----------
const V718_FP = { [T.SNOW]: [[74, 96, 134], [250, 252, 255], 20], [T.SAND]: [[128, 88, 44], [244, 222, 170], 12], [T.MUD]: [[36, 24, 12], [120, 92, 58], 10] };
function v718Foot(e, M, kind) { let s = V718.fpT.get(e); if (!s) { V718.fpT.set(e, { x: e.x, y: e.y, d: 0, side: 0 }); return; }
  const dx = e.x - s.x, dy = e.y - s.y, d = Math.hypot(dx, dy); s.x = e.x; s.y = e.y; if (d > 40) { s.d = 0; return; } if (d < 0.05) return; s.d += d;
  if (s.d < (kind === 'p' ? 7 : 8)) return; s.d = 0; const C = V718_FP[v718Ter(M, e.x, e.y)]; if (!C) return; s.side ^= 1;
  const o = s.side ? 1.6 : -1.6; V718.fp.push({ m: M.id, x: e.x - dy / d * o, y: e.y + dx / d * o - 1, h: Math.abs(dx) > Math.abs(dy), k: kind, t: G.t, life: C[2], c: C[0], c2: C[1], big: e.boss ? 1 : 0 });
  const max = v718Opt() ? 90 : 260; if (V718.fp.length > max) V718.fp.splice(0, V718.fp.length - max); }
function v718FootTick(M) { const P = G.P, R2 = 340 * 340;
  if (!P.dead && !P.swim && !P.riding && !(P.dashT > 0)) v718Foot(P, M, 'h');
  for (const e of G.ents) { if (e.map !== M.id || e.dead || e.dying || e.remove || e.swim || dist2(e.x, e.y, P.x, P.y) > R2) continue;
    if (e.type === 'mob') { if (e.fly || (e.def && (e.def.fly || e.def.float)) || e.ghost && e.state === 'ghost' && false) continue; v718Foot(e, M, e.hum ? 'h' : 'p'); }
    else if (e.type === 'npc' || e.type === 'kid' || e.aih) v718Foot(e, M, 'h'); }
  if (G.remote) for (const r of G.remote.values()) if (r.map === M.id && dist2(r.x, r.y, P.x, P.y) < R2) v718Foot(r, M, 'h');
  if (typeof HUNT !== 'undefined' && HUNT && HUNT.allies) for (const a of HUNT.allies) if (!a.remove && a.map === M.id) v718Foot(a, M, 'h'); }
function v718DrawFeet(M, cx, cy) { if (!V718.fp.length) return; const now = G.t; let cut = 0;
  for (const f of V718.fp) { const a = 1 - (now - f.t) / f.life; if (a <= 0) { cut++; continue; } if (f.m !== M.id) continue; const s = v718Scr(f.x, f.y, cx, cy, 4); if (!s) continue; const [x, y] = s, al = Math.min(0.8, a * 1.1);
    ctx.fillStyle = v718Css(f.c, al);
    if (f.k === 'h') { if (f.h) ctx.fillRect(x - 1, y, 3, 2); else ctx.fillRect(x, y - 1, 2, 3); ctx.fillStyle = v718Css(f.c2, al * 0.6); if (f.h) ctx.fillRect(x - 1, y + 2, 3, 1); else ctx.fillRect(x, y + 2, 2, 1); }
    else { const b = f.big ? 2 : 1; ctx.fillRect(x, y, 1 + b, 1 + b); ctx.fillRect(x - 1 - b, y - 1 - b, b, b); ctx.fillRect(x + 1 + b, y - 1 - b, b, b); ctx.fillRect(x, y - 2 - b, b, b); } }
  if (cut > 20) V718.fp = V718.fp.filter(f => now - f.t < f.life); }

// ---------- 2. pájaros ----------
const V718_BIRD = { snow: [[232, 238, 244], [150, 160, 176]], sand: [[168, 124, 82], [104, 74, 42]], city: [[138, 142, 154], [88, 92, 106]], grass: [[138, 100, 64], [74, 48, 32]], crow: [[44, 44, 52], [20, 20, 26]] };
function v718FlockTick(M, dt) { const P = G.P, max = v718Opt() ? 1 : 2, day = v718Day();
  if (day && V718.tk % 60 === 7 && V718.flocks.filter(f => f.m === M.id).length < max) {
    for (let k = 0; k < 8; k++) { const a = Math.random() * Math.PI * 2, r = V718_R(120, 230), x = P.x + Math.cos(a) * r, y = P.y + Math.sin(a) * r * 0.7, tx = Math.floor(x / 16), ty = Math.floor(y / 16);
      if (!v718Free(M, tx, ty)) continue; const t = v718Ter(M, x, y), kind = t === T.SNOW ? 'snow' : t === T.SAND ? 'sand' : t === T.COBBLE ? 'city' : 'grass', n = 4 + Math.floor(Math.random() * 4), B = [];
      for (let j = 0; j < n; j++) { const crow = kind === 'grass' && Math.random() < 0.15; B.push({ ox: V718_R(-14, 14), oy: V718_R(-8, 8), x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, ph: Math.random() * 6, c: V718_BIRD[crow ? 'crow' : kind], f: Math.random() < 0.5 ? -1 : 1, hop: 0, st: 'g' }); }
      for (const b of B) { b.x = x + b.ox; b.y = y + b.oy; }
      V718.flocks.push({ m: M.id, x, y, st: 'g', t: 0, B }); break; } }
  for (const F of V718.flocks) { if (F.m !== M.id) continue; const dP = Math.hypot(P.x - F.x, P.y - F.y);
    if (F.st === 'g') { let scare = dP < 54 || (G.t - (P.combatT || -99) < 1.5 && dP < 120);
      if (!scare) for (const e of G.ents) if ((e.type === 'mob' || e.type === 'npc') && e.map === M.id && !e.dying && e.anim === 'walk' && Math.abs(e.x - F.x) < 40 && Math.abs(e.y - F.y) < 30) { scare = true; break; }
      if (!scare && G.remote) for (const r of G.remote.values()) if (r.map === M.id && Math.abs(r.x - F.x) < 44 && Math.abs(r.y - F.y) < 34) { scare = true; break; }
      if (scare || !day) { F.st = 'f'; F.t = 0; for (const b of F.B) { const ax = b.x - P.x, ay = b.y - P.y, al = Math.hypot(ax, ay) || 1; b.st = 'f'; b.vx = ax / al * V718_R(60, 100) + V718_R(-20, 20); b.vy = ay / al * V718_R(30, 60) - 20; b.vz = V718_R(70, 110); b.f = b.vx < 0 ? -1 : 1; } }
      else for (const b of F.B) { b.ph += dt; if (b.hop > 0) { b.hop -= dt; b.z = Math.sin((1 - b.hop / 0.25) * Math.PI) * 2; } else { b.z = 0; if (Math.random() < dt * 0.6) { b.hop = 0.25; b.x += V718_R(-3, 3); b.y += V718_R(-2, 2); if (Math.random() < 0.3) b.f = -b.f; } } } }
    else if (F.st === 'f') { F.t += dt; for (const b of F.B) { b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.vz = Math.max(30, b.vz - 30 * dt); }
      if (F.t > 3.5) { F.st = 'gone'; F.t = G.t + V718_R(18, 32); } }
    else if (F.st === 'gone') { if (G.t > F.t && dP > 110 && day) { F.st = 'b'; F.t = 0; const s = V718.wdir; for (const b of F.B) { b.sx = F.x + b.ox + s * V718_R(-180, -120); b.sy = F.y + b.oy - 30; b.z = 120; b.st = 'b'; b.f = s; } } }
    else if (F.st === 'b') { F.t += dt; const k = Math.min(1, F.t / 2.6), e = 1 - (1 - k) * (1 - k);
      for (const b of F.B) { b.x = b.sx + (F.x + b.ox - b.sx) * e; b.y = b.sy + (F.y + b.oy - b.sy) * e; b.z = 120 * (1 - e); }
      if (k >= 1) { F.st = 'g'; for (const b of F.B) { b.z = 0; b.st = 'g'; } } } }
  V718.flocks = V718.flocks.filter(F => F.m === M.id && Math.hypot(P.x - F.x, P.y - F.y) < 520 && !(F.st === 'gone' && !day)); }
function v718DrawBird(b, cx, cy, fly) { const s = v718Scr(b.x, b.y - b.z, cx, cy, 8); if (!s) return; const [x, y] = s, C = b.c;
  if (!fly) { const pk = Math.sin(b.ph * 5) > 0.6; ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(x - 1, Math.round(b.y - cy) + 1, 4, 1);
    ctx.fillStyle = v718Css(C[1]); ctx.fillRect(x - 2, y - 3, 5, 3); ctx.fillStyle = v718Css(C[0]); ctx.fillRect(x - 1, y - 4, 3, 2); ctx.fillRect(b.f > 0 ? x - 3 : x + 3, y - 3, 1, 1); const hx = b.f > 0 ? x + 2 : x - 3;
    ctx.fillRect(hx, y - (pk ? 3 : 5), 2, 2); ctx.fillStyle = '#141414'; ctx.fillRect(b.f > 0 ? hx + 1 : hx, y - (pk ? 3 : 5), 1, 1); ctx.fillStyle = '#e0a030'; ctx.fillRect(b.f > 0 ? hx + 2 : hx - 1, y - (pk ? 2 : 4), 1, 1); return; }
  const up = Math.sin(G.t * 22 + b.ph) > 0; ctx.fillStyle = v718Css(C[1]); ctx.fillRect(x - 1, y, 3, 2); ctx.fillStyle = v718Css(C[0]);
  if (up) { ctx.fillRect(x - 3, y - 1, 2, 1); ctx.fillRect(x - 4, y - 2, 1, 1); ctx.fillRect(x + 2, y - 1, 2, 1); ctx.fillRect(x + 4, y - 2, 1, 1); } else { ctx.fillRect(x - 3, y + 1, 2, 1); ctx.fillRect(x - 4, y + 2, 1, 1); ctx.fillRect(x + 2, y + 1, 2, 1); ctx.fillRect(x + 4, y + 2, 1, 1); }
  if (b.z < 70) { ctx.fillStyle = `rgba(0,0,0,${(0.18 * (1 - b.z / 70)).toFixed(3)})`; ctx.fillRect(x, Math.round(b.y - cy) + 1, 3, 1); } }

// ---------- 3. peces que saltan ----------
function v718Water(M, tx, ty) { const i = tileAt(M, tx, ty); return i >= 0 && (M.ter[i] === T.WATER || M.ter[i] === T.DEEP); }
function v718JumpTick(M, dt) { const P = G.P;
  if (G.t > V718.nextJump) { V718.nextJump = G.t + (v718Opt() ? V718_R(5, 9) : V718_R(2, 4.5)); const cx = G.cam.x, cy = G.cam.y, fs = (P.v718 || {}).fs;
    let spot = null; const banco = []; // los bancos de peces (fijos en cada mapa) y el del rumor saltan más
    for (let k = 0; k < 14 && !spot; k++) { const tx = Math.floor((cx + V718_R(10, VW - 10)) / 16), ty = Math.floor((cy + V718_R(10, VH - 10)) / 16);
      if (!v718Water(M, tx, ty) || !v718Water(M, tx + 1, ty) || !v718Water(M, tx - 1, ty) || !v718Water(M, tx, ty + 1)) continue;
      if (v713h(tx >> 2, ty >> 2, 97) < 0.22 || (fs && M.isWorld && Math.abs(fs.x - tx) < 5 && Math.abs(fs.y - ty) < 5)) spot = [tx, ty]; else banco.push([tx, ty]); }
    if (!spot && banco.length && Math.random() < 0.35) spot = banco[0];
    if (spot) { const x = spot[0] * 16 + V718_R(3, 13), y = spot[1] * 16 + V718_R(3, 13); V718.jumps.push({ m: M.id, x, y, t: 0, dur: 0.75, h: V718_R(12, 20), d: Math.random() < 0.5 ? -1 : 1, c: pick([[200, 212, 224], [232, 150, 72], [150, 184, 200], [220, 196, 120]]) });
      V718.spots.push({ m: M.id, x, y, t: G.t }); if (V718.spots.length > 8) V718.spots.shift(); } }
  for (const J of V718.jumps) { const t0 = J.t; J.t += dt; if (t0 === 0 || (t0 < J.dur && J.t >= J.dur)) { const sx = J.x + (J.t >= J.dur ? J.d * 12 : 0); burst(sx, J.y, 6, { sp: 26, up: 34, g: 120, life: 0.5, c: ['#ffffff', '#cfe8ff'] }); } }
  V718.jumps = V718.jumps.filter(J => J.t < J.dur + 0.9 && J.m === M.id); }
function v718DrawJumps(M, cx, cy) { for (const J of V718.jumps) { if (J.m !== M.id) continue;
    for (const [rx, t] of [[J.x, J.t], [J.x + J.d * 12, J.t - J.dur]]) { if (t < 0 || t > 0.9) continue; const s = v718Scr(rx, J.y, cx, cy); if (!s) continue; const r = 2 + t * 9;
      ctx.strokeStyle = `rgba(235,248,255,${(0.75 * (1 - t / 0.9)).toFixed(3)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(s[0] + 0.5, s[1] + 0.5, r, r * 0.42, 0, 0, Math.PI * 2); ctx.stroke(); }
    if (J.t < J.dur) { const k = J.t / J.dur, x = J.x + J.d * 12 * k, y = J.y - Math.sin(k * Math.PI) * J.h, s = v718Scr(x, y, cx, cy); if (!s) continue; const up = k < 0.5, d = J.d;
      ctx.fillStyle = v718Css(J.c); ctx.fillRect(s[0] - 2, s[1] + (up ? 0 : -1), 4, 2); ctx.fillStyle = v718Css(J.c.map(v => v * 0.7)); ctx.fillRect(s[0] - 2 * d - (d > 0 ? 1 : -1) * 1, s[1] + (up ? 1 : -2), 1, 2);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(s[0] + (d > 0 ? 1 : -2), s[1] + (up ? -1 : 0), 1, 1); } } }
// pescar donde acaban de saltar (o en el banco del rumor) hace que piquen antes
hookAfter('startFishing', (r, tx, ty) => { const P = G.P, F = P && P.fishing; if (!F || !F.bob) return; const fs = (P.v718 || {}).fs;
  const hot = V718.spots.some(s => s.m === P.map && G.t - s.t < 25 && dist2(s.x, s.y, F.bob.x, F.bob.y) < 44 * 44), rum = fs && P.map === 'world' && Math.abs(fs.x - tx) < 5 && Math.abs(fs.y - ty) < 5;
  if (!hot && !rum) return; F.t *= rum ? 0.35 : 0.5; if (G.t > V718.goodTip) { V718.goodTip = G.t + 60; toast(rum ? L2('¡El banco de peces del rumor! Pican enseguida.', 'The fish school from the rumour! They bite right away.') : L2('¡Buen sitio! Aquí saltaban peces: picarán antes.', 'Good spot! Fish were jumping here: they will bite sooner.'), 'info', 2); } });

// ---------- 8. animalitos que huyen ----------
const V718_CRIT = {
  conejo: { c: [[150, 128, 104], [108, 88, 70], [244, 240, 232]], hop: 1, spd: 120 }, liebre: { c: [[236, 240, 246], [184, 192, 206], [255, 255, 255]], hop: 1, spd: 130 },
  ardilla: { c: [[196, 112, 52], [140, 74, 32], [240, 200, 150]], hop: 0, spd: 110 }, rana: { c: [[96, 168, 64], [56, 112, 40], [220, 236, 120]], hop: 1, spd: 90 },
  lagartija: { c: [[184, 160, 96], [124, 104, 60], [60, 50, 30]], hop: 0, spd: 150 } };
function v718CritKind(M, x, y) { const t = v718Ter(M, x, y); if (t === T.SNOW) return 'liebre'; if (t === T.SAND) return 'lagartija'; if (t === T.MUD) return 'rana';
  if (t === T.GRASS || (M.lg && t === T.FLOOR)) { const tx = Math.floor(x / 16), ty = Math.floor(y / 16); if (v718Water(M, tx + 2, ty) || v718Water(M, tx - 2, ty) || v718Water(M, tx, ty + 2)) return 'rana'; return Math.random() < 0.4 ? 'ardilla' : 'conejo'; }
  return null; }
function v718SpawnCrit(M, x, y, k, flee) { const e = { m: M.id, k, x, y, z: 0, f: Math.random() < 0.5 ? -1 : 1, st: flee ? 'run' : 'idle', t: 0, a: 1, vx: 0, vy: 0, hop: 0, ph: Math.random() * 6 };
  if (flee) { e.vx = (Math.random() < 0.5 ? -1 : 1) * V718_CRIT[k].spd; e.vy = V718_R(-20, 20); e.f = e.vx < 0 ? -1 : 1; } V718.crit.push(e); return e; }
function v718CritTick(M, dt) { const P = G.P, max = v718Opt() ? 2 : 5;
  if (V718.tk % 45 === 13 && V718.crit.filter(c => c.m === M.id).length < max) for (let k = 0; k < 6; k++) { const a = Math.random() * Math.PI * 2, r = V718_R(110, 220), x = P.x + Math.cos(a) * r, y = P.y + Math.sin(a) * r * 0.7;
    if (!v718Free(M, Math.floor(x / 16), Math.floor(y / 16))) continue; const kind = v718CritKind(M, x, y); if (!kind) continue; if (kind === 'rana' && !v718Day() && Math.random() < 0.5) continue; v718SpawnCrit(M, x, y, kind); break; }
  for (const c of V718.crit) { if (c.m !== M.id) continue; const D = V718_CRIT[c.k]; c.t += dt; c.ph += dt;
    if (c.st === 'idle') { let thr = Math.hypot(P.x - c.x, P.y - c.y) < 52 ? P : null;
      if (!thr && G.remote) for (const r of G.remote.values()) if (r.map === M.id && Math.hypot(r.x - c.x, r.y - c.y) < 44) { thr = r; break; }
      if (!thr) for (const e of G.ents) if (e.type === 'mob' && e.map === M.id && !e.dying && Math.abs(e.x - c.x) < 36 && Math.abs(e.y - c.y) < 28) { thr = e; break; }
      if (thr) { const ax = c.x - thr.x, ay = c.y - thr.y, al = Math.hypot(ax, ay) || 1; c.st = 'run'; c.t = 0; c.vx = ax / al * D.spd; c.vy = ay / al * D.spd * 0.7; c.f = c.vx < 0 ? -1 : 1; }
      else if (c.hop > 0) { c.hop -= dt; const k = 1 - c.hop / 0.3; c.x += c.vx * dt; c.y += c.vy * dt; c.z = D.hop ? Math.sin(k * Math.PI) * 3 : 0; }
      else { c.z = 0; if (Math.random() < dt * 0.5) { c.hop = 0.3; c.vx = V718_R(-14, 14); c.vy = V718_R(-8, 8); c.f = c.vx < 0 ? -1 : 1; } } }
    else { const nx = c.x + c.vx * dt, ny = c.y + c.vy * dt; if (v718Free(M, Math.floor(nx / 16), Math.floor(ny / 16)) || c.t < 0.2) { c.x = nx; c.y = ny; } else { c.vy = -c.vy; c.vx *= 0.6; }
      c.z = D.hop ? Math.abs(Math.sin(c.t * 14)) * 3 : 0; if (c.t > 1.1) c.a = Math.max(0, 1 - (c.t - 1.1) / 0.5); } }
  V718.crit = V718.crit.filter(c => c.m === M.id && c.a > 0 && Math.hypot(P.x - c.x, P.y - c.y) < 400); }
function v718DrawCrit(M, cx, cy) { for (const c of V718.crit) { if (c.m !== M.id) continue; const s = v718Scr(c.x, c.y, cx, cy, 10); if (!s) continue; const [x0, gy] = s, y = gy - Math.round(c.z), C = V718_CRIT[c.k].c, f = c.f;
    ctx.globalAlpha = c.a; ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(x0 - 3, gy, 6, 1);
    const R = (dx, dy, w, h, col) => { ctx.fillStyle = v718Css(col); ctx.fillRect(f > 0 ? x0 + dx : x0 - dx - w + 1, y + dy, w, h); }, run = c.st === 'run' && Math.floor(c.t * 12) % 2;
    if (c.k === 'conejo' || c.k === 'liebre') { R(-3, -4, 5, 3, C[0]); R(-3, -2, 5, 1, C[1]); R(1, -6, 3, 3, C[0]); R(1, -9, 1, 3, C[1]); R(2, -9, 1, 3, C[0]); R(3, -5, 1, 1, [30, 24, 20]); R(-4, -4, 1, 1, C[2]); if (run) R(-3, -1, 2, 1, C[1]); }
    else if (c.k === 'ardilla') { R(-2, -4, 4, 3, C[0]); R(2, -6, 2, 2, C[0]); R(3, -6, 1, 1, [30, 20, 14]); R(-5, -8, 2, 5, C[1]); R(-4, -9, 2, 2, C[1]); R(-1, -3, 2, 1, C[2]); if (run) R(-2, -1, 1, 1, C[1]); }
    else if (c.k === 'rana') { R(-2, -3, 5, 2, C[0]); R(-2, -1, 5, 1, C[1]); R(-1, -4, 1, 1, C[2]); R(2, -4, 1, 1, C[2]); R(2, -4, 1, 1, [20, 30, 10]); if (c.z > 1) { R(-3, -1, 1, 2, C[1]); R(3, -1, 1, 2, C[1]); } }
    else { R(-4, -2, 7, 1, C[0]); R(-7, -1, 3, 1, C[1]); R(3, -3, 2, 2, C[0]); R(4, -3, 1, 1, C[2]); R(run ? -3 : -2, -1, 1, 1, C[1]); R(run ? 1 : 2, -1, 1, 1, C[1]); }
    ctx.globalAlpha = 1; } }

// ---------- 5. fogatas de noche junto a los caminos ----------
const V718_VIA = [['v718_c0', 'f', L2('Ines la Peregrina', 'Ines the Pilgrim'), ['#3a5a2a', '#4e7438', '#64904a', '#7aac5e', '#94c474'], 'long', 'castano'],
  ['v718_c1', 'm', L2('Tobías el Arriero', 'Tobias the Drover'), ['#5a3a1a', '#764e26', '#926434', '#ae7c46', '#c8985e'], 'short', 'negro'],
  ['v718_c2', 'f', L2('Mara la Cartógrafa', 'Mara the Mapmaker'), ['#2a3a5a', '#3a5078', '#4e6a98', '#6a88b8', '#8aa8d4'], 'long', 'rubio'],
  ['v718_c3', 'm', L2('Bruno el Cazador', 'Bruno the Hunter'), ['#3a2a1a', '#4e3a26', '#644e34', '#7c6446', '#967e5e'], 'short', 'castano'],
  ['v718_c4', 'f', L2('Lía la Juglar', 'Lia the Minstrel'), ['#5a1a3a', '#782a50', '#983a68', '#b85284', '#d070a0'], 'long', 'rojo'],
  ['v718_c5', 'm', L2('Anselmo el Pescador', 'Anselmo the Fisher'), ['#1a3a4a', '#265064', '#346a80', '#46849c', '#5ea0b8'], 'short', 'blanco']];
const V718_LINES = [L2('Las noches en el camino son largas. Siéntate, que el fuego alcanza para todos.', 'Nights on the road are long. Sit down, there is fire for everyone.'),
  L2('Dicen que los viajeros que comparten fuego nunca se pierden.', 'They say travellers who share a fire never get lost.'),
  L2('Mañana sigo hacia la próxima aldea. ¿Y tú, adónde vas?', 'Tomorrow I head to the next village. And you, where to?'),
  L2('Escucha... ¿oyes a los grillos? Así se sabe que no hay monstruos cerca.', 'Listen... hear the crickets? That is how you know no monsters are near.')];
for (const [id, g, n, col, hs, hair] of V718_VIA) NPCS[id] = { n, title: L2('Viajero junto al fuego', 'Traveller by the fire'), sit: 1, look: LK({ g, hairStyle: hs, hair: HAIRS[hair] || HAIRS.castano, outfit: g === 'f' ? 'dress' : 'tunic', main: P5(col) }), lines: V718_LINES };
function v718Sites(M) { if (V718.siteMap === M.id && V718.sites) return V718.sites; V718.siteMap = M.id; V718.sites = []; if (!M.isWorld || !M.roadPaths) return V718.sites;
  const S = V718.sites, XY = q => Array.isArray(q) ? q : [q % M.w, Math.floor(q / M.w)], far = (x, y) => S.every(s => Math.abs(s.x - x) + Math.abs(s.y - y) > 40);
  for (const p of M.roadPaths) for (let k = 20; k < p.length - 10; k += 23) { const [rx, ry] = XY(p[k]), nx = XY(p[Math.min(p.length - 1, k + 1)]), dx = nx[0] - rx, dy = nx[1] - ry;
    for (const side of [1, -1]) { const tx = rx + (dy ? 2 * side : 0), ty = ry + (dx ? 2 * side : 0), i = tileAt(M, tx, ty); if (i < 0 || (M.flags[i] & (2 | 8)) || !v718Free(M, tx, ty) || !v718Free(M, tx - 1, ty) || !v718Free(M, tx + 1, ty)) continue;
      if (!far(tx, ty)) continue; S.push({ x: tx, y: ty, L: M.lvl ? M.lvl[i] : 0, i: S.length }); break; } }
  return S; }
function v718CampTick(M, dt) { const P = G.P, night = v718Night();
  if (V718.campAt && (V718.campAt.m !== M.id || !night || dist2(V718.campAt.x, V718.campAt.y, P.x, P.y) > 720 * 720)) v718CampOff();
  if (!V718.campAt && night && M.isWorld && V718.tk % 30 === 3) { const S = v718Sites(M); let best = null, bd = 520 * 520;
    for (const s of S) { const x = s.x * 16 + 8, y = s.y * 16 + 8, d = dist2(x, y, P.x, P.y); if (d < bd && d > 150 * 150) { bd = d; best = s; } }
    if (best) { const x = best.x * 16 + 8, y = best.y * 16 + 8, ids = [V718_VIA[best.i % 6][0], V718_VIA[(best.i + 3) % 6][0]];
      V718.campAt = { m: M.id, x, y, i: best.i };
      ids.forEach((id, j) => { const e = spawnNPC(id, x + (j ? 18 : -18), y + 1, M.id, { face: j ? 'left' : 'right', wander: 0, L: best.L }); if (e) { e.scene = 1; e.v718camp = 1; setAnim(e, 'sit'); e.loopAnim = false; V718.campE.push(e); } }); } }
  const C = V718.campAt; if (!C) return;
  if (Math.random() < dt * 6) part(C.x + V718_R(-2, 2), C.y - 4, { vz: V718_R(18, 34), vx: V718_R(-4, 4) + V718.wdir * V718.wind * 10, life: V718_R(0.5, 1), c: pick(['#ffd060', '#ff9030', '#ffe8a0']), s: 1 });
  for (const e of V718.campE) { if (e.anim !== 'sit') setAnim(e, 'sit'); e.af = 0; }
  // sentado junto al fuego: más regeneración y, una vez por noche, un rumor
  if (P.emote === 'sit' && dist2(C.x, C.y, P.x, P.y) < 40 * 40 && P.S) { P.hp = Math.min(P.S.maxhp, P.hp + P.S.maxhp * 0.05 * dt); P.mp = Math.min(P.S.maxmp, P.mp + P.S.maxmp * 0.05 * dt);
    V718.sitT += dt; if (Math.floor(V718.sitT / 1.2) !== Math.floor((V718.sitT - dt) / 1.2)) floatText(P.x, P.y - 36, '+', '#80ff9a');
    const S = v718Save(), key = (typeof calDay === 'function' ? calDay() : 0) - (v718Hour() < 12 ? 1 : 0);
    if (V718.sitT > 3 && S.rn !== key) { S.rn = key; v718Rumor(C); } } else V718.sitT = 0; }
function v718CampOff() { for (const e of V718.campE) e.remove = true; G.ents = G.ents.filter(e => !e.v718camp); V718.campE = []; V718.campAt = null; }
hookAfter('collectLights', (L, M, cx, cy) => { const C = V718.campAt; if (!Array.isArray(L) || !C || !M || C.m !== M.id) return; L.push({ x: C.x, y: C.y - 4, r: 56 + Math.sin(G.t * 9) * 3, c: 'rgba(255,170,70,0.85)' }); });
function v718DrawFire(cx, cy) { const C = V718.campAt; if (!C || !G.map || C.m !== G.map.id) return; const s = v718Scr(C.x, C.y, cx, cy, 30); if (!s) return; const [x, y] = s;
  ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(x + 0.5, y + 1.5, 9, 3.5, 0, 0, Math.PI * 2); ctx.fill();
  for (const [dx, dy] of [[-8, 0], [-6, -2], [6, -2], [8, 0], [-5, 2], [5, 2], [0, 3], [0, -3]]) { ctx.fillStyle = '#6a6a72'; ctx.fillRect(x + dx - 1, y + dy - 1, 3, 2); ctx.fillStyle = '#9a9aa2'; ctx.fillRect(x + dx - 1, y + dy - 1, 2, 1); }
  ctx.fillStyle = '#5a3a1e'; ctx.fillRect(x - 5, y - 1, 10, 2); ctx.fillStyle = '#7a5230'; ctx.fillRect(x - 4, y - 2, 3, 3); ctx.fillRect(x + 1, y - 2, 3, 3);
  const fl = G.t * 10; for (let k = 0; k < 5; k++) { const h = 4 + Math.round(3 * Math.abs(Math.sin(fl + k * 1.7))), fx = x - 3 + k + (k > 2 ? 1 : 0) + Math.round(V718.wdir * V718.wind);
    ctx.fillStyle = '#ff7a1a'; ctx.fillRect(fx, y - 2 - h, 1, h); ctx.fillStyle = '#ffc040'; ctx.fillRect(fx, y - 2 - Math.max(1, h - 2), 1, Math.max(1, h - 2)); if (k % 2) { ctx.fillStyle = '#fff0b0'; ctx.fillRect(fx, y - 3, 1, 2); } } }
// rumores: cofre escondido, monstruo raro o banco de peces (marcan el mapa con la flecha guía)
function v718RoadPoint(M, minD, maxD) { const P = G.P, ptx = P.x / 16, pty = P.y / 16, C = []; if (!M.roadPaths) return null;
  for (const p of M.roadPaths) for (let k = 0; k < p.length; k += 5) { const q = Array.isArray(p[k]) ? p[k] : [p[k] % M.w, Math.floor(p[k] / M.w)], d = Math.hypot(q[0] - ptx, q[1] - pty); if (d >= minD && d <= maxD) C.push(q); }
  return C.length ? pick(C) : null; }
function v718Rumor(C) { const M = G.map, P = G.P, S = v718Save(), opts = ['ch', 'el', 'fs'].sort(() => Math.random() - 0.5), who = pick(V718.campE.filter(e => !e.remove)) || null, nm = who ? who.def.n : L2('Un viajero', 'A traveller');
  for (const k of opts) {
    if (k === 'ch' && !S.ch) { const rp = v718RoadPoint(M, 30, 80); if (!rp) continue; let spot = null;
      for (let r = 2; r <= 4 && !spot; r++) for (const [dx, dy] of [[r, 0], [-r, 0], [0, r], [0, -r], [r, r], [-r, -r]]) { const tx = rp[0] + dx, ty = rp[1] + dy, i = tileAt(M, tx, ty); if (i >= 0 && !(M.flags[i] & 2) && v718Free(M, tx, ty)) { spot = [tx, ty]; break; } }
      if (!spot) continue; S.ch = { x: spot[0] * 16 + 8, y: spot[1] * 16 + 8 }; P.wp = { x: spot[0] + 0.5, y: spot[1] + 0.5, t: L2('Cofre del rumor', 'Rumoured chest'), m: 'world' };
      v718Say(nm, L2('Te cuento un secreto: un viajero enterró un cofre junto al camino. Te lo marqué en el mapa.', 'Let me tell you a secret: a traveller buried a chest by the road. I marked it on your map.')); markDirty(); return; }
    if (k === 'el' && !S.el && M.camps && M.camps.length) { const ptx = P.x / 16, pty = P.y / 16; let best = null, bs = 1e9;
      for (const c of M.camps) { const d = Math.hypot(c.x - ptx, c.y - pty); if (d < 25 || d > 120 || c.lv > (P.lv || 1) + 8) continue; const sc = Math.abs(c.lv - (P.lv || 1)) * 3 + d * 0.1; if (sc < bs) { bs = sc; best = c; } }
      if (!best || !MOBS[best.mob]) continue; S.el = { x: best.x, y: best.y, mob: best.mob, lv: best.lv }; P.wp = { x: best.x, y: best.y, t: L2('Monstruo del rumor', 'Rumoured monster'), m: 'world' };
      v718Say(nm, L2('Cerca de aquí ronda un ' + MOBS[best.mob].n + ' enorme, más fuerte de lo normal. Si lo vences, llevará buen botín. Te lo marqué.', 'A huge ' + MOBS[best.mob].n + ' prowls nearby, stronger than normal. Beat it and it will carry good loot. I marked it.')); markDirty(); return; }
    if (k === 'fs' && !S.fs) { const rp = v718RoadPoint(M, 20, 90); if (!rp) continue; let w = null;
      for (let r = 1; r <= 6 && !w; r++) for (let dy = -r; dy <= r && !w; dy++) for (let dx = -r; dx <= r; dx++) if (v718Water(M, rp[0] + dx, rp[1] + dy) && v718Water(M, rp[0] + dx + 1, rp[1] + dy)) { w = [rp[0] + dx, rp[1] + dy]; break; }
      if (!w) continue; S.fs = { x: w[0], y: w[1], d: (typeof calDay === 'function' ? calDay() : 0) + 2 }; P.wp = { x: w[0] + 0.5, y: w[1] + 0.5, t: L2('Banco de peces', 'Fish school'), m: 'world' };
      v718Say(nm, L2('¿Pescas? Conozco un sitio donde los peces saltan solos. Ahí pican enseguida. Te lo marqué.', 'Do you fish? I know a spot where fish jump on their own. They bite right away there. I marked it.')); markDirty(); return; } }
  v718Say(nm, pick([L2('Hoy no tengo rumores, pero el fuego calienta igual.', 'No rumours today, but the fire is just as warm.'), L2('Ya te conté todo lo que sé. ¡Ve a buscarlo!', 'I told you everything I know. Go find it!')])); }
function v718Say(n, s) { toast('🔥 ' + n + ': «' + s + '»', 'quest', 4); sfx('talk'); }
function v718OpenChest() { const P = G.P, S = v718Save(); if (!S.ch) return; const ch = S.ch; S.ch = null;   // primero se borra: no se puede cobrar dos veces
  if (P.wp && Math.abs(P.wp.x * 16 - ch.x) < 20 && Math.abs(P.wp.y * 16 - ch.y) < 20) P.wp = null;
  burst(ch.x, ch.y - 6, 14, { sp: 50, up: 60, g: 140, life: 0.8, c: ['#ffd860', '#fff0a0', '#c89030'] }); v718Gold(80 + (P.lv || 1) * 10, L2('¡Encontraste el cofre del rumor!', 'You found the rumoured chest!')); if (typeof v719Mem === 'function') v719Mem('cofre'); v718Gift(); v718Gift(); }
function v718DrawChest(cx, cy) { const ch = ((G.P && G.P.v718) || {}).ch; if (!ch || !G.map || !G.map.isWorld) return; const s = v718Scr(ch.x, ch.y, cx, cy); if (!s) return; const [x, y] = s;
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x - 6, y + 1, 12, 2); ctx.fillStyle = '#5a3418'; ctx.fillRect(x - 6, y - 7, 12, 8); ctx.fillStyle = '#8a5428'; ctx.fillRect(x - 5, y - 6, 10, 2); ctx.fillRect(x - 5, y - 3, 10, 3);
  ctx.fillStyle = '#d8b040'; ctx.fillRect(x - 6, y - 4, 12, 1); ctx.fillRect(x - 1, y - 5, 2, 3); if (Math.sin(G.t * 4) > 0.7) { ctx.fillStyle = '#fff6c0'; ctx.fillRect(x + 3, y - 8, 1, 1); } }
function v718ElTick(M) { const P = G.P, S = P.v718; if (!S || !S.el || !M.isWorld) return; const E = S.el; if (Math.hypot(P.x / 16 - E.x, P.y / 16 - E.y) > 12) return; S.el = null;
  const s = typeof freeSpot === 'function' ? freeSpot(E.x, E.y, 4) : null; if (!s || !MOBS[E.mob]) return; const m = spawnMob(E.mob, clamp((E.lv | 0) + 2, 1, MAXLV), s.x, s.y, s.L, null, false); if (!m) return;
  m.elite = 1; m.hp = Math.round(m.hp * 4); m.maxhp = m.hp; m.atk = Math.round(m.atk * 1.3); m.xp *= 4; m.gold *= 6; m.name = L2('Élite ', 'Elite ') + m.name; m.noSafe = 1;
  if (P.wp && Math.abs(P.wp.x - E.x) < 2 && Math.abs(P.wp.y - E.y) < 2) P.wp = null; toast(L2('¡Ahí está el monstruo del que hablaba el viajero!', 'There is the monster the traveller talked about!'), 'warn', 3); markDirty(); }

// ---------- 6. encuentros en el camino ----------
const V718_ENC = {
  merc: { n: [L2('Don Ramiro', 'Don Ramiro'), L2('Doña Petra', 'Doña Petra'), L2('Fausto el Buhonero', 'Fausto the Peddler'), L2('Celia la Comerciante', 'Celia the Trader')], g: ['m', 'f', 'm', 'f'] },
  nino: { n: [L2('Tomasito', 'Little Tomas'), L2('Anita', 'Anita'), L2('Pablito', 'Little Pablo'), L2('Rosita', 'Rosita')], g: ['m', 'f', 'm', 'f'] },
  herido: { n: [L2('Garrik el Mercenario', 'Garrik the Sellsword'), L2('Selene la Exploradora', 'Selene the Scout'), L2('Hugo el Escudero', 'Hugo the Squire'), L2('Nadia la Arquera', 'Nadia the Archer')], g: ['m', 'f', 'm', 'f'] } };
NPCS.v718_merc = { n: '', title: L2('Mercader en apuros', 'Merchant in trouble'), look: LK({ outfit: 'tunic', main: P5(['#4a2a10', '#6a3e1a', '#8a5426', '#a86e36', '#c48a4a']) }), lines: [L2('¡Ay, la rueda del carro se partió! Así no llego al mercado...', 'Oh, the cart wheel broke! I will never reach the market like this...')] };
NPCS.v718_nino = { n: '', title: L2('Niño perdido', 'Lost child'), look: LK({ body: 'small', outfit: 'tunic', main: P5(['#5a2a2a', '#7a3a34', '#9a4e44', '#b86a58', '#d48a74']) }), lines: [L2('*snif* Me separé de mi mamá... No sé volver al pueblo.', '*sniff* I got separated from my mum... I do not know the way back to town.')] };
NPCS.v718_herido = { n: '', title: L2('Aventurero herido', 'Injured adventurer'), sit: 1, look: LK({ outfit: 'knight', main: P5(['#3a3a44', '#4e4e5a', '#666674', '#80808e', '#9e9eac']) }), lines: [L2('Unos monstruos me emboscaron... No es grave, pero me cuesta levantarme.', 'Some monsters ambushed me... It is not serious, but I can barely stand.')] };
function v718EncTick(M, dt) { const P = G.P, E = V718.enc;
  if (E) { const e = E.e; if (!e || e.remove || e.map !== M.id || dist2(e.x, e.y, P.x, P.y) > 700 * 700 || G.t - E.t0 > 420) { v718EncOff(); return; } v718EncLive(M, E, dt); return; }
  if (!M.isWorld || !v718Day() || P.dead || G.t < V718.encNext) return; if (!V718.encNext) { V718.encNext = G.t + V718_R(80, 140); return; }
  const i0 = tileAt(M, Math.floor(P.x / 16), Math.floor(P.y / 16)); if (i0 < 0 || (M.flags[i0] & 2) || !v718Calm()) { V718.encNext = G.t + 20; return; }
  const rp = v718RoadPoint(M, 11, 18), ri = rp ? tileAt(M, rp[0], rp[1]) : -1; if (!rp || ri < 0 || (M.flags[ri] & (2 | 8)) || !v718Free(M, rp[0], rp[1])) { V718.encNext = G.t + 15; return; }
  const S = v718Save(), types = ['merc', 'nino', 'herido'].filter(t => t !== S.last), type = pick(types), D = V718_ENC[type], ni = (S.n = (S.n || 0) + 1) % D.n.length;
  const def = NPCS['v718_' + type]; def.n = D.n[ni]; def.look.g = D.g[ni]; def.look.hairStyle = D.g[ni] === 'f' ? 'long' : 'short'; def.look.hair = HAIRS[pick(['castano', 'negro', 'rubio', 'rojo'])] || def.look.hair;
  ATL.delete('Nv718_' + type); ATL.delete('Nsitv718_' + type);   // cara y nombre nuevos cada vez
  const i = tileAt(M, rp[0], rp[1]), e = spawnNPC('v718_' + type, rp[0] * 16 + 8, rp[1] * 16 + 8, M.id, { face: 'down', wander: 0, L: M.lvl ? M.lvl[i] : 0 }); if (!e) return;
  e.scene = 1; e.v718enc = type; if (type === 'herido') setAnim(e, 'sit'); S.last = type; V718.enc = { e, type, t0: G.t, st: 'wait' }; V718.encNext = G.t + V718_R(170, 280); markDirty(); }
function v718EncOff() { const E = V718.enc; if (E && E.e) E.e.remove = true; G.ents = G.ents.filter(e => !e.v718enc); V718.enc = null; }
function v718EncLive(M, E, dt) { const P = G.P, e = E.e;
  if (E.type === 'herido' && E.st === 'wait') { if (e.anim !== 'sit') setAnim(e, 'sit'); e.af = 0; }
  if (E.type === 'nino' && E.st === 'follow') { const dx = P.x - e.x, dy = P.y - e.y, d = Math.hypot(dx, dy);
    if (d > 26) { const sp = Math.min(d - 20, (P.S && P.S.spd || 80) * 1.15 * dt); if (d > 260) { e.x = P.x - dx / d * 20; e.y = P.y - dy / d * 20; } else moveEnt(M, e, dx / d * sp, dy / d * sp); e.dir = dirFromVec(dx, dy); if (e.anim !== 'walk') setAnim(e, 'walk'); stepAnim(e, dt, 8); }
    else if (e.anim !== 'idle') setAnim(e, 'idle');
    const T0 = TOWNS.find(t => t.k === E.town), tx = e.x / 16, ty = e.y / 16;
    if (T0 && tx >= T0.x0 && tx <= T0.x1 && ty >= T0.y0 && ty <= T0.y1) { E.st = 'done'; burst(e.x, e.y - 20, 10, { sp: 30, up: 40, g: 40, life: 1, c: ['#ff7aa0', '#ffb0c8'] });
      v718Gold(30 + (P.lv || 1) * 5, L2('¡' + e.def.n + ' encontró a su mamá! Te da las gracias con un abrazo.', e.def.n + ' found their mum! They thank you with a hug.')); v718Gift(); if (typeof v719Mem === 'function') v719Mem('nino', { n: e.def.n, town: E.town }); setTimeout(() => { if (V718.enc === E) v718EncOff(); }, 2500); } }
  if (E.st === 'leave') { E.lt = (E.lt || 0) + dt; e.dir = 'right'; if (e.anim !== 'walk') setAnim(e, 'walk'); stepAnim(e, dt, 8); moveEnt(M, e, 30 * dt, 0); if (E.lt > 4) v718EncOff(); } }
function v718FixTick(J, dt) { const P = G.P; J.t += dt; if (Math.floor(J.t / 0.5) !== Math.floor((J.t - dt) / 0.5)) { sfx('forge'); burst(J.x, J.y - 4, 4, { sp: 30, up: 30, g: 120, life: 0.5, c: ['#8a6436', '#c0c0c8'] }); }
  if (J.t < 2) return; P.job = null; setAnim(P, 'idle'); const E = V718.enc; if (!E || E.type !== 'merc') return; E.st = 'leave';
  v718Gold(40 + (P.lv || 1) * 6, L2('¡Rueda arreglada! ' + E.e.def.n + ' te paga y te regala algo de su carro.', 'Wheel fixed! ' + E.e.def.n + ' pays you and gives you something from the cart.')); v718Gift(); if (typeof v719Mem === 'function') v719Mem('merc', { n: E.e.def.n }); }
DLG_HOOKS.push((npc, opts) => { if (!npc || !npc.v718camp || G.P.emote === 'sit') return;
  opts.push({ label: L2('Sentarse junto al fuego', 'Sit by the fire'), icon: ['talk'], fn: () => { closeDialog(); const C = V718.campAt, P = G.P; if (C && dist2(C.x, C.y, P.x, P.y) > 34 * 34) { P.x = C.x; P.y = C.y + 26; P.dir = 'up'; } doEmote('sit'); V718.sitT = 0; } }); });
DLG_HOOKS.push((npc, opts) => { const E = V718.enc; if (!npc || !npc.v718enc || !E || E.e !== npc || E.st !== 'wait') return; const P = G.P;
  if (E.type === 'merc') opts.push({ label: L2('Ayudar a arreglar la rueda', 'Help fix the wheel'), icon: ['run'], fn: () => { if (E.st !== 'wait') return; E.st = 'fixing'; closeDialog();
    P.job = { kind: 'v718fix', t: 0, x: npc.x + 10, y: npc.y }; P.dir = dirFromVec(npc.x + 10 - P.x, npc.y - P.y); setAnim(P, 'gather'); P.loopAnim = true; } });
  if (E.type === 'nino') { let T0 = null, bd = 1e12; for (const t of TOWNS) { const d = dist2((t.x0 + t.x1) / 2, (t.y0 + t.y1) / 2, npc.x / 16, npc.y / 16); if (d < bd) { bd = d; T0 = t; } }
    if (T0) opts.push({ label: L2('Llevarte a ', 'Take you to ') + T0.n, icon: ['run'], fn: () => { if (E.st !== 'wait') return; E.st = 'follow'; E.town = T0.k; closeDialog();
      P.wp = { x: (T0.x0 + T0.x1) / 2, y: (T0.y0 + T0.y1) / 2, t: T0.n, m: 'world' }; toast(L2(npc.def.n + ' te sigue. Llévalo a ' + T0.n + '.', npc.def.n + ' follows you. Take them to ' + T0.n + '.'), 'quest', 3); } }); }
  if (E.type === 'herido') { const pot = ['pocion5', 'pocion4', 'pocion3', 'pocion2', 'pocion1', 'elixir'].find(k => ITEMS[k] && countItem(k) > 0);
    if (pot) opts.push({ label: L2('Darle una poción (', 'Give a potion (') + ITEMS[pot].n + ')', icon: ['potion'], fn: () => { if (E.st !== 'wait' || countItem(pot) < 1) return; E.st = 'leave'; takeItem(pot, 1); closeDialog(); sfx('potion');
      v718Gold(70 + (P.lv || 1) * 9, L2('«¡Me salvaste!» ' + npc.def.n + ' te recompensa.', '«You saved me!» ' + npc.def.n + ' rewards you.')); v718Gift(); if (typeof v719Mem === 'function') v719Mem('herido', { n: npc.def.n }); } });
    opts.push({ label: L2('Vendarle las heridas', 'Bandage the wounds'), icon: ['talk'], fn: () => { if (E.st !== 'wait') return; E.st = 'leave'; closeDialog();
      v718Gold(25 + (P.lv || 1) * 3, L2(npc.def.n + ' se levanta, agradecido.', npc.def.n + ' gets up, grateful.')); if (typeof v719Mem === 'function') v719Mem('herido', { n: npc.def.n }); } }); } });
// un «?» encima de quien necesita ayuda
WORLD_DRAW.push((cx, cy) => { const E = V718.enc; if (!E || E.st !== 'wait' || !E.e || E.e.map !== (G.map && G.map.id)) return; const s = v718Scr(E.e.x + 11, E.e.y - 32 + Math.sin(G.t * 4) * 1.5, cx, cy); if (!s) return;
  const t = textSprite('?', '#ffe060', '#3a2000'); ctx.drawImage(t, s[0] - (t.width >> 1), s[1]); });
function v718DrawCart(cx, cy) { const E = V718.enc; if (!E || E.type !== 'merc' || !E.e) return; const s = v718Scr(E.e.x + 22, E.e.y, cx, cy, 30); if (!s) return; const [x, y] = s, lean = E.st === 'wait' || E.st === 'fixing' ? 2 : 0;
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x - 12, y, 24, 2); ctx.fillStyle = '#6a4424'; ctx.fillRect(x - 11, y - 11 + lean, 22, 7); ctx.fillStyle = '#8a5a30'; ctx.fillRect(x - 10, y - 10 + lean, 20, 2);
  ctx.fillStyle = '#c8b080'; ctx.fillRect(x - 9, y - 15 + lean, 6, 4); ctx.fillStyle = '#d07040'; ctx.fillRect(x - 2, y - 14 + lean, 5, 3); ctx.fillStyle = '#80a040'; ctx.fillRect(x + 4, y - 15 + lean, 5, 4);
  ctx.fillStyle = '#3a2a1a'; ctx.fillRect(x + 6, y - 5, 5, 5); ctx.fillStyle = '#7a6a5a'; ctx.fillRect(x + 7, y - 4, 3, 3);
  if (lean) { ctx.fillStyle = '#3a2a1a'; ctx.fillRect(x - 13, y - 2, 4, 2); ctx.fillRect(x - 9, y - 1, 3, 2); } else { ctx.fillStyle = '#3a2a1a'; ctx.fillRect(x - 11, y - 5, 5, 5); ctx.fillStyle = '#7a6a5a'; ctx.fillRect(x - 10, y - 4, 3, 3); } }

// ---------- dibujo ----------
// a ras de suelo (debajo de los personajes): huellas, ondas y peces, pasto, fogata, cofre, carro, pájaros posados, animalitos, ramas caídas
V8_UNDER.push((cx, cy) => { const M = G.map; if (!M || !G.P) return;
  try { v718DrawFeet(M, cx, cy); v718DrawJumps(M, cx, cy); v718DrawGrass(M, cx, cy); v718DrawFire(cx, cy); v718DrawChest(cx, cy); v718DrawCart(cx, cy);
    for (const F of V718.flocks) if (F.m === M.id && F.st === 'g') for (const b of F.B) v718DrawBird(b, cx, cy, false);
    v718DrawCrit(M, cx, cy);
    for (const b of V718.branches) { if (b.m !== M.id) continue; const s = v718Scr(b.x, b.y, cx, cy); if (!s) continue;
      if (!b.land) { const k = Math.min(1, b.t / 0.75); ctx.fillStyle = `rgba(0,0,0,${(0.12 + 0.2 * k).toFixed(3)})`; ctx.beginPath(); ctx.ellipse(s[0], s[1] + 1, 4 + 3 * k, 1.5 + k, 0, 0, Math.PI * 2); ctx.fill(); }
      else { ctx.fillStyle = '#5a3a1e'; ctx.fillRect(s[0] - 6, s[1] - 1, 12, 2); ctx.fillStyle = '#7a5230'; ctx.fillRect(s[0] - 5, s[1] - 1, 4, 1); ctx.fillStyle = '#3a7a2a'; ctx.fillRect(s[0] + 3, s[1] - 3, 3, 2); ctx.fillRect(s[0] - 7, s[1] - 2, 2, 2); } } }
  catch (e) { errOnce('v718 suelo', e); } });
// en el aire (encima de los personajes, antes de la luz de la noche): pájaros volando, frutas cayendo, ramas cayendo, hojas y rachas
V33_TICKS.push(() => { const M = G.map; if (!M || M._v718p) return; M._v718p = 1; const prev = M.drawPost, f = (cx, cy) => { if (prev) prev(cx, cy); try { v718DrawAir(M, cx, cy); } catch (e) { errOnce('v718 aire', e); } }; if (prev) Object.assign(f, prev); M.drawPost = f; });
function v718DrawAir(M, cx, cy) { if (G.map !== M) return;
  for (const F of V718.flocks) if (F.m === M.id && (F.st === 'f' || F.st === 'b')) for (const b of F.B) v718DrawBird(b, cx, cy, true);
  for (const d of V718.drops) { if (d.m !== M.id) continue; const s = v718Scr(d.x, d.y - d.z, cx, cy); if (!s) continue; const a = d.land ? Math.max(0, 1 - (G.t - d.land) / 0.7) : 1; if (a <= 0) continue;
    ctx.globalAlpha = a; ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(s[0] - 1, Math.round(d.y - cy) + 1, 3, 1); ctx.fillStyle = v718Css(d.c);
    if (d.banana) { ctx.fillRect(s[0] - 1, s[1] - 1, 1, 2); ctx.fillRect(s[0], s[1], 2, 1); } else ctx.fillRect(s[0] - 1, s[1] - 2, 3, 3); ctx.fillStyle = v718Css(d.c2); ctx.fillRect(s[0] - 1, s[1] - 2, 1, 1); ctx.globalAlpha = 1; }
  for (const b of V718.branches) { if (b.m !== M.id || b.land || b.t < 0.75) continue; const s = v718Scr(b.x, b.y - b.z, cx, cy); if (!s) continue; ctx.fillStyle = '#5a3a1e'; ctx.fillRect(s[0] - 5, s[1], 10, 2); ctx.fillStyle = '#3a7a2a'; ctx.fillRect(s[0] + 2, s[1] - 2, 3, 2); }
  if (V718.leaves.length) { const dk = typeof darkness === 'function' ? darkness() : 0; for (const L of V718.leaves) { const x = Math.round(L.x - cx), y = Math.round(L.y - cy - L.z), fl = Math.sin(L.t * 9 + L.ph) > 0;
      ctx.globalAlpha = 1 - dk * 0.6; ctx.fillStyle = L.c; if (fl) ctx.fillRect(x, y, 2, 1); else ctx.fillRect(x, y, 1, 2); } ctx.globalAlpha = 1; }
  if (V718.streaks.length) { ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1; for (const s of V718.streaks) { const x = s.x - cx, y = s.y - cy + Math.sin(s.t * 5) * 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - V718.wdir * s.len * 0.5, y - 3, x - V718.wdir * s.len, y); ctx.stroke(); } } }

// ---------- lógica ----------
V33_TICKS.push(dt => { const P = G.P, M = G.map; if (!P || !M || !M.ter || G.paused) return; dt = Math.min(0.1, dt || 0.016); V718.tk++;
  if (V718.mapId !== M.id) { V718.mapId = M.id; V718.flocks = []; V718.crit = []; V718.jumps = []; V718.leaves = []; V718.streaks = []; V718.drops = []; V718.branches = []; if (V718.campAt) v718CampOff(); if (V718.enc) v718EncOff(); }
  try { v718WindTick(dt); v718FootTick(M);
    for (const d of V718.drops) { if (d.land) continue; d.vz -= 260 * dt; d.z += d.vz * dt; if (d.z <= 0) { d.z = 0; if (d.vz < -60) d.vz = -d.vz * 0.3; else d.land = G.t; } }
    if (V718.drops.length) V718.drops = V718.drops.filter(d => !d.land || G.t - d.land < 0.8);
    v718JumpTick(M, dt);
    if (v718Outdoor(M)) { v718FlockTick(M, dt); v718CritTick(M, dt); v718LeafTick(M, dt); v718BranchTick(M, dt); } else { V718.flocks = []; V718.crit = []; V718.leaves = []; }
    v718CampTick(M, dt); v718EncTick(M, dt); v718ElTick(M);
    const S = P.v718; if (S && S.fs && typeof calDay === 'function' && calDay() > S.fs.d) S.fs = null;
  } catch (e) { errOnce('v718 vida', e); } });
