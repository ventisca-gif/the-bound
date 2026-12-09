// ================= 7.69 EDIFICIOS ESPECIALES EN HD =================
// Castillo, torre del mago, volcán, choza de la bruja y barco pintados a mano a 2× (antes pasaban por el
// remasterizador automático de la 7.68). Mismo sistema: el sprite original conserva medidas, colisión y luces
// y se le cuelga el lienzo HD (A8_OBJ). Los grandes son generadores (`g` o `p` que devuelve un iterador): se
// pintan a trozos en la cola A8.q, en ratos libres, sin tirones.

// ---------- kit común ----------
// muro de sillares con coordenadas absolutas (opt.xm deforma la X para cilindros; opt.shade da el sombreado)
function* a9Wall(B, x0, y0, w, h, base, opt) { const bw = opt.bw || 16, bh = opt.bh || 10, sd = opt.sd || 5, M = a8mul(base, 0.44), MO = A8K('#4e6a2e');
  for (let Y = y0; Y < y0 + h; Y++) { for (let X = x0; X < x0 + w; X++) { const s = opt.shade ? opt.shade(X, Y) : 1; if (s == null) continue;
      const XX = opt.xm ? opt.xm(X) : X, row = Math.floor(Y / bh), off = (row % 2) * (bw >> 1) + Math.floor(R7.h(row, 1, sd) * 5), bx = Math.floor((XX + off) / bw), bl = Math.floor(((XX + off) % bw + bw) % bw), by = ((Y % bh) + bh) % bh;
      let c; if (by === bh - 1 || bl === 0) c = a8mul(M, 0.85 + 0.25 * s);
      else { const k = 0.84 + R7.h(bx, row, sd) * 0.26 + (by === 0 ? 0.17 : by === 1 ? 0.06 : by === bh - 2 ? -0.15 : 0) + (bl === 1 ? 0.08 : bl === bw - 1 ? -0.12 : 0) + (a8vn(X, Y, sd, 5) - 0.5) * 0.14;
        c = a8Sh(base, k * s); if (R7.h(bx, row, sd + 4) < 0.05) c = a8mul(c, 0.86); }
      if (opt.moss != null && Y > opt.moss) { const m = a8vn(X, Y, sd + 3, 9); if (m > 0.7 - (Y - opt.moss) / 300) c = a8mix(c, a8Sh(MO, 0.75 + 0.4 * s), 0.4); }
      B.px(X, Y, c); } if ((Y - y0) % 10 === 9) yield; } }
function a9CylShade(cx, r) { return X => { const u = (X + 0.5 - (cx - r)) / (2 * r); return u < 0 || u > 1 ? null : 0.6 + 0.58 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.1)), 0.8) - 0.3 * u; }; }
function a9CylMap(cx, r) { return X => cx + r * 1.3 * Math.asin(Math.max(-1, Math.min(1, (X + 0.5 - cx) / r))); }
// tejado cónico de pizarra con hileras escalonadas
function* a9Cone(B, cx, yb, R, H, base, sd, deco) {
  for (let Y = Math.floor(yb - H); Y < yb + 4; Y++) { const t = (Y - (yb - H)) / H, hw = Y < yb ? Math.max(0.6, t * R) : R + (Y - yb < 2 ? 1 : 0);
    for (let X = Math.round(cx - hw); X < Math.round(cx + hw); X++) { const u = (X + 0.5 - (cx - hw)) / (2 * hw), ang = Math.asin(Math.max(-1, Math.min(1, (X + 0.5 - cx) / hw)));
      const rowF = (Y - (yb - H)) / 7, row = Math.floor(rowF), ly = rowF - row, a = ang * R * 0.5 + (row % 2) * 3.5, col = Math.floor(a / 7), lx = ((a % 7) + 7) % 7;
      let k = 0.56 + 0.64 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.12)), 0.85) - 0.3 * u; k *= 0.86 + R7.h(col, row, sd) * 0.2;
      if (ly > 0.8) k *= 0.6; else if (ly < 0.22) k *= 1.13; if (lx < 0.9) k *= 0.82;
      if (Y >= yb) k *= Y - yb < 2 ? 1.2 : 0.62; let c = a8Sh(base, k); if (deco) c = deco(X, Y, c, u) || c; B.px(X, Y, c); }
    if (Y % 12 === 0) yield; } }
function a9InArch(X, Y, ax, ay, aw, ah) { const r = aw / 2; if (Y < ay || Y >= ay + ah || X < ax || X >= ax + aw) return false; if (Y >= ay + r) return true; const dx = X + 0.5 - (ax + r), dy = Y + 0.5 - (ay + r); return dx * dx + dy * dy <= r * r; }
// ventana en arco con marco de piedra, vidrio encendido, parteluz y alféizar
function a9Win(B, x, y, w, h, frame, glass) { const F = frame || A8K('#9a9aa8'), G0 = A8K(glass ? glass[0] : '#fff2b4'), G1 = A8K(glass ? glass[1] : '#d0741e'), L = A8K('#3a2a1e');
  for (let Y = y - 3; Y < y + h + 2; Y++) for (let X = x - 3; X < x + w + 3; X++) if (a9InArch(X, Y, x - 3, y - 3, w + 6, h + 5)) B.px(X, Y, a8Sh(F, (X < x ? 1.18 : X >= x + w ? 0.7 : 1) * (Y < y ? 1.15 : 1) * (0.9 + R7.h(X >> 2, Y >> 2, 9) * 0.18)));
  for (let Y = y; Y < y + h; Y++) for (let X = x; X < x + w; X++) { if (!a9InArch(X, Y, x, y, w, h)) continue; const d = Math.hypot((X + 0.5 - x - w / 2) / w, (Y + 0.5 - y - h * 0.55) / h) * 1.6;
    let c = a8mix(G0, G1, Math.min(1, d)); if (X === x + (w >> 1) || X === x + (w >> 1) - 1 && w > 14 || Y === y + Math.round(h * 0.55)) c = L; B.px(X, Y, c); }
  B.px(x + 1, y + Math.round(w / 2), a8mix(G0, [255, 255, 255], 0.7)); B.px(x + 2, y + Math.round(w / 2) - 1, a8mix(G0, [255, 255, 255], 0.5));
  a8Box(B, x - 4, y + h + 1, w + 8, 3, F); a8Glow(B, x + w / 2, y + h * 0.55, w * 1.3, '#ffc860', 0.1); }
function a9Flag(B, x, y, col, f) { const C0 = A8K(col); B.rect(x, y, 2, 20, A8W.irD); B.px(x, y - 1, A8W.gd); B.px(x + 1, y - 1, A8W.gd);
  for (let lx = 0; lx < 16; lx++) { const wv = Math.round(Math.sin(lx * 0.5 + (f || 0) * 2) * 1.4 * lx / 16); for (let ly = 0; ly < 9; ly++) { if (lx > 12 && Math.abs(ly - 4) < lx - 12) continue; B.px(x + 2 + lx, y + 1 + ly + wv, a8Sh(C0, (ly < 2 ? 1.2 : ly > 6 ? 0.7 : 1) * (0.9 + 0.2 * Math.sin(lx * 0.5 + (f || 0) * 2)))); } } }
function a9Ivy(B, x, y0, y1, sd, spread) { const L1 = A8K('#3e7a2e'), L2 = A8K('#2a5a22'), L3 = A8K('#6aa83e');
  for (let v = 0; v < 3; v++) { let X = x + (R7.h(v, 1, sd) - 0.5) * spread; for (let Y = y1; Y > y0 + R7.h(v, 2, sd) * (y1 - y0) * 0.5; Y--) { X += (R7.h(Y, v, sd) - 0.5) * 1.6; B.px(X, Y, A8K('#3a2e1a'));
      if (Y % 4 === 0) { const s = R7.h(Y, v + 9, sd) < 0.5 ? -1 : 1; for (const [dx, dy, c] of [[s, 0, L1], [2 * s, -1, L1], [s, -1, L3], [2 * s, 0, L2], [3 * s, 0, L2], [2 * s, 1, L2]]) B.px(X + dx, Y + dy, c); } } } }

// ---------- castillo (400×270 → 800×540) ----------
const A9C = { st: A8K('#878ca2'), rf: A8K('#3e70c8'), red: A8K('#9a1a2a'), gd: A8K('#e2b444'), wh: A8K('#f2ead8') };
function* a9Tower(B, cx, top, bot, r, rh, sd, flag) { const sh = a9CylShade(cx, r), xm = a9CylMap(cx, r);
  yield* a9Wall(B, cx - r, top, 2 * r, bot - top, A9C.st, { bw: 18, bh: 11, sd, shade: X => sh(X), xm, moss: bot - 46 });
  for (let Y = bot - 14; Y < bot; Y++) for (let X = cx - r - 3; X < cx + r + 3; X++) { const s = a9CylShade(cx, r + 3)(X); if (s == null) continue; const by = (Y - bot + 14) % 7, bx = Math.floor((a9CylMap(cx, r + 3)(X) + (Y > bot - 7 ? 11 : 0)) / 22);
    B.px(X, Y, by === 6 || (a9CylMap(cx, r + 3)(X) + (Y > bot - 7 ? 11 : 0)) % 22 < 1 ? a8mul(A9C.st, 0.4) : a8Sh(A9C.st, s * (0.78 + R7.h(bx, Y > bot - 7, sd) * 0.18) * (by === 0 ? 1.15 : 1))); }
  // corona de matacanes
  for (let Y = top; Y < top + 16; Y++) for (let X = cx - r - 5; X < cx + r + 5; X++) { const s = a9CylShade(cx, r + 5)(X); if (s == null) continue; const ly = Y - top, a = a9CylMap(cx, r + 5)(X);
    if (ly >= 9) { const sl = ((a % 12) + 12) % 12; B.px(X, Y, sl < 7 ? a8Sh(A9C.st, s * (ly === 9 ? 1.1 : 0.85 - (ly - 9) * 0.05)) : a8mul(A9C.st, 0.25)); }
    else B.px(X, Y, a8Sh(A9C.st, s * (ly < 2 ? 1.25 : ly > 6 ? 0.78 : 0.98))); }
  yield* a9Cone(B, cx, top, r + 9, rh, A9C.rf, sd + 7);
  for (let k = 0; k < 3; k++) { const wy = top + 32 + k * 52; if (wy + 18 < bot - 16) a9Win(B, cx - 6, wy, 12, 18); }
  if (flag) a9Flag(B, cx - 1, top - rh - 20, '#a81a2a', 0); }
function a9Banner(B, x, y) { const W = 28, H = 84; for (let ly = 0; ly < H; ly++) for (let lx = 0; lx < W; lx++) { if (ly > H - 12 && Math.abs(lx - W / 2 + 0.5) < (ly - (H - 12)) * 1.2) continue;
    let k = 0.9 + 0.22 * Math.sin(lx / W * Math.PI * 2 + 0.6) - lx / W * 0.15; if (lx < 2 || lx > W - 3) k *= 0.8; let c = a8Sh(A9C.red, k);
    if (lx === 3 || lx === W - 4 || ly === 6 || ly === H - 15) c = a8Sh(A9C.gd, k);
    const cxl = lx - W / 2 + 0.5; if ((Math.abs(cxl) < 2 && ly > 14 && ly < 58) || (Math.abs(ly - 30) < 2 && Math.abs(cxl) < 9)) c = a8Sh(A9C.wh, k);
    B.px(x + lx, y + ly, c); }
  a8Box(B, x - 3, y - 3, W + 6, 4, A9C.gd); a8Sph(B, x - 3, y - 1, 2.5, 2.5, A9C.gd); a8Sph(B, x + W + 2, y - 1, 2.5, 2.5, A9C.gd); }
function* a9CastleG() { const B = a8Buf(800, 540), gx = 400;
  // torres traseras
  yield* a9Tower(B, 140, 120, 400, 44, 92, 61, 1); yield* a9Tower(B, 660, 120, 400, 44, 92, 62, 1);
  // torreón principal
  yield* a9Wall(B, 180, 140, 440, 380, A9C.st, { bw: 22, bh: 12, sd: 63, shade: (X, Y) => 0.95 - (X - 180) / 440 * 0.14 + (Y < 150 ? 0.1 : 0), moss: 470 });
  for (let X = 180; X < 620; X++) { const up = Math.floor((X - 180) / 12) % 2 === 0, hh = up ? 13 : 4, lx = (X - 180) % 12;
    for (let Y = 140 - hh; Y < 140; Y++) B.px(X, Y, a8Sh(A9C.st, (Y === 140 - hh ? 1.3 : Y === 141 - hh ? 1.1 : 0.95) * (up ? (lx === 0 ? 1.1 : lx === 11 ? 0.7 : 1) : 0.8))); }
  for (let X = 180; X < 620; X++) for (let Y = 140; Y < 146; Y++) B.mul(X, Y, 0.72 + (Y - 140) * 0.05);
  // zócalo del torreón
  for (let Y = 508; Y < 536; Y++) for (let X = 176; X < 624; X++) { const by = (Y - 508) % 14, bx = Math.floor((X + (Y >= 522 ? 13 : 0)) / 26); B.px(X, Y, by === 13 || (X + (Y >= 522 ? 13 : 0)) % 26 === 0 ? a8mul(A9C.st, 0.4) : a8Sh(A9C.st, (0.72 + R7.h(bx, Y >= 522, 64) * 0.16) * (by === 0 ? 1.18 : 1))); }
  yield;
  // torre central (por delante del torreón; tejado más bajo para que entre en el cuadro)
  yield* a9Tower(B, 400, 64, 240, 52, 58, 65, 0);
  for (let k = 0; k < 5; k++) { if (k === 2) continue; const x = 220 + k * 84; a9Win(B, x, 198, 20, 30); a9Win(B, x, 298, 20, 30); }
  a9Banner(B, 280, 162); a9Banner(B, 492, 162);
  a9Ivy(B, 196, 330, 506, 71, 18); a9Ivy(B, 604, 360, 506, 72, 14);
  yield;
  // torres delanteras
  yield* a9Tower(B, 120, 240, 536, 56, 100, 66, 1); yield* a9Tower(B, 680, 240, 536, 56, 100, 67, 1);
  // portón: dovelas, puertas de roble y rastrillo
  const inG = (X, Y, R) => { const dx = X + 0.5 - gx, dy = Y + 0.5 - 420; return Y >= 420 ? Math.abs(dx) < R : dx * dx + dy * dy * 1.6 <= R * R; };
  for (let Y = 372; Y < 536; Y++) for (let X = gx - 62; X < gx + 62; X++) { if (!inG(X, Y, 58) || inG(X, Y, 44)) continue; const a = Math.atan2(Y - 420, X - gx), seg = Math.floor((a + Math.PI) / 0.2);
    const edge = ((a + Math.PI) / 0.2) % 1 < 0.1 || !inG(X, Y, 57); B.px(X, Y, edge ? a8mul(A9C.st, 0.4) : a8Sh(A9C.st, (Y < 420 ? 1.12 : 0.98) * (0.88 + R7.h(seg, 3, 68) * 0.2) * (X < gx ? 1.06 : 0.9))); }
  a8Box(B, gx - 8, 368, 16, 18, a8Sh(A9C.st, 1.1));
  for (let Y = 376; Y < 536; Y++) for (let X = gx - 44; X < gx + 44; X++) { if (!inG(X, Y, 44)) continue; const lx = X - (gx - 44), pl = Math.floor(lx / 11), pa = lx % 11;
    let k = 0.86 + R7.h(pl, 1, 69) * 0.16 + (a8vn(X * 3, Y * 0.3, 69 + pl, 4) - 0.5) * 0.18; if (pa === 10) k = 0.45; else if (pa === 0) k *= 1.12; if (X === gx || X === gx - 1) k = 0.35;
    let c = a8Sh(A8K('#6a4426'), k * (1 - Math.max(0, 470 - Y) / 260)); if ((Y - 400) % 34 < 5 && Y > 396) c = a8Sh(A8W.ir, (Y - 400) % 34 === 0 ? 1.2 : 0.85);
    if ((Y - 400) % 34 === 2 && pa === 5) c = a8Sh(A8W.gd, 1.1);
    const gxl = ((X - gx + 600) % 13), gyl = ((Y - 376) % 15); if (Y < 488 && (gxl < 2 || gyl < 2)) c = a8Sh(A8W.irD, gxl === 0 || gyl === 0 ? 1.25 : 0.9);
    B.px(X, Y, c); }
  for (let X = gx - 44; X < gx + 44; X += 13) if (inG(X, 488, 44)) for (let d = 0; d < 6; d++) { B.px(X + (d < 3 ? 0 : 1), 488 + d, a8Sh(A8W.irD, 1.1 - d * 0.1)); }
  // antorchas
  for (const tx of [334, 466]) { B.rect(tx - 1, 452, 3, 12, A8W.irD); a8Box(B, tx - 5, 446, 11, 5, A8W.ir); a8Glow(B, tx, 436, 22, '#ffb040', 0.32); a8Fire(B, tx, 447, 10, 16, 0, tx); }
  yield* B.outlineG('#1a1622'); return B.canvas(); }

// ---------- torre del mago (84×176 → 168×352), runas y orbe que laten ----------
function* a9MageG(f) { const B = a8Buf(168, 352), cx = 84, ST = A8K('#6e6294'), RF = A8K('#6c3cb0'), CY = A8K('#7aeaff'), GD = A8W.gd, pulse = 0.65 + 0.35 * Math.sin(f / 4 * Math.PI * 2);
  yield* a9Wall(B, 20, 112, 128, 232, ST, { bw: 16, bh: 10, sd: 31, shade: a9CylShade(cx, 64), xm: a9CylMap(cx, 64) });
  // runas talladas que brillan
  const RUNE = [[0, 0, 0, 6], [0, 0, 4, 2], [0, 3, 3, 3], [4, 0, 4, 6], [0, 6, 4, 6], [2, 0, 2, 6], [0, 2, 4, 2], [0, 4, 4, 4]];
  for (let i = 0; i < 9; i++) { const rx = 30 + i * 12 + (i > 4 ? 6 : 0), ry = 134 + (i % 2) * 4; if (rx > 136) continue; for (let s = 0; s < 3; s++) { const g = RUNE[Math.floor(R7.h(i, s, 33) * RUNE.length)]; B.line(rx + g[0], ry + g[1], rx + g[2], ry + g[3], a8mix(CY, [255, 255, 255], 0.3 * pulse), 1, 0.55 + 0.4 * pulse); } a8Glow(B, rx + 2, ry + 3, 7, '#7aeaff', 0.12 * pulse); }
  // banda dorada bajo el tejado
  for (let Y = 112; Y < 126; Y++) for (let X = 10; X < 158; X++) { const u = (X - 10) / 148; let k = 0.6 + 0.58 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.1)), 0.8) - 0.3 * u; const ly = Y - 112;
    B.px(X, Y, ly < 3 || ly > 10 ? a8Sh(GD, k * (ly < 1 || ly === 11 ? 1.2 : 1)) : a8Sh(A8K('#3a2c5a'), k * (ly === 3 ? 0.7 : 1))); }
  for (let X = 16; X < 154; X += 10) a8Sph(B, X, 118.5, 2.2, 2.2, CY, (k) => k * (0.8 + 0.4 * pulse));
  yield;
  // tejado con estrellas doradas y una luna
  yield* a9Cone(B, cx, 116, 80, 108, RF, 34, (X, Y, c, u) => { const h = R7.h(X >> 1, Y >> 1, 35); if (h < 0.006) return a8mix(GD, [255, 255, 255], 0.4); if (h < 0.012) return GD;
    const dm = Math.hypot(X - 104, Y - 70), dm2 = Math.hypot(X - 108, Y - 67); if (dm < 7 && dm2 > 6) return a8Sh(A8K('#f2dc8a'), 1.05 - (X - 98) / 40); return null; });
  for (const [sx, sy] of [[66, 64], [88, 92], [58, 100], [112, 98], [80, 40]]) { B.px(sx, sy, A8K('#fff6c0')); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) B.px(sx + dx, sy + dy, GD); }
  // ventanas con marco dorado
  for (const [wx, wy] of [[44, 158], [108, 158], [76, 218]]) a9Win(B, wx, wy, 16, 26, A8K('#b8a050'), ['#e6fbff', '#3a7ad8']);
  // puerta en arco con runas alrededor y escalones
  a8Box(B, 60, 340, 48, 6, a8Sh(A8W.st, 0.9)); a8Box(B, 64, 334, 40, 6, A8W.st);
  for (let Y = 290; Y < 334; Y++) for (let X = 64; X < 104; X++) { if (!a9InArch(X, Y, 64, 290, 40, 44)) continue; if (a9InArch(X, Y, 70, 296, 28, 38)) { const pl = Math.floor((X - 70) / 7), pa = (X - 70) % 7;
      let c = a8Sh(A8K('#4a2c74'), (pa === 6 ? 0.55 : pa === 0 ? 1.15 : 0.9 + R7.h(pl, 1, 36) * 0.15) * (0.8 + (Y - 296) / 190)); if (Y === 310 || Y === 324) c = a8Sh(GD, 0.95); B.px(X, Y, c); }
    else { const a = Math.atan2(Y - 310, X - 84), seg = Math.floor((a + Math.PI) / 0.32); B.px(X, Y, ((a + Math.PI) / 0.32) % 1 < 0.14 ? a8mul(ST, 0.5) : a8Sh(ST, (X < 84 ? 1.15 : 0.85) * (0.9 + R7.h(seg, 2, 37) * 0.2))); } }
  a8Sph(B, 92, 316, 2, 2, GD); for (let i = 0; i < 7; i++) { const a = Math.PI * (1 + i / 6), rx = 84 + Math.cos(a) * 23, ry = 312 + Math.sin(a) * 23; B.px(rx, ry, a8mix(CY, [255, 255, 255], 0.4), 0.5 + 0.5 * pulse); a8Glow(B, rx, ry, 4, '#7aeaff', 0.25 * pulse); }
  // orbe flotante con anillo y chispas
  a8Glow(B, cx, 6, 18, '#7aeaff', 0.32 * pulse + 0.1); a8Sph(B, cx, 6, 5, 5, CY); B.px(cx - 2, 3, A8K('#ffffff')); B.px(cx - 1, 3, A8K('#ffffff'));
  for (let i = 0; i < 4; i++) { const a = f / 4 * Math.PI * 2 + i * Math.PI / 2; B.px(cx + Math.cos(a) * 9, 7 + Math.sin(a) * 3, a8mix(CY, [255, 255, 255], 0.6)); }
  yield* B.outlineG('#160f24'); return B.canvas(); }

// ---------- choza de la bruja (56×64 → 112×128), humo verde y ventana que parpadea ----------
function a9Hut(f) { const B = a8Buf(112, 128), WD = A8K('#6a4a2c'), TH = A8K('#5e5c2c'), MO = A8K('#4a6a2a'), GL = A8K('#7aff6a');
  // pilotes con hongos
  for (const x of [20, 44, 68, 92]) { a8Wood(B, x - 3, 80, 7, 44, A8K('#4e3620'), true, 7, x); B.rect(x - 4, 120, 9, 4, a8mul(MO, 0.8)); B.ell(x + 4, 110, 3, 2, A8K('#c84a3a')); B.px(x + 3, 109, A8K('#ffe0d0')); }
  B.line(18, 84, 90, 120, A8K('#3e2a18'), 2); B.line(94, 84, 22, 120, A8K('#3e2a18'), 2);
  // escalera hasta la puerta
  for (let y = 86; y < 122; y += 7) a8Box(B, 50, y, 14, 3, A8K('#7a5a34')); B.rect(49, 84, 2, 38, A8K('#4e3620')); B.rect(63, 84, 2, 38, A8K('#4e3620'));
  // cabaña de tablones torcidos
  a8Wood(B, 12, 48, 88, 36, WD, false, 6, 41, (k, lx, ly) => k * (1 - lx / 88 * 0.2)); B.rect(12, 82, 88, 3, A8K('#3e2a18'));
  B.rect(46, 58, 20, 26, A8K('#24160c')); a8Wood(B, 48, 60, 16, 24, A8K('#4a3018'), true, 5, 42); a8Sph(B, 60, 72, 1.5, 1.5, A8W.gd);
  const fl = f === 1 ? 0.75 : 1; B.rect(74, 54, 18, 16, A8K('#2e2014')); B.fill(76, 56, 14, 12, (lx, ly) => a8mix(a8mix(A8K('#e6ffd0'), GL, Math.hypot(lx - 7, ly - 6) / 8), [20, 60, 20], 1 - fl)); B.rect(82, 56, 2, 12, A8K('#2e2014')); B.rect(76, 61, 14, 1, A8K('#2e2014'));
  a8Glow(B, 83, 62, 22, '#7aff6a', 0.22 * fl);
  // calavera y hierbas colgando
  a8Sph(B, 30, 66, 4, 3.5, A8K('#e8e0c8')); B.rect(28, 65, 2, 2, A8K('#1a1410')); B.rect(31, 65, 2, 2, A8K('#1a1410')); B.rect(28, 69, 5, 2, A8K('#d0c8b0'));
  for (const [hx, c] of [[18, '#6a8a3a'], [38, '#8a5a8a'], [70, '#a08a3a'], [96, '#5a7a2a']]) { B.line(hx, 52, hx, 58, A8K('#3a2a1a'), 1); for (let i = 0; i < 5; i++) B.px(hx - 2 + i, 58 + (i % 3), A8K(c)); }
  // tejado de paja con musgo
  a8Poly(B, [[4, 54], [56, 8], [108, 54]], (x, y) => { const u = (x - 4) / 104, n = a8vn(x * 0.6, y * 2.4, 43, 3), m = a8vn(x, y, 44, 10); let k = (x < 56 ? 1.08 : 0.74) * (0.8 + n * 0.4) * (y > 50 ? 0.75 : 1);
    if ((y + Math.round((x < 56 ? -x : x) * 0.85)) % 9 === 0) k *= 0.78; let c = a8Sh(TH, k); if (m > 0.6) c = a8mix(c, a8Sh(MO, k), 0.7); return c; });
  for (let x = 6; x < 106; x += 3) { const d = 2 + Math.floor(R7.h(x, 1, 45) * 5); B.line(x, 53, x, 53 + d, a8Sh(R7.h(x, 2, 45) < 0.4 ? MO : TH, 0.7), 1); }
  // chimenea torcida y humo verdoso
  a8Stone(B, 72, 14, 12, 22, A8W.stD, 6, 5, 46); a8Box(B, 70, 12, 16, 4, A8W.st);
  for (let i = 0; i < 4; i++) { const t = ((i + f / 3) / 4), sx = 78 + Math.sin(t * 6 + 1) * 4 + t * 10, sy = 10 - t * 10; B.ell(sx, sy, 3 + t * 4, 2 + t * 3, A8K('#a8c8a0'), 0.4 * (1 - t)); }
  return a8Done(B, '#140e0a'); }

// ---------- barco (92×84 → 184×168) ----------
function a9Ship() { const B = a8Buf(184, 168), WD = A8K('#7a4a26'), SL = A8K('#efe6d2'), RD = A8K('#a4202c'), RO = A8K('#8a7650');
  // casco de tablas curvas
  a8Poly(B, [[10, 114], [174, 114], [158, 152], [32, 152]], (x, y) => { const ly = y - 114, st = Math.floor(ly / 6), sa = ly % 6, u = (x - 10) / 164;
    let k = (0.95 + R7.h(st, Math.floor(x / 26), 47) * 0.12 + (a8vn(x * 0.3, y * 2, 47, 4) - 0.5) * 0.15) * (1 - u * 0.18); if (sa === 5) k = 0.55; else if (sa === 0) k *= 1.12; if (ly > 30) k *= 0.8;
    return a8Sh(WD, k); });
  a8Box(B, 8, 110, 168, 6, A8K('#9a6a3a')); B.rect(10, 110, 164, 1, A8K('#d8b070')); B.rect(30, 148, 130, 4, A8K('#2a1a10'));
  for (let x = 14; x < 172; x += 10) B.rect(x, 104, 2, 7, A8K('#5a3a20')); B.rect(12, 103, 160, 2, A8K('#9a6a3a'));
  for (let k = 0; k < 5; k++) { const px = 52 + k * 20; a8Sph(B, px, 134, 4, 4, A8W.gd); B.ell(px, 134, 2.6, 2.6, A8K('#1e140c')); B.px(px - 1, 133, A8K('#3a2a1a')); }
  // mástiles
  a8Wood(B, 87, 12, 6, 104, A8K('#6a4424'), true, 6, 48); a8Wood(B, 50, 44, 5, 72, A8K('#6a4424'), true, 5, 49);
  a8Box(B, 80, 30, 20, 5, A8K('#7a5030'));
  // jarcia
  B.line(92, 12, 176, 114, RO, 1); B.line(90, 12, 12, 114, RO, 1); for (let i = 1; i < 6; i++) { const t = i / 6; B.line(90 - t * 78 + 2, 12 + t * 102, 92 + t * 84 - 2, 12 + t * 102, RO, 1, 0.35); }
  // velas con panzas y costuras
  const sail = (pts, x0, x1, dark) => a8Poly(B, pts, (x, y) => { const u = (x - x0) / (x1 - x0); let k = (0.82 + 0.3 * Math.sin(u * Math.PI)) * (dark ? 0.9 : 1); if ((y - 10) % 16 === 0) k *= 0.85; if (Math.abs(x - x0) < 2) k *= 0.8; return a8Sh(SL, k); });
  sail([[96, 16], [148, 28], [144, 96], [96, 92]], 96, 148); sail([[56, 44], [84, 52], [84, 100], [56, 100]], 56, 84, 1);
  a8Box(B, 94, 14, 56, 3, A8K('#6a4424')); a8Box(B, 54, 42, 32, 3, A8K('#6a4424'));
  a8Sph(B, 124, 56, 10, 10, RD); B.rect(122, 48, 4, 17, SL); B.rect(116, 54, 17, 4, SL);
  a9Flag(B, 89, -2 + 4, '#a4202c', 1);
  return a8Done(B, '#1a120c'); }

// ---------- volcán (260×170 → 520×340), lava que corre y humo ----------
function* a9VolcG(f) { const W = 520, H = 340, cx = 260, B = a8Buf(W, H), RK = A8K('#3e2a26'), AS = A8K('#4a3e3a');
  // ríos de lava (se usan para la luz de borde)
  const RIV = []; for (let k = 0; k < 9; k++) { const x0 = cx - 38 + k * 9.5, len = 150 + R7.h(k, 1, 51) * 120, wob = R7.h(k, 2, 51) * 10; RIV.push({ x0, len, wob, k }); }
  const rivX = (r, y) => r.x0 + (r.x0 - cx) * (y - 68) / 112 + Math.sin(y * 0.075 + r.k) * 3.5 + r.wob;
  for (let Y = 56; Y < H; Y++) { const t = (Y - 56) / (H - 56), half = 46 + t * 214 + Math.sin(Y * 0.15) * 3;
    let near = []; for (const r of RIV) if (Y > 66 && Y < 66 + r.len + 10) near.push([rivX(r, Y), Math.max(0, 1 - (Y - 66) / (r.len + 10))]);
    for (let X = Math.round(cx - half); X <= Math.round(cx + half); X++) { const sx = (X + 0.5 - cx) / half, g = a8vn(X * 0.8, Y * 0.18, 52, 7), n = a8vn(X, Y, 53, 4), rid = Math.abs((((sx + 1) * 9 + (g - 0.5) * 0.35) % 1) - 0.5);
      let k = 0.9 - sx * 0.36 - Math.max(0, sx - 0.2) * 0.3 + (n - 0.5) * 0.12 + (rid < 0.06 ? -0.16 : rid < 0.14 ? 0.08 : 0) * Math.min(1, (Y - 70) / 60); if (Y > H - 20) k *= 0.75 + (H - Y) / 80;
      let c = a8Sh(a8mix(RK, AS, Math.max(0, a8vn(X, Y, 54, 16) - 0.55) * 1.4 * Math.min(1, (Y - 140) / 120)), k);
      let gl = 0; for (const [x, w] of near) { const d = Math.abs(X - x); if (d < 14) gl = Math.max(gl, w * (1 - d / 14) ** 2); } if (gl > 0) c = a8mix(c, A8K('#ff6a1a'), 0.36 * gl);
      if (Y < 92) c = a8mix(c, A8K('#ff5a1a'), 0.3 * (1 - (Y - 56) / 36) * (1 - Math.abs(sx)));
      B.px(X, Y, c); } if (Y % 8 === 0) yield; }
  // rocas sueltas en la falda
  for (let i = 0; i < 26; i++) { const y = 230 + R7.h(i, 1, 55) * 100, x = cx + (R7.h(i, 2, 55) - 0.5) * (y - 56) * 1.7; if (B.has(x, y)) a8Sph(B, x, y, 3 + R7.h(i, 3, 55) * 4, 2.5 + R7.h(i, 4, 55) * 2.5, RK); }
  yield;
  // lava
  for (const r of RIV) for (let Y = 66; Y < 66 + r.len; Y++) { const x = rivX(r, Y), w = 2.4 - (Y - 66) / r.len * 1.2; for (let X = Math.floor(x - w); X <= Math.ceil(x + w); X++) { const d = Math.abs(X + 0.5 - x) / w; if (d > 1) continue;
      const pulse = ((Y * 0.5 - f * 5 + r.k * 3) % 12 + 12) % 12 < 3; B.px(X, Y, d < 0.4 ? (pulse ? A8K('#fff0a0') : A8K('#ffc040')) : d < 0.75 ? A8K('#ff7a1e') : A8K('#c02c0c')); } if (Y % 20 === 0) yield; }
  // cráter
  B.ell(cx, 64, 50, 14, A8K('#2a0a06')); B.ell(cx, 63, 44, 11, A8K('#a8200e')); B.ell(cx, 62, 38, 8, A8K('#ff5a1a')); B.ell(cx, 61, 28, 6, A8K('#ffb040')); B.ell(cx, 60, 15, 3, A8K('#fff0b0'));
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + f * 0.3; B.px(cx + Math.cos(a) * 30, 61 + Math.sin(a) * 6, A8K('#ffe080')); }
  a8Glow(B, cx, 58, 70, '#ff7a2a', 0.22);
  // humo y brasas
  for (let i = 0; i < 6; i++) { const t = ((i + f / 3) / 6), sx = cx + Math.sin(t * 5 + i) * 10 + t * 20, sy = 52 - t * 44, r = 10 + t * 18; B.ell(sx, sy, r, r * 0.6, A8K('#4a4444'), 0.7 * (1 - t * 0.6)); B.ell(sx - r * 0.3, sy - r * 0.2, r * 0.6, r * 0.35, A8K('#5a5252'), 0.3 * (1 - t)); }
  for (let i = 0; i < 10; i++) { const t = ((i * 0.37 + f / 3) % 1), x = cx + (R7.h(i, 1, 56) - 0.5) * 60 * t, y = 56 - t * 50; B.px(x, y, A8K(t < 0.5 ? '#ffe080' : '#ff6a1a')); }
  yield* B.outlineG('#140a08'); return B.canvas(); }

A8_OBJ.castle = { g: () => a9CastleG() };
A8_OBJ.magetower = { n: 4, fps: 4, p: (o, s, f) => a9MageG(f) };
A8_OBJ.witchhut = { n: 3, fps: 3, p: (o, s, f) => a9Hut(f) };
// el barco grande del mundo (92×84); los botes pequeños de otros mapas siguen con el remasterizador
A8_OBJ.boat = { g: (o, s) => s.width === 92 ? (function* () { return a9Ship(); })() : a8RemasterG(s, 'flat') };
A8_OBJ.volcano = { n: 3, fps: 3, p: (o, s, f) => a9VolcG(f) };

// ---------- tirones: ropa del día de los aldeanos ----------
// tfOutfitTick (6zn_v37) rehacía 2 atlas de aldeano por fotograma al cambiar el día (40-65 ms por fotograma a CPU×4
// durante varios segundos). Ahora uno cada 0,25 s y primero los más cercanos; mientras, cada uno lleva la ropa de ayer.
{ const i = V33_TICKS.indexOf(tfOutfitTick); if (i >= 0) { let acc = 0;
    V33_TICKS[i] = function (dt) { if (!G.P || !G.P.cal) return; const d = calDay();
      if (d !== tfDay) { tfDay = d; const P = G.P; tfQ = G.ents.filter(e => e.type === 'npc' && e.def && e.def.tf && !e.remove).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y)); acc = 1; }
      if (!tfQ.length) return; acc += dt || 0.016; if (acc < 0.25) return; acc = 0; const e = tfQ.shift(); if (e && !e.remove) e.atlas = tfAtlas(e.id, tfSetIdx(e.id, d)); }; } }
