// ---------- motor: los efectos viejos de estas habilidades siguen saliendo (daño, red y partidas con versiones
// anteriores no cambian), pero aquí no se pintan: en su lugar, y en el mismo sitio y momento, van los dibujos nuevos ----------
// FZ.E[id] = { c(I, w): al lanzar (w: quien lanza), area/slash/field/bolt/fall/boom/ring(I, f, n): cada efecto viejo, proj(e, x, y, t) }
const FZ_MAX = 60;
// por cuadro se gastan como mucho unos 7 ms en preparar dibujos nuevos; lo que falte aparece en los cuadros siguientes
const fzLoza = () => { if (FZ.fr !== G.frame) { FZ.fr = G.frame; FZ.ft = 0; } FZ.dr = 1; };
function fzAdd(I, o) { const F = G.fx; let n = 0; for (let i = 0; i < F.length; i++) if (F[i].type === 'fz') n++; if (n >= FZ_MAX) return null; const f = Object.assign({ type: 'fz', t: 0, dur: 0.6, x: I.x, y: I.y }, o); F.push(f); return f; }
function fzInst(id, net) { const k = net ? id + '~' + net : id; let I = FZ.I[k]; if (!I || I.map !== (G.map && G.map.id) || G.t - I.t0 > 4 || G.t < I.t0) I = FZ.I[k] = { id, t0: G.t, map: G.map && G.map.id, n: {}, x: 0, y: 0, net: !!net }; return I; }
const FZ_OLD = { slash: 1, ring: 1, field: 1, bolt: 1, beam: 1, boom: 1, fall: 1, note: 1, line: 1, v8c: 1 };
function fzEvent(id, f, net) { const E = FZ.E[id], I = fzInst(id, net), e = SK[id].eff; f.fz0 = 1; if (f.light) f.light = 0;
  let k = f.type; if (k === 'v8c' || k === 'beam' || k === 'line' || k === 'note') return; if (k === 'ring' && f.r >= (e.r || 1e9) * 0.9) k = 'area'; if (k === 'slash' && e.k === 'spin' && Math.abs(f.r - e.r * 0.8) > 1) return;
  const n = I.n[k] = (I.n[k] || 0) + 1; if (E[k]) { I.x = f.x; I.y = f.y; E[k](I, f, n); } }
if (!FZ.on) { FZ.on = 1;
  hookBefore('useSkill', slot => { const P = G.P, id = P && P.slots && P.slots[slot]; FZ.cur = null; if (!id || !FZ.E[id] || (P.cds[id] || 0) > 0) return; FZ.cur = id; FZ.I[id] = null; FZ.x0 = P.x; FZ.y0 = P.y; });
  hookAfter('useSkill', (r, slot) => { const id = FZ.cur, P = G.P; FZ.cur = null; if (!id || !((P.cds[id] || 0) > 0)) return; const E = FZ.E[id]; if (E.c) { const I = fzInst(id, 0); I.x0 = FZ.x0; I.y0 = FZ.y0; I.x = P.x; I.y = P.y; E.c(I, P, P.dir); } });
  hookAround('hitMob', (next, ...a) => { FZ.hit++; try { return next(...a); } finally { FZ.hit--; } });
  hookAfter('addFx', (r, o) => { if (FZ.hit || !o || !FZ_OLD[o.type]) return; const id = o.svId || FZ.cur || (typeof svContext !== 'undefined' && svContext && svContext.id); if (!id || !FZ.E[id]) return; const f = G.fx[G.fx.length - 1]; if (f && f.type === o.type) fzEvent(id, f, o.net ? 1 : 0); });
  hookAround('burst', (next, x, y, n, o) => { const id = !FZ.hit && (FZ.cur || (typeof svContext !== 'undefined' && svContext && svContext.id) || (o && o.svId)); if (!id || !FZ.E[id]) return next(x, y, n, o); const L = G.parts.length; next(x, y, n, o); if (G.parts.length > L) G.parts.length = L; });
  hookBefore('drawFx', (f, cx, cy) => { if (f.fz0) return HOOK_SKIP; if (f.type !== 'fz') return; ctx.imageSmoothingEnabled = false; fzLoza(); f.d(f.x - cx, f.y - cy, Math.min(1, f.t / f.dur), f.t, f); FZ.dr = 0; ctx.globalAlpha = 1; return HOOK_SKIP; });
  hookBefore('svDrawEffect', D => { if (D && FZ.E[D.id]) return HOOK_SKIP; });
  hookBefore('drawProj', (e, cx, cy) => { const E = e.svId && FZ.E[e.svId]; if (!E || !E.proj) return; ctx.imageSmoothingEnabled = false; fzLoza(); E.proj(e.ang, e.x - cx, e.y - cy - (e.z || 0), e.t || 0); FZ.dr = 0; ctx.globalAlpha = 1; return HOOK_SKIP; });
  // lo que lanzan los demás jugadores llega con el nombre de la habilidad
  hookAround('nfxPlay', (next, r, ev) => { const id = ev && (ev.id || ev.svId || (ev.o && ev.o.svId)), E = id && FZ.E[id]; if (!E || !SK[id] || SK[id].cls !== r.cls) return next(r, ev);
    if (ev.k === 'sv') { next(r, ev); const I = fzInst(id, 1); if (E.c && !I.sv) { I.sv = 1; I.x0 = I.x = r.x; I.y0 = I.y = r.y; E.c(I, r, DIRS.includes(ev.dir) ? ev.dir : r.dir); } r.fzT = G.t; return; }
    if (ev.k === 'p' && E.proj) { const a = +ev.a || 0, v = svClamp(+ev.v || 200, 20, 900), M = G.map; G.fx.push({ type: 'fz', net: 1, t: 0, dur: svClamp(+ev.l || 0.9, 0.1, 3), x: svClamp(+ev.x || 0, 0, M.w * 16), y: svClamp(+ev.y || 0, 0, M.h * 16), d: (x, y, k, t) => E.proj(a, x + Math.cos(a) * v * t, y + Math.sin(a) * v * t - 12, t) }); return; }
    return next(r, ev); });
  hookBefore('extraRecv', (r, pr) => { if (r && pr && pr.v8 && G.t - (r.fzT || -9) < 2.5) { r.v8s = +pr.v8.s || r.v8s; r.v8n = 99; r.v8c = 1; } });
  // los números de estas habilidades suben por encima del nombre y se reparten, para no tapar el dibujo
  hookAround('floatText', (next, x, y, s, col, big) => { const id = FZ.hit && (FZ.cur || (typeof svContext !== 'undefined' && svContext && svContext.id)); if (!id || !FZ.E[id] || !/^\d/.test(String(s))) return next(x, y, s, col, big); FZ.nu = ((FZ.nu || 0) + 1) % 5; const e = SK[id].eff, m = e.hits || e.ticks || e.n > 3; return next(x + (m ? [0, -20, 20, -10, 10][FZ.nu] : 0), y - 24 - (m ? FZ.nu * 3 : 0), s, col, big); });
  // los dibujos de tus habilidades equipadas se preparan en ratos libres, uno por vez
  let wt = 0, wk = ''; V33_TICKS.push(dt => { wt += dt || 0.016; if (wt < 0.12) return; wt = 0; const P = G.P; if (!P || !P.slots || titleMode) return; const k = P.slots.join(); if (k !== wk) { wk = k; FZ.warm = []; for (const id of P.slots) for (const n of (FZ.E[id] && FZ.E[id].w) || []) for (let i = 0; i < FZ.def[n].n; i++) if (!FZ.spr.has(n + i)) FZ.warm.push([n, i]); }
    let q; while ((q = FZ.warm.shift()) && FZ.spr.has(q[0] + q[1])); if (q) fzS(q[0], q[1]); });
}
