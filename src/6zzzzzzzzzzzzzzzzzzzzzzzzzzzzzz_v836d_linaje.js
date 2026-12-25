'use strict';
// ============================================================
// 8.36 · LINAJE ESTELAR: vistazo previo en 🌀 Transformaciones (solo APK de amigos; NUNCA en Play Store: tools/play/excluir.txt)
// Pedido de Sergio: las fases que vio en la muestra salen ahí BLOQUEADAS, con su vistazo previo (hombre y mujer, con aura,
// de frente, perfil y espalda). No se consiguen ni cambian nada del personaje: solo se miran. Dibujos: LINAJE_IMG / LINAJE_AURA
// (tools/art/linaje/). Se cargan al abrir el vistazo y la animación se apaga sola al cerrarlo.
// ============================================================
const LNJ = [
  { n: L2('Despertar Dorado', 'Golden Awakening'), d: L2('El pelo se eriza y se vuelve de oro. Aura dorada.', 'Hair stands on end and turns to gold. Golden aura.'), c: '#ffd84c' },
  { n: L2('Dorado Relámpago', 'Golden Lightning'), d: L2('Pelo más alto y afilado, y rayos alrededor del cuerpo.', 'Taller, sharper hair and lightning around the body.'), c: '#ffe04a', ray: 4 },
  { n: L2('Melena Dorada', 'Golden Mane'), d: L2('Melena enorme hasta las rodillas, sin cejas y con muchos rayos.', 'A huge mane down to the knees, no eyebrows and lots of lightning.'), c: '#ffc42a', ray: 7 },
  { n: L2('Instinto Salvaje', 'Wild Instinct'), d: L2('Pelaje rojo, cola, ojos dorados con el contorno rojo y pelo negro.', 'Red fur, a tail, golden eyes with red rims and black hair.'), c: '#ff6a4a' },
  { n: L2('Divinidad Carmesí', 'Crimson Divinity'), d: L2('Pelo y ojos carmesí con un aura de fuego en calma.', 'Crimson hair and eyes with a calm fire aura.'), c: '#ff5a6a' },
  { n: L2('Divinidad Azul', 'Blue Divinity'), d: L2('Pelo erizado de color celeste y aura azul.', 'Spiky sky-blue hair and a blue aura.'), c: '#6cdcff' },
  { n: L2('Instinto Plateado', 'Silver Instinct'), d: L2('Ojos de plata, pelo oscuro con brillos y aura violeta y azul.', 'Silver eyes, dark hair with highlights and a violet and blue aura.'), c: '#a8b0ff' },
  { n: L2('Instinto Plateado Perfecto', 'Perfect Silver Instinct'), d: L2('El pelo se vuelve de plata por completo. Aura blanca.', 'The hair turns fully silver. White aura.'), c: '#eceff8', ray: 2 },
  // 8.37: cinco más (láminas de 184x176 en …_v837a_linaje2_data.js). g: caminata a botes de 8 cuadros, con vapor en vez de aura
  { n: L2('Plata Ancestral', 'Ancestral Silver'), d: L2('Melena de plata hasta los pies, pelaje gris, cola y un mechón largo sobre la frente.', 'A silver mane down to the feet, gray fur, a tail and one long strand over the forehead.'), c: '#c8d2ea', ray: 4, w: 184, h: 176 },
  { n: L2('Blanco Sagrado', 'Sacred White'), d: L2('Pelo blanco atado con cintas rojas, pelaje negro y un medallón dorado en la frente.', 'White hair tied with red bands, black fur and a golden medallion on the forehead.'), c: '#ffb0a0', ray: 3, w: 184, h: 176 },
  { n: L2('Furia Abisal', 'Abyssal Fury'), d: L2('Melena azul oscuro, ojos negros con el iris dorado y el traje roto por el poder.', 'A dark blue mane, black eyes with golden irises and an outfit torn by the power.'), c: '#8a9cff', ray: 6, rc: ['#d02848', '#ffe4ea'], w: 184, h: 176 },
  { n: L2('Corona de Oro y Plata', 'Crown of Gold and Silver'), d: L2('Púas doradas arriba, melena de plata detrás y cola dorada.', 'Golden spikes on top, a silver mane behind and a golden tail.'), c: '#ffe07a', ray: 5, rc: ['#e0a010', '#fffbe0'], w: 184, h: 176 },
  { n: L2('Coloso Elástico', 'Elastic Colossus'), d: L2('Cuerpo gigante y puños endurecidos. No camina: ¡avanza a botes!', 'A giant body and hardened fists. It does not walk: it bounces along!'), c: '#ff8a9a', w: 184, h: 176, g: 1 }];
const LNJ_W = 168, LNJ_H = 164, LNJ_DIR = [L2('De frente', 'Front'), L2('De perfil', 'In profile'), L2('De espalda', 'From behind')];
const LNJS = { im: [], au: [], bg: null, tm: 0, see: -1, dir: 0, t: 0 };
function lnjImg(i) { if (!LNJS.im[i]) { const a = LNJS.im[i] = new Image(), b = LNJS.au[i] = new Image(); a.src = LINAJE_IMG[i]; b.src = LINAJE_AURA[i]; } return LNJS.im[i].complete && LNJS.im[i].naturalWidth && LNJS.au[i].complete && LNJS.au[i].naturalWidth; }
const lnjW = i => LNJ[i].w || LNJ_W, lnjH = i => LNJ[i].h || LNJ_H;
function lnjBg(i) { const W = lnjW(i || 0), H = lnjH(i || 0), y0 = H - 34 - (W > LNJ_W ? 4 : 0), k0 = W + 'x' + H; if (!LNJS.bg) LNJS.bg = {}; if (LNJS.bg[k0]) return LNJS.bg[k0]; const c = document.createElement('canvas'); c.width = W * 2; c.height = H; const x = c.getContext('2d'); let s = 7; const r = n => (s = (s * 16807) % 2147483647) % n;
  for (let k = 0; k < 8; k++) { x.fillStyle = `rgb(${24 + k * 3},${28 + k * 3},${54 + k * 4})`; x.fillRect(0, Math.floor(k * H / 8), c.width, 23); }
  x.fillStyle = '#96a0c8'; for (let k = 0; k < 34; k++) x.fillRect(r(c.width), r(90), 1, 1);
  x.fillStyle = '#3a3442'; x.fillRect(0, y0 + 2, c.width, 40); x.fillStyle = '#5c5464'; x.fillRect(0, y0 + 2, c.width, 1); x.fillStyle = '#2c2836'; for (let k = 0; k < 50; k++) x.fillRect(r(c.width - 6), y0 + 5 + r(28), 2 + r(4), 1);
  c.y0 = y0 + 3; return LNJS.bg[k0] = c; }
function lnjRay(x, ox, n, seed, i) { const cx = lnjW(i) / 2, dy = lnjH(i) > LNJ_H ? 10 : 0, rc = LNJ[i].rc || ['#2c8cff', '#e4fbff']; let s = seed * 7919 + 13; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < n; k++) { const a = r() * 6.283; let px = ox + cx + Math.cos(a) * (28 + r() * 16), py = 100 + dy + Math.sin(a) * (30 + r() * 16), d = r() * 6.283; const P = [];
    for (let j = 0; j < 4; j++) { d += (r() - 0.5) * 2.4; const l = 5 + r() * 7, qx = px + Math.cos(d) * l, qy = py + Math.sin(d) * l; for (let u = 0; u < 1; u += 0.08) P.push([Math.round(px + (qx - px) * u), Math.round(py + (qy - py) * u)]); px = qx; py = qy; }
    if (P.some(([q, w]) => Math.abs(q - ox - cx) < 19 && w > 66 + dy && w < 122 + dy)) continue;     // nunca sobre la cara ni el pecho
    x.fillStyle = rc[0]; for (const [q, w] of P) x.fillRect(q - 1, w - 1, 3, 3); x.fillStyle = rc[1]; for (const [q, w] of P) x.fillRect(q, w, 1, 1); } }
function lnjDraw(cv, i, dir, t) { if (!lnjImg(i)) return false; const x = cv.getContext('2d'), fem = G.P && G.P.app && G.P.app.g !== 'm', q = LNJ[i], W = lnjW(i), H = lnjH(i), bg = lnjBg(i); x.imageSmoothingEnabled = false; x.drawImage(bg, 0, 0);
  if (q.g && dir === 1) { const o = (t * 5) % (W * 2), h = H - bg.y0; x.drawImage(bg, 0, bg.y0, W * 2 - o, h, o, bg.y0, W * 2 - o, h); if (o) x.drawImage(bg, W * 2 - o, bg.y0, o, h, 0, bg.y0, o, h); }   // de perfil el suelo pasa por debajo
  for (let k = 0; k < 2; k++) { const g = fem ? 1 - k : k, ox = k * W, nf = q.g ? 8 : 6, c = q.g ? (t + k * 2) % 8 : (t >> 1) % 4;
    if (q.g) { const a = 27 - Math.abs(Math.sin(c * Math.PI / 4)) * 9; x.fillStyle = 'rgba(8,6,14,0.42)'; for (let y = -4; y <= 4; y++) { const w = Math.round(a * Math.sqrt(1 - y * y / 25)); x.fillRect(ox + W / 2 - w, H - 8 + y, w * 2, 1); } }
    x.globalAlpha = q.g ? 1 : 0.78; x.drawImage(LNJS.au[i], (q.g ? c : (t + k * 3) % nf) * W / 2, 0, W / 2, H / 2, ox, 0, W, H); x.globalAlpha = 1;
    x.drawImage(LNJS.im[i], c * W, (g * 3 + dir) * H, W, H, ox, 0, W, H); if (q.ray) lnjRay(x, ox, q.ray, (t >> 1) * 31 + i * 7 + k * 101 + 1, i); }
  return true; }
function lnjTick() { const L = document.querySelectorAll('#modal canvas[data-lnj]'); if (!L.length || !L[0].getClientRects().length) { clearInterval(LNJS.tm); LNJS.tm = 0; return; }
  if (document.hidden) return; const quieto = typeof OPT === 'object' && OPT.on, box = document.querySelector('#modal').getBoundingClientRect(); if (!quieto) LNJS.t++;
  for (const c of L) { if (quieto && c._ok) continue; const r = c.getBoundingClientRect(); if (r.bottom < box.top || r.top > box.bottom) continue; c._ok = lnjDraw(c, +c.dataset.lnj, +c.dataset.d || 0, LNJS.t); } }   // solo se dibuja lo que se ve
function lnjGo() { if (!LNJS.tm) LNJS.tm = setInterval(lnjTick, 110); lnjTick(); }
const lnjCv = (i, d) => `<canvas data-lnj="${i}" data-d="${d}" width="${lnjW(i) * 2}" height="${lnjH(i)}"></canvas>`;
function linajeOpen() { if (!G.P) return; LNJS.see = -1;
  openModal(`<div class="frame lnj"><h3>⚡ ${L2('Linaje Estelar', 'Star Lineage')}</h3><p class="hint">🔒 ${L2('Vistazo previo: todavía no se pueden conseguir. Toca una forma para verla en grande.', 'Preview: they cannot be obtained yet. Tap a form to see it bigger.')}</p><div class="lnjg">${LNJ.map((q, i) => `<button class="lnjc" data-li="${i}">${lnjCv(i, 0)}<b style="color:${q.c}">🔒 ${esc(q.n)}</b></button>`).join('')}</div><div class="row"><button class="btn" id="lnjB">${L2('Volver', 'Back')}</button></div></div>`);
  $$('#modal [data-li]').forEach(b => b.onclick = () => linajeVer(+b.dataset.li, 0)); $('#lnjB').onclick = () => transOpen(); lnjGo(); }
function linajeVer(i, d) { const q = LNJ[i], n = LNJ.length; LNJS.see = i; LNJS.dir = d;
  openModal(`<div class="frame lnj"><h3 style="color:${q.c}">🔒 ${esc(q.n)} <small>${i + 1}/${n}</small></h3><div class="lnjbig">${lnjCv(i, d)}</div><p class="hint">${esc(q.d)} <b>${L2('Todavía no se puede conseguir.', 'It cannot be obtained yet.')}</b></p><div class="row wrap"><button class="btn sm" id="lnjP">‹</button><button class="btn sm gold" id="lnjD">🔄 ${LNJ_DIR[d]}</button><button class="btn sm" id="lnjN">›</button><button class="btn sm" id="lnjB">${L2('Volver', 'Back')}</button></div></div>`);
  $('#lnjP').onclick = () => linajeVer((i + n - 1) % n, d); $('#lnjN').onclick = () => linajeVer((i + 1) % n, d); $('#lnjD').onclick = () => linajeVer(i, (d + 1) % 3); $('#lnjB').onclick = linajeOpen; lnjGo(); }
hookAfter('transOpen', () => { const x = document.querySelector('#modal #trX'); if (!x || document.querySelector('#lnjCard')) return;
  const f = document.querySelector('#modal .gsrc'), h = `<button class="lnjcard" id="lnjCard"><canvas data-lnj="1" data-d="0" width="${LNJ_W * 2}" height="${LNJ_H}"></canvas><span><b>⚡ ${L2('Linaje Estelar', 'Star Lineage')} · 🔒 ${LNJ.length}</b><small>${L2('13 formas bloqueadas. Toca para ver el vistazo previo.', '13 locked forms. Tap to see the preview.')}</small></span></button>`;
  if (f) f.insertAdjacentHTML('beforebegin', h); else x.parentElement.insertAdjacentHTML('beforebegin', h); $('#lnjCard').onclick = linajeOpen; lnjGo(); });
{ const s = document.createElement('style'); s.textContent = `.lnj canvas,.lnjcard canvas{image-rendering:pixelated;display:block;width:100%;height:auto;border-radius:6px}.lnjg{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:8px;margin:8px 0}.lnjc,.lnjcard{background:#171222;border:1px solid #4a3a5a;border-radius:9px;padding:5px;color:inherit;font:inherit;cursor:pointer;text-align:center}.lnjc b{display:block;padding:5px 2px 2px;font-size:.86em}.lnjcard{display:flex;align-items:center;gap:10px;width:100%;text-align:left;margin:8px 0;border-color:#d8b050}.lnjcard canvas{width:150px;flex:none}.lnjcard small{display:block;opacity:.85;margin-top:3px}.lnjbig{max-width:min(560px,95vh);margin:6px auto}`; document.head.appendChild(s); }
if (typeof GSIS !== 'undefined') GSIS.push(['linaje836', '⚡ ' + L2('Linaje Estelar (vistazo previo)', 'Star Lineage (preview)'), () => [
  L2('En 🌀 Transformaciones está el Linaje Estelar: trece formas bloqueadas que todavía no se pueden conseguir. Tócalas para verlas en grande, con su aura, en hombre y mujer, de frente, de perfil y de espalda.', 'In 🌀 Transformations you will find the Star Lineage: thirteen locked forms that cannot be obtained yet. Tap them to see them bigger, with their aura, on men and women, from the front, side and back.')], () => null]);
