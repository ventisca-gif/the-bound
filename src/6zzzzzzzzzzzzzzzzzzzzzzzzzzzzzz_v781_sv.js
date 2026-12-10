// ================= v7.81: SUPERVIVENCIA, bordes de las regiones (las dos ediciones, solo ganchos) =================
// Cada región repite en su margen 32 casillas de sus vecinas. Lo que construyes, rompes o talas se guarda en la región donde
// estás y las vecinas lo copian al montarse (bldRecs en v758b), pero si la vecina ya estaba en memoria no se volvía a montar:
// al cruzar, tus paredes no estaban (se atravesaban), los árboles talados seguían allí y lo roto seguía en pie.
// Ahora, cuando cambia lo construido en una región, sus vecinas cargadas se marcan y se vuelven a montar al entrar en ellas.
// (El agua del pantano que cambiaba de color en línea recta se arregla en chunkPixels con M.wsw, ver svMakeMapG.)
const SV81 = { busy: 0 };
hookAfter('bldApply', function (r, M) {
  if (SV81.busy || !M || !M.svr || typeof svParse !== 'function') return; const p = svParse(M.id); if (!p) return;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const N = G.maps[svMapId(p.rx + dx, p.ry + dy, p.L)]; if (N && N !== M) N._sv81 = 1; }
});
function sv81Fresh(N) { if (!N || !N._sv81 || !N.svr) return; N._sv81 = 0; SV81.busy++; try { bldApply(N); } catch (e) { errOnce('sv81 bld', e); } finally { SV81.busy--; } }
hookBefore('svEnter', function (N) { sv81Fresh(N); });
