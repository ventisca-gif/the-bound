// ============================================================
// 8.12 · Patinaje en el lago helado, renovado (Sergio: «la probabilidad de patinar los regalos, tampoco tan fácil; al
// patinar te ponga patines y no parezca tan tieso»).
// - Más difícil: 15 estrellas de 18 en 40 s, hielo más resbaladizo y 4 grietas en el hielo: si pasas por encima te
//   caes (1,2 s sin moverte y pierdes la velocidad). Una estrella dorada grande vale 2.
// - Premios claros (se ven al empezar y al terminar), en cada partida:
//     menos de 8 ⭐: solo cascabeles (1 por estrella)
//     8-11 ⭐: 10 % de un Regalo sorpresa
//     12-14 ⭐: 25 % de un Regalo sorpresa
//     15+ ⭐ (ganas): 50 % de un Regalo sorpresa y, la primera victoria del día, el Regalo de Papá Noel seguro
//     las 18 (perfecto): además otro Regalo sorpresa seguro
// - Patines plateados en los pies, y el cuerpo se inclina hacia donde resbalas, se balancea al deslizarse y da
//   zancadas solo cuando empujas (antes caminaba tieso a ritmo fijo).
// ============================================================
const XSK8 = { goal: 15, total: 18, time: 40 };
const xsk8Odds = n => n >= 15 ? 0.5 : n >= 12 ? 0.25 : n >= 8 ? 0.10 : 0;
const xsk8Table = () => L2('Premios: 1 🔔 por estrella · 8-11 ⭐: 10 % de 🎁 Regalo sorpresa · 12-14 ⭐: 25 % · 15+ ⭐: 50 % y el Regalo de Papá Noel (1.ª victoria del día) · 18/18: otro 🎁 seguro',
  'Prizes: 1 🔔 per star · 8-11 ⭐: 10% for a 🎁 Surprise gift · 12-14 ⭐: 25% · 15+ ⭐: 50% and Santa\'s Gift (1st win of the day) · 18/18: another 🎁 guaranteed');
hookBefore('xmSkateStart', () => { const P = G.P, M = G.map; if (actBusy() || !M || M.id !== 'xm_polo') return HOOK_SKIP; if (P.mount) { P.mount = null; calcStats(P); }
  P.x = 45 * 16 + 8; P.y = 26 * 16 + 8; const far = (x, y, L, d) => L.every(o => Math.hypot(o.x - x, o.y - y) > d);
  const cracks = []; let g = 0; while (cracks.length < 4 && g++ < 400) { const x = (46 + Math.random() * 10) * 16, y = (22 + Math.random() * 8) * 16; if (xmOnIce(M, x - 12, y) && xmOnIce(M, x + 12, y) && Math.hypot(x - P.x, y - P.y) > 50 && far(x, y, cracks, 50)) cracks.push({ x, y, r: 9 }); }
  const stars = []; g = 0; while (stars.length < XSK8.total && g++ < 800) { const x = (44 + Math.random() * 13) * 16, y = (21 + Math.random() * 10) * 16; if (xmOnIce(M, x, y) && Math.hypot(x - P.x, y - P.y) > 40 && far(x, y, cracks, 22) && far(x, y, stars, 18)) stars.push({ x, y, ok: 0, big: 0 }); }
  if (stars.length) stars[(Math.random() * stars.length) | 0].big = 1;
  Object.assign(ACT, { k: 'xmskate2', t: 0, vx: 0, vy: 0, stars, cracks, got: 0, inp: [0, 0], fall: 0, stride: 0, lean: 0, onAtk: () => true });
  banner('⛸ ' + L2('¡A patinar!', 'Let\'s skate!'), L2('Recoge 15 estrellas en 40 s. Resbala mucho: frena con tiempo y evita las grietas.', 'Collect 15 stars in 40 s. It\'s very slippery: brake early and avoid the cracks.'));
  toast('🎲 ' + xsk8Table(), 'info'); sfx('ui'); return HOOK_SKIP; });
hookAround('moveInput', (next) => { const r = next(); if (ACT.k !== 'xmskate2') return r; ACT.inp = r; return [0, 0]; });
V33_TICKS.push(dt => { const A = ACT; if (A.k !== 'xmskate2') return; dt = Math.min(0.05, dt || 0.016); const P = G.P, M = G.map, S = xmS(); A.t += dt;
  if (!M || M.id !== 'xm_polo') { actEnd(); return; }
  let [ix, iy] = A.inp || [0, 0]; if (A.fall > 0) { A.fall -= dt; ix = iy = 0; }
  A.vx += ix * 230 * dt; A.vy += iy * 230 * dt; const fr = Math.pow(0.72, dt); A.vx *= fr; A.vy *= fr; const sp = Math.hypot(A.vx, A.vy); if (sp > 165) { A.vx *= 165 / sp; A.vy *= 165 / sp; }
  const nx = P.x + A.vx * dt, ny = P.y + A.vy * dt; if (xmOnIce(M, nx, P.y)) P.x = nx; else { A.vx *= -0.5; if (Math.abs(A.vx) > 40) sfx('hit'); } if (xmOnIce(M, P.x, ny)) P.y = ny; else A.vy *= -0.5;
  const push = Math.hypot(ix, iy) > 0.2; A.lean += ((Math.max(-1, Math.min(1, A.vx / 140))) - A.lean) * Math.min(1, dt * 6);
  if (A.fall > 0) setAnim(P, 'idle', true);
  else if (sp > 8) { P.dir = dirFromVec(A.vx, A.vy); if (push) { A.stride += dt * (3 + sp / 40); setAnim(P, 'walk', true); P.af = Math.floor(A.stride) % 4; } else { setAnim(P, 'idle', true); }
    if (!OPT.on && Math.random() < sp / 400) part(P.x + (Math.random() - 0.5) * 6, P.y, { vz: 4, life: 0.4, c: '#ffffff', s: 1 }); } else setAnim(P, 'idle', true);
  for (const c of A.cracks) if (A.fall <= 0 && Math.hypot(c.x - P.x, c.y - P.y) < c.r) { A.fall = 1.2; A.vx *= -0.2; A.vy *= -0.2; sfx('hurt'); G.shake = Math.max(G.shake || 0, 3); floatText(P.x, P.y - 40, L2('¡Plof!', 'Splash!'), '#9ad8ff'); burst(c.x, c.y - 2, 14, { sp: 50, up: 50, g: 120, life: 0.6, c: ['#ffffff', '#9ad8ff', '#4a8ac8'], s: 2 }); const a = Math.atan2(P.y - c.y, P.x - c.x); P.x = c.x + Math.cos(a) * (c.r + 4); P.y = c.y + Math.sin(a) * (c.r + 4); }
  for (const s of A.stars) if (!s.ok && Math.hypot(s.x - P.x, s.y - P.y + 6) < (s.big ? 16 : 13)) { s.ok = 1; A.got += s.big ? 2 : 1; sfx('coin'); burst(s.x, s.y - 6, s.big ? 16 : 8, { sp: 40, up: 30, g: 40, life: 0.5, c: ['#ffd23a', '#ffffff'] }); if (s.big) floatText(s.x, s.y - 24, '⭐×2', '#ffd23a'); }
  const max = A.stars.length + (A.stars.some(s => s.big) ? 1 : 0);
  mgHud(`⛸ ⭐ ${A.got}/${XSK8.goal} · ⏱ ${Math.max(0, Math.ceil(XSK8.time - A.t))}${A.fall > 0 ? ' · 💦' : ''}`);
  if (A.t >= XSK8.time || A.got >= max) { const n = A.got, win = n >= XSK8.goal, perfect = n >= max; actEnd(); setAnim(P, 'idle');
    if (win && S.st === 4 && !S.ok) { S.ok = 1; banner('⭐ ' + L2('¡' + n + ' estrellas!', n + ' stars!'), L2('Vuelve con Papá Noel.', 'Go back to Santa.')); }
    xmPrize('skate', n, win ? n : 0);
    const p = xsk8Odds(n), roll = Math.random(); let msg = n + ' ⭐ · ' + n + ' 🔔';
    if (p > 0) { if (roll < p) { giveItem('xm_regalo2', 1, true); msg += ' · 🎲 ' + Math.round(p * 100) + ' % → 🎁 ' + L2('¡Regalo sorpresa!', 'Surprise gift!'); } else msg += ' · 🎲 ' + Math.round(p * 100) + ' % → ' + L2('esta vez no', 'not this time'); }
    if (perfect) { giveItem('xm_regalo2', 1, true); msg += ' · ' + L2('¡Perfecto! +🎁', 'Perfect! +🎁'); }
    if (!(win && S.st === 4)) banner('⛸ ' + (perfect ? L2('¡Perfecto!', 'Perfect!') : win ? L2('¡Genial!', 'Great!') : L2('¡Casi!', 'So close!')), msg); else toast(msg, 'loot');
    xmHudSet(); } });
// dibujos: estrellas, grietas y patines (lienzos guardados)
const XSK8_SPR = {};
function xsk8Spr(k) { if (XSK8_SPR[k]) return XSK8_SPR[k]; let c;
  if (k === 'star' || k === 'star1' || k === 'big') { const big = k === 'big', s0 = big ? 11 : k === 'star1' ? 6.5 : 5.5; c = xmArt(big ? 14 : 8, big ? 14 : 8, (g, r, el) => { const cx = big ? 14 : 8; for (const [s, col] of [[s0 * 1.25, '#8a6408'], [s0 * 1.1, '#ffd84a'], [s0 * 0.5, '#fff2b0']]) { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? s * 0.45 : s; g.lineTo(cx + Math.cos(a) * rr, cx + 0.5 + Math.sin(a) * rr); } g.fill(); } el(cx - 2, cx - 2, 1.6, 1.2, '#ffffff'); }); }
  else if (k === 'crack') c = xmArt(14, 10, (g, r, el, poly, ln) => { el(14, 10, 12, 7, '#7ab0d8'); el(14, 10.5, 10, 5.5, '#1a3a6a'); el(14, 11, 8, 4, '#0e2448'); el(11, 9, 3, 1.2, 'rgba(160,210,255,.6)');
    for (const [a, l] of [[0.2, 9], [1.3, 6], [2.5, 8], [3.6, 7], [4.7, 6], [5.6, 9]]) { const x0 = 14 + Math.cos(a) * 11, y0 = 10 + Math.sin(a) * 6.5; ln(x0, y0, x0 + Math.cos(a) * l, y0 + Math.sin(a) * l * 0.6, '#5a8ab8', 1.4); ln(x0, y0, x0 + Math.cos(a) * l, y0 + Math.sin(a) * l * 0.6, '#e8f4ff', 0.6); }
    for (let i = 0; i < 10; i++) { const a = i * 0.63; el(14 + Math.cos(a) * 12, 10 + Math.sin(a) * 7, 1.6, 1.1, '#f4faff'); } });
  else if (k === 'skate') c = xmArt(6, 4, (g, r, el, poly, ln) => { r(1, 0, 8, 4, '#f4f4f8'); r(1, 0, 8, 1.5, '#ffffff'); r(1, 3, 8, 1, '#c8c8d4'); r(2, 4, 1.5, 2, '#8a8a96'); r(7, 4, 1.5, 2, '#8a8a96'); ln(0, 6.5, 11, 6.5, '#9aa0ac', 1.6); ln(0, 6.2, 11, 6.2, '#ffffff', 0.7); ln(11, 6.5, 12, 5, '#9aa0ac', 1.2); });
  return (XSK8_SPR[k] = c); }
WORLD_DRAW.unshift((cx, cy) => { const A = ACT; if (A.k !== 'xmskate2') return; ctx.imageSmoothingEnabled = false; const cr = xsk8Spr('crack');
  for (const c of A.cracks) ctx.drawImage(cr, Math.round(c.x - cx - 14), Math.round(c.y - cy - 10), 28, 20); });
WORLD_DRAW.push((cx, cy) => { const A = ACT; if (A.k !== 'xmskate2') return; const fr = Math.floor(G.t * 4) % 2;
  for (const st of A.stars) if (!st.ok) { const s = xsk8Spr(st.big ? 'big' : fr ? 'star1' : 'star'), w = st.big ? 28 : 16; ctx.drawImage(s, Math.round(st.x - w / 2 - cx), Math.round(st.y - w - 4 - cy + Math.sin(G.t * 3 + st.x) * 2), w, w); } });
// patines y cuerpo que se inclina: se dibujan con el héroe
hookAround('drawEnt', (next, e, cx, cy, ...rest) => { const A = ACT; if (A.k !== 'xmskate2' || e !== G.P) return next(e, cx, cy, ...rest);
  const P = e, x = Math.round(P.x - cx), y = Math.round(P.y - cy), side = P.dir === 'left' || P.dir === 'right', push = P.anim === 'walk';
  const sway = push ? Math.sin(A.stride * Math.PI) * 0.05 : Math.sin(G.t * 2.4) * 0.035, ang = A.fall > 0 ? Math.sin(A.fall * 20) * 0.12 : A.lean * 0.16 + sway;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.translate(-x, -y); const r = next(e, cx, cy, ...rest); ctx.restore();
  // patines bajo los pies (de perfil, uno delante del otro; de frente/espalda, uno a cada lado)
  const sk = xsk8Spr('skate'), st = push ? Math.sin(A.stride * Math.PI) * 2 : 0;
  if (side) { const fl = P.dir === 'left'; for (const k of [-1, 1]) { ctx.save(); ctx.translate(x + k * (2 + st * k) + Math.round(ang * 10), y + 1); if (fl) ctx.scale(-1, 1); ctx.drawImage(sk, -6, -3, 12, 7); ctx.restore(); } }
  else for (const k of [-1, 1]) ctx.drawImage(sk, Math.round(x + k * 4 - 3 + ang * 10), Math.round(y - 1 + (k > 0 ? st : -st) * 0.5), 6, 7);
  return r; });
hookAfter('setMap', () => { if (ACT.k === 'xmskate2') actEnd(); });
