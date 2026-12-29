// ============================================================
// 8.09 · Iconos HD de objetos (las dos ediciones, solo ganchos)
// Sergio: «todos los objetos y armaduras… iconos más HD (como las joyas de la 8.07), bien adaptados a sus cuadros, que
// no cause lag… priorizando los que se ven fatal». Los ~4.300 iconos del juego son de 16 px (genIcon). Aquí cada icono
// se convierte a 64 px (×4) con un método propio para pixel art:
//   1. Se quita el contorno negro de 1 px (se vuelve a poner fino al final).
//   2. Escalado ×4 con dos pasadas de Scale2x (redondea diagonales sin emborronar) y relleno suave: dentro de una misma zona de color
//      el tono se interpola (degradado suave); entre colores distintos se mantiene el borde nítido.
//   3. Luz desde arriba a la izquierda: bisel claro en los bordes de arriba/izquierda, sombra abajo/derecha, brillo
//      especular en las zonas claras y un poco de volumen general.
//   4. Contorno de color oscuro (no negro puro) de 2 px con el borde exterior suavizado y sombra muy suave.
// Rendimiento: nada por fotograma. Los iconos se hacen por páginas de 16 (4×4 de 64 px), icono a icono (máx. 6 ms seguidos) en ratos
// libres, la primera vez que se muestran o al abrir el inventario; mientras tanto se ve el de 16 px y luego se cambia.
// Cada página es un blob (sin data: gigantes). Los iconos que ya traen su propio dibujo HD (comida 7.36, joyas 8.07,
// oficios, etc.) no se tocan: solo se cambia lo que sale del atlas de 16 px.
// ============================================================
const IHD = { S: 4, PER: 16, COLS: 4, page: {}, part: {}, url: {}, queue: [], qset: new Set(), busy: false, off: false, made: 0, ms: 0 };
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
  // 2) escalado ×4 con dos pasadas de Scale2x (EPX): redondea diagonales y curvas sin emborronar. src = píxel de origen
  let cur = new Int32Array(n), cw = W, chh = H; for (let i = 0; i < n; i++) cur[i] = A[i] ? i : -1;
  const sameI = (i, j) => same(i, j);
  for (let pass = 0; pass < 2; pass++) { const nw = cw * 2, nh = chh * 2, nx = new Int32Array(nw * nh), g = (x, y) => (x < 0 || y < 0 || x >= cw || y >= chh) ? -1 : cur[y * cw + x];
    for (let y = 0; y < chh; y++) for (let x = 0; x < cw; x++) { const P0 = g(x, y), Aq = g(x, y - 1), Bq = g(x + 1, y), Cq = g(x - 1, y), Dq = g(x, y + 1);
      let e0 = P0, e1 = P0, e2 = P0, e3 = P0;
      if (sameI(Cq, Aq) && !sameI(Cq, Dq) && !sameI(Aq, Bq)) e0 = Aq; if (sameI(Aq, Bq) && !sameI(Aq, Cq) && !sameI(Bq, Dq)) e1 = Bq;
      if (sameI(Dq, Cq) && !sameI(Dq, Bq) && !sameI(Cq, Aq)) e2 = Cq; if (sameI(Bq, Dq) && !sameI(Bq, Aq) && !sameI(Dq, Cq)) e3 = Dq;
      const o = (y * 2) * nw + x * 2; nx[o] = e0; nx[o + 1] = e1; nx[o + nw] = e2; nx[o + nw + 1] = e3; }
    cur = nx; cw = nw; chh = nh; }
  const src = cur;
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
    // reflejo suave abajo a la derecha (luz rebotada) y un poco más de color
    if (lit < -0.2 && edge > 0.25) { const k = Math.min(0.14, (-lit - 0.2) * 0.3); cr += (200 - cr) * k * 0.5; cg += (215 - cg) * k * 0.5; cb += (255 - cb) * k; }
    const av = (cr + cg + cb) / 3, sat = 1.12; cr = av + (cr - av) * sat; cg = av + (cg - av) * sat; cb = av + (cb - av) * sat;
    out[i * 4] = cr; out[i * 4 + 1] = cg; out[i * 4 + 2] = cb; out[i * 4 + 3] = 255; }
  // 4) contorno oscuro de color (2 px, el de fuera suave) y sombra
  const near = (x, y, rad) => { let best = -1, bd = 99; for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const j = Y * w + X; if (src[j] < 0) continue; const dd = dx * dx + dy * dy; if (dd < bd) { bd = dd; best = j; } } return [best, bd]; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (src[i] >= 0) continue;
    const [j, dd] = near(x, y, 2); if (j >= 0 && dd <= 5) { const s = src[j], k = 0.22; out[i * 4] = 10 + R[s] * k; out[i * 4 + 1] = 6 + G[s] * k; out[i * 4 + 2] = 10 + B[s] * k; out[i * 4 + 3] = dd <= 2 ? 255 : (dd <= 4 ? 200 : 90); continue; }
    const [j2, d2] = near(x - 2, y - 3, 2); if (j2 >= 0 && d2 <= 4) { out[i * 4 + 3] = 46; } }
  return out;
}
// --- la percha de la ropa se queda («los de siempre»); la comida tiene dibujo propio (8.65: Ventisca quitó la regla de no cambiar sus iconos) ---
const IHD_FOODK = new Set(['hanger', 'comida', 'food', 'cake', 'coc736', 'ofi', 'crop', 'fruit', 'meat', 'fish', 'bread', 'sv3']);
const IHD_NOFOOD = new Set(['potion', 'potion2', 'scroll', 'book', 'gem', 'card', 'flag', 'star', 'gel']);
let IHD_SKIP = null;
function ihdSkip(gi) { if (!IHD_SKIP) { IHD_SKIP = new Set(); for (const id in ITEMS) { const I = ITEMS[id], sp = I && I.icon; if (!sp) continue; const k = sp[0];
    if (IHD_FOODK.has(k) || I.food || (I.t === 'cons' && I.heal && !IHD_NOFOOD.has(k))) { const i = ICON.keys[iconKey(sp)]; if (i !== undefined) IHD_SKIP.add(i); } } }
  return IHD_SKIP.has(gi); }
// --- páginas ---
function ihdIdx(spec) { return ICON.keys[iconKey(spec)]; }
// una página se hace icono a icono (se puede dejar a medias y seguir en el siguiente rato libre: ningún paso largo)
function ihdStep(pg, t0, lim) { if (IHD.page[pg]) return true; const S = IHD.S, sz = 16 * S, C8 = IHD.COLS;
  let st = IHD.part[pg]; if (!st) { const cvs = document.createElement('canvas'); cvs.width = C8 * sz; cvs.height = Math.ceil(IHD.PER / C8) * sz; st = IHD.part[pg] = { cvs, x: cvs.getContext('2d'), img: null, k: 0 }; st.img = st.x.createImageData(sz, sz); }
  while (st.k < IHD.PER) { const k = st.k++, gi = pg * IHD.PER + k, s = ICON.list[gi]; if (!s) { st.k = IHD.PER; break; } if (ihdSkip(gi)) continue; const ti = performance.now(); let p = null; try { p = genIcon(s); } catch (e) { }
    if (p && p.w === 16) try { st.img.data.set(ihdConvert(p)); st.x.putImageData(st.img, (k % C8) * sz, ((k / C8) | 0) * sz); } catch (e) { errOnce('ihd1', e); }
    IHD.ms += performance.now() - ti; if (performance.now() - t0 > lim) break; }
  if (st.k < IHD.PER) return false;
  const cvs = st.cvs; delete IHD.part[pg]; IHD.page[pg] = cvs; IHD.made++;
  cvs.toBlob(b => { if (!b) return; IHD.url[pg] = URL.createObjectURL(b); ihdSwap(pg); }, 'image/png'); return true; }
function ihdPump(dl) { IHD.busy = false; const t0 = performance.now(), lim = Math.min(6, dl && dl.timeRemaining ? Math.max(2, dl.timeRemaining() - 1) : 6);
  while (IHD.queue.length && performance.now() - t0 < lim) { const pg = IHD.queue[0]; let done = true; try { done = ihdStep(pg, t0, lim); } catch (e) { errOnce('ihd2', e); IHD.page[pg] = 1; }
    if (done) { IHD.queue.shift(); IHD.qset.delete(pg); } }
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

// La ropa (cosméticos) se queda con la percha de siempre: va directa al armario y no está en el inventario (Sergio, 8.09).
