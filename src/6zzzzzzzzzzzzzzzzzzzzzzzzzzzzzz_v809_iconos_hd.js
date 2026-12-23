// ============================================================
// 8.09 · Iconos HD de objetos (las dos ediciones, solo ganchos)
// Sergio: «todos los objetos y armaduras… iconos más HD (como las joyas de la 8.07), bien adaptados a sus cuadros, que
// no cause lag… priorizando los que se ven fatal». Los ~4.300 iconos del juego son de 16 px (genIcon). Aquí cada icono
// se convierte a 48 px (×3) con un método propio para pixel art:
//   1. Se quita el contorno negro de 1 px (se vuelve a poner fino al final).
//   2. Escalado ×3 tipo Scale3x (redondea diagonales sin emborronar) y relleno suave: dentro de una misma zona de color
//      el tono se interpola (degradado suave); entre colores distintos se mantiene el borde nítido.
//   3. Luz desde arriba a la izquierda: bisel claro en los bordes de arriba/izquierda, sombra abajo/derecha, brillo
//      especular en las zonas claras y un poco de volumen general.
//   4. Contorno de color oscuro (no negro puro) de 2 px con el borde exterior suavizado y sombra muy suave.
// Rendimiento: nada por fotograma. Los iconos se hacen por páginas de 16 (4×4 de 48 px, ~10 ms cada una) en ratos
// libres, la primera vez que se muestran o al abrir el inventario; mientras tanto se ve el de 16 px y luego se cambia.
// Cada página es un blob (sin data: gigantes). Los iconos que ya traen su propio dibujo HD (comida 7.36, joyas 8.07,
// oficios, etc.) no se tocan: solo se cambia lo que sale del atlas de 16 px.
// ============================================================
const IHD = { S: 3, PER: 16, COLS: 4, page: {}, url: {}, queue: [], qset: new Set(), busy: false, off: false, made: 0, ms: 0 };
const ihdOn = () => !IHD.off && typeof ICON !== 'undefined' && ICON.list && ICON.list.length > 0 && typeof document !== 'undefined';
// --- conversión de un icono de 16 px (Pix) a 48 px (RGBA Uint8ClampedArray) ---
function ihdConvert(p) {
  const W = p.w, H = p.h, S = IHD.S, w = W * S, h = H * S, d = p.d, n = W * H;
  const R = new Float32Array(n), G = new Float32Array(n), B = new Float32Array(n), A = new Uint8Array(n);
  const ol = typeof OUTL !== 'undefined' ? OUTL >>> 0 : 0;
  for (let i = 0; i < n; i++) { const c = d[i] >>> 0, a = c >>> 24; if (a < 40) continue; A[i] = 1; R[i] = c & 255; G[i] = (c >>> 8) & 255; B[i] = (c >>> 16) & 255; }
  // 1) quitar el contorno de 1 px (píxeles del color OUTL que tocan el vacío), si dentro queda algo
  const isOut = new Uint8Array(n); let inner = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!A[i]) continue;
    if ((d[i] >>> 0) === ol || (R[i] + G[i] + B[i] < 70 && Math.abs(R[i] - B[i]) < 20)) { let edge = false; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H || !A[Y * W + X]) { edge = true; break; } } if (edge) { isOut[i] = 1; continue; } }
    inner++; }
  if (inner >= 6) for (let i = 0; i < n; i++) if (isOut[i]) A[i] = 0;
  const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? -1 : (A[y * W + x] ? y * W + x : -1);
  const same = (i, j) => i === j || (i >= 0 && j >= 0 && Math.abs(R[i] - R[j]) + Math.abs(G[i] - G[j]) + Math.abs(B[i] - B[j]) < 6) || (i < 0 && j < 0);
  // 2) Scale3x: índice de origen de cada píxel grande
  const src = new Int32Array(w * h).fill(-1);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const E = at(x, y), Bq = at(x, y - 1), D = at(x - 1, y), F = at(x + 1, y), Hq = at(x, y + 1), Aq = at(x - 1, y - 1), Cq = at(x + 1, y - 1), Gq = at(x - 1, y + 1), Iq = at(x + 1, y + 1);
    const o = Array(9).fill(E);
    if (!same(Bq, Hq) && !same(D, F)) {
      o[0] = same(D, Bq) ? D : E; o[1] = (same(D, Bq) && !same(E, Cq)) || (same(Bq, F) && !same(E, Aq)) ? Bq : E; o[2] = same(Bq, F) ? F : E;
      o[3] = (same(D, Bq) && !same(E, Gq)) || (same(D, Hq) && !same(E, Aq)) ? D : E; o[5] = (same(Bq, F) && !same(E, Iq)) || (same(Hq, F) && !same(E, Cq)) ? F : E;
      o[6] = same(D, Hq) ? D : E; o[7] = (same(D, Hq) && !same(E, Iq)) || (same(Hq, F) && !same(E, Gq)) ? Hq : E; o[8] = same(Hq, F) ? F : E; }
    for (let k = 0; k < 9; k++) src[(y * S + ((k / 3) | 0)) * w + x * S + (k % 3)] = o[k]; }
  const out = new Uint8ClampedArray(w * h * 4), M = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) if (src[i] >= 0) M[i] = 1;
  // borrosidad de la máscara (para el bisel)
  const Bl = new Float32Array(w * h), tmp = new Float32Array(w * h), r = 3;
  for (let y = 0; y < h; y++) { let s = 0; for (let x = -r; x <= r; x++) s += x >= 0 && x < w ? M[y * w + x] : 0; for (let x = 0; x < w; x++) { tmp[y * w + x] = s / (2 * r + 1); const a = x - r, b = x + r + 1; if (a >= 0) s -= M[y * w + a]; if (b < w) s += M[y * w + b]; } }
  for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += y >= 0 && y < h ? tmp[y * w + x] : 0; for (let y = 0; y < h; y++) { Bl[y * w + x] = s / (2 * r + 1); const a = y - r, b = y + r + 1; if (a >= 0) s -= tmp[a * w + x]; if (b < h) s += tmp[b * w + x]; } }
  const mb = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 0 : Bl[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, s = src[i]; if (s < 0) continue;
    let cr = R[s], cg = G[s], cb = B[s];
    // relleno suave: interpolación bilineal con los vecinos del mismo tono
    const fx = (x + 0.5) / S - 0.5, fy = (y + 0.5) / S - 0.5, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
    let sr = 0, sg = 0, sb = 0, sw = 0;
    for (let k = 0; k < 4; k++) { const X = x0 + (k & 1), Y = y0 + (k >> 1), j = at(X, Y); if (j < 0) continue; if (Math.abs(R[j] - cr) + Math.abs(G[j] - cg) + Math.abs(B[j] - cb) > 90) continue;
      const wt = ((k & 1) ? tx : 1 - tx) * ((k >> 1) ? ty : 1 - ty); sr += R[j] * wt; sg += G[j] * wt; sb += B[j] * wt; sw += wt; }
    if (sw > 0.05) { cr = cr * 0.35 + sr / sw * 0.65; cg = cg * 0.35 + sg / sw * 0.65; cb = cb * 0.35 + sb / sw * 0.65; }
    // luz: bisel + volumen
    const gx = mb(x + 1, y) - mb(x - 1, y), gy = mb(x, y + 1) - mb(x, y - 1), edge = 1 - Bl[i];
    const lit = (gx + gy) * 0.7071 * 2.2, vol = ((w - x) + (h - y)) / (w + h) - 0.5;
    let f = 1 + Math.max(-0.42, Math.min(0.42, lit * 0.55)) * Math.min(1, edge * 2.2) + vol * 0.16;
    cr *= f; cg *= f; cb *= f;
    // brillo especular en los bordes claros de arriba a la izquierda
    const lum = (cr * 0.3 + cg * 0.59 + cb * 0.11);
    if (lit > 0.18 && edge > 0.2 && lum > 70) { const k = Math.min(0.38, (lit - 0.18) * 0.9) * (lum > 150 ? 1 : 0.6); cr += (255 - cr) * k; cg += (255 - cg) * k; cb += (255 - cb) * k; }
    out[i * 4] = cr; out[i * 4 + 1] = cg; out[i * 4 + 2] = cb; out[i * 4 + 3] = 255; }
  // 4) contorno oscuro de color (2 px, el de fuera suave) y sombra
  const near = (x, y, rad) => { let best = -1, bd = 99; for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const j = Y * w + X; if (src[j] < 0) continue; const dd = dx * dx + dy * dy; if (dd < bd) { bd = dd; best = j; } } return [best, bd]; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (src[i] >= 0) continue;
    const [j, dd] = near(x, y, 2); if (j >= 0 && dd <= 5) { const s = src[j], k = 0.22; out[i * 4] = 10 + R[s] * k; out[i * 4 + 1] = 6 + G[s] * k; out[i * 4 + 2] = 10 + B[s] * k; out[i * 4 + 3] = dd <= 2 ? 255 : (dd <= 4 ? 200 : 90); continue; }
    const [j2, d2] = near(x - 2, y - 3, 2); if (j2 >= 0 && d2 <= 4) { out[i * 4 + 3] = 46; } }
  return out;
}
// --- la comida se queda como está (pedido de Sergio: «la comida, sus iconos actuales, eso no cambies») ---
const IHD_FOODK = new Set(['comida', 'food', 'cake', 'coc736', 'ofi', 'crop', 'fruit', 'meat', 'fish', 'bread', 'sv3']);
const IHD_NOFOOD = new Set(['potion', 'potion2', 'scroll', 'book', 'gem', 'card', 'flag', 'star', 'gel']);
let IHD_SKIP = null;
function ihdSkip(gi) { if (!IHD_SKIP) { IHD_SKIP = new Set(); for (const id in ITEMS) { const I = ITEMS[id], sp = I && I.icon; if (!sp) continue; const k = sp[0];
    if (IHD_FOODK.has(k) || I.food || (I.t === 'cons' && I.heal && !IHD_NOFOOD.has(k))) { const i = ICON.keys[iconKey(sp)]; if (i !== undefined) IHD_SKIP.add(i); } } }
  return IHD_SKIP.has(gi); }
// --- páginas ---
function ihdIdx(spec) { return ICON.keys[iconKey(spec)]; }
function ihdBuild(pg) { if (IHD.page[pg]) return; const t0 = performance.now(), S = IHD.S, sz = 16 * S, C8 = IHD.COLS;
  const cvs = document.createElement('canvas'); cvs.width = C8 * sz; cvs.height = Math.ceil(IHD.PER / C8) * sz; const x = cvs.getContext('2d'); const img = x.createImageData(sz, sz);
  for (let k = 0; k < IHD.PER; k++) { const gi = pg * IHD.PER + k, s = ICON.list[gi]; if (!s) break; if (ihdSkip(gi)) continue; let p = null; try { p = genIcon(s); } catch (e) { }
    if (!p || p.w !== 16) continue; try { img.data.set(ihdConvert(p)); x.putImageData(img, (k % C8) * sz, ((k / C8) | 0) * sz); } catch (e) { errOnce('ihd1', e); } }
  IHD.page[pg] = cvs; IHD.made++; IHD.ms += performance.now() - t0;
  cvs.toBlob(b => { if (!b) return; IHD.url[pg] = URL.createObjectURL(b); ihdSwap(pg); }, 'image/png'); }
function ihdPump() { IHD.busy = false; const t0 = performance.now();
  while (IHD.queue.length && performance.now() - t0 < 12) { const pg = IHD.queue.shift(); IHD.qset.delete(pg); try { ihdBuild(pg); } catch (e) { errOnce('ihd2', e); IHD.page[pg] = 1; } }
  if (IHD.queue.length) ihdKick(); }
function ihdKick() { if (IHD.busy) return; IHD.busy = true; (window.requestIdleCallback ? requestIdleCallback(ihdPump, { timeout: 300 }) : setTimeout(ihdPump, 30)); }
function ihdWant(pg) { if (IHD.page[pg] || IHD.qset.has(pg)) return; IHD.qset.add(pg); IHD.queue.push(pg); ihdKick(); }
function ihdStyle(gi, size) { const pg = (gi / IHD.PER) | 0, k = gi % IHD.PER, C8 = IHD.COLS, rows = Math.ceil(IHD.PER / C8), c = k % C8, rr = (k / C8) | 0;
  return `width:${size}px;height:${size}px;background-image:url(${IHD.url[pg]});background-size:${C8 * size}px ${rows * size}px;background-position:${-c * size}px ${-rr * size}px`; }
// cambiar en pantalla los iconos de 16 px que ya se dibujaron cuando su página está lista
function ihdSwap(pg) { try { for (const el of document.querySelectorAll('i.ico[data-ihd="' + pg + '"]')) { const gi = +el.dataset.ihdi, size = parseFloat(el.style.width) || 32, fl = el.style.filter; el.setAttribute('style', ihdStyle(gi, size)); if (fl) el.style.filter = fl; el.classList.add('ihd'); el.removeAttribute('data-ihd'); } } catch (e) { errOnce('ihd3', e); } }
// lo que devuelve el iconHTML original para este icono (para saber si otro gancho ya puso su propio dibujo)
function ihdBase(spec, size, extra) { const i = ICON.keys[iconKey(spec)]; if (i === undefined) return null;
  return `<i class="ico ${extra}" style="width:${size}px;height:${size}px;background-position:${-(i % ICON.cols) * size}px ${-Math.floor(i / ICON.cols) * size}px;background-size:${ICON.cols * size}px ${ICON.rows * size}px"></i>`; }
hookAround('iconHTML', (next, spec, size = 32, extra = '') => {
  const res = next(spec, size, extra); if (!ihdOn() || !spec) return res;
  try { if (res !== ihdBase(spec, size, extra)) return res; const gi = ihdIdx(spec); if (gi === undefined || ihdSkip(gi)) return res; const pg = (gi / IHD.PER) | 0;
    if (IHD.url[pg]) return `<i class="ico ihd ${extra}" style="${ihdStyle(gi, size)}"></i>`;
    ihdWant(pg); return res.replace('<i class="ico', `<i data-ihd="${pg}" data-ihdi="${gi}" class="ico`); } catch (e) { errOnce('ihd4', e); return res; } });
// preparar en ratos libres los iconos de lo que llevas (inventario y equipo) al entrar al juego
hookAfter('startGame', () => { try { const P = G.P; if (!P || !ihdOn()) return; const ids = new Set(); for (const s of (P.inv || [])) if (s && s.id) ids.add(s.id); for (const k in (P.gear || {})) { const g = P.gear[k]; if (g) ids.add(g.id || g); }
  for (const id of ids) { const I = ITEMS[id]; if (!I || !I.icon) continue; const gi = ihdIdx(I.icon); if (gi !== undefined) ihdWant((gi / IHD.PER) | 0); } } catch (e) { errOnce('ihd5', e); } });
{ const st = document.createElement('style'); st.textContent = '.ico.ihd{image-rendering:auto!important;background-repeat:no-repeat}'; document.head.appendChild(st); }

// ---------- cosméticos: cada prenda con su propio dibujo (antes 513 tenían la misma percha) ----------
// El icono es un maniquí: la silueta suave de tu cuerpo (tu género y tu estructura, sin armadura, quieto) y encima la
// prenda a todo color. Para saber qué píxeles son la prenda se dibuja el personaje con y sin el cosmético con dos juegos
// de colores de piel, pelo y ropa (así no se pierden las partes del mismo color que la ropa de base). Usa el motor HD del
// juego (heroLook/drawHero, como el Armario 7.28), de espaldas para capas y alas, y se encuadra en la zona de la prenda.
// Se dibujan pocas a la vez, en ratos libres, y se guardan (máx. 600).
const CSI = { th: new Map(), q: [], qs: new Set(), run: false };
function csiFix() { for (const id in ITEMS) { const I = ITEMS[id]; if (I && I.t === 'cos' && I.cos && I.icon && I.icon[0] === 'hanger' && typeof COSM !== 'undefined' && COSM[I.cos]) I.icon = ['cosi', I.cos]; } }
csiFix();
hookAround('genIcon', (next, spec) => spec && spec[0] === 'cosi' ? next(['hanger']) : next(spec));
function csiKey(cid) { const a = (G.P && G.P.app) || {}; return cid + '|' + (a.g || '') + '|' + JSON.stringify(a.body || a.bt || 0) + '|' + (a.hs | 0); }
function csiApp(base, alt) { const a = Object.assign({}, base), ck = Object.keys(CLOTH), hk = Object.keys(HAIRS);
  const pick = (L, avoid, k) => L.find((v, i) => i % 3 === k && v !== avoid) || L.find(v => v !== avoid);
  a.skin = alt ? (a.skin + 3) % SKINS.length : a.skin; a.hair = alt ? pick(hk, a.hair, 1) : a.hair; delete a.hair2;
  a.top = [a.top[0], alt ? pick(ck, a.top[1], 2) : a.top[1]]; a.bot = [a.bot[0], alt ? pick(ck, a.bot[1], 1) : a.bot[1]]; a.shoe = [a.shoe[0], alt ? pick(ck, a.shoe[1], 0) : a.shoe[1]]; return a; }
function csiThumb(cid) { const P = G.P, c = COSM[cid]; if (!P || !c) return null; const k = csiKey(cid); let u = CSI.th.get(k); if (u) return u;
  const slot = c.slot, base = normApp(P.app), gear = gearTiers(Object.assign({}, P, { equip: {} })), row = slot === 'back' ? 3 : 0;
  // capa HD a 2× del motor (hdEnsure, la misma que se ve en el juego) si está; si no, la normal
  const px = (app, cos) => { const A = buildAtlas(heroLook(P.cls, app, gear, cos, { hideHelm: 1 }), ['idle'], drawHero), col = A.idx.idle;
    const hd = !!(A.hdL && typeof hdEnsure === 'function' && hdEnsure(A, col, row, true) && A.hd), hl = typeof HD_LIVE !== 'undefined' ? HD_LIVE.indexOf(A) : -1; if (hl >= 0) HD_LIVE.splice(hl, 1); const k = hd ? 2 : 1, w = A.fw * k, h = A.fh * k, t = mkCanvas(w, h), g = t.getContext('2d');
    g.drawImage(hd ? A.hd : A.img, col * w, row * h, w, h, 0, 0, w, h); return { w, h, d: new Uint32Array(g.getImageData(0, 0, w, h).data.buffer) }; };
  const a0 = csiApp(base, 0), a1 = csiApp(base, 1), A1 = px(a0, { [slot]: cid }), A0 = px(a0, {}), B1 = px(a1, { [slot]: cid }), B0 = px(a1, {});
  const w = A1.w, h = A1.h, out = new Uint32Array(w * h); let x0 = w, y0 = h, x1 = -1, y1 = -1, bx0 = w, bx1 = -1, by0 = h, by1 = -1;
  const MAN = [0x9a, 0x8e, 0xb0];   // maniquí: gris lila translúcido (que no tape las prendas oscuras)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, p = A1.d[i]; if (!(p >>> 24)) continue;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    if (p !== A0.d[i] || (B1.d[i] !== B0.d[i] && (B1.d[i] >>> 24))) { out[i] = p; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    else { const l = ((p & 255) * 0.3 + ((p >>> 8) & 255) * 0.59 + ((p >>> 16) & 255) * 0.11) / 255, f = 0.8 + l * 0.4; out[i] = (0x48 << 24 | Math.min(255, MAN[2] * f) << 16 | Math.min(255, MAN[1] * f) << 8 | Math.min(255, MAN[0] * f)) >>> 0; } }
  if (x1 < 0) { x0 = bx0; x1 = bx1; y0 = by0; y1 = by1; }
  // prendas oscuras (negro, azul noche…): se aclaran un poco y llevan un borde claro suave para verse en el cuadro oscuro
  let sl = 0, sn = 0; const isG = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) { const p = out[i]; if ((p >>> 24) === 255 && p !== A0.d[i] || ((p >>> 24) === 255 && B1.d[i] !== B0.d[i])) { isG[i] = 1; sl += ((p & 255) * 0.3 + ((p >>> 8) & 255) * 0.59 + ((p >>> 16) & 255) * 0.11) / 255; sn++; } }
  const lift = sn && sl / sn < 0.3 ? Math.min(2.2, 0.3 / Math.max(0.05, sl / sn)) : 1;
  if (lift > 1) for (let i = 0; i < w * h; i++) if (isG[i]) { const p = out[i], r = Math.min(255, (p & 255) * lift + 10), gg = Math.min(255, ((p >>> 8) & 255) * lift + 10), bb = Math.min(255, ((p >>> 16) & 255) * lift + 14); out[i] = (0xff << 24 | bb << 16 | gg << 8 | r) >>> 0; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (isG[i]) continue; if ((x > 0 && isG[i - 1]) || (x < w - 1 && isG[i + 1]) || (y > 0 && isG[i - w]) || (y < h - 1 && isG[i + w])) out[i] = 0x70e8dcd8 >>> 0; }
  // encuadre: la prenda con un margen de cuerpo alrededor (cuadrado), sin salir del personaje
  let cw = x1 - x0 + 1, ch = y1 - y0 + 1, side = Math.max(cw, ch, Math.round((by1 - by0 + 1) * (slot === 'feet' ? 0.24 : slot === 'legs' ? 0.3 : 0))) + Math.round(w / 14); side = Math.min(side, Math.max(bx1 - bx0 + 1, by1 - by0 + 1));
  let cx = Math.round((x0 + x1) / 2 - side / 2), cy = Math.round((y0 + y1) / 2 - side / 2); cx = clamp(cx, Math.min(bx0, x0), Math.max(Math.min(bx0, x0), Math.max(bx1, x1) - side + 1)); cy = clamp(cy, Math.min(by0, y0), Math.max(Math.min(by0, y0), Math.max(by1, y1) - side + 1));
  const src = mkCanvas(w, h), sg = src.getContext('2d'), im = sg.createImageData(w, h); new Uint32Array(im.data.buffer).set(out); sg.putImageData(im, 0, 0);
  const Z = 96, cv = mkCanvas(Z, Z), g = cv.getContext('2d'), sc = (Z - 6) / side, kk = sc >= 1 ? Math.floor(sc) : sc, dw = Math.round(side * kk), o = ((Z - dw) / 2) | 0;
  g.imageSmoothingEnabled = kk < 1; g.drawImage(src, cx, cy, side, side, o, o, dw, dw);
  u = cv.toDataURL(); if (CSI.th.size > 600) CSI.th.delete(CSI.th.keys().next().value); CSI.th.set(k, u); return u; }
function csiStyle(u, size) { return `width:${size}px;height:${size}px;background-image:url(${u});background-size:100% 100%;background-position:0 0`; }
function csiPump() { const t0 = performance.now();
  while (CSI.q.length && performance.now() - t0 < 10) { const cid = CSI.q.shift(); CSI.qs.delete(cid); let u = null; try { u = csiThumb(cid); } catch (e) { errOnce('csi1', e); }
    if (u) for (const el of document.querySelectorAll('i.ico[data-csi="' + cid + '"]')) { const size = parseFloat(el.style.width) || 32, fl = el.style.filter; el.setAttribute('style', csiStyle(u, size)); if (fl) el.style.filter = fl; el.classList.add('csi'); el.removeAttribute('data-csi'); } }
  if (CSI.q.length) setTimeout(csiPump, 24); else CSI.run = false; }
hookAround('iconHTML', (next, spec, size = 32, extra = '') => {
  if (!spec || spec[0] !== 'cosi' || !G.P || typeof COSM === 'undefined' || !COSM[spec[1]]) return next(spec, size, extra);
  const u = CSI.th.get(csiKey(spec[1])); if (u) return `<i class="ico csi ${extra}" style="${csiStyle(u, size)}"></i>`;
  if (!CSI.qs.has(spec[1])) { CSI.qs.add(spec[1]); CSI.q.push(spec[1]); if (!CSI.run) { CSI.run = true; setTimeout(csiPump, 0); } }
  return next(['hanger'], size, extra).replace('<i class="ico', `<i data-csi="${spec[1]}" class="ico`); });
{ const st = document.createElement('style'); st.textContent = '.ico.csi{image-rendering:pixelated;background-repeat:no-repeat}'; document.head.appendChild(st); }
