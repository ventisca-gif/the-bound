'use strict';
// ===================== 8.34 — Los enemigos rodean los obstáculos =====================
// Antes iban en línea recta y se quedaban empujando contra árboles y rocas. Ahora:
//  · si hay línea libre hasta su destino (tú o su casa) van directos, como siempre;
//  · si no, siguen un mapa de distancias (NAV: una sola búsqueda por destino, que comparten todos los que te persiguen);
//  · los que vuelan pasan por encima de árboles, rocas y arbustos;
//  · quien se quede encerrado sin salida atraviesa solo esos objetos naturales (nunca paredes, agua ni acantilados).
// Todo va colgado de moveEnt: sirve para todos los enemigos y jefes, viejos y nuevos, sin tocarlos.
const NAV = { on: true, R: 18, M: null, L: 0, a: null, free: new WeakMap(), F: [], n: 0, fr: -1, busq: 0 };
const NAV_NAT = /tree|bush|rock|ore$|cactus|crystal|obsidian|pine|palm|stump|log$|boulder|coral|shroom|mushroom|hay|arbol|roca|seta/i;
// casilla libre para una altura L (guardado 1,5 s por si talan o ponen algo)
function navFree(M, tx, ty, L) {
  if (tx < 0 || ty < 0 || tx >= M.w || ty >= M.h) return false;
  if (NAV.M !== M || NAV.L !== L) { let o = NAV.free.get(M); if (!o) { o = {}; NAV.free.set(M, o); } NAV.a = o[L] || (o[L] = new Uint16Array(M.w * M.h)); NAV.M = M; NAV.L = L; }
  const a = NAV.a, i = ty * M.w + tx, g = (Math.floor(G.t / 1.5) % 16000 + 1) * 4; if ((a[i] & 0xfffc) === g) return (a[i] & 1) === 1;
  const f = !blockedFor(M, tx, ty, L); a[i] = g | (f ? 1 : 0); return f;
}
function navNat(M, tx, ty, L) {   // libre, o tapada solo por un objeto natural
  if (navFree(M, tx, ty, L)) return true; const i = tileAt(M, tx, ty); if (i < 0 || !M.solidO[i]) return false;
  const o = M.objAt[i] >= 0 ? M.objs[M.objAt[i]] : null; if (!o || !NAV_NAT.test(o.k) || o.xact || (o.fp && o.fp.length > 4)) return false;
  const t = M.ter[i]; return !SOLID_T[t] && (L < 0 || t === T.STAIRS || M.lvl[i] === L);
}
function navBox(M, x, y, hw, hh, L, f) {
  const x0 = Math.floor((x - hw) / 16), x1 = Math.floor((x + hw) / 16), y0 = Math.floor((y - hh) / 16), y1 = Math.floor((y + hh) / 16);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (!f(M, tx, ty, L)) return false; return true;
}
function navLine(M, m, x, y) {   // ¿pasa el cuerpo entero en línea recta?
  const dx = x - m.x, dy = y - m.y, n = Math.ceil(Math.hypot(dx, dy) / 7), hw = m.hw || 4, hh = m.hh || 3, L = m.L; let a0 = -1, a1 = -1, b0 = -1, b1 = -1;
  for (let k = 1; k <= n; k++) { const px = m.x + dx * k / n, py = m.y + dy * k / n, x0 = (px - hw) >> 4, x1 = (px + hw) >> 4, y0 = (py - hh) >> 4, y1 = (py + hh) >> 4;
    if (x0 === a0 && x1 === a1 && y0 === b0 && y1 === b1) continue; a0 = x0; a1 = x1; b0 = y0; b1 = y1;   // mismas casillas que el paso anterior
    if (!navFree(M, x0, y0, L) || (x1 !== x0 && !navFree(M, x1, y0, L)) || (y1 !== y0 && (!navFree(M, x0, y1, L) || (x1 !== x0 && !navFree(M, x1, y1, L))))) return false; }
  return true;
}
const NAV_D = [[1, 0, 2], [-1, 0, 2], [0, 1, 2], [0, -1, 2], [1, 1, 3], [1, -1, 3], [-1, 1, 3], [-1, -1, 3]];
function navField(M, x, y, L, vivo) {
  const tx = Math.floor(x / 16), ty = Math.floor(y / 16); let old = null, F = null;
  for (const f of NAV.F) if (f.M === M && f.L === L && f.vivo === vivo) { if (f.tx === tx && f.ty === ty) { F = f; break; } if (vivo) old = f; }
  if (F && G.t - F.t < (vivo ? 1.2 : 4) && G.t >= F.t) { F.u = G.t; return F; }
  if (old && G.t - old.t < 0.25 && G.t >= old.t) return old;              // tú te mueves: como mucho 4 búsquedas por segundo
  if (NAV.fr === G.frame && NAV.n >= 2) return F || old;                  // y 2 por fotograma en total
  if (NAV.fr !== G.frame) { NAV.fr = G.frame; NAV.n = 0; } NAV.n++; NAV.busq++;
  const R = NAV.R, W = R * 2 + 1; F = F || old;
  if (!F) { if (NAV.F.length < 8) NAV.F.push(F = { d: new Int16Array(W * W) }); else { F = NAV.F.reduce((a, b) => (a.u || 0) < (b.u || 0) ? a : b); } }
  F.M = M; F.L = L; F.vivo = vivo; F.tx = tx; F.ty = ty; F.t = F.u = G.t; const D = F.d; D.fill(-1);
  const B = [[], [], [], []]; D[R * W + R] = 0; B[0].push(R * W + R); let c = 0, vac = 0;
  while (vac < 4) { const q = B[c & 3]; if (!q.length) { c++; vac++; continue; } vac = 0; B[c & 3] = [];
    for (const i of q) { if (D[i] !== c) continue; const ix = i % W, iy = (i - ix) / W;
      for (let q8 = 0; q8 < 8; q8++) { const v8 = NAV_D[q8], ax = v8[0], ay = v8[1], w = v8[2], nx = ix + ax, ny = iy + ay; if (nx < 0 || ny < 0 || nx >= W || ny >= W) continue; const j = ny * W + nx, nd = c + w; if (D[j] >= 0 && D[j] <= nd) continue;
        const wx = tx - R + nx, wy = ty - R + ny; if (!navFree(M, wx, wy, L)) continue; if (w === 3 && (!navFree(M, wx - ax, wy, L) || !navFree(M, wx, wy - ay, L))) continue;
        D[j] = nd; B[nd & 3].push(j); } }
    if (!B[c & 3].length) c++; }
  return F;
}
const navAt = (F, tx, ty) => { const R = NAV.R, x = tx - F.tx + R, y = ty - F.ty + R; return x < 0 || y < 0 || x > R * 2 || y > R * 2 ? -1 : F.d[y * (R * 2 + 1) + x]; };
// siguiente punto del camino: el más lejano al que se llega recto (así no van a saltitos de casilla en casilla)
function navNext(M, m, F) {
  let tx = Math.floor(m.x / 16), ty = Math.floor(m.y / 16), d = navAt(F, tx, ty); const ox = tx, oy = ty, P = [];
  if (d < 0) { let b = 1e9; for (const [ax, ay] of NAV_D) { const v = navAt(F, tx + ax, ty + ay); if (v >= 0 && v < b) { b = v; P[0] = [tx + ax, ty + ay]; } } if (!P.length) return null; [tx, ty] = P[0]; d = b; }
  for (let k = 0; k < 6 && d > 0; k++) { let b = d, bx = 0, by = 0; for (const [ax, ay, w] of NAV_D) { const v = navAt(F, tx + ax, ty + ay); if (v < 0 || v + w > d || v >= b) continue; if (w === 3 && (!navFree(M, tx + ax, ty, m.L) || !navFree(M, tx, ty + ay, m.L))) continue; b = v; bx = ax; by = ay; } if (b === d) break; d = b; tx += bx; ty += by; P.push([tx, ty]); }
  for (let k = P.length - 1; k >= 0; k = k > 3 ? k - 2 : k - 1) { const x = P[k][0] * 16 + 8, y = P[k][1] * 16 + 8; if (navLine(M, m, x, y)) return [x, y]; }
  const cx = ox * 16 + 8, cy = oy * 16 + 8; if (Math.hypot(cx - m.x, cy - m.y) > 2) return [cx, cy]; return P.length ? [P[0][0] * 16 + 8, P[0][1] * 16 + 8] : null;
}
function navHacia(m, x, y, dx, dy, L) { const ax = x - m.x, ay = y - m.y, l = Math.sqrt(ax * ax + ay * ay); return l > 1 && (ax * dx + ay * dy) > 0.985 * l * L; }
hookAround('moveEnt', (next, M, m, dx, dy) => {
  if (!m || m.type !== 'mob' || !NAV.on || m.ghost || m.dying || !M || M !== G.map || (!dx && !dy)) return next(M, m, dx, dy);
  const st = m.state; if ((st !== 'chase' && st !== 'return' && st !== 'fight' && st !== 'idle') || m.dash || (m._ndt && (m.kbx || m.kby) && dx === m.kbx * m._ndt)) return next(M, m, dx, dy);
  const P = G.P, L = Math.sqrt(dx * dx + dy * dy);
  const vivo = st !== 'return' && navHacia(m, P.x, P.y, dx, dy, L), g = vivo ? P : m.home && st !== 'chase' && !m.wt && navHacia(m, m.home.x, m.home.y, dx, dy, L) ? m.home : null;
  const fly = !!(m.def && m.def.fly);
  if (!g) { if (fly && navBox(M, m.x + dx, m.y + dy, m.hw || 4, m.hh || 3, m.L, navNat)) { m.x += dx; m.y += dy; return true; } return next(M, m, dx, dy); }
  // atravesar solo objetos naturales: los que vuelan siempre; los demás, si llevan rato encerrados
  if (fly || m._ngh > G.t) { if (navBox(M, m.x + dx, m.y + dy, m.hw || 4, m.hh || 3, m.L, navNat)) { m.x += dx; m.y += dy; return true; } return next(M, m, dx, dy); }
  if (!(m._nvT > G.t) || m._nvT > G.t + 1 || m._nvG !== g) { m._nvG = g; m._nvT = G.t + 0.22 + Math.random() * 0.12; m._nv = null; m._nvNo = 0;
    if (Math.hypot(g.x - m.x, g.y - m.y) < NAV.R * 16 && !navLine(M, m, g.x, g.y)) { const F = navField(M, g.x, g.y, m.L, vivo); if (F) { m._nv = navNext(M, m, F); m._nvNo = m._nv ? 0 : 1; } } }
  const w = m._nv; let vx = dx, vy = dy; if (!w && m._nvD) { if (m._nvDt > G.t && m._nvDt < G.t + 1) m.dir = m._nvD; else m._nvD = null; }
  if (w) { const ax = w[0] - m.x, ay = w[1] - m.y, l = Math.hypot(ax, ay); if (l > 0.4) { const s = Math.min(L, l); vx = ax / l * s; vy = ay / l * s; 
      // la cara cambia solo si el giro es claro (sin parpadear en las diagonales)
      const h = m._nvD === 'left' || m._nvD === 'right', X = Math.abs(ax), Y = Math.abs(ay); if (l > 4 && (!m._nvD || !(m._nvDt > G.t) || m._nvDt > G.t + 1) && (!m._nvD || (h ? Y > X * 1.4 || (ax > 0) !== (m._nvD === 'right') : X > Y * 1.4 || (ay > 0) !== (m._nvD === 'down')))) { const o = m._nvD; mobFace(m, ax, ay); m._nvD = m.dir; if (o !== m.dir) m._nvDt = G.t + 0.4; }
      if (m._nvD) m.dir = m._nvD; } if (l <= L + 0.6) m._nvT = 0; }
  const x0 = m.x, y0 = m.y, ok = next(M, m, vx, vy);
  // ¿avanza de verdad? (deslizarse arriba y abajo contra un tronco no cuenta)
  const adv = Math.abs(m.x - x0) + Math.abs(m.y - y0) > L * 0.3; if (adv && !m._nvNo) m._nst = Math.max(0, (m._nst || 0) - 0.03); else m._nst = (m._nst || 0) + (m._ndt || 0.016);
  if (m._nst > 0.9) { m._nst = 0; const l = Math.hypot(g.x - m.x, g.y - m.y) || 1, ux = (g.x - m.x) / l * 12, uy = (g.y - m.y) / l * 12; if (navBox(M, m.x + ux, m.y + uy, m.hw || 4, m.hh || 3, m.L, navNat)) m._ngh = G.t + 1.2; }
  return ok;
});
hookBefore('updateMob', (m, dt) => { if (!m || m.type !== 'mob') return; m._ndt = dt;
  // los que embisten no arrancan contra un árbol: primero buscan sitio
  if (NAV.on && m.state === 'chase' && m.cd <= dt && m.def && m.def.ai === 'charge' && !m.boss && !m.def.fly && G.map && G.P && G.P.map === m.map && dist2(m.x, m.y, G.P.x, G.P.y) < 12000 && !navLine(G.map, m, G.P.x, G.P.y)) m.cd = 0.2 + dt; });
// paseando: si topan con algo, eligen otro sitio enseguida en vez de seguir empujando
hookAfter('updateMob', (r, m) => { if (NAV.on && m && m.state === 'idle' && m.wt && m.stuck > 0.15 && !m.boss) { m.wt = null; m.stuck = 0; setAnim(m, 'idle'); } });
