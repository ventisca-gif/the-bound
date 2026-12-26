// ============================================================
// 8.43 (solo APK de amigos) · COLOSO NUEVO. Sergio: «renovar el coloso de Transmutador… crea iconos, sus habilidades…
// uno que lance una roca, otro golpe al suelo, otro un aplauso sónico». El dibujo sale de tools/art/coloso y lo mueve
// 6zzzzzzzz_transmutador_zz_a_hojas.js (atlas, golpes de ⚔, online). Aquí van sus cuatro técnicas.
// ============================================================
const CBJ = tmjDef('coloso', CBH_SRC, { hgt: 84, shR: 17, anims: { golpes: 12, roca: 12, suelo: 12, palmada: 12 }, keys: ['golpes', 'roca', 'suelo', 'palmada'], basico: ['golpes', [2, 5, 8, 11], 4, 42, 22],
  lejos(r, k, dur, tras) { const [dx, dy] = DIRV[r.dir] || [0, 1];
    if (k === 'suelo') tras(0.34, () => { const x = r.x + dx * 14, y = r.y + dy * 9 + 2; tmjFx('coloso', 'grieta', x, y, 1.15, { ground: 1 }); tmjFx('coloso', 'alza', x, y + 1, 0.72); });
    if (k === 'palmada') tras(0.3, () => tmjFx('coloso', 'onda', r.x, r.y - (dy < 0 ? 52 : dy > 0 ? 22 : 38), 0.5, { r: DIRI[r.dir] || 0 }));
    if (k === 'roca') tras(0.52, () => spawnProj('r', r.x + dx * 24, r.y + dy * 14, Math.atan2(dy, dx), { spd: 270, dmg: 0, art: 'cbroca', life: 0.72, z: 54, shR: 11, soloDib: 1, fin: e => tmjFx('coloso', 'estalla', e.x, e.y, 0.5) })); } });
hookBefore('tmExtraAttack', (c, name) => { if (name.slice(0, 3) !== 'cb_') return; cbjTech(c, name.slice(3)); return HOOK_SKIP; });
function cbjTech({ P, dx, dy, angle, damage, later }, k) {
  const shake = v => { G.shake = Math.max(G.shake || 0, v); };
  if (k === 'golpes') { tmjAct(P, k, 0.62); for (let j = 0; j < 4; j++) later(0.07 + j * 0.155, () => { hitArc(P.x, P.y, angle, 48, 1.7, damage, { kb: j === 3 ? 55 : 4 }); shake(j === 3 ? 3 : 1.5); sfx('hit'); }); }
  if (k === 'roca') { tmjAct(P, k, 0.78); later(0.52, () => { const m = nearestMob(P.x, P.y, 190), a = m ? Math.atan2(m.y - P.y - dy * 14, m.x - P.x - dx * 24) : angle; sfx('hit');
    spawnProj('p', P.x + dx * 24, P.y + dy * 14, a, { spd: 270, dmg: damage, art: 'cbroca', ex: 40, life: 0.72, z: 54, shR: 11 }); }); }
  if (k === 'suelo') { tmjAct(P, k, 0.8); later(0.34, () => { const x = P.x + dx * 14, y = P.y + dy * 9 + 2; hitCircle(x, y, 60, damage, { stun: 1, kb: 30 }); tmjFx('coloso', 'grieta', x, y, 1.15, { ground: 1 }); tmjFx('coloso', 'alza', x, y + 1, 0.72, { light: 90 }); shake(7); sfx('boom'); }); }
  if (k === 'palmada') { tmjAct(P, k, 0.72); later(0.3, () => { hitArc(P.x, P.y, angle, 118, 1.35, damage, { stun: 0.8, kb: 75, slow: 2 }); addBuff(P, 'tm_coloso_roar', { atkP: 25 }, 7); tmjFx('coloso', 'onda', P.x, P.y - (dy < 0 ? 52 : dy > 0 ? 22 : 38), 0.5, { r: DIRI[P.dir], light: 80 }); shake(4); sfx('boom'); }); }
}
hookAround('drawProj', (next, e, cx, cy) => { if (e.art !== 'cbroca') return next(e, cx, cy); const k = Math.min(1, e.t / 0.5), z = 54 * (1 - k * k) + 13 * k + Math.sin(k * Math.PI) * 8, r = Math.floor(e.t * 18) % 8;   // cae en arco y rueda
  tmjPut(CBJ, ctx, `f_piedra_0_${Math.cos(e.ang) < 0 ? (8 - r) % 8 : r}`, Math.round(e.x - cx), Math.round(e.y - cy - z)); if (e.t > 0.4 && Math.random() < 0.35) part(e.x, e.y, { vz: 10, life: 0.4, c: '#a8977e', s: 2 }); });
hookAround('explode', (next, e) => { if (!e || e.art !== 'cbroca') return next(e); if (e.boomed) return; e.boomed = 1; hitCircle(e.x, e.y, e.ex, e.dmg, { stun: 0.7, kb: 45 }); tmjFx('coloso', 'estalla', e.x, e.y, 0.5, { light: 80 }); G.shake = Math.max(G.shake || 0, 4); sfx('boom'); });
hookAfter('pvpProj', (_, e) => { if (e && e.art === 'cbroca' && e.remove) { tmjFx('coloso', 'estalla', e.x, e.y, 0.5, { light: 80 }); sfx('boom'); } });
GSIS.push(['tm843', L2('Transmutador: Coloso de cuatro brazos', 'Transmuter: four-armed Colossus'), () => [
  L2('Toca ⌚ Transformar (el Brazalete de núcleos) y elige Coloso. ⚔ golpea con un brazo distinto cada vez y las cuatro técnicas salen en la misma barra.', 'Tap ⌚ Transform (the Core Bracelet) and choose Colossus. ⚔ strikes with a different arm each time and the four techniques appear on the same bar.'),
  L2('Cuádruple golpe: cuatro puñetazos seguidos. Lanzar roca: arranca una roca, la tira al enemigo y revienta en área. Golpe sísmico: aturde a todos los que estén cerca. Aplauso sónico: onda que empuja, aturde y frena, y te da +25 % de ataque 7 s.', 'Quad strike: four punches in a row. Boulder throw: rips out a rock, hurls it at the enemy and it bursts in an area. Seismic slam: stuns everyone nearby. Sonic clap: a wave that pushes, stuns and slows, and gives you +25% attack for 7 s.'),
  L2('Es, con el Titán Astral, la forma que más daño hace, y crece mucho con tu nivel.', 'Along with the Astral Titan, it is the form that deals the most damage, and it grows a lot with your level.')], () => null]);
