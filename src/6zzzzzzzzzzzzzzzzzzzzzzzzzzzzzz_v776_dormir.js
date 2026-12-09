// ================= 7.76 · Gente lejana de las ciudades «dormida» =================
// En Lima, México, España, Cusco, Trujillo… hay cientos de NPC genéricos (multitud `pe_12`, `mx_40`, `es_7`… y vendedores
// repetidos como camareros, paelleros o puestos) repartidos por todo el mapa. Aunque estén a muchas pantallas, cada
// fotograma decenas de sistemas recorren G.ents entero, y eso se notaba en celulares de gama media y baja.
// Ahora los genéricos a más de ~3 pantallas se apartan de G.ents (los mismos objetos, con su estado) y vuelven en cuanto
// te acercas a ~2,5 pantallas, antes de que se vean. No se tocan los NPC únicos (los que buscan las flechas de misión,
// la enciclopedia o las rutinas por su nombre), los cazadores, los que te siguen, los de escenas, procesiones, colas,
// pareja, hijos ni mascotas. Al salir de la ciudad vuelven a su sitio (con la ciudad aparcada de la 6.56 si la hay).
const V776 = { t: 0, s: 0 };
function v776Generic(e, M, C, cnt) {
  if (!e || e.type !== 'npc' || e.remove || !(e.map === M.id || (e.map === 'hidden' && e._v74h === M.id))) return false;
  if (e.aih || e.follow || e.kidOf || e.pet || e.scene || e.dawnCrew || e.crewReady || e.v75r || e.v75t || e._v76q || e.v74keep || e.chat) return false;
  if (e === (typeof COMP !== 'undefined' && COMP && COMP.e) || (typeof dlg !== 'undefined' && dlg && dlg.npc === e)) return false;
  const id = String(e.id || ''); if (!id || id === C.a || /proc|cart|v7\dr?_|caz_/.test(id)) return false;
  return C.re.test(id) || (cnt[id] || 0) >= 5;
}
function v776Wake(M, all) {
  const S = M && M._v776; if (!S || !S.length) return; const P = G.P, wx = VW * 2.5, wy = VH * 2.5, keep = [];
  for (const e of S) { if (e.remove) continue; if (all || !P || (Math.abs(e.x - P.x) < wx && Math.abs(e.y - P.y) < wy)) G.ents.push(e); else keep.push(e); }
  M._v776 = keep;
}
V33_TICKS.push(() => { try {
  const M = G.map, P = G.P; if (!M || !P || typeof V74_CITY === 'undefined') return; const C = V74_CITY[M.id]; if (!C) return;
  if (G.t < V776.t && V776.t - G.t < 1) return; V776.t = G.t + 0.25;
  v776Wake(M, false);
  if (G.t < V776.s && V776.s - G.t < 2) return; V776.s = G.t + 1;
  const fx = VW * 3, fy = VH * 3, cnt = {}; let far = 0;
  for (const e of G.ents) if (e.type === 'npc' && (e.map === M.id || e._v74h === M.id)) { cnt[e.id] = (cnt[e.id] || 0) + 1; if (Math.abs(e.x - P.x) > fx || Math.abs(e.y - P.y) > fy) far++; }
  if (far < 20) return;
  const S = M._v776 || (M._v776 = []), keep = [];
  for (const e of G.ents) { if ((Math.abs(e.x - P.x) > fx || Math.abs(e.y - P.y) > fy) && v776Generic(e, M, C, cnt)) S.push(e); else keep.push(e); }
  if (keep.length !== G.ents.length) G.ents = keep;
} catch (err) { errOnce('v776 dormir', err); } });
// al cambiar de mapa: los dormidos vuelven con su ciudad (corre después del aparcado de la 6.56)
hookBefore('setMap', function (M2) { try {
  const old = G.map; if (!old || old === M2 || !old._v776 || !old._v776.length) return;
  // si la 6.56 no aparcó la ciudad (con la gente dormida quedaban menos de 60 en G.ents), se aparca aquí igual que allí
  if (!Array.isArray(old._v656park) && old !== G.world && old.id && typeof v656Parkable === 'function') { const park = [], keep = []; for (const e of G.ents) (v656Parkable(e, old.id) ? park : keep).push(e); old._v656park = park; G.ents = keep; }
  if (Array.isArray(old._v656park)) { for (const e of old._v776) if (!e.remove) old._v656park.push(e); old._v776 = []; }
  else v776Wake(old, true);
} catch (err) { errOnce('v776 setMap', err); } });
// guardar/cargar o teletransportes dentro de la misma ciudad: si el jugador salta lejos, se despiertan en el siguiente cuarto de segundo
