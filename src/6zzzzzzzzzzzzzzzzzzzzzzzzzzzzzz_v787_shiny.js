// ================= v7.87: ARMADURAS SHINY Y COLOSO DEL TELAR DE 10 MINUTOS =================
// Pedido de Sergio: «las armaduras pueden tocar buena, mala… crea una rareza nueva shiny de baja probabilidad, más
// fuerte y con una pasiva, que no rompa el PvP pero se note; cualquier armadura existente (cabeza, pantalones,
// armadura) en todas las rarezas; el brillo no son puntitos sino un brillo bonito HD como un aura, sin lag; en el
// intercambio te dice qué armadura y qué rareza; todo se ve en el online» y «el Coloso del Telar debe desaparecer a
// los 10 minutos porque molesta si nadie lo puede matar».
// · Rareza Shiny en la tabla de calidades de la 6.35 (ARMQ): 0,5 % de cada armadura que consigues (cualquier pieza),
//   +25 % a su defensa y vida (Excelente es +15 %). Se conserva al equipar, al quitarla y en el intercambio (v781).
// · Pasiva «Resplandor» por cada pieza Shiny equipada (máx. 4): +3 % de daño a monstruos y −3 % de daño recibido de
//   monstruos y jefes. En PvP (duelos, tripulaciones, golpes de jugadores) solo −1 % de daño recibido por pieza.
// · Halo HD: un brillo suave que rodea la silueta del personaje (fotograma real del atlas, como las auras cosméticas,
//   así sigue cualquier cuerpo, peinado y dirección), con colores tornasol que cambian despacio y una franja de luz.
//   No va pintado en la armadura. Lienzos guardados (máscara por fotograma y efecto por fase), sin degradados por
//   fotograma; más intenso cuantas más piezas. Se ve en el online (presencia `shn`).
// · Coloso del Telar: si sigue vivo 10 minutos después de aparecer se deshace en hilos (sin premio) y no vuelve ese día.
const A87 = { masks: new Map(), fx: new Map(), grad: null, tick: -1, built: 0, MAXN: 4 };
// ---------- rareza ----------
if (typeof ARMQ !== 'undefined' && !ARMQ.some(q => q[0] === 'shiny')) {
  const nq = ARMQ.find(q => q[0] === 'normal'); if (nq) nq[1] = Math.max(0, nq[1] - 0.005);
  ARMQ.push(['shiny', 0.005, 1.25, 'Shiny', '#ff86e6']);
}
const a87Is = e => !!e && e.ql === 'shiny' && ITEMS[e.id] && ITEMS[e.id].t === 'armor';
function a87Count(P) { let n = 0; if (P && P.equip) for (const sl in P.equip) if (a87Is(P.equip[sl])) n++; return Math.min(A87.MAXN, n); }
hookAfter('calcStats', (r, P) => { if (P && P === G.P) { const n = a87Count(P); if (n !== P._shn) { P._shn = n; if (typeof netPresence === 'function') try { netPresence(true); } catch (e) { } } } });
// aviso especial al conseguir una
hookAfter('giveItem', (r, id) => { const P = G.P, I = ITEMS[id]; if (!r || !P || !I || I.t !== 'armor') return;
  for (const s of P.inv) if (s && s.id === id && s.ql === 'shiny' && !s._sh87) { s._sh87 = 1; banner('✦ ' + L2('¡Armadura Shiny!', 'Shiny armour!'), I.n + ' · ' + L2('+', '+') + (armqK('shiny', I, 'def') * 100).toFixed(1).replace(/\.0$/, '') + L2(' % defensa y vida (sin pasar de la armadura siguiente) · pasiva Resplandor', '% defence and HP (never above the next armour) · Radiance passive')); sfx('level'); } });
// ---------- pasiva Resplandor ----------
function a87Pvp(src) { const s = src || {}; return !!(s.pvp || (typeof DUEL !== 'undefined' && DUEL) || (typeof CREW_DUEL !== 'undefined' && CREW_DUEL)); }
hookAround('hitMob', (next, m, base, ...a) => { const n = G.P && G.P._shn; return next(m, n && m && !m.crewRival ? base * (1 + 0.03 * n) : base, ...a); });
hookAround('hurtPlayer', (next, base, src, ...a) => { const n = G.P && G.P._shn; return next(n ? base * (1 - (a87Pvp(src) ? 0.01 : 0.03) * n) : base, src, ...a); });
// ---------- inventario: puntito tornasol y pasiva en el detalle ----------
hookAfter('renderPanel', () => { try { const P = G.P, B = typeof panelTab !== 'undefined' && panelTab === 'inv' ? $('#panel') : null; if (!B || !P) return;
  for (const b of B.querySelectorAll('.slot[data-i]')) { const s = P.inv[+b.dataset.i], d = b.querySelector('.arqd'); if (d && s && s.ql === 'shiny') d.classList.add('shd'); }
  const s = P.inv[invSel], it = s && ITEMS[s.id]; if (it && it.t === 'armor' && s.ql === 'shiny') { const h = B.querySelector('.ihead small'); if (h && !h.querySelector('.sh87')) h.insertAdjacentHTML('beforeend', `<br><span class="sh87">✦ ${L2('Pasiva Resplandor: +3 % de daño y −3 % de daño recibido contra monstruos (en PvP −1 %). Brilla a tu alrededor.', 'Radiance passive: +3% damage and −3% damage taken against monsters (−1% in PvP). Glows around you.')}</span>`); } } catch (e) { } });
{ const st = document.createElement('style'); st.textContent = '.slot .arqd.shd{background:conic-gradient(#ff86e6,#8ad8ff,#ffe27a,#9affc8,#ff86e6)!important;box-shadow:0 0 0 1px #000,0 0 5px #ffb8f0;width:.62em;height:.62em}.sh87{color:#ffb8f0;font-weight:bold}.arq.shq{background:linear-gradient(90deg,#ff86e6,#8ad8ff,#ffe27a);-webkit-background-clip:text;background-clip:text;color:transparent!important;text-shadow:none}.t81shiny{box-shadow:inset 0 0 0 1px #ff86e6,0 0 6px rgba(255,134,230,.45)}'; document.head.appendChild(st); }
// ---------- halo HD ----------
function a87Grad() { if (A87.grad) return A87.grad; const W = 192, H = 176, L = [];
  const cols = ['#ff86e6', '#b48cff', '#8ad8ff', '#9affc8', '#ffe27a', '#ffb08a'];
  for (let p = 0; p < 16; p++) { const c = mkCanvas(W, H), g = c.getContext('2d'), o = p / 16, gr = g.createLinearGradient(0, H, W, 0);
    for (let k = 0; k <= 28; k++) { const u = k / 28; gr.addColorStop(u, cols[Math.floor((u * 7 + o * 6)) % cols.length]); } g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const bx = -60 + o * (W + 120), band = g.createLinearGradient(bx - 30, 0, bx + 30, 0); band.addColorStop(0, 'rgba(255,255,255,0)'); band.addColorStop(0.5, 'rgba(255,255,255,0.75)'); band.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = band; g.fillRect(0, 0, W, H); L.push(c); }
  return (A87.grad = L); }
// máscara del halo (silueta ensanchada y suavizada) de un fotograma; se guarda
function a87Mask(f) { let m = A87.masks.get(f.key); if (m) { A87.masks.delete(f.key); A87.masks.set(f.key, m); return m; }
  if (A87.masks.size >= 60) { const k = A87.masks.keys().next().value; m = A87.masks.get(k); A87.masks.delete(k); m.getContext('2d').clearRect(0, 0, 192, 176); } else m = mkCanvas(192, 176);
  const g = m.getContext('2d'), px = COS_AURA_FX.padX, py = COS_AURA_FX.padY;
  for (const [r, al] of [[11, 0.1], [8, 0.15], [5.5, 0.22], [3.5, 0.3], [1.8, 0.45]]) { g.globalAlpha = al; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.drawImage(f.c, px + Math.cos(a) * r, py + Math.sin(a) * r); } }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, 192, 176); g.globalCompositeOperation = 'source-over';
  A87.masks.set(f.key, m); return m; }
function a87Fx(f, ph) { const key = f.key + '|' + ph; let c = A87.fx.get(key); if (c) { A87.fx.delete(key); A87.fx.set(key, c); return c; }
  if (A87.tick !== G.frame) { A87.tick = G.frame; A87.built = 0; } if (A87.built >= 2) return null; A87.built++;
  if (A87.fx.size >= 32) { const k = A87.fx.keys().next().value; c = A87.fx.get(k); A87.fx.delete(k); } else c = mkCanvas(192, 176);
  const g = c.getContext('2d'); g.clearRect(0, 0, 192, 176); g.drawImage(a87Mask(f), 0, 0); g.globalCompositeOperation = 'source-in'; g.drawImage(a87Grad()[ph], 0, 0); g.globalCompositeOperation = 'source-over';
  A87.fx.set(key, c); return c; }
function a87Draw(c, A, col, row, x, y, w, h, n) {
  const f = cosAuraFrame(A, col, row); if (!f) return; const hz = OPT.on ? 5 : 10, ph = Math.floor(G.t * hz) % 16, fx = a87Fx(f, ph); if (!fx) return;
  const sx = w / (A.fw * 2 * f.scale), sy = h / (A.fh * 2 * f.scale), al = Math.min(0.95, 0.5 + 0.13 * n) * (0.86 + 0.14 * Math.sin(G.t * 2.4));
  const o = c.globalAlpha, op = c.globalCompositeOperation; c.globalAlpha = o * al; c.globalCompositeOperation = 'lighter';
  try { c.drawImage(fx, Math.round(x - (COS_AURA_FX.padX + f.ox) * sx), Math.round(y - (COS_AURA_FX.padY + f.oy) * sy), Math.round(192 * sx), Math.round(176 * sy)); } finally { c.globalAlpha = o; c.globalCompositeOperation = op; } }
hookBefore('atlasBlit', (c, A, col, row, x, y, w, h) => { const e = WDA.active; if (!e || WDA.capture || A !== e.atlas) return;
  const n = e === G.P ? G.P._shn : e.shn; if (!n || e.dead || e.dying || e.invis) return; try { a87Draw(c, A, col, row, x, y, w, h, n); } catch (err) { } });
// online: cuántas piezas Shiny lleva cada jugador
hookAfter('extraPresence', (r, o) => { const P = G.P; if (P && P._shn && o) o.shn = P._shn; });
hookAfter('extraRecv', (v, r, pr) => { if (r && pr) r.shn = Math.max(0, Math.min(A87.MAXN, pr.shn | 0)); });
// ---------- Coloso del Telar: 10 minutos ----------
A87.wt = 0;
V33_TICKS.push(dt => { A87.wt += dt || 0; if (A87.wt < 2) return; A87.wt = 0; const P = G.P; if (!P || !G.ents) return;
  for (const m of G.ents) { if (!m.wb || m.dying || m.remove) continue; if (!m.wbT0) { m.wbT0 = Date.now(); continue; }
    if (Date.now() - m.wbT0 < 600000) continue;
    m.remove = true; for (const e of G.ents) if (e.type === 'mob' && e.mid === 'cb_golem' && !e.dying && Math.hypot(e.x - m.x, e.y - m.y) < 500) e.remove = true;
    if (typeof wbToday === 'function') P.wbDay = wbToday(); if (typeof wbPush === 'function') try { wbPush(true); } catch (e) { }
    banner('🌐 ' + L2('El Coloso se deshace en hilos', 'The Colossus unravels'), L2('Pasaron 10 minutos. Tu daño cuenta para el ranking semanal; vuelve mañana (fin de semana).', '10 minutes passed. Your damage counts for the weekly ranking; come back tomorrow (weekends).')); markDirty(true); }
});
