// ============================================================
// 8.09 · Cámara sin temblor al caminar (Sergio: «verifica si al caminar la cámara tiembla»). La cámara sigue al héroe
// con retraso suave; héroe y cámara se redondeaban cada uno por su lado y el héroe bailaba 1 px en pantalla.
// 8.12 (Sergio: «hay algo grave al caminar con el joystick: la cámara tiembla, también en el Polo Norte»): con la
// cámara en píxeles enteros, a 1,23 px por fotograma el mundo avanzaba 1, 1, 1, 2 px (en el teléfono, 4 y luego 8 px
// de pantalla): un tirón cada 4 fotogramas. El lienzo ya se dibuja al doble por dentro (HDS = 2), así que ahora la
// cámara va en medios píxeles: el mundo avanza 1 / 1,5 px sin desenfoque (cada medio píxel es un píxel real del
// lienzo) y el héroe sigue clavado en su sitio:
// - updateCamera: cámara de dibujo = posición del héroe (en medios píxeles) − distancia (también en medios píxeles,
//   con margen para no saltar entre dos valores). G.CAMF guarda la cámara decimal de verdad.
// - render: el motor redondea la cámara a entero; se le da la parte entera y todo el dibujo del mundo se desplaza la
//   mitad que falta (ctx.translate). drawEnt del héroe se corrige para quedar en su medio píxel exacto.
// - Cinemáticas (XCN) y otros códigos que mueven la cámara a mano: también en medios píxeles.
// Sin HD (HDS = 1) funciona como en la 8.09, en píxeles enteros. Coste: unas restas por fotograma.
// ============================================================
G.CAMF = null;
const CAM12 = { fx: 0, fy: 0, hx: 0, hy: 0, on: 0 };
const cam12q = v => Math.round(v * nitEsc()) / nitEsc();
hookAround('updateCamera', (next, dt, snap) => {
  const P = G.P, M = G.map, c = G.cam, F = G.CAMF;
  // devolver la cámara decimal antes de moverla (salvo que alguien la haya puesto a mano)
  if (F && !snap && c.x === F.qx && c.y === F.qy && F.m === M) { c.x = F.x; c.y = F.y; }
  const r = next(dt, snap);
  try { if (!P || !M) return r; const u = 1 / nitEsc(), hold = 0.75 * u;
    const hx = cam12q(P.x), hy = cam12q(P.y), ox = P.x - c.x, oy = P.y - c.y;
    let rx = cam12q(ox), ry = cam12q(oy);
    if (F && F.m === M && !snap) { if (Math.abs(ox - F.rx) < hold) rx = F.rx; if (Math.abs(oy - F.ry) < hold) ry = F.ry; }
    let qx = hx - rx, qy = hy - ry; const mw = M.w * 16, mh = M.h * 16;
    // en los bordes del mapa, o si la cámara no sigue al héroe (cinemática), se usa su valor en medios píxeles
    const follow = !(typeof XCN !== 'undefined' && XCN.on && XCN.cam && XCN.cam !== 'P');
    // 8.13 (Sergio: «camino por acá [Polo Norte] y tiembla la pantalla»): antes, cerca del borde del mapa se cambiaba de
    // redondeo (cámara del motor ↔ héroe) y la cámara iba ±0,5 px adelante y atrás. El Polo es pequeño (64 casillas) y
    // se llega mucho al borde. Ahora: un solo redondeo, recortado al borde ya en medios píxeles, y nunca retrocede
    // contra el movimiento real de la cámara.
    if (!follow || mw <= VW) qx = cam12q(c.x); else qx = Math.max(0, Math.min(Math.floor((mw - VW) * nitEsc()) / nitEsc(), qx));
    if (!follow || mh <= VH) qy = cam12q(c.y); else qy = Math.max(0, Math.min(Math.floor((mh - VH) * nitEsc()) / nitEsc(), qy));
    if (F && F.m === M && !snap && follow) { const dx = c.x - F.x, dy = c.y - F.y;
      if ((qx - F.qx) * dx < 0 || (!dx && Math.abs(qx - F.qx) <= u)) qx = F.qx;
      if ((qy - F.qy) * dy < 0 || (!dy && Math.abs(qy - F.qy) <= u)) qy = F.qy; }
    G.CAMF = { x: c.x, y: c.y, rx, ry, qx, qy, m: M }; c.x = qx; c.y = qy;
  } catch (e) { errOnce('cam9', e); }
  return r; });
// dibujo: parte entera al motor + desplazamiento de medio píxel para todo el mundo
hookAround('render', (next) => { const c = G.cam; if (!c || nitEsc() < 2 || !G.map || !G.P) return next();
  const ox = c.x, oy = c.y, qx = cam12q(ox), qy = cam12q(oy), ix = Math.round(qx), iy = Math.round(qy), fx = qx - ix, fy = qy - iy;   // (las cinemáticas dejan la cámara con decimales: aquí se pone en medios píxeles)
  if (!fx && !fy) { if (ox === qx && oy === qy) return next(); c.x = qx; c.y = qy; try { return next(); } finally { c.x = ox; c.y = oy; } }
  const P = G.P; c.x = ix; c.y = iy; CAM12.on = 1; CAM12.fx = fx; CAM12.fy = fy;
  // el héroe: donde lo pondría el motor (redondeo entero + desplazamiento) frente a su medio píxel exacto
  CAM12.hx = (cam12q(P.x) - qx) - (Math.round(P.x - ix) - fx); CAM12.hy = (cam12q(P.y) - qy) - (Math.round(P.y - iy) - fy);
  ctx.save(); ctx.translate(-fx, -fy);
  try { return next(); } finally { ctx.restore(); c.x = ox; c.y = oy; CAM12.on = 0; } });
hookAround('drawEnt', (next, e, cx, cy) => { if (!CAM12.on || e !== G.P || (!CAM12.hx && !CAM12.hy)) return next(e, cx, cy);
  ctx.save(); ctx.translate(CAM12.hx, CAM12.hy); try { return next(e, cx, cy); } finally { ctx.restore(); } });
