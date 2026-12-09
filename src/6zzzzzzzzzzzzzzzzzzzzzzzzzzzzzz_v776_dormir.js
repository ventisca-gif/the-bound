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

// ================= 7.76 · «Tiempo jugado» de la cuenta que no vuelve a cero =================
// El contador del menú se guarda solo en este móvil (thebound.pt.<cuenta>) y la nube no lo trae: al reinstalar y cargar
// la partida con el código salía «2 min» aunque el héroe llevaba 80 h. Ahora nunca baja de la suma del tiempo de los
// héroes de la cuenta en este móvil, ni de lo que tu propia cuenta ya tenía en el top en línea.
function v776HrsFloor() { try {
  if (!HRS.k) return; let sum = 0; const slots = typeof accSlots === 'function' ? accSlots(ACC || '') : [];
  for (const v of slots) { if (!v) continue; try { const s = typeof v === 'string' ? JSON.parse(v) : v; sum += Math.max(0, +(s && s.playT) || 0); } catch (e) { } }
  if (sum > HRS.s) { HRS.s = Math.min(HRS_CAP, sum); hrsSave(); }
} catch (err) { errOnce('v776 hrs', err); } }
hookAround('hrsLoad', function (next) { const k0 = HRS.k, r = next(); if (HRS.k !== k0) v776HrsFloor(); return r; });
hookAfter('refreshTitle', function () { v776HrsFloor(); });
hookBefore('hrsMerge', function (arr) { try {
  if (!Array.isArray(arr) || !ACC) return; const me = hrsSelfEntry(ACC); if (!me || !me.id) return;
  for (const raw of arr.slice(0, 40)) { const e = hrsClean(raw); if (e && e.id === me.id && e.h > HRS.s + 60) { hrsLoad(); HRS.s = Math.min(HRS_CAP, e.h); hrsSave(); hrsUI(); } }
} catch (err) { errOnce('v776 hrs top', err); } });

// ================= 7.76 · Mundo abierto: los NPC de pueblos lejanos también «duermen» =================
// En el mundo hay ~240 NPC de todos los pueblos y casi todos están a muchas pantallas; cada fotograma decenas de sistemas
// recorrían también a esos (en Albor, quitarlos subía de 33 a 44 FPS a CPU×4). Ahora los que están a más de 5 pantallas
// salen de G.ents y vuelven a 4 pantallas. Son NPC con nombre (misiones, enciclopedia), así que las búsquedas por
// G.ents.find / some / includes los siguen encontrando (no se pierden ni se duplican). No duermen los de vida diaria,
// tabernas, bodas, trenes, escenas, familia, cazadores, los que te siguen ni el NPC con el que hablas.
const V776W = { s: [], t: 0, u: 0 };
const V776_AP = Array.prototype;
function v776Patch(a) {
  if (!Array.isArray(a) || a._v776) return a;
  Object.defineProperty(a, '_v776', { value: 1 });
  Object.defineProperty(a, 'find', { value: function (f, t) { const r = V776_AP.find.call(this, f, t); return r !== undefined || !V776W.s.length ? r : V776_AP.find.call(V776W.s, f, t); }, writable: true, configurable: true });
  Object.defineProperty(a, 'some', { value: function (f, t) { return V776_AP.some.call(this, f, t) || (V776W.s.length > 0 && V776_AP.some.call(V776W.s, f, t)); }, writable: true, configurable: true });
  Object.defineProperty(a, 'includes', { value: function (x, i) { return V776_AP.includes.call(this, x, i) || (V776W.s.length > 0 && V776_AP.includes.call(V776W.s, x)); }, writable: true, configurable: true });
  return a;
}
{ let cur = v776Patch(G.ents); Object.defineProperty(G, 'ents', { get() { return cur; }, set(v) { cur = v776Patch(v); }, enumerable: true, configurable: true }); }
function v776WSleepable(e) {
  if (!e || e.type !== 'npc' || e.map !== 'world' || e.remove || e.hidden) return false;
  if (e.aih || e.follow || e.kidOf || e.pet || e.scene || e.dawnCrew || e.crewReady || e.life || e.tav || e.wedTmp || e.weddingNpc || e.paxSt || e.goal || e.seatO || e.barrOf || e.infHome || e.chat || e.flash || e.yacht || e.mt || e.ai || e.v719 || e.trT || e.loopAnim) return false;
  if (e.def && e.def.tf) return false;
  if (e === (typeof COMP !== 'undefined' && COMP && COMP.e) || (typeof dlg !== 'undefined' && dlg && dlg.npc === e)) return false;
  return true;
}
function v776WWake(all) { const S = V776W.s; if (!S.length) return; const P = G.P, wx = VW * 4, wy = VH * 4, keep = [], add = [];
  for (const e of S) { if (e.remove) continue; if (all || !P || e.map !== 'world' || (Math.abs(e.x - P.x) < wx && Math.abs(e.y - P.y) < wy)) add.push(e); else keep.push(e); }
  V776W.s = keep; if (add.length) { const a = G.ents; for (const e of add) if (!V776_AP.includes.call(a, e)) a.push(e); } }
V33_TICKS.push(() => { try {
  const M = G.map, P = G.P; if (!M || !P || !M.isWorld) return;
  if (G.t < V776W.t && V776W.t - G.t < 1) return; V776W.t = G.t + 0.25;
  v776WWake(false);
  if (G.t < V776W.u && V776W.u - G.t < 2) return; V776W.u = G.t + 1;
  const fx = VW * 5, fy = VH * 5; let n = 0;
  for (const e of G.ents) if (e.type === 'npc' && (Math.abs(e.x - P.x) > fx || Math.abs(e.y - P.y) > fy) && v776WSleepable(e)) n++;
  if (n < 15) return;
  const keep = [];
  for (const e of G.ents) { if ((Math.abs(e.x - P.x) > fx || Math.abs(e.y - P.y) > fy) && v776WSleepable(e)) V776W.s.push(e); else keep.push(e); }
  G.ents = keep;
} catch (err) { errOnce('v776 mundo', err); } });
// partida nueva o cargada: los dormidos de la anterior se olvidan; al volver al mundo se despiertan los cercanos enseguida
hookBefore('startGame', function () { V776W.s = []; V776W.t = V776W.u = 0; });
hookAfter('setMap', function () { V776W.t = 0; });
// la posición en el mundo de un NPC (flechas de misión) también mira a los dormidos
hookAfter('npcWorldPos', function (r, id) { if (r || !V776W.s.length) return; for (const e of V776W.s) if (e.type === 'npc' && typeof sameNpc === 'function' && sameNpc(e.id, id) && e.map === 'world') return [e.x / 16, e.y / 16]; });
