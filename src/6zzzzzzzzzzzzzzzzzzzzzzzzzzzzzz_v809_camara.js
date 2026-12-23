// ============================================================
// 8.09 · Cámara sin temblor al caminar (Sergio: «verifica si al caminar la cámara tiembla»). Sí temblaba: la cámara
// sigue al héroe con un retraso suave y luego el héroe y la cámara se redondeaban a píxel cada uno por su lado, así que
// al andar recto el héroe bailaba 1 px adelante y atrás en pantalla (185, 186, 185, 186…), muy visible en el teléfono.
// Arreglo: la cámara de verdad sigue igual (decimal, G.CAMF), pero la que se usa para dibujar se pone en píxel entero
// a partir del píxel del héroe menos la distancia (también entera, con margen de 0,75 px para que no salte de un
// valor a otro). Así mundo y héroe se mueven juntos píxel a píxel. Si otro código mueve la cámara a mano (cinemáticas,
// teletransporte), se respeta ese valor.
// ============================================================
G.CAMF = null;
hookAround('updateCamera', (next, dt, snap) => {
  const P = G.P, M = G.map, c = G.cam, F = G.CAMF;
  // devolver la cámara decimal antes de moverla (salvo que alguien la haya puesto a mano)
  if (F && !snap && c.x === F.qx && c.y === F.qy && F.m === M) { c.x = F.x; c.y = F.y; }
  const r = next(dt, snap);
  try { if (!P || !M) return r;
    const hx = Math.round(P.x), hy = Math.round(P.y), ox = P.x - c.x, oy = P.y - c.y;
    let rx = Math.round(ox), ry = Math.round(oy);
    if (F && F.m === M && !snap) { if (Math.abs(ox - F.rx) < 0.75) rx = F.rx; if (Math.abs(oy - F.ry) < 0.75) ry = F.ry; }
    let qx = hx - rx, qy = hy - ry; const mw = M.w * 16, mh = M.h * 16;
    // en los bordes del mapa la cámara queda fija: usar su valor tal cual
    if (mw <= VW || c.x <= 0.01 || c.x >= mw - VW - 0.01) qx = Math.round(c.x);
    if (mh <= VH || c.y <= 0.01 || c.y >= mh - VH - 0.01) qy = Math.round(c.y);
    G.CAMF = { x: c.x, y: c.y, rx, ry, qx, qy, m: M }; c.x = qx; c.y = qy;
  } catch (e) { errOnce('cam9', e); }
  return r; });
