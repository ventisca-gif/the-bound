// Muestra (no está en el juego): gigante rojo de cuatro brazos (Ben 10), estilo The Bound: formas dibujadas a 2× con luz arriba a la izquierda.
// SOLO para el APK de amigos (franquicia). cbCuadro(vista, anim, f) → lienzo del cuerpo; cbEfecto(vista, anim, f) → lienzo del efecto, en capa aparte.
const CBW = 300, CBH = 224, CBX = 150, CBY = 204;
const cRO = ['#4e0612', '#8a0f20', '#c01c30', '#e2404c', '#ff8a86'], cRL = ['#38040e', '#660a18', '#921424', '#b02836', '#cc5058'], cBL = ['#8288a0', '#b4bacb', '#e2e6ee', '#ffffff'], cNE = ['#07070c', '#14141c', '#262632', '#454759'], cGR = ['#363846', '#5a5e70', '#888da2', '#b6bace'];
const CB_N = { idle: 8, walk: 8, golpes: 12, palmada: 12 };
function cbPluma(g) {
  const T = Math.PI * 2, X = x => CBX + x, Y = y => CBY + y;
  const el = (x, y, rx, ry, c, a) => { g.fillStyle = c; g.beginPath(); g.ellipse(X(x), Y(y), Math.max(.4, rx), Math.max(.4, ry), a || 0, 0, T); g.fill(); };
  const poly = (p, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](X(p[i]), Y(p[i + 1])); g.closePath(); g.fill(); };
  const lin = (p, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](X(p[i]), Y(p[i + 1])); g.stroke(); };
  // contorno curvo cerrado que pasa por los puntos
  const ruta = p => { const n = p.length / 2, q = i => [X(p[((i + n) % n) * 2]), Y(p[((i + n) % n) * 2 + 1])], R = new Path2D(); R.moveTo(...q(0)); for (let i = 0; i < n; i++) { const a = q(i - 1), b = q(i), c = q(i + 1), d = q(i + 2); R.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); } R.closePath(); return R; };
  // rellena una forma y pinta dentro (sin salirse)
  const masa = (p, base, dentro) => { const R = ruta(p); g.fillStyle = base; g.fill(R); if (dentro) { g.save(); g.clip(R); dentro(); g.restore(); } };
  // miembro con músculo: anchos a lo largo, sombra por la derecha/abajo y luz por la izquierda/arriba
  const miembro = (x0, y0, x1, y1, W, C, dentro) => {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy, ny = ux, n = W.length;
    const f = (k, ox, oy) => { const p = []; for (let i = 0; i < n; i++) { const t = i / (n - 1); p.push(x0 + ux * L * t + nx * W[i] * k + ox, y0 + uy * L * t + ny * W[i] * k + oy); } p.push(x1 + ux * W[n - 1] * .7 * k + ox, y1 + uy * W[n - 1] * .7 * k + oy); for (let i = n - 1; i >= 0; i--) { const t = i / (n - 1); p.push(x0 + ux * L * t - nx * W[i] * k + ox, y0 + uy * L * t - ny * W[i] * k + oy); } p.push(x0 - ux * W[0] * .7 * k + ox, y0 - uy * W[0] * .7 * k + oy); return p; };
    const m = Math.max(...W); masa(f(1, 0, 0), C[0], () => { g.fillStyle = C[1]; g.fill(ruta(f(.94, -m * .12, -m * .1))); g.fillStyle = C[2]; g.fill(ruta(f(.7, -m * .24, -m * .16))); g.fillStyle = C[3]; g.fill(ruta(f(.24, -m * .46, -m * .2))); dentro && dentro({ ux, uy, nx, ny, L, en: (t, o) => [x0 + ux * L * t + nx * o, y0 + uy * L * t + ny * o] }); });
  };
  return { el, poly, lin, ruta, masa, miembro, X, Y };
}
// codo por geometría: hombro, mano y largos
function cbCodo(x0, y0, x1, y1, a, b, lado) { const dx = x1 - x0, dy = y1 - y0, D = Math.min(Math.hypot(dx, dy) || 1, a + b - .5), k = Math.hypot(dx, dy) || 1, t = (a * a - b * b + D * D) / (2 * D), h = Math.sqrt(Math.max(0, a * a - t * t)); return [x0 + dx / k * t - dy / k * h * lado, y0 + dy / k * t + dx / k * h * lado]; }
const cbSuave = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// posición de las 4 manos: [arriba izq, arriba der, abajo izq, abajo der] en frente/espalda; en perfil [arriba cerca, arriba lejos, abajo cerca, abajo lejos]
function cbPose(d, a, f) {
  const n = CB_N[a], T = Math.PI * 2, t = f / n * T, s = d === 'left', P = { st: 0, l0: 0, l1: 0, bob: 0, inc: 0, puno: [0, 0, 0, 0], ad: [0, 0, 0, 0] };
  P.m = s ? [[3, -60], [-13, -63], [-12, -47], [-25, -53]] : [[-57, -61], [57, -61], [-38, -48], [38, -48]];
  if (a === 'idle') { P.bob = Math.sin(t) * 1.4; P.m.forEach((m, i) => { m[1] -= Math.sin(t - .6) * (i < 2 ? 1.6 : 1.1); if (!s) m[0] += (i % 2 ? 1 : -1) * Math.sin(t) * .8; }); }
  if (a === 'walk') { P.st = Math.sin(t); P.l0 = Math.max(0, Math.cos(t)); P.l1 = Math.max(0, -Math.cos(t)); P.bob = Math.abs(Math.cos(t)) * 2.6;
    P.m.forEach((m, i) => { const k = (i % 2 ? -1 : 1) * (i < 2 ? 1 : -1), v = Math.sin(t - .25) * k; if (s) { m[0] += v * (i < 2 ? 15 : 11); m[1] -= Math.abs(v) * 4; } else { m[1] -= v * 5; m[0] -= (i % 2 ? 1 : -1) * Math.abs(v) * 2; } }); }
  if (a === 'golpes') { // cada puño golpea en su turno: arriba, abajo, arriba, abajo
    const orden = s ? [0, 3, 1, 2] : [0, 3, 1, 2]; P.inc = 1; P.st = .5; P.bob = -3 + Math.sin(t * 2) * 1;
    const guardia = s ? [[-24, -106], [-30, -110], [-26, -80], [-32, -84]] : d === 'up' ? [[-38, -112], [38, -112], [-32, -86], [32, -86]] : [[-34, -104], [34, -104], [-26, -80], [26, -80]];
    const fuera = s ? [[-66, -118], [-64, -114], [-58, -88], [-60, -92]] : d === 'up' ? [[-16, -160], [16, -160], [-13, -140], [13, -140]] : [[-18, -84], [18, -84], [-13, -66], [13, -66]];
    orden.forEach((i, o) => { const q = (f - o * 3 + 12) % 12, e = q === 0 ? .75 : q === 1 ? 1 : q === 2 ? .45 : 0, c = q === 11 ? .3 : 0; P.m[i] = [guardia[i][0] + (fuera[i][0] - guardia[i][0]) * e + (s ? 8 : 0) * c, guardia[i][1] + (fuera[i][1] - guardia[i][1]) * e]; P.puno[i] = 1; P.ad[i] = e; }); }
  if (a === 'palmada') { const c = cbSuave(0, 4, f) * (f < 5 ? 1 : 0), g = f >= 5 ? 1 - cbSuave(8, 12, f) : 0, r = 1 - Math.max(c, g); P.inc = c * -.8 + g * 1.2; P.st = g * .7 - c * .3; P.bob = c * 3 - g * 4;
    const ab = s ? [[40, -112], [30, -118], [32, -82], [24, -88]] : [[-84, -136], [84, -136], [-70, -96], [70, -96]], ju = s ? [[-56, -118], [-58, -119], [-52, -84], [-54, -85]] : d === 'up' ? [[-6, -158], [6, -158], [-6, -136], [6, -136]] : [[-8, -100], [8, -100], [-7, -74], [7, -74]];
    P.m = P.m.map((m, i) => [m[0] * r + ab[i][0] * c + ju[i][0] * g, m[1] * r + ab[i][1] * c + ju[i][1] * g]); P.ad = [g, g, g, g]; P.puno = P.puno.map(() => (c > .3 || g > .3 ? 2 : 0)); }
  return P;
}
function cbDibuja(g, d, a, f) {
  const { el, poly, lin, ruta, masa, miembro } = cbPluma(g), s = d === 'left', up = d === 'up', P = cbPose(d, a, f), b = -P.bob, inc = P.inc, HY = -70 + b * .6, SY = -128 + b + inc * 2, IX = s ? -inc * 7 : 0;
  // ---------- piernas: pantalón negro con franja gris y pie rojo de dos dedos ----------
  const pie = (x, y, k, C) => { if (s) { masa([x + 9, y + 1, x + 7, y - 9, x - 4, y - 10, x - 14, y - 3, x - 21, y + 3, x - 18, y + 7, x, y + 7, x + 9, y + 6], C[0], () => { el(x - 5, y - .5, 15, 6.4, C[1], .2); el(x - 6, y - 1.5, 13, 5, C[2], .25); el(x - 7, y - 3, 7, 2.4, C[3], .3); lin([x - 20, y + 2, x - 8, y + 1.5], 1.6, C[0]); }); }
    else if (up) { masa([x - 9, y + 6, x - 8, y - 6, x, y - 11, x + 8, y - 6, x + 9, y + 6, x, y + 8], C[0], () => { el(x - 2, y - 1, 7, 7, C[2]); el(x - 4, y - 3, 3, 3, C[3]); }); }
    else for (const q of [-1, 1]) masa([x + q * 1, y - 10, x + q * 7, y - 8, x + q * 11.5, y + 2, x + q * 9, y + 8, x + q * 2, y + 8, x + q * .4, y], C[0], () => { el(x + q * 5.4 - 1, y, 4.6, 7.4, C[2]); el(x + q * 5 - 2, y + 1, 2, 3.4, C[3]); }); };
  const pierna = (k, lejos) => { const st = P.st * k, li = k < 0 ? P.l0 : P.l1, C = lejos ? cRL : cRO; let x0, xk, yk, x1, y1; if (s) { x0 = 1 + IX * .3; x1 = 3 - st * 17; y1 = -14 - li * 9; xk = (x0 + x1) / 2 - 5 - li * 5; yk = -41 + b * .3 - li * 4; } else { x0 = k * 9.5; xk = k * (14.5 + inc * 2); x1 = k * (16 + inc * 3); y1 = -14 - li * 9 + (inc ? P.st * k * 2 : 0); yk = -42 + b * .3 - li * 6; }
    pie(x1, y1 + 6, k, C); const N = lejos ? [cNE[0], cNE[0], cNE[1], cNE[2]] : cNE;
    miembro(xk, yk, x1, y1, [8.6, 9.6, 8, 6.6], N, q => { const o = s ? 5 : -k * 6; lin([...q.en(.05, o), ...q.en(.5, o * 1.15), ...q.en(1, o * .8)], 3.4, lejos ? cGR[0] : cGR[1]); });
    miembro(x0, HY + 2, xk, yk, [11, 12.4, 11, 9], N, q => { const o = s ? 7 : -k * 8.6; lin([...q.en(0, o), ...q.en(.5, o * 1.1), ...q.en(1, o * .8)], 3.6, lejos ? cGR[0] : cGR[1]); });
    lin(s ? [xk - 6, yk + 1, xk - 1, yk + 4] : [xk - 5, yk + 2, xk, yk + 4.4, xk + 5, yk + 2], 1.4, cNE[3]); };
  // ---------- manos: guante negro con ribete gris, nudillos y dedos rojos ----------
  const mano = (x, y, ang, modo, C, k, z) => { g.save(); g.translate(CBX + x, CBY + y); g.rotate(ang); g.scale(z, z); g.translate(-CBX, -CBY);
    if (modo === 1) { masa([-8, -5, 0, -8, 8, -5, 9.5, 3, 7, 9, -7, 9, -9.5, 3], C[0], () => { el(-1, 1, 8, 7, C[1]); el(-2, 0, 6, 4.6, C[2]); }); poly([-8.6, -7, 8.6, -7, 9, 0, -9, 0], cNE[1]); lin([-8, -.4, 8, -.4], 2, cGR[1]); for (const q of [-4.6, 0, 4.6]) { el(q, 4.2, 2.6, 3.6, C[0]); el(q - .4, 3.6, 2, 2.8, C[2]); el(q - .8, 2.6, .9, 1, C[4]); } }
    else if (modo === 2) { for (const q of [-5.6, -.4, 4.8]) { lin([q * .8, 0, q, 12], 5.4, C[0]); lin([q * .8 - .5, 1, q - .5, 11], 3.4, C[2]); } lin([k * -6, -2, k * -10.5, 4], 5, C[0]); lin([k * -6, -2, k * -10, 3.4], 3, C[2]); masa([-7.5, -7, 0, -8.5, 7.5, -7, 8, 3, 0, 5, -8, 3], cNE[1], () => { el(-3, -2, 5, 4, cNE[2]); lin([-8, 2, 8, 2], 2, cGR[1]); }); }
    else { for (const [q, l] of [[-4.6, 9], [0, 11], [4.4, 9.4]]) { lin([q, 1, q + k * -1.2, l], 5.2, C[0]); lin([q - .4, 1, q + k * -1.2 - .5, l - .6], 3.2, C[2]); } lin([k * -6.4, -3, k * -9, 5], 4.8, C[0]); lin([k * -6.4, -3, k * -8.8, 4.2], 2.8, C[2]); masa([-7.4, -8, 0, -9, 7.4, -8, 7.6, 1, 0, 4, -7.6, 1], cNE[1], () => { el(-3, -4, 5, 4, cNE[2]); lin([-7.6, .6, 0, 3, 7.6, .6], 2, cGR[1]); }); lin([-6.6, -8, 6.6, -8], 2.4, cGR[2]); }
    g.restore(); };
  // ---------- brazo: i 0-1 arriba (manga blanca con puño negro), 2-3 abajo (todo rojo) ----------
  const brazo = i => { const arr = i < 2, k = s ? 1 : i % 2 ? 1 : -1, lejos = s && i % 2 === 1, C = lejos ? cRL : cRO, [hx0, hy0] = P.m[i], ad = P.ad[i];
    const S = s ? (arr ? [IX + (lejos ? -7 : 4), SY + 6] : [IX * .8 + (lejos ? -9 : 0), SY + 31]) : (arr ? [k * 40, SY + 5] : [k * 23, SY + 31]);
    const hx = hx0 + (s ? IX * .6 : 0), hy = hy0 + b * (arr ? .8 : .6), la = arr ? 34 : 28, lb = arr ? 36 : 31, abre = !s && !up && ad > .1, [ex, ey] = cbCodo(S[0], S[1], hx, hy, la, lb, s ? -1 : k * (P.puno[i] && !up ? -1 : -1)), w = arr ? 14 : 11.5;
    const z = 1 + (abre ? ad * .34 : 0), an = P.puno[i] === 2 && ad > .5 && !s ? k * -2.75 : Math.atan2(hy - ey, hx - ex) - Math.PI / 2;
    // púas del antebrazo, por fuera
    const pu = () => { const L = Math.hypot(hx - ex, hy - ey) || 1, ux = (hx - ex) / L, uy = (hy - ey) / L, o = s ? -1 : -k, nx = -uy * o, ny = ux * o; for (const [t, l] of arr ? [[.08, 9], [.3, 10], [.54, 7]] : [[.14, 7.4], [.42, 7]]) { const bx = ex + ux * L * t, by = ey + uy * L * t, q = w * .78; poly([bx + nx * q * .5 - ux * 5, by + ny * q * .5 - uy * 5, bx + nx * (q + l) - ux * 8, by + ny * (q + l) - uy * 8, bx + nx * q * .5 + ux * 5, by + ny * q * .5 + uy * 5], C[1]); poly([bx + nx * q * .5 - ux * 3.6, by + ny * q * .5 - uy * 3.6, bx + nx * (q + l * .7) - ux * 6.4, by + ny * (q + l * .7) - uy * 6.4, bx + nx * q * .5 + ux * 1, by + ny * q * .5 + uy * 1], C[3]); } };
    const ante = () => { pu(); miembro(ex, ey, hx - (hx - ex) * .12, hy - (hy - ey) * .12, [w * .86, w * 1.06, w * .84, w * .56].map(v => v * (1 + (z - 1) * .5)), C, q => { lin([...q.en(.12, w * .1), ...q.en(.5, w * .34), ...q.en(.8, w * .16)], 1.5, C[0]); }); };
    const alto = () => arr ? miembro(S[0], S[1], ex, ey, [15, 15.6, 14, 11.6], lejos ? ['#6a7088', '#8f96aa', '#b4bacb', '#d4d9e2'] : cBL, q => { lin([...q.en(.8, -20), ...q.en(.8, 20)], 9, cNE[1]); lin([...q.en(.68, -20), ...q.en(.68, 20)], 1.4, cGR[1]); if (s) lin([...q.en(-.5, 2), ...q.en(.06, 2)], 15, cNE[1]); else { lin([...q.en(-.6, -k * 9), ...q.en(.02, -k * 12), ...q.en(.3, -k * 15)], 12, cNE[1]); if (ey > S[1] + 12) poly([S[0] - 30, S[1] - 30, S[0] + 30, S[1] - 30, S[0] + 30, S[1] - 7, S[0] - 30, S[1] - 7], cNE[1]); } })
      : miembro(S[0], S[1], ex, ey, [11, 12.4, 11, 9.4], C, q => { lin([...q.en(.2, w * .3), ...q.en(.6, w * .52), ...q.en(.92, w * .2)], 1.5, C[0]); });
    alto(); ante(); mano(hx, hy, an, P.puno[i], C, s ? 1 : k, (arr ? 1.08 : .96) * z);
    // aparato del hombro izquierdo
    if (arr && (s ? !lejos : up ? k < 0 : k > 0)) { const [x, y] = s ? [S[0] + 1, S[1] + 6] : [S[0] + k * 10, S[1] + 8]; el(x, y, s ? 7.6 : 5.4, 7.6, cNE[0]); el(x - .4, y - .4, s ? 6.2 : 4.2, 6.2, cGR[1]); el(x - .8, y - .8, s ? 4.8 : 3, 4.8, cNE[1]); poly([x - (s ? 3.4 : 2), y - 3.6, x + (s ? 3.4 : 2), y - 3.6, x, y - .2, x + (s ? 3.4 : 2), y + 3.4, x - (s ? 3.4 : 2), y + 3.4, x, y - .2], '#6ae24a'); el(x - (s ? 1 : .6), y - 2.6, 1, .8, '#e0ffd0'); } };
  // ---------- torso ----------
  const torso = () => { const y = SY, h = HY;
    if (s) { masa([IX + 4, y - 11, IX + 16, y - 6, IX + 21, y + 8, IX * .8 + 18, y + 28, IX * .4 + 13, h + 2, 11, h + 9, -9, h + 9, IX * .4 - 12, h, IX * .8 - 16, y + 36, IX - 24, y + 20, IX - 23, y + 5, IX - 13, y - 8], cBL[0], () => { masa([IX + 0, y - 11, IX + 12, y - 4, IX + 14, y + 16, IX * .5 + 8, h + 8, -10, h + 8, IX * .4 - 14, h - 6, IX - 25, y + 22, IX - 24, y + 4], cBL[2]); el(IX - 13, y + 11, 9, 9, cBL[3]); lin([IX - 24, y + 25, IX - 12, y + 27, IX - 3, y + 22], 1.8, cBL[0]); for (const q of [0, 1]) lin([IX * .6 - 14, y + 36 + q * 9, IX * .6 - 5, y + 37 + q * 9], 1.4, cBL[1]);
        lin([IX - 24, y + 2, IX - 26, y + 18, IX * .8 - 18, y + 38, IX * .4 - 14, h + 9], 7, cNE[1]); lin([IX + 18, y - 6, IX + 23, y + 8, IX * .8 + 20, y + 28, IX * .4 + 14, h + 9], 7, cNE[1]); poly([IX - 26, y - 14, IX + 24, y - 14, IX + 22, y - 1, IX + 10, y - 3, IX - 10, y - 2, IX - 26, y + 2], cNE[1]); }); }
    else { const L = [7, y - 14, 20, y - 12, 38, y - 6, 45, y + 6, 37, y + 21, 31, y + 34, 22, h - 6, 19, h + 7], p = [...L]; for (let i = L.length - 2; i >= 0; i -= 2) p.push(-L[i], L[i + 1]);
      masa(p, cBL[0], () => { masa(p.map((v, i) => i % 2 ? v - 1 : v * .93 - 2), cBL[1]); masa(p.map((v, i) => i % 2 ? v - 2 : v * .84 - 4), cBL[2]);
        if (up) { for (const k of [-1, 1]) { lin([k * 9, y + 6, k * 14, y + 20, k * 10, y + 34], 2, cBL[1]); lin([k * 34, y + 14, k * 22, y + 26, k * 17, h - 4], 2, cBL[1]); el(k * 21 - 2, y + 9, 9, 8, cBL[3]); } }
        else { for (const k of [-1, 1]) { el(k * 18 - 2, y + 9, 14, 11, cBL[3]); lin([k * 5, y + 23.4, k * 17, y + 25, k * 30, y + 20, k * 34, y + 13], 2, cBL[0]); for (const q of [0, 1]) lin([k * 8, y + 35 + q * 10, k * 15, y + 34 + q * 10], 1.4, cBL[1]); lin([k * 27, y + 31, k * 20, y + 45], 1.6, cBL[1]); } }
        poly([-46, y - 16, 46, y - 16, 46, y - 2, 26, y - 3.6, 13, y - 1, 6, y + 4, 6, h + 10, -6, h + 10, -6, y + 4, -13, y - 1, -26, y - 3.6, -46, y - 2], cNE[1]); poly([-4, y + 2, -1, y + 2, -1, h + 9, -4, h + 9], cNE[2]); lin([-30, y - 7.6, -14, y - 9], 2.4, cNE[2]); if (!up) lin([-6, y + 23, 6, y + 23], 1.4, cNE[3]); }); }
    // cintura: el pantalón entra bajo la camiseta
    if (s) { lin([-12 + IX * .3, h + 8, 12 + IX * .3, h + 8], 3, cNE[0]); } else lin([-18.5, h + 7, 0, h + 9, 18.5, h + 7], 3, cNE[0]); };
  // ---------- cabeza: pequeña, hundida entre los hombros, franja negra y cuatro ojos ----------
  const cabeza = () => { const x = s ? IX * 1.25 - 9 : 0, y = SY - 19 + inc * 2; if (s) masa([x + 14, y + 16, x + 12, y + 2, x - 6, y + 8, x - 11, y + 17, x, y + 21], cNE[1]); else masa([-15, y + 14, -11, y + 5, 11, y + 5, 15, y + 14, 0, y + 20], cNE[1], () => lin([-12, y + 9, -5, y + 16], 1.6, cNE[3]));
    if (s) { masa([x + 11, y + 1, x + 9, y - 9, x, y - 15, x - 9, y - 11, x - 12, y - 3, x - 14.5, y + 3, x - 12, y + 6, x - 12.5, y + 11, x - 6, y + 14.5, x + 5, y + 12, x + 10, y + 8], cRO[0], () => { el(x - 1, y - 1, 11.5, 13, cRO[1]); el(x - 3, y - 3, 9, 10.5, cRO[2]); el(x - 1, y - 9, 4.4, 3, cRO[3]); lin([x + 6, y - 13, x - 3, y - 15, x - 10, y - 11, x - 13, y - 2.4], 5.4, cNE[1]); poly([x - 12, y + 7, x - 4, y + 7.6, x - 4, y + 9, x - 12, y + 9], cRO[0]); lin([x - 11, y + 12, x - 5, y + 13], 2, cRO[3]); });
      for (const [ox, oy, q] of [[-7.4, -.6, 1], [-4.4, -5.4, .72]]) { poly([x + ox - 4 * q, y + oy + 1.6 * q, x + ox + 4.6 * q, y + oy - 3.4 * q, x + ox + 3.4 * q, y + oy + 2.6 * q, x + ox - 2 * q, y + oy + 3.4 * q], cNE[0]); poly([x + ox - 2.8 * q, y + oy + 1.6 * q, x + ox + 3.4 * q, y + oy - 2 * q, x + ox + 2.4 * q, y + oy + 1.8 * q, x + ox - 1.6 * q, y + oy + 2.4 * q], '#ffd42e'); } }
    else { masa([0, y - 16, 8, y - 13.5, 12, y - 5, 12.4, y + 4, 10.5, y + 11, 5, y + 15, -5, y + 15, -10.5, y + 11, -12.4, y + 4, -12, y - 5, -8, y - 13.5], cRO[0], () => { el(-1, y - 1, 11.4, 14.6, cRO[1]); el(-2, y - 2, 9.6, 12.4, cRO[2]); el(-6.4, y - 8, 2.6, 4, cRO[3]); if (up) { poly([-4.4, y - 18, 4.4, y - 18, 5.4, y + 18, -5.4, y + 18], cNE[1]); poly([-3, y - 15, -1, y - 15, -1.4, y + 14, -3.4, y + 14], cNE[2]); } else { poly([-3.6, y - 18, 3.6, y - 18, 3, y + 1, 0, y + 3.4, -3, y + 1], cNE[1]); poly([-2.4, y - 14, -.6, y - 14, -.8, y - 1, -2, y - 1], cNE[2]); el(0, y + 12, 5, 2.2, cRO[3]); lin([-6.4, y + 8.6, -3, y + 7.6, 3, y + 7.6, 6.4, y + 8.6], 2, cRO[0]); el(-1.4, y + 4.8, .9, .7, cRO[0]); el(1.4, y + 4.8, .9, .7, cRO[0]); } });
      if (!up) for (const k of [-1, 1]) for (const [ox, oy, q] of [[6.4, .8, 1], [6.8, -5, .74]]) { poly([k * (ox - 4 * q), y + oy + 2 * q, k * (ox + 4.4 * q), y + oy - 3 * q, k * (ox + 4 * q), y + oy + 2 * q, k * (ox - 1 * q), y + oy + 3.4 * q], cNE[0]); poly([k * (ox - 2.8 * q), y + oy + 1.8 * q, k * (ox + 3.4 * q), y + oy - 1.8 * q, k * (ox + 3 * q), y + oy + 1.4 * q, k * (ox - .8 * q), y + oy + 2.4 * q], '#ffd42e'); el(k * (ox + .6), y + oy, .9 * q, .8 * q, '#fffbd0'); } } };
  // ---------- orden de capas ----------
  if (s) { brazo(1); brazo(3); pierna(-1, true); pierna(1); torso(); cabeza(); brazo(2); brazo(0); }
  else if (up) { [0, 1, 2, 3].filter(i => P.ad[i] > .1).forEach(brazo); cabeza(); pierna(-1); pierna(1); [2, 3].filter(i => P.ad[i] <= .1).forEach(brazo); torso(); [0, 1].filter(i => P.ad[i] <= .1).forEach(brazo); }
  else { pierna(-1); pierna(1); [2, 3].filter(i => P.ad[i] <= .1 && !P.puno[i]).forEach(brazo); torso(); cabeza(); [2, 3].filter(i => P.ad[i] <= .1 && P.puno[i]).forEach(brazo); [0, 1].filter(i => P.ad[i] <= .1).forEach(brazo); [2, 3, 0, 1].filter(i => P.ad[i] > .1).forEach(brazo); }
}
function cbLienzo() { const c = document.createElement('canvas'); c.width = CBW; c.height = CBH; return c; }
function cbCuadro(d, a, f) { const A = cbLienzo(), g = A.getContext('2d', { willReadFrequently: true }), M = d === 'right'; if (M) { g.translate(CBW, 0); g.scale(-1, 1); } cbDibuja(g, M ? 'left' : d, a, f); g.setTransform(1, 0, 0, 1, 0, 0);
  const I = g.getImageData(0, 0, CBW, CBH), D = I.data, S = new Uint8Array(CBW * CBH); for (let i = 0; i < S.length; i++) { S[i] = D[i * 4 + 3] > 110 ? 1 : 0; D[i * 4 + 3] = S[i] ? 255 : 0; }
  for (let y = 1; y < CBH - 1; y++) for (let x = 1; x < CBW - 1; x++) { const i = y * CBW + x; if (!S[i] && (S[i - 1] || S[i + 1] || S[i - CBW] || S[i + CBW])) { D[i * 4] = 18; D[i * 4 + 1] = 10; D[i * 4 + 2] = 18; D[i * 4 + 3] = 255; } } g.putImageData(I, 0, 0); return A; }

// ---------- efectos (capa aparte): puñetazos con estela e impacto, y palmada con onda de choque ----------
const cbEst = (p, x, y, R, r0, n, c, a0) => { const q = []; for (let i = 0; i < n * 2; i++) { const a = (a0 || 0) + i * Math.PI / n, R1 = i % 2 ? r0 : R * (i % 4 ? .72 : 1); q.push(x + Math.cos(a) * R1, y + Math.sin(a) * R1); } p.poly(q, c); };
function cbEfecto(d, a, f) { const A = cbLienzo(), g = A.getContext('2d', { willReadFrequently: true }), M = d === 'right'; if (M) { g.translate(CBW, 0); g.scale(-1, 1); d = 'left'; } const p = cbPluma(g), s = d === 'left', up = d === 'up', P = cbPose(d, a, f);
  const AM = ['#7a1c08', '#e0641a', '#ffc23a', '#fff6c0'];
  if (a === 'golpes') P.ad.forEach((e, i) => { if (e < .4) return; const [x, y] = P.m[i], k = i % 2 ? 1 : -1, dx = s ? -1 : k * -.25, dy = s ? 0 : up ? -1 : 1, X = x + dx * 15 + (s ? -7 : 0), Y = y + dy * 13 + 3;
    if (e > .6) { for (const o of [-9, 0, 9]) { const nx = -dy, ny = dx, L = o ? 26 : 38; p.poly([X + nx * o - dx * 8 + nx * 2, Y + ny * o - dy * 8 + ny * 2, X + nx * o - dx * L, Y + ny * o - dy * L, X + nx * o - dx * 8 - nx * 2, Y + ny * o - dy * 8 - ny * 2], AM[2]); }
      const R = e > .9 ? 23 : 15; cbEst(p, X, Y, R + 3, R * .5, 8, AM[0], i); cbEst(p, X, Y, R, R * .42, 8, AM[1], i); cbEst(p, X, Y, R * .72, R * .34, 8, AM[2], i); cbEst(p, X, Y, R * .4, R * .2, 8, AM[3], i); }
    else for (let q = 0; q < 6; q++) { const an = q * 1.05 + i; p.poly([X + Math.cos(an) * 12, Y + Math.sin(an) * 12, X + Math.cos(an + .16) * 19, Y + Math.sin(an + .16) * 19, X + Math.cos(an) * 25, Y + Math.sin(an) * 25, X + Math.cos(an - .16) * 19, Y + Math.sin(an - .16) * 19], AM[q % 2 ? 1 : 2]); } });
  if (a === 'palmada' && f >= 5) { const k = f - 5, cx = s ? -66 : 0, cy = s ? -98 : up ? -160 : -84, V = ['#2c4a78', '#6fb0e8', '#c4e8ff', '#ffffff'], dir = s ? Math.PI : up ? -Math.PI / 2 : Math.PI / 2;
    if (k < 2) { const R = k ? 20 : 30; cbEst(p, cx, cy, R + 3, R * .4, 10, V[0], .3); cbEst(p, cx, cy, R, R * .36, 10, V[1], .3); cbEst(p, cx, cy, R * .66, R * .3, 10, V[3], .3); }
    // tres frentes de aire en abanico, cada uno más ancho y más fino
    for (let o = 0; o < 3; o++) { const e = k * 17 - o * 15 + 10; if (e < 8 || e > 104) continue; const an = .62 + e * .004, gr = Math.max(2, 9 - e * .07), trozos = 9; for (const [w, c] of [[gr + 3, V[0]], [gr, V[1]], [gr * .45, V[3]]]) for (let q = 0; q < trozos; q++) { if ((q * 5 + o + k) % 7 === 0 && e > 34) continue; const a0 = dir - an + q * 2 * an / trozos, a1 = a0 + 2 * an / trozos * .92, G = u => w * (1 - Math.abs((u - dir) / an) * .7), pt = [], n = 4; for (let i = 0; i <= n; i++) { const u = a0 + (a1 - a0) * i / n; pt.push(cx + Math.cos(u) * (e + G(u) / 2), cy + Math.sin(u) * (e + G(u) / 2)); } for (let i = n; i >= 0; i--) { const u = a0 + (a1 - a0) * i / n; pt.push(cx + Math.cos(u) * (e - G(u) / 2), cy + Math.sin(u) * (e - G(u) / 2)); } p.poly(pt, c); } }
    for (let q = 0; q < 9; q++) { const u = dir + (q - 4) * .2, e = k * 15 + 16 + (q * 13) % 17; if (k > 5) break; p.el(cx + Math.cos(u) * e, cy + Math.sin(u) * e, 2.4 - k * .25, 2.4 - k * .25, V[2 + q % 2]); }
    // polvo del suelo
    if (k < 6) for (const q of [-1, 1]) for (let i = 0; i < 3; i++) { const x = q * (22 + i * 9 + k * 5), R = 5 - i - k * .5; if (R > .6) { p.el(x, 2 - k * .6, R + 1, R * .8 + 1, '#6a5a48'); p.el(x - .6, 1.4 - k * .6, R, R * .8, '#c8b494'); } } }
  g.setTransform(1, 0, 0, 1, 0, 0); const I = g.getImageData(0, 0, CBW, CBH), D = I.data; for (let i = 3; i < D.length; i += 4) D[i] = D[i] > 110 ? 255 : 0; g.putImageData(I, 0, 0); return A; }
