// ================= 7.50: TAJOS DE LAS ARMAS DELANTE DEL PERSONAJE =================
// Sergio: «verifica todos tus cortes, su animación: la que tengo equipada sale su tajo y su animación en nuestro personaje
// en lugar de estar bien puesta». Cada fotograma del atlas de ataque (cobre/tiers 1-6, tiers 7-21 y Tierras sin Pintar)
// trae a la izquierda otra copia del arma y a la derecha el tajo. Se dibujaba centrado a 12 px del cuerpo, así que esa
// copia del arma (y el arranque del tajo) caía encima del personaje, que ya lleva su arma en la pose de ataque.
// Ahora: del fotograma solo se dibuja la parte del efecto (desde WSPR_CUT del ancho) y empieza justo delante del cuerpo,
// en la dirección del golpe. El impacto, las flechas y el daño no cambian.
const WSPR_CUT = 0.46, WSPR_FRONT = 9;
function wsprFxCell(set, col, x, y, alpha, ang, flip) {
  const im = WSPR_IMG[set.img]; if (!im || !im.complete || !im.naturalWidth) return false;
  const cw = set.cw || WSPR_CW, ch = set.ch || WSPR_CH, s = set.s || 1, c0 = Math.round(cw * WSPR_CUT);
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(Math.round(x), Math.round(y)); if (flip) ctx.scale(-1, 1); if (ang) ctx.rotate(ang);
  // el borde izquierdo de lo que se dibuja queda en el punto de agarre (delante del cuerpo)
  ctx.drawImage(im, (col * cw + c0) * s, set.row * ch * s, (cw - c0) * s, ch * s, 0, -ch / 2, cw - c0, ch); ctx.restore(); return true;
}
hookAround('drawFx', (next, f, cx, cy) => {
  if (!f || f.type !== 'wspr' || f.hit || f.bow || !f.set) return next(f, cx, cy);
  const k = f.t / f.dur, col = k < 0.18 ? 0 : k < 0.42 ? 1 : k < 0.66 ? 2 : 3, flip = Math.cos(f.ang) < 0, a = flip ? Math.PI - f.ang : f.ang;
  // el giro sigue la dirección del golpe (antes solo el 60 %: hacia arriba o abajo el tajo salía de lado sobre el cuerpo)
  // hacia arriba la cabeza ocupa más: el tajo empieza por encima de ella
  const sn = Math.sin(f.ang), fr = WSPR_FRONT + Math.max(0, -sn) * 14, x = f.x - cx + Math.cos(f.ang) * fr, y = f.y - cy + sn * fr * 0.8;
  if (!wsprFxCell(f.set, col, x, y, k > 0.8 ? (1 - k) * 5 : 1, flip ? -a : a, flip)) return next(f, cx, cy);
});
