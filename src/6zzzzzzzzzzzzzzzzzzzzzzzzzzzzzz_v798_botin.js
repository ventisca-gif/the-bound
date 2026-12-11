// ================= 7.98: ventana de recompensas al vencer a un jefe =================
// Pedido de Sergio: «cuando vences a un jefe y consigues recompensas, que salga una ventana con lo que te tocó, cuadros con
// el icono de cada drop, y un botón claro de OK para saber qué te tocó. Que no falle y que no cause lag».
// Cómo funciona: al morir un jefe (`killMob` con `m.boss`) se abre una «captura» que anota todo lo que entra de verdad
// (giveItem que devuelve true, giveCosmetic nuevo, experiencia con gainXp y el oro ganado). El botín de los jefes sale de
// muchos sitios (bossKilled, envolturas de cada historia, pity de prendas, cofre de los portales…), así que no se copia
// ninguna tabla: se enseña lo que realmente llegó. La ventana sale 1,5 s después (tras el «¡… derrotado!») o cuando se
// cierre el diálogo o la cinemática que abra el jefe, y sigue sumando mientras esté abierta.
// Rendimiento: ni un tic por fotograma. Los ganchos solo miran una bandera; la ventana es HTML que se crea una vez y los
// iconos salen del atlas de iconos que ya existe (`iconHTML`). Animación solo con CSS y nada en modo optimizado.
// La Torre Infinita (`m.ti`) tiene su propio botín y su ritmo: ahí no sale.
const BOT97 = { cap: 0, open: 0, list: [], by: new Map(), gold0: 0, xp: 0, due: 0, wait0: 0, poll: 0, title: '', sub: '', n: 0, el: null, lost: 0, gold1: -1, th: 0 };
const BOT97_MAX = 40; // más casillas distintas se agrupan en «+N más» (nunca pasa con un jefe, pero así la ventana no crece sin límite)
function bot97Now() { return performance.now(); }
function bot97Blocked() { const P = G.P;
  return !P || P.ghost || !$('#dialog').hidden || !$('#modal').hidden || (typeof CINE !== 'undefined' && CINE.on) || (typeof CK !== 'undefined' && CK.on) || !!document.getElementById('hbOverlay'); }
// empieza (o alarga) la captura: tit = título grande, sub = de qué jefe; delay = ms hasta enseñarla
function bot97Begin(tit, sub, delay) { const P = G.P; if (!P || P.ghost) return;
  if (!BOT97.cap) { BOT97.cap = 1; BOT97.list = []; BOT97.by = new Map(); BOT97.gold0 = P.gold || 0; BOT97.xp = 0; BOT97.n = 0; BOT97.lost = 0; BOT97.gold1 = -1; BOT97.wait0 = bot97Now(); }
  else if (BOT97.gold1 >= 0) { BOT97.gold0 += (P.gold || 0) - BOT97.gold1; BOT97.gold1 = -1; BOT97.wait0 = bot97Now(); } // otro jefe tras una espera larga: vuelve a apuntar sin contar el oro de en medio
  BOT97.n++; BOT97.title = tit; BOT97.sub = sub || ''; BOT97.due = Math.max(BOT97.due || 0, bot97Now() + (delay == null ? 1500 : delay));
  if (BOT97.open) bot97Render(); else if (!BOT97.poll) BOT97.poll = setTimeout(bot97Tick, 300); }
function bot97Tick() { BOT97.poll = 0; if (!BOT97.cap || BOT97.open) return; const t = bot97Now();
  // la partida se cerró o moriste: se olvida sin ventana
  if (!G.P || G.P.ghost) { bot97Reset(); return; }
  // si otra ventana (diálogo, cartel, cinemática) sigue abierta mucho rato, se deja de apuntar lo que llegue después
  // (así no se mezcla con otras cosas), pero la ventana sale igual en cuanto se cierre
  if (BOT97.gold1 < 0 && t - BOT97.wait0 > 90000) BOT97.gold1 = G.P.gold || 0;
  if (t < BOT97.due || bot97Blocked() || G.P.dead) { BOT97.poll = setTimeout(bot97Tick, 300); return; }
  if (!BOT97.list.length && bot97Gold() <= 0 && BOT97.xp <= 0) { bot97Reset(); return; }
  bot97Show(); }
function bot97Reset() { BOT97.cap = 0; BOT97.open = 0; BOT97.list = []; BOT97.by = new Map(); BOT97.xp = 0; BOT97.due = 0; if (BOT97.poll) clearTimeout(BOT97.poll); BOT97.poll = 0; }
function bot97Gold() { const P = G.P; if (!P) return 0; const g = BOT97.gold1 >= 0 ? BOT97.gold1 : (P.gold || 0); return Math.max(0, Math.round(g - BOT97.gold0)); }
// ¿se apunta lo que entra ahora? (la captura está abierta y no lleva más de 90 s esperando)
function bot97On() { return BOT97.cap && (BOT97.open || BOT97.gold1 < 0); }
// apunta una entrada (se juntan las repetidas)
function bot97Add(key, o) { let e = BOT97.by.get(key); if (e) { e.q += o.q; if (o.lost) e.lost = 1; }
  else { if (BOT97.list.length >= BOT97_MAX) { e = BOT97.by.get('_more'); if (!e) { e = { key: '_more', more: 1, q: 0 }; BOT97.by.set('_more', e); BOT97.list.push(e); } e.q += 1; return; }
    e = Object.assign({ key }, o); BOT97.by.set(key, e); BOT97.list.push(e); }
  if (o.lost) BOT97.lost = 1; if (BOT97.open) bot97Render(); }

// ---------- lo que entra ----------
hookBefore('killMob', m => { try { if (m && m.boss && !m.ti && !m.dying && G.P && m.map === G.P.map) bot97Begin(L2('¡Recompensas!', 'Rewards!'), L2('Has derrotado a ', 'You defeated ') + (m.name || (m.def && m.def.n) || '')); } catch (e) { errOnce('v797km', e); } });
hookAfter('giveItem', (r, id, q) => { if (!bot97On()) return; try { const it = ITEMS[id]; if (!it || it.t === 'cos') return; const n = Math.max(1, q | 0 || 1);
  if (r === true) { let ql = ''; if (it.t === 'armor' && G.P) { for (let i = G.P.inv.length - 1; i >= 0; i--) { const s = G.P.inv[i]; if (s && s.id === id) { ql = s.ql || ''; break; } } }
    bot97Add('i:' + id + ':' + ql, { id, q: n, ql }); }
  else if (r === false) bot97Add('i:' + id + ':lost', { id, q: n, lost: 1 }); } catch (e) { errOnce('v797gi', e); } });
hookAfter('giveCosmetic', (r, id) => { if (!bot97On() || r !== true) return; try { bot97Add('c:' + id, { cos: id, q: 1 }); } catch (e) { errOnce('v797gc', e); } });
hookAfter('gainXp', (r, n) => { if (bot97On() && n > 0) { BOT97.xp += n; if (BOT97.open) bot97Render(); } });
// cofre de recompensa de los portales: es el botín del jefe del portal, sale en la misma ventana
if (typeof XACT !== 'undefined' && XACT.dg_reward) { const f = XACT.dg_reward[2]; XACT.dg_reward[2] = function (o) { if (o && !o.opened) bot97Begin(L2('¡Recompensas!', 'Rewards!'), L2('Cofre del portal', 'Portal chest'), 250); return f.apply(this, arguments); }; }

// ---------- la ventana ----------
function bot97Esc(s) { return typeof esc === 'function' ? esc(String(s)) : String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]); }
function bot97Num(n) { return typeof fmt === 'function' ? fmt(n) : String(n); }
function bot97Tile(e, i, anim) { let ico, name, col = RARC[0], tag = '', q = e.q, filt = '';
  if (e.more) { return `<div class="bt7t bt7m"${anim ? ` style="animation-delay:${Math.min(i, 14) * 55}ms"` : ''}><div class="bt7i"><b>+${e.q}</b></div><small>${bot97Esc(L2('más', 'more'))}</small></div>`; }
  if (e.gold) { ico = iconHTML(['coin'], 40); name = L2('Oro', 'Gold'); col = '#ffd040'; }
  else if (e.xp) { ico = iconHTML(['star', '#ffd040'], 40); name = L2('Experiencia', 'Experience'); col = '#c8a0ff'; }
  else if (e.cos) { const c = COSM[e.cos], I = ITEMS['cosi_' + e.cos]; ico = iconHTML(I && I.icon || ['hanger'], 40); name = c ? c.n : e.cos; col = RARC[(I && I.rar) || 4]; tag = '🧥';
    // la prenda de verdad, puesta en tu personaje (misma miniatura que el Armario); mientras se dibuja se ve la percha
    if (c && c.slot && typeof w28Thumb === 'function') ico += `<img class="bt7im" data-sl="${bot97Esc(c.slot)}" data-th="${bot97Esc(e.cos)}" alt="" hidden>`; }
  else { const I = ITEMS[e.id]; ico = iconHTML(I.icon, 40); name = I.n; col = RARC[I.rar || 0];
    if (e.ql && typeof ARMQ !== 'undefined') { const Q = ARMQ.find(a => a[0] === e.ql); if (Q && e.ql !== 'normal') { tag = Q[3]; col = Q[4] || col; } if (e.ql === 'shiny' && typeof shvCss === 'function' && !(G.P && G.P.shvOff)) filt = shvCss(e.id); } }
  if (filt) ico = ico.replace('<i class="ico ', `<i style="filter:${filt}" class="ico `);
  const qs = e.gold || e.xp ? bot97Num(q) : q > 1 ? '×' + bot97Num(q) : '';
  return `<div class="bt7t${e.lost ? ' bt7x' : ''}" style="--c:${col}${anim ? `;animation-delay:${Math.min(i, 14) * 55}ms` : ''}"><div class="bt7i">${ico}${qs ? `<em>${qs}</em>` : ''}${tag ? `<u>${bot97Esc(tag)}</u>` : ''}${e.lost ? '<s>✕</s>' : ''}</div><small>${bot97Esc(name)}</small></div>`; }
function bot97Render(first) { const el = BOT97.el; if (!el) return; const anim = first && !(typeof OPT !== 'undefined' && OPT.on);
  const L = BOT97.list.slice(); const g = bot97Gold(); if (g > 0) L.unshift({ gold: 1, q: g }); if (BOT97.xp > 0) L.unshift({ xp: 1, q: Math.round(BOT97.xp) });
  el.querySelector('.bt7h b').textContent = BOT97.title; el.querySelector('.bt7h small').textContent = BOT97.n > 1 ? BOT97.sub + ' · ' + L2('jefes: ', 'bosses: ') + BOT97.n : BOT97.sub;
  const box = el.querySelector('.bt7g'); box.classList.toggle('bt7a', !!anim); box.innerHTML = L.map((e, i) => bot97Tile(e, i, anim)).join('');
  const lo = el.querySelector('.bt7l'); lo.hidden = !BOT97.lost; bot97Thumbs(); }
// miniaturas de ropa (~5-60 ms cada una según el móvil): una cada 40 ms (quedan guardadas en la caché del Armario), así abrir la ventana no da tirón
function bot97Thumbs() { if (BOT97.th) return; const step = () => { BOT97.th = 0; const el = BOT97.el; if (!el || el.hidden && !BOT97.open) return;
    const im = el.querySelector('img.bt7im[hidden]:not([data-ok])'); if (!im) return; im.dataset.ok = 1;
    try { im.src = w28Thumb(im.dataset.sl, im.dataset.th); im.hidden = false; const ic = im.parentNode.querySelector('.ico'); if (ic) ic.style.display = 'none'; } catch (e) { errOnce('v797th', e); }
    BOT97.th = setTimeout(step, 40); };
  BOT97.th = setTimeout(step, 450); } // la primera tras la animación de entrada (el juego está en pausa con la ventana abierta)
function bot97Build() { if (BOT97.el) return BOT97.el; const el = document.createElement('div'); el.id = 'bt7'; el.hidden = true;
  el.innerHTML = `<div class="bt7w frame"><div class="bt7h"><b></b><small></small></div><div class="bt7g"></div><p class="bt7l" hidden>${bot97Esc(L2('Mochila llena: lo marcado con ✕ no cupo.', 'Bag full: the items marked ✕ did not fit.'))}</p><button class="btn gold big bt7ok">${bot97Esc(L2('¡OK!', 'OK!'))}</button></div>`;
  el.querySelector('.bt7ok').onclick = e => { e.stopPropagation(); bot97Close(); };
  el.addEventListener('pointerdown', e => e.stopPropagation()); el.addEventListener('touchstart', e => e.stopPropagation(), { passive: true });
  document.body.appendChild(el); BOT97.el = el;
  const st = document.createElement('style'); st.textContent = [
    '#bt7{position:fixed;inset:0;z-index:70;display:grid;place-items:center;background:radial-gradient(ellipse at center,rgba(20,10,4,.55),rgba(4,2,2,.82));padding:calc(.5em + env(safe-area-inset-top,0px)) .6em calc(.5em + env(safe-area-inset-bottom,0px));box-sizing:border-box;pointer-events:auto}',
    '#bt7[hidden]{display:none}',
    '#bt7 .bt7w{width:min(34em,94vw);max-height:92vh;display:flex;flex-direction:column;align-items:center;gap:.45em;padding:.35em .5em .55em;box-sizing:border-box}',
    '#bt7 .bt7h{text-align:center;line-height:1.15}#bt7 .bt7h b{display:block;font-size:1.55em;color:#ffe08a;letter-spacing:.06em;text-shadow:0 2px 0 #5a2a08,0 0 10px rgba(255,190,60,.55)}#bt7 .bt7h small{color:#e8d8b8;font-size:.82em}',
    '#bt7 .bt7g{display:flex;flex-wrap:wrap;justify-content:center;gap:.45em;overflow-y:auto;max-height:58vh;padding:.3em .1em;width:100%;-webkit-overflow-scrolling:touch;touch-action:pan-y}',
    '#bt7 .bt7t{width:4.6em;display:flex;flex-direction:column;align-items:center;gap:.15em}',
    '#bt7 .bt7i{position:relative;width:3.7em;height:3.7em;display:grid;place-items:center;box-sizing:border-box;border:3px solid var(--c,#fff);border-radius:.55em;background:radial-gradient(circle at 50% 38%,#4a3626,#1a110b 72%);box-shadow:0 0 7px var(--c,#fff),inset 0 0 0 2px #0008,inset 0 2px 0 #ffffff22}',
    '#bt7 .bt7i .ico,#bt7 .bt7i img{image-rendering:pixelated}',
    '#bt7 .bt7im{width:2.9em;height:2.9em;object-fit:contain;image-rendering:pixelated}',
    '#bt7 .bt7i em{position:absolute;right:.12em;bottom:.02em;font-style:normal;font-weight:700;font-size:.8em;color:#fff;text-shadow:1px 1px 0 #000,-1px 1px 0 #000,1px -1px 0 #000,-1px -1px 0 #000}',
    '#bt7 .bt7i u{position:absolute;left:-.2em;top:-.5em;text-decoration:none;font-size:.62em;padding:0 .25em;border-radius:.3em;background:#1a110b;border:1px solid var(--c,#fff);color:var(--c,#fff);white-space:nowrap}',
    '#bt7 .bt7i s{position:absolute;inset:0;display:grid;place-items:center;text-decoration:none;color:#ff6a5a;font-size:1.6em;font-weight:700;text-shadow:0 0 3px #000}',
    '#bt7 .bt7x .bt7i{filter:grayscale(.85) brightness(.6)}',
    '#bt7 .bt7m .bt7i b{color:#ffe08a;font-size:1.1em}',
    '#bt7 .bt7t small{width:100%;text-align:center;font-size:.66em;line-height:1.15;color:#f0e4cc;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;word-break:break-word}',
    '#bt7 .bt7l{margin:0;font-size:.75em;color:#ffb0a0}',
    '#bt7 .bt7ok{min-width:9em;font-size:1.15em;padding:.45em 1.6em;letter-spacing:.05em}',
    '#bt7 .bt7a .bt7t{animation:bt7in .32s cubic-bezier(.3,1.5,.6,1) both}',
    '@keyframes bt7in{from{opacity:0;transform:scale(.4) translateY(.6em)}to{opacity:1;transform:none}}',
    '@media (prefers-reduced-motion:reduce){#bt7 .bt7a .bt7t{animation:none}}',
    '@media (max-height:420px){#bt7 .bt7g{max-height:52vh}#bt7 .bt7h b{font-size:1.25em}#bt7 .bt7i{width:3.2em;height:3.2em}#bt7 .bt7t{width:4em}}'].join('');
  document.head.appendChild(st); return el; }
function bot97Show() { try { const el = bot97Build(); BOT97.open = 1; bot97Render(true); el.hidden = false; G.paused = true; if (typeof sfx === 'function') sfx('questdone'); }
  catch (e) { errOnce('v797show', e); bot97Close(); } }
function bot97Close() { const el = BOT97.el; if (el) { el.hidden = true; const g = el.querySelector('.bt7g'); if (g) g.innerHTML = ''; } const was = BOT97.open; bot97Reset();
  if (was) { G.paused = !$('#panel').hidden || !$('#dialog').hidden || !$('#modal').hidden || (typeof CK !== 'undefined' && CK.on) || (typeof CINE !== 'undefined' && CINE.on) || !!document.getElementById('hbOverlay'); if (typeof sfx === 'function') sfx('ui'); uiDirty.hud = uiDirty.inv = true; } }
// mientras esté abierta el juego sigue en pausa aunque otra ventana se cierre por debajo
for (const f of ['closeModal', 'closeDialog', 'closePanel', 'cineEnd', 'ckClose']) if (typeof globalThis[f] === 'function') hookAfter(f, () => { if (BOT97.open) G.paused = true; });
// botón atrás de Android y teclado: cierran la ventana (no el juego)
// (70_main.js pone onAndroidBack después de este archivo: se envuelve cuando ya ha cargado todo)
setTimeout(() => { const ob = window.onAndroidBack; window.onAndroidBack = function () { if (BOT97.open) { bot97Close(); return; } return ob ? ob.apply(this, arguments) : undefined; }; }, 0);
addEventListener('keydown', e => { if (!BOT97.open) return; if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); bot97Close(); } }, true);
// al cambiar de personaje o volver al título, nada pendiente
hookBefore('startGame', () => { if (BOT97.open) bot97Close(); else bot97Reset(); });

// ---------- Lupa › Sistemas ----------
if (typeof GSIS !== 'undefined') GSIS.unshift(['v798_botin', '🎁 ' + L2('Ventana de recompensas de los jefes (7.98)', 'Boss reward window (7.98)'), () => [
  L2('🎁 Al vencer a un jefe sale una ventana con todo lo que te tocó: cada objeto en su cuadro con su icono y cantidad, más el oro y la experiencia.', '🎁 When you beat a boss, a window shows everything you got: each item in its own square with its icon and amount, plus the gold and experience.'),
  L2('🧥 La ropa nueva sale puesta en tu personaje (marcada con 🧥), las armaduras con su calidad (Buena, Excelente, Shiny) y lo que no cupo en la mochila sale tachado con ✕.', '🧥 New clothes show on your character (marked 🧥), armour shows its quality (Good, Excellent, Shiny) and anything that did not fit in the bag is crossed out with ✕.'),
  L2('✅ Pulsa OK para cerrarla. El cofre de los portales también sale en esta ventana.', '✅ Press OK to close it. The portal chest also shows in this window.'),
], () => null]);
