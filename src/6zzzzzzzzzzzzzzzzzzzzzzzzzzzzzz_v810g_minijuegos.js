// ============================================================
// 8.10 · NAVIDAD (g): bolas de nieve y minijuegos del Polo Norte (en el mapa, con el joystick y ⚔; nada de ventanas)
//  · Bolas de nieve: en los montones de nieve se recogen (animación de agacharse) y con ⚔ se lanzan (animación de lanzar).
//    Los duendes se ríen y a veces te devuelven el golpe.
//  · Envolver regalos (fábrica): una aguja recorre la barra; pulsa ⚔ en la zona verde para doblar, pegar y poner el lazo.
//  · Guerra de bolas de nieve (campo del suroeste): 10 impactos a los duendes antes de recibir 6.
//  · Patinaje (lago helado): resbalas con inercia y recoges estrellas antes de que acabe el tiempo.
// Cada minijuego da cascabeles (una vez al día da también un regalo) y completa su misión de la historia.
// ============================================================
const XMB = { balls: [], spr: null };
function xmBallSpr() { if (XMB.spr) return XMB.spr; const c = mkCanvas(8, 8), g = c.getContext('2d'); g.fillStyle = '#9ab0cc'; g.beginPath(); g.arc(4, 4, 3.5, 0, 7); g.fill(); g.fillStyle = '#f4f8ff'; g.beginPath(); g.arc(3.6, 3.6, 2.8, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(2, 2, 2, 1); return (XMB.spr = c); }
// lanzar una bola: desde (x,y) hacia una dirección, con arco
function xmThrow(from, ang, sp, who) { XMB.balls.push({ x: from.x + Math.cos(ang) * 8, y: from.y - 2 + Math.sin(ang) * 6, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, z: 14, vz: 70, who, t: 0, map: G.map.id }); sfx('swing'); }
const xmDirAng = d => ({ up: -Math.PI / 2, down: Math.PI / 2, left: Math.PI, right: 0 })[d] || 0;
function xmSplash(x, y) { burst(x, y - 6, 10, { sp: 50, up: 40, g: 120, life: 0.45, c: ['#ffffff', '#e4eefa', '#c8d8ee'], s: 2 }); }
V33_TICKS.push(dt => { dt = dt || 0.016; if (!XMB.balls.length) return; const M = G.map, P = G.P;
  for (const b of XMB.balls) { if (b.map !== M.id) { b.dead = 1; continue; } b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vz -= 200 * dt; b.z += b.vz * dt;
    if (b.z <= 0 || b.t > 1.6) { b.dead = 1; xmSplash(b.x, b.y); continue; }
    const ti = tileAt(M, Math.floor(b.x / 16), Math.floor(b.y / 16)); if (ti < 0 || M.solidO[ti] || SOLID_T[M.ter[ti]]) { b.dead = 1; xmSplash(b.x, b.y); continue; }
    if (b.who === 'P') { for (const e of G.ents) if (e.map === M.id && (e.xmNpc || e.xmTarget) && Math.hypot(e.x - b.x, e.y - 6 - b.y) < 11) { b.dead = 1; xmSplash(e.x, e.y - 10); xmHitNpc(e); break; } }
    else if (Math.hypot(P.x - b.x, P.y - 6 - b.y) < 10) { b.dead = 1; xmSplash(P.x, P.y - 10); P.slowT = Math.max(P.slowT || 0, 0.5); G.shake = 2; if (ACT.k === 'xmsnow') { ACT.got++; floatText(P.x, P.y - 40, '❄ ' + ACT.got + '/6', '#a8d8ff'); sfx('hurt'); } } }
  XMB.balls = XMB.balls.filter(b => !b.dead); });
WORLD_DRAW.push((cx, cy) => { if (!XMB.balls.length) return; const s = xmBallSpr(), M = G.map; for (const b of XMB.balls) { if (b.map !== M.id) continue; const x = Math.round(b.x - cx), y = Math.round(b.y - cy); ctx.fillStyle = 'rgba(60,80,110,.25)'; ctx.fillRect(x - 3, y - 1, 6, 2); ctx.drawImage(s, x - 4, Math.round(y - b.z - 4)); } });
const XM_LAUGH = [L2('¡Eh!', 'Hey!'), L2('¡Jajaja!', 'Hahaha!'), L2('¡Te pillé... no, me pillaste!', 'Got you... no, you got me!'), L2('¡Brrr, qué fría!', 'Brrr, so cold!'), L2('¡Revancha!', 'Rematch!')];
function xmHitNpc(e) { if (e.xmTarget) { e.hitT = 0.5; if (ACT.k === 'xmsnow') { ACT.hits++; floatText(e.x, e.y - 40, '+1', '#ffd23a'); sfx('coin'); } return; }
  floatText(e.x, e.y - 42, XM_LAUGH[(Math.random() * XM_LAUGH.length) | 0], '#ffffff'); const P = G.P; e.dir = Math.abs(P.x - e.x) > Math.abs(P.y - e.y) ? (P.x < e.x ? 'left' : 'right') : (P.y < e.y ? 'up' : 'down');
  // los duendes devuelven el golpe (Papá Noel y la Señora Noel solo se ríen)
  if (/^xm_elf/.test(e.id || '') && Math.random() < 0.6) setTimeout(() => { if (G.map.id === e.map) xmThrow(e, Math.atan2(P.y - e.y, P.x - e.x), 150, 'npc'); }, 450); }
// recoger nieve de un montón
XACT.xm_bola = [() => '❄ ' + L2('Hacer bolas de nieve', 'Make snowballs') + (G.P.xmBalls ? ' (' + G.P.xmBalls + ')' : ''), 'snow', () => { const P = G.P; if (ACT.k) return; if ((P.xmBalls | 0) >= 9) { toast(L2('Ya llevas todas las que caben.', 'You can\'t carry any more.'), 'info'); return; }
  P.emote = 'gather'; P.emoteT = 0.7; setAnim(P, 'gather'); P.busy = 0.5; setTimeout(() => { P.xmBalls = Math.min(9, (P.xmBalls | 0) + 3); xmSplash(P.x, P.y + 4); floatText(P.x, P.y - 40, '❄ ×' + P.xmBalls, '#e4f2ff'); toast(L2('Pulsa ⚔ para lanzar una bola de nieve.', 'Press ⚔ to throw a snowball.'), 'info'); }, 450); }];
// lanzar con ⚔ (solo en el Polo Norte, sin minijuego, y si no hay monstruos cerca)
hookBefore('basicAttack', () => { const P = G.P, M = G.map; if (!M || M.id !== 'xm_polo' || ACT.k || !(P.xmBalls > 0) || P.busy > 0 || XCN.on) return;
  for (const m of G.ents) if (m.type === 'mob' && !m.dying && m.map === M.id && Math.hypot(m.x - P.x, m.y - P.y) < 220) return;
  P.xmBalls--; setAnim(P, 'cast'); P.busy = 0.3; xmThrow(P, xmDirAng(P.dir), 200, 'P'); if (!P.xmBalls) toast(L2('Sin bolas: recoge más en un montón de nieve.', 'Out of snowballs: grab more from a snow pile.'), 'info'); return HOOK_SKIP; });
// los montones de nieve del Polo Norte tienen su botón
hookAfter('xmMakePolo', (M) => { if (!M || M.xmPiles) return; M.xmPiles = 1; for (const p of M.piles || []) { const tx = Math.floor(p.x / 16), ty = Math.floor(p.y / 16); if (M.objAt[ty * M.w + tx] < 0) ipObj(M, 'rs7_inv', tx, ty, { solid: false, xact: 'xm_bola' }); } });
// la pequeña recompensa de cada minijuego (cascabeles; el primer récord del día, un regalo)
function xmPrize(k, bells, best) { const S = xmS(), day = xmToday(); giveItem('xm_cascabel', Math.max(1, bells | 0)); S.best[k] = Math.max(S.best[k] | 0, best | 0); S.gd = S.gd || {}; if (S.gd[k] !== day && best > 0) { S.gd[k] = day; giveItem('xm_regalo', 1); } markDirty(true); }

// ---------------- ENVOLVER REGALOS ----------------
XACT.xm_envolver = [() => '🎁 ' + L2('Envolver regalos', 'Wrap gifts'), 'gear', (o) => xmWrapStart(o)];
const XM_WRAP_STEP = () => [L2('Dobla el papel', 'Fold the paper'), L2('Pega la cinta', 'Stick the tape'), L2('Pon el lazo', 'Add the bow')];
function xmWrapStart(o) { const P = G.P, M = G.map; if (actBusy() || !M || M.id !== 'xm_fab') return; P.dir = 'up';
  Object.assign(ACT, { k: 'xmwrap', t: 0, done: 0, miss: 0, step: 0, pos: 0, sp: 1.1, zone: [0.38, 0.62], ox: P.x, oy: P.y - 40, flash: 0, onAtk: xmWrapHit });
  banner('🎁 ' + L2('¡A envolver!', 'Let\'s wrap!'), L2('Pulsa ⚔ cuando la aguja esté en la zona verde.', 'Press ⚔ when the needle is in the green zone.')); }
function xmWrapHit() { const A = ACT, P = G.P; if (A.k !== 'xmwrap') return false; const ok = A.pos >= A.zone[0] && A.pos <= A.zone[1];
  if (ok) { sfx('coin'); A.step++; A.flash = 0.25; P.emote = null; setAnim(P, 'gather'); P.busy = 0.2; part(P.x, P.y - 26, { vz: 30, life: 0.5, c: ['#ff3a4a', '#ffd23a', '#3ad06a'][A.step % 3], s: 2 });
    if (A.step >= 3) { A.step = 0; A.done++; floatText(P.x, P.y - 46, '🎁 ' + A.done, '#ffd23a'); burst(P.x, P.y - 30, 12, { sp: 50, up: 40, g: 80, life: 0.7, c: ['#ff3a4a', '#ffd23a', '#3ad06a', '#ffffff'] }); A.sp = Math.min(2.4, A.sp + 0.12); const c = 0.5 + (Math.random() - 0.5) * 0.3, w = Math.max(0.12, 0.24 - A.done * 0.01); A.zone = [c - w / 2, c + w / 2]; } }
  else { A.miss++; sfx('hurt'); floatText(P.x, P.y - 46, L2('¡Uy!', 'Oops!'), '#ff8a8a'); A.step = 0; }
  return true; }
V33_TICKS.push(dt => { const A = ACT; if (A.k !== 'xmwrap') return; dt = dt || 0.016; const P = G.P, S = xmS(); if (G.map.id !== 'xm_fab' || Math.hypot(P.x - A.ox, P.y - 40 - A.oy) > 40) { actEnd(); return; }
  A.t += dt; A.pos += A.sp * dt * (A.dirP || 1); if (A.pos > 1) { A.pos = 1; A.dirP = -1; } if (A.pos < 0) { A.pos = 0; A.dirP = 1; } A.flash -= dt;
  const need = S.st === 1 && !S.ok ? Math.max(0, 8 - (S.wr | 0)) : 0;
  mgHud(`🎁 ${A.done}${need ? ' · ' + L2('para Ramita', 'for Twig') + ' ' + Math.min(8, (S.wr | 0) + A.done) + '/8' : ''} · ${esc(XM_WRAP_STEP()[A.step])} · ⏱ ${Math.max(0, Math.ceil(40 - A.t))} · ❌ ${A.miss}/3`);
  if (A.t >= 40 || A.miss >= 3) { const n = A.done; actEnd(); if (S.st === 1 && !S.ok) { S.wr = (S.wr | 0) + n; if (S.wr >= 8) { S.ok = 1; banner('🎁 ' + L2('¡8 regalos envueltos!', '8 gifts wrapped!'), L2('Ramita está encantada. Vuelve con Papá Noel.', 'Twig is delighted. Go back to Santa.')); } }
    xmPrize('wrap', n, n); if (!(S.st === 1 && S.ok && S.wr - n < 8)) banner('🎁 ' + L2('¡Fin del turno!', 'Shift over!'), n + ' ' + L2('regalos envueltos · ', 'gifts wrapped · ') + n + ' 🔔'); xmHudSet(); } });
WORLD_DRAW.push((cx, cy) => { const A = ACT; if (A.k !== 'xmwrap') return; const x = Math.round(A.ox - cx - 40), y = Math.round(A.oy - cy - 6), W = 80;
  ctx.fillStyle = '#1a1018'; ctx.fillRect(x - 2, y - 2, W + 4, 12); ctx.fillStyle = '#5a3a4a'; ctx.fillRect(x, y, W, 8); ctx.fillStyle = A.flash > 0 ? '#9affb0' : '#3ac05a'; ctx.fillRect(x + Math.round(A.zone[0] * W), y, Math.round((A.zone[1] - A.zone[0]) * W), 8);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(x + Math.round(A.pos * W) - 1, y - 3, 3, 14); ctx.fillStyle = '#ffd23a'; for (let k = 0; k < 3; k++) { ctx.fillStyle = k < A.step ? '#ffd23a' : '#5a4a50'; ctx.fillRect(x + W / 2 - 13 + k * 10, y + 11, 6, 3); } });

// ---------------- GUERRA DE BOLAS DE NIEVE ----------------
XACT.xm_fuerte = [() => '❄ ' + L2('Guerra de bolas de nieve', 'Snowball fight'), 'snow', () => xmSnowStart()];
hookAfter('xmMakePolo', (M) => { if (!M || M.xmFort) return; M.xmFort = 1; xmPut(M, 'cartel', 14, 41, { xact: 'xm_fuerte' }); });
// te coloca en la casilla libre más cercana, con sitio para salir por los cuatro lados: nunca dentro de un muro, muñeco o cartel
function xmPon(M, tx, ty) { const P = G.P, L = M.lvl[ty * M.w + tx], lib = (x, y) => !blockedFor(M, x, y, L), ab = (x, y) => lib(x, y) && lib(x - 1, y) && lib(x + 1, y) && lib(x, y - 1) && lib(x, y + 1);
  let b = null; for (const f of [ab, lib]) { for (let r = 0; r < 12 && !b; r++) for (let y = ty - r; y <= ty + r && !b; y++) for (let x = tx - r; x <= tx + r; x++) if (Math.max(Math.abs(x - tx), Math.abs(y - ty)) === r && f(x, y)) { b = [x, y]; break; } if (b) break; }
  if (!b) b = [tx, ty]; P.x = b[0] * 16 + 8; P.y = b[1] * 16 + 8; P.L = L; P.vx = P.vy = 0; }
function xmSnowStart() { const P = G.P, M = G.map; if (actBusy() || !M || M.id !== 'xm_polo') return; if (P.mount) { P.mount = null; calcStats(P); }
  xmPon(M, 14, 39); P.dir = 'up'; const foes = [];   // 8.32: (12,40) caía dentro del muro de nieve y no te dejaba moverte sin dash
  for (let k = 0; k < 4; k++) { const e = spawnNPC('xm_elf' + (k + 4), (6 + k * 4) * 16 + 8, 34 * 16 + 8, M.id, { face: 'down' }); if (!e) continue; e.scene = 1; e.xmTarget = 1; e.xmSnow = 1; e.noTag = 1; e.bx = e.x; e.ph = Math.random() * 6; e.cd = 2.5 + Math.random() * 2; foes.push(e); }
  Object.assign(ACT, { k: 'xmsnow', t: 0, hits: 0, got: 0, foes, onAtk: () => { if (P.busy > 0) return true; setAnim(P, 'cast'); P.busy = 0.28; xmThrow(P, xmDirAng(P.dir === 'down' ? 'up' : P.dir), 220, 'P'); return true; } });
  banner('❄ ' + L2('¡Guerra de bolas de nieve!', 'Snowball fight!'), L2('Muévete y pulsa ⚔ para lanzar. 10 impactos antes de recibir 6.', 'Move and press ⚔ to throw. 10 hits before you take 6.')); }
V33_TICKS.push(dt => { const A = ACT; if (A.k !== 'xmsnow') return; dt = dt || 0.016; const P = G.P, S = xmS(); A.t += dt;
  for (const e of A.foes) { e.ph += dt * 1.4; const tx = e.bx + Math.sin(e.ph) * 30; npcStep(e, tx, e.y, 40, dt); if (e.hitT > 0) { e.hitT -= dt; e.anim = 'idle'; } e.dir = 'down'; e.cd -= dt;
    if (e.cd <= 0 && e.hitT <= 0) { e.cd = 1.6 + Math.random() * 1.8 - Math.min(0.8, A.t * 0.01); const a = Math.atan2(P.y - e.y, P.x - e.x) + (Math.random() - 0.5) * 0.35; xmThrow(e, a, 150 + Math.random() * 40, 'npc'); } }
  if (P.y < 37 * 16) P.y = 37 * 16; mgHud(`❄ ${L2('Impactos', 'Hits')} ${A.hits}/10 · ${L2('Recibidos', 'Taken')} ${A.got}/6 · ⏱ ${Math.max(0, Math.ceil(75 - A.t))}`);
  if (A.hits >= 10 || A.got >= 6 || A.t >= 75) { const win = A.hits >= 10; for (const e of A.foes) e.remove = true; G.ents = G.ents.filter(e => !e.remove); const h = A.hits; actEnd();
    if (win) { if (S.st === 3 && !S.ok) { S.ok = 1; banner('❄ ' + L2('¡Ganaste a los duendes!', 'You beat the elves!'), L2('Vuelve con Papá Noel.', 'Go back to Santa.')); } else banner('❄ ' + L2('¡Victoria!', 'Victory!'), h + ' 🔔'); } else banner('❄ ' + L2('¡Te ganaron esta vez!', 'They won this time!'), L2('Inténtalo otra vez en el cartel del campo.', 'Try again at the field sign.'));
    xmPrize('snow', h, win ? h : 0); xmHudSet(); } });

// ---------------- PATINAJE: ESTRELLAS EN EL LAGO ----------------
XACT.xm_patinar = [() => '⛸ ' + L2('Patinar en el lago helado', 'Skate on the frozen lake'), 'star', () => xmSkateStart()];
hookAfter('xmMakePolo', (M) => { if (!M || M.xmSk) return; M.xmSk = 1; xmPut(M, 'cartel', 43, 20, { xact: 'xm_patinar' }); });
const xmOnIce = (M, x, y) => { const tx = Math.floor(x / 16), ty = Math.floor(y / 16); return tx >= 0 && ty >= 0 && tx < M.w && ty < M.h && M.xk[ty * M.w + tx] === 2; };
function xmSkateStart() { const P = G.P, M = G.map; if (actBusy() || !M || M.id !== 'xm_polo') return; if (P.mount) { P.mount = null; calcStats(P); }
  P.x = 45 * 16 + 8; P.y = 26 * 16 + 8; const stars = []; let guard = 0; while (stars.length < 14 && guard++ < 400) { const x = (44 + Math.random() * 13) * 16, y = (21 + Math.random() * 10) * 16; if (xmOnIce(M, x, y) && Math.hypot(x - P.x, y - P.y) > 40) stars.push({ x, y, ok: 0 }); }
  Object.assign(ACT, { k: 'xmskate', t: 0, vx: 0, vy: 0, stars, got: 0, inp: [0, 0], onAtk: () => true });
  banner('⛸ ' + L2('¡A patinar!', 'Let\'s skate!'), L2('Resbalas: frena con tiempo. Recoge 12 estrellas en 45 segundos.', 'You slide: brake early. Collect 12 stars in 45 seconds.')); }
hookAround('moveInput', (next) => { const r = next(); if (ACT.k !== 'xmskate') return r; ACT.inp = r; return [0, 0]; });
V33_TICKS.push(dt => { const A = ACT; if (A.k !== 'xmskate') return; dt = Math.min(0.05, dt || 0.016); const P = G.P, M = G.map, S = xmS(); A.t += dt;
  const [ix, iy] = A.inp || [0, 0]; A.vx += ix * 260 * dt; A.vy += iy * 260 * dt; const fr = Math.pow(0.55, dt); A.vx *= fr; A.vy *= fr; const sp = Math.hypot(A.vx, A.vy); if (sp > 150) { A.vx *= 150 / sp; A.vy *= 150 / sp; }
  const nx = P.x + A.vx * dt, ny = P.y + A.vy * dt; if (xmOnIce(M, nx, P.y)) P.x = nx; else A.vx *= -0.5; if (xmOnIce(M, P.x, ny)) P.y = ny; else A.vy *= -0.5;
  if (sp > 8) { P.dir = dirFromVec(A.vx, A.vy); setAnim(P, 'walk', true); P.af = Math.floor(A.t * 4) % 4; if (Math.random() < 0.3) part(P.x + (Math.random() - 0.5) * 6, P.y, { vz: 4, life: 0.4, c: '#ffffff', s: 1 }); } else setAnim(P, 'idle', true);
  for (const s of A.stars) if (!s.ok && Math.hypot(s.x - P.x, s.y - P.y + 6) < 14) { s.ok = 1; A.got++; sfx('coin'); burst(s.x, s.y - 6, 8, { sp: 40, up: 30, g: 40, life: 0.5, c: ['#ffd23a', '#ffffff'] }); }
  mgHud(`⛸ ⭐ ${A.got}/12 · ⏱ ${Math.max(0, Math.ceil(45 - A.t))}`);
  if (A.got >= 12 || A.t >= 45 || A.got >= A.stars.length) { const n = A.got, win = n >= 12; actEnd(); setAnim(P, 'idle');
    if (win && S.st === 4 && !S.ok) { S.ok = 1; banner('⭐ ' + L2('¡12 estrellas!', '12 stars!'), L2('Vuelve con Papá Noel.', 'Go back to Santa.')); } else banner('⛸ ' + (win ? L2('¡Genial!', 'Great!') : L2('¡Casi!', 'So close!')), n + ' ⭐ · ' + n + ' 🔔');
    xmPrize('skate', n, win ? n : 0); xmHudSet(); } });
{ const stS = []; const starSpr = (fr) => { if (stS[fr]) return stS[fr]; const c = mkCanvas(14, 14), g = c.getContext('2d'), s = fr ? 6.5 : 5.5; g.fillStyle = '#b8860e'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? s * 0.45 : s; g.lineTo(7 + Math.cos(a) * rr, 7 + Math.sin(a) * rr); } g.fill(); g.fillStyle = '#ffd84a'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? s * 0.32 : s - 1.2; g.lineTo(7 + Math.cos(a) * rr, 7 + Math.sin(a) * rr); } g.fill(); g.fillStyle = '#ffffff'; g.fillRect(6, 4, 2, 2); return (stS[fr] = c); };
  WORLD_DRAW.push((cx, cy) => { const A = ACT; if (A.k !== 'xmskate') return; const s = starSpr(Math.floor(G.t * 4) % 2); for (const st of A.stars) if (!st.ok) ctx.drawImage(s, Math.round(st.x - 7 - cx), Math.round(st.y - 16 - cy + Math.sin(G.t * 3 + st.x) * 2)); }); }
// ningún minijuego sigue si sales del mapa
hookBefore('setMap', () => { if (ACT.k && /^xm/.test(ACT.k)) { if (ACT.foes) for (const e of ACT.foes) e.remove = true; actEnd(); } XMB.balls.length = 0; });
