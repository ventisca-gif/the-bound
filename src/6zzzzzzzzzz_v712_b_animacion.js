// ================= 7.12: CAMINATA Y ATAQUE ARTICULADOS PARA LOS 92 REDISEÑOS =================
// Sergio pidió caminata y ataque con el propio sprite. Cada rediseño de la 7.11 tiene una ficha en V712_RIG
// (6zzzzzzzzzz_v712_a_rigs.js) con sus partes recortadas del dibujo (polígono en píxeles de la imagen) y la
// articulación sobre la que se mueven. Con eso se arman los 10 cuadros de MOBANIM (reposo 2, caminata 4, ataque 3,
// daño 1) moviendo cada parte por separado, sin pintar píxeles nuevos:
//   leg  : pata o grupo de patas. Paso alternado (ph 0/1); con r gira sobre la articulación (arañas, cangrejos).
//   arm  : brazo, arma, pinzas o mitad delantera. Se balancea al caminar; ataque = cargar (w grados), golpe (k), volver.
//   wing : ala (side l/r), se bate (a grados). Si es la única forma de moverse, el cuerpo flota.
//   tail : cola, tentáculos o raíces; se mece (a grados).
//   head : cabeza; asiente al caminar y embiste (d píxeles) al atacar.
//   orb  : pieza suelta que flota con su propio ritmo (Señor Elemental).
// k (tipo de cuerpo): blob = se aplasta y estira como gelatina; float = flota y ondula; still = solo se mece.
// f = hacia dónde mira el dibujo (F frente, L izquierda, R derecha). Las filas de izquierda/derecha del atlas se
// voltean para que mire hacia donde camina. sh:1 quita la sombra verde pintada en el dibujo; cut borra una zona.
// Todo es solo visual: daño, alcance y tiempos no cambian. Sustituye los cuadros de v711Atlas (hookAround).
const V712 = { atl: {} };
const V712_DIRS = ['down', 'left', 'right', 'up'];
// máscara binaria del polígono (sin bordes suavizados: así la parte y el hueco del cuerpo encajan sin rendijas)
function v712Bin(W, H, poly) {
  const c = mkCanvas(W, H), x = c.getContext('2d'); x.beginPath(); for (let i = 0; i < poly.length; i += 2) i ? x.lineTo(poly[i], poly[i + 1]) : x.moveTo(poly[i], poly[i + 1]); x.closePath(); x.fill();
  const d = x.getImageData(0, 0, W, H).data, m = new Uint8Array(W * H); for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] >= 128 ? 1 : 0; return m;
}
function v712Prep(id, I, R) {
  const W = I.width, H = I.height, base = mkCanvas(W, H), bx = base.getContext('2d'); bx.imageSmoothingEnabled = false; bx.drawImage(I, 0, 0);
  const d = bx.getImageData(0, 0, W, H), p = d.data;
  if (R.sh) for (let y = Math.floor(H * 0.84); y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, r = p[i], g = p[i + 1], b = p[i + 2]; if (g > r + 6 && g > b + 4 && Math.max(r, g, b) < 125) p[i + 3] = 0; }
  if (R.cut) for (let k = 0; k < R.cut.length; k += 4) for (let y = R.cut[k + 1]; y < R.cut[k + 3]; y++) for (let x = R.cut[k]; x < R.cut[k + 2]; x++) if (x >= 0 && y >= 0 && x < W && y < H) p[(y * W + x) * 4 + 3] = 0;
  const own = new Uint8Array(W * H), parts = [];
  (R.p || []).forEach(([t, poly, px, py, o], n) => { const m = v712Bin(W, H, poly); for (let i = 0; i < m.length; i++) if (m[i] && !own[i]) own[i] = n + 1; parts.push({ t, px, py, o: o || {} }); });
  const mk = sel => { const c = mkCanvas(W, H), cx = c.getContext('2d'), q = cx.createImageData(W, H); for (let i = 0; i < own.length; i++) if (sel(own[i])) { q.data[i * 4] = p[i * 4]; q.data[i * 4 + 1] = p[i * 4 + 1]; q.data[i * 4 + 2] = p[i * 4 + 2]; q.data[i * 4 + 3] = p[i * 4 + 3]; } cx.putImageData(q, 0, 0); return c; };
  parts.forEach((P, n) => P.c = mk(v => v === n + 1));
  // el cuerpo conserva debajo lo que tapan las partes que se mueven poco (patas, alas, colas, cabeza): así no se abren
  // huecos al moverlas. Solo los brazos o armas que giran mucho se quitan del cuerpo (si no, se verían dos veces).
  const keepN = new Set(parts.map((P, n) => P.t === 'arm' && Math.max(Math.abs(P.o.w || 0), Math.abs(P.o.k || 0)) > 35 ? -1 : n + 1));
  return { body: mk(v => v === 0 || keepN.has(v)), parts, W, H };
}
// pose de un cuadro: devuelve lo que hace cada parte y el cuerpo
function v712Pose(R, anim, f, A) {
  const s = { bob: 0, lean: 0, sx: 1, sy: 1, flash: 0, flap: 0, step: 0, armA: null, ph: 0, roll: 0 }, fly = R.k === 'float' || (R.p || []).some(p => p[0] === 'wing') && !(R.p || []).some(p => p[0] === 'leg');
  const TAU2 = Math.PI * 2;
  if (anim === 'idle') { s.bob = f ? -A * 0.6 : 0; s.flap = f ? 1 : -0.4; s.ph = f * 0.5; if (R.k === 'blob') { s.sy = f ? 0.96 : 1.03; s.sx = f ? 1.03 : 0.98; } if (fly) s.bob -= A * (1 + f); }
  else if (anim === 'walk') { const q = f / 4 * TAU2; s.step = Math.sin(q); s.bob = -Math.abs(Math.cos(q)) * A * 0.8; s.flap = Math.cos(q); s.ph = f / 4; s.armA = Math.sin(q) * 0.25; if (R.k === 'blob') { s.sy = 1 + 0.1 * Math.sin(q); s.sx = 1 / Math.sqrt(s.sy); s.bob = 0; } if (fly) s.bob = -A * (1.5 + Math.sin(q)); }
  else if (anim === 'atk') { s.atk = f; s.lean = [-1, 1.4, 0.3][f] * A * 0.8; s.bob = [-A * 0.8, A * 0.4, 0][f]; s.flap = [-1, 1, 0][f]; if (R.k === 'blob') { s.sy = [1.15, 0.82, 1][f]; s.sx = [0.9, 1.18, 1][f]; s.bob = 0; } if (fly) s.bob -= A * [2.5, 0, 1][f]; s.flash = f === 1 ? 0.08 : 0; }
  else if (anim === 'hurt') { s.lean = -A; s.flash = 0.28; s.flap = -0.6; }
  if (R.k === 'float' && anim !== 'atk') s.roll = Math.sin(s.ph * TAU2) * 0.03;
  if (R.k === 'still') { s.bob = 0; s.roll = anim === 'walk' ? Math.sin(s.ph * TAU2) * 0.05 : anim === 'hurt' ? -0.12 : 0; s.lean = 0; }
  return s;
}
function v712Draw(x, P, R, s, fs) {
  const { body, parts, W, H } = P, rad = Math.PI / 180, put = (c, ang, pvx, pvy, dx, dy) => {
    x.save(); x.translate(pvx + dx, pvy + dy); if (ang) x.rotate(ang); x.drawImage(c, -pvx, -pvy); x.restore(); };
  const lean = s.lean * fs, behind = [], front = [];
  for (const p of parts) (p.t === 'leg' || p.t === 'tail' || (p.t === 'wing' && p.o.b) ? behind : front).push(p);
  const pose = p => {   // ángulo y desplazamiento de cada parte
    const o = p.o; let a = 0, dx = 0, dy = 0;
    if (p.t === 'leg') { const sgn = o.ph ? -1 : 1, st = s.step * sgn; if (o.r) a = st * o.r * rad; else { dx = st * 2 * fs; dy = Math.min(0, -st) * 3; } if (s.atk === 1) dx -= 1 * fs; }
    else if (p.t === 'arm') { const w = (o.w || 0) * rad, k = (o.k || 0) * rad; if (s.atk === 0) a = w; else if (s.atk === 1) a = k; else if (s.atk === 2) a = k * 0.3; else a = (s.armA || 0) * (o.s || 3) * rad * 4;
      if (s.atk !== undefined) { dx = lean * (s.atk === 1 ? 1.2 : 0.5); dy = s.bob; } else { dx = lean; dy = s.bob; } }
    else if (p.t === 'wing') { a = s.flap * (o.a || 15) * rad * (o.side === 'l' ? 1 : -1); dx = lean; dy = s.bob; }
    else if (p.t === 'tail') { a = Math.sin((s.ph + 0.25) * Math.PI * 2) * (o.a || 10) * rad + (s.atk === 1 ? (o.a || 10) * 0.6 * rad : 0); dy = s.bob * 0.5; }
    else if (p.t === 'head') { dx = lean + (s.atk === 1 ? (o.d || 6) * fs : s.atk === 0 ? -(o.d || 6) * 0.5 * fs : 0); dy = s.bob + (s.atk === undefined ? Math.abs(s.step) * 1.5 : 0); }
    else if (p.t === 'orb') { const q = (s.ph + (o.ph || 0) * 0.25) * Math.PI * 2; dx = Math.cos(q) * 2 + (s.atk === 1 ? lean * 1.5 : lean); dy = Math.sin(q) * 3 + s.bob; }
    return [a, dx, dy];
  };
  for (const p of behind) { const [a, dx, dy] = pose(p); put(p.c, a, p.px, p.py, dx, dy); }
  // cuerpo (con aplastamiento de los slimes y balanceo de los que flotan)
  x.save(); x.translate(W / 2 + lean, H + s.bob); if (s.roll) x.rotate(s.roll); x.scale(s.sx, s.sy); x.drawImage(body, -W / 2, -H); x.restore();
  for (const p of front) { const [a, dx, dy] = pose(p); put(p.c, a, p.px, p.py, dx, dy); }
}
function v712Atlas(id) {
  if (V712.atl[id]) return V712.atl[id];
  const R = V712_RIG[id], I = V711.img[id]; if (!R || !I) return null;
  const P = v712Prep(id, I, R), W = P.W, H = P.H, pad = Math.max(12, Math.round(Math.max(W, H) * 0.22)), FWh = (W + pad * 2) & ~1, FHh = (H + pad + 16) & ~1, FW = FWh >> 1, FH = FHh >> 1;
  const A = Math.max(1.5, H * 0.035);
  let N = 0; for (const a in MOBANIM) N = Math.max(N, MOBANIM[a][0] + MOBANIM[a][1]);
  const hi = mkCanvas(FWh * N, FHh * 4), x = hi.getContext('2d'); x.imageSmoothingEnabled = false;
  for (let di = 0; di < 4; di++) {
    const dir = V712_DIRS[di];
    // hacia dónde mira en esta fila: los de perfil se voltean para mirar hacia donde caminan
    const flip = (dir === 'right' && R.f === 'L') || (dir === 'left' && R.f === 'R');
    const facing = R.f === 'F' ? (dir === 'left' ? -1 : 1) : ((R.f === 'L') !== flip ? -1 : 1);
    for (const an in MOBANIM) for (let f = 0; f < MOBANIM[an][1]; f++) {
      const ox = (MOBANIM[an][0] + f) * FWh, oy = di * FHh, s = v712Pose(R, an, f, A);
      x.save(); x.beginPath(); x.rect(ox, oy, FWh, FHh); x.clip();
      x.translate(ox + pad, oy + FHh - 8 - H); if (flip) { x.translate(W, 0); x.scale(-1, 1); }
      if (!s.flash) v712Draw(x, P, R, s, flip ? -facing : facing);
      else {   // destello solo sobre la silueta de este cuadro
        const t = mkCanvas(FWh, FHh), tx = t.getContext('2d'); tx.imageSmoothingEnabled = false; tx.translate(pad, FHh - 8 - H); if (flip) { tx.translate(W, 0); tx.scale(-1, 1); }
        v712Draw(tx, P, R, s, flip ? -facing : facing); tx.setTransform(1, 0, 0, 1, 0, 0); tx.globalCompositeOperation = 'source-atop'; tx.fillStyle = `rgba(255,255,255,${s.flash})`; tx.fillRect(0, 0, FWh, FHh);
        x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(t, ox, oy);
      }
      x.restore();
    }
  }
  const img = mkCanvas(FW * N, FH * 4), ix = img.getContext('2d'); ix.imageSmoothingEnabled = true; ix.drawImage(hi, 0, 0, img.width, img.height);
  const idx = {}, frames = {}; for (const a in MOBANIM) { idx[a] = MOBANIM[a][0]; frames[a] = MOBANIM[a][1]; }
  return V712.atl[id] = { img, hi, fw: FW, fh: FH, idx, frames, ax: FW >> 1, ay: FH - 4 };
}
hookAround('v711Atlas', (next, id) => { try { const A = v712Atlas(id); if (A) return A; } catch (e) { if (typeof errOnce === 'function') errOnce('v712 ' + id, e); } return next(id); });
