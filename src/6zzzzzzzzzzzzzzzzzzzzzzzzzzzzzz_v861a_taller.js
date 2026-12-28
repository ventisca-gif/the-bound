// ============================================================
// 8.61 · Efectos de habilidades con dibujo propio (Ventisca: «mejora todas… pixel art más avanzado»)
// Taller: cada dibujo se esculpe UNA vez desde una silueta (volumen con luz arriba a la izquierda, rampa de 6 tonos con
// tono frío en la sombra, tramado y contorno) y se guarda en un lienzo a 2×. No hay imágenes en el archivo: solo código.
// fzDef(nombre, ancho, alto, cuadros, (T, i, t) => …) define el dibujo; fzS(nombre, i) lo da; medidas en px del juego.
// ============================================================
const FZ = { def: {}, spr: new Map(), warm: [], ft: 0, dr: 0, E: {}, I: {}, cur: null, hit: 0 };
const FZR = {   // rampas de color, de contorno a brillo
  agua: ['#0a2a4a', '#125a8a', '#1a86b8', '#3ab4dc', '#8ae4f4', '#e8fdff'], abismo: ['#070a1e', '#12183e', '#1e2c66', '#2c5296', '#4a96c8', '#a4ecf4'],
  tibu: ['#101a2a', '#24384e', '#3c5a74', '#5c8098', '#8cb0c0', '#d4ecf0'], panza: ['#3a4a5a', '#7a92a0', '#a8c0c8', '#d0e2e6', '#ecf6f6', '#ffffff'],
  carne: ['#3a0818', '#701428', '#a82640', '#d84a5e', '#f4889a', '#ffd0d4'], hueso: ['#3a2c22', '#7c6850', '#b4a282', '#dccfae', '#f4ecd2', '#ffffff'],
  hielo: ['#123c6e', '#2a78b8', '#4eb0e4', '#8edcf8', '#d0f6ff', '#ffffff'], nieve: ['#4a78a8', '#8ab8dc', '#b8dcf0', '#dcf2fc', '#f4fcff', '#ffffff'],
  fuego: ['#4a0c08', '#a01e0a', '#e04a10', '#ff8a1e', '#ffc840', '#fff6b8'], lava: ['#2a0604', '#7a1206', '#d03408', '#ff7410', '#ffc030', '#fff8c8'],
  roca: ['#1c1614', '#3e322c', '#604e44', '#867060', '#ac9680', '#d8c6ac'], piedra: ['#1a1c26', '#383c4c', '#585e70', '#7e8698', '#a8b0be', '#dce2ea'],
  acero: ['#141a2a', '#38445c', '#64748e', '#98a8be', '#ccd8e6', '#ffffff'], oro: ['#3e2206', '#7e4c0c', '#b87c14', '#e8b02a', '#ffdc62', '#fff8d0'],
  arcano: ['#1c0a40', '#3e1c86', '#6a3ac8', '#9a6af0', '#cca8ff', '#f8f0ff'], vacio: ['#040208', '#140a26', '#2a1448', '#4c2480', '#8848cc', '#d8a4ff'],
  sombra: ['#05030a', '#150d22', '#281a3e', '#40285e', '#643e8c', '#9e6cd0'], sangre: ['#26030a', '#5c0a16', '#981626', '#d42e3a', '#ff6a62', '#ffd2c4'],
  hoja: ['#0c2814', '#1c5024', '#307e30', '#54ac3c', '#94d85a', '#e2ffa2'], tronco: ['#20120a', '#46290f', '#6e451c', '#96682e', '#c09450', '#e8cc8c'],
  viento: ['#0c4a50', '#1a8a88', '#38bcae', '#7ae4d0', '#c0fbee', '#ffffff'], toxico: ['#0c2408', '#26560e', '#4a8a14', '#7cc02a', '#b8ec58', '#f2ffc0'],
  alma: ['#06143c', '#103a86', '#1e6cc8', '#46a8f4', '#96dcff', '#f0fcff'], rosa: ['#46082e', '#8c1858', '#cc3a86', '#f472b0', '#ffb4d6', '#fff0f8'],
  musica: ['#4a2204', '#985008', '#dc8c14', '#ffc23a', '#ffe68a', '#fffbe0'], cielo: ['#1c3c74', '#3c74b8', '#6cacea', '#a4d8ff', '#d8f2ff', '#ffffff'],
  pluma: ['#4a5a7c', '#90a4c4', '#bccce2', '#e0eaf6', '#f8fcff', '#ffffff'], ocaso: ['#2c0a3e', '#74164e', '#c43448', '#f8703a', '#ffb44c', '#fff0b4'],
  cuero: ['#22100a', '#4a2416', '#743c22', '#a05c34', '#c88a54', '#eec694'], tela: ['#1c0610', '#4c0c1c', '#84162a', '#b82c38', '#e05a52', '#ffa890']
};
const fzHex = c => { const n = parseInt(c.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0; };
const FZU = {}; const fzRamp = r => { const k = typeof r === 'string' ? r : r.join(); return FZU[k] || (FZU[k] = (typeof r === 'string' ? FZR[r] : r).map(fzHex)); };
const FZB = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);
const fzN = s => { const x = Math.sin(s * 12.9898) * 43758.5453; return x - Math.floor(x); };
const fz01 = (a, b, t) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const fzOut = t => 1 - (1 - t) * (1 - t) * (1 - t), fzIn = t => t * t * t, fzIO = t => t * t * (3 - 2 * t), fzMix = (a, b, t) => a + (b - a) * t;
function fzTaller(w, h) {
  const W = Math.ceil(w * 2), H = Math.ceil(h * 2), c = mkCanvas(W, H), cg = c.getContext('2d'), im = cg.createImageData(W, H), D = new Uint32Array(im.data.buffer), m = mkCanvas(W, H), g = m.getContext('2d', { willReadFrequently: true });
  const d = new Float32Array(W * H), z = new Float32Array(W * H);
  const T = { w, h, g,
    // silueta → volumen. o: puff (grosor del bisel en px a 2×), ol (contorno: false = sin él), em (energía: claro en el centro), lit, tex(x, y), a (0-255), di
    part(R, path, o = {}) { const ra = fzRamp(R), n = ra.length - 1; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; const B = o.bb, X0 = B ? Math.max(0, Math.floor(B[0] * 2) - 3) : 0, Y0 = B ? Math.max(0, Math.floor(B[1] * 2) - 3) : 0, X1 = B ? Math.min(W, Math.ceil(B[2] * 2) + 3) : W, Y1 = B ? Math.min(H, Math.ceil(B[3] * 2) + 3) : H, BW = X1 - X0; if (BW < 1 || Y1 - Y0 < 1) return T; g.clearRect(X0, Y0, BW, Y1 - Y0); g.setTransform(2, 0, 0, 2, 0, 0); g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 1; path(g);
      const M = g.getImageData(X0, Y0, BW, Y1 - Y0).data; let x0 = W, x1 = -1, y0 = H, y1 = -1;
      for (let y = Y0, j = 3; y < Y1; y++) for (let x = X0, i = y * W + X0; x < X1; x++, i++, j += 4) if (M[j] > 110) { d[i] = 1e4; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; } else d[i] = 0;
      if (x1 < 0) return T; const at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 0 : d[y * W + x];
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * W + x; if (d[i]) d[i] = Math.min(d[i], at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + 1.41, at(x + 1, y - 1) + 1.41); }
      for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) { const i = y * W + x; if (d[i]) d[i] = Math.min(d[i], at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + 1.41, at(x - 1, y + 1) + 1.41); }
      const pf = o.puff || 7, em = o.em, tex = o.tex, lit = o.lit === undefined ? 0 : o.lit, di = o.di === undefined ? 0.7 : o.di, ol = o.ol !== false && !em, al = o.a === undefined ? 255 : o.a;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * W + x, u = Math.min(1, d[i] / pf); z[i] = d[i] ? pf * Math.sqrt(1 - (1 - u) * (1 - u)) : 0; }
      const zt = (x, y) => x < x0 || y < y0 || x > x1 || y > y1 ? 0 : d[y * W + x] ? z[y * W + x] : 0;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * W + x, q = d[i]; if (!q) continue; if (ol && q <= 1) { T.put(i, typeof o.ol === 'string' ? fzHex(o.ol) : ra[0], al); continue; }
        let v; if (o.fl) v = 0.5 + lit; else if (em) v = Math.pow(Math.min(1, q / pf), em) + lit; else { const nx = zt(x - 1, y) - zt(x + 1, y), ny = zt(x, y - 1) - zt(x, y + 1), L = Math.hypot(nx, ny, 2); v = 0.46 + 0.52 * ((-nx * 0.55 - ny * 0.72 + 2 * 0.42) / L) + lit; v = v * 0.98; }
        if (tex) v += tex(x / 2, y / 2, q); let k = (em ? 0 : 1) + v * (em ? n : n - 1) + FZB[(y & 3) * 4 + (x & 3)] * di; k = k < 0 ? 0 : k > n ? n : Math.round(k); if (!em && k < 1) k = 1; T.put(i, ra[k], al); }
      return T; },
    put(i, col, al) { if (al >= 255) { D[i] = col; return; } const b = D[i], ba = b >>> 24; if (!ba) { D[i] = (col & 0xffffff | al << 24) >>> 0; return; } const f = al / 255, mix = s => Math.round((b >>> s & 255) * (1 - f) + (col >>> s & 255) * f); D[i] = (Math.max(ba, al) << 24 | mix(16) << 16 | mix(8) << 8 | mix(0)) >>> 0; },
    // borra una forma
    cut(path) { const s = D.slice(); T.part('nieve', path, { ol: false }); for (let i = 0; i < D.length; i++) D[i] = d[i] ? 0 : s[i]; return T; },
    // resplandor por fuera del dibujo, en bandas de píxeles
    halo(col, r = 6, a = 130) { const C = fzHex(col), s = new Uint8Array(W * H); for (let i = 0; i < D.length; i++) d[i] = (s[i] = D[i] >>> 24 > 60 ? 1 : 0) ? 0 : 1e4; const at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 1e4 : d[y * W + x];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; d[i] = Math.min(d[i], at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + 1.41, at(x + 1, y - 1) + 1.41); }
      for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const i = y * W + x; d[i] = Math.min(d[i], at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + 1.41, at(x - 1, y + 1) + 1.41); if (!s[i] && d[i] <= r) { const k = Math.ceil((1 - (d[i] - 1) / r) * 4 + FZB[(y & 3) * 4 + (x & 3)] * 0.8) / 4; if (k > 0) T.put(i, C, Math.round(a * Math.min(1, k))); } }
      return T; },
    // atajos: polígono, curva cerrada suave, elipse, trazo que se afina
    poly(R, p, o) { return T.part(R, q => { fzPoly(q, p); q.fill(); }, fzBB(p, 1, o)); },
    blob(R, p, o) { return T.part(R, q => { fzBlob(q, p); q.fill(); }, fzBB(p, 1, o)); },
    el(R, x, y, rx, ry, o = {}) { return T.part(R, q => { q.beginPath(); q.ellipse(x, y, rx, ry, o.rot || 0, 0, 7); q.fill(); }, fzBB([x, y], Math.max(rx, ry) + 1, o)); },
    tap(R, p, w0, w1, o) { return T.part(R, q => fzTap(q, p, w0, w1), fzBB(fzCur(p).flat(), Math.max(w0, w1) + 1, o)); },
    dot(x, y, s, col) { const C = fzHex(col); for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) { const X = Math.round(x * 2) + i, Y = Math.round(y * 2) + j; if (X >= 0 && Y >= 0 && X < W && Y < H) D[Y * W + X] = C; } return T; },
    end() { cg.putImageData(im, 0, 0); return c; } };
  return T;
}
// recuadro que ocupa una pieza: así solo se repasan sus píxeles y no todo el lienzo
const fzBB = (p, m, o) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < p.length; i += 2) { if (p[i] < a) a = p[i]; if (p[i] > c) c = p[i]; if (p[i + 1] < b) b = p[i + 1]; if (p[i + 1] > d) d = p[i + 1]; } return Object.assign({ bb: [a - m, b - m, c + m, d + m] }, o); };
const fzPoly = (g, p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); };
const fzBlob = (g, p) => { const n = p.length / 2, X = i => p[((i % n + n) % n) * 2], Y = i => p[((i % n + n) % n) * 2 + 1]; g.beginPath(); g.moveTo((X(0) + X(1)) / 2, (Y(0) + Y(1)) / 2); for (let i = 1; i <= n; i++) g.quadraticCurveTo(X(i), Y(i), (X(i) + X(i + 1)) / 2, (Y(i) + Y(i + 1)) / 2); g.closePath(); };
// puntos de una curva suave por p (Catmull-Rom)
function fzCur(p, n = 10) { const N = p.length / 2, out = [], P_ = i => { i = Math.max(0, Math.min(N - 1, i)); return [p[i * 2], p[i * 2 + 1]]; }; for (let i = 0; i < N - 1; i++) { const a = P_(i - 1), b = P_(i), c = P_(i + 1), e = P_(i + 2); for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t; out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * t3))); } } out.push(P_(N - 1)); return out; }
function fzTap(g, p, w0, w1) { const c = fzCur(p); for (let i = 0; i < c.length; i++) { const k = i / (c.length - 1), r = Math.max(0.3, w0 + (w1 - w0) * k); g.beginPath(); g.arc(c[i][0], c[i][1], r, 0, 7); g.fill(); if (i) { g.lineWidth = r * 2; g.beginPath(); g.moveTo(c[i - 1][0], c[i - 1][1]); g.lineTo(c[i][0], c[i][1]); g.stroke(); } } }
function fzDef(k, w, h, n, f) { FZ.def[k] = { w, h, n, f }; }
function fzS(k, i = 0) { const A = FZ.def[k]; i = ((i | 0) % A.n + A.n) % A.n; const q = k + i; let c = FZ.spr.get(q); if (c) return c; const t0 = performance.now(); if (FZ.dr && FZ.ft > 7) { FZ.warm.unshift([k, i]); return null; } const T = fzTaller(A.w, A.h); A.f(T, i, i / A.n); c = T.end(); FZ.spr.set(q, c); FZ.ft += performance.now() - t0; return c; }
// dibuja en px del juego, centrado; o: s (escala), sx, sy, a (alfa), r (giro), fx (espejo), ax/ay (ancla 0-1)
function fzD(k, i, x, y, o = {}) { const a = o.a === undefined ? 1 : o.a; if (a <= 0.01) return; const c = fzS(k, i); if (!c) return; const s = o.s === undefined ? 1 : o.s, w = c.width / 2 * s * (o.sx === undefined ? 1 : o.sx), h = c.height / 2 * s * (o.sy === undefined ? 1 : o.sy), ax = o.ax === undefined ? 0.5 : o.ax, ay = o.ay === undefined ? 0.5 : o.ay;
  if (w < 0.5 && w > -0.5 || h < 0.5) return; ctx.globalAlpha = a > 1 ? 1 : a; if (o.r || o.fx || o.fy) { ctx.save(); ctx.translate(Math.round(x * 2) / 2, Math.round(y * 2) / 2); if (o.r) ctx.rotate(o.r); if (o.fx) ctx.scale(-1, 1); if (o.fy) ctx.scale(1, -1); ctx.drawImage(c, -w * ax, -h * ay, w, h); ctx.restore(); } else ctx.drawImage(c, Math.round((x - w * ax) * 2) / 2, Math.round((y - h * ay) * 2) / 2, w, h); ctx.globalAlpha = 1; }
// lo mismo, pero saliendo del suelo: solo se ve la parte de arriba (u de 0 a 1), con la base en (x, y)
function fzUp(k, i, x, y, u, o = {}) { u = Math.max(0, Math.min(1, u)); if (u < 0.03) return; const c = fzS(k, i); if (!c) return; const s = o.s || 1, w = c.width / 2 * s, h = c.height / 2 * s, H = Math.max(1, Math.round(c.height * u)); ctx.globalAlpha = o.a === undefined ? 1 : Math.max(0, Math.min(1, o.a)); if (o.fx) { ctx.save(); ctx.translate(Math.round(x), 0); ctx.scale(-1, 1); ctx.drawImage(c, 0, 0, c.width, H, -w / 2, Math.round((y - h * u) * 2) / 2, w, h * u); ctx.restore(); } else ctx.drawImage(c, 0, 0, c.width, H, Math.round((x - w / 2) * 2) / 2, Math.round((y - h * u) * 2) / 2, w, h * u); ctx.globalAlpha = 1; }
// trozos que saltan en arco desde (x, y): siempre los mismos para la misma semilla (no gastan partículas del juego)
function fzJump(k, x, y, t, o) { const n = OPT.on ? o.n >> 1 : o.n, D = o.d || 0.6, A = FZ.def[k].n; if (t < 0 || t > D * 1.25) return; for (let j = 0; j < n; j++) { const q = t / (D * (0.7 + fzN(j + (o.q || 0)) * 0.5)); if (q > 1) continue; const a = j * 2.4 + (o.q || 0), sp = (0.35 + fzN(j * 3 + 1) * 0.75) * o.r, up = (0.5 + fzN(j * 7 + 2) * 0.7) * (o.up || 40); fzD(k, j % A, x + Math.cos(a) * sp * (0.25 + 0.75 * q), y + Math.sin(a) * sp * 0.6 * (0.25 + 0.75 * q) - 4 * up * q * (1 - q), { s: (o.s || 1) * (1 - q * 0.35), a: q > 0.75 ? (1 - q) * 4 : 1, r: o.gira ? q * 7 * (j & 1 ? 1 : -1) : 0 }); } }
// n dibujos repartidos por el borde del área que de verdad pega (elipse r × 0,77 r); half: -1 atrás, 1 delante
function fzRing(k, x, y, r, n, f, half) { for (let j = 0; j < n; j++) { const a = (j + 0.5) / n * 6.283, s = Math.sin(a); if (half && (s < 0 ? -1 : 1) !== half) continue; f(x + Math.cos(a) * r, y + s * r * 0.77, a, j, k); } }
// luna (tajo): radio r, grosor w, de a0 a a1 (la punta afilada al principio, gruesa hacia el final)
const fzLuna = (T, R, x, y, r, w, a0, a1, o = {}) => T.part(R, g => { const e = o.e || 1.6, q = o.q || 1, A = []; for (let j = 0; j <= 44; j++) { const u = j / 44; A.push([w * Math.sin(Math.pow(u, e) * (o.k || 3.06) + 0.04), a0 + (a1 - a0) * u]); } g.beginPath(); for (const [z, a] of A) g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * q); for (const [z, a] of A.reverse()) g.lineTo(x + Math.cos(a) * (r - z), y + Math.sin(a) * (r - z) * q); g.fill(); }, o);
// dibujo visto desde arriba que gira acostado sobre el suelo
function fzGiro(k, i, x, y, a, o = {}) { const c = fzS(k, i); if (!c) return; const s = (o.s || 1) / 2, al = o.a === undefined ? 1 : o.a; if (al <= 0.01) return; ctx.save(); ctx.globalAlpha = al > 1 ? 1 : al; ctx.translate(Math.round(x), Math.round(y)); ctx.scale(1, 0.77); ctx.rotate(a); if (o.fy) ctx.scale(1, -1); ctx.drawImage(c, -c.width * s * (o.ax === undefined ? 0.5 : o.ax), -c.height * s / 2, c.width * s, c.height * s); ctx.restore(); ctx.globalAlpha = 1; }
