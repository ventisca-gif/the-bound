'use strict';
// ===================== 8.35 — El árbol de Navidad, en el centro de la plaza de Albor =====================
// Mientras dura el evento ocupa el sitio de la fuente (que se esconde, no se borra: muchos sistemas buscan la plaza por ella)
// y al terminar, o en Supervivencia, vuelve la fuente. El tronco y los regalos son sólidos (4×2 casillas): nadie lo atraviesa.
// Va centrado con el camino (columnas 117-118, x = 1888), no con la fuente, que está 16 px a la derecha.
// Ni los vecinos ni tú lo cruzáis, y quien quede dentro al ponerlo se aparta.
const XM_PLZ = { on: false, W: null, f: null, ob: null, old: null, ents: [], box: [116, 151, 119, 152] };
function xmPlazaTree() {
  const W = G.world, Z = XM_PLZ; if (!W || !W.objs) return; if (Z.W !== W) { Z.W = W; Z.on = false; Z.ob = Z.old = null; Z.ents = []; Z.f = W.objs.find(o => o.k === 'fountain' && o.tx === 118 && o.ty === 151) || null; }
  if (!Z.f) return; const live = xmLive(), [x0, y0, x1, y1] = Z.box;
  if (live && !Z.on) { Z.on = true; Z.f.hidden = true; Z.old = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * W.w + x; Z.old.push([i, W.solidO[i], W.objAt[i]]); }
    const fp = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) fp.push([x - 118, y - 152]);
    if (!Z.ob) { ipObj(W, 'rs7_inv', 118, 152, { solid: true, xact: 'xm_arbol_alb', fp }); Z.ob = W.objs[W.objs.length - 1]; } else { Z.ob.hidden = false; for (const [i] of Z.old) { W.solidO[i] = 1; W.objAt[i] = Z.ob.id; } }
    const cx = 118 * 16, by = 152 * 16 + 14, E = o => Object.assign({ type: 'xmf', map: 'world', noShadow: 1, xmf: 1, xmAlb: 1 }, o);
    Z.ents = [E({ fk: 'arbolG', K: 0.5, x: cx, y: by, fade: [44, 128], lit: () => 6 }), E({ fk: 'regalos', x: cx - 24, y: by + 1 }), E({ fk: 'regalos', x: cx + 24, y: by + 1 })]; }
  if (!live && Z.on) { Z.on = false; Z.f.hidden = false; if (Z.ob) Z.ob.hidden = true; for (const [i, s, o] of Z.old || []) { W.solidO[i] = s; W.objAt[i] = o; } G.ents = G.ents.filter(e => !e.xmAlb); Z.ents = []; }
  if (!Z.on) return;
  for (const e of Z.ents) if (!G.ents.includes(e)) G.ents.push(e);
  // nadie se queda dentro (partidas guardadas ahí, vecinos que estaban paseando)
  const X0 = x0 * 16 - 4, X1 = x1 * 16 + 20, Y0 = y0 * 16 - 3, Y1 = y1 * 16 + 19, out = e => { if (e && e.x > X0 && e.x < X1 && e.y > Y0 && e.y < Y1) { e.y = Y1 + 2; e.wt = null; } };
  if (G.map === W) { out(G.P); for (const e of G.ents) if (e.type === 'npc' && e.map === 'world') out(e); }
}
hookBefore('xmAlborTree', () => { try { xmPlazaTree(); } catch (e) { errOnce('xmplz', e); } return HOOK_SKIP; });
{ let acc = 0; V33_TICKS.push(dt => { acc += dt || 0.016; if (acc < 2) return; acc = 0; try { xmPlazaTree(); } catch (e) { errOnce('xmplz', e); } }); }
