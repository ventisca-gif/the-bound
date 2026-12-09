// ================= 7.70 FPS, CALIDAD AUTOMÁTICA, BOTONES A MEDIDA Y PORTAL DEL MUNDO ESPIRITUAL =================
// Pedido de Sergio (celular de gama media con lag en los pueblos HD):
// - FPS a la vista entre la tuerca y el oro (#fps7; se puede ocultar en Ajustes).
// - Calidad automática: si el juego va lento seguido, primero apaga los dibujos HD de aldeas/objetos/edificios
//   (A8.off) y, si sigue lento, activa el modo optimizado. Funciona aunque se haya tocado el modo a mano.
// - Memoria HD con presupuesto: los dibujos HD que no se ven desde hace rato se liberan (se vuelven a pintar
//   en ratos libres si vuelves). En celulares con poca memoria el presupuesto es la mitad.
// - Botones: 3 tamaños y modo para moverlos arrastrando (con «botones en su sitio original»).
// - Mundo espiritual: portal HD en el centro (anillo con una runa por llama) que se abre con las tres llamas;
//   al entrar vuelves a la vida. Braseros espirituales en HD con fuego azul.
const A7 = { fps: { n: 0, t: performance.now(), v: 0, el: null }, aq: { low: 0, t: 0 }, gcT: 0, mem: 0 };
function a7Get(k, d) { try { const v = localStorage.getItem('thebound.' + k); return v == null ? d : v; } catch (e) { return d; } }
function a7Set(k, v) { try { localStorage.setItem('thebound.' + k, v); } catch (e) { } }
if (a7Get('hdart', '1') === '0') A8.off = true;

// ---------- FPS ----------
hookAfter('render', () => { A7.fps.n++; });
function a7FpsMount() { const hud = document.getElementById('hud'); if (A7.fps.el || !hud) return;
  const el = document.createElement('div'); el.id = 'fps7'; el.innerHTML = '<span></span>'; hud.appendChild(el); A7.fps.el = el;
  const st = document.createElement('style'); st.textContent = `#fps7{position:fixed;right:calc(13.6em + env(safe-area-inset-right,0px));top:calc(3.2em + env(safe-area-inset-top,0px));pointer-events:none;z-index:3}
#fps7 span{display:block;font-size:.78em;line-height:1;padding:.36em .55em;border-radius:.55em;background:rgba(14,9,7,.74);border:1px solid rgba(255,216,96,.35);color:#9dff8a;font-weight:700;letter-spacing:.03em;font-variant-numeric:tabular-nums;white-space:nowrap}
#fps7.mid span{color:#ffd860}#fps7.low span{color:#ff7a6a}body.nofps7 #fps7{display:none}`; document.head.appendChild(st);
  document.body.classList.toggle('nofps7', a7Get('fps', '1') !== '1'); }
setInterval(() => { const now = performance.now(), F = A7.fps, dt = now - F.t; if (document.hidden) { F.n = 0; F.t = now; return; } if (dt < 300) return;
  const v = Math.round(F.n * 1000 / dt); F.n = 0; F.t = now; F.v = v; if (!F.el) a7FpsMount(); const el = F.el;
  if (el) { const s = v + ' FPS', sp = el.firstChild; if (sp.textContent !== s) sp.textContent = s; const c = v >= 50 ? '' : v >= 30 ? 'mid' : 'low'; if (el.className !== c) el.className = c; }
  a7FpsPlace();
  try { a7Auto(v, now); } catch (e) { errOnce('a7auto', e); } }, 1000);

// junto al oro, a su izquierda (se mueve si el número de oro crece); si no hay oro visible, bajo la tuerca
function a7FpsPlace() { const el = A7.fps.el, g = document.getElementById('goldbox'); if (!el) return; const r = g && g.offsetParent !== null ? g.getBoundingClientRect() : null;
  if (!r || !r.width) { if (el.style.right) { el.style.right = ''; el.style.top = ''; } return; }
  const h = el.offsetHeight || 18, R = Math.round(window.innerWidth - r.left + 5) + 'px', T = Math.round(r.top + (r.height - h) / 2) + 'px';
  if (el.style.right !== R) el.style.right = R; if (el.style.top !== T) el.style.top = T; }
// ---------- calidad automática ----------
function a7Auto(v, now) { const Q = A7.aq;
  // 7.71: la cola de dibujos HD solo frena 15 s (en un celular muy lento nunca se vacía y la calidad automática no actuaba)
  if (A8.q.length) Q.qT = Q.qT || now; else Q.qT = 0;
  if (a7Get('aq', '1') !== '1' || !G.P || (typeof titleMode !== 'undefined' && titleMode) || G.paused || now - OPT.bootT < 20000 || now - OPT.lastIn > 80000 || OPT.on || (Q.qT && now - Q.qT < 15000)) { Q.low = 0; return; }
  // 7.73-7.74: paso a paso y sin prisas. 1) < 34 FPS 8 s → modo ligero (hierba al viento, clima y gente lejana: lo que de verdad pesa).
  if (!A7.lite) { if (v < 34) Q.low++; else Q.low = Math.max(0, Q.low - 2); if (Q.low < 8) return; Q.low = 0; a7Lite(true); Q.t = now;
    toast(L2('El juego iba lento: se activó el modo ligero (sin hierba al viento ni clima dibujado, menos gente lejos). Puedes quitarlo en Ajustes.', 'The game was slow: light mode turned on (no wind on the grass, no weather effects, fewer far-away people). You can turn it off in Settings.'), 'info', 7); return; }
  if (now - Q.t < 15000) { Q.low = 0; return; }
  // 7.74 (Sergio: «mejor que sí apague el HD, muchos no se acordarán»): 2) < 28 FPS 10 s → se apagan los dibujos HD de aldeas; 3) < 22 FPS 12 s → modo optimizado
  if (HDS > 1 && !A8.off) { if (v < 28) Q.low++; else Q.low = Math.max(0, Q.low - 2); if (Q.low < 10) return; Q.low = 0; Q.t = now; a7Art(false);
    toast(L2('El juego iba lento: se apagaron los dibujos HD de aldeas y edificios. Puedes volver a encenderlos en Ajustes.', 'The game was slow: the HD drawings of towns and buildings were turned off. You can turn them back on in Settings.'), 'info', 7); return; }
  if (v < 22) Q.low++; else Q.low = Math.max(0, Q.low - 2); if (Q.low < 12) return; Q.low = 0; Q.t = now;
  optApply(true, true); toast(L2('Se activó el modo optimizado porque el juego iba lento. Puedes quitarlo en Ajustes.', 'Optimized mode turned on because the game was lagging. You can turn it off in Settings.'), 'info', 6); }
function a7Art(on) { A8.off = !on; a7Set('hdart', on ? '1' : '0'); if (!on) a7Free(); }
function a7Free() { for (const c of A8.live) { c.h2 = null; c.a8q = 0; } A8.live.clear(); for (const k in A8.an) A8.an[k].dead = 1; A8.an = {}; A8.q.length = 0; A8.wd = {}; A8.wmT = null;
  if (typeof A8_SRM !== 'undefined') A8_SRM.q = {}; if (!A7S.ok) A7S.st = 0; }
// presupuesto de memoria de los dibujos HD (lo más viejo primero; nunca lo que se vio hace menos de 8 s)
function a7Gc() { const now = G.t, LIM = OPT_LOWMEM ? 36e6 : 72e6, L = []; let tot = 0;
  for (const c of A8.live) { const h = c.h2; if (!h) { A8.live.delete(c); continue; } const b = h.width * h.height * 4; tot += b; L.push([c.h2u || 0, b, c, null]); }
  for (const k in A8.an) { const A = A8.an[k]; if (!A.ok) continue; let b = 0; for (const f of A.fr) if (f && f.c && f.c.h2) b += f.c.h2.width * f.c.h2.height * 4; tot += b; L.push([A.u || 0, b, null, k]); }
  L.sort((a, b) => a[0] - b[0]);
  for (const [u, b, c, k] of L) { if (now - u < 8 || (now - u < 90 && tot <= LIM)) break; if (c) { c.h2 = null; c.a8q = 0; A8.live.delete(c); } else { A8.an[k].dead = 1; delete A8.an[k]; } tot -= b; }
  A7.mem = tot; }
V33_TICKS.push(dt => { A8.fr = G.t; A7.gcT += dt || 0; if (A7.gcT < 5) return; A7.gcT = 0; try { a7Gc(); } catch (e) { errOnce('a7gc', e); } });

// ---------- botones: tamaño y posición ----------
const A7B = { sz: 1, pos: {}, ed: false, drag: null };
{ const s = parseInt(a7Get('btnsz', '1'), 10); A7B.sz = s === 0 || s === 2 ? s : 1; try { A7B.pos = JSON.parse(a7Get('btnpos', '{}')) || {}; } catch (e) { A7B.pos = {}; } }
function a7Sel(k) { return k.startsWith('sk:') ? `#acts>.sk[data-s="${k.slice(3)}"]` : '#' + k; }
function a7Key(el) { if (!el || el.nodeType !== 1) return null; if (el.id) return el.id; if (el.classList.contains('sk') && el.dataset.s != null) return 'sk:' + el.dataset.s; return null; }
function a7BtnCss() { let st = document.getElementById('btn7css'); if (!st) { st = document.createElement('style'); st.id = 'btn7css'; document.head.appendChild(st); }
  const z = [84, 100, 122][A7B.sz]; let css = z !== 100 ? `#acts,#joy{font-size:${z}%}#hotbar{font-size:${Math.round(100 + (z - 100) * 0.6)}%}` : '';
  for (const k in A7B.pos) { const p = A7B.pos[k]; if (p) css += `${a7Sel(k)}{translate:${Math.round(p[0])}px ${Math.round(p[1])}px}`; }
  st.textContent = css; }
function a7BtnSize(s) { A7B.sz = s; a7Set('btnsz', String(s)); a7BtnCss(); }
function a7BtnReset() { A7B.pos = {}; a7Set('btnpos', '{}'); a7BtnCss(); }
function a7Movables() { const out = [], acts = document.getElementById('acts'); if (acts) for (const el of acts.children) if (a7Key(el) && el.offsetParent !== null) out.push(el);
  for (const id of ['joy', 'hotbar']) { const el = document.getElementById(id); if (el && el.offsetParent !== null) out.push(el); } return out; }
function a7EditStart() { if (A7B.ed) return; try { if (typeof closePanel === 'function') closePanel(); } catch (e) { } A7B.ed = true; document.body.classList.add('bed7');
  for (const el of a7Movables()) el.classList.add('mv7');
  let bar = document.getElementById('bed7'); if (!bar) { bar = document.createElement('div'); bar.id = 'bed7'; document.body.appendChild(bar); }
  bar.innerHTML = `<span>✋ ${L2('Arrastra los botones para moverlos', 'Drag the buttons to move them')}</span><button class="btn sm" id="bed7R">↺ ${L2('Restaurar original', 'Restore original')}</button><button class="btn gold sm" id="bed7OK">✔ ${L2('Listo', 'Done')}</button>`;
  bar.hidden = false; bar.querySelector('#bed7OK').onclick = a7EditEnd; bar.querySelector('#bed7R').onclick = () => { a7BtnReset(); for (const el of document.querySelectorAll('.mv7')) el.style.translate = ''; }; }
function a7EditEnd() { A7B.ed = false; A7B.drag = null; document.body.classList.remove('bed7'); for (const el of document.querySelectorAll('.mv7')) { el.classList.remove('mv7'); el.style.translate = ''; } const bar = document.getElementById('bed7'); if (bar) bar.hidden = true;
  a7Set('btnpos', JSON.stringify(A7B.pos)); a7BtnCss(); }
{ const block = e => { if (!A7B.ed) return false; const t = e.target; if (t && t.closest && t.closest('#bed7')) return false; e.preventDefault(); e.stopImmediatePropagation(); return true; };
  window.addEventListener('pointerdown', e => { if (!block(e)) return; const el = e.target.closest && e.target.closest('.mv7'); if (!el) return; const k = a7Key(el), p = A7B.pos[k] || [0, 0];
    A7B.drag = { el, k, sx: e.clientX, sy: e.clientY, ox: p[0], oy: p[1], id: e.pointerId }; }, { capture: true, passive: false });
  window.addEventListener('pointermove', e => { const D = A7B.drag; if (!A7B.ed || !D || e.pointerId !== D.id) return; e.preventDefault(); e.stopImmediatePropagation();
    const x = D.ox + e.clientX - D.sx, y = D.oy + e.clientY - D.sy; A7B.pos[D.k] = [x, y]; D.el.style.translate = `${Math.round(x)}px ${Math.round(y)}px`; }, { capture: true, passive: false });
  const up = e => { const D = A7B.drag; if (!A7B.ed) return; if (!D) { block(e); return; } e.preventDefault(); e.stopImmediatePropagation(); A7B.drag = null;
    // que no se salga de la pantalla
    const r = D.el.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight, p = A7B.pos[D.k] || [0, 0]; let dx = 0, dy = 0;
    if (r.left < 0) dx = -r.left; else if (r.right > W) dx = W - r.right; if (r.top < 0) dy = -r.top; else if (r.bottom > H) dy = H - r.bottom;
    A7B.pos[D.k] = [p[0] + dx, p[1] + dy]; if (Math.abs(A7B.pos[D.k][0]) < 2 && Math.abs(A7B.pos[D.k][1]) < 2) delete A7B.pos[D.k];
    a7BtnCss(); D.el.style.translate = ''; a7Set('btnpos', JSON.stringify(A7B.pos)); };
  window.addEventListener('pointerup', up, { capture: true, passive: false }); window.addEventListener('pointercancel', up, { capture: true, passive: false });
  for (const ev of ['touchstart', 'touchend', 'touchmove', 'mousedown', 'mouseup', 'click', 'contextmenu']) window.addEventListener(ev, block, { capture: true, passive: false }); }
{ const st = document.createElement('style'); st.textContent = `body.bed7 .mv7{outline:2px dashed #ffd860;outline-offset:3px;cursor:move;touch-action:none}
#bed7{position:fixed;left:50%;top:calc(.6em + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:10050;display:flex;gap:.5em;align-items:center;flex-wrap:wrap;justify-content:center;background:rgba(14,9,7,.94);border:2px solid var(--gold,#d8a83a);border-radius:.7em;padding:.45em .7em;color:#fff4d8;font-size:.92em;max-width:94vw}`;
  document.head.appendChild(st); }
a7BtnCss();

// ---------- Ajustes ----------
hookAfter('renderOpts', (r, B) => { try { if (!B || B.querySelector('#oFps7')) return; const fr = B.querySelector('.frame') || B; const hs = [...fr.querySelectorAll('h3')];
  const before = hs.find(x => /Partida|Save|Game data/i.test(x.textContent)) || null; const d = document.createElement('div');
  d.innerHTML = `<h3>🖥 ${L2('Pantalla y rendimiento', 'Display and performance')}</h3>
<label class="tg"><input type="checkbox" id="oFps7" ${a7Get('fps', '1') === '1' ? 'checked' : ''}> ${L2('Mostrar los FPS (imágenes por segundo) junto al oro', 'Show FPS (frames per second) next to the gold')}</label>
<label class="tg"><input type="checkbox" id="oAq7" ${a7Get('aq', '1') === '1' ? 'checked' : ''}> ${L2('Calidad automática (recomendado): si el juego va muy lento, cambia los gráficos solo, paso a paso: modo ligero → dibujos HD de aldeas → modo optimizado. Quítala si prefieres elegir tú', 'Automatic quality (recommended): if the game is very slow, it changes the graphics by itself, step by step: light mode → HD town drawings → optimized mode. Turn it off if you prefer to choose yourself')}</label>
<label class="tg"><input type="checkbox" id="oLite7" ${A7.lite ? 'checked' : ''}> ${L2('Modo ligero: sin hierba al viento ni clima dibujado y menos gente lejos (el HD de los personajes se queda)', 'Light mode: no wind on the grass, no weather effects and fewer far-away people (character HD stays)')}</label>
<label class="tg"><input type="checkbox" id="oCap7" ${a7Get('cap30', '0') === '1' ? 'checked' : ''}> ${L2('Limitar a 30 FPS (ahorra batería; el modo optimizado ya no lo limita solo)', 'Limit to 30 FPS (saves battery; optimized mode no longer limits it by itself)')}</label>
<label class="tg"><input type="checkbox" id="oArt7" ${A8.off ? '' : 'checked'}> ${L2('Dibujos HD de aldeas, objetos y edificios (apágalo si tu celular va lento en los pueblos)', 'HD drawings of towns, objects and buildings (turn it off if your phone is slow in towns)')}</label>
<h3>🎮 ${L2('Botones', 'Buttons')}</h3>
<div class="row" id="oSz7"><span>${L2('Tamaño:', 'Size:')}</span> ${[L2('Pequeño', 'Small'), L2('Normal', 'Normal'), L2('Grande', 'Large')].map((t, i) => `<button class="btn sm${A7B.sz === i ? ' gold' : ''}" data-sz="${i}">${t}</button>`).join('')}</div>
<div class="row"><button class="btn gold" id="oMv7">✋ ${L2('Mover botones', 'Move buttons')}</button><button class="btn" id="oRs7">↺ ${L2('Botones en su sitio original', 'Buttons back to their original place')}</button></div>`;
  if (before) fr.insertBefore(d, before); else fr.appendChild(d);
  d.querySelector('#oFps7').onchange = e => { a7Set('fps', e.target.checked ? '1' : '0'); document.body.classList.toggle('nofps7', !e.target.checked); };
  d.querySelector('#oAq7').onchange = e => a7Set('aq', e.target.checked ? '1' : '0');
  d.querySelector('#oArt7').onchange = e => a7Art(e.target.checked);
  d.querySelector('#oLite7').onchange = e => a7Lite(e.target.checked);
  d.querySelector('#oCap7').onchange = e => { a7Set('cap30', e.target.checked ? '1' : '0'); A7.cap30 = e.target.checked; };
  for (const b of d.querySelectorAll('#oSz7 button')) b.onclick = () => { a7BtnSize(+b.dataset.sz); for (const x of d.querySelectorAll('#oSz7 button')) x.classList.toggle('gold', x === b); };
  d.querySelector('#oMv7').onclick = a7EditStart;
  d.querySelector('#oRs7').onclick = () => { a7BtnReset(); toast(L2('Botones en su sitio original.', 'Buttons back to their original place.'), 'info', 3); };
} catch (e) { errOnce('a7opts', e); } });

// ---------- mundo espiritual: portal y braseros HD ----------
const A7S = { st: 0, ok: 0, used: false };
const A7_BF = ['#1a3a9a', '#2a6ae0', '#5ab0ff', '#a8e0ff', '#ffffff'].map(a8rgb);
function a7BlueFire(B, cx, by, w, h, f, sd) { for (let y = Math.floor(by - h); y < by; y++) for (let x = Math.floor(cx - w / 2); x < cx + w / 2; x++) {
    const t = (by - y) / h, n = a8vn(x * 0.55, y * 0.45 + f * 2.7, sd, 3), n2 = a8vn(x * 1.3, y * 0.9 + f * 4.1, sd + 9, 2), wd = (1 - Math.pow(t, 1.2)) * (0.75 + 0.45 * n), dx = Math.abs(x + 0.5 - cx - (n2 - 0.5) * 3 * t) / (w / 2);
    if (dx >= wd) continue; const i = (1 - dx / wd) * (1 - t * 0.7) + (n2 - 0.5) * 0.3, ci = i > 0.8 ? 4 : i > 0.58 ? 3 : i > 0.36 ? 2 : i > 0.16 ? 1 : 0; B.px(x, y, A7_BF[ci], ci === 0 ? 0.8 : 1); } }
function a7Braz(lit, f) { const B = a8Buf(32, 48), ST = A8K('#5c627c'), RN = A8K('#7ac8ff');
  a8Box(B, 5, 40, 22, 7, a8Sh(ST, 0.85)); a8Cyl(B, 10, 22, 12, 19, ST);
  for (const [x, y] of [[16, 26], [15, 27], [17, 27], [16, 28], [16, 29], [16, 30], [14, 31], [18, 31], [13, 32], [19, 32]]) B.px(x, y, lit ? RN : a8mul(ST, 0.6));
  a8Poly(B, [[3, 16], [29, 16], [24, 23], [8, 23]], (x, y) => a8Sh(ST, (y === 16 ? 1.3 : 1) * (x < 16 ? 1.1 : 0.8))); B.ell(16, 16, 12, 2, a8mul(ST, lit ? 0.5 : 0.32));
  B.outline('#141626');
  if (lit) { a8Glow(B, 16, 29, 7, '#7ac8ff', 0.3); a8Glow(B, 16, 9, 16, '#5ab0ff', 0.32); a7BlueFire(B, 16, 17, 18, 17, f, 77); }
  else for (let i = 0; i < 3; i++) B.px(12 + i * 4, 13 - ((f + i) % 3), A8K('#8aa0c0'), 0.5);
  return B.canvas(); }
function a7Portal(lit, f) { const B = a8Buf(96, 112), ST = A8K('#6a7088'), RN = A8K('#7ac8ff'), cx = 48, cy = 92, open = lit >= 3;
  for (let y = cy - 16; y <= cy + 16; y++) for (let x = cx - 42; x <= cx + 42; x++) { const nx = (x + 0.5 - cx) / 41, ny = (y + 0.5 - cy) / 15, q = nx * nx + ny * ny; if (q > 1) continue;
    const qi = ((x + 0.5 - cx) / 30) ** 2 + ((y + 0.5 - cy) / 10) ** 2;
    if (qi < 1) { const rr = Math.sqrt(qi); B.px(x, y, open ? a8mix(A8K('#eef8ff'), A8K('#3a6ad8'), rr) : a8mix(A8K('#3a4262'), A8K('#1e2236'), rr), open ? 1 : 0.9); continue; }
    const a = Math.atan2(ny, nx), seg = Math.floor((a + Math.PI) / 0.42), edge = ((a + Math.PI) / 0.42) % 1 < 0.1;
    B.px(x, y, edge ? a8mul(ST, 0.45) : a8Sh(ST, (ny < 0 ? 1.14 : 0.86) * (0.9 + R7.h(seg, 1, 81) * 0.2) * (q > 0.86 ? 0.8 : 1))); }
  const RU = [[cx - 35, cy], [cx + 35, cy], [cx, cy + 12]]; RU.forEach(([x, y], i) => B.rect(x - 2, y - 1, 4, 3, i < lit ? RN : a8mul(ST, 0.5)));
  B.outline('#101422');
  RU.forEach(([x, y], i) => { if (i < lit) { B.px(x, y - 2, A8K('#ffffff')); a8Glow(B, x, y, 9, '#7ac8ff', 0.45); } });
  if (open) { const t = f / 8 * Math.PI * 2, px = cx, py = 50, rx = 22, ry = 38; a8Glow(B, px, py + 10, 48, '#7ab8ff', 0.22);
    for (let y = py - ry; y <= py + ry; y++) for (let x = px - rx; x <= px + rx; x++) { const nx = (x + 0.5 - px) / rx, ny = (y + 0.5 - py) / ry, r = Math.sqrt(nx * nx + ny * ny); if (r > 1) continue;
      const th = Math.atan2(ny, nx), sw = Math.sin(th * 3 + r * 9 - t * 2) * 0.5 + 0.5, sw2 = Math.sin(th * 5 - r * 6 + t * 3) * 0.5 + 0.5;
      let c = a8mix(A8K('#ffffff'), A8K('#7ac8ff'), Math.min(1, r * 1.3)); c = a8mix(c, A8K('#5a3ad0'), Math.min(1, Math.max(0, r - 0.55) * 1.6 * (0.5 + 0.5 * sw))); c = a8mix(c, A8K('#fff4c0'), (1 - r) * sw2 * 0.35);
      if (r > 0.9) c = a8mix(A8K('#e8f4ff'), A8K('#8ab8ff'), (r - 0.9) * 10); B.px(x, y, c, r > 0.9 ? 1 : Math.min(1, 0.55 + 0.45 * (sw * 0.6 + (1 - r) * 0.6))); }
    for (let i = 0; i < 12; i++) { const a = t + i * 0.52, rr = 25 + (i % 3) * 5, h = (i * 13 + f * 4) % 44; B.px(px + Math.cos(a) * rr, py + 32 - h, A8K(i % 2 ? '#ffffff' : '#a8e0ff')); B.px(px + Math.cos(a) * rr, py + 33 - h, A8K('#5ab0ff'), 0.6); } }
  return B.canvas(); }
function a7Spr(h2) { const c = mkCanvas(h2.width / 2, h2.height / 2), g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.drawImage(h2, 0, 0, c.width, c.height); c.h2 = h2; return c; }
function a7SpiritArt() { if (A7S.ok) return true; if (A7S.st) return false; A7S.st = 1;
  a8Job((function* () { A7S.b0 = a7Spr(a7Braz(0, 0)); yield; A7S.b1 = []; for (let f = 0; f < 4; f++) { A7S.b1.push(a7Spr(a7Braz(1, f))); yield; }
    A7S.pi = []; for (let n = 0; n < 3; n++) { A7S.pi.push(a7Spr(a7Portal(n, 0))); yield; } A7S.po = []; for (let f = 0; f < 8; f++) { A7S.po.push(a7Spr(a7Portal(3, f))); yield; } A7S.ok = 1; })()); return false; }
const A7_PX = 23 * 16, A7_PY = 17 * 16;
hookBefore('drawEnt', (e, cx, cy) => { if (!e || e.type !== 'deco' || e.map !== 'espiritual') return;
  if (e.k2 === 'brazier') { if (!a7SpiritArt()) return; const s = e.lit ? A7S.b1[Math.floor(G.t * 8) % 4] : A7S.b0; ctx.drawImage(s, Math.round(e.x - 8 - cx), Math.round(e.y - 23 - cy)); return HOOK_SKIP; }
  if (e.k2 === 'spportal7') { if (!a7SpiritArt()) return HOOK_SKIP; const M = G.map, n = M && M.braz ? M.braz.filter(b => b.lit).length : 0, s = n >= 3 ? A7S.po[Math.floor(G.t * 10) % 8] : A7S.pi[n];
    ctx.drawImage(s, Math.round(e.x - 24 - cx), Math.round(e.y - 48 - cy)); return HOOK_SKIP; } });
function a7Portal7(M) { if (!M || !M.spirit) return; if (!M.portal7) M.portal7 = { type: 'deco', k2: 'spportal7', map: 'espiritual', x: A7_PX, y: A7_PY + 2, v: 0 }; if (!G.ents.includes(M.portal7)) G.ents.push(M.portal7); }
hookAfter('makeSpirit', M => { a7Portal7(M); for (const e of G.ents) if (e.id === 'espiritu_guia' && e.map === 'espiritual' && !e.mv7) { e.mv7 = 1; e.y -= 40; if (e.home) e.home.y -= 40; } });
// la columna de luz de la 6.x se cambia por el portal; la flecha y el letrero siguen
for (let i = WORLD_DRAW.length - 1; i >= 0; i--) { const s = String(WORLD_DRAW[i]); if (s.includes('M.spirit') && s.includes('#fff8d0')) WORLD_DRAW.splice(i, 1); }
WORLD_DRAW.push((cx, cy) => { const P = G.P, M = G.map; if (!P || !M || !M.spirit || !M.braz || !M.braz.length || P.dead || !M.braz.every(b => b.lit)) return;
  if (dist2(A7_PX, A7_PY, P.x, P.y) > 44 * 44) drawWpArrow(cx, cy, [(A7_PX - 8) / 16, (A7_PY - 8) / 16]);
  else { const s = textSprite(L2('Entra en el portal', 'Step into the portal'), '#fff4c0'); ctx.drawImage(s, Math.round(A7_PX - cx - s.width / 2), Math.round(A7_PY - cy - 84)); } });
{ let chk = 0; V33_TICKS.push(dt => { const P = G.P, M = G.map; if (!P || !M || !M.spirit || !M.braz) return; chk += dt || 0; if (chk > 1) { chk = 0; a7Portal7(M); }
  if (!M.braz.some(b => b.lit)) A7S.used = false; if (A7S.used || P.dead || !M.braz.every(b => b.lit)) return;
  if (dist2(P.x, P.y, A7_PX, A7_PY) < 14 * 14) { A7S.used = true; sfx('cast'); burst(A7_PX, A7_PY - 24, 30, { sp: 60, up: 60, g: -20, life: 1, c: ['#7ac8ff', '#ffffff', '#fff4c0'] }); doInteract(); } }); }
