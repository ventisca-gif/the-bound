// ============================================================
// 8.54 (solo APK de amigos) · MOMIA Y FRANKENSTEIN. Ventisca, con fotos: «llámala Momia… 20 % de esquivar… 3 habilidades más a nivel 350, 360, 370…
// top 3 en fuerza… nivel 270» y «Frankenstein sería top 1 con más fuerza… choque eléctrico, un buff con electricidad verde en sus puños… rayos…
// un rayo gigante… golpe al suelo con ondas verdes… nivel 400… casi el tamaño del Coloso». Dibujo: tools/art/nucleos/formas8.js.
// Las fichas están en TM_FORMS (…_play.js). Se consiguen en sus misiones: …_v855b_piramide.js y …_v855d_castillo.js.
// ============================================================
NXC.venda = ['#4a3c22', '#cdbb8c', '#fff6d8']; NXC.oro = ['#5a3a08', '#f0b830', '#fff6c8'];
const FK_CHOQUE = 'tm_franken_choque', fkCargado = P => tmTiene(P, FK_CHOQUE);
// lo que sale de la mano o cae en el mapa: lo ve también quien juega contigo (e puede ser otro jugador)
const NV_LEJOS = (r, max) => { const m = nearestMob(r.x, r.y, max), [dx, dy] = DIRV[r.dir] || [0, 1]; return m ? [m.x, m.y, m] : [r.x + dx * 74, r.y + dy * 62, null]; };
function nvVenda(e, X, Y) { for (const k of [-1, 1]) nxRayo(e.x + k * 7, e.y - 24, X, Y - 14 + k * 5, NXC.venda, { recto: 1, w: 1.3, dur: 0.34 }); }
function nvTorbe(e, dmg) { const [dx, dy] = DIRV[e.dir] || [0, 1], [X, Y, m] = NV_LEJOS(e, 170), a = m ? Math.atan2(Y - e.y, X - e.x) : Math.atan2(dy, dx), vx = Math.cos(a) * 74, vy = Math.sin(a) * 74, f = nxFx('momia', 'torbe', e.x + dx * 24, e.y + dy * 18 + 2, 2.6, { loop: 12 }); if (!f) return; f.dmg = dmg;
  nxVive(e, f, { sigue: (f, dt) => { const k = nxCerca(f.x, f.y, 40) ? 0.25 : 1; f.x += vx * dt * k; f.y += vy * dt * k; }, cada: 0.4, ya: 0.35, hace: f => { nxAspira(f, 70, 16); hitCircle(f.x, f.y, 48, f.dmg, { slow: 1.5 }); sfx('hit'); } }); }
// hasta n enemigos cercanos; si no hay, un punto delante
const nvBlancos = (P, r, n) => G.ents.filter(m => m.type === 'mob' && !m.dying && !m.remove && m.map === G.map.id && Math.hypot(m.x - P.x, m.y - P.y) < r).sort((a, b) => dist2(a.x, a.y, P.x, P.y) - dist2(b.x, b.y, P.x, P.y)).slice(0, n);
function fkRayos(e, j) { const T = nvBlancos(e, 160, 3), [dx, dy] = DIRV[e.dir] || [0, 1], y0 = e.y - 78, L = T.length ? T : [0, 1, 2].map(i => ({ x: e.x + dx * 84 + (i - 1) * (dy ? 34 : 0), y: e.y + dy * 74 + (i - 1) * (dx ? 22 : 0) + 8 })); L.forEach((m, i) => { nxRayo(e.x + (i % 2 ? 20 : -20), y0, m.x, m.y - 12, NXC.verde, { w: 1.7, dur: 0.24 }); tmjFx('franken', 'chispa', m.x, m.y, 0.28, { light: 50 }); }); return T; }
Object.assign(NUJ_CUANDO, { enredar: [0.4], arena: [0.5], sarcofago: [0.35], rayos: [0.4, 0.6, 0.8] });
Object.assign(NUJ_TIRO, { enredar: e => { const [X, Y] = NV_LEJOS(e, 150); nvVenda(e, X, Y); }, arena: e => nvTorbe(e, 0), sarcofago: e => { const [X, Y] = NV_LEJOS(e, 140); tmjFx('momia', 'sarco', X, Y + 4, 1, { light: 70 }); }, rayos: e => { fkRayos(e); } });
Object.assign(NUJ_TEC, {
  // Momia
  enredar: [0.85, ({ P, dx, dy, damage, en }) => en(4, () => { const [X, Y] = NV_LEJOS(P, 150); nvVenda(P, X, Y); sfx('cast'); hitCircle(X, Y, 46, damage, { root: 3, slow: 3 }); zaAtrapa({ x: X, y: Y }, 52, 'momia'); nujTiembla(3); })],
  latigo: [0.95, ({ P, damage, en }) => { for (const [f, o] of [[3, {}], [4.8, {}], [6.8, { kb: -30, slow: 2 }]]) en(f, () => { hitCircle(P.x, P.y, 74, damage, o); nujTiembla(3); sfx(o.kb ? 'crit' : 'hit'); }); }],
  arena: [0.8, ({ P, damage, en }) => en(5, () => { nvTorbe(P, damage); sfx('magic'); })],
  sarcofago: [1, ({ P, damage, en }) => { let X = 0, Y = 0; en(3.5, () => { [X, Y] = NV_LEJOS(P, 140); tmjFx('momia', 'sarco', X, Y + 4, 1, { light: 70 }); hitCircle(X, Y, 34, damage * 0.25, { stun: 1.6, root: 1.6 }); sfx('boom'); }); en(8, () => { hitCircle(X, Y, 44, damage * 0.75, { stun: 1.4, critB: 15 }); nujTiembla(7); sfx('crit'); }); }],
  // Frankenstein
  choque: [0.8, ({ P, damage, en }) => { en(3, () => sfx('bia_ray')); en(5, () => { hitCircle(P.x, P.y, 60, damage, { stun: 0.7, kb: 25 }); addBuff(P, FK_CHOQUE, { atkP: 20, crit: 8, aspdP: 10 }, 10); nujTiembla(6); sfx('buff'); }); }],
  rayos: [0.9, ({ P, damage, en }) => { for (const f of [4, 6, 8]) en(f, () => { for (const m of fkRayos(P)) hitMob(m, damage, { slow: 1 }); if (pvpOn()) hitCircle(P.x, P.y, 100, damage, {}); nujTiembla(3); sfx('bia_ray'); }); }],
  superrayo: [1.15, ({ P, angle, damage, en }) => { en(1, () => sfx('cast')); for (let f = 4; f < 10; f++) en(f, () => { hitArc(P.x, P.y, angle, 142, 0.52, damage, f === 9 ? { kb: 50, stun: 0.6 } : { slow: 1 }); if (f % 2 === 0) { nujTiembla(7); sfx('bia_ray'); } }); }],
  ondas: [0.95, ({ P, damage, en }) => { for (const [f, r] of [[4.2, 50], [5.8, 82], [7.4, 112]]) en(f, () => { hitCircle(P.x, P.y, r, damage, { stun: 0.8, slow: 2, kb: 18 }); nujTiembla(r < 60 ? 9 : 5); sfx('boom'); }); }]
});

// ---------- técnicas que se abren más tarde ----------
const nvOjoF = [0, 1, 2, 3, 4, 1, 2, 3, 4, 1, 2, 3, 4, 5];
Object.assign(NX, {
  momia: {
    x1: [0.7, [[4, (e, dx, dy, X, Y) => nxVive(e, nxFx('momia', 'ojo', X, Y, 2.1, { n: 1, light: 90 }), { sigue: (f, dt) => { f.f0 = nvOjoF[Math.min(13, Math.floor(f.t / 0.15))]; if (f.f0 === 1) { const m = nxCerca(f.x, f.y, 110); if (m) nxHacia(f, m.x, m.y, 260 * dt); } if (f.f0 === 3) { if (!f.uT) { f.uT = 1; if (e === G.P) { hitCircle(f.x, f.y, 46, f.dmg, { stun: 0.5 }); nujTiembla(5); } sfx('bia_ray'); } } else f.uT = 0; } })]], ({ en }) => en(3, () => sfx('magic'))],
    x2: [0.75, [[4, (e, dx, dy, X, Y) => { const s = X < e.x ? -1 : 1; tmjFx('momia', 'cobra', X - s * 34, Y + 2, 1.15, { light: 50, esp: s < 0 }); }]], ({ X, Y, damage, en, later }) => en(4, () => { sfx('magic'); for (const t of [0.62, 0.9]) later(t, () => { hitCircle(X, Y, 44, damage, { poison: 5, critB: 15, stun: 0.5 }); nujTiembla(4); sfx('crit'); }); })],
    x3: [0.8, [[5, e => nxVive(e, nxFx('momia', 'piramide', e.x, e.y + 8, 6.4, { loop: 8, light: 100 }), { cada: 0.75, ya: 0.6, hace: f => { hitCircle(f.x, f.y, 80, f.dmg, { burn: 1, fire: 1, slow: 1 }); const P = G.P; if (Math.hypot(P.x - f.x, (P.y - f.y) * 1.6) < 80) { nxBuf(P, 'piramide', { defP: 35 }, 1.1); tmpSana(P, 0.012); } } })]], ({ en }) => en(5, () => { nujTiembla(5); sfx('boom'); })] },
  franken: {
    x1: [0.8, [[4, (e, dx, dy, X, Y) => nxVive(e, nxFx('franken', 'nube', X, Y, 7, { n: 1, light: 70 }), { sigue: (f, dt) => { const m = nxCerca(f.x, f.y, 170), q = f.t % 0.8; if (m && q < 0.55) nxHacia(f, m.x, m.y, 150 * dt); f.f0 = q < 0.62 ? Math.floor(q / 0.155) % 4 : q < 0.71 ? 4 : 5; if (f.f0 === 4) { if (!f.uT) { f.uT = 1; if (e === G.P) hitCircle(f.x, f.y, 44, f.dmg, { stun: 0.4 }); sfx('bia_ray'); } } else f.uT = 0; } })]], ({ en }) => en(4, () => sfx('cast'))],
    x2: [1, [[4, (e, dx, dy, X, Y) => { const m = nearestMob(X, Y, 20); addFx({ type: 'fkcadena', e, m, x: e.x, y: e.y, X, Y, dur: 0.62 }); }]], c => { const { P, angle, damage, en, later } = c, m = nearestMob(P.x, P.y, 190); if (m) P.dir = dirFromVec(m.x - P.x, m.y - P.y); en(4, () => sfx('hit')); en(5.2, () => { if (m && !m.dying) { hitMob(m, damage * 0.3, { stun: 1.6 }); tmtTrae(P, m, 0.02, 0.26, { later }); sfx('crit'); } });
      en(8.4, () => { const t = m && !m.dying && Math.hypot(m.x - P.x, m.y - P.y) < 90; if (t) { hitMob(m, damage * 0.7, { critB: 20, stun: 1 }); tmjFx('franken', 'chispa', m.x, m.y, 0.32, { light: 70 }); } else hitArc(P.x, P.y, angle, 90, 1.6, damage, {}); if (pvpOn()) hitCircle(P.x, P.y, 80, t ? damage : 0, {}); nujTiembla(8); sfx('boom'); }); }],
    x3: [1.1, [[5, e => { for (const m of nvBlancos(e, 130, 6)) tmjFx('franken', 'trueno', m.x, m.y, 0.5, { light: 60 }); }]], ({ P, damage, en }) => { P.ifr = Math.max(P.ifr || 0, 1); en(4.4, () => { hitCircle(P.x, P.y, 132, damage, { stun: 1, kb: 30 }); if (!pvpOn()) P.hp = Math.min(P.S.maxhp, P.hp + P.S.maxhp * 0.2); nxBuf(P, 'vivo', { atkP: 15, spdP: 18, aspdP: 12 }, 8); nujTiembla(11); sfx('boom'); floatText(P.x, P.y - 78, L2('¡Está vivo!', 'It\'s alive!'), '#8dff4a', true); }); }] }
});
for (const f of ['momia', 'franken']) nxLejos(f);
// la cadena: eslabones guardados en un lienzo, desde la mano hasta el gancho
let FK_ESL = null;
hookBefore('drawFx', (f, cx, cy) => { if (f.type !== 'fkcadena') return; if (!FK_ESL) { FK_ESL = [0, 1].map(i => { const c = mkCanvas(18, 12), g = c.getContext('2d'); for (const [q, w] of [['#101418', 6], [i ? '#5c6670' : '#8d98a2', 3.4], [i ? '#8d98a2' : '#dfe6ea', 1.2]]) { g.strokeStyle = q; g.lineWidth = w; g.beginPath(); g.ellipse(9, 6, 5.6, i ? 1.4 : 3, 0, 0, 7); g.stroke(); } return c; }); }
  const e = f.e, u = f.t / f.dur, m = f.m && !f.m.dying && !f.m.remove ? f.m : null, X1 = m && u > 0.3 ? m.x : f.X, Y1 = (m && u > 0.3 ? m.y : f.Y) - 14, x0 = e.x, y0 = e.y - 34, k = Math.min(1, u / 0.3), x1 = x0 + (X1 - x0) * k, y1 = y0 + (Y1 - y0) * k, a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0); ctx.save(); ctx.globalAlpha *= Math.min(1, (1 - u) * 6); ctx.translate(x0 - cx, y0 - cy); ctx.rotate(a); let i = 0; for (let l = 14; l < L - 6; l += 6.4) ctx.drawImage(FK_ESL[i++ % 2], l - 4.5, -3, 9, 6); ctx.restore();
  const h = TMJ.franken; if (h.bm) tmjPut(h, ctx, `f_garfio_${((Math.round(a / Math.PI * 8) % 16) + 16) % 16}_0`, x1 - cx, y1 - cy); return HOOK_SKIP; });
nxFicha('momia', [350, 360, 370], [
  ['Ojo del faraón', 'Pharaoh\'s eye', 13, 0.11, 1.95, 'nova', 3, 'Un ojo gigante de oro se abre sobre el enemigo y dispara su luz tres veces.', 'A giant golden eye opens above the enemy and fires its light three times.'],
  ['Cobra de vendas', 'Bandage cobra', 11, 0.1, 2.5, 'nova', 2, 'Una cobra hecha de vendas sale de la arena y muerde dos veces: envenena, con más crítico.', 'A cobra made of bandages rises from the sand and bites twice: it poisons, with extra crit.'],
  ['Pirámide solar', 'Solar pyramid', 20, 0.12, 0.62, 'nova', 8, 'Una pirámide de luz, 6 s: quema a los enemigos y dentro recibes menos daño y te curas.', 'A pyramid of light for 6 s: it burns enemies, and inside you take less damage and heal.']]);
nxFicha('franken', [410, 420, 430], [
  ['Nube de tormenta', 'Storm cloud', 16, 0.11, 0.8, 'nova', 8, 'Una nube negra persigue a los enemigos 7 s y suelta un rayo tras otro.', 'A black cloud chases enemies for 7 s and drops one lightning bolt after another.'],
  ['Gran cadena', 'Great chain', 12, 0.1, 5.2, 'proj', 1, 'Engancha a un enemigo lejano, lo trae de un tirón y le da un puñetazo eléctrico.', 'Hooks a distant enemy, yanks it over and lands an electric punch.'],
  ['¡Está vivo!', 'It\'s alive!', 24, 0.13, 4.4, 'nova', 1, 'Un rayo del cielo lo despierta: daña alrededor, cura un 20 % y da 8 s de furia.', 'A bolt from the sky awakens it: it hurts everyone around, heals 20% and gives 8 s of fury.', { atkP: 15, dur: 8 }]]);

// ---------- pasivas ----------
hookAfter('calcStats', (S, P) => { if (S && tmActive(P) && tmFormId(P) === 'momia') S.dodge = Math.min(60, (S.dodge || 0) + 20); });
let fkN = 0, fkT = -9;   // Corazón de tormenta: cada quinto golpe descarga sobre los de alrededor
hookAfter('hitMob', (_, m, base, src) => { const P = G.P; if (!m || !(base > 0) || !tmpForma('franken') || (src && src.tmx)) return; if (++fkN < 5 || (G.t - fkT < 1 && G.t >= fkT)) return; fkN = 0; fkT = G.t; const map = G.map; tmjFx('franken', 'trueno', m.x, m.y, 0.42, { light: 70 });
  delayAct(0.08, () => { if (G.map !== map || G.P !== P || P.dead) return; const d = tmDamage(P, 1.1, true); for (const o of nvBlancos(m, 74, 5)) { if (o !== m) nxRayo(m.x, m.y - 16, o.x, o.y - 12, NXC.verde, { dur: 0.2 }); hitMob(o, d, { tmx: 1, stun: 0.25 }); } sfx('bia_ray'); }); });
GSIS.push(['tm854', L2('Transmutador: Momia y Frankenstein', 'Transmuter: Mummy and Frankenstein'), () => [
  L2('Momia (nivel 270) esquiva uno de cada cinco golpes, enreda, frena y encierra. Se consigue en la gran pirámide del desierto de Bellwood. Sus tres técnicas más se abren a nivel 350, 360 y 370.', 'Mummy (level 270) dodges one hit in five, and it entangles, slows and traps. You get it in the great pyramid of the Bellwood desert. Its three extra techniques open at level 350, 360 and 370.'),
  L2('Frankenstein (nivel 400) es la que más daño hace. Choque eléctrico carga sus puños durante 10 segundos y cada quinto golpe suelta un rayo. Se consigue en el castillo de la tormenta. Sus tres técnicas más se abren a nivel 410, 420 y 430.', 'Frankenstein (level 400) deals the most damage. Electric shock charges its fists for 10 seconds, and every fifth hit releases a bolt. You get it in the storm castle. Its three extra techniques open at level 410, 420 and 430.')
], () => null]);
Object.assign(TM_ADN, {
  momia: { mision: 1, como: L2('Misión de la gran pirámide, en el desierto de Bellwood: supera sus cinco salas con tus formas y vence a la Momia Escarlata. Pide nivel 270.', 'Quest of the great pyramid, in the Bellwood desert: clear its five rooms with your forms and defeat the Scarlet Mummy. Requires level 270.') },
  franken: { mision: 1, como: L2('Misión del castillo de la tormenta, en el bosque de Bellwood: reúne sus piezas, enciende las bobinas y despiértalo con un rayo. Pide nivel 400.', 'Quest of the storm castle, in the Bellwood forest: gather its parts, power up the coils and awaken it with a bolt of lightning. Requires level 400.') } });
