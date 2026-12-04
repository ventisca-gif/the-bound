// ================= 7.26 (b): PANTALLA ENTERA PARA OFICIOS (cocina de casa y caja del súper) =================
// Un lienzo que tapa todo el juego (el juego queda en pausa), con coordenadas lógicas de 240 px de alto, toques con el
// dedo (arrastrar, tocar, girar) y la mano del jugador dibujada con su color de piel.
const CK = { el: null, cv: null, g: null, W: 400, H: 240, sc: 1, btns: [], on: false, scr: null, raf: 0, last: 0, ic: {}, fx: [], p: { x: 0, y: 0, down: false, sx: 0, sy: 0, mv: 0, pid: null, onBtn: null } };
{ const st = document.createElement('style'); st.textContent = '#ckScr{position:fixed;inset:0;z-index:9000;background:#120c0a;touch-action:none;user-select:none;-webkit-user-select:none}#ckScr[hidden]{display:none}#ckScr canvas{position:absolute;left:0;top:0;width:100%;height:100%}'; document.head.appendChild(st); }
function ckTry(f) { try { return f(); } catch (e) { if (typeof errOnce === 'function') errOnce('v726 pantalla', e); else console.warn(e); } }
function ckBtnAt(x, y) { for (let i = CK.btns.length - 1; i >= 0; i--) { const b = CK.btns[i]; if (x >= b.x - 2 && y >= b.y - 2 && x <= b.x + b.w + 2 && y <= b.y + b.h + 2) return b; } return null; }
function ckInit() {
  const el = CK.el = document.createElement('div'); el.id = 'ckScr'; el.hidden = true; const cv = CK.cv = document.createElement('canvas'); el.appendChild(cv); document.body.appendChild(el); CK.g = cv.getContext('2d');
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * CK.W, (e.clientY - r.top) / r.height * CK.H]; };
  cv.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); const P_ = CK.p; if (P_.down) return; try { cv.setPointerCapture(e.pointerId); } catch (x) { }
    const [x, y] = pos(e); Object.assign(P_, { x, y, sx: x, sy: y, down: true, mv: 0, pid: e.pointerId, onBtn: ckBtnAt(x, y) }); const s = CK.scr; if (!P_.onBtn && s && s.down) ckTry(() => s.down(x, y)); });
  cv.addEventListener('pointermove', e => { e.preventDefault(); const P_ = CK.p, [x, y] = pos(e); if (P_.down && e.pointerId !== P_.pid) return; P_.mv += Math.hypot(x - P_.x, y - P_.y); P_.x = x; P_.y = y; const s = CK.scr; if (P_.down && !P_.onBtn && s && s.move) ckTry(() => s.move(x, y)); });
  const up = e => { const P_ = CK.p; if (!P_.down || e.pointerId !== P_.pid) return; e.preventDefault(); const [x, y] = pos(e); P_.down = false; P_.pid = null; P_.x = x; P_.y = y; const b = P_.onBtn; P_.onBtn = null;
    if (b) { if (P_.mv < 16 && x >= b.x - 4 && y >= b.y - 4 && x <= b.x + b.w + 4 && y <= b.y + b.h + 4 && !b.dis && b.fn) { if (!b.quiet) sfx('ui'); ckTry(b.fn); } return; }
    const s = CK.scr; if (s && s.up) ckTry(() => s.up(x, y, P_.mv < 8)); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  window.addEventListener('resize', () => { if (CK.on) ckResize(); });
  window.addEventListener('keydown', e => { if (!CK.on) return; e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); const s = CK.scr; if (s && s.esc) ckTry(() => s.esc()); else ckClose(); } }, true);
}
function ckResize() { const iw = innerWidth, ih = innerHeight, dpr = Math.min(2, devicePixelRatio || 1); let H = 240, W = Math.round(H * iw / ih); if (W < 320) { W = 320; H = Math.round(W * ih / iw); }
  CK.W = W; CK.H = H; CK.cv.width = Math.round(iw * dpr); CK.cv.height = Math.round(ih * dpr); CK.sc = CK.cv.width / W; }
function ckOpen(scr) { if (!CK.cv) ckInit(); CK.scr = scr; CK.on = true; CK.fx = []; CK.btns = []; CK.el.hidden = false; G.paused = true; ckResize(); CK.last = performance.now(); cancelAnimationFrame(CK.raf); CK.raf = requestAnimationFrame(ckLoop); }
function ckClose() { CK.on = false; if (CK.el) CK.el.hidden = true; cancelAnimationFrame(CK.raf); const s = CK.scr; CK.scr = null; if (s && s.closed) ckTry(() => s.closed()); G.paused = !$('#panel').hidden || !$('#dialog').hidden || !$('#modal').hidden; uiDirty.hud = true; uiDirty.inv = true; markDirty(true); }
hookAfter('closeModal', () => { if (CK.on) G.paused = true; });
function ckLoop(now) { if (!CK.on) return; CK.raf = requestAnimationFrame(ckLoop); const dt = Math.min(0.05, Math.max(0, (now - CK.last) / 1000) || 0.016); CK.last = now; const g = CK.g;
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#120c0a'; g.fillRect(0, 0, CK.cv.width, CK.cv.height); g.setTransform(CK.sc, 0, 0, CK.sc, 0, 0); g.imageSmoothingEnabled = false;
  const btns = []; const old = CK.btns; CK.btns = btns; const s = CK.scr; ckTry(() => { if (s.upd) s.upd(dt); s.draw(g, CK.W, CK.H, dt); }); if (!btns.length && old.length && CK.p.onBtn) CK.btns = old; ckFxDraw(g, dt); }
// ---------- dibujo ----------
const ckR = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
function ckBox(g, x, y, w, h, fill, edge) { ckR(g, x, y, w, h, edge || '#140c08'); ckR(g, x + 1, y + 1, w - 2, h - 2, fill || '#3a2a20'); ckR(g, x + 1, y + 1, w - 2, 1, 'rgba(255,255,255,.16)'); }
function ckT(g, s, x, y, o) { o = o || {}; const sz = o.sz || 8; g.font = (o.b === false ? '' : 'bold ') + sz + 'px sans-serif'; g.textAlign = o.al || 'left'; g.textBaseline = 'middle'; s = String(s);
  if (o.max) { while (s.length > 2 && g.measureText(s).width > o.max) s = s.slice(0, -2) + '…'; } if (o.sh !== false) { g.fillStyle = 'rgba(0,0,0,.6)'; g.fillText(s, x + 0.7, y + 0.8); } g.fillStyle = o.c || '#fff'; g.fillText(s, x, y); }
function ckWrap(g, s, x, y, w, o) { o = o || {}; const sz = o.sz || 7, lh = o.lh || sz + 2; g.font = (o.b === false ? '' : 'bold ') + sz + 'px sans-serif'; let line = '', yy = y; const flush = () => { ckT(g, line, x, yy, Object.assign({}, o, { sz })); yy += lh; g.font = (o.b === false ? '' : 'bold ') + sz + 'px sans-serif'; };
  for (const wd of String(s).split(' ')) { const t = line ? line + ' ' + wd : wd; if (g.measureText(t).width > w && line) { flush(); line = wd; } else line = t; } if (line) flush(); return yy; }
function ckHit(x, y, w, h, fn, o) { CK.btns.push(Object.assign({ x, y, w, h, fn, dis: false }, o || {})); }
function ckBtn(g, x, y, w, h, label, fn, o) { o = o || {}; const dis = !!o.dis, P_ = CK.p, b0 = P_.onBtn, hot = P_.down && b0 && b0.x === x && b0.y === y && !dis, dy = hot ? 1 : 0, col = dis ? '#4a4440' : (o.c || '#c8902a');
  ckR(g, x, y + 1, w, h, '#120a06'); ckR(g, x, y + dy, w, h - 1, col); ckR(g, x + 1, y + dy + 1, w - 2, 1, 'rgba(255,255,255,.35)'); ckR(g, x, y + h - 2 + dy, w, 1, 'rgba(0,0,0,.28)');
  ckT(g, label, x + w / 2, y + h / 2 + dy, { al: 'center', sz: o.sz || 8, c: dis ? '#9a948c' : (o.tc || '#fff'), max: w - 4 }); CK.btns.push({ x, y, w, h, fn, dis, quiet: o.quiet }); }
function ckIco(g, spec, x, y, s) { const k = iconKey(spec); let c = CK.ic[k]; if (!c) { c = mkCanvas(16, 16); try { genIcon(spec).toCtx(c.getContext('2d'), 0, 0); } catch (e) { } CK.ic[k] = c; } g.drawImage(c, Math.round(x), Math.round(y), s, s); }
function ckStars(g, n, x, y, sz) { for (let i = 0; i < 3; i++) ckT(g, '★', x + (i - 1) * sz * 1.1, y, { al: 'center', sz, c: i < n ? '#ffd040' : '#4a4038' }); }
const CK_SKIN = [['#a86e58', '#e3a98d', '#f6caaf'], ['#8a5640', '#c78c6a', '#dea684'], ['#5e3826', '#905c3e', '#ae7652'], ['#3a2216', '#603c28', '#7c5036']];
function ckSkin() { const i = (G.P && G.P.app && G.P.app.skin) | 0; return CK_SKIN[i] || CK_SKIN[0]; }
const ckRR = (g, x, y, w, h, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); g.fill(); g.stroke(); };
// mano: (x, y) es el punto de agarre. mode: 'open' | 'grab' | 'pinch'. sleeve: color de la manga
function ckHand(g, x, y, mode, sleeve, cuff, flip) { const [d, m, l] = ckSkin(); g.save(); g.translate(Math.round(x), Math.round(y)); if (flip) g.scale(-1, 1); g.lineWidth = 1; g.strokeStyle = '#2a160c'; g.lineJoin = 'round';
  g.fillStyle = sleeve || '#f4f4f0'; g.beginPath(); g.moveTo(4, 6); g.lineTo(34, 46); g.lineTo(52, 32); g.lineTo(16, -2); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = cuff || '#3a5aa8'; g.beginPath(); g.moveTo(4, 6); g.lineTo(9, 13); g.lineTo(21, 4); g.lineTo(16, -2); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = m; ckRR(g, -7, -6, 17, 14, 5);
  if (mode === 'grab') { for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? m : l; ckRR(g, -10, -7 + k * 3.6, 9, 4.2, 2); } g.fillStyle = l; ckRR(g, 1, -10, 5, 9, 2.5); }
  else if (mode === 'pinch') { g.fillStyle = l; ckRR(g, -11, -5, 9, 4, 2); ckRR(g, -9, -1, 8, 4, 2); g.fillStyle = m; ckRR(g, -6, 3, 8, 4, 2); }
  else { for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? m : l; ckRR(g, -7 + k * 4.2, -17 + (k === 0 || k === 3 ? 3 : 0), 3.8, 12, 1.8); } g.fillStyle = l; ckRR(g, 7, -5, 9, 4.5, 2.2); }
  g.fillStyle = d; g.fillRect(-4, 4, 9, 1); g.restore(); }
// partículas y textos de la pantalla
function ckPart(x, y, o) { if (CK.fx.length > 260) return; CK.fx.push(Object.assign({ x, y, vx: 0, vy: 0, g: 0, life: 0.6, t: 0, c: '#fff', s: 2 }, o || {})); }
function ckFloat(x, y, txt, c, sz) { CK.fx.push({ x, y, vx: 0, vy: -18, g: 0, life: 1.1, t: 0, c: c || '#fff', txt, sz: sz || 9 }); }
function ckFxDraw(g, dt) { const L = CK.fx; for (let i = L.length - 1; i >= 0; i--) { const p = L[i]; p.t += dt; if (p.t >= p.life) { L.splice(i, 1); continue; } p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; const a = 1 - p.t / p.life;
    if (p.txt) { g.globalAlpha = Math.min(1, a * 2); ckT(g, p.txt, p.x, p.y, { al: 'center', sz: p.sz, c: p.c }); g.globalAlpha = 1; continue; }
    g.globalAlpha = p.fade === false ? 1 : a; if (p.r) { g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r * (p.grow ? 1 + p.t / p.life * p.grow : 1), 0, 7); g.fill(); } else ckR(g, p.x - p.s / 2, p.y - p.s / 2, p.s, p.s, p.c); g.globalAlpha = 1; } }
const ckLerpC = (a, b, t) => { const A = hexRGB(a), B = hexRGB(b); t = Math.max(0, Math.min(1, t)); return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',') + ')'; };
const ckCl = (v, a, b) => Math.max(a, Math.min(b, v));

// =====================================================================================
// COCINA DE CASA
// =====================================================================================
const KIT = { mode: 'book', sel: null, scr: 0, f: 'all', mix: [], base: null, st: null, res: null, msg: '', drag: null };
const KIT_LIST = () => { const base = KIT.base; return COC_PL().filter(d => KIT.f === 'all' || (KIT.f === 'can' ? cocCan(d, base) : cocMeth(d) === KIT.f)).slice().sort((a, b) => cocCan(b, base) - cocCan(a, base) || cocKnown(b) - cocKnown(a) || a[7] - b[7] || L2(a[1], a[2]).localeCompare(L2(b[1], b[2]))); };
function cocOpen(filter) { const P = G.P; if (!P) return; const base = cocBase(); if (!base || !isHome(base)) { toast(L2('Solo en tu casa', 'Only in your house'), 'warn'); return; }
  if (typeof closeDialog === 'function' && !$('#dialog').hidden) closeDialog(); if (!$('#modal').hidden) closeModal();
  Object.assign(KIT, { base, f: filter || 'all', scr: 0, st: null, res: null, msg: '', mix: [], drag: null, mode: cocK(base).fire ? 'clean' : 'book' }); if (KIT.mode === 'clean') kitCleanInit();
  const L = KIT_LIST(); if (!KIT.sel || !L.some(d => d[0] === KIT.sel)) KIT.sel = L[0] && L[0][0]; ckOpen(KIT_SCR); }
const KIT_SCR = {
  draw(g, W, H, dt) { const m = KIT.mode; if (m === 'book' || m === 'mix' || m === 'up') kitMenu(g, W, H); else if (m === 'cook') kitCookDraw(g, W, H, dt); else if (m === 'res') kitResDraw(g, W, H); else if (m === 'clean') kitCleanDraw(g, W, H, dt); },
  upd(dt) { if (KIT.mode === 'cook' && KIT.st) kitCookUpd(KIT.st, dt); },
  down(x, y) { const m = KIT.mode; if (m === 'book') kitListDown(x, y); else if (m === 'cook') kitCookDown(KIT.st, x, y); else if (m === 'clean') kitScrub(x, y); },
  move(x, y) { const m = KIT.mode; if (m === 'book' && KIT.drag) KIT.scr = Math.max(0, KIT.drag.s - (y - KIT.drag.y)); else if (m === 'cook') kitCookMove(KIT.st, x, y); else if (m === 'clean') kitScrub(x, y); },
  up(x, y, tap) { const m = KIT.mode; if (m === 'book') { if (tap && KIT.drag) kitListTap(x, y); KIT.drag = null; } else if (m === 'cook') kitCookUp(KIT.st, x, y, tap); },
  esc() { if (KIT.mode === 'cook') kitAbandon(); else ckClose(); } };
// ---------- fondo: pared, encimera y cocina según el nivel ----------
function kitBg(g, W, H, dark) { const lv = cocK(KIT.base).lv | 0, hr = typeof ofHour === 'function' ? ofHour() : 12;
  const wall = [['#b89870', '#a8885e'], ['#dfe6ea', '#cdd6dc'], ['#b8c4cc', '#a8b4bc'], ['#f2eee6', '#e4ded2']][lv];
  for (let y = 0; y < 66; y += 10) for (let x = -((y / 10) % 2) * 10; x < W; x += 20) { ckR(g, x, y, 20, 10, wall[((x / 20 + y / 10) | 0) % 2 ? 0 : 1]); ckR(g, x, y + 9, 20, 1, 'rgba(0,0,0,.08)'); ckR(g, x + 19, y, 1, 10, 'rgba(0,0,0,.06)'); }
  if (lv === 3) ckR(g, 0, 60, W, 2, '#d8b040');
  const sky = hr >= 20 || hr < 5 ? '#1a2246' : hr < 7 || hr >= 18 ? '#e88a5a' : '#8ac8f0'; ckBox(g, 14, 8, 50, 40, sky, '#5a3a22'); ckR(g, 38, 9, 2, 38, '#5a3a22'); ckR(g, 15, 27, 48, 2, '#5a3a22'); if (sky === '#1a2246') { ckR(g, 24, 16, 2, 2, '#fff8c0'); ckR(g, 50, 36, 1, 1, '#fff'); }
  ckR(g, W - 120, 30, 100, 4, '#6a4428'); for (let k = 0; k < 6; k++) { const x = W - 114 + k * 16; ckBox(g, x, 16, 10, 14, ['#c8302a', '#e8c040', '#5a9a3a', '#f0e8d8', '#8a4a2a', '#5ab0e0'][k], '#2a1a10'); ckR(g, x + 2, 14, 6, 3, '#d8c8a8'); }
  for (let k = 0; k < 3; k++) { ckR(g, W * 0.42 + k * 18, 8, 1, 14, '#5a4a3a'); ckBox(g, W * 0.42 + k * 18 - 5, 22, 11, 9, ['#8a8a96', '#c87a3a', '#8a8a96'][k], '#2a2a30'); }
  const top = ['#a87a4a', '#c8ccd0', '#9aa4ac', '#e8e4dc'][lv]; ckR(g, 0, 64, W, 30, top); ckR(g, 0, 64, W, 2, 'rgba(255,255,255,.25)'); ckR(g, 0, 92, W, 3, 'rgba(0,0,0,.3)');
  const front = ['#6a4428', '#7a8288', '#5a646c', '#3a3a44'][lv]; ckR(g, 0, 95, W, H - 95, front); for (let x = 6; x < W; x += 64) { ckBox(g, x, 112, 58, H - 118, front, 'rgba(0,0,0,.35)'); ckR(g, x + 26, 118, 6, 2, '#d8c8a8'); }
  if (dark) { g.fillStyle = 'rgba(10,6,4,' + dark + ')'; g.fillRect(0, 0, W, H); } }
function kitTop(g, W, title) { ckR(g, 0, 0, W, 20, 'rgba(26,16,10,.92)'); ckR(g, 0, 20, W, 1, '#c89a5a'); const K = cocK(KIT.base);
  ckT(g, title || ('🍳 ' + L2('Cocina de casa', 'Home kitchen') + ' · ' + COC_TIERS[K.lv][0] + (cocOvenHas(KIT.base) ? ' + ' + L2('horno', 'oven') : '')), 6, 10, { sz: 8, max: W - 150 });
  ckT(g, '👨‍🍳 ' + cocJl() + '   💰 ' + fmt(G.P.gold), W - 30, 10, { al: 'right', sz: 8, c: '#ffe08a' }); ckBtn(g, W - 24, 2, 20, 16, '✕', () => KIT_SCR.esc(), { c: '#a83a2a' }); }
// ---------- menú: recetas, combinar y mejoras ----------
function kitMenu(g, W, H) { kitBg(g, W, H, 0.55); kitTop(g, W);
  const tabs = [['book', '📖 ' + L2('Recetas', 'Recipes')], ['mix', '🧪 ' + L2('Combinar', 'Combine')], ['up', '🛠 ' + L2('Mejoras', 'Upgrades')]]; let x = 4;
  for (const [k, t] of tabs) { ckBtn(g, x, 23, 74, 14, t, () => { KIT.mode = k; KIT.scr = 0; KIT.msg = ''; }, { c: KIT.mode === k ? '#e0a83a' : '#6a4a32', sz: 7 }); x += 77; }
  ckBtn(g, W - 128, 23, 60, 14, '🧊 ' + L2('Nevera', 'Fridge'), () => { ckClose(); fridgeOpen(); }, { c: '#3a7aa8', sz: 7 }); ckBtn(g, W - 64, 23, 60, 14, '📖 ' + L2('Diario', 'Diary'), () => { ckClose(); bookOpen('dia'); }, { c: '#6a4a8a', sz: 7 });
  if (KIT.mode === 'book') kitBook(g, W, H); else if (KIT.mode === 'mix') kitMix(g, W, H); else kitUp(g, W, H); }
function kitBook(g, W, H) { const L = KIT_LIST(), x0 = 4, y0 = 56, w = Math.floor(W * 0.47), h = H - y0 - 4, base = KIT.base;
  const chips = [['all', '📖'], ['can', '✔'], ['sarten', '🍳'], ['parrilla', '🥩'], ['horno', '🍞'], ['olla', '🍲'], ['tabla', '🔪']]; chips.forEach(([k, t], i) => ckBtn(g, x0 + i * (Math.floor(w / 7)), 40, Math.floor(w / 7) - 2, 13, t, () => { KIT.f = k; KIT.scr = 0; const l = KIT_LIST(); if (l[0] && !l.some(d => d[0] === KIT.sel)) KIT.sel = l[0][0]; }, { c: KIT.f === k ? '#e0a83a' : '#5a4030', sz: 7 }));
  ckBox(g, x0, y0, w, h, 'rgba(30,20,14,.9)'); const rh = 20, maxS = Math.max(0, L.length * rh - h + 2); KIT.scr = Math.min(KIT.scr, maxS); KIT.lr = { x0, y0, w, h, rh, n: L.length };
  g.save(); g.beginPath(); g.rect(x0 + 1, y0 + 1, w - 2, h - 2); g.clip();
  L.forEach((d, i) => { const y = y0 + 1 + i * rh - KIT.scr; if (y < y0 - rh || y > y0 + h) return; const kn = cocKnown(d), can = cocCan(d, base), sel = d[0] === KIT.sel;
    if (sel) ckR(g, x0 + 1, y, w - 2, rh - 1, 'rgba(224,168,58,.35)'); else if (i % 2) ckR(g, x0 + 1, y, w - 2, rh - 1, 'rgba(255,255,255,.04)');
    ckIco(g, ['ofi', 'pl_' + d[0]], x0 + 3, y + 2, 16); ckT(g, kn ? L2(d[1], d[2]) : '???', x0 + 22, y + 6, { sz: 7, c: can ? '#ffffff' : '#b8aca0', max: w - 40 });
    ckT(g, COC_MN[cocMeth(d)][0] + ' ' + L2('Nv ', 'Lv ') + cocNeedLv(d) + (cocD().best[d[0]] ? '  ' + '★'.repeat(cocD().best[d[0]]) : ''), x0 + 22, y + 14, { sz: 6, c: '#d8c8a8', b: false });
    ckT(g, can ? '✔' : (!kn || !cocLvOk(d)) ? '🔒' : '·', x0 + w - 8, y + 9, { al: 'center', sz: 8, c: can ? '#8aff8a' : '#a89888' }); });
  g.restore(); if (maxS > 0) { const sh = Math.max(12, h * h / (L.length * rh)); ckR(g, x0 + w - 3, y0 + 1 + (h - sh - 2) * (KIT.scr / maxS), 2, sh, 'rgba(255,220,150,.5)'); }
  // ficha
  const d = plDef(KIT.sel), cx = x0 + w + 4, cw = W - cx - 4; ckBox(g, cx, 40, cw, H - 44, 'rgba(36,24,16,.94)'); if (!d) return; const kn = cocKnown(d), why = cocWhyNot(d, base);
  ckBox(g, cx + 5, 45, 40, 40, '#f4ecd8', '#5a3a22'); ckIco(g, ['ofi', 'pl_' + d[0]], cx + 9, 49, 32);
  let yy = ckWrap(g, kn ? L2(d[1], d[2]) : '??? · ' + L2('Receta secreta', 'Secret recipe'), cx + 50, 50, cw - 54, { sz: 9 });
  yy = ckWrap(g, plTxt(d) + ' · ' + (L2('5 min', '5 min')), cx + 50, yy + 1, cw - 54, { sz: 7, c: '#ffe08a' }); ckT(g, COC_MN[cocMeth(d)][0] + ' ' + COC_MN[cocMeth(d)][1] + ' · ' + L2('Cocina ', 'Cooking ') + cocNeedLv(d), cx + 50, yy + 3, { sz: 7, c: '#d8c8a8', max: cw - 54 });
  const ck = ofi().cook[d[0]] || 0; ckT(g, L2('Cocinado ×', 'Cooked ×') + ck + (cocD().best[d[0]] ? '  ' + L2('Mejor ', 'Best ') + '★'.repeat(cocD().best[d[0]]) : ''), cx + 6, 94, { sz: 7, c: '#c8b8a0' });
  let iy = 106; if (kn) for (const [id, n] of d[8]) { const hv = cocHave(id); ckIco(g, ITEMS[id] ? ITEMS[id].icon : ['bag'], cx + 6, iy - 6, 12); ckT(g, cocIngN(id), cx + 21, iy, { sz: 7, max: cw - 60 }); ckT(g, hv + '/' + n, cx + cw - 8, iy, { al: 'right', sz: 7, c: hv >= n ? '#8aff8a' : '#ff9a8a' }); iy += 14; }
  else ckWrap(g, L2('Lleva ', 'It takes ') + d[8].length + L2(' ingredientes. Pruébalos en 🧪 Combinar.', ' ingredients. Try them in 🧪 Combine.'), cx + 6, iy, cw - 12, { sz: 7, c: '#d8c8a8' });
  if (why) ckWrap(g, why, cx + 6, H - 46, cw - 12, { sz: 7, c: '#ffc890' });
  ckBtn(g, cx + 5, H - 27, cw - 42, 20, '🔥 ' + L2('¡Cocinar!', 'Cook!'), () => kitStart(d), { dis: !!why, c: '#d8602a', sz: 9 });
  if (kn) { const pin = cocD().list.r.includes(d[0]); ckBtn(g, cx + cw - 34, H - 27, 29, 20, '📝', () => { const on = cocPin(d[0]); ckFloat(cx + cw - 20, H - 34, on ? L2('¡Apuntada!', 'Pinned!') : L2('Quitada', 'Removed'), '#ffe08a', 8); }, { c: pin ? '#e0a83a' : '#5a4030' }); } }
function kitListDown(x, y) { const r = KIT.lr; if (r && x >= r.x0 && x <= r.x0 + r.w && y >= r.y0 && y <= r.y0 + r.h) KIT.drag = { y, s: KIT.scr }; }
function kitListTap(x, y) { const r = KIT.lr; if (!r) return; const i = Math.floor((y - r.y0 - 1 + KIT.scr) / r.rh), L = KIT_LIST(); if (L[i]) { KIT.sel = L[i][0]; sfx('ui'); } }
function kitMix(g, W, H) { const base = KIT.base, ids = [...COC_INGS].filter(id => ITEMS[id] && cocHave(id) > 0).sort((a, b) => cocIngN(a).localeCompare(cocIngN(b))), gx = 4, gy = 42, gw = Math.floor(W * 0.58), cs = 24, cols = Math.max(1, Math.floor((gw - 4) / cs));
  ckBox(g, gx, gy, gw, H - gy - 4, 'rgba(30,20,14,.9)'); if (!ids.length) ckWrap(g, L2('No tienes ingredientes. Pídelos en la nevera (🧊) o cómpralos en las hogueras y supermercados.', 'You have no ingredients. Order them in the fridge (🧊) or buy them at campfires and supermarkets.'), gx + 8, gy + 14, gw - 16, { sz: 8 });
  ids.forEach((id, i) => { const x = gx + 3 + (i % cols) * cs, y = gy + 3 + Math.floor(i / cols) * cs; if (y + cs > H - 4) return; const on = KIT.mix.includes(id); ckR(g, x, y, cs - 2, cs - 2, on ? 'rgba(224,168,58,.55)' : 'rgba(255,255,255,.06)'); ckIco(g, ITEMS[id].icon, x + 3, y + 2, 16); ckT(g, cocHave(id), x + cs - 4, y + cs - 6, { al: 'right', sz: 6 });
    ckHit(x, y, cs - 2, cs - 2, () => { const k = KIT.mix.indexOf(id); if (k >= 0) KIT.mix.splice(k, 1); else if (KIT.mix.length < 5) KIT.mix.push(id); else KIT.msg = L2('Como mucho 5 ingredientes.', 'At most 5 ingredients.'); }); });
  const bx = gx + gw + 4, bw = W - bx - 4, cx = bx + bw / 2; ckBox(g, bx, gy, bw, H - gy - 4, 'rgba(36,24,16,.94)'); ckT(g, '🧪 ' + L2('Mezcla de ingredientes', 'Ingredient mix'), cx, gy + 9, { al: 'center', sz: 8 });
  g.fillStyle = '#d8d4cc'; g.strokeStyle = '#2a2420'; g.beginPath(); g.ellipse(cx, gy + 62, bw / 2 - 10, 30, 0, 0, Math.PI); g.fill(); g.stroke(); g.fillStyle = '#f4f0e8'; g.beginPath(); g.ellipse(cx, gy + 62, bw / 2 - 10, 9, 0, 0, 7); g.fill(); g.stroke();
  KIT.mix.forEach((id, i) => { const a = (i / Math.max(1, KIT.mix.length)) * 6.28 + G.t * 0.0; ckIco(g, ITEMS[id].icon, cx - 8 + Math.cos(a) * (KIT.mix.length > 1 ? (bw / 2 - 26) : 0), gy + 48 + Math.sin(a) * 6, 16); });
  ckT(g, KIT.mix.length + '/5', cx, gy + 100, { al: 'center', sz: 7, c: '#d8c8a8' });
  if (KIT.msg) ckWrap(g, KIT.msg, bx + 6, gy + 114, bw - 12, { sz: 7, c: '#ffe08a' });
  ckBtn(g, bx + 5, H - 27, bw - 52, 20, '🧪 ' + L2('Probar', 'Try'), () => kitTryMix(), { dis: KIT.mix.length < 1, c: '#7a4ab0' }); ckBtn(g, bx + bw - 44, H - 27, 39, 20, L2('Vaciar', 'Clear'), () => { KIT.mix = []; KIT.msg = ''; }, { c: '#5a4030', sz: 7 }); }
function kitTryMix() { const mix = KIT.mix, base = KIT.base; const d = COC_PL().find(d => d[8].length === mix.length && d[8].every(m => mix.includes(m[0])));
  if (d) { const nm = L2(d[1], d[2]); if (!cocLvOk(d)) { KIT.msg = '«' + nm + '»: ' + L2('necesitas Cocina ', 'you need Cooking ') + cocNeedLv(d) + '.'; return; }
    const miss = d[8].filter(([id, n]) => cocHave(id) < n); if (miss.length) { KIT.msg = L2('¡Es la receta de «', 'It is the recipe for «') + nm + L2('»! Pero te falta: ', '»! But you are missing: ') + miss.map(([id, n]) => cocIngN(id) + ' ' + cocHave(id) + '/' + n).join(', '); if (d[10] && !cocD().disc[d[0]]) { cocD().disc[d[0]] = 1; cocLog('🔍 ' + L2('Descubriste la receta secreta: ', 'You discovered the secret recipe: ') + nm); } return; }
    if (cocMeth(d) === 'horno' && !cocOvenHas(base)) { KIT.msg = L2('«', '«') + nm + L2('» se hace al horno: cómpralo en 🛠 Mejoras.', '» is baked: buy an oven in 🛠 Upgrades.'); return; }
    if (d[10] && !cocD().disc[d[0]]) { cocD().disc[d[0]] = 1; cocLog('🔍 ' + L2('Descubriste la receta secreta: ', 'You discovered the secret recipe: ') + nm); sfx('quest'); }
    KIT.mix = []; KIT.sel = d[0]; kitStart(d); return; }
  let best = null, bo = 0; for (const q of COC_PL()) { const o = q[8].filter(m => mix.includes(m[0])).length - mix.filter(id => !q[8].some(m => m[0] === id)).length * 0.5; if (o > bo) { bo = o; best = q; } }
  if (best && bo >= 1.5) { const left = best[8].filter(m => !mix.includes(m[0])).length, extra = mix.filter(id => !best[8].some(m => m[0] === id)).length;
    KIT.msg = L2('Huele a ', 'It smells like ') + (cocKnown(best) ? '«' + L2(best[1], best[2]) + '»' : L2('algo secreto', 'something secret')) + '… ' + (left ? L2('Falta', 'Missing') + ' ' + left + L2(' ingrediente(s)', ' ingredient(s)') : '') + (extra ? (left ? ' · ' : '') + L2('Sobra', 'Too many') + ': ' + extra : '') + '.'; }
  else KIT.msg = L2('Esa mezcla no sabe a nada. Prueba otra combinación.', 'That mix tastes of nothing. Try another combination.'); sfx('ui'); }
function kitUp(g, W, H) { const K = cocK(KIT.base), P = G.P; let y = 42; const bx = 4, bw = W - 8;
  COC_TIERS.forEach(([n, price, desc], i) => { if (!i) return; const own = K.lv >= i, next = K.lv === i - 1; ckBox(g, bx, y, bw, 40, own ? 'rgba(40,70,30,.9)' : 'rgba(36,24,16,.94)'); ckT(g, ['', '🔥', '🍳', '👨‍🍳'][i] + ' ' + n, bx + 6, y + 8, { sz: 8, c: own ? '#c8ffb0' : '#fff' });
    ckWrap(g, desc, bx + 6, y + 19, bw - 100, { sz: 6, c: '#d8c8a8', b: false });
    if (own) ckT(g, '✔ ' + L2('Tuya', 'Owned'), bx + bw - 8, y + 20, { al: 'right', sz: 8, c: '#8aff8a' }); else ckBtn(g, bx + bw - 86, y + 10, 80, 20, fmt(price) + ' 💰', () => { if (P.gold < price) { KIT.msg = L2('No tienes oro suficiente', 'Not enough gold'); return; } P.gold -= price; K.lv = i; sfx('level'); cocLog('🛠 ' + L2('Nueva cocina: ', 'New kitchen: ') + n); ckFloat(W / 2, y + 20, n + '!', '#ffe08a', 11); markDirty(true); }, { dis: !next || P.gold < price, c: '#2a8a4a', sz: 7 });
    y += 43; });
  const ov = cocOvenHas(KIT.base); ckBox(g, bx, y, bw, 34, ov ? 'rgba(40,70,30,.9)' : 'rgba(36,24,16,.94)'); ckT(g, '🍞 ' + L2('Horno de la casa', 'House oven'), bx + 6, y + 8, { sz: 8, c: ov ? '#c8ffb0' : '#fff' });
  ckWrap(g, L2('Para hornear carnes, panes, pizzas y postres (15 recetas). También vale el Horno de leña del oficio colocado en esta casa.', 'To bake roasts, bread, pizza and desserts (15 recipes). The Cooking job\'s Wood oven placed in this house also counts.'), bx + 6, y + 18, bw - 100, { sz: 6, c: '#d8c8a8', b: false });
  if (ov) ckT(g, '✔ ' + L2('Tuyo', 'Owned'), bx + bw - 8, y + 17, { al: 'right', sz: 8, c: '#8aff8a' }); else ckBtn(g, bx + bw - 86, y + 7, 80, 20, fmt(COC_OVEN) + ' 💰', () => { if (P.gold < COC_OVEN) return; P.gold -= COC_OVEN; K.oven = 1; sfx('level'); cocAddOven(); cocLog('🍞 ' + L2('Compraste un horno', 'You bought an oven')); ckFloat(W / 2, y + 18, L2('¡Horno nuevo!', 'New oven!'), '#ffe08a', 11); markDirty(true); }, { dis: P.gold < COC_OVEN, c: '#2a8a4a', sz: 7 });
  y += 38; if (KIT.msg) ckT(g, KIT.msg, W / 2, Math.min(H - 8, y + 6), { al: 'center', sz: 7, c: '#ffe08a' }); }

// ---------- empezar a cocinar ----------
const KIT_ICOL = id => { const g = IG.find(q => 'ig_' + q[0] === id); if (g) return g[3]; if (/^(sardina|lubina|perca|salmon|anguila|pez|atun|koi|leg_|arapaima|trucha)/.test(id)) return '#c8d8e8'; return ({ trigo: '#e8c870', tomate: '#e83a2a', zanahoria: '#f08a2a', uva: '#7a3a9a', calabaza: '#f0902a', melon: '#9ad050' })[id] || (/herb/.test(id) ? '#4aa04a' : '#c8a060'); };
function kitStart(d) { const base = KIT.base; if (!cocCan(d, base)) { KIT.msg = cocWhyNot(d, base); return; } for (const [id, n] of d[8]) cocTake(id, n); markDirty(true);
  const W = CK.W, H = CK.H, m = cocMeth(d), KB = cocBonus(base), cols = d[8].map(([id]) => KIT_ICOL(id));
  const st = KIT.st = { d, m, KB, ph: m === 'tabla' ? 'cook' : 'prep', t: 0, D: 0, B: 0, stick: 0, heat: 0, fire: 0, fireT: 0, out: 0, done: 0, pw: 0.06 * KB.zone, cols, msg: '' };
  const n = d[8].length; st.tok = d[8].map(([id, q], i) => { const hx = W / 2 + (i - (n - 1) / 2) * Math.min(46, (W - 80) / n), hy = 78; return { id, q, hx, hy, x: hx, y: hy, in: 0 }; });
  st.vx = W / 2; st.vy = 166; st.pieces = []; for (let k = 0; k < 13; k++) st.pieces.push({ dx: (Math.random() - 0.5) * 46, dy: (Math.random() - 0.5) * 13, c: cols[k % cols.length], z: 0, vz: 0, s: 5 + Math.random() * 4 });
  if (m === 'sarten') Object.assign(st, { pan: { x: W / 2, grab: 0, off: 0, vx: 0 }, shk: 0 });
  if (m === 'parrilla') { const k = d[7] >= 3 ? 3 : 2; st.meat = []; for (let i = 0; i < k; i++) st.meat.push({ x: W / 2 + (i - (k - 1) / 2) * 52, y: 162, c: [0, 0], dn: 0, toss: 0, fl: 0, col: cols[0] }); st.flare = null; st.flT = 4; }
  if (m === 'horno') Object.assign(st, { T: 150 + d[7] * 15, temp: 0, cur: 20, dev: 0, devT: 0, even: 1, turn: 0, turnT: 0, dial: 0 });
  if (m === 'olla') Object.assign(st, { ang: null, spd: 0, spill: 0, salt: 0, saltT: 0, saltDone: 0, spoon: null });
  if (m === 'tabla') Object.assign(st, { ci: 0, cuts: [], need: 3, ouch: 0, stroke: null, tt: 0 });
  st.lid = { x: W - 54, y: 118, drag: 0 }; KIT.mode = 'cook'; KIT.res = null; sfx('pickup'); }
function kitAbandon() { const st = KIT.st; if (!st || st.done) { KIT.mode = 'book'; return; } st.abandon = (st.abandon || 0) + 1; if (st.abandon < 2) { st.msg = L2('Toca ✕ otra vez para dejarlo (pierdes los ingredientes).', 'Tap ✕ again to give up (you lose the ingredients).'); st.msgT = 3; return; } KIT.mode = 'book'; KIT.st = null; cocLog('🚪 ' + L2('Dejaste a medias: ', 'You gave up on: ') + L2(st.d[1], st.d[2])); }
// ---------- dibujo común de la cocina en marcha ----------
const KIT_TIPS = { prep: L2('Arrastra los ingredientes con el dedo hasta el recipiente.', 'Drag the ingredients with your finger into the cookware.'),
  sarten: L2('Prende el fuego (perilla), agarra la sartén por el mango y muévela para que no se pegue. Emplata en el punto dorado.', 'Light the fire (knob), grab the pan by the handle and shake it so nothing sticks. Plate up in the golden zone.'),
  parrilla: L2('Toca una pieza para voltearla y arrástrala para apartarla de las llamaradas. El centro quema más.', 'Tap a piece to flip it and drag it away from flare-ups. The centre is hottest.'),
  horno: L2('Gira la perilla hasta la temperatura de la receta, gira la bandeja cuando te avise y abre el horno en el punto.', 'Turn the dial to the recipe temperature, turn the tray when told and open the oven at the right moment.'),
  olla: L2('Prende el fuego y remueve en círculos con el dedo dentro de la olla: ni muy lento (se pega) ni muy rápido (se derrama).', 'Light the fire and stir in circles with your finger inside the pot: not too slow (it sticks) nor too fast (it spills).'),
  tabla: L2('Desliza el dedo de arriba abajo sobre cada ingrediente para cortarlo. ¡Cuidado con la otra mano!', 'Swipe your finger downwards over each ingredient to cut it. Mind your other hand!') };
function kitStove(g, W, H, st) { const lv = cocK(KIT.base).lv | 0, x0 = W / 2 - Math.min(150, W * 0.36), x1 = W - x0; ckBox(g, x0, 102, x1 - x0, 104, ['#2a2622', '#34363a', '#2a2e32', '#1e1e24'][lv], '#0a0806'); ckR(g, x0 + 2, 104, x1 - x0 - 4, 2, 'rgba(255,255,255,.12)');
  ckR(g, x0, 206, x1 - x0, H - 206, ['#5a3a22', '#8a9096', '#6a747c', '#2a2a34'][lv]); return [x0, x1]; }
function kitBurner(g, x, y, heat, big) { g.strokeStyle = '#0e0c0a'; g.fillStyle = '#18161a'; g.beginPath(); g.ellipse(x, y, big ? 34 : 26, big ? 11 : 8, 0, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#4a4650'; g.beginPath(); g.ellipse(x, y, big ? 24 : 18, big ? 7 : 5, 0, 0, 7); g.stroke();
  if (heat > 0) for (let k = 0; k < 12; k++) { const a = k / 12 * 6.28, fx = x + Math.cos(a) * (big ? 22 : 16), fy = y + Math.sin(a) * (big ? 6.5 : 4.6), h = 2 + heat * 2 + Math.sin(G.t * 30 + k * 2) * 1.5; ckR(g, fx - 1, fy - h, 2, h, heat >= 3 ? '#ff9a3a' : '#5a9aff'); ckR(g, fx - 0.5, fy - h * 0.55, 1, h * 0.55, heat >= 3 ? '#fff0a0' : '#c8e0ff'); } }
function kitKnob(g, x, y, st) { g.fillStyle = '#d8d8e0'; g.strokeStyle = '#1a1a20'; g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); g.stroke(); const a = -2.4 + st.heat * 1.2; g.strokeStyle = '#c8302a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); g.stroke(); g.lineWidth = 1;
  for (let k = 0; k < 4; k++) { const b = -2.4 + k * 1.2; ckR(g, x + Math.cos(b) * 14 - 1, y + Math.sin(b) * 14 - 1, 2, 2, k <= st.heat ? (k === 3 ? '#ff7a3a' : k ? '#5a9aff' : '#888') : '#444'); }
  ckT(g, ['OFF', L2('bajo', 'low'), L2('medio', 'med'), L2('alto', 'high')][st.heat], x, y + 18, { al: 'center', sz: 6, c: '#ffe08a' });
  ckHit(x - 14, y - 14, 28, 34, () => { st.heat = (st.heat + 1) % 4; sfx(st.heat ? 'fire' : 'ui'); }, { quiet: 1 }); }
function kitMeter(g, W, st, label) { const x = 8, y = 26, w = Math.min(170, W * 0.42), sx = v => x + w * Math.min(1, v / 1.25);
  ckR(g, x - 1, y - 1, w + 2, 10, '#0a0806'); ckR(g, x, y, w, 8, '#6a6a70'); ckR(g, sx(0.5), y, sx(0.9) - sx(0.5), 8, '#4a9a3a'); ckR(g, sx(0.7 - st.pw), y, sx(0.7 + st.pw) - sx(0.7 - st.pw), 8, '#ffd040'); ckR(g, sx(0.9), y, sx(1.12) - sx(0.9), 8, '#8a5a2a'); ckR(g, sx(1.12), y, x + w - sx(1.12), 8, '#1a1a1a');
  const mx = sx(st.D); ckR(g, mx - 1, y - 3, 3, 14, '#ffffff'); ckT(g, label || L2('Punto', 'Doneness'), x, y + 15, { sz: 6, c: '#ffe08a' });
  if (st.m !== 'tabla') { const bw = 60, bx = x + w + 10; ckR(g, bx - 1, y - 1, bw + 2, 10, '#0a0806'); ckR(g, bx, y, bw, 8, '#3a3a3a'); ckR(g, bx, y, bw * Math.min(1, st.B), 8, st.B > 0.7 ? '#ff3a1a' : st.B > 0.35 ? '#e88a2a' : '#8a8a8a'); ckT(g, '💨 ' + L2('Quemado', 'Burn'), bx, y + 15, { sz: 6, c: '#ffc8a0' }); } }
function kitFireDraw(g, x, y, r, st) { for (let k = 0; k < 18; k++) { const a = k / 18 * 6.28 + G.t, h = r * (0.6 + 0.5 * Math.sin(G.t * 14 + k * 1.7)); const fx = x + Math.cos(a) * r * 0.6; g.fillStyle = ['#ff3a1a', '#ff8a2a', '#ffd040', '#fff4b0'][k % 4]; g.beginPath(); g.moveTo(fx - 5, y); g.lineTo(fx, y - h); g.lineTo(fx + 5, y); g.fill(); }
  if (Math.random() < 0.5) ckPart(x + (Math.random() - 0.5) * r, y - r * 0.8, { vy: -40, vx: (Math.random() - 0.5) * 20, life: 1, r: 4, grow: 2, c: 'rgba(40,36,34,.55)' }); }
function kitLid(g, st) { if (!st.fire || st.m === 'horno') return; const L = st.lid; g.fillStyle = '#9aa0a8'; g.strokeStyle = '#2a2a30'; g.beginPath(); g.ellipse(L.x, L.y, 30, 10, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#c8ccd0'; g.beginPath(); g.ellipse(L.x, L.y - 3, 22, 6, 0, 0, 7); g.fill(); ckR(g, L.x - 5, L.y - 13, 10, 5, '#2a2a30');
  ckT(g, '⬅ ' + L2('¡Tapa!', 'Lid!'), L.x, L.y + 18, { al: 'center', sz: 8, c: '#ffd040' }); }
function kitCookDraw(g, W, H, dt) { const st = KIT.st; if (!st) { KIT.mode = 'book'; return; } kitBg(g, W, H); kitStove(g, W, H, st);
  if (st.ph === 'prep') kitPrepDraw(g, W, H, st); else ({ sarten: kitPanDraw, parrilla: kitGrillDraw, horno: kitOvenDraw, olla: kitPotDraw, tabla: kitBoardDraw })[st.m](g, W, H, st);
  kitLid(g, st); kitTop(g, W, COC_MN[st.m][0] + ' ' + L2(st.d[1], st.d[2]) + (st.KB.lv ? ' · ' + COC_TIERS[st.KB.lv][0] : ''));
  if (st.ph !== 'prep' && st.m !== 'tabla') kitMeter(g, W, st);
  const tip = st.msgT > 0 ? st.msg : KIT_TIPS[st.ph === 'prep' ? 'prep' : st.m]; ckR(g, 0, H - 13, W * 0.62, 13, 'rgba(10,6,4,.7)'); ckT(g, tip, 4, H - 6.5, { sz: 6, c: st.msgT > 0 ? '#ffd040' : '#e8dcc8', b: false, max: W * 0.62 - 6 });
  if (st.fire) { const f = Math.max(0, st.fireT); g.fillStyle = `rgba(255,60,20,${(0.12 + 0.08 * Math.sin(G.t * 12)).toFixed(2)})`; g.fillRect(0, 0, W, H); ckT(g, '🔥 ' + L2('¡FUEGO! ', 'FIRE! ') + (st.KB.safe ? L2('Rociadores…', 'Sprinklers…') : st.m === 'horno' ? L2('¡Usa el extintor!', 'Use the extinguisher!') : L2('¡Arrastra la tapa encima!', 'Drag the lid on top!')) + ' ' + f.toFixed(1) + 's', W / 2, 48, { al: 'center', sz: 11, c: '#ffd040' }); }
  // mano libre si no se está agarrando nada
  const P_ = CK.p; if (P_.down && !P_.onBtn && !st.holding) ckHand(g, P_.x + 4, P_.y + 6, 'open'); }
// ---------- preparar: arrastrar ingredientes ----------
function kitVessel(g, st, W) { const x = st.vx, y = st.vy;
  if (st.m === 'sarten') { g.fillStyle = '#26262c'; g.strokeStyle = '#0a0a0e'; g.beginPath(); g.ellipse(x, y, 38, 14, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#46464e'; g.beginPath(); g.ellipse(x, y - 1, 32, 10, 0, 0, 7); g.fill(); ckR(g, x - 94, y - 3, 58, 6, '#5a3a22'); }
  else if (st.m === 'parrilla') { ckR(g, x - 84, y - 26, 168, 54, '#1a1210'); for (let k = 0; k < 16; k++) ckR(g, x - 80 + k * 10.5, y - 22, 2, 46, '#5a5a62'); }
  else if (st.m === 'horno') { ckBox(g, x - 46, y - 14, 92, 28, '#7a7a84', '#1a1a20'); ckR(g, x - 42, y - 10, 84, 20, '#5a5a62'); }
  else if (st.m === 'olla') { g.fillStyle = '#5a5e66'; g.strokeStyle = '#1a1a20'; ckRR(g, x - 52, y - 16, 104, 46, 8); g.fillStyle = '#8a8e96'; g.beginPath(); g.ellipse(x, y - 16, 52, 16, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#3a3a40'; g.beginPath(); g.ellipse(x, y - 15, 46, 12, 0, 0, 7); g.fill(); ckR(g, x - 62, y - 10, 10, 5, '#2a2a30'); ckR(g, x + 52, y - 10, 10, 5, '#2a2a30'); } }
function kitPrepDraw(g, W, H, st) { if (st.m === 'sarten' || st.m === 'olla') kitBurner(g, st.vx, st.vy + 8, 0, st.m === 'olla'); kitVessel(g, st, W);
  st.tok.forEach(t => { if (t.in === 1) return; const big = st.holding === t; ckIco(g, ITEMS[t.id] ? ITEMS[t.id].icon : ['bag'], t.x - (big ? 12 : 10), t.y - (big ? 12 : 10), big ? 24 : 20); if (t.q > 1) ckT(g, '×' + t.q, t.x + 10, t.y + 8, { sz: 7, c: '#ffe08a' }); });
  for (const t of st.tok) if (t.in === 2) { t.fall += 0.05; } if (st.holding) ckHand(g, st.holding.x + 9, st.holding.y + 6, 'pinch'); }
// ---------- sartén ----------
function kitPanDraw(g, W, H, st) { const by = 172; kitBurner(g, W / 2, by, st.heat); const p = st.pan, px = p.x, py = 160 + (p.grab ? -4 : 0);
  if (st.heat && Math.abs(px - W / 2) > 24) ckT(g, L2('Pon la sartén sobre el fuego', 'Put the pan over the fire'), W / 2, by + 18, { al: 'center', sz: 6, c: '#ffd040' });
  g.fillStyle = '#26262c'; g.strokeStyle = '#0a0a0e'; g.beginPath(); g.ellipse(px, py, 38, 14, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#46464e'; g.beginPath(); g.ellipse(px, py - 1, 32, 10, 0, 0, 7); g.fill();
  const stuck = Math.min(1, st.stick); if (stuck > 0.5) { g.fillStyle = `rgba(30,16,8,${((stuck - 0.5) * 0.9).toFixed(2)})`; g.beginPath(); g.ellipse(px, py, 22, 6, 0, 0, 7); g.fill(); }
  for (const q of st.pieces) { const c = st.B > 0.6 ? ckLerpC('#6a3a1a', '#1a1410', (st.B - 0.6) * 2.5) : ckLerpC(q.c, '#9a5a2a', st.D / 1.1); ckR(g, px + q.dx * 0.62 - q.s / 2, py + q.dy * 0.6 - q.s / 2 - q.z, q.s, q.s * 0.75, c); ckR(g, px + q.dx * 0.62 - q.s / 2, py + q.dy * 0.6 - q.s / 2 - q.z, q.s, 1, 'rgba(255,255,255,.25)'); }
  ckR(g, px - 94, py - 3, 58, 6, '#5a3a22'); ckR(g, px - 94, py - 3, 58, 1, '#8a5a32'); ckR(g, px - 38, py - 2, 4, 4, '#1a1a1e');
  ckHand(g, px - 82, py + 1, p.grab ? 'grab' : 'open'); st.holding = p.grab ? p : null;
  if (st.heat && st.D > 0.05 && Math.random() < 0.25 + st.heat * 0.1) ckPart(px + (Math.random() - 0.5) * 40, py - 6, { vy: -30 - Math.random() * 20, vx: (Math.random() - 0.5) * 10, life: 0.8, r: 2, grow: 2, c: st.B > 0.35 ? 'rgba(60,50,46,.6)' : 'rgba(255,255,255,.35)' });
  if (st.fire) kitFireDraw(g, px, py - 4, 34, st);
  kitKnob(g, W / 2 - Math.min(110, W * 0.26), H - 32, st);
  ckBtn(g, W - 84, H - 34, 78, 22, '🍽 ' + L2('Emplatar', 'Plate up'), () => kitFinish(), { dis: st.D < 0.25 || !!st.fire, c: '#2a8a4a' }); }
// ---------- parrilla ----------
function kitGrillDraw(g, W, H, st) { const x = W / 2, y = 166; ckR(g, x - 88, y - 30, 176, 62, '#141010'); for (let k = 0; k < 9; k++) { const cx = x - 78 + k * 19.5, hh = kitHeatAt(st, cx); g.fillStyle = `rgba(255,${Math.round(90 + hh * 30)},30,${(0.15 + hh * 0.18).toFixed(2)})`; g.beginPath(); g.ellipse(cx, y + 18, 9, 5, 0, 0, 7); g.fill(); }
  for (let k = 0; k < 17; k++) ckR(g, x - 84 + k * 10.5, y - 26, 2, 54, '#6a6a72');
  if (st.flare) { const f = st.flare; for (let k = 0; k < 7; k++) { const h = 14 + Math.sin(G.t * 20 + k) * 6; g.fillStyle = ['#ff5a1a', '#ffb030', '#ffe080'][k % 3]; g.beginPath(); g.moveTo(f.x - 18 + k * 6, y + 20); g.lineTo(f.x - 15 + k * 6, y + 20 - h - 10); g.lineTo(f.x - 12 + k * 6, y + 20); g.fill(); } }
  for (const p of st.meat) { const up = p.c[1 - p.dn], dn = p.c[p.dn], lift = p.toss > 0 ? Math.sin(p.toss / 0.35 * Math.PI) * 18 : 0, col = up > 1.12 ? '#1a1410' : ckLerpC(p.col, '#7a3a14', up / 0.9);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(p.x, p.y + 8, 18, 5, 0, 0, 7); g.fill(); g.fillStyle = up > 1.12 ? '#2a2420' : ckLerpC('#f4ece0', '#c8a070', up); g.strokeStyle = '#1a0e08'; g.beginPath(); g.ellipse(p.x + 1, p.y - lift + 1, 19, 11, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = col; g.beginPath(); g.ellipse(p.x - 1, p.y - lift, 16, 9, -0.1, 0, 7); g.fill();
    if (up > 0.3) for (let k = -1; k <= 1; k++) ckR(g, p.x - 10 + k * 7, p.y - lift - 6 + k, 12, 1.5, 'rgba(30,14,6,.75)'); g.fillStyle = 'rgba(255,240,220,.35)'; g.beginPath(); g.ellipse(p.x - 6, p.y - lift - 4, 5, 2, 0, 0, 7); g.fill();
    const bw = 30; ckR(g, p.x - bw / 2, p.y + 14, bw, 3, '#222'); ckR(g, p.x - bw / 2, p.y + 14, bw * Math.min(1, dn / 1.2), 3, dn > 1.12 ? '#1a1a1a' : dn > 0.9 ? '#8a5a2a' : dn >= 0.7 - st.pw && dn <= 0.7 + st.pw ? '#ffd040' : dn > 0.5 ? '#4a9a3a' : '#9a9a9a'); ckR(g, p.x - bw / 2, p.y + 18, bw, 2, '#222'); ckR(g, p.x - bw / 2, p.y + 18, bw * Math.min(1, up / 1.2), 2, '#c8a070');
    if (dn > 0.2 && Math.random() < 0.2 + st.heat * 0.05) ckPart(p.x + (Math.random() - 0.5) * 20, p.y - 8, { vy: -26, vx: (Math.random() - 0.5) * 10, life: 0.8, r: 2, grow: 2, c: dn > 1 ? 'rgba(50,44,40,.6)' : 'rgba(255,255,255,.3)' }); }
  const hp = st.holding; if (hp) { const ty = hp.y - (hp.toss > 0 ? 18 : 0); g.strokeStyle = '#9aa0a8'; g.lineWidth = 2; g.beginPath(); g.moveTo(hp.x + 16, ty - 2); g.lineTo(hp.x + 40, ty - 16); g.moveTo(hp.x + 16, ty + 3); g.lineTo(hp.x + 40, ty - 12); g.stroke(); g.lineWidth = 1; ckHand(g, hp.x + 44, ty - 12, 'grab'); }
  if (st.fire) kitFireDraw(g, W / 2, y, 60, st);
  kitKnob(g, W / 2 - Math.min(110, W * 0.26), H - 32, st);
  ckBtn(g, W - 84, H - 34, 78, 22, '🍽 ' + L2('Emplatar', 'Plate up'), () => kitFinish(), { dis: !st.meat.every(p => p.c[0] >= 0.3 && p.c[1] >= 0.3) || !!st.fire, c: '#2a8a4a' }); }
function kitGrillRadius(W) { return Math.min(144, W * .37); }
function kitHeatAt(st, x) { const W = CK.W; return st.heat * Math.max(0, 1 - 0.55 * Math.abs(x - W / 2) / kitGrillRadius(W)); }
// ---------- horno ----------
function kitOvenDraw(g, W, H, st) { const x0 = W / 2 - 92, x1 = W / 2 + 92; ckBox(g, x0, 70, x1 - x0, 136, '#3a3a44', '#0a0a0e'); ckR(g, x0 + 2, 72, x1 - x0 - 4, 24, '#2a2a32'); const dx = x1 - 26, dy = 84;
  g.fillStyle = '#d8d8e0'; g.strokeStyle = '#111'; g.beginPath(); g.arc(dx, dy, 10, 0, 7); g.fill(); g.stroke(); const a = -2.36 + (st.temp / 250) * 4.71; g.strokeStyle = '#c8302a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(dx, dy); g.lineTo(dx + Math.cos(a) * 8, dy + Math.sin(a) * 8); g.stroke(); g.lineWidth = 1;
  ckT(g, st.temp + '°', dx - 14, dy, { al: 'right', sz: 8, c: '#ffe08a' }); ckT(g, '🎯 ' + L2('Receta ', 'Recipe ') + st.T + '°', x0 + 8, dy - 5, { sz: 7, c: '#ffe08a' }); ckT(g, '🌡 ' + L2('Dentro ', 'Inside ') + Math.round(st.cur) + '°', x0 + 8, dy + 6, { sz: 7, c: Math.abs(st.cur - st.T) < 20 ? '#8aff8a' : '#ffc890' });
  ckBtn(g, dx - 76, 77, 16, 14, '−', () => { st.temp = Math.max(0, st.temp - 10); }, { c: '#5a5a66', sz: 8 }); ckBtn(g, dx - 58, 77, 16, 14, '+', () => { st.temp = Math.min(250, st.temp + 10); }, { c: '#5a5a66', sz: 8 });
  const wx = x0 + 22, wy = 110, ww = x1 - x0 - 44, wh = 70; ckR(g, x0 + 14, 102, x1 - x0 - 28, 6, '#9aa0a8'); ckBox(g, wx, wy, ww, wh, '#1a1210', '#050404'); const glow = Math.min(1, st.cur / 230);
  g.fillStyle = `rgba(255,${Math.round(110 + glow * 60)},40,${(0.15 + glow * 0.45).toFixed(2)})`; g.fillRect(wx + 1, wy + 1, ww - 2, wh - 2); ckR(g, wx + 6, wy + wh - 18, ww - 12, 4, '#7a7a84');
  const side = st.even < 1 ? 0.25 : 0, col = st.B > 0.7 ? '#1a1410' : ckLerpC(st.cols[0], '#8a4a1a', st.D / 1.0); g.fillStyle = col; g.strokeStyle = '#1a0e08'; g.beginPath(); g.ellipse(W / 2, wy + wh - 24, 34, 11, 0, 0, 7); g.fill(); g.stroke();
  if (side) { g.fillStyle = 'rgba(30,14,6,.45)'; g.beginPath(); g.ellipse(W / 2 - 18, wy + wh - 24, 14, 9, 0, 0, 7); g.fill(); } g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(W / 2 - 10, wy + wh - 28, 10, 3, 0, 0, 7); g.fill();
  if (st.B > 0.35) ckPart(W / 2 + (Math.random() - 0.5) * 40, wy + 6, { vy: -16, life: 0.9, r: 3, grow: 2, c: 'rgba(60,54,50,.5)' }); if (st.fire) kitFireDraw(g, W / 2, wy + wh - 16, 36, st);
  ckR(g, wx, wy, ww, 3, 'rgba(255,255,255,.15)');
  if (st.turnT > 0) ckBtn(g, W / 2 - 70, 186, 140, 18, '↻ ' + L2('¡Gira la bandeja! ', 'Turn the tray! ') + st.turnT.toFixed(1), () => { st.turnT = 0; st.turn = 2; st.even = 1; sfx('ui'); ckFloat(W / 2, 170, L2('¡Bien dorado!', 'Evenly browned!'), '#8aff8a'); }, { c: '#e0a83a' });
  if (st.fire && !st.KB.safe) ckBtn(g, 8, 120, 74, 24, '🧯 ' + L2('Extintor', 'Extinguisher'), () => kitPutOut(st), { c: '#c8302a' });
  ckBtn(g, W - 84, H - 34, 78, 22, '🚪 ' + L2('Abrir horno', 'Open oven'), () => kitFinish(), { dis: st.D < 0.25 || !!st.fire, c: '#2a8a4a' }); }
// ---------- olla ----------
function kitPotDraw(g, W, H, st) { const x = W / 2, y = 168; kitBurner(g, x, y + 22, st.heat, true); g.fillStyle = '#5a5e66'; g.strokeStyle = '#1a1a20'; ckRR(g, x - 56, y - 16, 112, 44, 8); ckR(g, x - 68, y - 10, 12, 5, '#2a2a30'); ckR(g, x + 56, y - 10, 12, 5, '#2a2a30');
  g.fillStyle = '#8a8e96'; g.beginPath(); g.ellipse(x, y - 16, 56, 18, 0, 0, 7); g.fill(); g.stroke(); const liq = st.B > 0.6 ? ckLerpC('#6a3a1a', '#1a1410', (st.B - 0.6) * 2.5) : ckLerpC(st.cols[0], st.cols[1 % st.cols.length], 0.4 + Math.sin(G.t) * 0.1);
  g.fillStyle = liq; g.beginPath(); g.ellipse(x, y - 15, 50, 14, 0, 0, 7); g.fill(); st.pieces.forEach((q, i) => { const a = (st.ang || 0) * 0.3 + i * 0.7, r = 18 + (i % 3) * 9; ckR(g, x + Math.cos(a) * r - 2, y - 15 + Math.sin(a) * r * 0.26 - 1.5, 5, 3, ckLerpC(q.c, '#9a5a2a', st.D / 1.2)); });
  if (st.heat >= 2 && Math.random() < 0.3 * st.heat) ckPart(x + (Math.random() - 0.5) * 80, y - 16 + (Math.random() - 0.5) * 18, { vy: -6, life: 0.4, r: 1.6, c: 'rgba(255,255,255,.6)' });
  if (st.heat && Math.random() < 0.3) ckPart(x + (Math.random() - 0.5) * 60, y - 26, { vy: -28, vx: (Math.random() - 0.5) * 8, life: 1, r: 3, grow: 2, c: st.B > 0.35 ? 'rgba(60,54,50,.5)' : 'rgba(255,255,255,.28)' });
  const sp = st.spoon; if (sp) { g.strokeStyle = '#8a5a32'; g.lineWidth = 4; g.beginPath(); g.moveTo(sp.x, sp.y); g.lineTo(sp.x + 26, sp.y - 34); g.stroke(); g.lineWidth = 1; g.fillStyle = '#8a5a32'; g.beginPath(); g.ellipse(sp.x, sp.y, 6, 3, 0, 0, 7); g.fill(); ckHand(g, sp.x + 28, sp.y - 34, 'grab'); st.holding = sp; } else st.holding = null;
  // medidor de remover
  const mx = W - 30, my = 110, mh = 60; ckR(g, mx - 1, my - 1, 10, mh + 2, '#0a0806'); ckR(g, mx, my, 8, mh, '#3a3a3a'); const v = v_ => my + mh - mh * Math.min(1, v_ / 12); ckR(g, mx, v(9), 8, v(2.2) - v(9), '#4a9a3a'); ckR(g, mx - 2, v(st.spd) - 1, 12, 3, '#fff'); ckT(g, '🥄', mx + 4, my - 8, { al: 'center', sz: 8 });
  if (st.saltT > 0) ckBtn(g, W - 96, 130, 56, 22, '🧂 ' + L2('¡Sal!', 'Salt!'), () => { st.saltT = 0; st.salt = 1; sfx('ui'); for (let k = 0; k < 14; k++) ckPart(x + (Math.random() - 0.5) * 30, y - 50, { vy: 40 + Math.random() * 30, life: 0.6, s: 1.5, c: '#ffffff' }); ckFloat(x, y - 50, L2('¡Sazonado!', 'Seasoned!'), '#8aff8a'); }, { c: '#e0a83a' });
  if (st.fire) kitFireDraw(g, x, y - 18, 50, st);
  kitKnob(g, W / 2 - Math.min(110, W * 0.26), H - 32, st);
  ckBtn(g, W - 84, H - 34, 78, 22, '🍽 ' + L2('Servir', 'Serve'), () => kitFinish(), { dis: st.D < 0.25 || !!st.fire, c: '#2a8a4a' }); }
// ---------- tabla de cortar ----------
function kitBoardDraw(g, W, H, st) { const x = W / 2, y = 158; ckBox(g, x - 100, y - 40, 200, 84, '#d8a868', '#6a4424'); ckR(g, x - 96, y - 36, 192, 2, 'rgba(255,255,255,.3)'); for (let k = 0; k < 5; k++) ckR(g, x - 90, y - 26 + k * 14, 180, 1, 'rgba(120,70,30,.25)');
  const cur = st.tok[st.ci]; ckR(g, 4, 23, 120, 26, 'rgba(10,6,4,.7)'); ckT(g, (st.ci + 1) + '/' + st.tok.length + ' · ' + L2('Cortes', 'Cuts') + ' ' + st.cuts.length + '/' + st.need, 8, 30, { sz: 8, c: '#ffe08a' }); ckT(g, '⏱ ' + st.tt.toFixed(1) + 's' + (st.ouch ? '  🩹 ×' + st.ouch : ''), 8, 42, { sz: 7, c: '#ffc890' });
  st.tok.forEach((t, i) => { if (i <= st.ci) return; ckIco(g, ITEMS[t.id] ? ITEMS[t.id].icon : ['bag'], x + 106 + (i - st.ci - 1) * 18, y - 40, 16); });
  if (cur) { const s = 48, ix = x - s / 2, iy = y - s / 2; ckIco(g, ITEMS[cur.id] ? ITEMS[cur.id].icon : ['bag'], ix, iy, s); for (const cx of st.cuts) { ckR(g, cx - 1, iy - 2, 2, s + 4, 'rgba(255,248,232,.95)'); ckR(g, cx + 1, iy - 2, 1, s + 4, 'rgba(60,30,10,.3)'); }
    ckR(g, ix, iy + s - 3, 16, 3, 'rgba(255,60,40,.35)'); ckHand(g, ix + 4, iy + s * 0.62, 'grab', '#f4f4f0', '#3a5aa8', 1); st.board = { ix, iy, s }; }
  const P_ = CK.p; if (P_.down && !P_.onBtn) { g.save(); g.translate(P_.x, P_.y); g.fillStyle = '#d8dce0'; g.strokeStyle = '#2a2a30'; g.beginPath(); g.moveTo(-2, -40); g.lineTo(4, -40); g.lineTo(4, 0); g.lineTo(-6, 0); g.closePath(); g.fill(); g.stroke(); ckR(g, -3, 0, 8, 16, '#3a2a1a'); g.restore(); st.holding = 1; } else st.holding = null; }
// ---------- toques en la cocina en marcha ----------
function kitCookDown(st, x, y) { if (!st || st.done) return; const W = CK.W;
  if (st.fire && st.m !== 'horno' && Math.hypot(x - st.lid.x, y - st.lid.y) < 34) { st.lid.drag = 1; return; }
  if (st.ph === 'prep') { let best = null, bd = 22; for (const t of st.tok) { if (t.in) continue; const d = Math.hypot(x - t.x, y - t.y); if (d < bd) { bd = d; best = t; } } if (best) { st.holding = best; sfx('pickup'); } return; }
  if (st.m === 'sarten') { const p = st.pan; if (x > p.x - 100 && x < p.x + 44 && y > 140 && y < 182) { p.grab = 1; p.off = p.x - x; p.lx = x; } }
  else if (st.m === 'parrilla') { let best = null, bd = 24; for (const p of st.meat) { const d = Math.hypot(x - p.x, y - p.y); if (d < bd) { bd = d; best = p; } } if (best) { st.holding = best; best.ox = best.x - x; best.oy = best.y - y; } }
  else if (st.m === 'horno') { const dx = W / 2 + 92 - 26, dy = 84; if (Math.hypot(x - dx, y - dy) < 18) { st.dial = 1; kitDial(st, x, y); } }
  else if (st.m === 'olla') { const cx = W / 2, cy = 152; if (Math.hypot((x - cx) / 60, (y - cy) / 24) < 1.3) { st.spoon = { x, y }; st.ang = Math.atan2((y - cy) / 14, (x - cx) / 50); st.lt = performance.now(); } }
  else if (st.m === 'tabla') st.stroke = { x, y, cut: 0 }; }
function kitDial(st, x, y) { const dx = CK.W / 2 + 92 - 26, dy = 84, a = Math.atan2(y - dy, x - dx); let t = (a + 2.36) / 4.71; if (t < -0.1) t += 6.28 / 4.71; st.temp = Math.round(ckCl(t, 0, 1) * 25) * 10; }
function kitCookMove(st, x, y) { if (!st || st.done) return; const W = CK.W;
  if (st.lid.drag) { st.lid.x = x; st.lid.y = y; return; }
  if (st.ph === 'prep') { if (st.holding) { st.holding.x = x; st.holding.y = y; } return; }
  if (st.m === 'sarten' && st.pan.grab) { const p = st.pan, nx = ckCl(x + p.off, W / 2 - 110, W / 2 + 110), dx = nx - p.x; p.x = nx; st.shk += Math.abs(dx); if (Math.abs(dx) > 3) for (const q of st.pieces) if (q.z <= 0 && Math.random() < 0.35) q.vz = 40 + Math.random() * 50; }
  else if (st.m === 'parrilla' && st.holding) { const p = st.holding; const reach = kitGrillRadius(W) - 18; p.x = ckCl(x + p.ox, W / 2 - reach, W / 2 + reach); p.y = ckCl(y + p.oy, 146, 180); }
  else if (st.m === 'horno' && st.dial) kitDial(st, x, y);
  else if (st.m === 'olla' && st.spoon) { const cx = W / 2, cy = 152; st.spoon.x = ckCl(x, cx - 46, cx + 46); st.spoon.y = ckCl(y, cy - 12, cy + 12); const a = Math.atan2((st.spoon.y - cy) / 14, (st.spoon.x - cx) / 50); let da = a - st.ang; while (da > Math.PI) da -= 6.283; while (da < -Math.PI) da += 6.283; st.ang = a; st.acc = (st.acc || 0) + Math.abs(da); }
  else if (st.m === 'tabla' && st.stroke && !st.stroke.cut && st.board) { const s = st.stroke, b = st.board; if (y - s.y > 22 && x > b.ix - 4 && x < b.ix + b.s + 4) { s.cut = 1; kitCut(st, Math.round((s.x + x) / 2)); } } }
function kitCookUp(st, x, y, tap) { if (!st) return; const W = CK.W;
  if (st.lid.drag) { st.lid.drag = 0; const tx = st.m === 'sarten' ? st.pan.x : W / 2, ty = st.m === 'parrilla' ? 166 : st.m === 'olla' ? 152 : 160; if (st.fire && Math.hypot(st.lid.x - tx, st.lid.y - ty) < 46) kitPutOut(st); else { st.lid.x = W - 54; st.lid.y = 118; } return; }
  if (st.ph === 'prep') { const t = st.holding; st.holding = null; if (!t) return; if (Math.hypot(t.x - st.vx, t.y - st.vy) < 52) { t.in = 1; sfx(st.m === 'sarten' ? 'fire' : 'pickup'); for (let k = 0; k < 8; k++) ckPart(st.vx + (Math.random() - 0.5) * 30, st.vy - 6, { vx: (Math.random() - 0.5) * 60, vy: -30 - Math.random() * 30, g: 120, life: 0.5, s: 2, c: KIT_ICOL(t.id) }); ckFloat(st.vx, st.vy - 30, '+' + cocIngN(t.id), '#ffe08a', 7);
      if (st.tok.every(q => q.in)) { st.ph = 'cook'; st.t = 0; ckFloat(W / 2, 110, L2('¡A cocinar!', 'Let\'s cook!'), '#ffd040', 12); } } else { t.x = t.hx; t.y = t.hy; } return; }
  if (st.m === 'sarten') st.pan.grab = 0;
  else if (st.m === 'parrilla' && st.holding) { const p = st.holding; st.holding = null; if (tap) { p.dn ^= 1; p.toss = 0.35; sfx('swing'); } }
  else if (st.m === 'horno') st.dial = 0;
  else if (st.m === 'olla') st.spoon = null;
  else if (st.m === 'tabla') st.stroke = null; }
function kitCut(st, cx) { const b = st.board; if (!b) return; if (cx < b.ix + 16) { st.ouch++; sfx('hurt'); ckFloat(cx, b.iy - 6, L2('¡Ay! ¡Tu mano!', 'Ouch! Your hand!'), '#ff6a5a', 9); for (let k = 0; k < 6; k++) ckPart(cx, b.iy + 26, { vx: (Math.random() - 0.5) * 50, vy: -40, g: 160, life: 0.5, s: 2, c: '#e83a3a' }); return; }
  if (st.cuts.some(c => Math.abs(c - cx) < 5)) { ckFloat(cx, b.iy - 6, L2('Ya cortaste ahí', 'Already cut there'), '#ffc890', 7); return; }
  st.cuts.push(cx); sfx('chop'); for (let k = 0; k < 4; k++) ckPart(cx, b.iy + Math.random() * b.s, { vx: (Math.random() - 0.5) * 40, vy: -20, g: 100, life: 0.4, s: 2, c: KIT_ICOL(st.tok[st.ci].id) });
  if (st.cuts.length >= st.need) { st.ci++; st.cuts = []; st.need = 3 + (st.ci % 2); ckFloat(CK.W / 2, b.iy - 14, L2('¡Listo!', 'Done!'), '#8aff8a', 9); if (st.ci >= st.tok.length) { st.D = 0.7; kitFinish(); } } }
function kitPutOut(st) { st.fire = 0; st.out = 1; st.B = Math.max(st.B, 1); sfx('ice'); for (let k = 0; k < 24; k++) ckPart(CK.W / 2 + (Math.random() - 0.5) * 120, 150, { vy: -30 - Math.random() * 40, vx: (Math.random() - 0.5) * 40, life: 1.2, r: 4, grow: 2, c: 'rgba(200,200,210,.5)' }); st.msg = L2('¡Apagado! Pero la comida se quemó…', 'Put out! But the food got burnt…'); st.msgT = 2; setTimeout(() => { if (KIT.st === st && !st.done) kitFinish(); }, 900); }
function kitFireStart(st) { if (st.fire || st.out) return; st.fire = 1; st.fireT = st.KB.safe ? 1.4 : 4.5; sfx('boom'); st.lid.x = CK.W - 54; st.lid.y = 118; }
// ---------- actualizar ----------
function kitCookUpd(st, dt) { if (st.done) return; st.t += dt; if (st.msgT > 0) st.msgT -= dt; if (st.ph === 'prep') return; const W = CK.W, KB = st.KB;
  if (st.fire) { st.fireT -= dt; if (st.fireT <= 0) { if (KB.safe) { kitPutOut(st); for (let k = 0; k < 30; k++) ckPart(Math.random() * W, 0, { vy: 140, life: 1.2, s: 2, c: '#8ac8ff' }); } else { st.fire = 0; kitFinish('fire'); } } return; }
  if (st.m === 'sarten') { const p = st.pan, on = Math.abs(p.x - W / 2) < 26; st.D += (on ? [0, 0.035, 0.07, 0.11][st.heat] : 0) * dt; st.shk *= Math.pow(0.03, dt); const stir = Math.min(1, st.shk / 90);
    st.stick = ckCl(st.stick + (on ? st.heat * 0.11 : -0.15) * dt - stir * 0.55 * dt, 0, 1.6); st.B += (Math.max(0, st.stick - 0.75) * 0.6 + Math.max(0, st.D - 1) * 0.8) * dt * KB.burn;
    for (const q of st.pieces) { q.z += q.vz * dt; q.vz -= 300 * dt; if (q.z < 0) { q.z = 0; q.vz = 0; } } }
  else if (st.m === 'parrilla') { st.flT -= dt; if (!st.flare && st.flT <= 0 && st.heat >= 2) { st.flare = { x: W / 2 + (Math.random() - 0.5) * 100, t: 2.2 }; sfx('fire'); st.flT = 3.5 + Math.random() * 3; } if (st.flare) { st.flare.t -= dt; if (st.flare.t <= 0) st.flare = null; }
    let maxB = 0; for (const p of st.meat) { if (p.toss > 0) { p.toss -= dt; continue; } if (p === st.holding) continue; const under = st.flare && Math.abs(p.x - st.flare.x) < 24; p.c[p.dn] += kitHeatAt(st, p.x) * 0.055 * dt * (under ? 3 : 1); p.fl = under ? p.fl + dt : Math.max(0, p.fl - dt * 2); if (p.fl > 2.6) { kitFireStart(st); return; } maxB = Math.max(maxB, p.c[0] - 1, p.c[1] - 1, p.fl / 2.6 - 0.2); }
    st.B = ckCl(maxB * 1.4, 0, 1); st.D = st.meat.reduce((s, p) => s + (p.c[0] + p.c[1]) / 2, 0) / st.meat.length; }
  else if (st.m === 'horno') { st.cur += ckCl(st.temp - st.cur, -50 * dt, 40 * dt); if (st.cur > 60) { st.D += (st.cur / st.T) * 0.055 * dt; st.dev += Math.abs(st.cur - st.T) * dt; st.devT += dt; }
    if (st.cur > st.T + 35) st.B += (st.cur - st.T - 35) / 80 * dt * KB.burn; if (st.D > 1) st.B += (st.D - 1) * 0.8 * dt * KB.burn;
    if (!st.turn && st.D >= 0.35) { st.turn = 1; st.turnT = 3.5; sfx('quest'); } if (st.turnT > 0) { st.turnT -= dt; if (st.turnT <= 0 && st.turn === 1) { st.turn = 2; st.even = 0.6; st.msg = L2('Un lado se doró más que el otro.', 'One side browned more than the other.'); st.msgT = 2.5; } } }
  else if (st.m === 'olla') { const sp = (st.acc || 0) / Math.max(dt, 0.001); st.acc = 0; st.spd = st.spd * 0.9 + sp * 0.1; st.D += [0, 0.035, 0.065, 0.1][st.heat] * dt;
    st.stick = ckCl(st.stick + (st.spd < 1.2 ? st.heat * 0.1 : -0.35) * dt, 0, 1.6); if (st.spd > 9 && st.heat) { st.spill += dt; if (Math.random() < 0.4) ckPart(W / 2 + (Math.random() < 0.5 ? -58 : 58), 150, { vx: (Math.random() - 0.5) * 80, vy: -40, g: 200, life: 0.6, s: 2, c: st.cols[0] }); if (st.spill > 0.4 && !st.spMsg) { st.spMsg = 1; st.msg = L2('¡Más despacio, se derrama!', 'Slower, it is spilling!'); st.msgT = 2; } }
    st.B += (Math.max(0, st.stick - 0.75) * 0.6 + Math.max(0, st.D - 1) * 0.8) * dt * KB.burn; if (!st.saltDone && st.D >= 0.45) { st.saltDone = 1; st.saltT = 3.5; sfx('quest'); } if (st.saltT > 0) { st.saltT -= dt; if (st.saltT <= 0 && !st.salt) { st.msg = L2('Le faltó sal…', 'It needed salt…'); st.msgT = 2.5; } } }
  else if (st.m === 'tabla') st.tt += dt;
  if (st.B >= 1 && st.m !== 'tabla') kitFireStart(st); }
// ---------- terminar ----------
function kitStars(st) { if (st.m === 'tabla') { const per = st.tt / st.tok.length; return st.ouch === 0 && per <= 2.4 ? 3 : st.ouch <= 1 && per <= 4 ? 2 : 1; }
  const dd = Math.abs(st.D - 0.7); let s = dd <= st.pw ? 3 : dd <= 0.2 ? 2 : 1; if (st.m === 'parrilla') { const sides = st.meat.flatMap(p => p.c), sc = sides.map(c => { const e = Math.abs(c - 0.7); return e <= st.pw * 1.3 ? 3 : e <= 0.22 ? 2 : 1; }); s = Math.floor(sc.reduce((a, b) => a + b, 0) / sc.length); }
  if (st.m === 'horno') { if (st.even < 1) s = Math.min(s, 2); if (st.devT > 0 && st.dev / st.devT > 30) s = Math.min(s, 2); }
  if (st.m === 'olla') { if (!st.salt) s = Math.min(s, 2); if (st.spill > 0.6) s = Math.min(s, 2); }
  if (st.B > 0.5) s = Math.min(s, 2); if (st.B > 0.8) s = 1; return s; }
function kitBurnt(st) { if (st.m === 'tabla') return false; if (st.B >= 1 || st.out) return true; if (st.m === 'parrilla') return st.meat.filter(p => p.c[0] > 1.12 || p.c[1] > 1.12).length * 2 > st.meat.length; return st.D > 1.12; }
function kitGive(id, n) { if (giveItem(id, n, true)) return ''; const F = cocD().fr; F[id] = (F[id] || 0) + n; return L2(' (a la nevera: bolsa llena)', ' (to the fridge: bag full)'); }
// 7.27: la exp. de la cocina de casa es una parte de lo que pide el siguiente nivel (antes llegar a Cocina 20 pedía ~250 platos).
// 3★ de nivel 3 ≈ 4 platos por nivel; 1★ de nivel 1 ≈ 7. Nunca menos que la fórmula de la 7.26.
function kitXp(t, s, bonus) { const P = G.P, J = P && P.jobs && P.jobs.cocina, lv = J ? J.lv : 1, need = jobXpToNext(lv); return Math.round(Math.max(10 + t * 14 + s * 8, need * (0.08 + t * 0.025 + s * 0.03)) * (1 + (bonus || 0) / 100)); }
function kitJobBar(g, x, y, w) { const P = G.P, J = P && P.jobs && P.jobs.cocina; if (!J) return; const need = jobXpToNext(J.lv), f = J.lv >= JOBMAX ? 1 : Math.min(1, J.xp / need); ckBox(g, x, y, w, 9, '#1a120c', '#5a4030'); g.fillStyle = '#ffb040'; g.fillRect(x + 1, y + 1, Math.round((w - 2) * f), 7); ckT(g, L2('Cocina', 'Cooking') + ' ' + J.lv + (J.lv >= JOBMAX ? ' · MAX' : ' · ' + Math.floor(f * 100) + '%'), x + w / 2, y + 5, { al: 'center', sz: 6, c: '#ffffff' }); }
function kitFinish(kind) { const st = KIT.st; if (!st || st.done) return; st.done = 1; const d = st.d, c = cocD(), KB = st.KB, nm = L2(d[1], d[2]); let R;
  if (kind === 'fire') { c.nf++; c.nb++; const K = cocK(KIT.base); K.fire = Date.now(); kitGive('coc_quemado', 1); gainJobXp('cocina', 4); cocLog('🔥 ' + L2('¡Se incendió la cocina haciendo ', 'The kitchen caught fire making ') + nm + '!'); sfx('boom'); R = { fire: 1 }; }
  else if (kitBurnt(st)) { c.nb++; const note = kitGive('coc_quemado', 1); gainJobXp('cocina', 5); cocLog('💨 ' + nm + L2(' se quemó.', ' got burnt.')); sfx('hurt'); R = { burnt: 1, items: [['coc_quemado', 1]], note }; }
  else { const s = kitStars(st), O = ofi(), first = !O.cook[d[0]]; O.cook[d[0]] = (O.cook[d[0]] || 0) + 1; c.n++; if (s === 3) c.np++; c.best[d[0]] = Math.max(c.best[d[0]] || 0, s);
    const items = s === 3 ? [['plp_' + d[0], 1], ['pl_' + d[0], 1]] : s === 2 ? [['pl_' + d[0], 2]] : [['pl_' + d[0], 1]]; if (Math.random() < KB.extra) items.push(['pl_' + d[0], 1]);
    let note = ''; for (const [id, n] of items) note = kitGive(id, n) || note; const xp = kitXp(d[7], s, KB.xp); gainJobXp('cocina', xp);
    cocLog((first ? '📖 ' + L2('Primera vez: ', 'First time: ') : '🍽 ') + nm + ' ' + '★'.repeat(s) + (s === 3 ? L2(' ¡perfecto!', ' perfect!') : '')); cocRewards(); sfx(s === 3 ? 'level' : 'coin');
    R = { s, items, xp, first, note }; }
  KIT.res = Object.assign({ d }, R); markDirty(true); setTimeout(() => { if (KIT.st === st) { KIT.mode = 'res'; CK.fx = []; } }, R.fire ? 300 : 650); }
function kitResDraw(g, W, H) { const R = KIT.res; kitBg(g, W, H, 0.6); kitTop(g, W); if (!R) { KIT.mode = 'book'; return; } const d = R.d, pw = Math.min(260, W - 20), px = W / 2 - pw / 2, base = KIT.base;
  ckBox(g, px, 30, pw, H - 40, 'rgba(36,24,16,.97)', '#c89a5a');
  if (R.fire) { kitFireDraw(g, W / 2, 110, 40, {}); ckT(g, '🔥 ' + L2('¡Se incendió la cocina!', 'The kitchen caught fire!'), W / 2, 52, { al: 'center', sz: 11, c: '#ff8a5a' }); ckWrap(g, L2('Se perdieron los ingredientes. Límpiala para volver a cocinar (o compra la Cocina de chef: tiene rociadores).', 'The ingredients are lost. Clean it to cook again (or buy the Chef\'s kitchen: it has sprinklers).'), px + 10, 128, pw - 20, { sz: 7, c: '#e8dcc8', b: false });
    ckBtn(g, px + 10, H - 36, pw / 2 - 14, 22, '🧽 ' + L2('Limpiar', 'Clean'), () => { KIT.mode = 'clean'; kitCleanInit(); }, { c: '#3a7aa8' }); ckBtn(g, W / 2 + 4, H - 36, pw / 2 - 14, 22, L2('Salir', 'Exit'), () => ckClose(), { c: '#5a4030' }); return; }
  ckBox(g, W / 2 - 30, 40, 60, 60, '#f4ecd8', '#5a3a22'); ckIco(g, R.burnt ? ['food', 1] : ['ofi', 'pl_' + d[0]], W / 2 - 24, 46, 48);
  if (R.burnt) { ckT(g, '💨 ' + L2('Se quemó…', 'It got burnt…'), W / 2, 112, { al: 'center', sz: 11, c: '#ffb08a' }); ckT(g, L2('Comida quemada ×1', 'Burnt food ×1') + (R.note || ''), W / 2, 128, { al: 'center', sz: 7, c: '#d8c8a8' }); }
  else { if (R.first) ckT(g, '📖 ' + L2('¡Receta nueva!', 'New recipe!'), W / 2, 36, { al: 'center', sz: 7, c: '#ffd040' }); ckT(g, L2(d[1], d[2]), W / 2, 110, { al: 'center', sz: 10, max: pw - 10 }); ckStars(g, R.s, W / 2, 124, 12);
    ckT(g, [L2('Un poco crudo o pasado', 'A bit under or overdone'), L2('¡Rico!', 'Tasty!'), L2('¡Perfecto!', 'Perfect!')][R.s - 1] + ' · +' + R.xp + ' ' + L2('exp. de Cocina', 'Cooking XP'), W / 2, 138, { al: 'center', sz: 7, c: '#ffe08a' });
    let ix = W / 2 - R.items.length * 22 / 2; for (const [id, n] of R.items) { ckIco(g, ITEMS[id].icon, ix + 2, 148, 16); ckT(g, '×' + n, ix + 18, 162, { sz: 6 }); ix += 22; } ckT(g, plTxt(d, R.s === 3) + (R.note || ''), W / 2, 176, { al: 'center', sz: 6, c: '#c8b8a0', max: pw - 10 }); }
  kitJobBar(g, W / 2 - 60, H - 50, 120);
  const bw = (pw - 24) / 3, again = cocCan(d, base); ckBtn(g, px + 6, H - 36, bw, 22, '🍳 ' + L2('Otra vez', 'Again'), () => kitStart(d), { dis: !again, c: '#d8602a', sz: 7 }); ckBtn(g, px + 12 + bw, H - 36, bw, 22, '📖 ' + L2('Recetas', 'Recipes'), () => { KIT.mode = 'book'; KIT.st = null; }, { c: '#6a4a32', sz: 7 }); ckBtn(g, px + 18 + bw * 2, H - 36, bw, 22, L2('Salir', 'Exit'), () => ckClose(), { c: '#5a4030', sz: 7 }); }
// ---------- limpiar la cocina después de un incendio ----------
function kitCleanInit() { const W = CK.W || 400, H = CK.H || 240; KIT.cl = { blobs: [], n0: 0 }; for (let k = 0; k < 54; k++) KIT.cl.blobs.push({ x: 20 + Math.random() * (W - 40), y: 30 + Math.random() * (H - 70), r: 10 + Math.random() * 16, a: 1 }); KIT.cl.n0 = KIT.cl.blobs.length; }
function kitScrub(x, y) { const C_ = KIT.cl; if (!C_) return; let hit = 0; for (const b of C_.blobs) { if (b.a <= 0) continue; if (Math.hypot(b.x - x, b.y - y) < b.r + 10) { b.a -= 0.12; hit = 1; } } if (hit) { if (Math.random() < 0.5) ckPart(x + (Math.random() - 0.5) * 16, y + (Math.random() - 0.5) * 10, { vy: -10, life: 0.6, r: 2.5, c: 'rgba(255,255,255,.8)' }); if (Math.random() < 0.08) sfx('ui'); }
  C_.blobs = C_.blobs.filter(b => b.a > 0); if (C_.blobs.length <= C_.n0 * 0.08) kitCleanDone(); }
function kitCleanDone() { if (!KIT.cl) return; KIT.cl = null; cocK(KIT.base).fire = 0; cocLog('🧽 ' + L2('Dejaste la cocina reluciente.', 'You left the kitchen sparkling.')); sfx('quest'); markDirty(true); KIT.mode = 'book'; ckFloat(CK.W / 2, 100, L2('¡Cocina limpia!', 'Kitchen clean!'), '#8aff8a', 12); }
function kitCleanDraw(g, W, H) { kitBg(g, W, H); const C_ = KIT.cl; if (!C_) { KIT.mode = 'book'; return; } for (const b of C_.blobs) { g.fillStyle = `rgba(28,22,18,${(0.85 * b.a).toFixed(2)})`; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.fill(); }
  kitTop(g, W, '🧽 ' + L2('Limpia la cocina', 'Clean the kitchen')); const pct = Math.round((1 - C_.blobs.length / C_.n0) * 100); ckT(g, L2('Frota el hollín con el dedo · ', 'Scrub the soot with your finger · ') + pct + '%', W / 2, 30, { al: 'center', sz: 8, c: '#ffe08a' });
  ckBtn(g, W - 128, H - 28, 122, 20, '💰 ' + L2('Pagar limpieza', 'Pay for cleaning') + ' (400)', () => { if (G.P.gold < 400) return; G.P.gold -= 400; kitCleanDone(); }, { dis: G.P.gold < 400, c: '#5a4030', sz: 7 });
  const P_ = CK.p; if (P_.down && !P_.onBtn) { ckBox(g, P_.x - 9, P_.y - 6, 18, 12, '#ffd040', '#8a6a10'); ckR(g, P_.x - 9, P_.y + 2, 18, 4, '#3aa04a'); ckHand(g, P_.x + 8, P_.y + 2, 'grab'); } }
