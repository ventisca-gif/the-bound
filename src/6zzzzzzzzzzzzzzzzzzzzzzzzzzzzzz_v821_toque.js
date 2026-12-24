// 8.21 (las dos ediciones): «toque fantasma». Los botones del HUD que actúan al apoyar el dedo (Hablar/acción, ataque,
// dash y habilidades, `hold` de 60_ui.js) abren a veces un diálogo o una ventana justo debajo del dedo; al levantarlo,
// el teléfono manda el «clic» a lo que quedó debajo (p. ej. una opción del diálogo de un NPC) y se elegía sola.
// Con el dedo mantenido Android no manda ese clic, por eso solo pasaba con un toque corto. Aquí se descarta el clic
// que llega poco después de pulsar uno de esos botones si cae fuera del propio botón.
const TQ21 = { el: null, t: 0, MS: 700, SEL: '#bAct, #bAtk, #bDash, .sk' };
document.addEventListener('pointerdown', e => {
  const b = e.target && e.target.closest ? e.target.closest(TQ21.SEL) : null;
  TQ21.el = b; TQ21.t = b ? performance.now() : 0;
}, true);
document.addEventListener('click', e => {
  if (!TQ21.el) return;
  const fresh = performance.now() - TQ21.t < TQ21.MS, inside = TQ21.el.contains(e.target);
  TQ21.el = null;   // solo el primer clic tras el toque
  if (fresh && !inside) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); }
}, true);
