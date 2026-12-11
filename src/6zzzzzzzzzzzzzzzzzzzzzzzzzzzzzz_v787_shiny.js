// ================= v7.87: ARMADURAS SHINY Y COLOSO DEL TELAR DE 10 MINUTOS =================
// Pedido de Sergio: «las armaduras pueden tocar buena, mala… crea una rareza nueva shiny de baja probabilidad, más
// fuerte y con una pasiva, que no rompa el PvP pero se note; cualquier armadura existente (cabeza, pantalones,
// armadura) en todas las rarezas; el brillo no son puntitos sino un brillo bonito HD como un aura, sin lag; en el
// intercambio te dice qué armadura y qué rareza; todo se ve en el online» y «el Coloso del Telar debe desaparecer a
// los 10 minutos porque molesta si nadie lo puede matar».
// · Rareza Shiny en la tabla de calidades de la 6.35 (ARMQ): 1 % de cada armadura que consigues (cualquier pieza),
//   +25 % a su defensa y vida (Excelente es +15 %). Se conserva al equipar, al quitarla y en el intercambio (v781).
// · Pasiva «Resplandor» por cada pieza Shiny equipada (máx. 4): +2,5 % de daño a monstruos y −2,5 % de daño recibido de
//   monstruos y jefes. En PvP (duelos, tripulaciones, golpes de jugadores) solo −0,75 % de daño recibido por pieza.
// · Halo HD: un brillo suave que rodea la silueta del personaje (fotograma real del atlas, como las auras cosméticas,
//   así sigue cualquier cuerpo, peinado y dirección), con colores tornasol que cambian despacio y una franja de luz.
//   No va pintado en la armadura. Lienzos guardados (máscara por fotograma y efecto por fase), sin degradados por
//   fotograma; más intenso cuantas más piezas. Se ve en el online (presencia `shn`).
// · Coloso del Telar: si sigue vivo 10 minutos después de aparecer se deshace en hilos (sin premio) y no vuelve ese día.
// 7.91: pasiva por pieza contra monstruos +2,5 % daño / −2,5 % recibido; en PvP −0,75 % (medido con bal91: el set
// completo Shiny a nivel 700 recibe ≈ −12 % del jefe más fuerte y ≈ −5 % en PvP).
const A87 = { masks: new Map(), fx: new Map(), grad: null, tick: -1, built: 0, MAXN: 4, DMG: 0.025, RED: 0.025, PVP: 0.0075 };
// ---------- rareza ----------
if (typeof ARMQ !== 'undefined' && !ARMQ.some(q => q[0] === 'shiny')) {
  const nq = ARMQ.find(q => q[0] === 'normal'); if (nq) nq[1] = Math.max(0, nq[1] - 0.01);
  ARMQ.push(['shiny', 0.01, 1.25, 'Shiny', '#ff86e6']);
}
const a87Is = e => !!e && e.ql === 'shiny' && ITEMS[e.id] && ITEMS[e.id].t === 'armor';
function a87Count(P) { let n = 0; if (P && P.equip) for (const sl in P.equip) if (a87Is(P.equip[sl])) n++; return Math.min(A87.MAXN, n); }
hookAfter('calcStats', (r, P) => { if (P && P === G.P) { const n = a87Count(P); if (n !== P._shn) { P._shn = n; if (typeof netPresence === 'function') try { netPresence(true); } catch (e) { } } } });
// aviso especial al conseguir una
hookAfter('giveItem', (r, id) => { const P = G.P, I = ITEMS[id]; if (!r || !P || !I || I.t !== 'armor') return;
  for (const s of P.inv) if (s && s.id === id && s.ql === 'shiny' && !s._sh87) { s._sh87 = 1; banner('✦ ' + L2('¡Armadura Shiny!', 'Shiny armour!'), I.n + ' · ' + L2('+', '+') + (armqK('shiny', I, 'def') * 100).toFixed(1).replace(/\.0$/, '') + L2(' % defensa y vida (sin pasar de la armadura siguiente) · pasiva Resplandor', '% defence and HP (never above the next armour) · Radiance passive')); sfx('level'); } });
// ---------- pasiva Resplandor ----------
function a87Pvp(src) { const s = src || {}; return !!(s.pvp || (typeof DUEL !== 'undefined' && DUEL) || (typeof CREW_DUEL !== 'undefined' && CREW_DUEL)); }
hookAround('hitMob', (next, m, base, ...a) => { const n = G.P && G.P._shn; return next(m, n && m && !m.crewRival ? base * (1 + A87.DMG * n) : base, ...a); });
hookAround('hurtPlayer', (next, base, src, ...a) => { const n = G.P && G.P._shn; return next(n ? base * (1 - (a87Pvp(src) ? A87.PVP : A87.RED) * n) : base, src, ...a); });
// ---------- inventario: puntito tornasol y pasiva en el detalle ----------
hookAfter('renderPanel', () => { try { const P = G.P, B = typeof panelTab !== 'undefined' && panelTab === 'inv' ? $('#panel') : null; if (!B || !P) return;
  for (const b of B.querySelectorAll('.slot[data-i]')) { const s = P.inv[+b.dataset.i], d = b.querySelector('.arqd'); if (d && s && s.ql === 'shiny') d.classList.add('shd'); }
  const s = P.inv[invSel], it = s && ITEMS[s.id]; if (it && it.t === 'armor' && s.ql === 'shiny') { const h = B.querySelector('.ihead small'); if (h && !h.querySelector('.sh87')) h.insertAdjacentHTML('beforeend', `<br><span class="sh87">✦ ${L2('Pasiva Resplandor: +2,5 % de daño y −2,5 % de daño recibido contra monstruos (en PvP −0,75 %). Brilla a tu alrededor.', 'Radiance passive: +2.5% damage and −2.5% damage taken against monsters (−0.75% in PvP). Glows around you.')}</span>`); } } catch (e) { } });
{ const st = document.createElement('style'); st.textContent = '.slot .arqd.shd{background:conic-gradient(#ff86e6,#8ad8ff,#ffe27a,#9affc8,#ff86e6)!important;box-shadow:0 0 0 1px #000,0 0 5px #ffb8f0;width:.62em;height:.62em}.sh87{color:#ffb8f0;font-weight:bold}.arq.shq{background:linear-gradient(90deg,#ff86e6,#8ad8ff,#ffe27a);-webkit-background-clip:text;background-clip:text;color:transparent!important;text-shadow:none}.t81shiny{box-shadow:inset 0 0 0 1px #ff86e6,0 0 6px rgba(255,134,230,.45)}'; document.head.appendChild(st); }
// ---------- halo HD (7.91: cada pieza con su color y mejor aura cuanto mejor la armadura) ----------
// Cada pieza Shiny tiñe su zona de la silueta con el color de su propia armadura (sacado una vez de su icono):
// casco arriba, pechera en el torso, grebas en las piernas y botas abajo; las zonas sin pieza Shiny toman un reflejo
// tenue del color vecino. El grado del aura sale del nivel de la mejor pieza Shiny: 0 (< 60) halo suave, 1 (< 200)
// más ancho y chispas que suben, 2 (< 450) más chispas y franja de luz fuerte, 3 (450+) además corona de luz y
// destellos. Todo se pinta en lienzos guardados (máscara por fotograma, efecto por fotograma+colores+fase).
const A87_SL = ['head', 'body', 'legs', 'feet'], A87_COL = {};
function a87Hsl(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0;
  if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; } return [h * 360, s, l]; }
// color de una armadura: media de los píxeles más vivos de su icono, llevada a un tono luminoso
function a87ColOf(id) { if (A87_COL[id]) return A87_COL[id]; let h = 0, s = 0.7;
  try { const I = ITEMS[id], p = genIcon(I.icon); let sx = 0, sy = 0, sw = 0;
    for (let i = 0; i < p.d.length; i++) { const c = p.d[i]; if (uA(c) < 200) continue; const [hh, ss, ll] = a87Hsl(uR(c), uG(c), uB(c)); if (ll < 0.12 || ll > 0.95) continue; const w = ss * ss + 0.02, a = hh / 180 * Math.PI; sx += Math.cos(a) * w; sy += Math.sin(a) * w; sw += w; }
    if (sw > 0) { h = (Math.atan2(sy, sx) / Math.PI * 180 + 360) % 360; s = Math.min(1, Math.hypot(sx, sy) / sw * 1.6); } else throw 0;
  } catch (e) { let k = 0; for (const ch of String(id)) k = (k * 31 + ch.charCodeAt(0)) >>> 0; h = k % 360; s = 0.7; }
  const sat = Math.round(Math.max(0.62, s) * 100), col = `hsl(${Math.round(h)},${sat}%,66%)`, hi = `hsl(${Math.round(h + 18)},${Math.min(100, sat + 10)}%,86%)`;
  return (A87_COL[id] = { h: Math.round(h), col, hi }); }
const a87Grade = lv => lv >= 450 ? 3 : lv >= 200 ? 2 : lv >= 60 ? 1 : 0;
// piezas Shiny de un jugador: 'h_50,b_50,,' (por ranura); se manda al online tal cual
function a87Ids(P) { if (!P || !P.equip) return ''; return A87_SL.map(sl => a87Is(P.equip[sl]) ? P.equip[sl].id : '').join(','); }
function a87Info(ids) { let I = A87.info.get(ids); if (I) return I; const L = String(ids || '').split(',').slice(0, 4), cols = [], seen = []; let g = 0, n = 0;
  for (let k = 0; k < 4; k++) { const id = L[k], it = id && ITEMS[id]; if (it && it.t === 'armor') { cols[k] = a87ColOf(id); g = Math.max(g, a87Grade(it.lv || 1)); n++; } else cols[k] = null; }
  // zonas sin pieza: reflejo del vecino más cercano
  for (let k = 0; k < 4; k++) if (!cols[k]) { for (let d = 1; d < 4 && !cols[k]; d++) { const c = cols[k - d] || cols[k + d]; if (c && c.col) seen[k] = c; } }
  I = { cols, ghost: seen, g, n, sig: L.join(',') }; if (A87.info.size > 40) A87.info.clear(); A87.info.set(ids, I); return I; }
A87.info = new Map();
// máscara del halo (silueta ensanchada y suavizada) de un fotograma y grado; se guarda con su caja
function a87Mask(f, g) { const key = f.key + '|' + (g >= 2 ? 1 : 0); let m = A87.masks.get(key); if (m) { A87.masks.delete(key); A87.masks.set(key, m); return m; }
  if (A87.masks.size >= 60) { const k = A87.masks.keys().next().value; m = A87.masks.get(k); A87.masks.delete(k); m.getContext('2d').clearRect(0, 0, 192, 176); } else m = mkCanvas(192, 176);
  const x = m.getContext('2d'), px = COS_AURA_FX.padX, py = COS_AURA_FX.padY, wide = g >= 2 ? 1.35 : 1;
  for (const [r, al] of [[11, 0.1], [8, 0.15], [5.5, 0.22], [3.5, 0.3], [1.8, 0.45]]) { x.globalAlpha = al; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; x.drawImage(f.c, px + Math.cos(a) * r * wide, py + Math.sin(a) * r * wide); } }
  x.globalAlpha = 1; x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, 192, 176); x.globalCompositeOperation = 'source-over';
  // caja de la silueta (una sola lectura al crear la máscara, nunca por fotograma)
  let y0 = 96, y1 = 0, x0 = 96, x1 = 0; try { const d = f.c.getContext('2d').getImageData(0, 0, 96, 96).data; for (let yy = 0; yy < 96; yy++) for (let xx = 0; xx < 96; xx++) if (d[(yy * 96 + xx) * 4 + 3] > 40) { if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; } } catch (e) { }
  if (y1 <= y0) { y0 = 20; y1 = 90; x0 = 30; x1 = 66; } m._bb = [px + x0, py + y0, px + x1, py + y1];
  A87.masks.set(key, m); return m; }
function a87Rnd(i, s) { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); }
function a87Fx(f, ph, inf) { const key = f.key + '|' + inf.sig + '|' + ph; let c = A87.fx.get(key); if (c) { A87.fx.delete(key); A87.fx.set(key, c); return c; }
  if (A87.tick !== G.frame) { A87.tick = G.frame; A87.built = 0; } if (A87.built >= 2) return null; A87.built++;
  if (A87.fx.size >= 40) { const k = A87.fx.keys().next().value; c = A87.fx.get(k); A87.fx.delete(k); } else c = mkCanvas(192, 176);
  const g = inf.g, m = a87Mask(f, g), [bx0, by0, bx1, by1] = m._bb, bh = Math.max(20, by1 - by0), o = ph / 16, x = c.getContext('2d');
  x.clearRect(0, 0, 192, 176); x.drawImage(m, 0, 0); x.globalCompositeOperation = 'source-in';
  // zonas por pieza (cabeza, torso, piernas, pies) con bordes suaves
  const Z = [0, 0.3, 0.56, 0.82, 1], gr = x.createLinearGradient(0, by0 - 14, 0, by1 + 10);
  for (let k = 0; k < 4; k++) { const C_ = inf.cols[k] || inf.ghost[k], a = inf.cols[k] ? 1 : 0.22, mid = (Z[k] + Z[k + 1]) / 2;
    const col = C_ ? (Math.sin((o + k * 0.25) * Math.PI * 2) > 0.55 ? C_.hi : C_.col) : 'rgba(0,0,0,0)';
    gr.addColorStop(Math.max(0, Math.min(1, mid)), C_ ? col.replace('hsl(', 'hsla(').replace(')', ',' + a + ')') : col); }
  x.fillStyle = gr; x.fillRect(0, 0, 192, 176);
  // franja de luz que cruza (más fuerte en grados altos)
  const bx = -60 + o * (192 + 120), band = x.createLinearGradient(bx - 30, 0, bx + 30, 0), bi = [0.45, 0.6, 0.75, 0.9][g];
  band.addColorStop(0, 'rgba(255,255,255,0)'); band.addColorStop(0.5, `rgba(255,255,255,${bi})`); band.addColorStop(1, 'rgba(255,255,255,0)'); x.globalCompositeOperation = 'source-atop'; x.fillStyle = band; x.fillRect(0, 0, 192, 176);
  x.globalCompositeOperation = 'source-over';
  // chispas que suben con el color de cada pieza (grado 1+)
  const nm = [0, 7, 12, 18][g];
  for (let i = 0; i < nm; i++) { const t = (o + a87Rnd(i, 1)) % 1, k = Math.min(3, Math.floor(a87Rnd(i, 2) * 4)), C_ = inf.cols[k] || inf.ghost[k] || inf.cols.find(Boolean); if (!C_) continue;
    const yy = by1 + 4 - t * (bh + 22), xx = bx0 - 6 + a87Rnd(i, 3) * (bx1 - bx0 + 12) + Math.sin((t + i) * 6.28) * 2, al = Math.sin(t * Math.PI), sz = a87Rnd(i, 4) > 0.7 ? 2 : 1;
    x.globalAlpha = al; x.fillStyle = C_.hi; x.fillRect(Math.round(xx) - sz, Math.round(yy), sz * 2 + 1, 1); x.fillRect(Math.round(xx), Math.round(yy) - sz, 1, sz * 2 + 1); x.fillStyle = '#fff'; x.fillRect(Math.round(xx), Math.round(yy), 1, 1); }
  // grado 3: corona de luz sobre la cabeza y destellos de estrella
  if (g >= 3) { const C_ = inf.cols[0] || inf.cols.find(Boolean) || inf.ghost[0], cx = (bx0 + bx1) / 2, cy = by0 - 6;
    for (let i = 0; i < 5; i++) { const a = (i / 5 + o) * Math.PI * 2, rx = 13, ry = 3.5, px = Math.round(cx + Math.cos(a) * rx), py = Math.round(cy + Math.sin(a) * ry), front = Math.sin(a) > 0;
      x.globalAlpha = front ? 1 : 0.45; x.fillStyle = C_ ? C_.hi : '#fff'; x.fillRect(px - 1, py, 3, 1); x.fillRect(px, py - 1, 1, 3); x.fillStyle = '#fff'; x.fillRect(px, py, 1, 1); }
    for (let i = 0; i < 3; i++) { const t = (o * 2 + i / 3) % 1; if (t > 0.35) continue; const s = Math.round(Math.sin(t / 0.35 * Math.PI) * 4), px = Math.round(bx0 + a87Rnd(i, Math.floor(o * 2 + i / 3) + 7) * (bx1 - bx0)), py = Math.round(by0 + a87Rnd(i, Math.floor(o * 2 + i / 3) + 9) * bh);
      x.globalAlpha = 0.95; x.fillStyle = '#fff'; x.fillRect(px - s, py, s * 2 + 1, 1); x.fillRect(px, py - s, 1, s * 2 + 1); } }
  x.globalAlpha = 1; A87.fx.set(key, c); return c; }
function a87Draw(c, A, col, row, x, y, w, h, ids) {
  const inf = a87Info(ids); if (!inf.n) return; const f = cosAuraFrame(A, col, row); if (!f) return; const hz = OPT.on ? 5 : 10, ph = Math.floor(G.t * hz) % 16, fx = a87Fx(f, ph, inf); if (!fx) return;
  const sx = w / (A.fw * 2 * f.scale), sy = h / (A.fh * 2 * f.scale), al = Math.min(0.97, 0.48 + 0.1 * inf.n + 0.04 * inf.g) * (0.86 + 0.14 * Math.sin(G.t * 2.4));
  const o = c.globalAlpha, op = c.globalCompositeOperation; c.globalAlpha = o * al; c.globalCompositeOperation = 'lighter';
  try { c.drawImage(fx, Math.round(x - (COS_AURA_FX.padX + f.ox) * sx), Math.round(y - (COS_AURA_FX.padY + f.oy) * sy), Math.round(192 * sx), Math.round(176 * sy)); } finally { c.globalAlpha = o; c.globalCompositeOperation = op; } }
hookBefore('atlasBlit', (c, A, col, row, x, y, w, h) => { const e = WDA.active; if (!e || WDA.capture || A !== e.atlas) return;
  const ids = e === G.P ? G.P._shi : e.shi; if (!ids || e.dead || e.dying || e.invis) return; try { a87Draw(c, A, col, row, x, y, w, h, ids); } catch (err) { errOnce('a87', err); } });
hookAfter('calcStats', (r, P) => { if (P && P === G.P) { const s0 = a87Ids(P), s = /[^,]/.test(s0) ? s0 : ''; if (s !== (P._shi || '')) { P._shi = s;   /* 7.95: sin Shiny, ',,,' ya no se compara con '' (antes reenviaba la presencia en cada calcStats) */ if (typeof netPresence === 'function') try { netPresence(true); } catch (e) { } } } });
// online: qué piezas Shiny lleva cada jugador (para pintar sus colores)
hookAfter('extraPresence', (r, o) => { const P = G.P; if (P && P._shi && o) o.shi = P._shi; });
hookAfter('extraRecv', (v, r, pr) => { if (!r || !pr) return; const s = typeof pr.shi === 'string' ? pr.shi.slice(0, 80).split(',').slice(0, 4).map(id => ITEMS[id] && ITEMS[id].t === 'armor' ? id : '').join(',') : '';
  r.shi = /[^,]/.test(s) ? s : (pr.shn | 0) > 0 ? ['b_1', '', '', ''].join(',') : ''; });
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
