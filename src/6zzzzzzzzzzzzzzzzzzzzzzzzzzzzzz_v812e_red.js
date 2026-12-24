// ============================================================
// 8.12 · Que todo lo de Navidad se vea en el online y en el multijugador local (Sergio: «toda habilidad y todo se vea en
// el online y el multijugador local»).
// - La transformación Krampus ya viaja con tu aspecto (gearTiers/lkGear: forma y estado), como las demás.
// - Canal nuevo de efectos en la presencia (o.x12, el mismo mensaje que va a la sala online y por la conexión directa
//   local rtcSend): cada habilidad navideña, de Krampus, el cambio de forma y el arma secundaria en la mano mandan un
//   evento corto (tipo, posición, ángulo y, si hace falta, objetivos). Los demás dibujan el mismo efecto HD en tu
//   jugador: solo se ve (no hace daño ni da nada, para que no haya trampas).
// - Ligero: como mucho 6 eventos de los últimos 2,5 s, posiciones redondeadas, y los efectos de los demás se dibujan
//   con los mismos lienzos guardados (menos partículas en modo optimizado).
// ============================================================
const X12 = { out: [], seq: 0, fx: [] };
function x12Emit(k, o) { const P = G.P; if (!P || typeof netOnline !== 'function' || !netOnline()) return; const e = Object.assign({ s: ++X12.seq, k, x: Math.round(P.x), y: Math.round(P.y), t: G.t }, o || {}); X12.out.push(e); if (X12.out.length > 6) X12.out.shift(); try { netPresence(true); } catch (er) { } }
const x12Ang = () => { const P = G.P, m = nearestMob(P.x, P.y, 170); return +(m ? Math.atan2(m.y - P.y, m.x - P.x) : Math.atan2(DIRV[P.dir][1], DIRV[P.dir][0])).toFixed(2); };
const x12Near = (r, n) => G.ents.filter(m => m.type === 'mob' && !m.dying && m.map === G.map.id && !m.friendly && Math.hypot(m.x - G.P.x, m.y - G.P.y) < r).sort((a, b) => Math.hypot(a.x - G.P.x, a.y - G.P.y) - Math.hypot(b.x - G.P.x, b.y - G.P.y)).slice(0, n).map(m => [Math.round(m.x), Math.round(m.y)]);
// ---- enviar ----
hookAfter('socialPresence', (r, o) => { if (!o) return; const now = G.t; X12.out = X12.out.filter(e => now - e.t < 2.5); if (X12.out.length) o.x12 = X12.out.map(e => { const c = Object.assign({}, e); delete c.t; return c; }); });
// (después del lanzamiento: la Tormenta y el Trineo de 8.12 no llaman a la función original)
hookAfter('xskCast', (res, k) => { const P = G.P; if (!P) return; const o = { a: x12Ang() }; if (k === 'trineo' && XSKH.sled) { o.tx = Math.round(XSKH.sled.tx); o.ty = Math.round(XSKH.sled.ty); o.x = Math.round(XSKH.sled.x0); o.y = Math.round(XSKH.sled.y0); }
  if (k === 'regalos' && typeof XSKG !== 'undefined') o.g = XSKG.slice(-8).map(g => [Math.round(g.x), Math.round(g.y)]); x12Emit('xs_' + k, o); });
hookBefore('srCast', (id) => { const s = SK[id], e = s && s.eff; if (!e || !/^k(whip|chain|sack|night|bell|list)$/.test(e.k)) return; const P = G.P; if (!P || !P.skills[id]) return;
  const o = { a: x12Ang() }; if (e.k === 'kchain') o.g = x12Near(150, 3); if (e.k === 'ksack') o.g = x12Near(70, 1); if (e.k === 'klist') o.g = x12Near(150, 6); x12Emit(e.k, o); });
// tiene que ir antes que el gancho de Krampus (que devuelve HOOK_SKIP y corta los demás)
{ const H = HOOKS.srCast; if (H && H.before.length > 1) H.before.unshift(H.before.pop()); }
hookAfter('srSet', () => { const P = G.P; if (P && P.sr === 'krampus' && P.srF) x12Emit('ktr', { f: P.srF }); });
hookAfter('xmHoldSet', (r, id) => { if (id && ITEMS[id]) x12Emit('hold', { id, a: x12Ang() }); });
// ---- recibir ----
hookAfter('socialRecv', (res, r, pr) => { if (!r) return; const first = r.x12Seen === undefined; let mx = r.x12Seen || 0; const P = G.P;
  if (Array.isArray(pr.x12)) for (const e of pr.x12.slice(0, 6)) { if (!e || typeof e.k !== 'string' || !(e.s > (r.x12Seen || 0))) continue; mx = Math.max(mx, e.s | 0);
    if (first || !P || r.map !== P.map || !isFinite(+e.x) || !isFinite(+e.y) || Math.hypot(+e.x - P.x, +e.y - P.y) > 420) continue; x12Play(r, e); }
  r.x12Seen = Array.isArray(pr.x12) ? mx : (r.x12Seen === undefined ? 0 : r.x12Seen); });
const X12_DUR = { xs_nevada: 4, xs_trineo: 0.5, xs_regalos: 1.4, xs_estrella: 15, xs_canon: 1.2, kwhip: 0.45, kchain: 0.6, ksack: 3, knight: 8, kbell: 1.6, klist: 1.4, ktr: 0.7, hold: 1.5 };
function x12Play(r, e) { if (X12.fx.length > 30) X12.fx.shift(); const k = e.k, pts = Array.isArray(e.g) ? e.g.filter(p => Array.isArray(p) && isFinite(+p[0]) && isFinite(+p[1])).slice(0, 8).map(p => [+p[0], +p[1]]) : [];
  const f = { k, r, t: 0, dur: X12_DUR[k] || 1, x: +e.x, y: +e.y, a: +e.a || 0, g: pts, f: e.f | 0, id: typeof e.id === 'string' && ITEMS[e.id] ? e.id : null };
  if (k === 'xs_trineo') { f.tx = isFinite(+e.tx) ? +e.tx : f.x; f.ty = isFinite(+e.ty) ? +e.ty : f.y; }
  if (k === 'xs_regalos') { const C = ['#d8283a', '#2a8a4a', '#3a7ae0', '#ffd23a']; f.gifts = []; for (let i = 0; i < 8; i++) { const p = pts[i % Math.max(1, pts.length)]; f.gifts.push({ x: p ? p[0] : f.x + Math.cos(i * 0.785) * 50, y: p ? p[1] : f.y + Math.sin(i * 0.785) * 40, z: 120 + i * 18, c: C[i % 4], done: 0 }); } }
  if (k === 'ktr' || k === 'xs_estrella') burst(r.x, r.y - 14, OPT.on ? 10 : 26, { sp: 80, up: 60, g: 30, life: 0.8, c: k === 'ktr' ? ['#1a1216', '#3e2e34', '#c82434', '#ffffff'] : ['#ffd84a', '#ffffff', '#fff2b0'] });
  if (k === 'kbell') { f.n = 0; }
  X12.fx.push(f); }
V33_TICKS.push(dt => { if (!X12.fx.length) return; dt = dt || 0.016; for (const f of X12.fx) { f.t += dt;
    if (f.gifts) for (const g of f.gifts) if (!g.done) { g.z -= 260 * dt; if (g.z <= 0) { g.done = 1; if (!OPT.on) burst(g.x, g.y - 6, 10, { sp: 70, up: 60, g: 90, life: 0.7, c: ['#ff3a4a', '#ffd23a', '#3ad06a', '#4aa8ff', '#ffffff'], s: 2 }); } }
    if (f.k === 'xs_nevada' && !OPT.on && Math.random() < dt * 3) burst(f.r.x, f.r.y - 10, 4, { sp: 70, up: 20, g: 10, life: 0.5, c: ['#ffffff', '#bfe6ff'], s: 2 });
    if (f.k === 'xs_canon' && !f.shot) { f.shot = 1; } }
  for (let i = X12.fx.length - 1; i >= 0; i--) { const f = X12.fx[i]; if (f.t > f.dur || !f.r || f.r.map !== G.P.map) X12.fx.splice(i, 1); } });
WORLD_DRAW.push((cx, cy) => { if (!X12.fx.length) return; ctx.imageSmoothingEnabled = false;
  for (const f of X12.fx) { const r = f.r, rx = Math.round(r.x - cx), ry = Math.round(r.y - cy), k = f.k, t = f.t;
    try {
      if (k === 'xs_nevada') { const a = Math.min(1, t / 0.3, (f.dur - t) / 0.4); ctx.globalAlpha = a; const sw = xskhSpr('swirl'); ctx.save(); ctx.translate(rx, ry - 6); ctx.scale(1, 0.45); ctx.rotate(t * 3.2); ctx.drawImage(sw, -60, -60, 120, 120); ctx.restore();
        const fl = xskhSpr('flake'), f2 = xskhSpr('flake2'), n = OPT.on ? 6 : 12; for (let i = 0; i < n; i++) { const ring = i % 2, an = t * (ring ? -3.4 : 4.6) + i * (6.283 / n) * 2, R = ring ? 34 : 52; ctx.drawImage(ring ? f2 : fl, Math.round(rx + Math.cos(an) * R - 5), Math.round(ry - 6 + Math.sin(an) * R * 0.45 - (ring ? 10 : 4) - 5), ring ? 8 : 12, ring ? 8 : 12); } ctx.globalAlpha = 1; }
      else if (k === 'xs_trineo') { const kk = Math.min(1, t / 0.32), e = 1 - (1 - kk) * (1 - kk), x = Math.round(f.x + (f.tx - f.x) * e - cx), y = Math.round(f.y + (f.ty - f.y) * e - cy); ctx.globalAlpha = Math.min(1, (f.dur - t) / 0.18); ctx.save(); ctx.translate(x, y); if (Math.cos(f.a) < 0) ctx.scale(-1, 1); ctx.drawImage(xskhSpr('sled'), -26, -12, 52, 32); ctx.restore(); ctx.globalAlpha = 1; }
      else if (k === 'xs_regalos') { const sh = xskhSpr('shadow'); for (const g of f.gifts) if (!g.done) { const s = Math.max(0.35, 1 - g.z / 280); ctx.drawImage(sh, Math.round(g.x - cx - 16 * s), Math.round(g.y - cy - 6 * s), Math.round(32 * s), Math.round(12 * s)); ctx.fillStyle = g.c; ctx.fillRect(Math.round(g.x - cx - 6), Math.round(g.y - cy - g.z - 12), 12, 11); ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(g.x - cx - 1), Math.round(g.y - cy - g.z - 12), 2, 11); ctx.fillRect(Math.round(g.x - cx - 6), Math.round(g.y - cy - g.z - 7), 12, 2); } }
      else if (k === 'xs_estrella') { if (t < 0.7) { const kk = t / 0.7, sy = ry - 90 + kk * 60, w = 32 * (1.4 - kk * 0.6); ctx.drawImage(xskhSpr('starglow'), rx - 32, Math.round(sy - 32), 64, 64); ctx.drawImage(xskhSpr('star'), Math.round(rx - w / 2), Math.round(sy - w / 2), w, w); }
        ctx.globalAlpha = Math.min(1, (f.dur - t) / 1) * 0.9; const mi = xskhSpr('mini'); for (let i = 0; i < (OPT.on ? 3 : 5); i++) { const an = G.t * 2.2 + i * 6.283 / 5; ctx.drawImage(mi, Math.round(rx + Math.cos(an) * 16 - 5), Math.round(ry - 16 + Math.sin(an) * 6 - 5), 10, 10); } ctx.globalAlpha = 1; }
      else if (k === 'xs_canon' || (k === 'hold' && f.id === 'xm_sec_canon')) { if (typeof xmBallSpr === 'function') { const s = xmBallSpr(); for (let i = 0; i < 6; i++) { const tt = t - i * 0.16; if (tt < 0 || tt > 0.6) continue; const d = 14 + tt * 260; ctx.drawImage(s, Math.round(rx + Math.cos(f.a) * d - 7), Math.round(ry - 6 + Math.sin(f.a) * d - 7), 14, 14); } } }
      else if (k === 'kwhip') { ctx.globalAlpha = Math.max(0, 1 - t / 0.45); ctx.save(); ctx.translate(rx, ry - 10); ctx.rotate(f.a - 0.1 + t * 2); ctx.drawImage(xkrSpr('whip'), -6, -24, 48, 48); ctx.restore(); ctx.globalAlpha = 1; }
      else if (k === 'kchain') { const lk = xkrSpr('link'); ctx.globalAlpha = Math.max(0, 1 - t / 0.6); for (const [x1, y1] of f.g) { const x0 = r.x, y0 = r.y - 10, L = Math.hypot(x1 - x0, y1 - 8 - y0), n = Math.max(1, Math.floor(L / 6)); for (let i = 0; i <= n; i++) { const q = i / n; ctx.drawImage(lk, Math.round(x0 + (x1 - x0) * q - cx - 4), Math.round(y0 + (y1 - 8 - y0) * q - cy - 3)); } } ctx.globalAlpha = 1; }
      else if (k === 'ksack') { const p = f.g[0]; if (p) { const wob = Math.sin(G.t * 18) * (t < 0.3 ? 2 : 0.8); ctx.drawImage(xkrSpr('sack'), Math.round(p[0] - cx - 12 + wob), Math.round(p[1] - cy - 26), 24, 24); } }
      else if (k === 'knight') { const a = Math.min(1, (f.dur - t) / 0.5); ctx.globalAlpha = a; ctx.drawImage(xkrSpr('night'), rx - 110, ry - 55, 220, 110); ctx.globalAlpha = 1; }
      else if (k === 'kbell') { for (let i = 0; i < 3; i++) { const tt = t - (0.1 + i * 0.5); if (tt < 0 || tt > 0.6) continue; const kk = tt / 0.6, R = 20 + kk * 80; ctx.globalAlpha = 1 - kk; ctx.drawImage(xkrSpr2('wave'), rx - R, ry - R * 0.5 - 6, R * 2, R); } ctx.globalAlpha = 1; const sw = Math.sin(G.t * 18) * 0.5; for (const s of [-1, 1]) { ctx.save(); ctx.translate(rx + s * 11, ry - 34); ctx.rotate(sw * s); ctx.drawImage(xkrSpr2('bell'), -7, 0, 14, 14); ctx.restore(); } }
      else if (k === 'klist') { const kk = Math.min(1, t / 0.25); ctx.globalAlpha = Math.min(1, (f.dur - t) / 0.3); ctx.drawImage(xkrSpr2('list'), rx + 6, ry - 44, 16, Math.max(2, Math.round(20 * kk))); for (const [x, y] of f.g) ctx.drawImage(xkrSpr2('mark'), Math.round(x - cx - 6), Math.round(y - cy - 44), 12, 12); ctx.globalAlpha = 1; }
      else if (k === 'ktr') { ctx.globalAlpha = Math.max(0, 1 - t / 0.7); ctx.strokeStyle = '#c82434'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(rx, ry, 20 + t * 40, (20 + t * 40) * 0.5, 0, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
      if (k === 'hold' && f.id && typeof xmHoldImg === 'function') { const img = xmHoldImg(f.id); if (img) { const d = r.dir, sx = d === 'left' ? -10 : d === 'right' ? 10 : 7; ctx.drawImage(img, Math.round(rx + sx - 7), ry - 20, 14, 14); } }
    } catch (er) { errOnce('x12d', er); } } });
