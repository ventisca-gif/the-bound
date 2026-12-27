// ============================================================
// 8.44 · Dial del Brazalete de núcleos, rehecho. Sergio: «renueva el dial del transmutador donde usar sus formas para mejorarlo
// y mejor diseñado». El reloj de la pantalla (8.45: verde y negro, tmReloj) con las caras alrededor, la forma elegida en el centro a su tamaño
// real y, al lado, sus habilidades y lo que gana con ella a tu nivel. Se gira con el dedo, las flechas o tocando una cara.
// Sin lag: todo se dibuja una sola vez al abrirlo (o al cambiar de forma) y girar es solo una transición del navegador.
// ============================================================
(() => {
  const style = document.createElement('style');
  style.textContent = `
    #tmPick.core-dial{position:fixed!important;inset:50% auto auto 50%!important;transform:translate(-50%,-50%)!important;width:min(690px,96vw)!important;height:min(384px,94dvh);max-width:none!important;box-sizing:border-box;padding:0!important;display:none;color:#dff5c4;overflow:hidden;border:2px solid #6fae2c!important;border-radius:16px!important;background:radial-gradient(circle at 28% 52%,color-mix(in srgb,var(--ink) 26%,#101a12) 0,#0d1310 46%,#070a08 100%)!important;box-shadow:0 14px 38px #020402e0,inset 0 0 0 3px #070a08,inset 0 0 0 4px #3a5a1c!important;container-type:size;z-index:240!important;pointer-events:auto;text-align:left}
    body.tmdial #secChip{visibility:hidden}
    .core-wheel{position:absolute;left:1.6cqw;top:50%;--d:min(94cqh,52cqw);width:var(--d);height:var(--d);transform:translateY(-50%);touch-action:none}
    .core-wheel>canvas{position:absolute;pointer-events:none}
    .core-ring{inset:0;width:100%;height:100%}.core-portrait{image-rendering:pixelated}
    .core-portrait{left:50%;bottom:23.5%;transform:translateX(-50%);max-width:60%;max-height:58%;filter:drop-shadow(0 0 2px #070a08) drop-shadow(0 3px 5px #070a08cc)}
    .core-spin{position:absolute;inset:0;transform:rotate(var(--r));transition:transform .28s cubic-bezier(.2,.9,.3,1.12);pointer-events:none}
    .core-node{position:absolute;pointer-events:auto;width:16%;aspect-ratio:1;padding:0;transform:translate(-50%,-50%) rotate(calc(-1*var(--r)));transition:transform .28s cubic-bezier(.2,.9,.3,1.12);border:2px solid #4a6a34;border-radius:50%;background:radial-gradient(circle at 40% 30%,#3c4a40,#0e1411 72%);box-shadow:0 2px 0 #030503,inset 0 0 0 1px #030503;overflow:hidden;cursor:pointer;touch-action:none}
    .core-node canvas{display:block;width:100%;height:100%;image-rendering:pixelated;pointer-events:none;filter:brightness(.62) saturate(.8)}
    .core-node[aria-pressed=true]{border-color:#c8ff6a;box-shadow:0 0 0 2px #070a08,0 0 14px 3px var(--ink);transform:translate(-50%,-50%) rotate(calc(-1*var(--r))) scale(1.18);z-index:1;background:radial-gradient(circle at 40% 30%,color-mix(in srgb,var(--ink) 70%,#fff),color-mix(in srgb,var(--ink) 45%,#0a120a) 75%)}
    .core-node[aria-pressed=true] canvas{filter:none}
    .core-side{position:absolute;left:calc(min(94cqh,52cqw) + 4.2cqw);right:2.6cqw;top:5cqh;bottom:5cqh;display:flex;flex-direction:column;justify-content:space-between;gap:1.6cqh}
    .core-title{color:#9ac85a;font-size:clamp(9px,3.5cqh,14px);letter-spacing:.05em;padding-right:34px}
    .core-info b{display:block;font-size:clamp(14px,7.2cqh,26px);line-height:1.05;color:#f2ffe0;text-shadow:0 2px 0 #000,0 0 12px var(--ink)}
    .core-info small{color:color-mix(in srgb,var(--ink) 55%,#fff);font-size:clamp(9px,3.8cqh,14px)}
    .core-stats{display:grid;grid-template-columns:auto 1fr auto;gap:1cqh 8px;align-items:center;font-size:clamp(8px,3.4cqh,13px);color:#c4d8b4}
    .core-stats u{display:flex;gap:2px;text-decoration:none}.core-stats u i{flex:1;height:clamp(5px,2.2cqh,9px);background:#070a08;box-shadow:inset 0 0 0 1px #34482a}
    .core-stats u i.on{background:linear-gradient(#ffffff66,transparent 45%),var(--ink);box-shadow:inset 0 0 0 1px #070a08}
    .core-stats em{font-style:normal;color:#c8ff6a;min-width:3.4em;text-align:right}
    .core-techs{display:flex;gap:1.2cqw}.core-techs span{flex:1 1 0;min-width:0;text-align:center;font-size:clamp(7px,min(2.75cqh,1.36cqw),11px);line-height:1.1;color:#dcecc8}
    .core-techs img{display:block;margin:0 auto 3px;width:min(100%,clamp(28px,12.6cqh,48px));image-rendering:pixelated}
    .core-go{display:flex;gap:8px;align-items:stretch}
    .core-arrow,.core-exit,.core-confirm{font-family:inherit;cursor:pointer;touch-action:manipulation;color:#d8ffa0;border:2px solid #6fae2c;border-radius:9px;background:linear-gradient(#2a342e,#0e1411);padding:0}
    .core-arrow{width:clamp(34px,12cqh,46px);font-size:clamp(17px,6.6cqh,26px);line-height:1}
    .core-confirm{flex:1;min-height:clamp(32px,11.5cqh,44px);border-color:#c8ff6a;background:linear-gradient(color-mix(in srgb,var(--ink) 60%,#1e3a10),color-mix(in srgb,var(--ink) 26%,#0c140a));font-size:clamp(11px,4.6cqh,17px);color:#fff;text-shadow:0 1px 2px #000,0 0 3px #000}
    .core-exit{position:absolute;right:0;top:-1.5cqh;width:clamp(28px,9.5cqh,36px);aspect-ratio:1;font-size:clamp(14px,5.4cqh,20px);z-index:2}
    .core-pag{position:absolute;left:1.4cqw;top:2.4cqh;display:flex;gap:6px;z-index:3}
    .core-pag button{font-family:inherit;font-size:clamp(11px,4cqh,15px);min-width:clamp(30px,10cqh,38px);min-height:clamp(26px,8.6cqh,32px);color:#9ac85a;border:2px solid #4a6a34;border-radius:9px;background:#0e1411;padding:0 8px;cursor:pointer;touch-action:manipulation}
    .core-pag button[aria-pressed=true]{color:#fff;border-color:#c8ff6a;background:linear-gradient(color-mix(in srgb,var(--ink) 60%,#1e3a10),#0c140a)}
    .core-pas{border:1px solid #4a6a34;border-left:3px solid var(--ink);border-radius:6px;background:#070a08aa;padding:4px 8px;font-size:clamp(8px,3.1cqh,12px);line-height:1.25;color:#dcecc8}.core-pas b{color:#c8ff6a}.core-pas:empty{display:none}
    .core-pas:not(:empty)~.core-techs img{width:min(100%,clamp(28px,11cqh,44px))}
    .core-info b i{font-style:normal;font-size:clamp(8px,3.2cqh,12px);color:#fff;background:#070a08cc;border:1px solid var(--ink);border-radius:6px;padding:1px 6px;margin-left:8px;vertical-align:middle;text-shadow:none}
    .core-node.bloq canvas{filter:grayscale(1) brightness(.5)!important}.core-node.bloq::after{content:'🔒';position:absolute;inset:0;display:grid;place-items:center;font-size:clamp(12px,5cqh,20px)}
    .core-portrait.bloq{filter:grayscale(.7) brightness(.4) drop-shadow(0 0 6px var(--ink))}
    .core-confirm:disabled{border-color:#4a6a34;background:#161c18;color:#8a9a80;cursor:default}
    .core-mae{display:flex;align-items:center;gap:7px;font-size:clamp(8px,3.2cqh,12px);color:#dcecc8;margin-top:.8cqh;white-space:nowrap}.core-mae strong{color:#ffd870;font-weight:inherit}.core-mae u{flex:1;min-width:24px;height:clamp(6px,2.3cqh,9px);background:#070a08;box-shadow:inset 0 0 0 1px #6a5420;text-decoration:none}.core-mae u i{display:block;height:100%;background:linear-gradient(#fff8,transparent 45%),#f0b830;box-shadow:inset 0 0 0 1px #070a08}
    @media (orientation:portrait){.core-mae{font-size:clamp(10px,2.1cqh,13px)}}
    .core-mio{flex:0 0 auto;min-width:clamp(58px,13cqw,92px);font-family:inherit;cursor:pointer;touch-action:manipulation;color:#ffe9a8;border:2px solid #c89a2c;border-radius:9px;background:linear-gradient(#3a3216,#14110a);font-size:clamp(10px,4cqh,15px);padding:0 6px}
    .core-dial.set .core-side>:not(.core-set):not(.core-exit){display:none}.core-set{display:none}.core-dial.set .core-set{display:flex;flex-direction:column;gap:1.5cqh;height:100%}
    .core-set h4{margin:0;padding-right:40px;min-height:clamp(24px,7.4cqh,32px);font-size:clamp(12px,5cqh,18px);line-height:1.1;color:#f2ffe0}
    .core-cas,.core-lis{display:flex;gap:1cqw}.core-lis{display:grid;grid-template-columns:repeat(4,1fr);gap:1cqh 1cqw;flex:1;min-height:0;overflow-y:auto;align-content:start}
    .core-cas button,.core-lis button{position:relative;font-family:inherit;cursor:pointer;touch-action:manipulation;border:2px solid #3a5a1c;border-radius:8px;background:#0a100c;color:#dcecc8;padding:3px 2px;min-width:0;flex:1 1 0;font-size:clamp(8px,2.8cqh,11px);line-height:1.1;text-align:center}
    .core-cas button img,.core-lis button img{display:block;margin:0 auto 1px;image-rendering:pixelated;width:clamp(28px,11cqh,44px)}.core-lis button img{width:clamp(26px,9.4cqh,38px)}.core-lis{grid-auto-rows:max-content}.core-lis button{overflow-wrap:anywhere;hyphens:auto}
    .core-cas button::before{content:attr(data-n);position:absolute;left:3px;top:2px;font-size:clamp(9px,3cqh,12px);color:#ffe9a8;text-shadow:0 0 3px #000,0 0 3px #000}.core-cas button.vac{border-style:dashed;color:#8a9a80}.core-cas button.vac i{display:grid;place-items:center;height:clamp(28px,11cqh,44px);font-style:normal;font-size:clamp(18px,8cqh,30px);line-height:1}
    .core-cas button[aria-pressed=true]{border-color:#ffd870;box-shadow:0 0 0 1px #070a08,0 0 10px 1px #ffd870aa}.core-lis button.on{border-color:#8fe03a;background:#16280e}.core-lis button.on::after{content:'\\2713';position:absolute;right:4px;top:1px;color:#c8ff6a;font-size:clamp(11px,4cqh,16px);text-shadow:0 0 3px #000}
    .core-lis button.no{opacity:.75}.core-lis button.no img{filter:grayscale(1) brightness(.55)}.core-lis button em{font-style:normal;color:#ffd870}
    .core-des{min-height:clamp(26px,10.5cqh,42px);font-size:clamp(9px,2.9cqh,12px);line-height:1.2;color:#dcecc8;border-left:3px solid var(--ink);padding-left:7px}.core-des b{color:#c8ff6a}
    @media (orientation:portrait){.core-set h4{font-size:clamp(13px,2.8cqh,18px)}.core-cas button,.core-lis button{font-size:clamp(9px,1.7cqh,12px)}.core-des{font-size:clamp(11px,2cqh,14px);min-height:44px}.core-cas button img,.core-lis button img{width:min(100%,40px)}.core-cas button.vac i{height:40px;font-size:24px}.core-mio{font-size:clamp(11px,2.4cqh,15px)}}
    .core-dial :focus-visible{outline:2px solid #e8ffc0;outline-offset:2px}
    @media (orientation:portrait){#tmPick.core-dial{height:min(620px,90dvh)}.core-wheel{left:50%;top:1.5cqh;--d:min(94cqw,54cqh);transform:translateX(-50%)}.core-side{left:4cqw;right:4cqw;top:calc(min(94cqw,54cqh) + 3cqh);bottom:2.5cqh}.core-title{display:none}.core-pas{font-size:clamp(10px,1.9cqh,13px)}.core-info b i{font-size:clamp(9px,1.9cqh,12px)}.core-pag{top:1.2cqh}.core-info b{font-size:clamp(16px,4.2cqh,26px)}.core-info small,.core-stats{font-size:clamp(10px,2.3cqh,14px)}.core-techs span{font-size:clamp(8px,1.8cqh,11px)}.core-techs img{width:min(100%,44px)}.core-exit{top:auto;bottom:calc(100% + min(94cqw,54cqh) - 4cqh)}}
    @media (orientation:portrait){.core-dial.set .core-wheel{--d:min(70cqw,36cqh)}.core-dial.set .core-side{top:calc(min(70cqw,36cqh) + 3cqh)}.core-dial.set .core-exit{bottom:calc(100% + min(70cqw,36cqh) - 4cqh)}.core-set{gap:1cqh}.core-set h4{min-height:0}.core-des{min-height:34px}}
    @media (prefers-reduced-motion:reduce){.core-spin,.core-node{transition:none}}
  `;
  document.head.append(style);
  // daño y aguante medidos de verdad (docs/NOTAS.md 8.44), de 1 a 6
  const NOTA = { pequena: [2, 2], insecto: [3, 2], cefiro: [3, 2], ascua: [5, 3], prisma: [4, 6], coloso: [6, 4], astral: [6, 5], rastreador: [4, 3], abisal: [5, 4], bolido: [5, 6], zarzal: [5, 4], lobezno: [5, 5], circuito: [5, 6], espectro: [4, 3] }, N = 6;
  const atlasDe = id => tmAtlas({ ...G.P, type: 'dial', app: { ...G.P.app, tmForm: id } });
  // retrato entero, recortado a su dibujo: [lienzo]
  const listo = id => !TMJ[id] || TMJ[id].mini.naturalWidth > 0;
  function entero(id) { const A = atlasDe(id), cv = mkCanvas(8, 8); if (A.grande) { A.grande(cv); return recorta(cv); } cv.width = A.img.width / Math.max(1, Math.round(A.img.width / A.fw)); cv.height = A.fh; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; atlasBlit(g, A, A.idx.idle, DIRI.down, 0, 0, A.fw, A.fh); return recorta(cv, 4); }
  function recorta(cv, k = 1) { const w = cv.width, h = cv.height, d = cv.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data; let x0 = w, x1 = 0, y0 = h, y1 = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 <= x0) return cv; const W = x1 - x0 + 1, H = y1 - y0 + 1, o = mkCanvas(W * k, H * k), g = o.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(cv, x0, y0, W, H, 0, 0, W * k, H * k); return o; }
  // cara de cada forma: [centro x, arriba y, lado] en fracciones del retrato
  const CARA = { pequena: [.5, .0, .9], insecto: [.5, .1, .42], cefiro: [.44, .1, .5], ascua: [.5, .0, .46], prisma: [.5, .0, .5], coloso: [.5, .0, .42], astral: [.5, .0, .5], rastreador: [.5, .0, .6], abisal: [.5, .2, .32], bolido: [.5, .02, .74], zarzal: [.5, .0, .5], lobezno: [.62, .0, .5], circuito: [.5, .0, .5], espectro: [.5, .0, .46] };
  // secciones del dial: 1 las siete de siempre, 2 las que piden nivel
  const SEC = [TM_FORM_IDS.filter(k => !TM_FORMS[k].lv), TM_FORM_IDS.filter(k => TM_FORMS[k].lv)];
  let selected = 0, giro = 0, sec = 0, RET = {}, cas = 0, des = null;   // casilla elegida y técnica explicada en «Mi set»
  const onTap = (button, action) => { button.addEventListener('pointerdown', e => e.stopPropagation()); button.addEventListener('click', e => { e.stopPropagation(); action(); }); };
  function openDial(open) { const pick = document.getElementById('tmPick'); if (!pick) return; if (!open && !pick.classList.contains('core-dial')) return;
    document.body.classList.toggle('tmdial', !!open); pick.classList.add('core-dial'); pick.style.display = open ? 'block' : 'none'; pick.classList.remove('set'); if (!open) { pick.replaceChildren(); return; }
    const id = tmFormId(G.P); sec = Math.max(0, SEC.findIndex(l => l.includes(id))); selected = SEC[sec].indexOf(id); giro = -selected; build(pick); }
  function build(pick) { const ids = SEC[sec], n = ids.length; RET = {};
    pick.innerHTML = `<div class="core-wheel"><canvas class="core-ring" width="376" height="376"></canvas><canvas class="core-portrait"></canvas><div class="core-spin">${ids.map((k, i) => { const a = i / n * 2 * Math.PI - Math.PI / 2; return `<button class="core-node${tmLocked(G.P, k) ? ' bloq' : ''}" data-core-index="${i}" data-core-form="${k}" aria-label="${tmFormName(k)}" style="left:${50 + 39.4 * Math.cos(a)}%;top:${50 + 39.4 * Math.sin(a)}%"><canvas width="52" height="52"></canvas></button>`; }).join('')}</div></div><div class="core-pag">${SEC.map((l, i) => `<button data-core-sec="${i}" aria-pressed="${i === sec}" aria-label="${L2('Sección', 'Section')} ${i + 1}">${i + 1}</button>`).join('')}</div>
      <div class="core-side"><div class="core-title">${L2('Brazalete de núcleos', 'Core Bracelet')} · <span class="core-index"></span></div><button class="core-exit" aria-label="${L2('Cerrar', 'Close')}">×</button><div class="core-info" aria-live="polite"></div><div class="core-stats"></div><div class="core-pas"></div><div class="core-techs"></div>
      <div class="core-go"><button class="core-arrow core-prev" aria-label="${L2('Forma anterior', 'Previous form')}">‹</button><button class="core-confirm"></button><button class="core-mio">${L2('Mi set', 'My set')}</button><button class="core-arrow core-next" aria-label="${L2('Forma siguiente', 'Next form')}">›</button></div><div class="core-set"></div></div>`;
    const cara = (k, c) => { const R = RET[k] || (RET[k] = entero(k)), [x, y, l] = CARA[k], L = Math.round(R.height * l), g = c.getContext('2d'); c.width = c.height = L + 6; g.imageSmoothingEnabled = false; g.drawImage(R, Math.round(R.width * x - L / 2), Math.round(R.height * y), L, L, 3, 4, L, L); };
    for (const b of pick.querySelectorAll('.core-node')) { const k = b.dataset.coreForm, c = b.firstElementChild; if (listo(k)) cara(k, c); else TMJ[k].mini.addEventListener('load', () => { if (!b.isConnected) return; cara(k, c); if (ids[selected] === k) pinta(pick); }, { once: true }); }
    const step = d => { selected = (selected + d + n) % n; giro -= d; pinta(pick); }, ir = (s, i) => { sec = s; selected = i; giro = -i; build(pick); };
    const flecha = d => { const i = selected + d; if (i >= 0 && i < n) return step(d); const s = (sec + d + SEC.length) % SEC.length; ir(s, d > 0 ? 0 : SEC[s].length - 1); };   // las flechas pasan de una sección a la otra
    for (const b of pick.querySelectorAll('[data-core-sec]')) onTap(b, () => { const s = Number(b.dataset.coreSec); if (s !== sec) ir(s, 0); });
    onTap(pick.querySelector('.core-prev'), () => flecha(-1)); onTap(pick.querySelector('.core-next'), () => flecha(1)); onTap(pick.querySelector('.core-exit'), () => pick.classList.contains('set') ? pick.classList.remove('set') : openDial(false)); onTap(pick.querySelector('.core-mio'), () => { cas = 0; des = null; pick.classList.add('set'); pintaSet(pick); });
    onTap(pick.querySelector('.core-confirm'), () => { const id = ids[selected]; openDial(false); if (!tmActive(G.P) || tmFormId(G.P) !== id) tmToggle(G.P, id); });
    // girar con el dedo; un toque corto sobre una cara la elige
    const W = pick.querySelector('.core-wheel'); let g0 = null;
    const ang = e => { const r = W.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); };
    W.addEventListener('pointerdown', e => { e.stopPropagation(); g0 = { a: ang(e), m: 0, b: e.target.closest('.core-node') }; try { W.setPointerCapture(e.pointerId); } catch (x) { } });
    W.addEventListener('pointermove', e => { if (!g0) return; let d = ang(e) - g0.a; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; const p = Math.round(d / (2 * Math.PI / n)); if (Math.abs(d) > .16) g0.m = 1; if (p) { g0.a = ang(e); step(-p); } });
    const fin = e => { const q = g0; g0 = null; if (q && !q.m && q.b && e.type === 'pointerup') { let d = Number(q.b.dataset.coreIndex) - selected; if (d > n / 2) d -= n; if (d < -n / 2) d += n; if (d) step(d); } };
    W.addEventListener('pointerup', fin); W.addEventListener('pointercancel', fin); W.addEventListener('click', e => { e.stopPropagation(); const b = e.detail === 0 && e.target.closest('.core-node'); if (b) step(Number(b.dataset.coreIndex) - selected); });   // detail 0: teclado o lector de pantalla
    pinta(pick); if (typeof scnBoton === 'function') scnBoton(pick); }   // 8.53: botón del escáner (…_v854g_escaner.js)
  const falta = id => !!TM_FORMS[id].adn && !(G.P.tmAdn && G.P.tmAdn[id]);   // aún no tiene su ADN activado
  // 8.51 · maestría de la forma: nivel, barra y lo que suma
  const mae = id => { const m = tmxInfo(G.P, id); return `<div class="core-mae"><strong>\u2B50 ${L2('Maestría', 'Mastery')} ${m.n}/100</strong><u><i style="width:${Math.round(m.u * 100)}%"></i></u><span>+${tmxPc(m.dmg)} % ${L2('daño', 'damage')} · +${tmxPc(m.hp)} % ${L2('vida', 'HP')}</span></div>`; };
  // 8.52 · «Mi set»: arriba las casillas, abajo todas las técnicas de la forma. Tocar una técnica la pone en la casilla elegida; si ya estaba puesta, la quita.
  function pintaSet(pick) { const id = SEC[sec][selected], P = G.P, C = pick.querySelector('.core-set'), L = tmEqDe(P, id), T = tmTodas(id), nom = t => L2(t.n[0], t.n[1]), ico = t => `<img src="${tmIco(id, t.ico)}" alt="">`; cas = Math.min(cas, L.length - 1);
    const d = des === null ? null : T[des], txt = d ? `<b>${nom(d)}</b> · ${d.cd} s${d.lv && P.lv < d.lv ? ` · \uD83D\uDD12 ${L2('Nivel', 'Level')} ${d.lv}` : ''}${d.d ? '<br>' + L2(d.d[0], d.d[1]) : ''}` : L2('Toca una casilla y luego la técnica que quieras. Toca una técnica puesta para quitarla.', 'Tap a slot and then the technique you want. Tap an equipped technique to remove it.');
    C.innerHTML = `<h4>${L2('Mi set', 'My set')} · ${tmFormName(id)}</h4><div class="core-cas">${L.map((v, i) => `<button data-cas="${i}" data-n="${i + 1}" aria-label="${i + 1}: ${v < 0 ? L2('Vacía', 'Empty') : nom(T[v])}" aria-pressed="${i === cas}" class="${v < 0 ? 'vac' : ''}">${v < 0 ? `<i>+</i>` : ico(T[v])}</button>`).join('')}</div><div class="core-des" aria-live="polite">${txt}</div>
      <div class="core-lis">${T.map((t, i) => { const on = L.includes(i), no = !tmPuede(P, id, i); return `<button data-tec="${i}" aria-pressed="${on}" class="${on ? 'on' : no ? 'no' : ''}">${ico(t)}${nom(t)}${no ? `<br><em>\uD83D\uDD12 ${L2('Nivel', 'Level')} ${t.lv}</em>` : ''}</button>`; }).join('')}</div>
      <div class="core-go"><button class="core-mio core-res">${L2('Restablecer', 'Reset')}</button><button class="core-confirm core-ok">${L2('Listo', 'All set')}</button></div>`;
    const otra = () => { pinta(pick); pintaSet(pick); };
    for (const b of C.querySelectorAll('[data-cas]')) onTap(b, () => { cas = Number(b.dataset.cas); des = L[cas] < 0 ? null : L[cas]; pintaSet(pick); });
    for (const b of C.querySelectorAll('[data-tec]')) onTap(b, () => { const i = Number(b.dataset.tec), y = C.querySelector('.core-lis').scrollTop; des = i; if (tmPuede(P, id, i)) { const j = L.indexOf(i); if (j >= 0) { tmEquipa(P, id, j, -1); cas = j; } else { tmEquipa(P, id, cas, i); const v = tmEqDe(P, id).indexOf(-1); if (v >= 0) cas = v; } sfx('hit'); } otra(); C.querySelector('.core-lis').scrollTop = y; });
    onTap(C.querySelector('.core-res'), () => { tmEqPon(P, id, L.map((_, i) => i)); cas = 0; des = null; otra(); }); onTap(C.querySelector('.core-ok'), () => pick.classList.remove('set')); }
  function pinta(pick) { const ids = SEC[sec], id = ids[selected], F = TM_FORMS[id], B = F.buff(tmGrowth(G.P)), pc = v => (v > 0 ? '+' : v < 0 ? '\u2212' : '') + Math.abs(Math.round(v * 100)) + ' %', $q = s => pick.querySelector(s);
    pick.style.setProperty('--ink', TM_VERDE); pick.style.setProperty('--r', giro * 360 / ids.length + 'deg'); $q('.core-ring').getContext('2d').drawImage(tmReloj(376, true), 0, 0);
    for (const b of pick.querySelectorAll('.core-node')) b.setAttribute('aria-pressed', b.dataset.coreForm === id);
    if (listo(id)) { const R = RET[id] || (RET[id] = entero(id)), c = $q('.core-portrait'); c.width = R.width; c.height = R.height; c.getContext('2d').drawImage(R, 0, 0); }
    const bloq = tmLocked(G.P, id); $q('.core-portrait').classList.toggle('bloq', bloq);
    $q('.core-index').textContent = `${TM_FORM_IDS.indexOf(id) + 1} / ${TM_FORM_IDS.length}`; $q('.core-pas').innerHTML = falta(id) ? `<b>${L2('Cómo se consigue', 'How to get it')}:</b> ${tmAdnComo(id)}` : F.pas ? `<b>${L2('Pasiva', 'Passive')} · ${L2(F.pas[0][0], F.pas[0][1])}:</b> ${L2(F.pas[1][0], F.pas[1][1])}` : ''; $q('.core-info').innerHTML = `<b>${tmFormName(id)}${falta(id) ? `<i>\uD83D\uDD12 ${tmAdnTxt(id)}</i>` : F.lv && !(F.adn && !bloq) ? `<i>${bloq ? '\uD83D\uDD12 ' : ''}${L2('Nivel', 'Level')} ${F.lv}</i>` : ''}</b><small>${L2(F.role[0], F.role[1])}</small>${mae(id)}`;
    const fila = (t, v, x) => `<span>${t}</span><u>${Array.from({ length: N }, (_, i) => `<i${i < v ? ' class="on"' : ''}></i>`).join('')}</u><em>${x}</em>`;
    $q('.core-stats').innerHTML = fila(L2('Daño', 'Damage'), NOTA[id][0], '') + fila(L2('Aguante', 'Toughness'), NOTA[id][1], pc(B.hp) + ' ' + L2('vida', 'HP')) + fila(L2('Velocidad', 'Speed'), clamp(Math.round(2 + (B.spd || 0) * (B.spd > .45 ? 4 : 9)), 1, N), B.spd ? pc(B.spd) : L2('normal', 'normal'));
    $q('.core-techs').innerHTML = tmEqDe(G.P, id).map(i => tmTodas(id)[i]).filter(Boolean).map(t => `<span><img src="${tmIco(id, t.ico)}" alt="">${L2(t.n[0], t.n[1])}</span>`).join('');
    $q('.core-confirm').disabled = bloq; $q('.core-confirm').textContent = bloq ? (falta(id) ? tmAdnTxt(id) : L2('Necesitas nivel', 'You need level') + ' ' + F.lv) : tmActive(G.P) && tmFormId(G.P) === id ? L2('Ya la llevas', 'Already active') : L2('Transformar', 'Transform'); }
  hookAround('tmPickOpen', (_next, open) => openDial(open));
})();
