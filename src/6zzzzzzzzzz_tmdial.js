// ============================================================
// 8.44 · Dial del Brazalete de núcleos, rehecho. Sergio: «renueva el dial del transmutador donde usar sus formas para mejorarlo
// y mejor diseñado». Un aro de metal dibujado en píxeles HD con las siete caras alrededor, la forma elegida en el centro a su tamaño
// real y, al lado, sus habilidades y lo que gana con ella a tu nivel. Se gira con el dedo, las flechas o tocando una cara.
// Sin lag: todo se dibuja una sola vez al abrirlo (o al cambiar de forma) y girar es solo una transición del navegador.
// ============================================================
(() => {
  const style = document.createElement('style');
  style.textContent = `
    #tmPick.core-dial{position:fixed!important;inset:50% auto auto 50%!important;transform:translate(-50%,-50%)!important;width:min(690px,96vw)!important;height:min(384px,94dvh);max-width:none!important;box-sizing:border-box;padding:0!important;display:none;color:#f5e4b8;overflow:hidden;border:2px solid #b98d45!important;border-radius:16px!important;background:radial-gradient(circle at 28% 52%,color-mix(in srgb,var(--ink) 26%,#1d1424) 0,#1a1220 46%,#100c15 100%)!important;box-shadow:0 14px 38px #07040bd9,inset 0 0 0 3px #17101c,inset 0 0 0 4px #6b4d26!important;container-type:size;z-index:240!important;pointer-events:auto;text-align:left}
    .core-wheel{position:absolute;left:1.6cqw;top:50%;--d:min(94cqh,52cqw);width:var(--d);height:var(--d);transform:translateY(-50%);touch-action:none}
    .core-wheel>canvas{position:absolute;image-rendering:pixelated;pointer-events:none}
    .core-ring{inset:0;width:100%;height:100%}
    .core-portrait{left:50%;bottom:23%;transform:translateX(-50%);max-width:66%;max-height:62%;filter:drop-shadow(0 0 7px color-mix(in srgb,var(--ink) 60%,transparent))}
    .core-spin{position:absolute;inset:0;transform:rotate(var(--r));transition:transform .28s cubic-bezier(.2,.9,.3,1.12);pointer-events:none}
    .core-node{position:absolute;pointer-events:auto;width:16%;aspect-ratio:1;padding:0;transform:translate(-50%,-50%) rotate(calc(-1*var(--r)));transition:transform .28s cubic-bezier(.2,.9,.3,1.12);border:2px solid #7c5a2c;border-radius:50%;background:radial-gradient(circle at 40% 30%,#4a3a55,#1a121f 72%);box-shadow:0 2px 0 #0a060d,inset 0 0 0 1px #0a060d;overflow:hidden;cursor:pointer;touch-action:none}
    .core-node canvas{display:block;width:100%;height:100%;image-rendering:pixelated;pointer-events:none;filter:brightness(.62) saturate(.8)}
    .core-node[aria-pressed=true]{border-color:#ffe2a3;box-shadow:0 0 0 2px #17101c,0 0 14px 3px var(--ink);transform:translate(-50%,-50%) rotate(calc(-1*var(--r))) scale(1.18);z-index:1;background:radial-gradient(circle at 40% 30%,color-mix(in srgb,var(--ink) 70%,#fff),color-mix(in srgb,var(--ink) 45%,#120c18) 75%)}
    .core-node[aria-pressed=true] canvas{filter:none}
    .core-side{position:absolute;left:calc(min(94cqh,52cqw) + 4.2cqw);right:2.6cqw;top:5cqh;bottom:5cqh;display:flex;flex-direction:column;justify-content:space-between;gap:1.6cqh}
    .core-title{color:#c9a563;font-size:clamp(9px,3.5cqh,14px);letter-spacing:.05em;padding-right:34px}
    .core-info b{display:block;font-size:clamp(14px,7.2cqh,26px);line-height:1.05;color:#fff0cc;text-shadow:0 2px 0 #000,0 0 12px var(--ink)}
    .core-info small{color:color-mix(in srgb,var(--ink) 55%,#fff);font-size:clamp(9px,3.8cqh,14px)}
    .core-stats{display:grid;grid-template-columns:auto 1fr auto;gap:1cqh 8px;align-items:center;font-size:clamp(8px,3.4cqh,13px);color:#d9c8ab}
    .core-stats u{display:flex;gap:2px;text-decoration:none}.core-stats u i{flex:1;height:clamp(5px,2.2cqh,9px);background:#0d0911;box-shadow:inset 0 0 0 1px #4b3822}
    .core-stats u i.on{background:linear-gradient(#ffffff66,transparent 45%),var(--ink);box-shadow:inset 0 0 0 1px #0d0911}
    .core-stats em{font-style:normal;color:#ffe2a3;min-width:3.4em;text-align:right}
    .core-techs{display:flex;gap:1.2cqw}.core-techs span{flex:1 1 0;min-width:0;text-align:center;font-size:clamp(7px,min(2.75cqh,1.36cqw),11px);line-height:1.1;color:#e9d9b9}
    .core-techs img{display:block;margin:0 auto 3px;width:min(100%,clamp(28px,12.6cqh,48px));image-rendering:pixelated}
    .core-go{display:flex;gap:8px;align-items:stretch}
    .core-arrow,.core-exit,.core-confirm{font-family:inherit;cursor:pointer;touch-action:manipulation;color:#fae7b9;border:2px solid #b28750;border-radius:9px;background:linear-gradient(#3b2a3f,#1c1322);padding:0}
    .core-arrow{width:clamp(34px,12cqh,46px);font-size:clamp(17px,6.6cqh,26px);line-height:1}
    .core-confirm{flex:1;min-height:clamp(32px,11.5cqh,44px);border-color:#ffe2a3;background:linear-gradient(color-mix(in srgb,var(--ink) 60%,#4a3413),color-mix(in srgb,var(--ink) 26%,#1c1210));font-size:clamp(11px,4.6cqh,17px);color:#fff;text-shadow:0 1px 2px #000,0 0 3px #000}
    .core-exit{position:absolute;right:0;top:-1.5cqh;width:clamp(28px,9.5cqh,36px);aspect-ratio:1;font-size:clamp(14px,5.4cqh,20px);z-index:2}
    .core-pag{position:absolute;left:1.4cqw;top:2.4cqh;display:flex;gap:6px;z-index:3}
    .core-pag button{font-family:inherit;font-size:clamp(11px,4cqh,15px);min-width:clamp(30px,10cqh,38px);min-height:clamp(26px,8.6cqh,32px);color:#c9a563;border:2px solid #7c5a2c;border-radius:9px;background:#1c1322;padding:0 8px;cursor:pointer;touch-action:manipulation}
    .core-pag button[aria-pressed=true]{color:#fff;border-color:#ffe2a3;background:linear-gradient(color-mix(in srgb,var(--ink) 60%,#4a3413),#1c1210)}
    .core-pas{border:1px solid #7c5a2c;border-left:3px solid var(--ink);border-radius:6px;background:#0d0911aa;padding:4px 8px;font-size:clamp(8px,3.1cqh,12px);line-height:1.25;color:#e9d9b9}.core-pas b{color:#ffe2a3}.core-pas:empty{display:none}
    .core-pas:not(:empty)~.core-techs img{width:min(100%,clamp(28px,11cqh,44px))}
    .core-info b i{font-style:normal;font-size:clamp(8px,3.2cqh,12px);color:#fff;background:#0d0911cc;border:1px solid var(--ink);border-radius:6px;padding:1px 6px;margin-left:8px;vertical-align:middle;text-shadow:none}
    .core-node.bloq canvas{filter:grayscale(1) brightness(.5)!important}.core-node.bloq::after{content:'🔒';position:absolute;inset:0;display:grid;place-items:center;font-size:clamp(12px,5cqh,20px)}
    .core-portrait.bloq{filter:grayscale(.7) brightness(.4) drop-shadow(0 0 6px var(--ink))}
    .core-confirm:disabled{border-color:#7c5a2c;background:#241a28;color:#bba98c;cursor:default}
    .core-dial :focus-visible{outline:2px solid #fff4cc;outline-offset:2px}
    @media (orientation:portrait){#tmPick.core-dial{height:min(620px,90dvh)}.core-wheel{left:50%;top:1.5cqh;--d:min(94cqw,54cqh);transform:translateX(-50%)}.core-side{left:4cqw;right:4cqw;top:calc(min(94cqw,54cqh) + 3cqh);bottom:2.5cqh}.core-title{display:none}.core-pas{font-size:clamp(10px,1.9cqh,13px)}.core-info b i{font-size:clamp(9px,1.9cqh,12px)}.core-pag{top:1.2cqh}.core-info b{font-size:clamp(16px,4.2cqh,26px)}.core-info small,.core-stats{font-size:clamp(10px,2.3cqh,14px)}.core-techs span{font-size:clamp(8px,1.8cqh,11px)}.core-techs img{width:min(100%,44px)}.core-exit{top:auto;bottom:calc(100% + min(94cqw,54cqh) - 4cqh)}}
    @media (prefers-reduced-motion:reduce){.core-spin,.core-node{transition:none}}
  `;
  document.head.append(style);
  // daño y aguante medidos de verdad (docs/NOTAS.md 8.44), de 1 a 6
  const NOTA = { pequena: [2, 2], insecto: [3, 2], cefiro: [3, 2], ascua: [5, 3], prisma: [4, 6], coloso: [6, 4], astral: [6, 5], rastreador: [4, 3], abisal: [5, 4] }, N = 6;
  // aro de metal en píxeles: se calcula una vez por color de núcleo
  const AROS = new Map();
  function aro(id) { if (AROS.has(id)) return AROS.get(id); const L = 188, R = 93.5, cv = mkCanvas(L, L), g = cv.getContext('2d'), I = g.createImageData(L, L), D = I.data;
    const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), ink = hex(TM_FORMS[id].col), osc = hex(TM_FORMS[id].gem[0]), luz = hex(TM_FORMS[id].gem[1]), ORO = ['#3a2410', '#6e4a1e', '#a87632', '#d9a950', '#ffe39a'].map(hex), MET = ['#17121d', '#241d2c', '#332a3d', '#453a51'].map(hex), mz = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
    for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { const dx = x + .5 - L / 2, dy = y + .5 - L / 2, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx), l = -(dx * .6 + dy * .8) / (r || 1), b = ((x + y) & 1) * .5; let c = null;
      const oro = (r0, r1) => { const m = (r - r0) / (r1 - r0), v = 2 + l * 1.5 + (.5 - Math.abs(m - .5)) * 2.4 * (m > .5 ? 1 : l > 0 ? -.4 : 1.2) + (b - .25) * .6; return ORO[clamp(Math.round(v), 0, 4)]; };
      if (r > R) c = null; else if (r > R - 1.4) c = [12, 8, 14]; else if (r > R - 6) c = oro(R - 6, R - 1.4); else if (r > R - 7) c = [12, 8, 14];
      else if (r > 58) { const m = (r - 58) / 28, s = ((a / 6.2832 * 7 + 100.25) % 1), raya = Math.abs(s - .5) < .012 * 60 / r; c = MET[clamp(Math.round(1 + l * .9 + Math.sin(m * Math.PI) * 1.1 + (b - .25) * .7), 0, 3)]; if (raya && r > 60 && r < 84) c = r < 73 ? ink : MET[0]; const w = Math.abs(((a / 6.2832 * 56 + 100) % 1) - .5); if (r > 82 && w < .12) c = ORO[l > 0 ? 3 : 2]; }
      else if (r > 57) c = [12, 8, 14]; else if (r > 53) c = oro(53, 57); else if (r > 52) c = [12, 8, 14];
      else { const q = Math.floor((1 - r / 52) * 5 + b * .9), rayo = ((a / 6.2832 * 14 + 100) % 1) < .5 ? .1 : 0; c = mz(mz([16, 11, 20], osc, .32), ink, clamp(q / 5 * .62 + rayo * (r / 52), 0, .75)); if (r > 49.6) c = mz(ink, luz, l > .2 ? .8 : 0); if (Math.hypot(dx / 34, (dy - 33) / 8) < 1) c = mz(c, [8, 5, 10], .45); }
      if (c) { const i = (y * L + x) * 4; D[i] = c[0]; D[i + 1] = c[1]; D[i + 2] = c[2]; D[i + 3] = 255; } }
    g.putImageData(I, 0, 0); AROS.set(id, cv); return cv; }
  const atlasDe = id => tmAtlas({ ...G.P, type: 'dial', app: { ...G.P.app, tmForm: id } });
  // retrato entero, recortado a su dibujo: [lienzo]
  const listo = id => !TMJ[id] || TMJ[id].mini.naturalWidth > 0;
  function entero(id) { const A = atlasDe(id), cv = mkCanvas(8, 8); if (A.grande) { A.grande(cv); return recorta(cv); } cv.width = A.img.width / Math.max(1, Math.round(A.img.width / A.fw)); cv.height = A.fh; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; atlasBlit(g, A, A.idx.idle, DIRI.down, 0, 0, A.fw, A.fh); return recorta(cv, 4); }
  function recorta(cv, k = 1) { const w = cv.width, h = cv.height, d = cv.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data; let x0 = w, x1 = 0, y0 = h, y1 = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 <= x0) return cv; const W = x1 - x0 + 1, H = y1 - y0 + 1, o = mkCanvas(W * k, H * k), g = o.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(cv, x0, y0, W, H, 0, 0, W * k, H * k); return o; }
  // cara de cada forma: [centro x, arriba y, lado] en fracciones del retrato
  const CARA = { pequena: [.5, .0, .9], insecto: [.5, .1, .42], cefiro: [.44, .1, .5], ascua: [.5, .0, .46], prisma: [.5, .0, .5], coloso: [.5, .0, .42], astral: [.5, .0, .5], rastreador: [.5, .0, .6], abisal: [.5, .2, .32] };
  // secciones del dial: 1 las siete de siempre, 2 las que piden nivel
  const SEC = [TM_FORM_IDS.filter(k => !TM_FORMS[k].lv), TM_FORM_IDS.filter(k => TM_FORMS[k].lv)];
  let selected = 0, giro = 0, sec = 0, RET = {};
  const onTap = (button, action) => { button.addEventListener('pointerdown', e => e.stopPropagation()); button.addEventListener('click', e => { e.stopPropagation(); action(); }); };
  function openDial(open) { const pick = document.getElementById('tmPick'); if (!pick) return; if (!open && !pick.classList.contains('core-dial')) return;
    pick.classList.add('core-dial'); pick.style.display = open ? 'block' : 'none'; if (!open) { pick.replaceChildren(); return; }
    const id = tmFormId(G.P); sec = Math.max(0, SEC.findIndex(l => l.includes(id))); selected = SEC[sec].indexOf(id); giro = -selected; build(pick); }
  function build(pick) { const ids = SEC[sec], n = ids.length; RET = {};
    pick.innerHTML = `<div class="core-wheel"><canvas class="core-ring" width="188" height="188"></canvas><canvas class="core-portrait"></canvas><div class="core-spin">${ids.map((k, i) => { const a = i / n * 2 * Math.PI - Math.PI / 2; return `<button class="core-node${tmLocked(G.P, k) ? ' bloq' : ''}" data-core-index="${i}" data-core-form="${k}" aria-label="${tmFormName(k)}" style="left:${50 + 39.4 * Math.cos(a)}%;top:${50 + 39.4 * Math.sin(a)}%"><canvas width="52" height="52"></canvas></button>`; }).join('')}</div></div><div class="core-pag">${SEC.map((l, i) => `<button data-core-sec="${i}" aria-pressed="${i === sec}" aria-label="${L2('Sección', 'Section')} ${i + 1}">${i + 1}</button>`).join('')}</div>
      <div class="core-side"><div class="core-title">${L2('Brazalete de núcleos', 'Core Bracelet')} · <span class="core-index"></span></div><button class="core-exit" aria-label="${L2('Cerrar', 'Close')}">×</button><div class="core-info" aria-live="polite"></div><div class="core-stats"></div><div class="core-pas"></div><div class="core-techs"></div>
      <div class="core-go"><button class="core-arrow core-prev" aria-label="${L2('Forma anterior', 'Previous form')}">‹</button><button class="core-confirm"></button><button class="core-arrow core-next" aria-label="${L2('Forma siguiente', 'Next form')}">›</button></div></div>`;
    const cara = (k, c) => { const R = RET[k] || (RET[k] = entero(k)), [x, y, l] = CARA[k], L = Math.round(R.height * l), g = c.getContext('2d'); c.width = c.height = L + 6; g.imageSmoothingEnabled = false; g.drawImage(R, Math.round(R.width * x - L / 2), Math.round(R.height * y), L, L, 3, 4, L, L); };
    for (const b of pick.querySelectorAll('.core-node')) { const k = b.dataset.coreForm, c = b.firstElementChild; if (listo(k)) cara(k, c); else TMJ[k].mini.addEventListener('load', () => { if (!b.isConnected) return; cara(k, c); if (ids[selected] === k) pinta(pick); }, { once: true }); }
    const step = d => { selected = (selected + d + n) % n; giro -= d; pinta(pick); }, ir = (s, i) => { sec = s; selected = i; giro = -i; build(pick); };
    const flecha = d => { const i = selected + d; if (i >= 0 && i < n) return step(d); const s = (sec + d + SEC.length) % SEC.length; ir(s, d > 0 ? 0 : SEC[s].length - 1); };   // las flechas pasan de una sección a la otra
    for (const b of pick.querySelectorAll('[data-core-sec]')) onTap(b, () => { const s = Number(b.dataset.coreSec); if (s !== sec) ir(s, 0); });
    onTap(pick.querySelector('.core-prev'), () => flecha(-1)); onTap(pick.querySelector('.core-next'), () => flecha(1)); onTap(pick.querySelector('.core-exit'), () => openDial(false));
    onTap(pick.querySelector('.core-confirm'), () => { const id = ids[selected]; openDial(false); if (!tmActive(G.P) || tmFormId(G.P) !== id) tmToggle(G.P, id); });
    // girar con el dedo; un toque corto sobre una cara la elige
    const W = pick.querySelector('.core-wheel'); let g0 = null;
    const ang = e => { const r = W.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); };
    W.addEventListener('pointerdown', e => { e.stopPropagation(); g0 = { a: ang(e), m: 0, b: e.target.closest('.core-node') }; try { W.setPointerCapture(e.pointerId); } catch (x) { } });
    W.addEventListener('pointermove', e => { if (!g0) return; let d = ang(e) - g0.a; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; const p = Math.round(d / (2 * Math.PI / n)); if (Math.abs(d) > .16) g0.m = 1; if (p) { g0.a = ang(e); step(-p); } });
    const fin = e => { const q = g0; g0 = null; if (q && !q.m && q.b && e.type === 'pointerup') { let d = Number(q.b.dataset.coreIndex) - selected; if (d > n / 2) d -= n; if (d < -n / 2) d += n; if (d) step(d); } };
    W.addEventListener('pointerup', fin); W.addEventListener('pointercancel', fin); W.addEventListener('click', e => { e.stopPropagation(); const b = e.detail === 0 && e.target.closest('.core-node'); if (b) step(Number(b.dataset.coreIndex) - selected); });   // detail 0: teclado o lector de pantalla
    pinta(pick); }
  function pinta(pick) { const ids = SEC[sec], id = ids[selected], F = TM_FORMS[id], B = F.buff(tmGrowth(G.P)), pc = v => (v > 0 ? '+' : v < 0 ? '\u2212' : '') + Math.abs(Math.round(v * 100)) + ' %', $q = s => pick.querySelector(s);
    pick.style.setProperty('--ink', F.col); pick.style.setProperty('--r', giro * 360 / ids.length + 'deg'); $q('.core-ring').getContext('2d').drawImage(aro(id), 0, 0);
    for (const b of pick.querySelectorAll('.core-node')) b.setAttribute('aria-pressed', b.dataset.coreForm === id);
    if (listo(id)) { const R = RET[id] || (RET[id] = entero(id)), c = $q('.core-portrait'); c.width = R.width; c.height = R.height; c.getContext('2d').drawImage(R, 0, 0); }
    const bloq = tmLocked(G.P, id); $q('.core-portrait').classList.toggle('bloq', bloq);
    $q('.core-index').textContent = `${TM_FORM_IDS.indexOf(id) + 1} / ${TM_FORM_IDS.length}`; $q('.core-pas').innerHTML = F.pas ? `<b>${L2('Pasiva', 'Passive')} · ${L2(F.pas[0][0], F.pas[0][1])}:</b> ${L2(F.pas[1][0], F.pas[1][1])}` : ''; $q('.core-info').innerHTML = `<b>${tmFormName(id)}${F.lv ? `<i>${bloq ? '\uD83D\uDD12 ' : ''}${L2('Nivel', 'Level')} ${F.lv}</i>` : ''}</b><small>${L2(F.role[0], F.role[1])}</small>`;
    const fila = (t, v, x) => `<span>${t}</span><u>${Array.from({ length: N }, (_, i) => `<i${i < v ? ' class="on"' : ''}></i>`).join('')}</u><em>${x}</em>`;
    $q('.core-stats').innerHTML = fila(L2('Daño', 'Damage'), NOTA[id][0], '') + fila(L2('Aguante', 'Toughness'), NOTA[id][1], pc(B.hp) + ' ' + L2('vida', 'HP')) + fila(L2('Velocidad', 'Speed'), clamp(Math.round(2 + (B.spd || 0) * 9), 1, N), B.spd ? pc(B.spd) : L2('normal', 'normal'));
    $q('.core-techs').innerHTML = F.techs.map(t => `<span><img src="${tmIco(id, t.ico)}" alt="">${L2(t.n[0], t.n[1])}</span>`).join('');
    $q('.core-confirm').disabled = bloq; $q('.core-confirm').textContent = bloq ? L2('Necesitas nivel', 'You need level') + ' ' + F.lv : tmActive(G.P) && tmFormId(G.P) === id ? L2('Ya la llevas', 'Already active') : L2('Transformar', 'Transform'); }
  hookAround('tmPickOpen', (_next, open) => openDial(open));
})();
