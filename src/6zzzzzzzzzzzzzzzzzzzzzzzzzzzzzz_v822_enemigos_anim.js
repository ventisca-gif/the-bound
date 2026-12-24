// 8.22 (las dos ediciones): mejor animación para los enemigos y jefes con dibujo HD de una sola imagen, sin cambiar
// el dibujo. Pedido de Sergio: «solo atacan de un lado como un png».
//  a) Los 92 rediseños de la 7.11 (animados por partes en la 7.12, `v712Atlas`): se arma de nuevo el atlas con las
//     mismas partes y poses de la 7.12, pero
//       - la fila «derecha» es siempre el espejo de la «izquierda»: todos miran (y atacan) hacia donde van; antes los
//         75 dibujados de frente no se volteaban nunca;
//       - de frente y de espaldas, los dibujados de frente embisten hacia delante (abajo/arriba) en vez de siempre a la
//         derecha; los de perfil siguen embistiendo hacia su cabeza;
//       - aplastar y estirar suave de todo el cuerpo al caminar y al atacar, destello en el golpe y retroceso al
//         recibir daño (los blandos ya se aplastaban en la 7.12).
//  b) Los 4 jefes de la torre de la 7.10 (`v710Atlas`, una imagen que solo se movía): miran hacia donde van y se
//     aplastan, inclinan, toman impulso y retroceden con destello.
// Como antes, cada atlas se arma una sola vez por enemigo, con las mismas medidas y el mismo anclaje en los pies:
// no cuesta nada por fotograma. No cambian vida, daño, alcance, tiempos ni botín. `X822.off = 1` vuelve al de antes.
const X822 = { atl: {}, prep: {}, gen: {}, off: 0 };
// la 7.12 recorta las partes de cada dibujo con getImageData: se guarda para no hacerlo dos veces
hookAround('v712Prep', (next, id, I, R) => X822.prep[id] || (X822.prep[id] = next(id, I, R)));
// escala de todo el cuerpo (desde los pies) por animación y cuadro
const X822_SQ = { idle: [[1, 1], [1.015, 0.985]], walk: [[1.03, 0.97], [0.98, 1.03], [1, 1], [1.02, 0.985]], atk: [[0.96, 1.05], [1.06, 0.95], [1.01, 0.99]], hurt: [[1.05, 0.94]] };
// se arma por trozos (un cuadro cada vez): x822Rig lo termina de golpe si hace falta ya; x822Next (abajo) lo adelanta en
// ratos libres cuando el jugador se acerca a su zona, para que no dé tirón al aparecer
function* x822RigGen(id) {
  const R = V712_RIG[id], I = V711.img[id]; if (!R || !I) return null;
  const P = v712Prep(id, I, R); yield;
  const W = P.W, H = P.H, pad = Math.max(12, Math.round(Math.max(W, H) * 0.22)), bigArm = (R.p || []).some(p => p[0] === 'arm' && Math.abs((p[4] || {}).w || 0) >= 40), padX = Math.round(pad * (bigArm ? 1.45 : 1)), top = pad, BM = 8 + (Math.round(pad * 0.35) & ~1), FWh = (W + padX * 2) & ~1, FHh = (H + top + 8 + BM) & ~1, FW = FWh >> 1, FH = FHh >> 1;
  const A = Math.max(1.5, H * 0.035), front = R.f !== 'L' && R.f !== 'R', still = R.k === 'still', blob = R.k === 'blob';
  let N = 0; for (const a in MOBANIM) N = Math.max(N, MOBANIM[a][0] + MOBANIM[a][1]);
  const hi = mkCanvas(FWh * N, FHh * 4), x = hi.getContext('2d'); x.imageSmoothingEnabled = false;
  const t = mkCanvas(FWh, FHh), tx = t.getContext('2d'); tx.imageSmoothingEnabled = false;
  const rowOf = d => DIRS.indexOf(d), LR = rowOf('left'), RR = rowOf('right');
  for (const dir of ['down', 'left', 'up']) {
    const oy = rowOf(dir) * FHh, side = dir === 'left';
    // como en la 7.12: en la fila izquierda los dibujados hacia la derecha se voltean
    const flip = side && R.f === 'R', fs = side ? (flip ? 1 : -1) : (front ? 0 : (R.f === 'R' ? 1 : -1));
    const fwd = dir === 'down' ? 1 : -1;   // hacia delante en pantalla para los de frente
    for (const an in MOBANIM) for (let f = 0; f < MOBANIM[an][1]; f++) {
      const ox = (MOBANIM[an][0] + f) * FWh, s = v712Pose(R, an, f, A);
      let [sx, sy] = still || (blob && an !== 'hurt') ? [1, 1] : ((X822_SQ[an] || [])[f] || [1, 1]), dy = 0, fl = s.flash || 0;
      if (an === 'atk' && f === 1) fl = Math.max(fl, 0.14);
      if (fs === 0 && !still) {   // de frente o de espaldas: embestida hacia delante y retroceso hacia atrás
        if (an === 'atk') { dy = [-0.8, 1.6, 0.4][f] * A * fwd; const k = [0.98, 1.05, 1][f] ** fwd; sx *= k; sy *= k; }
        if (an === 'hurt') dy = -1.2 * A * fwd;
        dy = Math.min(dy, 3);   // hacia abajo, sin salirse del cuadro
      }
      tx.setTransform(1, 0, 0, 1, 0, 0); tx.clearRect(0, 0, FWh, FHh);
      const footX = FWh / 2, footY = FHh - BM;
      tx.translate(footX, footY + dy); tx.scale(sx, sy); tx.translate(-footX, -footY);
      tx.translate(padX, FHh - BM - H); if (flip) { tx.translate(W, 0); tx.scale(-1, 1); }
      v712Draw(tx, P, R, s, fs);
      tx.setTransform(1, 0, 0, 1, 0, 0);
      if (fl) { tx.globalCompositeOperation = 'source-atop'; tx.fillStyle = `rgba(255,255,255,${fl})`; tx.fillRect(0, 0, FWh, FHh); tx.globalCompositeOperation = 'source-over'; }
      x.drawImage(t, ox, oy); yield;
    }
  }
  // derecha = espejo de la izquierda, cuadro a cuadro
  for (let c = 0; c < N; c++) { x.save(); x.translate((2 * c + 1) * FWh, 0); x.scale(-1, 1); x.drawImage(hi, c * FWh, LR * FHh, FWh, FHh, c * FWh, RR * FHh, FWh, FHh); x.restore(); }
  yield; delete X822.prep[id];   // las partes ya no hacen falta
  const img = mkCanvas(FW * N, FH * 4), ix = img.getContext('2d'); ix.imageSmoothingEnabled = true; ix.drawImage(hi, 0, 0, img.width, img.height);
  const idx = {}, frames = {}; for (const a in MOBANIM) { idx[a] = MOBANIM[a][0]; frames[a] = MOBANIM[a][1]; }
  return X822.atl['r:' + id] = { img, hi, fw: FW, fh: FH, idx, frames, ax: FW >> 1, ay: FH - (BM >> 1) };
}
function x822Run(key, mk, ms) {   // avanza el trabajo de `key`; ms = tiempo máximo (sin límite: lo termina)
  if (X822.atl[key]) return X822.atl[key];
  let g = X822.gen[key]; if (!g) g = X822.gen[key] = mk();
  const t0 = performance.now();
  for (;;) { let r; try { r = g.next(); } catch (e) { delete X822.gen[key]; throw e; }
    if (r.done) { delete X822.gen[key]; return r.value; }
    if (ms !== undefined && performance.now() - t0 > ms) return null; }
}
function x822Rig(id) { return x822Run('r:' + id, () => x822RigGen(id)); }
hookAround('v712Atlas', (next, id) => {
  if (X822.off) return next(id);
  try { const A = x822Rig(id); if (A) return A; } catch (e) { errOnce('x822 ' + id, e); }
  return next(id);
});
// jefes de la torre (7.10): una sola imagen
function x822Boss(id) { return x822Run('j:' + id, () => x822BossGen(id)); }
function* x822BossGen(id) {
  const I = V710J.img[id]; if (!I) return null;
  const W = I.width, H = I.height, fly = !!V710J.fly[id], FWh = (W + 40 + Math.round(W * 0.14)) & ~1, FHh = (H + 48 + Math.round(H * 0.1)) & ~1, FW = FWh >> 1, FH = FHh >> 1, b = Math.max(2, Math.round(H * 0.035));
  let N = 0; for (const a in MOBANIM) N = Math.max(N, MOBANIM[a][0] + MOBANIM[a][1]);
  const K = (sx, sy, sh, dx, dy, fl) => ({ sx, sy, sh, dx, dy, fl: fl || 0 });
  const POSE = {
    idle: [K(1, 1, 0, 0, 0), K(1.02, 0.975, 0, 0, 0)],
    walk: [K(1.03, 0.97, 0, 0, 0), K(0.98, 1.03, -0.05, -b * 0.5, -b * 1.5), K(1, 1, -0.025, 0, -b * 0.7), K(1.02, 0.98, 0.015, 0, 0)],
    atk: [K(0.96, 1.05, 0.1, b, -b), K(1.06, 0.94, -0.13, -b * 2.2, b * 0.5, 0.18), K(1.01, 0.99, -0.03, -b * 0.8, 0)],
    hurt: [K(1.05, 0.94, 0.08, b * 1.6, 0, 0.38)],
  };
  const hi = mkCanvas(FWh * N, FHh * 4), x = hi.getContext('2d'); x.imageSmoothingEnabled = false;
  const t = mkCanvas(FWh, FHh), tx = t.getContext('2d'); tx.imageSmoothingEnabled = false;
  for (let di = 0; di < 4; di++) { const dir = DIRS[di], side = dir === 'left' || dir === 'right', flip = dir === 'right';
    for (const a in MOBANIM) for (let f = 0; f < MOBANIM[a][1]; f++) {
      const q = POSE[a][f] || POSE[a][0], ox = (MOBANIM[a][0] + f) * FWh, oy = di * FHh;
      // de frente/espaldas no se inclina de lado: embiste hacia delante
      const sh = side ? q.sh : 0, dx = side ? q.dx : 0, fwd = dir === 'up' ? -1 : 1;
      let dy = q.dy + (side ? 0 : (a === 'atk' ? [-0.6, 1.4, 0.3][f] * b * fwd : a === 'hurt' ? -b * fwd : 0));
      dy = Math.min(dy, 3);
      if (fly) dy += a === 'idle' ? (f ? -b * 2.2 : -b) : -b * 1.4;
      const w2 = Math.round(W * q.sx), h2 = Math.round(H * q.sy), footX = FWh / 2 + dx, footY = FHh - 8 + dy;
      tx.setTransform(1, 0, 0, 1, 0, 0); tx.clearRect(0, 0, FWh, FHh);
      tx.setTransform(1, 0, sh, 1, -sh * footY, 0); tx.drawImage(I, 0, 0, W, H, Math.round(footX - w2 / 2), Math.round(footY - h2), w2, h2); tx.setTransform(1, 0, 0, 1, 0, 0);
      if (q.fl) { tx.globalCompositeOperation = 'source-atop'; tx.fillStyle = `rgba(255,255,255,${q.fl})`; tx.fillRect(0, 0, FWh, FHh); tx.globalCompositeOperation = 'source-over'; }
      if (flip) { x.save(); x.translate(ox + FWh, oy); x.scale(-1, 1); x.drawImage(t, 0, 0); x.restore(); } else x.drawImage(t, ox, oy);
      yield;
    } }
  const img = mkCanvas(FW * N, FH * 4), ix = img.getContext('2d'); ix.imageSmoothingEnabled = true; ix.drawImage(hi, 0, 0, img.width, img.height);
  const idx = {}, frames = {}; for (const a in MOBANIM) { idx[a] = MOBANIM[a][0]; frames[a] = MOBANIM[a][1]; }
  return X822.atl['j:' + id] = { img, hi, fw: FW, fh: FH, idx, frames, ax: FW >> 1, ay: FH - 4 };
}
hookAround('v710Atlas', (next, id) => {
  if (X822.off) return next(id);
  try { const A = x822Boss(id); if (A) return A; } catch (e) { errOnce('x822 ' + id, e); }
  return next(id);
});
// ratos libres: prepara los dibujos de los enemigos HD de los campamentos y jefes cercanos (hasta 4 ms cada 100 ms)
function x822Next() {
  const P = G.P, W = G.world; if (!P || P.map !== 'world' || !W || !W.camps) return null;
  const px = P.x / 16, py = P.y / 16, near = (o, r) => Math.abs(o.x - px) + Math.abs(o.y - py) < r;
  const want = (D) => { const h = D && D.art && D.art[4] && D.art[4].hi; if (typeof h !== 'string') return null;
    if (h.startsWith('v711:')) { const id = h.slice(5); return V711.img[id] && V712_RIG[id] && !X822.atl['r:' + id] ? ['r:' + id, () => x822RigGen(id)] : null; }
    if (h.startsWith('v710:')) { const id = h.slice(5); return V710J.img[id] && !X822.atl['j:' + id] ? ['j:' + id, () => x822BossGen(id)] : null; }
    return null; };
  for (const b of W.bosses || []) if (near(b, 48)) { const w = want(BOSSES[b.id]); if (w) return w; }
  for (const c of W.camps) if (near(c, 50)) { const w = want(MOBS[c.mob]); if (w) return w; }
  return null;
}
setInterval(() => {
  try { if (X822.off || document.hidden || G.paused) return; const w = x822Next(); if (w) x822Run(w[0], w[1], 4); } catch (e) { errOnce('x822w', e); }
}, 100);
