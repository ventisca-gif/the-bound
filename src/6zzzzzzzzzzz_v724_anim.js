// ================= 7.24: ANIMACIÓN MÁS VIVA (paso 2 que aprobó Sergio con muestras) =================
// Sergio vio las muestras (caminata y golpe) y dijo: «me gusta así, pero el polvo que salga poco y a veces ni salga,
// y sin el destello blanco».
//  · Caminata: mismos 4 cuadros, mismo orden y mismo ritmo (regla de AGENTS.md); solo cambian las poses. Los brazos
//    se balancean más, contrarios a la pierna; el pie que pasa se levanta un poco; de perfil, la cabeza se adelanta
//    1 px en cada pisada. Sirve para todas las estructuras de BODY_T y para los NPC (drawHero y drawHumanoid usan poseFor).
//  · Polvo: a veces, al pisar caminando (pocas nubecitas, partículas aparte del sprite). Nada en el agua ni montado.
//  · Golpes: al recibir daño (jugador) o al golpear (monstruos que no son jefes), retroceso visual corto hacia atrás
//    con un temblor; el jugador además suelta una chispa naranja. Es solo dibujo: la posición real no cambia.
//    El parpadeo de antes (flash) se queda como estaba; no se añade el destello blanco de la muestra.
hookAfter('poseFor', (ps, dir, anim, f) => {
  if (anim !== 'walk' || !ps) return; f = f | 0;
  if (dir === 'left' || dir === 'right') {
    const s = [-3, 0, 3, 0][f] || 0;
    ps.lfy = f === 1 ? -2 : 0; ps.rfy = f === 3 ? -2 : 0;
    ps.lax = -s * 1.3; ps.rax = s * 1.3; ps.lay = s > 0 ? -2 : 0; ps.ray = s < 0 ? -2 : 0; ps.lean = f % 2 === 0 ? 1 : 0;
  } else {
    const a = f === 0 ? 1 : f === 2 ? -1 : 0, b = f === 1 ? 1 : f === 3 ? -1 : 0;
    ps.lfy = a < 0 ? -2 : b < 0 ? -1 : 0; ps.rfy = a > 0 ? -2 : b > 0 ? -1 : 0;
    ps.lay = a > 0 ? 3 : a < 0 ? -3 : b ? 1 : 0; ps.ray = a ? -ps.lay : 1; ps.lax = a > 0 ? -1 : a < 0 ? 1 : 0; ps.rax = -ps.lax;
  }
});
// polvo al pisar: solo en los cuadros de apoyo (0 y 2), y casi siempre no
const V724_DUST = ['#d8c8a0', '#c8b48a', '#e6dcc0'];
hookAfter('updatePlayer', () => { try {
  const P = G.P; if (!P || P.dead || P.riding || P.swim || P.anim !== 'walk') { if (P) P.v724f = -1; return; }
  const f = P.af | 0; if (f === P.v724f) return; P.v724f = f;
  if ((f !== 0 && f !== 2) || Math.random() > 0.22 || (typeof OPT !== 'undefined' && OPT.on && Math.random() < 0.5)) return;
  const back = P.dir === 'left' ? 1 : P.dir === 'right' ? -1 : 0, fx = P.x + back * 4 + (back ? 0 : (f ? 2 : -2)), n = 1 + (Math.random() < 0.5 ? 1 : 0);
  for (let k = 0; k < n; k++) part(fx + (Math.random() - 0.5) * 3, P.y - 1, { vx: back * (6 + Math.random() * 6) + (Math.random() - 0.5) * 6, vy: -2 - Math.random() * 3, vz: 4, life: 0.32 + Math.random() * 0.12, c: V724_DUST[k % 3], s: 2 });
} catch (e) { if (typeof errOnce === 'function') errOnce('v724 polvo', e); } });
// retroceso visual
function v724Kick(e, sx, sy) { let dx = e.x - sx, dy = e.y - sy; const L = Math.hypot(dx, dy); if (!(L > 0.1)) { dx = e.dir === 'left' ? 1 : e.dir === 'right' ? -1 : 0; dy = e.dir === 'up' ? 1 : e.dir === 'down' ? -1 : 0; } else { dx /= L; dy /= L; } e.v724kb = { t: G.t, dx, dy }; }
hookAfter('hurtPlayer', (r, base, src) => { try { const P = G.P; if (!P || P.lastHurt !== G.t) return;
  const s = src && typeof src.x === 'number' ? src : null; v724Kick(P, s ? s.x : P.x, s ? s.y : P.y);
  burst(P.x - P.v724kb.dx * 5, P.y - 14 - P.v724kb.dy * 4, 5, { c: ['#ffd27a', '#ffb040', '#ff9a30'], sp: 45, life: 0.22, s: 1 });
} catch (e) { if (typeof errOnce === 'function') errOnce('v724 golpe', e); } });
hookAfter('hitMob', (r, m) => { try { if (r > 0 && m && !m.boss && G.P) v724Kick(m, G.P.x, G.P.y); } catch (e) { } });
hookAround('drawEnt', (next, e, cx, cy) => {
  const k = e && e.v724kb; if (!k) return next(e, cx, cy);
  const t = G.t - k.t; if (t < 0 || t > 0.3) { e.v724kb = null; return next(e, cx, cy); }
  const u = 1 - t / 0.3, amp = 3 * u * u, sh = t < 0.1 ? ((t * 60) | 0) % 2 ? 1 : -1 : 0;
  return next(e, cx - Math.round(k.dx * amp) - sh, cy - Math.round(k.dy * amp));
});
