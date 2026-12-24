// ================= 8.17: ARMA SECUNDARIA: QUITARLA EN EL TELÉFONO Y EL CAÑÓN BIEN ACOMODADO =================
// Pedido de Sergio: «si me sale otra arma secundaria, ¿saldrá la que tenía en el inventario? Creo que no me puedo quitar
// esa arma secundaria… y mira que el cañón de bolas de nieve esté acomodado».
// - Cambiarla ya devolvía la anterior al inventario (rz9SecEquip). Lo que fallaba era «mantener pulsado» la casilla en
//   Android: al mantener el dedo, el navegador manda pointercancel y eso borraba el temporizador, así que nunca se abría
//   la lista para cambiarla o quitarla. Ahora la casilla escucha también touchend, no hace caso de pointercancel y no deja
//   salir el menú del navegador. Además el inventario muestra el arma secundaria puesta con «Cambiar» y «Quitar».
// - Cañón de Bolas de Nieve: antes se dibujaba su icono (inclinado 45°) encima del cuerpo y apuntando al revés al ir a la
//   izquierda. Ahora tiene su dibujo HD en la mano para cada dirección: de lado horizontal a la altura de la cadera y
//   apuntando adonde miras, de frente con la boca hacia ti y de espaldas asomando por el hombro. Sin coste por fotograma:
//   cada vista se dibuja una vez y se guarda.
const X17H = { c: {}, z: 0.75 };   // z: tamaño en la mano (al 100 % el cañón medía más que el personaje)
const X17_HELD = {
  // de lado (mirando a la derecha); a: punto de la mano en el dibujo (en píxeles del juego)
  canon_s: [30, 15, 9, 11, (g, r, el, poly, ln) => {
    el(32, 27, 22, 2, 'rgba(0,0,0,.18)');
    r(2, 9, 8, 12, '#8a141c'); r(3, 10, 5, 4, '#e03a44'); el(4, 15, 3, 5, '#c81e2a');
    r(8, 6, 44, 17, '#1a2438'); r(8, 6, 44, 4, '#6a80a8'); r(8, 10, 44, 6, '#3a4c72'); r(8, 16, 44, 4, '#26344e'); r(8, 20, 44, 3, '#121a2a');
    r(10, 7, 38, 1, '#a8c0e8');
    for (const x of [17, 33]) { r(x, 5, 4, 19, '#9a7408'); r(x + 1, 5, 2, 19, '#ffd23a'); r(x + 1, 6, 1, 4, '#fff2b0'); }
    r(50, 3, 7, 23, '#9a7408'); r(51, 3, 5, 23, '#e0b830'); r(52, 4, 2, 6, '#fff2b0');
    el(57, 14, 3, 6, '#ffffff'); el(56, 12, 1, 2, '#e8f4ff');
    r(25, 11, 1, 5, '#e8f4ff'); r(23, 13, 5, 1, '#e8f4ff'); r(24, 12, 3, 3, '#ffffff');
    r(13, 22, 9, 3, '#3a2410'); r(14, 23, 6, 6, '#6a4420'); r(15, 24, 2, 4, '#8a5a2c');
    for (const x of [12, 29, 42]) { r(x, 4, 3, 2, '#ffffff'); r(x + 1, 3, 2, 1, '#e8f4ff'); }
  }],
  // de frente: la boca del cañón mira hacia ti
  canon_d: [18, 18, 9, 6, (g, r, el, poly, ln) => {
    r(10, 2, 16, 18, '#1a2438'); r(10, 2, 4, 18, '#6a80a8'); r(14, 2, 7, 18, '#3a4c72'); r(21, 2, 5, 18, '#141c2c'); r(11, 3, 1, 14, '#a8c0e8');
    r(9, 8, 18, 4, '#9a7408'); r(10, 9, 16, 2, '#ffd23a');
    el(18, 25, 10, 9, '#9a7408'); el(18, 24, 9, 8, '#e0b830'); el(15, 21, 3, 2, '#fff2b0');
    el(18, 25, 6, 6, '#0c1220'); el(18, 26, 5, 4, '#ffffff'); el(17, 25, 2, 2, '#e8f4ff');
    r(4, 6, 6, 5, '#6a4420'); r(5, 7, 3, 3, '#8a5a2c');
    r(12, 1, 3, 2, '#ffffff'); r(20, 1, 3, 2, '#ffffff');
  }],
  // de espaldas: asoma por encima del hombro, se ve la tapa roja de atrás
  canon_u: [14, 20, 7, 15, (g, r, el, poly, ln) => {
    r(8, 2, 12, 26, '#1a2438'); r(8, 2, 3, 26, '#6a80a8'); r(11, 2, 5, 26, '#3a4c72'); r(16, 2, 4, 26, '#141c2c');
    r(7, 1, 14, 4, '#9a7408'); r(8, 1, 12, 2, '#e0b830'); el(14, 1, 3, 1, '#ffffff');
    r(7, 13, 14, 3, '#9a7408'); r(8, 14, 12, 1, '#ffd23a');
    el(14, 32, 8, 5, '#8a141c'); el(14, 31, 7, 4, '#c81e2a'); el(12, 30, 3, 2, '#e03a44');
  }],
};
// qué arma tiene dibujo propio y con qué vistas
const X17_HOLD = { xm_sec_canon: 'canon' };
function x17HeldArt(k) { if (X17H.c[k]) return X17H.c[k]; const D = X17_HELD[k]; if (!D || typeof xmArt !== 'function') return null; return (X17H.c[k] = xmArt(D[0], D[1], D[4])); }
// x, y: los pies; d: dirección; a: opacidad
function x17HeldDraw(id, x, y, d, a) { const b = X17_HOLD[id]; if (!b) return false; const v = d === 'up' ? 'u' : d === 'down' ? 'd' : 's', k = b + '_' + v, D = X17_HELD[k], c = x17HeldArt(k); if (!c) return false;
  const hx = d === 'left' ? -6 : d === 'right' ? 6 : d === 'up' ? 7 : 7, hy = d === 'up' ? -13 : -9, bob = Math.sin(G.t * 3) > 0.6 ? 1 : 0;
  ctx.save(); ctx.globalAlpha = a; ctx.imageSmoothingEnabled = false; ctx.translate(Math.round(x + hx), Math.round(y + hy + bob)); if (d === 'left') ctx.scale(-1, 1);
  const z = X17H.z; ctx.drawImage(c, -D[2] * z, -D[3] * z, D[0] * z, D[1] * z); ctx.restore(); return true; }
// el tuyo: la capa genérica de la 8.10 (icono inclinado) no lo dibuja; lo dibuja esta
hookBefore('xmHoldSet', (id) => { if (X17_HOLD[id]) return HOOK_SKIP; });
V33_TICKS.push(() => { if (XMHOLD.id && X17_HOLD[XMHOLD.id]) XMHOLD.id = null; });
WORLD_DRAW.push((cx, cy) => { const P = G.P; if (!P || P.dead || P.x16hide || typeof x16XSec !== 'function') return; const id = x16XSec(); if (!id || !X17_HOLD[id]) return; x17HeldDraw(id, P.x - cx, P.y - cy, P.dir || 'down', 1); });
// los demás jugadores
hookBefore('x16HandDraw', (img, x, y, d, a) => { if (!G.remote) return; for (const r of G.remote.values()) { const id = r.gear && X16_XSEC[r.gear.sec]; if (id && X17_HOLD[id] && Math.abs(r.x - (x + G.cam.x)) < 2 && Math.abs(r.y - (y + G.cam.y)) < 2) { x17HeldDraw(id, x, y, d, a); return HOOK_SKIP; } } });

// ---- la casilla en el teléfono: mantener pulsado abre la lista aunque el navegador mande pointercancel ----
function x17SecBind() { const b0 = document.getElementById('bSec'); if (!b0 || b0.x17) return; const b = b0.cloneNode(true); b0.replaceWith(b); b.x17 = 1;   // sin los oyentes viejos
  b.style.touchAction = 'none'; b.style.userSelect = 'none'; b.style.webkitUserSelect = 'none'; b.style.webkitTouchCallout = 'none';
  let lp = null, done = false, down = false;
  const start = e => { if (e.cancelable) e.preventDefault(); e.stopPropagation(); if (down) return; down = true; done = false; clearTimeout(lp); lp = setTimeout(() => { if (!down) return; done = true; down = false; rz9SecPick(); }, 550); };
  const end = e => { if (e && e.cancelable) e.preventDefault(); if (!down) return; down = false; clearTimeout(lp); if (!done) rz9SecUse(); };
  b.addEventListener('pointerdown', start); b.addEventListener('pointerup', end); b.addEventListener('touchend', end, { passive: false });
  b.addEventListener('pointercancel', e => e.stopPropagation());   // Android lo manda al mantener: no cancela nada
  b.addEventListener('touchcancel', () => { down = false; clearTimeout(lp); });
  b.addEventListener('contextmenu', e => { e.preventDefault(); e.stopPropagation(); });
  b.addEventListener('touchstart', e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
  try { rz9SecRefresh(true); } catch (e) { } }
hookAfter('rz9SecMount', () => x17SecBind());
let _x17t = 0; V33_TICKS.push(dt => { _x17t += dt || 0; if (_x17t < 1) return; _x17t = 0; x17SecBind(); });

// ---- inventario: el arma secundaria puesta, con Cambiar y Quitar ----
hookAfter('renderInv', (r, B) => { try { const P = G.P; if (!P || (typeof svOn === 'function' && svOn())) return; const S = P.rz9 || {}, id = S.sec; if (!id || !ITEMS[id] || !RZ9_SEC[id]) return;
  const root = B || document, gl = root.querySelector('.invL .goldline'); if (!gl || root.querySelector('#x17sec')) return; const it = ITEMS[id];
  const d = document.createElement('div'); d.id = 'x17sec'; d.className = 'x17sec';
  d.innerHTML = `${iconHTML(it.icon, 22)}<span>🗡 ${L2('Arma secundaria puesta', 'Secondary weapon on')}: <b style="color:${RARC[it.rar || 0]}">${esc(it.n)}</b></span><button class="btn sm" id="x17ch">${L2('Cambiar', 'Change')}</button><button class="btn sm danger" id="x17rm">${L2('Quitar', 'Remove')}</button>`;
  gl.after(d); d.querySelector('#x17ch').onclick = () => { rz9SecPick(); }; d.querySelector('#x17rm').onclick = () => { rz9SecOff(); if (!rz9P().sec) toast('🗡 ' + it.n + ' · ' + L2('vuelve al inventario', 'back in your inventory'), 'ok'); renderPanel(); }; } catch (e) { if (typeof errOnce === 'function') errOnce('x17inv', e); } });
{ const st = document.createElement('style'); st.textContent = '.x17sec{display:flex;align-items:center;gap:.4em;flex-wrap:wrap;margin-top:.4em;padding:.35em .5em;border:1px solid #ffcf5a;border-radius:6px;background:rgba(40,26,8,.55);font-size:.85em}.x17sec span{flex:1;min-width:8em}';
  document.head.appendChild(st); }
