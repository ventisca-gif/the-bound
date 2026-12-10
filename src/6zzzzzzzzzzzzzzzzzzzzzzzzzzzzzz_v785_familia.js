// ================= v7.85: LA FAMILIA DESCANSA EN CASA Y CENA TODA JUNTA (las dos ediciones, solo ganchos) =================
// 1. Los hijos y nietos ya no pasean por la plaza del pueblo de tu casa (de día salían hasta 8 a la vez y cada uno
//    armaba su dibujo HD al salir: medido en Albor con CPU ×4, 18,6 → 13,3 fps y 5 → 18 tirones de más de 150 ms).
//    Descansan en casa (homeFamily, como siempre). Tu pareja sí puede seguir paseando (es una sola persona).
// 2. Cena en familia (19:00-23:00 en casa, o al pulsar «Cenar en familia»): vienen TODOS los hijos y nietos que no te
//    acompañan ni están de expedición, también los casados con su pareja, sentados alrededor de la mesa. Salen de uno en
//    uno (uno cada 0,15 s) para no dar tirones; fuera de la cena sigue habiendo como mucho 10 en casa (7 en modo optimizado).
hookBefore('famWalkQueue', () => HOOK_SKIP);
const FAM85 = { q: [], t: 0, day: -1 };
function fam85Seats(M, n) {
  const P = G.P, out = [], cx = 16.5, cy = 6.8;
  const C = []; for (let ty = 3; ty < Math.min(M.h - 2, 13); ty++) for (let tx = 2; tx < M.w - 2; tx++) C.push([tx, ty, (tx - cx) * (tx - cx) + (ty - cy) * (ty - cy) * 1.6]);
  C.sort((a, b) => a[2] - b[2]);
  const ptx = Math.floor(P.x / 16), pty = Math.floor(P.y / 16);
  for (const pass of [0, 1]) for (const [tx, ty] of C) { if (out.length >= n) break; if (((tx + ty) & 1) !== pass || (tx === ptx && ty === pty)) continue; try { if (blockedFor(M, tx, ty, 0)) continue; } catch (e) { continue; } out.push([tx, ty]); }   // primero en damero para que no se pisen
  return out;
}
function fam85All(M) {
  const P = G.P; if (!M || !P || !P.kids || !P.kids.length) return;
  const here = new Set(G.ents.filter(e => e.type === 'kid' && e.map === M.id && !e.remove).map(e => e.kid && e.kid.id));
  const want = P.kids.filter(k => !k.follow && !k.explore && kidStage(k) >= 1);
  const sp = []; for (const k of want) if (k.spouse && k.spouse.id && !here.has(k.spouse.id)) sp.push(k);
  const total = G.ents.filter(e => e.type === 'kid' && e.map === M.id && !e.remove && !e.kid.follow).length + want.filter(k => !here.has(k.id)).length + sp.length;
  const seats = fam85Seats(M, total); let si = 0;
  const seat = (e, i) => { const s = seats[i] || [16 + (Math.random() * 4 - 2) | 0, 7 + (Math.random() * 2) | 0]; e.x = e.home.x = s[0] * 16 + 8; e.y = e.home.y = s[1] * 16 + 8; e.goal = null; e._v74ph = 'dinner'; e._sleep = false; e.dir = 'down'; };
  for (const e of G.ents) if (e.type === 'kid' && e.map === M.id && !e.remove && !e.kid.follow) seat(e, si++);
  FAM85.q.length = 0;
  for (const k of want) if (!here.has(k.id)) { const s = si++; FAM85.q.push(() => { if (G.map !== M || k.follow || G.ents.some(e => e.type === 'kid' && e.kid === k && !e.remove && e.map === M.id)) return; const e = kidEnt(k, M.id, 0, 0); e.fam85 = 1; seat(e, s); }); }
  for (const k of sp) { const s = si++; FAM85.q.push(() => { if (G.map !== M) return; const e = kidEnt({ id: k.spouse.id, name: k.spouse.name, g: k.spouse.g, app: k.spouse.app, born: -999, cls: 'bardo', equip: {} }, M.id, 0, 0); e.fam85 = 1; e.fam = 1; e.famOf = k; seat(e, s); }); }
}
function fam85Dinner() { const M = typeof v74HomeMap === 'function' ? v74HomeMap() : null; if (!M) return; FAM85.day = calDay(); fam85All(M); }
hookAfter('v74Dinner', () => { try { fam85Dinner(); } catch (e) { errOnce('fam85 cena', e); } });
// al entrar en casa a la hora de la cena (o si empieza estando dentro) también vienen todos
hookAfter('setMap', () => { FAM85.q.length = 0; try { setTimeout(() => { if (typeof v74KidPhase === 'function' && v74KidPhase() === 'dinner') fam85Dinner(); }, 700); } catch (e) { } });
V33_TICKS.push(dt => {
  if (FAM85.q.length) { FAM85.t += dt; if (FAM85.t >= 0.15) { FAM85.t = 0; try { FAM85.q.shift()(); } catch (e) { errOnce('fam85 q', e); } } }
  if (G.paused || FAM85.day === calDay() || typeof v74KidPhase !== 'function') return;
  if ((G.t | 0) % 5 === 0 && v74KidPhase() === 'dinner' && v74HomeMap()) fam85Dinner();
});
