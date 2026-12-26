'use strict';
// ============================================================
// 8.40 · INFINITO (forma 16 del Linaje Estelar; solo APK de amigos, NUNCA en Play Store: tools/play/excluir.txt)
// Pedido de Sergio: que esté en el juego con todas sus animaciones y sus ataques (manos, onda, esfera, grito…), pero bloqueada
// y sin vistazo previo: en el menú solo sale su sombra («es demasiado poderoso para verse»).
//  · Dibujos: LINAJE_INF (melena, cuerpo musculoso) y LINAJE_FX (efectos), hechos con tools/art/linaje/inf/datos_inf.py.
//    El cuerpo normal lo dibuja el motor (todas las estructuras, tu ropa con P.lnjRopa); con P.lnjMus, el musculoso.
//  · En el mundo: P.lnj = 17 (nada del juego lo pone todavía). Ataques: lnjAtaque('ma' | 'kc' | 'gu' | 'gr' | 'tp').
//  · INF_D: daño PROVISIONAL (se ajusta con pvp.py cuando se desbloquee). Falta entonces: botones, maná, enfriamientos y verlo online.
//  · Sin lag: todo son dibujos ya hechos (nada de degradados, texto ni lecturas por cuadro); se cargan solo al usar la forma.
// ============================================================
const INF_I = 16, INF_FA = P5(['#0a1434', '#16265c', '#24409a', '#3f66c8', '#86a6f0']), INF_BL = P5(['#5c6c86', '#9fb2c8', '#dbe5ee', '#f6fafc', '#ffffff']);
const INF_AT = {
  ma: { n: L2('Ráfaga de Manos', 'Hand Flurry'), dur: 1.45 }, kc: { n: L2('Onda Estelar', 'Star Wave'), dur: 2.7 }, gu: { n: L2('Esfera de Todos', 'Sphere of All'), dur: 4.1 },
  gr: { n: L2('Grito Primigenio', 'Primeval Scream'), dur: 1.9 }, tp: { n: L2('Paso Instantáneo', 'Instant Step'), dur: 0.95 } };
const INF_D = { ma: 0.28, maFin: 1.4, kc: 0.42, kcFin: 1.6, gu: 2.4, gr: 0.9, tp: 2 };
const INF = { im: {}, a: null, ec: [] };   // a: ataque en marcha · ec: restos que siguen un rato (explosión, grietas, destello del salto)
// orden de las 15 poses, el mismo en el cuerpo musculoso (columnas 12-26) y en el del motor (animación 'inf')
const INF_P = { ma: 0, kc: 4, kf: 6, gu: 8, gt: 10, gr: 12, tp: 14 };
// brazos del cuerpo del motor en cada pose: [mano izquierda x, y, mano derecha x, y] (izquierda y derecha de la pantalla; de perfil, la de atrás y la de delante)
const INF_H = {
  down: [[2, -3, 1, -5], [-1, -5, -2, -3], [3, 0, 1, -6], [-1, -6, -3, 0], [6, 0, 3, 0], [6, 1, 3, 1], [4, -3, -4, -3], [4, -2, -4, -2], [-5, -12, 5, -12], [-5, -13, 5, -13], [-4, -9, 4, -9], [4, -4, -4, -4], [-4, -2, 4, -2], [-4, -1, 4, -1], [-2, -1, 3, -10]],
  left: [[-7, -4, 3, -4], [2, -4, -7, -5], [-7, -2, 3, -6], [3, -6, -7, -6], [3, -1, 2, -1], [3, 0, 2, 0], [-7, -3, -6, -4], [-8, -3, -7, -4], [-8, -10, 7, -11], [-8, -11, 7, -12], [-8, -7, -5, -9], [-7, -5, -6, -6], [3, -2, -2, -2], [3, -1, -2, -1], [-7, -7, 2, -1]] };
hookAround('heroPose', (next, dir, anim, f, L) => { if (anim !== 'inf') return next(dir, anim, f, L); const ps = next(dir, 'idle', 0, L), T = INF_H[dir === 'left' || dir === 'right' ? 'left' : 'down'][f] || INF_H.down[4], s = dir === 'right' ? -1 : 1; ps.bob = 0; ps.wang = null; ps.noWeapon = 1;
  if (dir === 'up') { ps.lax = T[0]; ps.lay = T[1]; ps.rax = T[2]; ps.ray = T[3]; } else { ps.rax = T[0] * s; ps.ray = T[1]; ps.lax = T[2] * s; ps.lay = T[3]; }
  if (f === 5 || f === 13) ps.crouch = 1; if (f < 4 || f === 6 || f === 7 || f === 11) ps.lean = 1; return ps; });
// ---------- ropa y cara (cuerpo del motor) ----------
EYEC.lnv_blanco = '#dfe6f0'; LNV_F.push({ e: 'lnv_blanco', r: 'inf', c: 'inf' });
fitKind('body', 'lnv_inf', (p, A, s) => { const { tx0, tw, torsoTop: ty, th, cx, side, up, fem } = A, R = tx0 + tw - 1, sk = A.sk, FA = INF_FA;
  for (let y = ty; y < ty + th; y++) for (let x = tx0; x <= R; x++) { const j = y - ty, k = Math.abs(x - cx + 0.5); let c = sk[x === tx0 ? 3 : x >= R - 1 ? 1 : 2]; if (fem && j >= 1 && j <= 4) c = FA[j === 1 ? 4 : j === 4 ? 1 : x === tx0 ? 3 : x >= R - 1 ? 1 : (!side && !up && j === 2 && k > 1 && k < 3) ? 3 : 2]; if (j >= th - 3) c = FA[j === th - 3 ? 3 : j === th - 2 ? 2 : 1]; p.set(x, y, c); }
  if (!fem && !up && !side) { for (const q of [-1, 1]) { p.set(cx + (q < 0 ? -2 : 1), ty + 3, sk[1]); p.set(cx + (q < 0 ? -3 : 2), ty + 3, sk[1]); } for (const q of [cx - 1, cx]) { p.set(q, ty + 2, sk[1]); p.set(q, ty + 5, sk[1]); } } }, { skin: true });
hookAfter('lnvRopa', (res, L, r) => { if (r !== 'inf') return; const k = L.skin; L.top = { k: 'lnv_inf', m: [k[0], k[0], k[1], k[2], k[3]] }; L.bot = { k: 'baggy', m: INF_BL }; L.feet = { k: 'boots', m: LNV_C.bota9 }; });
hookAfter('lnvCara', (res, q, M, L, c) => { if (c !== 'inf' || M.up) return; const E = M.ey * 2, cx = M.cx * 2, br = C('#4a2a12'), set = (x, y, v) => { const i = y * q.w + x; if (x >= 0 && y >= 0 && x < q.w && y < q.h && uA(q.d[i])) q.d[i] = v; };
  if (!M.side) for (let k = 0; k < 6; k++) { set(cx - 9 + k, E - 5 + (k >> 1), br); set(cx + 8 - k, E - 5 + (k >> 1), br); }
  // la boca abierta del grito
  if (M.anim === 'inf' && M.f >= INF_P.gr && M.f < INF_P.tp) { const a = C('#46121a'), l = C('#96303a'), w = C('#f4f6fa'), h = M.f === INF_P.gr ? 4 : 6, x0 = M.side ? M.eyes[0] * 2 - 1 : cx - 5, x1 = M.side ? x0 + 5 : cx + 5; for (let y = 0; y < h; y++) for (let x = x0; x < x1; x++) if (!((y === 0 || y === h - 1) && (x === x0 || x === x1 - 1))) set(x, E + 6 + y, y === 0 ? w : y === h - 1 ? l : a); } });
hookAfter('lnvDet', (res, q, M, L, r, d1, t1) => { if (r !== 'inf') return; const W = 96, o = q.d, t = q.t, w = (M.torsoTop + M.th) * 2, cx = M.cx * 2, bo = L.feet.m, FA = INF_FA;
  if (!M.up) for (let y = w - 6; y < w; y++) for (let x = M.tx0 * 2; x < (M.tx0 + M.tw) * 2; x++) { const i = y * W + x, c = o[i]; if (t[i] !== 3 && uA(c) && (c & 255) > ((c >> 16) & 255) + 8) o[i] = FA[y < w - 3 ? 2 : 1]; }   // faja lisa, sin hebilla
  for (const [a, b] of M.side ? [[0, W]] : [[0, cx], [cx, W]]) { let y0 = -1; for (let y = w; y < 96 && y0 < 0; y++) for (let x = a; x < b; x++) if (t1[(y >> 1) * 48 + (x >> 1)] === 1 && bo.includes(d1[(y >> 1) * 48 + (x >> 1)])) { y0 = y; break; }
    if (y0 > 0) for (let y = y0; y < y0 + 4; y++) for (let x = a; x < b; x++) if (t1[(y >> 1) * 48 + (x >> 1)] === 1 && bo.includes(d1[(y >> 1) * 48 + (x >> 1)])) o[y * W + x] = FA[(y - y0) % 2 ? 1 : 2]; } });   // vendas de los tobillos
// ---------- dibujos ----------
function infImg(k) { let a = INF.im[k]; if (!a) { a = INF.im[k] = new Image(); a.src = k === 'fx' ? LINAJE_FX.s : k === 'so' ? LINAJE_SOMBRA : LINAJE_INF[k[0]][k[1]]; if (a.decode) a.decode().catch(() => { }); } return a.complete && a.naturalWidth ? a : null; }
// lienzo de 256×292 en el que está hecho todo: el cuerpo del motor cae en 78,124 y la lámina musculosa en 34,44
function infBlit(c, A, col, row, x, y, w) { const { own, mus, s } = A.lnj, g = s.app.g === 'm' ? 'm' : 'f', D = LINAJE_INF[g], im = infImg(g + 's'), hj = mus && !own ? infImg(g + 't') : 0; if (!im || hj === null) return false;
  let an = 'idle', f = 0; for (const a in A.idx) if (col >= A.idx[a] && col < A.idx[a] + ANIMS[a][1]) { an = a; f = col - A.idx[a]; } if (an === 'dead') return false;
  const P = G.P, I = INF.a && P && A === P._lnA ? INF.a : null, dir = DIRS[row], v = dir === 'right' ? 'left' : dir, n = LNV_V[v], z = w / 96, t = G.t, k = Math.floor(t * 7) % 6, po = I ? infPose(I) : -1, pega = po >= 0 || an === 'atk' || an === 'cast'; let b = null, cc = 0, hx = 0, hy = 0;
  if (I && I.oculto) return true;
  if (hj) { cc = po >= 0 ? 12 + po : an === 'walk' || an === 'run' ? Math.floor(t * 9) % 8 : an === 'atk' ? 12 + f % 4 : an === 'cast' ? 20 + f % 2 : 8 + Math.floor(t * 2.5) % 4; hy = D.y[n][cc]; }
  else { b = lnvCuerpo(s, INF_I, g, own, po < 0, v, po >= 0 ? 'inf' : an, po >= 0 ? po : f, 1); if (!b) return false; hx = b.hx; hy = b.hy; }
  const fl = po >= 0 ? Math.round(I.fl || 0) : an === 'idle' ? Math.round(5 + 2 * Math.sin(t * 2.2)) : 0, X = x + w / 2, Y = y + w * 0.96;
  if (I && c === ctx) infFx(c, I, X, Y, 0, dir);
  c.save(); try { c.imageSmoothingEnabled = false; c.translate(x + (dir === 'right' ? w : 0), y); c.scale(dir === 'right' ? -z : z, z); c.translate(-78 + (I && I.k === 'gr' && po > 11 ? (Math.floor(t * 30) & 1) : 0), -124 - fl);
    const capa = (r, q, dx, dy) => c.drawImage(im, q * r[1], r[0], r[1], r[2], r[3] + dx, r[4] + dy, r[1], r[2]);
    capa(D.B[n], k, hx, hj ? hy : hy >> 1);
    const y0 = n === 2 && !pega ? 195 : 0;     // de espalda la melena tapa el cuerpo: solo se ven los pies (al atacar asoman los brazos)
    if (hj) { const r = D.C[n], c0 = Math.max(0, y0 - 44 - r[4]); c.drawImage(hj, cc * r[1], r[0] + c0, r[1], r[2] - c0, 34 + r[3], 44 + r[4] + c0, r[1], r[2] - c0); }
    else { const c0 = Math.max(0, y0 - 124); c.drawImage(b.c, 0, c0, 96, 96 - c0, 78, 124 + c0, 96, 96 - c0); }
    capa((hj ? D.M : D.N)[n], k, hx, hy);
    if (po === 8 || po === 9 || po === 14) { if (hj) { const r = D.O[n], q = po === 14 ? 2 : po - 8; c.drawImage(hj, q * r[1], r[0], r[1], r[2], 34 + r[3], 44 + r[4], r[1], r[2]); } else if (b.br) c.drawImage(b.br, 78, 124); }
    if (!OPT.on) for (let i = 0; i < 9; i++) { const u = (t * (0.5 + i % 3 * 0.14) + i * 0.37) % 1, l = 2 + i % 3; c.fillStyle = i % 3 ? '#fff0a0' : '#fffad6'; c.fillRect(126 + Math.sin(i * 2.4) * 96, 236 - u * 220, 1, l * 2); }   // chispas que suben
  } finally { c.restore(); } return true; }
// ---------- ataques ----------
function lnjAtaque(k) { const P = G.P, T = INF_AT[k]; if (!P || !T || P.lnj !== INF_I + 1 || P.dead || INF.a || P.busy > 0 || P.job || P.fishing) return false; infImg('fx');
  const al = k === 'gu' ? 190 : k === 'tp' ? 150 : 170, m = nearestMob(P.x, P.y, al) || (typeof sec11Foe === 'function' ? sec11Foe(al) : null); if (m && k !== 'gr') P.dir = dirFromVec(m.x - P.x, m.y - P.y);
  const V = DIRV[P.dir]; INF.a = { k, t: 0, dur: T.dur, n: 0, fl: 0, map: G.map.id, d: P.dir, m, tx: m && k !== 'kc' ? m.x : P.x + V[0] * 110, ty: m && k !== 'kc' ? m.y : P.y + V[1] * 100, at: P.S.atk * (1 + (P.S.skillP || 0) / 100) * xskPow(P.lv) }; setAnim(P, 'cast'); sfx(k === 'tp' ? 'blink' : k === 'ma' ? 'swing' : 'buff'); return true; }
// pose (0-14) según el momento del ataque
function infPose(I) { const t = I.t, o = (a, f, n) => INF_P[a] + Math.floor(t * f) % n;
  if (I.k === 'ma') return t < 1.02 ? o('ma', 12, 4) : INF_P.kf + (t < 1.3 ? 1 : 0); if (I.k === 'kc') return t < 1.05 ? o('kc', 8, 2) : o('kf', 12, 2);
  if (I.k === 'gu') return t < 2.5 ? o('gu', 5, 2) : INF_P.gt + (t < 2.66 ? 0 : 1); if (I.k === 'gr') return t < 0.35 ? INF_P.kc + 1 : o('gr', 12, 2); return t < 0.36 ? INF_P.tp : INF_P.ma + 3; }
// golpea lo que cumpla ok(x, y, radio): monstruos y, en PvP, al rival con el mismo ×0,7 que las habilidades de temporada
function infPega(ok, dmg, o) { for (const m of G.ents) if (m.type === 'mob' && !m.dying && m.hp > 0 && m.map === G.map.id && !m.friendly && ok(m.x, m.y, m.rad || 8)) hitMob(m, dmg, Object.assign({}, o || {}));
  if (typeof rz9Pvp === 'function' && rz9Pvp() && typeof pvpTargets === 'function') for (const q of pvpTargets()) if (ok(q.x, q.y, 10)) sec11Hit(q, dmg * XSK_PVP, false); }
const infCirc = (x, y, r) => (a, b, q) => Math.hypot(a - x, b - y) <= r + q;
const infLargo = I => Math.min(1, (I.t - 1.05) / 0.22) * 168;     // lo que ha avanzado la onda
// restos que siguen un rato; las grietas van con los efectos de suelo del motor (por debajo de todos)
function infEco(k, x, y, dur) { if (k === 'gr') { addFx({ type: 'infgr', ground: true, x, y, dur }); return; } if (INF.ec.length > 8) INF.ec.shift(); INF.ec.push({ k, x, y, t: 0, dur, map: G.map.id }); }
V33_TICKS.push(dt => { dt = dt || 0.016; if (INF.ec.length) { for (const e of INF.ec) e.t += dt; INF.ec = INF.ec.filter(e => e.t < e.dur && G.map && e.map === G.map.id); }
  const I = INF.a, P = G.P; if (!I) return; if (!P || P.dead || !(P.lnj > 0) || !G.map || I.map !== G.map.id) { INF.a = null; return; }
  const t0 = I.t, t = I.t += dt, D = I.at, V = DIRV[I.d], paso = q => t0 < q && t >= q; if (t >= I.dur) { INF.a = null; P.busy = 0; return; }
  P.busy = Math.max(P.busy || 0, 0.12); P.vx = P.vy = 0; P.dir = I.d; if (P.anim !== 'cast') setAnim(P, 'cast'); P.loopAnim = false;
  if (I.k === 'ma') { if (t < 1.02 && t > 0.08 + I.n * 0.085) { I.n++; infPega(infCirc(P.x + V[0] * 22, P.y + V[1] * 20, 26), D * INF_D.ma, { kb: 6 }); if (I.n % 2) sfx('swing'); }
    if (paso(1.06)) { infPega(infCirc(P.x + V[0] * 28, P.y + V[1] * 26, 38), D * INF_D.maFin, { kb: 130 }); G.shake = Math.max(G.shake || 0, 4); sfx('boom'); } }
  if (I.k === 'kc') { if (paso(1.05)) { sfx('boom'); G.shake = Math.max(G.shake || 0, 4); }
    if (t > 1.1 && t < 2.45 && t > 1.12 + I.n * 0.15) { I.n++; const L = infLargo(I); infPega((x, y, r) => { const a = (x - P.x) * V[0] + (y - P.y) * V[1], b = Math.abs((x - P.x) * V[1] + (y - P.y) * V[0]); return a > 0 && a < L + 14 && b < 18 + r; }, D * INF_D.kc, { kb: 20 }); if (I.n % 3 === 0) sfx('magic'); }
    if (paso(2.45)) { const x = P.x + V[0] * 172, y = P.y + V[1] * 172; infEco('ex', x, y, 0.72); infPega(infCirc(x, y, 52), D * INF_D.kcFin, { kb: 90 }); G.shake = Math.max(G.shake || 0, 5); sfx('boom'); } }
  if (I.k === 'gu') { I.fl = t < 2.5 ? Math.min(1, t / 0.9) * 22 : Math.max(0, 22 - (t - 2.5) * 60); if (I.m && I.m.hp > 0 && !I.m.dying && t < 2.6) { I.tx = I.m.x; I.ty = I.m.y; } if (paso(0.9) || paso(1.7)) sfx('buff'); if (paso(2.6)) sfx('cast');
    if (paso(3.25)) { infEco('gr', I.tx, I.ty, 2.4); infEco('eg', I.tx, I.ty, 0.95); G.shake = Math.max(G.shake || 0, 8); sfx('boom'); infPega(infCirc(I.tx, I.ty, 78), D * INF_D.gu, { kb: 120 }); } if (paso(3.5)) infPega(infCirc(I.tx, I.ty, 82), D * INF_D.gu * 0.5); }
  if (I.k === 'gr') { if (paso(0.35)) { sfx('boom'); infEco('gr', P.x, P.y - 2, 2.2); } for (const q of [0.4, 0.8, 1.2, 1.6]) if (paso(q)) { G.shake = Math.max(G.shake || 0, 4); infPega(infCirc(P.x, P.y, 92), D * INF_D.gr, { kb: 100, slow: 0.5 }); } }
  if (I.k === 'tp') { if (paso(0.36)) { infEco('sa', P.x, P.y, 0.3); I.oculto = 1; const m = I.m, x = m ? m.x : P.x + V[0] * 84, y = m ? m.y : P.y + V[1] * 84, dx = m ? Math.sign(m.x - P.x) || 1 : 0; let q = [x + dx * 20, y];
        for (let e = 1; e > 0; e -= 0.2) { const xx = P.x + (q[0] - P.x) * e, yy = P.y + (q[1] - P.y) * e; if (!blockedFor(G.map, Math.floor(xx / 16), Math.floor(yy / 16), P.L)) { q = [xx, yy]; break; } if (e < 0.25) q = [P.x, P.y]; } P.x = q[0]; P.y = q[1]; if (m) I.d = P.dir = dirFromVec(m.x - P.x, m.y - P.y); }
    if (paso(0.5)) { I.oculto = 0; infEco('sa', P.x, P.y, 0.3); sfx('blink'); } if (paso(0.6)) { const W = DIRV[I.d]; infEco('pb', P.x + W[0] * 20, P.y - 20 + W[1] * 16, 0.28); infPega(infCirc(P.x + W[0] * 18, P.y + W[1] * 18, 34), D * INF_D.tp, { kb: 110 }); G.shake = Math.max(G.shake || 0, 4); sfx('crit'); } } });
hookAfter('setMap', () => { INF.a = null; INF.ec.length = 0; });
// un dibujo de la hoja de efectos centrado en x, y (a 2×, como todo lo HD)
function infD(c, k, fr, x, y, z = 0.5) { const im = infImg('fx'), r = LINAJE_FX.k[k]; if (!im) return; const w = r[1] * z, h = r[2] * z; c.drawImage(im, (fr % r[3]) * r[1], r[0], r[1], r[2], Math.round((x - w / 2) * 2) / 2, Math.round((y - h / 2) * 2) / 2, w, h); }
// motas de energía que acuden a un punto (salen de una fórmula: no se guarda ni se crea nada)
function infMotas(c, I, x, y, R, n, k0, abajo) { if (OPT.on) n >>= 1; for (let i = 0; i < n; i++) { const u = (I.t * (0.8 + i % 4 * 0.12) + i * 0.381) % 1, a = i * 2.399 + I.t * 0.7, e = (1 - u) * (1 - u) * R; infD(c, 'mo', k0 + (u > 0.6 ? 1 : 0), x + Math.cos(a) * e, y + (abajo ? Math.abs(Math.sin(a)) * e * 1.3 : Math.sin(a) * e)); } }
// capa 0: detrás del cuerpo; capa 1: delante. X, Y: los pies en la pantalla
function infFx(c, I, X, Y, capa, dir) { const t = I.t, V = DIRV[dir], q = Math.floor(t * 14); c.imageSmoothingEnabled = false;
  if (I.k === 'ma') { if (capa !== (dir === 'up' ? 0 : 1)) return; for (let j = Math.max(0, Math.floor((t - 0.3) / 0.085)); j * 0.085 < Math.min(t, 1.02); j++) { const f = Math.floor((t - j * 0.085) / 0.055); if (f > 3) continue; const s = Math.sin(j * 7.3) * 11, d = 21 + Math.sin(j * 3.1) * 6; infD(c, 'pa', f, X + V[0] * d + (V[0] ? 0 : s * 1.3), Y - 21 + V[1] * (d - 6) + (V[0] ? s : 0)); }
    if (t > 1.06 && t < 1.34) infD(c, 'pb', Math.floor((t - 1.06) / 0.07), X + V[0] * 30, Y - 20 + V[1] * 24); }
  if (I.k === 'kc') { const hx = V[0] ? -V[0] * 5 : 8, hy = -17;      // carga: la esfera crece entre las manos, a la cadera
    if (t < 1.05) { if (capa !== (dir === 'up' ? 0 : 1)) return; infMotas(c, I, X + hx, Y + hy, 62, 14, 0); if (t > 0.12) infD(c, 'ca', Math.floor(t / 0.27), X + hx, Y + hy); if (t > 0.75) infD(c, 'e0', q, X + hx, Y + hy); return; }
    if (capa !== (dir === 'up' ? 0 : 1) || t > 2.55) return; const L = infLargo(I), fin = Math.max(0, (t - 2.4) / 0.15), g = t < 1.14 || fin > 0.5 ? 0 : t < 1.24 || fin > 0 ? 1 : 2, r = LINAJE_FX.k['o' + g], im = infImg('fx'); if (!im) return; const w = r[1] / 2, h = r[2] / 2;
    c.save(); c.translate(X + V[0] * 17, Y - 20 + (V[1] > 0 ? 6 : V[1] < 0 ? -20 : 0)); if (V[0] < 0) c.scale(-1, 1); else if (V[1]) c.rotate(V[1] * Math.PI / 2);
    for (let x = 0; x < L; x += w) { const ww = Math.min(w, L - x); c.drawImage(im, (q % 4) * r[1], r[0], ww * 2, r[2], x, -h / 2, ww + 0.25, h); }
    infD(c, 'p' + g, q, L, 0); infD(c, g ? 'b1' : 'p0', q, 2, 0); c.restore(); }
  if (I.k === 'gu') { if (capa !== 1) { if (t < 2.5) infMotas(c, I, X, Y - 92, 150, 18, 0, 1); return; } if (t > 3.25) return; const u = Math.min(1, t / 2.3), R = 5 + 36 * u * u * (3 - 2 * u), H = Y - 56 - R * 0.8 - (I.fl || 0) / 2; let x = X, y = H;
    if (t > 2.6) { const e = (t - 2.6) / 0.65, cx = G.cam ? Math.round(G.cam.x) : 0, cy = G.cam ? Math.round(G.cam.y) : 0, y1 = Y - 56 - 33; x = X + (I.tx - cx - X) * e; y = y1 + (I.ty - cy - 10 - y1) * e * e; }
    const g = R < 9 ? 0 : R < 17 ? 1 : R < 26 ? 2 : R < 35 ? 3 : 4, S = [12, 26, 42, 60, 80][g]; if (t > 0.15) infD(c, 'e' + g, q, x, y, R / S); if (t < 2.5) infMotas(c, I, x, y, 110, 16, 0); }
  if (I.k === 'gr') { if (capa !== 0) return; if (t > 0.35) infD(c, 'ru', Math.floor((t - 0.35) * 14), X, Y - 14, 1); else infMotas(c, I, X, Y - 24, 70, 12, 2); }
  if (I.k === 'tp' && capa && t < 0.36) infMotas(c, I, X, Y - 36, 34, 8, 2); }
WORLD_DRAW.push((cx, cy) => { const I = INF.a, P = G.P; if (I && P && P.lnj === INF_I + 1) infFx(ctx, I, P.x - cx, P.y - cy, 1, I.d);
  for (const e of INF.ec) { const r = LINAJE_FX.k[e.k], f = Math.min(r[3] - 1, Math.floor(e.t / e.dur * r[3])); ctx.imageSmoothingEnabled = false; infD(ctx, e.k, f, e.x - cx, e.y - cy - (e.k === 'sa' ? 24 : e.k === 'pb' ? 0 : e.k === 'eg' ? 22 : 14)); } });
hookBefore('drawFx', (f, cx, cy) => { if (f.type !== 'infgr') return; ctx.imageSmoothingEnabled = false; ctx.globalAlpha = Math.max(0, Math.min(1, (f.dur - f.t) / 0.6)); infD(ctx, 'gr', Math.min(2, Math.floor(f.t / 0.07)), f.x - cx, f.y - cy, 0.75); ctx.globalAlpha = 1; return HOOK_SKIP; });
// ---------- menú: solo la sombra ----------
function infSombra(cv, i, t) { const im = infImg('so'); if (!im) return false; const x = cv.getContext('2d'), W = cv.width / 2, H = cv.height, z = H / 292, bg = lnjBg(i), fem = G.P && G.P.app && G.P.app.g !== 'm'; x.imageSmoothingEnabled = false; x.drawImage(bg, 0, 0, bg.width, bg.height, 0, 0, cv.width, H);
  for (let k = 0; k < 2; k++) { const g = fem ? 1 - k : k, w = Math.round(256 * z), ox = Math.round(k * W + (W - w) / 2); x.fillStyle = 'rgba(8,6,14,0.5)'; for (let y = -3; y <= 3; y++) { const a = Math.round(W / 9 * Math.sqrt(1 - y * y / 16)); x.fillRect(Math.round(k * W + W / 2 - a), Math.round(212 * z) + y, a * 2, 1); } x.drawImage(im, (Math.floor(t / 1.6) % 6) * 256, g * 292, 256, 292, ox, 0, w, H); } return true; }
function infVer(i, d) { const q = LNJ[i], n = LNJ.length, o = LNJ_ORD.indexOf(i); LNJS.see = i; LNJS.dir = d;
  openModal(`<div class="frame lnj"><h3 style="color:${q.c}">🔒 ${esc(q.n)} <small>${o + 1}/${n}</small></h3><div class="lnjbig"><canvas data-lnj="${i}" data-d="0" data-a="0" width="512" height="292"></canvas></div><p class="hint">${esc(q.d)} <b>${L2('Todavía no se puede conseguir.', 'It cannot be obtained yet.')}</b></p><p class="hint">⚔ ${Object.values(INF_AT).map(a => esc(a.n)).join(' · ')}</p><div class="row wrap"><button class="btn sm" id="lnjP">‹</button><button class="btn sm" id="lnjN">›</button><button class="btn sm" id="lnjB">${L2('Volver', 'Back')}</button></div></div>`);
  $('#lnjP').onclick = () => linajeVer(LNJ_ORD[(o + n - 1) % n], d); $('#lnjN').onclick = () => linajeVer(LNJ_ORD[(o + 1) % n], d); $('#lnjB').onclick = linajeOpen; lnjGo(); }
