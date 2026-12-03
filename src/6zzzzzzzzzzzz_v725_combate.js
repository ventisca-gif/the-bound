// ================= 7.25: COMBATE MÁS LIMPIO Y VISTOSO (Sergio aprobó las muestras) =================
// Sergio: «primero salen tus dos habilidades, presionas el otro y salen las otras 2: dos páginas de habilidades
// equipadas, así evitamos tantos botones»; «el botón de parry que haga un escudo con nuestros brazos»; «la carita
// feliz (gestos) en la página 2»; «el botón negro de construir ponlo en Atajos»; y «agrega todo lo que hiciste»
// (los efectos del mago y las armas legendarias de las muestras).
//  1) Páginas de habilidades: se siguen equipando las mismas 4 (P.slots, teclas 1-4 igual). En pantalla se ven 2 y el
//     botón ⟳ (#bSkPg) pasa a las otras 2. Los gestos (#bEmo) solo salen en la página 2. Sin ventanas.
//  2) Construir: el martillo ya no ocupa la zona de combate; está en ▦ Atajos (🔨) cuando se puede construir aquí.
//     Mientras construyes, el martillo vuelve a salir para terminar.
//  3) Bloqueo: postura nueva 'st_blk' (mismo sistema que las posturas de 4.37: atlas aparte, todos los cuerpos y las 4
//     direcciones con drawHero) con los brazos cruzados delante, y una barrera de luz delante del personaje.
//  4) Mago: efectos nuevos dibujados en píxel encima de los de siempre (capa aparte, addFx 'custom'): Inferno, Nova
//     Helada, Lluvia de Meteoros y Escudo Arcano. El daño no cambia.
//  5) Armas legendarias (solo el dibujo): Espada Astral (espada), Báculo del Fénix (báculo) y Arco Aurora (arco), en
//     la tienda del portal junto a los aspectos de arma. P.wlook; solo se ve si tu arma es de ese tipo.

// ---------- 1) páginas de habilidades ----------
let V725_PG = 0;
function v725Page(n) { V725_PG = n === undefined ? 1 - V725_PG : n; document.body.classList.toggle('skpg2', V725_PG === 1); const b = $('#bSkPg'); if (b) b.dataset.pg = V725_PG + 1; }
function v725Mount() {
  const acts = $('#acts'); if (!acts || $('#bSkPg')) return;
  const b = document.createElement('button'); b.className = 'rb'; b.id = 'bSkPg'; b.dataset.pg = 1; b.title = L2('Otras habilidades', 'Other skills'); b.setAttribute('aria-label', b.title);
  b.innerHTML = '<span class="pgic">⟳</span>'; acts.appendChild(b);
  b.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); v725Page(); try { sfx('ui'); } catch (x) { } });
  window.addEventListener('keydown', e => { if (e.repeat || document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return; if (e.code === 'Tab' && G.P && !document.querySelector('#modal:not([hidden])')) { e.preventDefault(); v725Page(); } });
}
{ const st = document.createElement('style'); st.textContent = `
#acts .sk[data-s="0"],#acts .sk[data-s="2"]{right:8.8em;bottom:5.3em}
#acts .sk[data-s="1"],#acts .sk[data-s="3"]{right:5.3em;bottom:8.8em}
body:not(.skpg2) #acts .sk[data-s="2"],body:not(.skpg2) #acts .sk[data-s="3"],body:not(.skpg2) #acts #bEmo{display:none!important}
body.skpg2 #acts .sk[data-s="0"],body.skpg2 #acts .sk[data-s="1"]{display:none!important}
#bSkPg{right:1.4em;bottom:9.8em;width:2.9em;height:2.9em;font-size:1em;color:#ffd27a}
#bSkPg .pgic{font-size:1.35em;line-height:1}
#bSkPg::after{content:attr(data-pg) '/2';position:absolute;bottom:-.55em;left:50%;transform:translateX(-50%);font:700 .62em sans-serif;color:#201010;background:var(--gold,#d4a84a);border-radius:.6em;padding:0 .35em}
body.skpg2 #bSkPg{box-shadow:0 0 0 3px var(--ink,#120c09),0 0 10px 2px #ffd27a}
body:not(.building) #acts #bBld{display:none!important}
#bBldHub.on{background:#3a2a14;border-color:#ffd040}` ; document.head.appendChild(st); }
// ---------- 2) construir en Atajos ----------
function v725Tick() {
  v725Mount();
  const row = $('#tr .trbtns'); if (!row || typeof bldHere !== 'function') return;
  let b = $('#bBldHub'); if (!b) { b = document.createElement('button'); b.className = 'mini'; b.id = 'bBldHub'; b.title = L2('Construir en el mapa', 'Build on the map'); b.textContent = '🔨'; b.onclick = () => { try { bldToggle(); } catch (e) { } }; row.appendChild(b); }
  const here = !!bldHere(); if (b.hidden === here) b.hidden = !here; b.classList.toggle('on', document.body.classList.contains('building'));
}
V33_TICKS.push(v725Tick);

// ---------- 3) bloqueo con los brazos ----------
ANIMS.st_blk = [0, 1];
hookAround('heroPose', (next, dir, anim, f, L) => {
  if (anim !== 'st_blk') return next(dir, anim, f, L);
  const ps = next(dir, 'idle', 0, L), side = dir === 'left' || dir === 'right', fx = dir === 'left' ? -1 : 1;
  ps.noWeapon = 1; ps.crouch = 1; ps.bob = 0; ps.wang = null;
  if (side) { ps.rax = fx * 4; ps.lax = fx * 3; ps.ray = -6; ps.lay = -5; ps.lean = -1; }
  else { ps.rax = 3; ps.lax = -3; ps.ray = -6; ps.lay = -6; }
  return ps;
});
function v725Blocking(P) { return P && P.blockStart !== undefined && !P.dead && G.t < Math.max(P.blockT || 0, P.blockStart + 0.4) && G.t >= P.blockStart; }
function v725Barrier(P, cx, cy) { const k = Math.min(1, (G.t - P.blockStart) / 0.12), D = DIRV[P.dir] || [0, 1], x0 = Math.round(P.x - cx + D[0] * 10), y0 = Math.round(P.y - cy - 12 + D[1] * 8);
  const side = D[0] !== 0, pulse = 0.55 + 0.25 * Math.sin(G.t * 30); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = pulse * k;
  for (let i = -7; i <= 7; i++) { const c = Math.abs(i) > 5 ? '#4aa8ff' : i % 3 === 0 ? '#ffffff' : '#a0e0ff', bend = Math.round((i * i) / 14);
    if (side) ctx.fillStyle = c, ctx.fillRect(x0 - D[0] * bend, y0 + i, 1, 1); else ctx.fillStyle = c, ctx.fillRect(x0 + i, y0 + (D[1] > 0 ? -bend : bend) + (D[1] > 0 ? 8 : -2), 1, 1); }
  ctx.restore(); }

// ---------- 4) efectos del mago ----------
const V725_FX = (() => {
  const R = s => { const x = Math.sin(s * 12.9898) * 43758.5453; return x - Math.floor(x); };
  const px = (g, x, y, c, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const ell = (g, cx, cy, r, ry, c, w = 1) => { const k = Math.max(16, Math.round(r * 6)); for (let i = 0; i < k; i++) { const a = i / k * 6.283; px(g, cx + Math.cos(a) * r, cy + Math.sin(a) * ry, c, w, w); } };
  const runes = (g, cx, cy, r, rot, c1, c2) => { ell(g, cx, cy, r, r * 0.45, c1); ell(g, cx, cy, r - 3, (r - 3) * 0.45, c2);
    for (let i = 0; i < 12; i++) { const a = rot + i / 12 * 6.283, x = cx + Math.cos(a) * (r - 1.5), y = cy + Math.sin(a) * (r - 1.5) * 0.45; px(g, x, y, i % 3 ? c2 : '#ffffff'); if (i % 2) px(g, x + 1, y, c1); }
    for (let i = 0; i < 6; i++) { const a = -rot * 0.7 + i / 6 * 6.283, b = a + 6.283 / 3, ax = Math.cos(a) * (r - 4), ay = Math.sin(a) * (r - 4) * 0.45, bx = Math.cos(b) * (r - 4), by = Math.sin(b) * (r - 4) * 0.45; for (let s = 0; s <= 1; s += 0.06) px(g, cx + ax + (bx - ax) * s, cy + ay + (by - ay) * s, c2); } };
  const pillar = (g, x, yb, h, w, cols, t) => { for (let y = 0; y < h; y++) { const fade = y > h * 0.7 ? 1 - (y - h * 0.7) / (h * 0.3) : 1, ww = w * (0.75 + 0.25 * Math.sin(y * 0.35 + t * 20)); g.globalAlpha = Math.max(0, fade);
      for (let i = -ww / 2; i < ww / 2; i++) { const d = Math.abs(i) / (ww / 2); px(g, x + i, yb - y, d < 0.3 ? cols[0] : d < 0.65 ? cols[1] : cols[2]); } } g.globalAlpha = 1; };
  const glow = (g, cx, cy, r, ry, col, a) => { if (a <= 0) return; g.globalAlpha = a; g.fillStyle = col; for (let k = 3; k >= 1; k--) { g.beginPath(); g.ellipse(cx, cy, r * k / 3, ry * k / 3, 0, 0, 7); g.fill(); } g.globalAlpha = 1; };
  const ss = (a, b, t) => Math.max(0, Math.min(1, (t - a) / (b - a)));
  return {
    inferno(g, cx, cy, t) { const cr = 26 * ss(0, 0.25, t) * (t > 0.85 ? 1 - ss(0.85, 1, t) : 1);
      glow(g, cx, cy, 34, 14, '#ff5010', 0.25 * ss(0.1, 0.3, t) * (1 - ss(0.8, 1, t))); if (cr > 2) runes(g, cx, cy, cr, t * 5, '#ff7a1a', '#ffd04a');
      const pt = ss(0.22, 0.32, t) * (1 - ss(0.75, 0.95, t)); if (pt > 0) pillar(g, cx, cy, 90 * Math.min(1, pt * 1.5), 6 + 14 * pt, ['#fffbe0', '#ffc030', '#ff4a10'], t);
      const sw = ss(0.3, 0.7, t); if (sw > 0 && sw < 1) { g.globalAlpha = 1 - sw; ell(g, cx, cy, 10 + 50 * sw, (10 + 50 * sw) * 0.4, '#ffb040', 2); g.globalAlpha = 1; }
      for (let i = 0; i < 40; i++) { const lt = (t - (R(i) * 0.6 + 0.2)) / 0.45; if (lt < 0 || lt > 1) continue; const a = R(i + 7) * 6.283, r = R(i + 3) * 26, s = R(i + 2) < 0.3 ? 2 : 1; px(g, cx + Math.cos(a) * r + Math.sin(lt * 9 + i) * 3, cy + Math.sin(a) * r * 0.45 - lt * (30 + R(i + 9) * 50), lt < 0.4 ? '#fff0a0' : lt < 0.7 ? '#ffa030' : '#c03010', s, s); } },
    nova(g, cx, cy, t) { const cr = 30 * ss(0, 0.2, t) * (1 - ss(0.85, 1, t));
      glow(g, cx, cy, 40, 17, '#4ac8ff', 0.22 * ss(0.05, 0.25, t) * (1 - ss(0.8, 1, t))); if (cr > 2) runes(g, cx, cy, cr, -t * 4, '#5ad8ff', '#c8f4ff');
      for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + 0.3, st = 0.18 + k * 0.05, pt = ss(st, st + 0.08, t) * (1 - ss(0.7 + k * 0.02, 0.9, t)); if (pt <= 0) continue; const x = cx + Math.cos(a) * 28, y = cy + Math.sin(a) * 12; pillar(g, x, y, 80 * Math.min(1, pt * 1.6), 3 + 6 * pt, ['#ffffff', '#8ae8ff', '#3a9aff'], t + k); glow(g, x, y, 9, 4, '#8ae8ff', 0.4 * pt); }
      for (let k = 0; k < 3; k++) { const rp = ss(0.25 + k * 0.12, 0.7 + k * 0.12, t); if (rp > 0 && rp < 1) { g.globalAlpha = 1 - rp; ell(g, cx, cy, 8 + 56 * rp, (8 + 56 * rp) * 0.42, '#bff0ff'); g.globalAlpha = 1; } }
      g.globalCompositeOperation = 'source-over';
      const sp = ss(0.4, 0.55, t) * (1 - ss(0.8, 1, t)); if (sp > 0) for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283, x = cx + Math.cos(a) * 18, y = cy + Math.sin(a) * 8, h = (6 + (k % 3) * 3) * sp; for (let j = 0; j < h; j++) { const w = Math.max(1, Math.round((1 - j / h) * 3)); px(g, x - w / 2 + Math.cos(a) * j * 0.6, y - j, j < h * 0.4 ? '#8ad8ff' : '#e8fbff', w, 1); } }
      g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 30; i++) { const lt = (t - (R(i + 50) * 0.7 + 0.15)) / 0.3; if (lt < 0 || lt > 1) continue; px(g, cx + (R(i) - 0.5) * 80, cy - R(i + 1) * 60 + lt * 10, lt < 0.5 ? '#ffffff' : '#8ae8ff'); } },
    meteor(g, tx, ty, t) { const cr = 26 * ss(0, 0.12, t) * (1 - ss(0.88, 1, t));
      if (cr > 2) { ell(g, tx, ty, cr, cr * 0.42, '#ff6a2a'); ell(g, tx, ty, cr - 3, (cr - 3) * 0.42, '#ffb060'); glow(g, tx, ty, cr, cr * 0.42, '#ff3010', 0.15); }
      for (let k = 0; k < 6; k++) { const st = 0.1 + k * 0.1, ix = tx + (R(k + 20) - 0.5) * 36, iy = ty + (R(k + 30) - 0.5) * 12, ft = ss(st, st + 0.14, t);
        if (ft > 0 && ft < 1) { const x = ix - 40 * (1 - ft), y = iy - 100 * (1 - ft); for (let j = 0; j < 22; j++) { g.globalAlpha = 1 - j / 22; px(g, x - j * 0.4 - 1, y - j, j < 4 ? '#fff4c0' : j < 10 ? '#ff9a30' : '#a03018', j < 6 ? 3 : 2, 2); } g.globalAlpha = 1; px(g, x - 2, y - 2, '#fff8e0', 4, 4); }
        const it2 = ss(st + 0.14, st + 0.4, t); if (it2 > 0 && it2 < 1) { glow(g, ix, iy, 14 * (1 - it2 * 0.5), 6, '#ffb040', 0.7 * (1 - it2)); g.globalAlpha = 1 - it2; ell(g, ix, iy, 4 + 18 * it2, (4 + 18 * it2) * 0.42, '#ffd080'); g.globalAlpha = 1;
          for (let d = 0; d < 6; d++) { const a = R(d + k * 7) * 3.14 + 3.14, s2 = 14 + R(d + k) * 10; px(g, ix + Math.cos(a) * s2 * it2, iy + Math.sin(a) * s2 * it2 * 0.7 + 20 * it2 * it2, it2 < 0.5 ? '#ffc060' : '#704030', 2, 2); } } } },
    shield(g, cx, cy, t) { const on = ss(0, 0.2, t) * (1 - ss(0.85, 1, t)), rot = t * 6, y0 = cy - 16;
      glow(g, cx, y0, 22 * on, 26 * on, '#b060ff', 0.25 * on);
      if (on > 0.05) { runes(g, cx, cy, 20 * on, rot, '#b070ff', '#e8c8ff'); ell(g, cx, y0, 20 * on, 24 * on, '#c080ff'); for (let k = 0; k < 3; k++) { const a = rot + k * 2.09; ell(g, cx, y0, Math.abs(Math.cos(a)) * 20 * on + 1, 24 * on, k ? '#7a40d0' : '#e0b0ff'); }
        for (let i = 0; i < 6; i++) { const a = rot * 1.3 + i * 1.047; px(g, cx + Math.cos(a) * 22 * on, y0 + Math.sin(a * 2) * 18 * on, '#ffffff', 2, 2); } }
      for (let i = 0; i < 26; i++) { const lt = (t - R(i + 90) * 0.8) / 0.3; if (lt < 0 || lt > 1) continue; const a = R(i) * 6.283; px(g, cx + Math.cos(a) * 26 * (1 - lt), y0 + Math.sin(a) * 28 * (1 - lt), '#e8c8ff'); } } };
})();
const V725_SK = { m4: ['inferno', 1.0], m6: ['nova', 1.0], m3: ['meteor', 1.3], m11: ['shield', 1.1] };
function v725Fx(k, x, y, dur, follow) { addFx({ type: 'custom', x, y, dur, draw: (f, sx, sy, t) => { if (follow && G.P) { f.x = G.P.x; f.y = G.P.y; } ctx.save(); ctx.globalCompositeOperation = 'lighter'; try { V725_FX[k](ctx, Math.round(sx), Math.round(sy), t); } finally { ctx.restore(); } } }); }
hookAround('useSkill', (next, slot) => { const P = G.P, id = P && P.slots && P.slots[slot], before = id ? (P.cds[id] || 0) : 0; const r = next(slot);
  try { const D = id && V725_SK[id]; if (D && (P.cds[id] || 0) > before + 0.01) {
    if (D[0] === 'meteor') { const tg = nearestMob(P.x, P.y, 170), V = DIRV[P.dir] || [0, 1]; v725Fx('meteor', tg ? tg.x : P.x + V[0] * 50, tg ? tg.y : P.y + V[1] * 40, D[1]); }
    else v725Fx(D[0], P.x, P.y, D[1], D[0] === 'shield' || D[0] === 'inferno'); } } catch (e) { if (typeof errOnce === 'function') errOnce('v725 fx', e); }
  return r; });

// ---------- 5) armas legendarias (aspecto) ----------
const V725_WL = { astral: ['sword', L2('Espada Astral', 'Astral Sword'), 30], fenix: ['staff', L2('Báculo del Fénix', 'Phoenix Staff'), 30], aurora: ['bow', L2('Arco Aurora', 'Aurora Bow'), 30] };
SAVEKEYS.push('wlook', 'wlooks');
function v725WlPix(k) { const p = new Pix(16, 16), c = h => C(h);
  if (k === 'astral') {   // hoja grande en diagonal: filo blanco, interior azul con runas, guarda roja y plata
    for (let i = 0; i < 3; i++) p.set(1 + i, 14 - i, c(i % 2 ? '#3a2018' : '#6a3a24'));
    for (const [x, y, h] of [[2, 10, '#e8e8f0'], [3, 11, '#c02838'], [4, 12, '#c02838'], [5, 13, '#e8e8f0'], [4, 11, '#801828']]) p.set(x, y, c(h));
    for (let i = 0; i < 10; i++) { const x = 5 + i, y = 10 - i; p.set(x, y, c(i % 3 === 1 ? '#9af8ff' : '#2a5ad0')); p.set(x - 1, y, c('#ffffff')); if (i < 9) { p.set(x + 1, y, c('#4a7af0')); p.set(x, y + 1, c('#2a3a9a')); } }
    p.set(15, 0, c('#ffffff')); p.set(0, 15, c('#ff3050'));
  } else if (k === 'fenix') {   // vara con anillos de oro, alas de fuego y gema
    for (let i = 0; i < 10; i++) p.set(1 + i, 14 - i, c(i % 4 === 0 ? '#ffd040' : i % 2 ? '#8a5030' : '#5a3020'));
    for (const [x, y, h] of [[10, 2, '#ffa030'], [9, 1, '#fff0a0'], [13, 5, '#ffa030'], [14, 6, '#fff0a0'], [11, 1, '#ff6020'], [14, 4, '#ff6020'], [12, 0, '#fff0a0'], [15, 3, '#fff0a0'], [9, 3, '#e04018'], [12, 6, '#e04018']]) p.set(x, y, c(h));
    for (const [x, y, h] of [[11, 3, '#ff8a20'], [12, 3, '#ffd040'], [11, 4, '#c02010'], [12, 4, '#ff8a20'], [12, 2, '#fffbe0'], [13, 3, '#ffd040']]) p.set(x, y, c(h));
  }
  p.outline(OUTL, false); return p; }
const V725_WPIX = { astral: v725WlPix('astral'), fenix: v725WlPix('fenix') };
hookAfter('gearTiers', (g, P) => { if (g && P && P === G.P && P.wlook && V725_WL[P.wlook] && (P.wlooks || []).includes(P.wlook)) g.wlook = P.wlook; });
hookAfter('heroLook', (L, cls, app, gear) => { if (L && L.weapon && gear && gear.wlook && V725_WL[gear.wlook] && V725_WL[gear.wlook][0] === L.weapon.k) L.weapon = Object.assign({}, L.weapon, { lk: gear.wlook }); });
hookAround('drawWeapon', (next, p, W, hx, hy, ang, phase) => {
  if (!W || !W.lk) return next(p, W, hx, hy, ang, phase);
  if (W.lk === 'aurora' && W.k === 'bow') { const ca = Math.cos(ang), sa = Math.sin(ang), pt = (d, o = 0) => [hx + ca * d - sa * o, hy + sa * d + ca * o], pull = phase || 0;
    for (let t = -9; t <= 9; t++) { const cu = 3.6 * (1 - (t / 9) * (t / 9)), h = 150 + (t + 9) / 18 * 80; const [x, y] = pt(cu + 1, t); p.set(Math.round(x), Math.round(y), C(`hsl(${h},85%,62%)`)); const [x2, y2] = pt(cu, t); p.set(Math.round(x2), Math.round(y2), C(`hsl(${h},80%,42%)`)); if (t % 6 === 0 && t) p.set(Math.round(x), Math.round(y), C('#ff60c0')); }
    const [ax1, ay1] = pt(1, -9), [ax2, ay2] = pt(1, 9), [mx, my] = pt(1 - pull * 4, 0), sc = C('#c8fff8'); p.line(ax1, ay1, mx, my, sc); p.line(mx, my, ax2, ay2, sc);
    if (pull) for (let d = -pull * 4 + 1; d < 9; d++) { const [x, y] = pt(d); p.set(Math.round(x), Math.round(y), d > 6 ? C('#c8fff8') : C('#40c0a0')); }
    return; }
  const src = V725_WPIX[W.lk]; if (!src) return next(p, W, hx, hy, ang, phase);
  drawSpriteRot(p, src, hx, hy, ang, WSPR_PIVOT[W.k] || [3.5, 12.5]);
});
// tienda del portal: después de los aspectos de arma
hookAfter('tpShop', () => { try { const P = G.P, body = $('#mbody .slist'); if (!body || body.querySelector('[data-twl]')) return; P.wlooks = P.wlooks || [];
  const wk = (CLASSES[P.cls] || {}).weapon;
  const rows = Object.entries(V725_WL).map(([k, [kind, n, c]]) => { const own = P.wlooks.includes(k), on = P.wlook === k, fits = kind === wk;
    return `<div class="srow"><div class="sn"><b>✨ ${esc(n)}</b><small>${L2('Arma legendaria (solo el dibujo)', 'Legendary weapon (art only)')}${fits ? '' : ' · ' + L2('no es para tu clase', 'not for your class')}</small></div>${own ? `<button class="btn sm ${on ? 'gold' : ''}" data-twl="${k}">${on ? L2('Quitar', 'Remove') : L2('Usar', 'Use')}</button>` : `<button class="btn sm" data-twlb="${k}" data-c="${c}" ${countItem('esencia_portal') < c || !fits ? 'disabled' : ''}>${c} ✦</button>`}</div>`; }).join('');
  body.insertAdjacentHTML('beforeend', `<h3>${L2('Armas legendarias', 'Legendary weapons')}</h3>${rows}`);
  $$('#modal [data-twl]').forEach(b => b.onclick = () => { const k = b.dataset.twl; P.wlook = P.wlook === k ? null : k; refreshLook(); markDirty(true); tpShop(); });
  $$('#modal [data-twlb]').forEach(b => b.onclick = () => { const k = b.dataset.twlb, c = +b.dataset.c; if (countItem('esencia_portal') < c || P.wlooks.includes(k)) return; takeItem('esencia_portal', c); P.wlooks.push(k); P.wlook = k; sfx('coin'); refreshLook(); markDirty(true); toast('✨ ' + V725_WL[k][1], 'quest'); tpShop(); });
} catch (e) { if (typeof errOnce === 'function') errOnce('v725 tienda', e); } });

// ---------- dibujo: postura de bloqueo y brillo del arma legendaria ----------
function v725BlkAtlas(e) { const app = normApp(e.app), gear = gearTiers(e), cos = e.cos || {}; return getAtlas('Sblk' + heroKey(e.cls, app, gear, cos, e.hideHelm), () => buildAtlas(heroLook(e.cls, app, gear, cos, { hideHelm: e.hideHelm }), ['st_blk'], drawHero)); }
hookAround('drawEnt', (next, e, cx, cy) => {
  if (!e || e !== G.P || e.type !== 'player' || e.mount || e.riding || !e.cls || !v725Blocking(e)) { const r = next(e, cx, cy); if (e && e === G.P && e.wlook && !e.dead && Math.random() < 0.06) v725Spark(e); return r; }
  const A0 = e.atlas, an0 = e.anim, f0 = e.af; let r;
  try { e.atlas = v725BlkAtlas(e); e.anim = 'st_blk'; e.af = 0; r = next(e, cx, cy); }
  catch (err) { e.atlas = A0; e.anim = an0; e.af = f0; r = next(e, cx, cy); }
  finally { e.atlas = A0; e.anim = an0; e.af = f0; }
  try { v725Barrier(e, cx, cy); } catch (x) { } return r; });
function v725Spark(P) { const c = { astral: ['#9af8ff', '#ffffff'], fenix: ['#ffb040', '#fff0a0'], aurora: ['#80ffd0', '#ff80d0'] }[P.wlook]; if (!c) return; part(P.x + (Math.random() - 0.5) * 14, P.y - 6 - Math.random() * 18, { vy: -6, vz: 0, life: 0.5, c: c[Math.random() < 0.5 ? 0 : 1], s: 1 }); }

// ---------- arreglo: botones de combate sin icono (Sergio: «hay iconos vacíos: la carita, el dash y el parry») ----------
// Con un tema guardado (7.21), uitApply corre al cargar antes de que estos botones tengan icono y guarda su contenido
// vacío como «original»; al volver a Clásica lo restauraba vacío. Si un botón queda sin dibujo, vuelve su icono de siempre.
const V725_DEF = { bAtk: [['atk'], 40], bDash: [['run'], 24], bEmo: [['emote'], 24], bBlk: [['shield', '#a0d0ff'], 22, '<i class="cdv"></i>'], bBld: [['hammer'], 24], bSkPg: null };
function v725Drawn(h) { return /<svg|background-position|<img/.test(h || ''); }
function v725FixIcons() { for (const id in V725_DEF) { const D = V725_DEF[id], b = document.getElementById(id); if (!b || !D || ICON.keys[iconKey(D[0])] === undefined) continue;
  const html = iconHTML(D[0], D[1]) + (D[2] || '');
  if (b.dataset.uitO != null && !v725Drawn(b.dataset.uitO)) b.dataset.uitO = html;   // el «original» guardado por el tema
  if (!v725Drawn(b.innerHTML)) { b.innerHTML = html; b.dataset.ic = 1; } } }
let V725_FIXT = 0; V33_TICKS.push(dt => { V725_FIXT += dt || 0.016; if (V725_FIXT < 0.5) return; V725_FIXT = 0; try { v725FixIcons(); } catch (e) { } });
