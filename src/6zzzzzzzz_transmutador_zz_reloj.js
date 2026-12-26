// 8.45 (solo APK): el Brazalete de núcleos con el dibujo que mandó Sergio: reloj negro y gris con cuatro tubos blancos en las esquinas,
// cuatro luces verdes y el reloj de arena verde en la esfera. El mismo dibujo sirve para el botón de la pantalla (modo 'icono') y para
// el aro del dial (modo 'dial', con sitio para las caras). Se calcula punto a punto una sola vez y se guarda.
const TM_VERDE = '#9be83c', TM_RELOJ = {};
function tmReloj(L, dial) { const k = L + (dial ? 'd' : 'i'); if (TM_RELOJ[k]) return TM_RELOJ[k]; const cv = mkCanvas(L, L), g = cv.getContext('2d'), I = g.createImageData(L, L), D = I.data, px = 2 / L, B = px * (L > 200 ? 2 : 1.3);
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), T = o => o.map(hex), TINTA = hex('#070a08');
  const NEG = T(['#0c100e', '#171d1a', '#232a26', '#313a35', '#444e48']), GRI = T(['#33393a', '#4c5453', '#69716f', '#8a928f', '#b4bbb7']), BLA = T(['#8f9a98', '#bcc5c3', '#dfe5e3', '#f4f7f6', '#ffffff']), VER = T(['#2c5a0c', '#4c8c18', '#76bc28', '#a2e444', '#dcff94']);
  const seg = (x, y, P) => { let m = 9, s = 0; for (let i = 0; i + 1 < P.length; i++) { const [a, b] = P[i], [c, d] = P[i + 1], u = c - a, v = d - b, t = clamp(((x - a) * u + (y - b) * v) / (u * u + v * v), 0, 1), q = Math.hypot(x - a - u * t, y - b - v * t); if (q < m) { m = q; s = (x - a - u * t) * -.6 + (y - b - v * t) * -.8; } } return [m, s]; };
  const caja = (x, y, cx, cy, w, h, c) => { const u = Math.abs(x - cx) - w, v = Math.abs(y - cy) - h; return Math.max(u, v, (u + v + c) * .7071); };
  // capas de atrás a delante: cada una da [distancia (<0 dentro), paleta, tono 0-4]
  const R = dial ? .985 : .585, TUBO = dial ? [[.735, .735], [.93, .93]] : [[.5, .43], [.7, .7], [.72, .85]], rt = dial ? .052 : .13, LUZ = dial ? .6 : .515, r2 = dial ? .555 : .43;
  const capas = (x, y) => { const ax = Math.abs(x), ay = Math.abs(y), r = Math.hypot(x, y), l = r ? -(x * .6 + y * .8) / r : 0, L_ = []; const p = (d, pal, t) => { if (d < B) L_.push([d, pal, t]); };
    if (!dial) { p(caja(ax, ay, .82, .5, .16, .25, .13), GRI, 1.4 - (ax - .82) * 2 - (y > 0 ? .7 : 0) + (ay < .32 ? -1 : 0)); p(caja(ax, ay, 0, 0, .77 + (ay - .5) * .05, .74 + ax * .06, .1), NEG, 2.3 - y * .9 + (caja(ax, ay, 0, 0, .7, .67, .1) > 0 ? .9 : 0)); p(caja(ax, ay, .5, .66, .19, .1, .16), GRI, 1 - y * .5); }
    else p(caja(ax, ay, 0, 0, .9, .9, .5), NEG, 1.8 - y);
    p(r - R, dial ? NEG : GRI, dial ? 2.6 + l * 1.5 : 2 + l * 1.2); p(r - (R - (dial ? .035 : .085)), dial ? VER : NEG, dial ? 1.4 + l * 1.1 : .6 + l * .5); if (dial) { p(r - (R - .055), NEG, 1.1 + l * .7 + Math.sin((r - .62) / .31 * Math.PI) * 1.1); }
    const q = Math.abs(((Math.atan2(y, x) / 6.2832 * 48 + 100) % 1) - .5); if (dial && r > .885 && r < .915) p(q < .13 ? -.01 : B, VER, 1.6 + l);
    p(r - r2, GRI, 3 + l * 1.4); p(r - (r2 - (dial ? .035 : .05)), NEG, 0);
    { const rf = r2 - (dial ? .05 : .065), cin = dial ? .2 : .085, ar = ay * .62 + cin * .5; if (r < rf) { const br = .11 * (dial ? .8 : .7); if (ax < ar - br * .3) L_.push([-1, VER, 2.5 + l * r / rf * 1.2 - ay * .4 + (ax < ar * .25 && ay > .06 ? .35 : 0)]); else if (ax > ar + br) L_.push([-1, dial ? NEG : GRI, (dial ? 2.6 : 1.8) + l * r / rf * 1.2]); else L_.push([-1, NEG, 0]); } }
    for (const [a, b] of dial ? [[.707, .707], [-.707, .707], [.707, -.707], [-.707, -.707]] : [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const u = x - a * LUZ, v = y - b * LUZ, d = Math.hypot(u, v), s = dial ? .034 : .062; p(d - s * 1.55, GRI, 1.8 - (u + v) * 9); p(d - s, VER, 3 - (u + v) * (dial ? 22 : 13)); }
    { const [d, s] = seg(ax, ay, TUBO), sx = x < 0 ? 1 : -1, sy = y < 0 ? 1 : -1; p(d - rt, BLA, 2.9 + (s === 0 ? 0 : (s * sx * .35 + s * sy * .65) / rt * -1.1) - (d / rt) * .7); }
    if (!dial) { const e = (w, h, cy) => (Math.hypot(x / w, (y - cy) / h) - 1) * Math.min(w, h); p(e(.185, .125, .735), GRI, 3.2 - (y - .735) * 6); p(e(.12, .085, .775), NEG, 1); p(e(.095, .065, .775), VER, 3 - (y - .775) * 14); }
    return L_; };
  for (let j = 0; j < L; j++) for (let i = 0; i < L; i++) { const x = (i + .5) * px - 1, y = (j + .5) * px - 1; let c = null; for (const [d, pal, t] of capas(x, y)) c = d > -B * .35 && d > -.5 ? TINTA : pal[clamp(Math.round(t + ((i + j) & 1) * .12 - .06), 0, 4)]; if (c) { const o = (j * L + i) * 4; D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2]; D[o + 3] = 255; } }
  g.putImageData(I, 0, 0); return (TM_RELOJ[k] = cv); }
// ---------- botón de la pantalla ----------
{ const st = document.createElement('style'); st.textContent = `
#tmControls{align-items:center}
#tmControls [data-tm-main]{width:58px;height:58px;padding:0;border:0;background:none;box-shadow:none;position:relative;filter:drop-shadow(0 0 5px #7ee02a99);touch-action:manipulation}
#tmControls [data-tm-main]:active{transform:scale(.93)}
#tmControls [data-tm-main] canvas{width:58px;height:58px;display:block;pointer-events:none}
#tmControls [data-tm-main].act::after{content:'\\21A9';position:absolute;right:-3px;bottom:-3px;width:20px;height:20px;border-radius:50%;background:#0c100e;border:2px solid ${TM_VERDE};color:${TM_VERDE};font-size:13px;line-height:19px;text-align:center}
#tmControls [data-tm-swap]{border-color:#5a9a1c;background:linear-gradient(#232a26,#0c100e);color:${TM_VERDE}}`; document.head.appendChild(st); }
hookAfter('updateHUD', () => { const m = document.querySelector('#tmControls [data-tm-main]'); if (!m) return; const on = tmActive(G.P), t = on ? L2('Volver a forma humana', 'Back to human form') : L2('Transformar', 'Transform'); if (!m.firstElementChild) m.replaceChildren((c => { c.getContext('2d').drawImage(tmReloj(116), 0, 0); return c; })(mkCanvas(116, 116))); if (m.title !== t) { m.title = t; m.setAttribute('aria-label', t); m.classList.toggle('act', on); } });
