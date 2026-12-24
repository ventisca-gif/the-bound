// ============================================================
// 8.11 (Sergio: «las armas secundarias se podrían usar en PvP, sería un acompañamiento… que esté balanceado su cooldown
// y ponga efecto frío celeste a los enemigos o jugadores»).
// - Armas secundarias en PvP: si no hay monstruos cerca y hay un rival a 220 px, el arma le lanza su proyectil (el dibujo
//   de su icono, o bolas de nieve en el cañón). Daño total por uso = 1,3 × ataque (antes del ×0,3 y PVP_CLS de pvpHit):
//   unos 1-2 golpes normales cada 15-45 s, o sea +3-6 % de daño: acompaña, no decide. Recarga ×1,5 en PvP.
//   La galleta cura el 16 % (PVP_HEAL) y recarga 90 s.
// - Frío: el cañón y la Tormenta de Nieve mandan c:1 con el golpe; el rival se ralentiza 1,6 s y al 4.º golpe queda
//   congelado 0,6 s (P.rootT). Los monstruos con frío (xskChill) y los jugadores llevan un halo celeste con copos.
// - Habilidades de Navidad en PvP: lo que golpea a monstruos (xskHit) golpea también al rival con ×0,7. Estrella: cura ×0,4.
// Coste: nada sin PvP ni frío; con frío, un drawImage cacheado por objetivo.
// ============================================================
const SEC11 = { b: [], chill: new Map(), my: 0, myN: 0, halo: null };
const SEC11_PROF = { xmcanon: { n: 4, cold: 1, snow: 1 }, xmlanza: { n: 3 } };
const XSK_PVP = 0.7;
function sec11Foe(r) { if (typeof pvpOn !== 'function' || !pvpOn()) return null; const P = G.P; let best = null, bd = r * r; for (const t of pvpTargets()) { const d = dist2(t.x, t.y, P.x, P.y); if (d < bd) { bd = d; best = t; } } return best; }
function sec11Hit(r, dmg, cold) { const n0 = PVP.seq; pvpHit(r, dmg); if (cold && PVP.seq !== n0) { const h = PVP.out[PVP.out.length - 1]; if (h) h.c = 1; SEC11.chill.set(r, G.t + 2.2); } }
function sec11Shoot(P, D, id, r) { const pf = SEC11_PROF[D.k] || { n: 2 }, dmg = P.S.atk * 1.3 / pf.n;
  P.dir = dirFromVec(r.x - P.x, r.y - P.y);
  for (let i = 0; i < pf.n; i++) delayAct(i * 0.26, () => { if (!G.P || G.P.dead) return; SEC11.b.push({ x: P.x, y: P.y - 8, r, id, dmg, cold: pf.cold, snow: pf.snow, map: G.map.id, a: 0, t: 0 }); sfx('swing'); });
  delayAct(0, () => { const cd = D.cd * 1.5; RZ9.cd = G.t + cd; RZ9.cdMax = cd; rz9SecRefresh(true); }); }
for (const k in RZ9_FX) { const f = RZ9_FX[k]; if (f.s11 || k === 'xmgal') continue; const w = function (P, D, id) {
    if (rz9Pvp() && !nearestMob(P.x, P.y, 220)) { const r = sec11Foe(220); if (!r) return f.apply(this, arguments); sec11Shoot(P, D, id, r); if (typeof xmHoldSet === 'function') xmHoldSet(id); return true; }
    return f.apply(this, arguments); }; w.s11 = 1; RZ9_FX[k] = w; }
V33_TICKS.push(dt => { if (!SEC11.b.length) return; dt = dt || 0.016; for (const b of SEC11.b) { const r = b.r; b.t += dt; b.a += dt * 12;
    if (b.map !== G.map.id || !r || !isFinite(r.x) || !isFinite(r.y) || r.dead || r.map !== G.map.id || b.t > 2) { b.dead = 1; continue; }
    const dx = r.x - b.x, dy = (r.y - 10) - b.y, L = Math.hypot(dx, dy), sp = 300 * dt;
    if (L <= sp + 6) { b.dead = 1; sec11Hit(r, b.dmg, b.cold); burst(r.x, r.y - 12, 8, { sp: 50, up: 30, g: 80, life: 0.45, c: b.cold ? ['#ffffff', '#bfe6ff', '#7fd0ff'] : ['#ffd23a', '#ffffff', '#ff6a7a'] }); }
    else { b.x += dx / L * sp; b.y += dy / L * sp; } }
  for (let i = SEC11.b.length - 1; i >= 0; i--) if (SEC11.b[i].dead) SEC11.b.splice(i, 1); });
// habilidades de Navidad contra el rival
hookAfter('xskHit', (n, x, y, r, dmg, o) => { if (!rz9Pvp() || !(dmg > 0)) return; for (const t of pvpTargets()) if (Math.hypot(t.x - x, t.y - y) <= r + 10) sec11Hit(t, dmg * XSK_PVP, !!(o && o.slow)); });
// recibir frío de otro jugador
hookBefore('hurtPlayer', (base, src) => { if (!src || !src.pvp || !src.c) return; const P = G.P; if (!P || P.dead) return;
  SEC11.myN = (SEC11.my > G.t ? SEC11.myN : 0) + 1; SEC11.my = G.t + 2.2; P.slowT = Math.max(P.slowT || 0, 1.6);
  if (SEC11.myN >= 4) { SEC11.myN = 0; P.rootT = Math.max(P.rootT || 0, 0.6); floatText(P.x, P.y - 40, L2('¡CONGELADO!', 'FROZEN!'), '#9ae8ff'); } });
hookAfter('xskChill', (r, m) => { if (m) SEC11.chill.set(m, G.t + (m.freeze > 0 ? m.freeze + 0.5 : 2.2)); });
// halo celeste (hecho una vez a 2×)
function sec11Halo() { if (SEC11.halo) return SEC11.halo; const c = mkCanvas(48, 24), g = c.getContext('2d');
  const gr = g.createRadialGradient(24, 12, 2, 24, 12, 22); gr.addColorStop(0, 'rgba(190,235,255,0.55)'); gr.addColorStop(0.7, 'rgba(120,205,255,0.3)'); gr.addColorStop(1, 'rgba(120,205,255,0)');
  g.fillStyle = gr; g.beginPath(); g.ellipse(24, 12, 23, 11, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(220,245,255,0.8)'; g.lineWidth = 1; g.beginPath(); g.ellipse(24, 12, 17, 7, 0, 0, 7); g.stroke();
  return (SEC11.halo = c); }
function sec11Flakes(x, y, k) { ctx.fillStyle = '#e8f8ff'; for (let i = 0; i < 3; i++) { const a = G.t * 2.2 + i * 2.09 + k, fx = Math.round(x + Math.cos(a) * 9), fy = Math.round(y - 14 + Math.sin(a * 1.3) * 7 - ((G.t * 14 + i * 9) % 18)); ctx.fillRect(fx, fy, 2, 2); ctx.fillRect(fx - 1, fy + 0.5, 4, 1); } }
WORLD_DRAW.push((cx, cy) => { const P = G.P; if (!P) return; const H = SEC11.chill.size || SEC11.my > G.t || SEC11.b.length; if (!H) return; const halo = sec11Halo();
  const one = (x, y, k) => { ctx.globalAlpha = 0.9; ctx.drawImage(halo, Math.round(x - cx - 12), Math.round(y - cy - 6), 24, 12); ctx.globalAlpha = 1; sec11Flakes(Math.round(x - cx), Math.round(y - cy), k); };
  for (const [e, t] of SEC11.chill) { if (t < G.t || e.dying || e.dead || e.remove || (e.map !== undefined && e.map !== G.map.id)) { SEC11.chill.delete(e); continue; } one(e.x, e.y, (e.x | 0) % 7); }
  if (SEC11.my > G.t && !P.dead) one(P.x, P.y, 1);
  if (SEC11.b.length) { const sn = typeof xmBallSpr === 'function' ? xmBallSpr() : null; ctx.imageSmoothingEnabled = false;
    for (const b of SEC11.b) { const x = Math.round(b.x - cx), y = Math.round(b.y - cy); if (b.snow && sn) { ctx.drawImage(sn, x - 5, y - 5, 10, 10); continue; } const im = typeof xmHoldImg === 'function' ? xmHoldImg(b.id) : null; if (!im) continue;
      ctx.save(); ctx.translate(x, y); ctx.rotate(b.a); ctx.drawImage(im, -6, -6, 12, 12); ctx.restore(); } } });
