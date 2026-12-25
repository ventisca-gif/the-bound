// ============================================================
// 8.32 · EL TIEMPO SE PARA EN LAS ESCENAS (Sergio: «que se pare el tiempo para el jugador, que los enemigos cerca se detengan»)
// Hasta ahora una escena solo paraba a tu personaje: enemigos, zonas de daño, proyectiles y veneno seguían.
//  a) Escena de un jefe: se para el mundo entero de quien la ve (G.t no avanza: todo lo que va por el reloj del juego sigue
//     donde estaba al terminar). Solo se mueven quien habla, la cámara y las chispas. Online se sigue mandando tu presencia.
//  b) Las demás escenas (Navidad, besos…): los personajes se mueven, pero los enemigos no y nadie puede hacerte daño.
//  c) Al terminar quedan 1,5 s sin daño para reaccionar.
// Online no afecta a otros: los enemigos son de cada uno, y en grupo la escena sale a la vez para los que están cerca.
// ============================================================
let pzRed = 0; const pzJefe = () => XCN.on && ESC.m;
hookAround('update', (next, dt) => {
  if (!pzJefe() || !G.P || !G.map || G.paused || G.P.dead || G.fade > 0 || G.fadeTarget > 0) return next(dt);
  G.hitstop = 0; sceneUpdate(dt);
  for (const p of G.parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vz -= p.g * dt; if (p.z < 0 && p.g > 0) { p.z = 0; p.vz *= -0.3; p.vx *= 0.6; p.vy *= 0.6; } }
  G.parts = G.parts.filter(p => p.t < p.life); for (const t of G.texts) t.t += dt; G.texts = G.texts.filter(t => t.t < t.life);
  if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 18);
  updateCamera(dt); netTick(dt);
  // el «sigo aquí» de la red va por G.t, que está parado: sin esto, a los 3 s no contaba tu voto y a los 10 s desaparecías del grupo de los demás
  if ((pzRed += dt) > 1) { pzRed = 0; netPresence(true); }
});
// una escena de verdad: la de diálogos (XCN.on) o una corta con duración. Si algo la dejara a medias, se cierra sola: nunca quedas inmortal.
const pzViva = () => !!SCENE && (SCENE.kind === 'xm' ? !!XCN.on : !(SCENE.t > (SCENE.dur || 10) + 3));
hookBefore('update', () => { if (SCENE && !pzViva()) SCENE = null; });
hookAfter('setMap', () => { if (pzJefe()) xcEnd(); });   // si te trasladas en mitad de la escena (otro mapa o otro sitio), se cierra
hookBefore('updateMob', () => { if (pzViva()) return HOOK_SKIP; });
hookBefore('updatePlayer', () => { if (pzViva() && G.P) G.P.dot = 0; });   // veneno y quemadura esperan
hookAround('hurtPlayer', (next, ...a) => pzViva() ? undefined : next(...a));
hookAfter('xcEnd', () => { const P = G.P; if (P && !P.dead) P.ifr = Math.max(P.ifr || 0, 1.5); });
// mientras habla un jefe no salen los carteles ni los bocadillos de los demás: solo su nombre
hookBefore('drawOverhead', e => { if (pzJefe() && e !== ESC.m) return HOOK_SKIP; });
// ---------- pantalla de inicio: con cuenta y varios personajes, el título empujaba «Nueva partida» fuera y la versión salía encima ----------
function pzTitulo() { const T = $('#title'), L = T && T.querySelector('.logo'); if (!L || T.hidden || T.classList.contains('creating')) return; const C = L.querySelector('canvas,img') || L;
  C.style.zoom = ''; const lista = [...T.children].filter(e => e !== L && getComputedStyle(e).position === 'static' && e.offsetHeight), gap = parseFloat(getComputedStyle(T).rowGap) || 0;
  const libre = T.clientHeight - 10 - lista.reduce((n, e) => n + e.offsetHeight + gap, 0), h = L.offsetHeight; if (h > libre) C.style.zoom = Math.max(0.35, libre / h).toFixed(3); }
hookAfter('refreshTitle', () => { pzTitulo(); setTimeout(pzTitulo, 60); }); addEventListener('resize', () => setTimeout(pzTitulo, 120));
