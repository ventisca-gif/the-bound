// 8.33 · Pug Canela: mascota en estilo The Bound (el original). Se hornea con tools/art/mascotas/hornear_pugs.py.
CLA.pug = (g, d, p) => { const { el, poly, lin, cur, bola, hebras } = claPen(g), s = d === 'left', up = d === 'up', b = -p.bob, at = p.h, wi = p.w;
  const F = ['#8a6844', '#d2ae80', '#ecd2a8', '#fdf0d6'], O = '#6a4c30', N = ['#120e14', '#2a242c', '#463e4a', '#6c6472'], R = ['#7a1018', '#c8202c', '#f06058'], INK = '#0c0a10';
  // pata corta y gordita, con dedos
  const pata = (x, y0, dx, li, w, C) => { const y1 = -6 - li; lin([x, y0, x + dx, y1], w + 3, O); lin([x - .8, y0, x + dx - .8, y1], w, C); el(x + dx - (s ? 3 : 0), y1 + 2.4, 8.4, 5, O); el(x + dx - (s ? 3.6 : .6), y1 + 1.6, 7, 3.7, F[2]); for (const k of [-3, 0, 3]) lin([x + dx + k - (s ? 5 : 0), y1 + 2.6, x + dx + k - (s ? 5 : 0), y1 + 5], 1.4, O); };
  // cola enroscada sobre el lomo
  const cola = (x, y, k) => { const v = p.st * 3; for (const [w, c, o] of [[12, O, 0], [9, F[1], 0], [4.5, F[2], -1.6]]) { g.save(); cur([x + v * .3, y + 8 + o, x + 13 * k + v, y + 4 + o, x + 13 * k + v, y - 15 + o, x + v, y - 13 + o], w, c); cur([x + v, y - 13 + o, x - 9 * k + v, y - 11 + o, x - 6 * k + v, y - 1 + o, x + 1 * k + v, y - 3 + o], w * .84, c); g.restore(); } };
  // ojo grande y redondo, con dos brillos
  const ojo = (x, y, k) => { el(x, y, 6.6, 7, INK); el(x, y + .6, 5.2, 5.6, '#3a1e12'); el(x, y + 2.4, 3.8, 3, '#7a4a28'); el(x, y - .2, 3.2, 3.8, INK); el(x - 2.2, y - 2.8, 2.1, 2.1, '#ffffff'); el(x + 2, y + 2.6, 1, 1, '#ffffff'); };
  const lengua = (x, y, L) => { el(x, y, 5.4, 5 + L, '#8a2438'); el(x - .3, y - .4, 4.2, 4 + L, '#f07a90'); lin([x, y - 3, x, y + 2 + L], 1.3, '#c04a64'); };
  const cabeza = (hx, hy) => {
    if (s) { // orejas caídas, cráneo redondo y cara chata
      bola(hx + 2, hy, 21, 19, F); el(hx - 2, hy + 12, 14, 7, O); el(hx - 2, hy + 10.6, 13, 6.4, F[1]);
      el(hx - 13, hy + 5, 11.6, 10, N[0]); el(hx - 13.6, hy + 4, 10.2, 8.4, N[1]); el(hx - 15, hy + 1.4, 6.4, 4.2, N[2]); el(hx - 7, hy - 3.6, 8.4, 7.6, N[1]); lengua(hx - 15, hy + 13 + at * 2, 1 + at * 3);
      el(hx - 11, hy + 10, 9.6, 4.8, N[0]); el(hx - 11.4, hy + 8.8, 8.8, 4, N[1]); el(hx - 22, hy + .2, 4.2, 3.4, INK); el(hx - 23, hy - 1, 1.5, 1, '#8a8294'); cur([hx - 21, hy + 4, hx - 18, hy + 9, hx - 12, hy + 9, hx - 6, hy + 6], 1.6, INK); ojo(hx - 7.4, hy - 3);
      cur([hx - 15, hy - 11, hx - 11, hy - 16, hx - 5, hy - 15, hx - 1, hy - 11], 2, F[0]); cur([hx - 11, hy - 15.6, hx - 7, hy - 19, hx - 2, hy - 18, hx + 1, hy - 15], 1.7, F[0]);
      const v = p.l0 * 2; poly([hx + 3, hy - 17, hx + 14, hy - 15, hx + 17 + v, hy - 1, hx + 11 + v, hy + 6, hx + 4, hy - 3], N[0]); poly([hx + 4.4, hy - 15.4, hx + 12.6, hy - 13.6, hx + 15 + v, hy - 2, hx + 11 + v, hy + 3, hx + 6, hy - 4], N[1]); poly([hx + 5, hy - 14.6, hx + 11, hy - 13, hx + 12, hy - 7, hx + 7, hy - 8], N[2]); return; }
    bola(hx, hy, 25, 21, F); el(hx, hy + 13, 19, 8, O); el(hx - .6, hy + 11.8, 18, 7.4, F[1]);
    if (!up) { for (const k of [-1, 1]) el(hx + k * 12.6, hy + .6, 9.6, 8.8, N[1], k * .35);
      el(hx, hy + 9, 14.4, 10, N[0]); lengua(hx, hy + 18 + at * 2, 1.6 + at * 3); for (const k of [-1, 1]) { el(hx + k * 7, hy + 11.6, 8.4, 6.8, N[0]); el(hx + k * 7 - .6, hy + 10.6, 7.2, 5.6, N[1]); el(hx + k * 7 - 1.6, hy + 9, 4, 2.4, N[2]); for (const [q, w] of [[-1, 0], [2.4, 1.6]]) el(hx + k * (7 + q), hy + 12 + w * .4, .9, .9, N[3]); }
      el(hx, hy + 3, 7.6, 5.4, N[1]); el(hx, hy + 4, 5.8, 4, INK); el(hx - 1.6, hy + 2.4, 2.2, 1.1, '#8a8294'); lin([hx, hy + 7, hx, hy + 12], 1.5, INK); for (const k of [-1, 1]) { cur([hx, hy + 12, hx + k * 3, hy + 16, hx + k * 8, hy + 17, hx + k * 12, hy + 13], 1.6, INK); ojo(hx + k * 12.4, hy - .6); }
      for (const [y, a, w] of [[-10, 10, 2.2], [-14.6, 7, 1.8]]) { cur([hx - a, hy + y + 3, hx - a * .6, hy + y - 2, hx - 2, hy + y - 1, hx, hy + y + 2.4], w, F[0]); cur([hx + a, hy + y + 3, hx + a * .6, hy + y - 2, hx + 2, hy + y - 1, hx, hy + y + 2.4], w, F[0]); } lin([hx, hy - 7, hx, hy - 3], 1.8, F[0]); }
    else {  }
    for (const k of [-1, 1]) { const v = p.st * k * 1.2; poly([hx + k * 11, hy - 20, hx + k * 22, hy - 19, hx + k * 31, hy - 7 + v, hx + k * 27, hy + 3 + v, hx + k * 19, hy - 7], N[0]); poly([hx + k * 13, hy - 18.4, hx + k * 21.4, hy - 17.4, hx + k * 28.6, hy - 7 + v, hx + k * 26, hy + v, hx + k * 19.4, hy - 8.6], N[1]); poly([hx + k * 14, hy - 17.6, hx + k * 21, hy - 16.4, hx + k * 24, hy - 11, hx + k * 18.6, hy - 11.4], N[2]); } };
  const collar = (x, y, w, k) => { cur([x - w, y - 2, x - w * .5, y + 5, x + w * .5, y + 5, x + w, y - 2], 6.6, R[0]); cur([x - w, y - 2.8, x - w * .5, y + 4, x + w * .5, y + 4, x + w, y - 2.8], 4.4, R[1]); cur([x - w * .8, y - 2.4, x - w * .5, y + 2, x - w * .2, y + 3, x, y + 3], 1.5, R[2]); if (!up) { el(x + k, y + 8, 4.4, 4.6, '#8a5a14'); el(x + k - .4, y + 7.4, 3.3, 3.5, '#f0bc40'); el(x + k - 1.4, y + 6.4, 1.2, 1.2, '#fff8d0'); } };
  if (s) { const dx = wi * 5 - at * 11, z = p.st * 8; cola(25 + dx * .4, -45 + b, 1); pata(20, -24 + b, z, p.l0 * 5, 9, F[1]); pata(-11 + dx * .5, -24 + b, -z - at * 5, p.l1 * 5 + at * 6, 9, F[1]);
    bola(13 + dx * .4, -31 + b, 20, 16, F); bola(-4 + dx * .7, -33 + b, 20, 18.6, F); el(6 + dx * .5, -20 + b, 21, 4.6, F[0]); el(5 + dx * .5, -21.4 + b, 20, 4.4, F[2]); 
    pata(23, -23 + b, -z, p.l1 * 5, 10.6, F[1]); el(19 + dx * .2, -27 + b, 9.6, 10.4, F[1]); el(17.6 + dx * .2, -29 + b, 6.4, 6.4, F[2]); pata(-8 + dx * .5, -24 + b, z - at * 7, p.l0 * 5 + at * 9, 10.2, F[1]); el(-9 + dx * .7, -28 + b, 8.6, 9, F[1]); el(-10.6 + dx * .7, -30 + b, 5.8, 5.6, F[2]);
    const ea = p.eat || 0, hx = -20 + dx * 1.3 - ea * 5, hy = -56 + b - wi * 4 + at * 5 + ea * (21 + 2.4 * Math.sin(p.t * 2)); collar(hx + 7, hy + 17, 13, -8); cabeza(hx, hy); }
  else { const hy = -52 + b - wi * 4 + at * (up ? -4 : 7); for (const k of [-1, 1]) pata(k * 15, -20 + b, k * 1.6, (k < 0 ? p.l1 : p.l0) * 5, 9, F[1]);
    if (up) { cabeza(0, hy - 2); collar(0, hy + 15, 17, 0); } bola(0, -27 + b, 23, 19, F);
    if (up) {  for (const k of [-1, 1]) { pata(k * 13, -19 + b, k, (k < 0 ? p.l0 : p.l1) * 5, 11, F[1]); el(k * 13, -22 + b, 9.4, 9.6, F[1]); el(k * 13 - 1.4, -24 + b, 6.2, 5.8, F[2]); } cola(-2, -31 + b, 1); }
    else { el(0, -23 + b, 13.6, 13, F[2]); el(-1, -25 + b, 9.6, 8.6, F[3]); for (const k of [-1, 1]) pata(k * 10, -20 + b, k * 1, (k < 0 ? p.l0 : p.l1) * 5 + (k < 0 ? at * 8 : 0), 10, F[1]); collar(0, hy + 19, 17, 0); cabeza(0, hy); } } };
