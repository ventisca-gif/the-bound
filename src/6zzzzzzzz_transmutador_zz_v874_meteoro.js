// ============================================================
// 8.74 (solo APK de amigos) · METEORO, la fusión de Bólido y Ascua. Ventisca: «me gustó, métela a nivel 450… top 1 en resistencia, top 3 en vida…
// un botón para el modo bola, nueva casilla ahí… 6 habilidades, 3 por desbloquear por más nivel».
// Dibujo: tools/art/nucleos/formas14.js. Ficha en TM_FORMS (…_play.js); lo común de las fusiones, en …_v870_fusiones.js.
// ============================================================
{ const S = NUH_SRC.meteoro, keys = [...new Set(Object.keys(S.f).filter(q => q[0] === 'c').map(q => q.split('_')[1]))].filter(a => a !== 'idle' && a !== 'walk' && a !== 'quieta').sort((a, b) => (/^x\d$/.test(a) - /^x\d$/.test(b)) || (a < b ? -1 : 1));
  tmjDef('meteoro', S, { anims: Object.fromEntries(keys.map(a => [a, 10])), keys, fw: 230, fh: 210, ax: 115, ay: 192, shR: 12, paso: 4.2, cara: 0, basico: ['golpe', [0, 5], 5, 48, 26], rueda: 0.8 }); }
TM_MAESTRIA.meteoro = [5.45, 3.45]; TM_PVP_FORM.meteoro = 0.22; TM_PVP_NV.meteoro = [[300, 1.17], [500, 0.71], [700, 0.47]];
VG_ELE.meteoro = { burn: 3, fire: 1, stun: 0.2 }; NXC.lava = ['#a82c08', '#ff9a24', '#fff4c0'];

// ---------- modo bola: su casilla lo enciende y lo apaga ----------
const MB = { on: false, no: 0, x: 0, y: 0, d: 0, n: 0, yo: new Map() };
const mtSoy = P => !!P && P === G.P && tmActive(P) && tmFormId(P) === 'meteoro', mtBola = e => e === G.P ? MB.on && mtSoy(e) : !!e && e.tmf === 'meteoro' && !!e.tmb;
function mtPon(v) { const P = G.P; if (MB.on === v) return; MB.on = v; MB.x = P.x; MB.y = P.y; MB.d = 0; MB.yo.clear(); if (!v) { const b = P.buffs.find(q => q.id === 'tm_meteoro_bola'); if (b) b.t = 0; } uiDirty.hud = true; }
function mtToca() { const P = G.P; if (!mtSoy(P) || P.dead || MB.no > G.t && MB.no < G.t + 9) return; MB.no = G.t + 0.6; mtPon(!MB.on); P._rdT = -9; if (MB.on) { fuBoom('meteoro', P.x, P.y, { s: 0.6 }); sfx('fire'); } else sfx('swing'); floatText(P.x, P.y - 58, MB.on ? L2('Modo bola', 'Ball mode') : L2('De pie', 'Standing'), '#ff9a34'); }
// arrolla a lo que toca (a cada uno, una vez cada 0,6 s) y va dejando llamas por donde pasa
hookAfter('updatePlayer', (_, dt) => { const P = G.P; if (!(dt > 0) || !P || P.cls !== 'transmutador') return; if (!mtSoy(P) || P.dead) { if (MB.on) mtPon(false); return; } if (P.burn > 0) P.burn = 0; if (!MB.on) return;
  const b = P.buffs.find(q => q.id === 'tm_meteoro_bola'); if (b) { if (b.t < 0.2) b.t = b.dur; } else addBuff(P, 'tm_meteoro_bola', { spdP: 35 }, 0.5);
  const d = Math.hypot(P.x - MB.x, P.y - MB.y); MB.x = P.x; MB.y = P.y; if (d < 0.2 || d > 60) return; MB.d += d;
  for (const m of G.ents) if (m.type === 'mob' && !m.dying && m.map === G.map.id && Math.hypot(m.x - P.x, (m.y - P.y) * 1.2) < 26 + (m.rad || 8) && !(G.t - (MB.yo.get(m) ?? -9) < 0.6)) { if (MB.yo.size > 60) MB.yo.clear(); MB.yo.set(m, G.t); hitMob(m, tmDamage(P, 0.55, false), { burn: 2, fire: 1, kb: 14, tmx: 1 }); tmjFx('meteoro', 'boom', m.x, m.y, 0.3, { s: 0.35, light: 40 }); sfx('hit'); }
  if (MB.d > (OPT.on ? 44 : 26)) { MB.d = 0; mtLlama(P, P.x, P.y + 1, tmDamage(P, 0.07, false), 1.8); } });
hookAround('hurtPlayer', (next, base, src, ...a) => next(base > 0 && mtSoy(G.P) ? base * (src && src.pvp ? (MB.on ? 0.8 : 0.9) : MB.on ? 0.82 * 0.78 : 0.82) : base, src, ...a));
hookAfter('extraPresence', (_, o) => { if (MB.on && mtSoy(G.P)) o.tmb = 1; });
hookAround('tmjPose', (next, h, e) => { const r = next(h, e); if (h.form !== 'meteoro' || !e) return r; if (r[0] === 'erupcion' || r[0] === 'x1') { e._rdT = -9; return r; } if (r[2] || !mtBola(e)) return r; const a = e.anim; return a === 'walk' || a === 'dash' || r[0] === 'walk' ? ['rueda', Math.floor((e._cbD || 0) / 5.5) % 10] : ['quieta', Math.floor(G.t * 9) % 10]; });
function mtBoton(C) { const b = document.createElement('button'); b.className = 'chip'; b.dataset.tmBola = 1; b.title = L2('Modo bola: toca para rodar o ponerte de pie', 'Ball mode: tap to roll or stand up'); b.setAttribute('aria-label', b.title); const im = new Image(38, 38); im.src = tmIco('meteoro', 'bola'); im.alt = ''; b.append(im); tmBtnAct(b, mtToca); C.append(b); return b; }
hookAfter('updateHUD', () => { const C = document.getElementById('tmControls'); if (!C) return; let b = C.querySelector('[data-tm-bola]'); if (!mtSoy(G.P)) { if (b && !b.hidden) b.hidden = true; return; } if (!b) b = mtBoton(C); if (b.hidden) b.hidden = false; if (b !== C.lastChild) C.append(b); const v = String(MB.on); if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v); });
{ const st = document.createElement('style'); st.textContent = '#tmControls [data-tm-bola]{touch-action:none;padding:3px;border-color:#c8501a;background:linear-gradient(#34140c,#0d0604)}#tmControls [data-tm-bola] img{display:block;pointer-events:none;image-rendering:pixelated}#tmControls [data-tm-bola][aria-pressed=true]{border-color:#ffd23a;background:linear-gradient(#ff8a24,#7a1c08);box-shadow:0 0 10px 2px #ff8a24cc}'; document.head.appendChild(st); }

// ---------- piezas ----------
let mtN = 0;   // llamas vivas a la vez: con un tope, nunca pesan
function mtLlama(e, x, y, dmg, dur = 2.4) { if (mtN >= (OPT.on ? 8 : 18)) return; const f = nxFx('meteoro', 'llama', x, y, dur, { loop: 9, light: mtN % 3 ? 0 : 46 }); if (!f) return; mtN++; delayAct(dur, () => { mtN = Math.max(0, mtN - 1); }); nxVive(e, f, { cada: 0.5, ya: 0.2, hace: f => dmg && hitCircle(f.x, f.y, 22, dmg, { burn: 2, fire: 1, tmx: 1 }) }); }
function mtCrater(e, x, y, dmg, dur = 4, s = 0.8) { const f = nxFx('meteoro', 'crater', x, y + 2, dur, { loop: 5, ground: 1, light: 90, s }); if (f) nxVive(e, f, { cada: 0.5, ya: 0.1, hace: f => dmg && hitCircle(f.x, f.y, 66 * s, dmg, { slow: 1, burn: 2, fire: 1, tmx: 1 }) }); }
function mtColumnas(e, dmg, n = 5) { const T = nvBlancos(e, 180, n), [X, Y] = fuMeta(e, 180, 80), M = G.map; for (let i = 0; i < n; i++) delayAct(i * 0.12, () => { if (G.map !== M) return; const m = T.length ? T[i % T.length] : null, r = m && i < T.length ? 0 : 16 + i * 6, x = (m && !m.dying ? m.x : X) + Math.cos(i * 2.2) * r, y = (m && !m.dying ? m.y : Y) + Math.sin(i * 2.2) * r * 0.7; tmjFx('meteoro', 'columna', x, y, 0.75, { light: 90 }); delayAct(0.15, () => { if (G.map === M && dmg) { hitCircle(x, y, 48, dmg, { stun: 0.4, burn: 3, fire: 1 }); nujTiembla(4); sfx('boom'); } }); }); }
function mtLluvia(e, dmg) { const T = nvBlancos(e, 200, 9), [X, Y] = fuMeta(e, 200, 90), M = G.map; for (let i = 0; i < 9; i++) delayAct(i * 0.14, () => { if (G.map !== M) return; const m = T.length ? T[i % T.length] : null, r = m && i < T.length ? 0 : 16 + (i % 3) * 15, x = (m && !m.dying ? m.x : X) + Math.cos(i * 2.4) * r, y = (m && !m.dying ? m.y : Y) + Math.sin(i * 2.4) * r * 0.7, f = nxFx('meteoro', 'roca', x, y - 190, 0.38, { loop: 14, light: 80 }); if (f) nxVive(e, f, { sigue: f => { const u = Math.min(1, f.t / 0.38); f.y = y - 14 - 180 * (1 - u * u); } });
  delayAct(0.38, () => { if (G.map !== M || e.remove) return; fuBoom('meteoro', x, y); if (i % 3 === 0) mtCrater(e, x, y, dmg * 0.05, 2.6, 0.5); if (dmg) { hitCircle(x, y, 52, dmg, { stun: 0.3, burn: 3, fire: 1 }); nujTiembla(5); sfx('boom'); } }); }); }
function mtImpacto(e, x, y, dmg) { const M = G.map; mtCrater(e, x, y, dmg * 0.04, 6, 1.25); fuAro(null, x, y, 170, 0.5, NXC.lava); if (dmg) { hitCircle(x, y, 146, dmg, { stun: 1.4, critB: 15, burn: 4, fire: 1 }); nujTiembla(15); sfx('boom'); }
  delayAct(0.3, () => { if (G.map !== M || e.remove || e.dead) return; for (let i = 0; i < 8; i++) { const q = i * 0.785; tmjFx('meteoro', 'columna', x + Math.cos(q) * 98, y + Math.sin(q) * 66, 0.75, { light: i % 2 ? 0 : 90 }); } if (dmg) { hitCircle(x, y, 172, dmg * 0.4, { kb: 60, burn: 4, fire: 1 }); nujTiembla(9); sfx('boom'); } }); }

// ---------- técnicas ----------
Object.assign(FU_CUANDO, { fuego: [0.35, 0.5, 0.65, 0.8], salto: [0.6], erupcion: [0.45] });
Object.assign(FU_TIRO, { fuego: e => mtLlama(e, e.x, e.y, 0), salto: e => mtCrater(e, e.x, e.y, 0), erupcion: e => mtColumnas(e, 0) });
TMJ.meteoro.lejos = fuLejos;
const mtFz = d => MB.on ? d * 0.85 : d;
{ const T = {
  fuego: [0.85, c => { const { P, en } = c, damage = mtFz(c.damage), yo = new Set(), L = clamp(nujHasta(c, 150, 110) + 44, 80, 190); nujAvanza(c, 2.5, 8, L, 0.85); en(2.4, () => sfx('fire')); for (let f = 3; f <= 8; f++) en(f, () => { nujArrolla(P, 36, damage, { ...NU_FUEGO, stun: 0.6, kb: 30 }, yo); mtLlama(P, P.x, P.y, damage * 0.03); }); en(8.2, () => { fuBoom('meteoro', P.x, P.y); hitCircle(P.x, P.y, 62, damage * 0.6, NU_FUEGO); nujTiembla(7); sfx('boom'); }); }],
  salto: [1, c => { const { P, en, later } = c, damage = mtFz(c.damage); nujAvanza(c, 2.5, 5.8, nujHasta(c, 140, 0), 1); P.ifr = Math.max(P.ifr || 0, 0.6); en(1.6, () => sfx('swing')); en(6, () => { const x = P.x, y = P.y; mtCrater(P, x, y, damage * 0.045); hitCircle(x, y, 96, damage, { stun: 0.9, critB: 10, burn: 3, fire: 1 }); nujTiembla(11); sfx('boom'); later(0.22, () => { fuAro(null, x, y, 126, 0.32, NXC.lava); hitCircle(x, y, 126, damage * 0.35, { kb: 40 }); }); }); }],
  erupcion: [0.95, ({ P, damage, en }) => { en(1.2, () => sfx('magic')); en(4.4, () => { const d = mtFz(damage); hitCircle(P.x, P.y, 92, d * 0.8, { kb: 24, burn: 3, fire: 1 }); mtColumnas(P, d); nujTiembla(7); sfx('fire'); }); }]
}; for (const k in T) NUJ_TEC['fu_' + k] = [T[k][0], T[k][1], k]; }

// ---------- las que se abren por nivel ----------
const mtLejos = (e, f) => e === G.P ? 0 : f(e);
NX.meteoro = {
  x1: [1, [[4.4, e => mtLejos(e, () => mtLluvia(e, 0))]], ({ P, damage, en }) => { en(1.4, () => sfx('magic')); en(4.4, () => { mtLluvia(P, mtFz(damage)); nujTiembla(4); sfx('fire'); }); }],
  // rebota de enemigo en enemigo; con uno solo, lo cruza una y otra vez
  x2: [1.35, [], c => { const { P, dx, dy, en, later } = c, damage = mtFz(c.damage), M = G.map; P.ifr = Math.max(P.ifr || 0, 1.2); let ul = null; for (let j = 0; j < 7; j++) en(2 + j * 0.98, () => { if (G.map !== M || P.dead) return; const T = nvBlancos(P, 210, 8), m = T.find(q => q !== ul) || T[0], s = j % 2 ? -1 : 1; ul = m || null; let X = dx * 60 - dy * 46 * s, Y = dy * 60 + dx * 46 * s; if (m) { X = m.x - P.x; Y = m.y - P.y; const d = Math.hypot(X, Y) || 1, l = d + 26; X = X / d * l; Y = Y / d * l; } const x0 = P.x, y0 = P.y, yo = new Set();
    for (let q = 0; q < 6; q++) later(q * 0.016, () => { if (G.map !== M) return; moveEnt(M, P, X / 6, Y / 6); nujArrolla(P, 36, damage, { ...NU_FUEGO, stun: 0.3, kb: 8 }, yo); if (q === 5) { nxRayo(x0, y0 - 14, P.x, P.y - 14, NXC.lava, { recto: 1, w: 2, dur: 0.3 }); fuBoom('meteoro', P.x, P.y, { s: 0.7 }); mtLlama(P, P.x, P.y, damage * 0.05); nujTiembla(4); sfx(j % 2 ? 'boom' : 'crit'); } }); }); }],
  x3: [1.4, [[7, e => mtLejos(e, () => mtImpacto(e, e.x, e.y, 0))]], c => { const { P, en } = c, damage = mtFz(c.damage); P.ifr = Math.max(P.ifr || 0, 1.1); nujAvanza(c, 3.6, 6.6, nujHasta(c, 190, 0), 1.4); en(1.8, () => sfx('swing')); en(4.4, () => { const [X, Y] = fuMeta(P, 190, 0); fuAro(null, X, Y, 60, 0.4, NXC.lava); sfx('magic'); }); en(7, () => mtImpacto(P, P.x, P.y, damage)); }]
};
nxLejos('meteoro');
nxFicha('meteoro', [460, 470, 480], [
  ['Lluvia de meteoros', 'Meteor shower', 18, 0.13, 1.75, 'nova', 9, 'Dispara fuego al cielo y caen nueve meteoros sobre los enemigos; algunos dejan un charco de lava.', 'It fires at the sky and nine meteors fall on the enemies; some leave a pool of lava.'],
  ['Rebote ardiente', 'Burning ricochet', 18, 0.13, 2.4, 'flurry', 7, 'Hecho una bola, rebota siete veces de enemigo en enemigo y deja una llama en cada golpe.', 'As a ball, it bounces seven times from enemy to enemy and leaves a flame with every hit.'],
  ['Impacto final', 'Final impact', 23, 0.14, 11, 'leap', 1.7, 'Sube hasta el cielo y cae con todo: un cráter enorme de lava, ocho columnas de fuego y una onda que empuja a todos.', 'It rises to the sky and comes down with everything: a huge lava crater, eight pillars of fire and a wave that pushes everyone back.']]);

GSIS.push(['tm874', '\uD83E\uDDEC ' + L2('Transmutador: Meteoro', 'Transmuter: Meteor'), () => [
  L2('Meteoro (Bólido + Ascua, nivel 450) es la forma que más resiste de todas y la tercera con más vida. Tiene tres técnicas y abre otras tres a los niveles 460, 470 y 480.', 'Meteor (Bolide + Ember, level 450) is the toughest form of all and the third in health. It has three techniques and opens three more at levels 460, 470 and 480.'),
  L2('Su casilla extra es el modo bola: tócala para rodar y vuelve a tocarla para ponerte de pie. Rodando corres más, aguantas más, arrollas a los enemigos y dejas llamas; de pie, tus técnicas pegan más.', 'Its extra slot is ball mode: tap it to roll and tap it again to stand up. While rolling you run faster, resist more, run enemies over and leave flames; standing up, your techniques hit harder.'),
  L2('En el dial, el botón «Fusiones» enseña todas las fusiones, y «Formas» vuelve a las demás.', 'On the dial, the “Fusions” button shows all the fusions, and “Forms” goes back to the rest.')
], () => null]);
