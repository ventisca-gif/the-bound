// ============================================================
// 8.50 · MÁS FLUIDO SIN PERDER NITIDEZ (Ventisca: «si es posible optimizar algo sin perder nitidez hazlo»). Todo se ve igual:
//  a) Hierba con viento: eran miles de fillRect de un punto por fotograma. Ahora cada trozo de 128 px guarda su dibujo y se rehace
//     15 veces por segundo (por turnos): las puntas saltan de punto en punto unas 3 veces por segundo, así que no se nota.
//  b) Huellas y animalitos: de 2 a 13 fillRect y un texto de color cada uno → un dibujo guardado por tipo.
// ============================================================
const FLU = { g: new Map(), n: 0, s: new Map() };
hookBefore('v718DrawGrass', (M, cx, cy) => { const k = V718.wind; if (k < 0.22 || !M || !M._v718g || v718Opt()) return HOOK_SKIP; if (FLU.M !== M) { FLU.M = M; FLU.g.clear(); }
  const c0 = Math.floor(cx / 128), c1 = Math.floor((cx + VW) / 128), r0 = Math.floor(cy / 128), r1 = Math.floor((cy + VH) / 128), w = G.t * (3 + k * 3), a = k * 1.4, b = V718.wdir * k, now = performance.now(); FLU.n++;
  for (let ry = r0; ry <= r1; ry++) for (let rx = c0; rx <= c1; rx++) { const q = rx + ',' + ry, tips = M._v718g.get(q); if (!tips || !tips.length) continue; let c = FLU.g.get(q);
    if (!c) { if (FLU.g.size > 40) for (const [z, v] of FLU.g) if (v.n < FLU.n - 2) FLU.g.delete(z); const cv = mkCanvas(136, 128); c = { cv, g: cv.getContext('2d'), t: 0, n: 0, tips: null }; FLU.g.set(q, c); }
    if (now - c.t > 66 || c.tips !== tips || c.n < FLU.n - 1) { c.t = c.tips === tips && c.n === FLU.n - 1 ? now : now - ((rx * 3 + ry * 5) & 3) * 16; c.tips = tips; const g = c.g, X0 = rx * 128 - 4, Y0 = ry * 128; g.clearRect(0, 0, 136, 128); let last = null, cs = tips._cs; if (!cs) { cs = tips._cs = []; for (let i = 0; i < tips.length; i += 6) cs.push(`rgb(${tips[i + 2]},${tips[i + 3]},${tips[i + 4]})`); }
      for (let i = 0, j = 0; i < tips.length; i += 6, j++) { const X = tips[i], Y = tips[i + 1], dx = Math.round(Math.sin(w + X * 0.09 + Y * 0.05) * a + b * (1.2 - tips[i + 5] * 0.25)); if (!dx) continue; const s = cs[j]; if (s !== last) { g.fillStyle = s; last = s; } g.fillRect(X - X0 + dx, Y - Y0, 1, 1); } }
    c.n = FLU.n; ctx.drawImage(c.cv, rx * 128 - 4 - cx, ry * 128 - cy); }
  return HOOK_SKIP; });
// dibujo guardado: f(g) pinta con el origen en (8, 12)
function fluSpr(k, f) { let c = FLU.s.get(k); if (!c) { if (FLU.s.size > 300) FLU.s.clear(); c = mkCanvas(18, 16); const g = c.getContext('2d'); g.translate(8, 12); f(g); FLU.s.set(k, c); } return c; }
hookBefore('v718DrawFeet', (M, cx, cy) => { const L = V718.fp; if (!L.length) return HOOK_SKIP; const now = G.t, A0 = ctx.globalAlpha; let cut = 0;
  for (const f of L) { const a = 1 - (now - f.t) / f.life; if (a <= 0) { cut++; continue; } if (f.m !== M.id) continue; const s = v718Scr(f.x, f.y, cx, cy, 4); if (!s) continue; const C = f.c, D = f.c2;
    const v = f._sp || (f._sp = fluSpr(`p${f.k}${f.h ? 1 : 0}${f.big ? 1 : 0}${C}/${D}`, g => { g.fillStyle = v718Css(C, 1); if (f.k === 'h') { if (f.h) g.fillRect(-1, 0, 3, 2); else g.fillRect(0, -1, 2, 3); g.fillStyle = v718Css(D, 0.6); if (f.h) g.fillRect(-1, 2, 3, 1); else g.fillRect(0, 2, 2, 1); } else { const b = f.big ? 2 : 1; g.fillRect(0, 0, 1 + b, 1 + b); g.fillRect(-1 - b, -1 - b, b, b); g.fillRect(1 + b, -1 - b, b, b); g.fillRect(0, -2 - b, b, b); } }));
    ctx.globalAlpha = A0 * Math.min(0.8, a * 1.1); ctx.drawImage(v, s[0] - 8, s[1] - 12); }
  ctx.globalAlpha = A0; if (cut > 20) V718.fp = L.filter(f => now - f.t < f.life); return HOOK_SKIP; });
hookBefore('v718DrawCrit', (M, cx, cy) => { for (const c of V718.crit) { if (c.m !== M.id) continue; const s = v718Scr(c.x, c.y, cx, cy, 10); if (!s) continue; const x0 = s[0], gy = s[1], y = gy - Math.round(c.z), C = V718_CRIT[c.k].c, f = c.f > 0, run = c.st === 'run' && Math.floor(c.t * 12) % 2, z = c.z > 1;
    ctx.globalAlpha = c.a; ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(x0 - 3, gy, 6, 1);
    ctx.drawImage(fluSpr(`c${c.k}${f ? 1 : 0}${run ? 1 : 0}${z ? 1 : 0}`, g => { const R = (dx, dy, w, h, col) => { g.fillStyle = v718Css(col); g.fillRect(f ? dx : -dx - w + 1, dy, w, h); };
      if (c.k === 'conejo' || c.k === 'liebre') { R(-3, -4, 5, 3, C[0]); R(-3, -2, 5, 1, C[1]); R(1, -6, 3, 3, C[0]); R(1, -9, 1, 3, C[1]); R(2, -9, 1, 3, C[0]); R(3, -5, 1, 1, [30, 24, 20]); R(-4, -4, 1, 1, C[2]); if (run) R(-3, -1, 2, 1, C[1]); }
      else if (c.k === 'ardilla') { R(-2, -4, 4, 3, C[0]); R(2, -6, 2, 2, C[0]); R(3, -6, 1, 1, [30, 20, 14]); R(-5, -8, 2, 5, C[1]); R(-4, -9, 2, 2, C[1]); R(-1, -3, 2, 1, C[2]); if (run) R(-2, -1, 1, 1, C[1]); }
      else if (c.k === 'rana') { R(-2, -3, 5, 2, C[0]); R(-2, -1, 5, 1, C[1]); R(-1, -4, 1, 1, C[2]); R(2, -4, 1, 1, C[2]); R(2, -4, 1, 1, [20, 30, 10]); if (z) { R(-3, -1, 1, 2, C[1]); R(3, -1, 1, 2, C[1]); } }
      else { R(-4, -2, 7, 1, C[0]); R(-7, -1, 3, 1, C[1]); R(3, -3, 2, 2, C[0]); R(4, -3, 1, 1, C[2]); R(run ? -3 : -2, -1, 1, 1, C[1]); R(run ? 1 : 2, -1, 1, 1, C[1]); } }), x0 - 8, y - 12); }
  ctx.globalAlpha = 1; return HOOK_SKIP; });
