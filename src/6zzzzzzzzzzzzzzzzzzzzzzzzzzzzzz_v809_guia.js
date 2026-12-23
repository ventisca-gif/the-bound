// ============================================================
// 8.09 · Flecha guía más precisa (Sergio: «el jefe Slime… al activar la flecha guía te guía a mata slimes pero te lleva
// a jefes slimes… que te lleve la flecha amarilla a los slimes verdes, o que te guíe bien al jefe Slime»).
// - Matar monstruos: si su punto fijo (loc) no tiene un campamento de ese monstruo cerca (la misión 1 apuntaba al prado
//   del Rey Slime, donde solo hay hongos y lobos), la flecha va al campamento más cercano de ese monstruo; y si hay uno
//   vivo a la vista (≤ 26 casillas), apunta a él.
// - Jefes del mundo: la flecha sigue al jefe vivo (se mueve por su prado) en vez de quedarse en el punto fijo.
// ============================================================
function gd9Obj() { const P = G.P; if (!P || !P.track || !P.quests || !P.quests.active[P.track]) return null; const Q = QD(P.track); if (!Q || !Q.obj || questReady(P.track)) return null;
  const i = Q.obj.findIndex((o, k) => objCount(Q, k) < (o.n || 1)); return i >= 0 ? Q.obj[i] : null; }
function gd9MobMatch(o, id) { const d = MOBS[id]; return id === o.m || (o.fam && d && d.fam === o.fam); }
hookAfter('trackedTarget', (t) => { try {
  const P = G.P, M = G.map; if (!t || t.npc || !M || !M.isWorld || P.map !== 'world') return; const o = gd9Obj(); if (!o) return;
  if (o.t === 'kill' && (o.m || o.fam)) {
    let best = null, bd = 26 * 16; for (const e of G.ents) if (e.type === 'mob' && !e.boss && e.hp > 0 && !e.dead && e.mid && gd9MobMatch(o, e.mid)) { const d = Math.hypot(e.x - P.x, e.y - P.y); if (d < bd) { bd = d; best = e; } }
    if (best) return Object.assign({}, t, { loc: [(best.x - 8) / 16, (best.y - 8) / 16] });
    if (o.loc && !G.world.camps.some(c => gd9MobMatch(o, c.mob) && Math.hypot(c.x - o.loc[0], c.y - o.loc[1]) < 14)) { const c = nearestCampOf(o.m, o.fam); if (c) return Object.assign({}, t, { loc: [c.x, c.y] }); }
  } else if (o.t === 'boss') { const b = G.world.bosses.find(x => x.id === o.b); const e = b && b.ent; if (e && e.hp > 0 && !e.dead && e.map !== undefined && e.map === 'world') return Object.assign({}, t, { loc: [(e.x - 8) / 16, (e.y - 8) / 16] }); }
} catch (e) { errOnce('gd9', e); } });
