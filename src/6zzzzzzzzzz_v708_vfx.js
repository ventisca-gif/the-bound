// ================= 7.08: EFECTOS DE HABILIDADES MEJORADOS (solo visual) =================
// Sergio pidió círculos mágicos bajo los magos y efectos de todas las clases con un pixel art más avanzado, como en
// sus portadas (rayos con brillo, tajos en media luna, ondas y columnas de luz). Todo va con ganchos (00h_hooks.js):
//  · useSkill / basicAttack → círculo mágico bajo el lanzador (fx 'v8c', en el suelo, sigue al jugador).
//  · drawFx → 'bolt', 'slash', 'ring', 'boom', 'beam' y los campos del jugador se dibujan con capas de brillo.
//  · drawProj → halo de luz bajo los proyectiles mágicos.
// No cambia daño, alcance ni tiempos: solo cómo se ve. Se dibuja a resolución HD (ctx ya está escalado por HDS), así
// que los detalles de 0,5 px son 1 píxel de pantalla. En modo optimizado (OPT.on) se dibuja una versión ligera.
// El efecto va en su propia capa (fx), nunca dentro del sprite del personaje.

const V8FX = {
  // [principal, claro, destello] por clase
  pal: {
    mago: ['#7a4aff', '#c8a0ff', '#ffffff'], invocador: ['#2aa8ff', '#9ae8ff', '#ffffff'], bardo: ['#ffb030', '#ffe080', '#ff8ac8'],
    arquero: ['#3ad06a', '#b8ffb0', '#ffffff'], guerrero: ['#ff7a1a', '#ffd070', '#ffffff'], asesino: ['#c02a5a', '#ff8ab0', '#ffffff'],
    transmutador: ['#1ac0a0', '#9affe0', '#ffe070'], pez: ['#1a90d0', '#8ae0ff', '#ffffff']
  },
  // el elemento de la habilidad manda sobre el color de la clase
  art: {
    fire: ['#ff5a1a', '#ffb040', '#fff0a0'], meteor: ['#ff5a1a', '#ffb040', '#fff0a0'], ice: ['#4ac0ff', '#bfefff', '#ffffff'],
    poison: ['#3ab03a', '#a8ff7a', '#ffffff'], soul: ['#2aa8ff', '#9ae8ff', '#ffffff'], note: ['#ffb030', '#ffe080', '#ff8ac8'],
    dark: ['#7a2ad0', '#d0a0ff', '#ffffff'], evil: ['#7a2ad0', '#d0a0ff', '#ffffff'], arcane: ['#7a4aff', '#c8a0ff', '#ffffff'],
    storm: ['#4aa8ff', '#d8f4ff', '#ffffff'], holy: ['#ffd040', '#fff4b0', '#ffffff']
  },
  style: { mago: 'hex', invocador: 'pent', bardo: 'note', arquero: 'chev', guerrero: 'sword', asesino: 'spike', transmutador: 'alch', pez: 'wave' },
  // habilidades que se lanzan "con magia": dejan círculo aunque sea de una clase cuerpo a cuerpo
  castK: new Set(['buff', 'heal', 'shield', 'nova', 'rain', 'field', 'meteor', 'vortex', 'summon', 'army', 'kingsoul', 'sumbuff', 'concert', 'skyfall', 'beams', 'mark']),
  casters: new Set(['mago', 'invocador', 'bardo', 'pez']),
  noCircle: new Set(['transmutador'])   // 7.09: Sergio — el círculo de alquimia no tiene nada que ver con el transmutador
};
const v8lq = () => typeof OPT !== 'undefined' && OPT.on;
const v8h = v => Math.round(v * 2) / 2;   // medio píxel = 1 píxel HD
function v8rgba(hex, a) { if (hex[0] !== '#') return hex; const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a.toFixed(3)})`; }
function v8palFor(P, e) { return (e && (V8FX.art[e.art] || (e.fire && V8FX.art.fire))) || V8FX.pal[P && P.cls] || V8FX.pal.mago; }
function v8star(x, y, s, col, a, c = ctx) { c.globalAlpha = a; c.fillStyle = col; c.fillRect(v8h(x - s), v8h(y) - 0.25, s * 2, 0.5); c.fillRect(v8h(x) - 0.25, v8h(y - s), 0.5, s * 2); c.fillRect(v8h(x) - 0.5, v8h(y) - 0.5, 1, 1); }

// ---------- círculo mágico ----------
// v8CircleDraw dibuja en el contexto c. layer: 'norm' (líneas en su color), 'add' (brillo, luz aditiva) o 'all'.
function v8CircleDraw(c, x, y, R, pal, style, rot, a, layer, lq, tw) {
  const ry = 0.5, N_ = layer !== 'add', A_ = layer !== 'norm';
  const ring = (r, lw, col, al) => { c.globalAlpha = al; c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.ellipse(x, y, r, r * ry, 0, 0, TAU); c.stroke(); };
  if (A_) { c.globalCompositeOperation = layer === 'all' ? 'lighter' : 'source-over';
    if (!lq) { const g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, v8rgba(pal[0], 0.28 * a)); g.addColorStop(0.7, v8rgba(pal[0], 0.12 * a)); g.addColorStop(1, v8rgba(pal[0], 0)); c.fillStyle = g; c.save(); c.translate(x, y); c.scale(1, ry); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.restore(); ring(R, 2.5, pal[0], 0.22 * a); }
    ring(R, 0.5, pal[2], 0.8 * a); }
  if (!N_) return;
  // las líneas van en su color real (sin luz aditiva) para que el fuego no se vuelva amarillo sobre el pasto
  c.globalCompositeOperation = 'source-over';
  ring(R, 1, pal[0], 0.85 * a); ring(R * 0.8, 0.5, pal[1], 0.8 * a); if (!lq) ring(R * 0.42, 0.5, pal[1], 0.55 * a);
  // runas: puntos y trazos cortos de píxel entre los dos anillos
  const N = Math.max(8, Math.round(R * 0.9)); c.fillStyle = pal[1];
  for (let i = 0; i < N; i++) { const an = rot + i * TAU / N, px = x + Math.cos(an) * R * 0.9, py = y + Math.sin(an) * R * 0.9 * ry; c.globalAlpha = (tw == null ? 0.8 : 0.55 + 0.45 * Math.sin(tw * 6 + i)) * a;
    const k = i % 3; if (k === 0) c.fillRect(v8h(px) - 0.5, v8h(py) - 0.5, 1, 1); else if (k === 1) c.fillRect(v8h(px) - 0.25, v8h(py) - 0.75, 0.5, 1.5); else { c.fillRect(v8h(px) - 0.75, v8h(py) - 0.25, 1.5, 0.5); c.fillRect(v8h(px) - 0.25, v8h(py) - 0.75, 0.5, 0.5); } }
  // figura interior según la clase (gira al revés que las runas)
  const poly = (n, r, skip, off) => { c.beginPath(); for (let i = 0; i <= n; i++) { const an = off + (i * skip % n) * TAU / n, px = x + Math.cos(an) * r, py = y + Math.sin(an) * r * ry; if (i) c.lineTo(px, py); else c.moveTo(px, py); } c.stroke(); };
  c.strokeStyle = pal[1]; c.lineWidth = 0.5; c.globalAlpha = 0.85 * a; const r2 = R * 0.8, o = -rot * 0.7;
  if (style === 'hex') { poly(3, r2, 1, o); poly(3, r2, 1, o + Math.PI); }
  else if (style === 'pent') poly(5, r2, 2, o - Math.PI / 2);
  else if (style === 'alch') { poly(3, r2, 1, o - Math.PI / 2); poly(4, r2 * 0.6, 1, o + Math.PI / 4); }
  else if (style === 'sword' || style === 'chev' || style === 'spike' || style === 'note' || style === 'wave') {
    const n = style === 'chev' ? 3 : style === 'note' ? 5 : 4;
    for (let i = 0; i < n; i++) { const an = o + i * TAU / n, cx = x + Math.cos(an) * r2 * 0.62, cy = y + Math.sin(an) * r2 * 0.62 * ry, ex = x + Math.cos(an) * R, ey = y + Math.sin(an) * R * ry;
      if (style === 'note') { c.fillStyle = pal[2]; c.globalAlpha = 0.9 * a; c.fillRect(v8h(cx) - 1, v8h(cy), 1.5, 1); c.fillRect(v8h(cx) + 0.5, v8h(cy) - 2.5, 0.5, 3); c.fillRect(v8h(cx) + 0.5, v8h(cy) - 2.5, 1.5, 0.5); continue; }
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(ex, ey); c.stroke();
      if (style === 'sword') { const px = -Math.sin(an) * 2, py = Math.cos(an) * 2 * ry; c.beginPath(); c.moveTo(cx + px, cy + py); c.lineTo(cx - px, cy - py); c.stroke(); }
      if (style === 'chev') { const bx = x + Math.cos(an) * r2 * 0.9, by = y + Math.sin(an) * r2 * 0.9 * ry, s = 2; c.beginPath(); c.moveTo(bx + Math.cos(an + 2.4) * s, by + Math.sin(an + 2.4) * s * ry); c.lineTo(bx, by); c.lineTo(bx + Math.cos(an - 2.4) * s, by + Math.sin(an - 2.4) * s * ry); c.stroke(); }
      if (style === 'spike') { const fx = x + Math.cos(an) * R * 1.18, fy = y + Math.sin(an) * R * 1.18 * ry; c.beginPath(); c.moveTo(ex, ey); c.lineTo(fx, fy); c.stroke(); } } }
}
// fotogramas ya dibujados: 48 giros por círculo, a resolución HD, con límite (se descartan los más viejos)
const V8C = { map: new Map(), max: 96, steps: 48 };
function v8CircleFrame(R, pal, style, fi) {
  const key = R + '|' + pal[0] + pal[1] + pal[2] + '|' + style + '|' + fi; let F = V8C.map.get(key);
  if (F) { V8C.map.delete(key); V8C.map.set(key, F); return F; }
  const W = Math.ceil(R * 1.25) * 2 + 4, H = Math.ceil(R * 0.62) * 2 + 4, mk = layer => { const cv = mkCanvas(W * 2, H * 2), c = cv.getContext('2d'); c.scale(2, 2); v8CircleDraw(c, W / 2, H / 2, R, pal, style, fi / V8C.steps * TAU, 1, layer, false, null); return cv; };
  F = { n: mk('norm'), ad: mk('add'), W, H }; V8C.map.set(key, F);
  while (V8C.map.size > V8C.max) V8C.map.delete(V8C.map.keys().next().value);
  return F;
}
function v8Circle(x, y, R, pal, style, t, a, s = 1) {
  const lq = v8lq(), rot = t * 0.9;
  ctx.save();
  if (lq) v8CircleDraw(ctx, x, y, R * s, pal, style, rot, a, 'all', true, t);
  else { const Rq = Math.max(6, Math.round(R)), fi = Math.floor((((rot % TAU) + TAU) % TAU) / TAU * V8C.steps) % V8C.steps, F = v8CircleFrame(Rq, pal, style, fi), k = s * R / Rq, w = F.W * k, h = F.H * k;
    ctx.globalAlpha = a; ctx.drawImage(F.n, x - w / 2, y - h / 2, w, h); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(F.ad, x - w / 2, y - h / 2, w, h);
    // chispas que suben desde el anillo (en vivo)
    const Rs = R * s; for (let i = 0; i < 6; i++) { const ph = (t * 0.8 + i / 6) % 1, an = i * 1.7 + 0.4, px = x + Math.cos(an) * Rs * 0.85, py = y + Math.sin(an) * Rs * 0.85 * 0.5 - ph * Rs * 0.9; v8star(px, py, ph < 0.5 ? 1.5 : 1, i % 2 ? pal[2] : pal[1], (1 - ph) * 0.9 * a); } }
  ctx.restore(); ctx.globalAlpha = 1;
}
function v8CircleFx(f, cx, cy) {
  const k = f.t / f.dur, P = f.follow, x = (P ? P.x : f.x) - cx, y = (P ? P.y : f.y) - cy + 1;
  if (P && (P.dead || P.map !== (G.map && G.map.id))) return;
  const grow = Math.min(1, k / 0.18), a = Math.min(1, (1 - k) / 0.3) * Math.min(1, grow * 1.4), s = 0.65 + 0.35 * (1 - Math.pow(1 - grow, 3));
  v8Circle(x, y, f.r, f.pal, f.style, G.t + (f.seed || 0), a, s);
}
function v8AddCircle(P, e, r, dur) {
  if (!P || !G.map || V8FX.noCircle.has(P.cls)) return; const pal = v8palFor(P, e);
  if (P === G.P) v8NetCircle(pal, V8FX.style[P.cls] || 'hex', r, dur);
  addFx({ type: 'v8c', ground: true, x: P.x, y: P.y, follow: P, r, dur, pal, style: V8FX.style[P.cls] || 'hex', seed: Math.random() * 10 });
}

// ---------- rayo ----------
function v8Bolt(f, cx, cy) {
  const k = f.t / f.dur, sx = f.x - cx, sy = f.y - cy, ex = f.x2 - cx, ey = f.y2 - cy, len = Math.hypot(ex - sx, ey - sy) || 1;
  if (!f._pts || G.t - f._pt > 0.05) { f._pt = G.t; const amp = Math.min(9, len * 0.09), n = Math.max(4, Math.min(10, Math.round(len / 12))), nx = -(ey - sy) / len, ny = (ex - sx) / len, pts = [[sx, sy]];
    for (let q = 1; q < n; q++) { const tt = q / n, j = (Math.random() - 0.5) * 2 * amp * Math.sin(tt * Math.PI); pts.push([sx + (ex - sx) * tt + nx * j, sy + (ey - sy) * tt + ny * j]); } pts.push([ex, ey]);
    const br = []; for (let b = 0; b < 2; b++) { const i = 1 + Math.floor(Math.random() * (n - 2)), [bx, by] = pts[i], ba = Math.atan2(ey - sy, ex - sx) + (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * 0.6), bl = len * (0.12 + Math.random() * 0.12); br.push([[bx, by], [bx + Math.cos(ba) * bl * 0.5 + (Math.random() - 0.5) * 4, by + Math.sin(ba) * bl * 0.5 + (Math.random() - 0.5) * 4], [bx + Math.cos(ba) * bl, by + Math.sin(ba) * bl]]); }
    f._pts = pts; f._br = br; }
  const col = f.col || '#bfefff', a = Math.max(0, 1 - k), lq = v8lq(), path = pts => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke(); };
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const layers = lq ? [[2, col, 0.8], [0.5, '#ffffff', 1]] : [[6, col, 0.16], [3, col, 0.4], [1.5, col, 0.9], [0.5, '#ffffff', 1]];
  for (const [lw, c, al] of layers) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.globalAlpha = al * a; path(f._pts); if (!lq && lw < 4) for (const b of f._br) path(b); }
  if (!lq) { v8star(ex, ey, 3 + Math.random() * 1.5, '#ffffff', a); v8star(sx, sy, 2, col, a * 0.8); }
  ctx.restore(); ctx.globalAlpha = 1;
}

// ---------- tajo en media luna ----------
function v8Slash(f, cx, cy) {
  const k = f.t / f.dur, x = f.x - cx, y = f.y - cy - 6, a0 = f.ang - f.arc / 2, sweep = Math.min(1, k * 1.7), lead = a0 + f.arc * sweep, tail = a0 + f.arc * Math.max(0, sweep - 0.75 - k * 0.3);
  const fade = Math.max(0, 1 - Math.max(0, k - 0.45) / 0.55), col = f.col || 'rgba(200,230,255,0.9)', lq = v8lq(), R = f.r, S = lq ? 6 : 14, ry = 0.72;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < S; i++) { const u0 = i / S, u1 = (i + 1) / S, b0 = tail + (lead - tail) * u0, b1 = tail + (lead - tail) * u1, w = 0.35 + 0.65 * u1, ri = R * (1 - 0.32 * w), ro = R * (1 + 0.04 * w);
    ctx.globalAlpha = fade * (0.15 + 0.75 * u1 * u1); ctx.fillStyle = col; ctx.beginPath();
    ctx.moveTo(x + Math.cos(b0) * ri, y + Math.sin(b0) * ri * ry); ctx.lineTo(x + Math.cos(b0) * ro, y + Math.sin(b0) * ro * ry); ctx.lineTo(x + Math.cos(b1) * ro, y + Math.sin(b1) * ro * ry); ctx.lineTo(x + Math.cos(b1) * ri, y + Math.sin(b1) * ri * ry); ctx.closePath(); ctx.fill(); }
  // filo blanco
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.75; ctx.globalAlpha = fade; ctx.beginPath(); const e0 = lead - (lead - tail) * 0.45;
  for (let i = 0; i <= 8; i++) { const b = e0 + (lead - e0) * i / 8, px = x + Math.cos(b) * R, py = y + Math.sin(b) * R * ry; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); } ctx.stroke();
  if (!lq) { const tx = x + Math.cos(lead) * R, ty = y + Math.sin(lead) * R * ry; v8star(tx, ty, 2.5, '#ffffff', fade); v8star(tx - Math.cos(lead) * 4, ty - Math.sin(lead) * 3, 1, '#ffffff', fade * 0.7); }
  ctx.restore(); ctx.globalAlpha = 1;
}

// ---------- onda expansiva ----------
function v8Ring(f, cx, cy) {
  const k = f.t / f.dur, x = f.x - cx, y = f.y - cy, e = 1 - Math.pow(1 - k, 2.2), r = f.r * (0.25 + e * 0.75), a = Math.max(0, 1 - k), col = f.col || '#ffffff', lq = v8lq();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (!lq) { ctx.globalAlpha = 0.14 * a; ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.55, 0, 0, TAU); ctx.fill(); }
  const ring = (rr, lw, c, al) => { ctx.globalAlpha = al * a; ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.ellipse(x, y, rr, rr * 0.55, 0, 0, TAU); ctx.stroke(); };
  if (!lq) ring(r, 3, col, 0.25); ring(r, 1.25, col, 0.8); ring(r, 0.5, '#ffffff', 0.9); if (!lq) ring(r * 0.72, 0.5, col, 0.5);
  if (!lq) for (let i = 0; i < 10; i++) { const an = i * TAU / 10 + k * 1.5; v8star(x + Math.cos(an) * r, y + Math.sin(an) * r * 0.55, 1.5, i % 2 ? '#ffffff' : col, a); }
  ctx.restore(); ctx.globalAlpha = 1;
}

// ---------- explosión ----------
function v8Boom(f, cx, cy) {
  const k = f.t / f.dur, x = f.x - cx, y = f.y - cy - 4, r = f.r * (0.4 + k * 0.7), a = Math.max(0, 1 - k), col = f.col || '#ffb040', lq = v8lq();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, v8rgba('#ffffff', a)); g.addColorStop(0.35, v8rgba(col, 0.85 * a)); g.addColorStop(1, v8rgba(col, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  if (!lq) { ctx.globalAlpha = 0.7 * a; ctx.strokeStyle = col; ctx.lineWidth = 0.75; ctx.beginPath(); ctx.ellipse(x, y + 4, r * 1.35, r * 0.7, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.5; for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + (f.x % 7), r0 = r * 0.55, r1 = r * (1.1 + 0.25 * ((i * 37) % 3)); ctx.globalAlpha = a * 0.8; ctx.beginPath(); ctx.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0); ctx.lineTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1); ctx.stroke(); } }
  ctx.restore(); ctx.globalAlpha = 1;
}

// ---------- columna de luz ----------
function v8Beam(f, cx, cy) {
  const k = f.t / f.dur, x = f.x - cx, y = f.y - cy, a = Math.max(0, 1 - k), w = 12 - k * 6, col = f.col || 'rgba(255,230,120,0.6)', lq = v8lq();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const col0 = col.startsWith('rgba') ? col.replace(/,[\d.]+\)$/, ',0)') : v8rgba(col, 0), g = ctx.createLinearGradient(0, y - 130, 0, y); g.addColorStop(0, col0); g.addColorStop(0.35, col); g.addColorStop(1, col);
  ctx.fillStyle = g; ctx.globalAlpha = (lq ? 0.8 : 0.45) * a; ctx.fillRect(x - w * 0.8, y - 130, w * 1.6, 130);
  if (!lq) { ctx.globalAlpha = 0.8 * a; ctx.fillRect(x - w * 0.4, y - 130, w * 0.8, 130); ctx.fillStyle = '#ffffff'; ctx.globalAlpha = 0.85 * a; ctx.fillRect(x - w * 0.12, y - 120, w * 0.24, 120);
    ctx.fillStyle = col; ctx.globalAlpha = 0.5 * a; ctx.beginPath(); ctx.ellipse(x, y, w * 1.6, w * 0.6, 0, 0, TAU); ctx.fill();
    for (let i = 0; i < 6; i++) { const ph = (k * 1.6 + i / 6) % 1; v8star(x + Math.sin(i * 2.3) * w * 0.7, y - ph * 110, 1.5, '#ffffff', a * (1 - ph)); } }
  ctx.restore(); ctx.globalAlpha = 1;
}

// ---------- ganchos ----------
hookAround('drawFx', (next, f, cx, cy) => {
  if (!f || V8FX.off) return next(f, cx, cy);
  switch (f.type) {
    case 'v8c': return v8CircleFx(f, cx, cy);
    case 'bolt': if (f.col) return v8Bolt(f, cx, cy); break;
    case 'slash': return v8Slash(f, cx, cy);
    case 'ring': return v8Ring(f, cx, cy);
    case 'boom': return v8Boom(f, cx, cy);
    case 'beam': return v8Beam(f, cx, cy);
    case 'field': { const r = next(f, cx, cy); if (f.v8) v8Circle(f.x - cx, f.y - cy, Math.round(f.r / 4) * 4, f.v8, 'field', G.t + (f.x % 5), Math.min(1, (f.dur - f.t) / 0.4)); return r; }
  }
  return next(f, cx, cy);
});
// los campos que crea el jugador llevan anillo de runas con su color
hookAround('addFx', (next, f, ...a) => { if (f && f.type === 'field' && !f.cbTick && G.P && G.P._v8cast) f.v8 = G.P._v8cast; if (f && !f.v8r) v8NetFx(f); return next(f, ...a); });
// círculo bajo el lanzador al usar una habilidad que sí se lanzó (gastó maná y empezó la recarga)
hookAround('useSkill', (next, slot, ...a) => {
  const P = G.P, id = P && P.slots && P.slots[slot], s = id && SK[id], before = id ? (P.cds[id] || 0) : 1;
  if (s && before <= 0) { P._v8cast = v8palFor(P, s.eff); v8NetStart(); }
  let r; try { r = next(slot, ...a); } finally { if (P) P._v8cast = null; }
  if (!s || before > 0 || !((P.cds[id] || 0) > 0)) return r;
  const e = s.eff || {}, magic = V8FX.castK.has(e.k) || (V8FX.casters.has(P.cls) && (e.k === 'proj' || e.k === 'blink'));
  if (magic) v8AddCircle(P, e, e.pt ? 30 : e.k === 'nova' ? Math.min(34, Math.max(20, (e.r || 26) * 0.7)) : 22, e.k === 'summon' || e.k === 'army' ? 1.3 : 0.95);
  return r;
});
// golpe básico de las clases mágicas: círculo pequeño y rápido
hookAfter('basicAttack', () => { const P = G.P; if (!P || !V8FX.casters.has(P.cls) || P.dead) return; if (P._v8bt && G.t - P._v8bt < 0.35) return; P._v8bt = G.t; v8AddCircle(P, null, 13, 0.5); });
// halo de luz bajo los proyectiles mágicos (las flechas y piedras no brillan)
const V8_GLOW = { fire: 'rgba(255,120,40,0.55)', meteor: 'rgba(255,120,40,0.6)', ice: 'rgba(150,220,255,0.5)', note: 'rgba(255,208,64,0.45)', soul: 'rgba(90,176,255,0.55)', orb: 'rgba(110,150,255,0.55)', poison: 'rgba(110,230,80,0.45)', dark: 'rgba(170,80,240,0.5)', evil: 'rgba(170,80,240,0.5)', arcane: 'rgba(170,110,255,0.55)', eclipse: 'rgba(176,112,255,0.5)', storm: 'rgba(170,230,255,0.55)' };
hookBefore('drawProj', (e, cx, cy) => { const c = e && V8_GLOW[e.art]; if (!c) return; const r = v8lq() ? 7 : 10, g = glowSprite(r, c); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(g, Math.round(e.x - cx - r), Math.round(e.y - cy - e.z - r)); ctx.restore(); });

// ---------- 7.09: los demás jugadores también ven los efectos (WiFi local y online) ----------
// El WiFi local y el online por internet usan la misma presencia (netPresence → extraPresence / extraRecv). Durante
// 0,7 s después de lanzar una habilidad se anotan sus efectos (círculo, tajos, rayos, ondas, explosiones, columnas y
// campos) y van en la presencia como `v8`. Quien lo recibe los dibuja sobre ese jugador. Solo son imagen: los efectos
// remotos no llevan cbTick ni daño. Se descartan los que llegan de otro mapa o de lejos.
const V8NET = { seq: 0, rec: null, types: new Set(['slash', 'ring', 'boom', 'beam', 'bolt', 'field']) };
function v8NetStart() { const P = G.P; V8NET.rec = { s: ++V8NET.seq, t: G.t, x: P.x, y: P.y, c: null, f: [] }; }
function v8NetCircle(pal, style, r, dur) { if (!V8NET.rec || G.t - V8NET.rec.t > 0.3) v8NetStart(); V8NET.rec.c = [pal, style, Math.round(r), Math.round(dur * 10)]; }
const v8n = v => Math.round(v * 100) / 100;
function v8NetFx(f) {
  const R = V8NET.rec, P = G.P; if (!R || !P || G.t - R.t > 0.7 || R.f.length >= 8 || !V8NET.types.has(f.type) || f.cbTick || f.ground && f.type !== 'field') return;
  if (Math.hypot((f.x || 0) - P.x, (f.y || 0) - P.y) > 220) return;
  const col = typeof f.col === 'string' ? f.col.slice(0, 32) : '';
  const a = [f.type, Math.round(f.x), Math.round(f.y), v8n(f.dur || 0.3), col];
  if (f.type === 'slash') a.push(v8n(f.ang || 0), v8n(f.arc || 2), Math.round(f.r || 20));
  else if (f.type === 'bolt') a.push(Math.round(f.x2), Math.round(f.y2));
  else if (f.type !== 'beam') a.push(Math.round(f.r || 20));
  R.f.push(a);
}
hookAfter('extraPresence', (_, o) => { const R = V8NET.rec; if (!R || G.t - R.t > 1.5 || (!R.c && !R.f.length)) return; o.v8 = { s: R.s, c: R.c, f: R.f }; });
const V8FX_COLRE = /^(#[0-9a-fA-F]{3,8}|rgba?\(\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+\s*(,\s*[\d.]+\s*)?\))$/;
const v8num = (v, lo, hi, d) => { v = +v; return Number.isFinite(v) ? clamp(v, lo, hi) : d; };
hookAfter('extraRecv', (_, r, pr) => {
  const V = pr && pr.v8, P = G.P; if (!r || !P) return;
  if (!V || typeof V !== 'object' || !(+V.s > 0)) { if (r.v8s === undefined) r.v8s = 0; return; }
  const s = +V.s; if (r.v8s === undefined) { r.v8s = s; r.v8n = 99; return; }   // lo que ya estaba en curso al conectar no se repite
  if (s < r.v8s) return; if (s > r.v8s) { r.v8s = s; r.v8n = 0; r.v8c = 0; }
  if (r.map !== P.map || Math.hypot(r.x - P.x, r.y - P.y) > 420) { r.v8n = 99; r.v8c = 1; return; }
  if (!r.v8c && Array.isArray(V.c) && Array.isArray(V.c[0])) { r.v8c = 1; const pal = V.c[0].slice(0, 3).map(String); if (pal.length === 3 && pal.every(c => V8FX_COLRE.test(c)))
    addFx({ type: 'v8c', ground: true, x: r.x, y: r.y, follow: r, r: v8num(V.c[2], 8, 40, 20), dur: v8num(V.c[3], 3, 15, 9) / 10, pal, style: Object.values(V8FX.style).includes(V.c[1]) ? V.c[1] : 'hex', seed: Math.random() * 10, v8r: 1 }); }
  const L = Array.isArray(V.f) ? V.f.slice(0, 8) : [];
  for (let i = r.v8n || 0; i < L.length; i++) { const a = L[i]; if (!Array.isArray(a) || !V8NET.types.has(a[0])) continue;
    const x = v8num(a[1], -1e6, 1e6, r.x), y = v8num(a[2], -1e6, 1e6, r.y); if (Math.hypot(x - r.x, y - r.y) > 260) continue;
    const f = { type: a[0], x, y, dur: v8num(a[3], 0.05, a[0] === 'field' ? 8 : 2, 0.3), v8r: 1 }; if (V8FX_COLRE.test(a[4] || '')) f.col = a[4];
    if (a[0] === 'slash') { f.ang = v8num(a[5], -10, 10, 0); f.arc = v8num(a[6], 0.2, 7, 2); f.r = v8num(a[7], 4, 120, 20); }
    else if (a[0] === 'bolt') { f.x2 = v8num(a[5], x - 300, x + 300, x); f.y2 = v8num(a[6], y - 300, y + 300, y); if (!f.col) f.col = '#bfefff'; }
    else if (a[0] !== 'beam') f.r = v8num(a[5], 4, 140, 20);
    if (a[0] === 'field') { f.ground = true; f.col = f.col || '#a040e0'; }   // sin cbTick: solo se ve, no hace daño
    addFx(f); }
  r.v8n = Math.max(r.v8n || 0, L.length);
});
