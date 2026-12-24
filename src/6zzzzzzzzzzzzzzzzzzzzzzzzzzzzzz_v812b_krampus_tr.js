// ============================================================
// 8.12 · Transformación Krampus (Sergio: «Krampus te da una forma demoníaca negra… nueva opción en transformaciones, se
// puede tradear, sale en el inventario con rareza exclusiva; demonio con cola y cuernos y otra con la ropa navideña
// integrada (capucha); igual de fuerte que la transformación más fuerte pero con diferencia y un buff navideño,
// variante curiosa y estratégica»).
// - Objeto «Transformación Krampus» (xm_tr_krampus, Exclusiva, intercambiable): lo suelta Krampus (8 % por victoria,
//   segura como mucho a las 30). Al usarlo se guarda la forma (P.srOwn) como las demás; si ya la tienes, no se gasta
//   y lo puedes intercambiar.
// - Estados (botón 😈 o 🌀 Transformaciones): Mitad (cuernitos y cola) → Krampus (pelaje negro, cuernos de carnero,
//   patas de cabra con pezuñas, cadenas) → Krampus Navideño (además capucha roja con piel blanca, barba blanca y
//   túnica roja con ribete blanco).
// - Fuerza (sobre tus estadísticas finales; no cuenta en duelos, como todas): misma suma que el dragón/hielo plenos,
//   repartida distinto:
//     Mitad: +5 % ataque, vida y defensa.
//     Krampus (ataque): +30 % ataque, +10 % defensa, +12 % vida, +12 % velocidad. «Castigo»: +30 % de daño a enemigos
//       ralentizados, congelados o aturdidos; cada 4 golpes encadenas al enemigo (ralentizado 1,5 s).
//     Krampus Navideño (aguante): +24 % ataque, +22 % defensa, +22 % vida, +6 % velocidad. «Lista de traviesos»:
//       golpear a un enemigo ralentizado/congelado te cura un 1,5 % (como mucho cada 0,4 s) y tu frío dura un 50 % más.
//   Estratégico: el frío de Navidad (cañón, Tormenta de Nieve, Látigo) prepara el «Castigo» o la cura.
// - Habilidades: Látigo de Abedul, Cadenas de Krampus, Saco de Krampus, Noche de Krampus.
// Dibujo: capas sobre drawHero con los anclajes del cuerpo (todas las estructuras, 4 direcciones), como el dragón.
// ============================================================
const XKR = { hit: 0, heal: 0, fx: [], sack: [], night: 0 };
const XKR_FUR = ['#0e090c', '#1a1216', '#271c20', '#38292c', '#52403f'].map(h => C(h));
const XKR_FACE = ['#08050a', '#0e0a0d', '#151013', '#1d161a', '#271d22'].map(h => C(h));   // 8.13: negro (antes se veía gris)
const XKR_HORN = ['#1a120e', '#3a281e', '#6a4c36', '#a08462', '#e2d2b4'].map(h => C(h));
const XKR_RED = ['#3e060e', '#6a0e1a', '#9a1626', '#c82434', '#ec4c56'].map(h => C(h));
const XKR_WH = ['#9aa4b4', '#c8d0dc', '#e8ecf2', '#ffffff'].map(h => C(h));
const XKR_CH = [C('#6a6a76'), C('#c4c4d0'), C('#2a2a34')];
const XKR_EYE = C('#ffc83a'), XKR_EYE2 = C('#ff6a1a');
// ---------- objeto ----------
it('xm_tr_krampus', { n: L2('Transformación Krampus', 'Krampus Transformation'), t: 'cons', lv: 1, price: 50000, icon: ['xmi', 'trkramp'], rar: typeof RAR_EX !== 'undefined' ? RAR_EX : 5, xmEx: 1,
  d: '🎄 ' + L2('Exclusiva de Navidad', 'Christmas exclusive') + ' · ' + L2('Úsala para guardar la transformación Krampus (🌀 Transformaciones). Si ya la tienes no se gasta: puedes intercambiarla. La suelta Krampus en su cueva del Polo Norte.', 'Use it to keep the Krampus transformation (🌀 Transformations). If you already have it, it is not used up: you can trade it. Krampus drops it in his North Pole cave.') });
XM_ICON_EXTRA.trkramp = (g, r, el, poly, ln) => { el(32, 58, 18, 4, 'rgba(0,0,0,.25)');
  // cuernos de carnero
  for (const s of [-1, 1]) { g.strokeStyle = '#2a1c16'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(32 + s * 9, 22); g.quadraticCurveTo(32 + s * 22, 4, 32 + s * 27, 16); g.stroke();
    g.strokeStyle = '#7a5a40'; g.lineWidth = 4; g.beginPath(); g.moveTo(32 + s * 9, 22); g.quadraticCurveTo(32 + s * 22, 5, 32 + s * 27, 16); g.stroke(); for (let k = 0; k < 4; k++) el(32 + s * (12 + k * 4), 13 - (k === 3 ? -2 : k), 1.6, 1.6, '#c8b090'); el(32 + s * 27, 17, 2.6, 2.6, '#e8d8b8'); }
  // capucha roja con piel blanca
  el(32, 34, 19, 20, '#6a0e1a'); el(32, 33, 17, 18, '#c82434'); el(28, 26, 8, 8, 'rgba(255,120,130,.35)');
  el(32, 36, 13, 14, '#f4f6fa'); el(32, 37, 11, 12, '#1a1216');
  // cara de Krampus: pelaje negro, ojos ámbar, sonrisa y lengua
  el(32, 38, 10, 10, '#271c20'); el(27, 35, 3, 2.4, '#ffc83a'); el(37, 35, 3, 2.4, '#ffc83a'); el(27, 35, 1, 1.6, '#3a0a04'); el(37, 35, 1, 1.6, '#3a0a04');
  r(27, 42, 10, 2, '#0a0608'); r(29, 42, 2, 2, '#ffffff'); r(34, 42, 2, 2, '#ffffff'); r(31, 43, 3, 6, '#e8506a'); r(31, 43, 1, 6, '#ff8a9a');
  // barba blanca
  poly([22, 44, 42, 44, 38, 56, 32, 60, 26, 56], '#e8ecf2'); poly([25, 46, 39, 46, 35, 55, 32, 57, 29, 55], '#ffffff');
  // cadena
  for (let k = 0; k < 6; k++) el(12 + k * 7, 56 - (k % 2), 2.6, 1.8, k % 2 ? '#c4c4d0' : '#6a6a76'); xmSpark(r, 54, 30, 2, '#ffffff'); };
const xkrOwned = () => typeof srOwned === 'function' && srOwned().includes('krampus');
hookBefore('useItem', (i) => { const P = G.P, s = P && P.inv[i]; if (!s || s.id !== 'xm_tr_krampus') return;
  if (xkrOwned()) { toast(L2('Ya tienes la transformación Krampus. Este objeto se puede intercambiar.', 'You already have the Krampus transformation. This item can be traded.'), 'info'); return HOOK_SKIP; }
  takeItem('xm_tr_krampus', 1); P.srOwn = (P.srOwn || []).concat(['krampus']); srOwned(); if (!P.sr) srUse('krampus');
  banner('😈 ' + L2('¡Transformación Krampus!', 'Krampus Transformation!'), L2('Guardada en 🌀 Transformaciones. Toca 😈 para transformarte.', 'Saved in 🌀 Transformations. Tap 😈 to transform.')); sfx('quest'); markDirty(true); renderPanel && renderPanel(); return HOOK_SKIP; });
// ---------- la forma ----------
SR.krampus = { n: L2('Mitad Krampus', 'Half-Krampus'), f: L2('Forma Krampus', 'Krampus Form'), ic: '😈', col: '#c82434', cost: [['xm_tr_krampus', 1]], lv: 1, xmEv: 1,
  get pas() { return this._pas.replace('{lv}', XKR_FULL_LV); }, _pas: L2('Su poder crece con tu nivel: 25 % en el nivel 1 y 100 % en el nivel {lv} (tan fuerte como la transformación más fuerte). Valores al 100 %: Mitad: cuernitos negros y cola, +5 % de ataque, vida y defensa. Krampus: pelaje negro, cuernos de carnero, patas de cabra y cadenas; +36 % de ataque, +12 % de defensa, +14 % de vida y +16 % de velocidad; «Castigo»: +30 % de daño a enemigos ralentizados, congelados o aturdidos y cada 4 golpes los encadenas. Krampus Navideño: con capucha roja, barba y túnica; +26 % de ataque, +22 % de defensa, +24 % de vida y +8 % de velocidad; «Lista de traviesos»: golpear a enemigos ralentizados o congelados te cura y tu frío dura un 50 % más. En esta forma el Saco y la Noche pasan a ser Cencerros de Krampus y Lista de Traviesos.',
    'Its power grows with your level: 25% at level 1 and 100% at level {lv} (as strong as the strongest transformation). Values at 100%: Half: small black horns and a tail, +5% attack, HP and defense. Krampus: black fur, ram horns, goat legs and chains; +36% attack, +12% defense, +14% HP and +16% speed; «Punishment»: +30% damage to slowed, frozen or stunned enemies and every 4 hits you chain them. Christmas Krampus: red hood, beard and robe; +26% attack, +22% defense, +24% HP and +8% speed; «Naughty list»: hitting slowed or frozen enemies heals you and your cold lasts 50% longer. In this form the Sack and the Night become Krampus Bells and Naughty List.'),
  forms: () => [[1, L2('Krampus', 'Krampus')], [2, L2('Krampus Navideño', 'Christmas Krampus')]],
  why: () => L2('Exclusiva del evento de Navidad: derrota a Krampus en su cueva del noreste del Polo Norte (portal junto al gran árbol de Albor). Suelta el objeto «Transformación Krampus» (15 % en cada victoria y segura como mucho a las 30; al usarlo se gasta) y se puede intercambiar.', 'Christmas event exclusive: defeat Krampus in his cave in the north-east of the North Pole (portal by the big tree in Albor). He drops the «Krampus Transformation» item (15% per win, guaranteed by the 30th at most; it is used up when you activate it) and it can be traded.') };
SRSK.krampus = ['srk1', 'srk2', 'srk3', 'srk4'];
for (const [id, n, cd, mp, icon, eff, d] of [
  ['srk1', L2('Látigo de Abedul', 'Birch Switch'), 3, 12, ['xmi', 'trkramp'], { k: 'kwhip', m: 2.3, mr: 0.2 }, L2('Un latigazo de ramas de abedul al frente: {m}% de daño y ralentiza 1,5 s.', 'A lash of birch twigs ahead: {m}% damage and slows for 1.5 s.')],
  ['srk2', L2('Cadenas de Krampus', 'Krampus Chains'), 10, 22, ['xmi', 'trkramp'], { k: 'kchain', m: 1.6, mr: 0.14 }, L2('Lanzas cadenas a hasta 3 enemigos: {m}% de daño, los arrastras hacia ti y no se mueven 1,2 s.', 'You throw chains at up to 3 enemies: {m}% damage, you drag them to you and they can\'t move for 1.2 s.')],
  ['srk3', L2('Saco de Krampus', 'Krampus Sack'), 18, 30, ['xmi', 'trkramp'], { k: 'ksack', m: 3.2, mr: 0.25 }, L2('Metes al enemigo más cercano en tu saco: {m}% de daño y aturdido 3 s (jefes: 0,8 s).', 'You stuff the nearest enemy into your sack: {m}% damage and stunned for 3 s (bosses: 0.8 s).')],
  ['srk4', L2('Noche de Krampus', 'Krampus Night'), 30, 40, ['xmi', 'trkramp'], { k: 'knight', m: 0.6, mr: 0.05 }, L2('8 s de noche a tu alrededor: los enemigos cercanos van más lentos, reciben {m}% cada segundo y un 20 % más de daño.', '8 s of night around you: nearby enemies are slowed, take {m}% every second and 20% more damage.')]]) sk(id, 'sr_krampus', 0, 0, n, 'act', 1, null, { mp, cd, icon, eff, d, srk: eff.k, max: 10 });
// ritual: no se consigue con Corvel (solo el objeto del evento)
hookAfter('srRitual', () => { try { const b = document.querySelector('#modal [data-sr="krampus"]'); if (b && !b.textContent.includes('✓')) { b.disabled = true; b.textContent = '🎄 ' + L2('Solo de Krampus (evento)', 'From Krampus only (event)'); } } catch (e) { } });
// 😈: normal → Krampus → Krampus Navideño → normal
hookBefore('srToggle', () => { const P = G.P; if (!P || P.sr !== 'krampus') return; if (P.dead || (P.srTT || 0) > G.t) return HOOK_SKIP; P.srTT = G.t + 1.2;
  const F = P.srF || 0; srSet(F === 0 ? 1 : F === 1 ? 2 : 0); xkrFx(); return HOOK_SKIP; });
hookAfter('transSet', () => { const P = G.P; if (P && P.sr === 'krampus' && P.srF) xkrFx(); });
function xkrFx() { const P = G.P; addFx({ type: 'ring', x: P.x, y: P.y, r: 44, dur: 0.6, col: '#c82434' }); burst(P.x, P.y - 14, 34, { sp: 90, up: 60, g: 30, life: 0.9, c: ['#1a1216', '#3e2e34', '#c82434', '#ffffff'] }); G.shake = Math.max(G.shake || 0, 3); sfx(P.srF ? 'buff' : 'ui');
  if (P.srF) banner(P.srF === 1 ? '😈 Krampus' : '🎅😈 ' + L2('Krampus Navideño', 'Christmas Krampus'), (P.srF === 1 ? L2('Ataque · Castigo: más daño a enemigos ralentizados o congelados', 'Attack · Punishment: more damage vs slowed or frozen enemies') : L2('Aguante · Lista de traviesos: te curas al golpear a enemigos ralentizados', 'Endurance · Naughty list: you heal when hitting slowed enemies')) + ' · ⚡ ' + Math.round(xkrPow(P) * 100) + '%'); }
// fuerza
// 8.13 (Sergio: «la pueden conseguir al principio: que su poder crezca hasta la forma más fuerte cuando llegues al nivel de la
// última forma»): el poder va del 25 % en el nivel 1 al 100 % en el nivel 600 (Engranaje 2, la transformación más fuerte que
// se puede conseguir; la del Tejedor, nivel 1000, aún no; en Play, sin Engranaje 2, es Dragón/Hielo nivel 450). Al 100 % suma
// lo mismo que la más fuerte (+80 % repartido).
const XKR_FULL_LV = typeof VAP_LV !== 'undefined' ? VAP_LV : typeof HIE_LV !== 'undefined' ? Math.max(HIE_LV, typeof DRG_LV !== 'undefined' ? DRG_LV : 0) : 450;   // Play: sin Engranaje 2 → Dragón/Hielo (450)
function xkrPow(P) { const lv = (P || G.P || {}).lv || 1; return 0.25 + 0.75 * Math.max(0, Math.min(1, (lv - 1) / (XKR_FULL_LV - 1))); }
const XKR_MUL = { 0: [0.05, 0.05, 0.05, 0], 1: [0.36, 0.14, 0.12, 0.16], 2: [0.26, 0.24, 0.22, 0.08] };   // atk, vida, def, vel
hookAfter('calcStats', (S, P) => { if (!P || !S || P.sr !== 'krampus' || !srOk()) return; const F = P.srF || 0, k = xkrPow(P), M = XKR_MUL[F] || XKR_MUL[0];
  S.atk = Math.round(S.atk * (1 + M[0] * k)); S.maxhp = Math.round(S.maxhp * (1 + M[1] * k)); S.def = Math.round(S.def * (1 + M[2] * k)); S.spd *= 1 + M[3] * k; if (P.hp > S.maxhp) P.hp = S.maxhp; S.power = Math.round(S.atk * 2 + S.def * 1.5 + S.maxhp / 10); P.S = S; });
const xkrCold = m => m && ((m.slow || 0) > 0 || (m.freeze || 0) > 0 || (m.stun || 0) > 0 || (m.root || 0) > 0);
hookAround('hitMob', (next, m, base, src, ...rest) => { const P = G.P; if (!P || P.sr !== 'krampus' || !P.srF || !m || m.dying || !srOk()) return next(m, base, src, ...rest); const F = P.srF;
  const kp = xkrPow(P); let k = 1; if (F === 1 && xkrCold(m)) k += 0.30 * kp; if ((m.xkN || 0) > G.t) k += 0.20 * kp;   // Castigo y Noche de Krampus
  if (!(src && src.dot)) {
    if (F === 1) { XKR.hit = (XKR.hit + 1) % 4; if (XKR.hit === 0) { m.slow = Math.max(m.slow || 0, 1.5); XKR.fx.push({ t: 0, x: m.x, y: m.y, m }); } }
    if (F === 2 && xkrCold(m) && XKR.heal < G.t) { XKR.heal = G.t + 0.4; const h = Math.max(1, Math.round(P.S.maxhp * 0.015 * xkrPow(P))); P.hp = Math.min(P.S.maxhp, P.hp + h); } }
  return next(m, base * k, src, ...rest); });
hookAfter('xskChill', (r, m) => { const P = G.P; if (P && P.sr === 'krampus' && P.srF === 2 && m && srOk()) { m.slow = (m.slow || 0) * 1.5; if (m.freeze > 0) m.freeze *= 1.5; } });
// habilidades
hookBefore('srCast', (id) => { const P = G.P, s = SK[id], e = s && s.eff; if (!e || !['kwhip', 'kchain', 'ksack', 'knight'].includes(e.k)) return;
  const r = P.skills[id] || 1, atk = P.S.atk * ((e.m || 1) + (e.mr || 0) * (r - 1)) * (1 + (P.S.skillP || 0) / 100), tgt = nearestMob(P.x, P.y, 170), ang = tgt ? Math.atan2(tgt.y - P.y, tgt.x - P.x) : Math.atan2(DIRV[P.dir][1], DIRV[P.dir][0]);
  if (tgt) P.dir = dirFromVec(tgt.x - P.x, tgt.y - P.y);
  if (e.k === 'kwhip') { setAnim(P, 'atk'); delayAct(0.1, () => { hitArc(P.x, P.y, ang, 64, 1.5, atk, { kb: 20, slow: 1.5 }); XKR.fx.push({ t: 0, k: 'whip', x: P.x, y: P.y - 10, ang }); sfx('slash2'); }); }
  else if (e.k === 'kchain') { setAnim(P, 'cast'); P.busy = 0.35; const T = G.ents.filter(m => m.type === 'mob' && !m.dying && m.map === G.map.id && Math.hypot(m.x - P.x, m.y - P.y) < 150).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y)).slice(0, 3);
    T.forEach((m, i) => delayAct(0.1 + i * 0.08, () => { XKR.fx.push({ t: 0, k: 'chain', x: P.x, y: P.y - 10, m }); hitMob(m, atk, { kb: 0 }); if (!m.boss) { const dx = P.x - m.x, dy = P.y - m.y, L = Math.hypot(dx, dy); if (L > 26) { const mv = L - 24; const nx = m.x + dx / L * mv, ny = m.y + dy / L * mv; if (!blockedFor(G.map, Math.floor(nx / 16), Math.floor(ny / 16), m.L || 0)) { m.x = nx; m.y = ny; } } } m.stun = Math.max(m.stun || 0, m.boss ? 0.3 : 1.2); }));
    sfx('swing'); if (!T.length) toast(L2('No hay ningún enemigo cerca', 'No enemy nearby'), 'info'); }
  else if (e.k === 'ksack') { const m = nearestMob(P.x, P.y, 70); setAnim(P, 'atk'); if (!m) { toast(L2('Acércate más a un enemigo', 'Get closer to an enemy'), 'info'); return HOOK_SKIP; }
    delayAct(0.12, () => { hitMob(m, atk, { kb: 0 }); m.stun = Math.max(m.stun || 0, m.boss ? 0.8 : 3); XKR.sack.push({ m, t: 0, dur: m.boss ? 0.8 : 3 }); burst(m.x, m.y - 12, 18, { sp: 60, up: 50, g: 90, life: 0.6, c: ['#8a5a2a', '#c89a5a', '#1a1216'] }); G.shake = Math.max(G.shake || 0, 3); sfx('hit'); }); }
  else { setAnim(P, 'cast'); P.busy = 0.4; XKR.night = G.t + 8; let n = 0; const tick = () => { if (!G.P || G.t > XKR.night) return; n++;
      for (const m of G.ents) if (m.type === 'mob' && !m.dying && m.map === G.map.id && Math.hypot(m.x - G.P.x, m.y - G.P.y) < 110) { m.slow = Math.max(m.slow || 0, 1.2); m.xkN = G.t + 1.2; hitMob(m, atk, { kb: 0 }); }
      if (n < 8) delayAct(1, tick); };
    delayAct(0.2, tick); G.shake = Math.max(G.shake || 0, 4); sfx('boom'); }
  P.combatT = G.t; return HOOK_SKIP; });
V33_TICKS.push(dt => { dt = dt || 0.016; if (XKR.fx.length) { for (const f of XKR.fx) f.t += dt; for (let i = XKR.fx.length - 1; i >= 0; i--) if (XKR.fx[i].t > 0.45) XKR.fx.splice(i, 1); }
  if (XKR.sack.length) { for (const s of XKR.sack) s.t += dt; for (let i = XKR.sack.length - 1; i >= 0; i--) { const s = XKR.sack[i]; if (s.t > s.dur || !s.m || s.m.dying || s.m.remove) XKR.sack.splice(i, 1); } } });
// efectos (cacheados): cadena, látigo, saco y noche
const XKR_SPR = {};
function xkrSpr(k) { if (XKR_SPR[k]) return XKR_SPR[k]; let c;
  if (k === 'link') { c = mkCanvas(8, 6); const g = c.getContext('2d'); g.strokeStyle = '#3a3a44'; g.lineWidth = 2; g.strokeRect(1, 1, 6, 4); g.strokeStyle = '#d8d8e4'; g.lineWidth = 1; g.strokeRect(1.5, 1.5, 5, 3); }
  else if (k === 'sack') c = xmArt(16, 16, (g, r, el, poly) => { el(16, 30, 11, 2.5, 'rgba(0,0,0,.3)'); poly([6, 30, 26, 30, 28, 18, 22, 9, 10, 9, 4, 18], '#6a4420'); poly([8, 28, 24, 28, 25, 18, 20, 11, 12, 11, 7, 18], '#a8743a'); el(12, 18, 3, 5, 'rgba(255,220,160,.35)'); r(11, 7, 10, 3, '#3a2410'); r(13, 3, 6, 5, '#8a5a2a'); r(14, 3, 1, 5, '#c89a5a'); for (let y = 14; y < 28; y += 5) r(8, y, 16, 1, 'rgba(60,30,10,.5)'); });
  else if (k === 'whip') c = xmArt(24, 24, (g, r, el, poly, ln) => { for (let i = 0; i < 7; i++) { const a = -0.9 + i * 0.3; ln(6, 24, 6 + Math.cos(a) * 40, 24 + Math.sin(a) * 40, i % 2 ? '#8a5a2a' : '#5a3a1a', 2); ln(6 + Math.cos(a) * 30, 24 + Math.sin(a) * 30, 6 + Math.cos(a + 0.12) * 42, 24 + Math.sin(a + 0.12) * 42, '#c89a5a', 1); } });
  else if (k === 'night') { c = mkCanvas(120, 60); const g = c.getContext('2d'), gr = g.createRadialGradient(60, 30, 6, 60, 30, 58); gr.addColorStop(0, 'rgba(40,0,10,0.45)'); gr.addColorStop(0.7, 'rgba(90,10,30,0.25)'); gr.addColorStop(1, 'rgba(90,10,30,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(60, 30, 59, 29, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(200,36,52,0.7)'; g.setLineDash([4, 3]); g.beginPath(); g.ellipse(60, 30, 54, 26, 0, 0, 7); g.stroke(); }
  return (XKR_SPR[k] = c); }
WORLD_DRAW.push((cx, cy) => { const P = G.P; if (!P || !(XKR.fx.length || XKR.sack.length || XKR.night > G.t)) return; ctx.imageSmoothingEnabled = false;
  if (XKR.night > G.t) { const a = Math.min(1, (XKR.night - G.t) / 0.5); ctx.globalAlpha = a; ctx.drawImage(xkrSpr('night'), Math.round(P.x - cx - 110), Math.round(P.y - cy - 55), 220, 110); ctx.globalAlpha = 1; ctx.fillStyle = '#2a1a1a'; for (let i = 0; i < 6; i++) { const t = (G.t * 0.7 + i / 6) % 1, x = P.x - cx + Math.cos(i * 1.7) * 80 * (0.4 + t * 0.6), y = P.y - cy - 60 + t * 60 + Math.sin(i) * 10; ctx.fillRect(Math.round(x), Math.round(y), 2, 2); } }
  for (const f of XKR.fx) { const a = 1 - f.t / 0.45; ctx.globalAlpha = Math.max(0, a);
    if (f.k === 'whip') { ctx.save(); ctx.translate(Math.round(f.x - cx), Math.round(f.y - cy)); ctx.rotate(f.ang - 0.1 + f.t * 2); ctx.drawImage(xkrSpr('whip'), -6, -24, 48, 48); ctx.restore(); }
    else { const m = f.m; if (!m) continue; const x0 = f.k === 'chain' ? P.x : m.x, y0 = f.k === 'chain' ? P.y - 10 : m.y - 4, x1 = m.x, y1 = m.y - 8, L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.floor(L / 6)), lk = xkrSpr('link');
      if (f.k === 'chain') for (let i = 0; i <= n; i++) { const t = i / n; ctx.drawImage(lk, Math.round(x0 + (x1 - x0) * t - cx - 4), Math.round(y0 + (y1 - y0) * t - cy - 3)); }
      else for (let i = 0; i < 6; i++) { const a2 = i * 1.047 + f.t * 6; ctx.drawImage(lk, Math.round(m.x - cx + Math.cos(a2) * 9 - 4), Math.round(m.y - cy - 8 + Math.sin(a2) * 5 - 3)); } } }
  ctx.globalAlpha = 1; for (const s of XKR.sack) { const m = s.m, sp = xkrSpr('sack'), wob = Math.sin(G.t * 18) * (s.t < 0.3 ? 2 : 0.8); ctx.drawImage(sp, Math.round(m.x - cx - 12 + wob), Math.round(m.y - cy - 26), 24, 24); } });
// ---------- dibujo sobre el héroe ----------
const xkrLum = c => uR(c) * 0.3 + uG(c) * 0.59 + uB(c) * 0.11;
const xkrPick = (P5, c) => { const l = xkrLum(c); return P5[l < 45 ? 0 : l < 85 ? 1 : l < 135 ? 2 : l < 190 ? 3 : 4]; };
function xkrHorns(p, m, big) { const hx = m.hx - 0.5, top = m.headTop, side = m.side, d = m.d, H = XKR_HORN;
  for (const s of side ? [-d] : [-1, 1]) { const bx = hx + s * m.hrx * 0.5 - (side ? d * 1.5 : 0);
    // curva gruesa (base ancha que se afina): sube, se abre hacia fuera y la punta vuelve un poco atrás
    const P0 = [bx, top + 1.5], P1 = big ? [bx + s * 1.2, top - 5.5] : [bx + s * 0.6, top - 2], P2 = big ? [bx + s * 6, top - 6.5] : [bx + s * 2.4, top - 3], w0 = big ? 1.6 : 1.0, w1 = big ? 0.45 : 0.35, N = big ? 28 : 12;
    for (let i = 0; i <= N; i++) { const t = i / N, u = 1 - t, x = u * u * P0[0] + 2 * u * t * P1[0] + t * t * P2[0], y = u * u * P0[1] + 2 * u * t * P1[1] + t * t * P2[1], w = w0 + (w1 - w0) * t;
      for (let yy = Math.floor(y - w); yy <= Math.ceil(y + w); yy++) for (let xx = Math.floor(x - w); xx <= Math.ceil(x + w); xx++) { const dd = (xx + 0.5 - x) ** 2 + (yy + 0.5 - y) ** 2; if (dd > w * w + 0.25) continue;
        const ridge = Math.floor(t * (big ? 7 : 3)) % 2 === 1, edge = (xx + 0.5 - x) * s > 0.2 || (yy + 0.5 - y) < -0.3; p.set(xx, yy, t > 0.9 ? H[4] : edge ? (ridge ? H[3] : H[2]) : (ridge ? H[2] : H[1])); } } } }
function xkrTail(p, m, anim, f, F) { const up = m.up, side = m.side, d = m.d, empty = (x, y) => !uA(p.get(x, y)), put = (x, y, c) => { if (up || empty(x, y)) p.set(x, y, c); };
  // 8.13 (Sergio: «espero que tenga su cola», postal de Krampus): cola larga de cabra que sale del cuerpo (o de la túnica),
  // baja un poco y se enrosca hacia arriba con una borla de pelo. Se busca el borde del cuerpo para que siempre se vea.
  const wag = anim === 'walk' ? (f % 2 ? 1 : -1) : 0, ty0 = Math.round(m.legTop) + (F === 2 ? 1 : -1), cx = Math.round(m.cx);
  const dirx = up ? 1 : side ? -d : 1;
  let tx0 = cx; if (!up) { for (let k = 0; k < 16; k++) { const x = cx + dirx * k; if (empty(x, ty0)) { tx0 = x - dirx; break; } } }
  const path = up ? [[0, 0], [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 6], [7, 6], [8, 6], [9, 5], [10, 4], [11, 3], [11, 2], [11, 1]]
    : [[1, 0], [2, 1], [3, 1], [4, 1], [5, 0], [6, -1], [6, -2], [7, -3], [7, -4], [6, -5], [6, -6]];
  path.forEach(([dx, dy], k) => { const w = k > 3 ? wag : 0, x = tx0 + dirx * dx + w, y = ty0 + dy; put(x, y, up ? XKR_FUR[k % 2 ? 4 : 3] : k % 3 === 0 ? XKR_FUR[3] : k % 2 ? XKR_FUR[2] : XKR_FUR[1]); if (k < 5 || up) put(x, y + 1, XKR_FUR[up ? 1 : 0]); });   // de espaldas, más clara para que se lea sobre el pelaje
  const [lx, ly] = path[path.length - 1], ex = tx0 + dirx * lx + wag, ey = ty0 + ly;
  for (const [ax, ay, c] of [[0, -1, 2], [-1, 0, 1], [1, 0, 2], [0, 0, 3], [-1, -1, 1], [1, -1, 1], [0, -2, 2], [-1, -2, 0], [1, -2, 1], [0, -3, 1]]) put(ex + ax, ey + ay, XKR_FUR[c]); }
function xkrDraw(p, L, dir, anim, f, F) { const m = p.meta; if (!m || m.hrx === undefined) return; const tg = p.tg; if (p.t) p.tg = 5;
  try {
    // pelo: se ve el peinado que lleves, pero negro (en las tres formas; Sergio: «no te deje calvo, todos se vuelven negros»)
    const HR = new Set(Array.from(L.hair || []).map(c => typeof c === 'string' ? C(c) : c)), hairAt = new Set(), hy0 = Math.round(m.hy + m.hry + 2);
    if (HR.size) for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const c = p.get(x, y); if (uA(c) && HR.has(c)) { p.set(x, y, xkrPick(XKR_FUR, c)); if (y <= hy0) hairAt.add(y * p.w + x); } }
    if (F >= 1) { const SKN = new Set(Array.from(L.skin || []).map(c => typeof c === 'string' ? C(c) : c)), chin = Math.round(m.chin || m.hy + 8), lt = Math.round(m.legTop), base = Math.round(m.base);
      const x0 = Math.round(m.tx0) - 5, x1 = Math.round(m.tx0 + m.tw) + 5;
      // pelaje negro en la piel (cara algo más clara para que se lea)
      const hands = [], wy = Math.round(m.waistY || m.torsoTop + 5), tx0 = Math.round(m.tx0), tx1 = tx0 + Math.round(m.tw);
      for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const c = p.get(x, y); if (!uA(c) || !SKN.has(c)) continue; p.set(x, y, xkrPick(y < chin ? XKR_FACE : XKR_FUR, c));
        if (y >= wy - 1 && y <= lt + 4 && (m.side || x < tx0 || x >= tx1)) hands.push([x, y, xkrLum(c)]); }
      // cuello de pelo largo y desgreñado sobre los hombros
      if (!m.side || true) { const ny = Math.round(m.shY) - 1, nx0 = m.side ? Math.round(m.cx) - 3 : Math.round(m.shL), nx1 = m.side ? Math.round(m.cx) + 2 : Math.round(m.shR);
        for (let x = nx0; x <= nx1; x++) { const len = 2 + ((x * 7) % 3); for (let k = 0; k < len; k++) { const y = ny + k; if (!uA(p.get(x, y)) && k > 0) continue; p.set(x, y, XKR_FUR[k === 0 ? 3 : k === len - 1 ? 1 : 2]); } } }
      // cuello de pelaje: une la cabeza con el cuerpo (si no, la fila del cuello quedaba vacía y la cabeza parecía suelta)
      { const ncx = Math.round(m.cx) - (m.side ? 0 : 1), y0 = Math.round(m.chin || m.hy + m.hry), y1 = Math.round(m.shY) + 1, nw = m.side ? 2 : 2;
        for (let y = y0; y <= y1; y++) for (let x = ncx - nw + (m.side ? 0 : 0); x <= ncx + nw - (m.side ? 1 : 0); x++) if (!uA(p.get(x, y))) p.set(x, y, (x + y) % 3 ? XKR_FUR[1] : XKR_FUR[2]); }
      // patas de cabra con pezuñas (encima del pantalón)
      for (let y = lt + 1; y <= base + 1; y++) for (let x = x0; x <= x1; x++) { const c = p.get(x, y); if (!uA(c)) continue; const hoof = y >= base - 1;
        p.set(x, y, hoof ? (xkrLum(c) > 110 ? C('#6a5a4a') : C('#2a2420')) : ((x * 3 + y * 5) % 7 === 0 ? XKR_FUR[3] : xkrPick(XKR_FUR, c))); }
      // mechones de pelo en los hombros y rodillas
      for (const s of m.side ? [m.d] : [-1, 1]) { const sx = m.side ? Math.round(m.cx) + m.d * 2 : (s < 0 ? Math.round(m.shL) : Math.round(m.shR)), sy = Math.round(m.shY); p.set(sx + s, sy, XKR_FUR[2]); p.set(sx + s * 2, sy + 1, XKR_FUR[1]); p.set(sx + s, sy - 1, XKR_FUR[3]); }
      xkrHorse(p, m, lt, base);
      if (F === 1) xkrF1(p, m, hands, lt, base);
      else xkrHands(p, m, hands);
      if (F === 2) xkrRobe(p, m, L, lt, base, x0, x1, SKN, anim, f);
      // ojos ámbar
      if (!m.up && m.eyes) { const ey = Math.round(m.ey); for (const ex of m.eyes) { p.set(ex, ey, XKR_EYE); if (!m.side) p.set(ex + 1, ey, XKR_EYE); p.set(ex, ey + 1, XKR_EYE2); if (!m.side) p.set(ex + 1, ey + 1, XKR_EYE2); } }
      if (F === 2) xkrHood(p, m, hairAt); }
    xkrTail(p, m, anim, f, F);   // 8.13: al final, para que se vea fuera de la túnica
    xkrHorns(p, m, F >= 1);
  } finally { p.tg = tg; } }
// túnica larga que llega al suelo y se arrastra (Sergio, con fotos: «que la ropa se vea arrastrada por abajo»):
// se ensancha hacia abajo, con pliegues, piel blanca desgreñada en la abertura y un bajo deshilachado que roza el
// suelo, se mece al andar y de perfil se arrastra por detrás.
// ============================================================
// 8.13 · Forma Krampus nueva (Sergio, con la postal clásica de Krampus: «una forma tenga esta ropa, las manos se vean como
// esta foto y las patas estilo caballo… un pixel art más avanzado», «que tenga esas canastas atrás en su espalda»).
// Todo con los anclajes del dibujo (tx0, tw, shY, waistY, legTop, base, hx, ey…), así vale para todas las estructuras.
// ============================================================
const XKR_GD = ['#4a300c', '#8a6218', '#c8982c', '#ecc650', '#fff0a0'].map(h => C(h));
const XKR_HND = ['#141012', '#262022', '#3c3436', '#585052'].map(h => C(h));
const XKR_WK = ['#2e1c0c', '#5a3818', '#84582a', '#ac7c42', '#d0a464'].map(h => C(h));
const XKR_BIRCH = ['#2a1c12', '#5a4434', '#8a7462', '#bcae9c'].map(h => C(h));
// manos oscuras con garras
function xkrHands(p, m, hands) { if (!hands || !hands.length) return; const low = {};
  for (const [x, y, l] of hands) { p.set(x, y, XKR_HND[l < 90 ? 0 : l < 140 ? 1 : l < 190 ? 2 : 3]); if (!(x in low) || y > low[x]) low[x] = y; }
  for (const x in low) { const y = low[x] + 1; if (!uA(p.get(+x, y))) p.set(+x, y, (+x + y) % 2 ? XKR_HORN[4] : XKR_HORN[3]); } }
// patas de caballo: muslo peludo y ancho, caña fina, mechón en el menudillo y casco grande partido
function xkrHorse(p, m, lt, base) { const cx = Math.round(m.cx), side = m.side, d = m.d || 1, xa = cx - (side ? 5 : 6), xb = cx + (side ? 5 : 6), H = base - lt;
  const runs = y => { const r = []; let st = -1; for (let x = xa; x <= xb + 1; x++) { const on = x <= xb && uA(p.get(x, y)); if (on && st < 0) st = x; if (!on && st >= 0) { r.push([st, x - 1]); st = -1; } } return r; };
  const put = (x, y, c) => { if (!uA(p.get(x, y))) p.set(x, y, c); };
  const R = {}; for (let y = lt + 1; y <= base + 1; y++) R[y] = runs(y);
  for (let y = lt + 1; y <= base + 1; y++) { const t = (y - lt) / H;
    for (const [a, b] of R[y]) {
      if (t < 0.45) { put(a - 1, y, XKR_FUR[(y % 2) ? 2 : 1]); put(b + 1, y, XKR_FUR[(y % 2) ? 1 : 2]); if (y % 2) { put(a - 2, y, XKR_FUR[1]); put(b + 2, y, XKR_FUR[1]); } }   // muslo
      if (side && t >= 0.45 && t < 0.62) put(d > 0 ? a - 1 : b + 1, y, XKR_FUR[2]);   // corvejón hacia atrás
      if (y === base - 2) { put(a - 1, y, XKR_FUR[3]); put(b + 1, y, XKR_FUR[3]); put(a - 1, y + 1, XKR_FUR[2]); put(b + 1, y + 1, XKR_FUR[2]); }   // mechón del menudillo
      if (y >= base - 1) { for (let x = a - 1; x <= b + 1; x++) p.set(x, y, y === base - 1 ? XKR_HND[2] : XKR_HND[0]); p.set(a - 1 + (side && d < 0 ? 1 : 0), y, y === base - 1 ? XKR_HND[3] : XKR_HND[1]);
        if (!side && y === base + 1 && b - a >= 1) p.set(Math.round((a + b) / 2), y, XKR_FUR[0]);   // casco partido
        if (side) p.set(d > 0 ? b + 2 : a - 2, y, XKR_HND[y === base - 1 ? 1 : 0]); } } } }
// ropa de la postal: estola dorada en H, faja roja con rombo dorado, faldones dorados, orejas, lengua, cadena y canasta
function xkrF1(p, m, hands, lt, base) { const side = m.side, up = m.up, d = m.d || 1, cx = Math.round(m.cx), tx0 = Math.round(m.tx0), tw = Math.round(m.tw), tx1 = tx0 + tw - 1;
  const tt = Math.round(m.torsoTop), sy = Math.round(m.shY), wy = Math.round(m.waistY || tt + 5), on = (x, y) => uA(p.get(x, y)), G5 = XKR_GD;
  const put = (x, y, c) => { if (!on(x, y)) p.set(x, y, c); }, over = (x, y, c) => { if (on(x, y)) p.set(x, y, c); };
  // canasta de mimbre a la espalda con varas de abedul (detrás del cuerpo: solo en lo vacío; de espaldas, encima y al final)
  const basket = () => { const bw = up ? tw + 3 : 7, bh = Math.max(9, wy - sy + 6), by0 = sy - 5, bx0 = up ? cx - Math.floor(bw / 2) : side ? (d > 0 ? cx - 9 : cx + 3) : tx1 - 1;
    for (let y = by0; y < by0 + bh; y++) { const k = (y - by0) / bh, wv = Math.round(bw - k * 1.5); for (let x = bx0; x < bx0 + wv; x++) {
      const edge = x === bx0 || x === bx0 + wv - 1, rim = y <= by0 + 1, c = rim ? XKR_WK[y === by0 ? 4 : 3] : edge ? XKR_WK[1] : XKR_WK[((x + (((y - by0) >> 1) % 2)) % 2) ? 2 : 3 - ((y % 3) === 0 ? 1 : 0)];
      if (up) p.set(x, y, c); else put(x, y, c); } }
    if (!up) { const bandY = by0 + Math.round(bh * 0.55); for (let x = bx0 + 1; x < bx0 + bw - 2; x++) put(x, bandY, XKR_RED[2]); }
    else { const bandY = by0 + Math.round(bh * 0.55); for (let x = bx0 + 1; x < bx0 + bw - 1; x++) p.set(x, bandY, (x % 3) ? XKR_RED[3] : G5[3]); }
    // varas de abedul que asoman por arriba
    for (let i = 0; i < 5; i++) { const x0 = bx0 + 1 + i * Math.max(1, Math.floor((bw - 2) / 5)), len = 4 + (i * 7) % 3, lean = (i - 2) * 0.35;
      for (let k = 1; k <= len; k++) { const x = Math.round(x0 + lean * k), y = by0 - k; (up ? (q, r, c) => { if (!on(q, r) || k > 1) put(q, r, c); } : put)(x, y, XKR_BIRCH[k === len ? 3 : (k + i) % 2 ? 1 : 2]); } } };
  if (!up) basket();
  if (side) {   // de perfil: estola en el pecho y faja
    const fx = cx + d * 1; for (let y = tt; y < wy; y++) { over(fx, y, G5[(y % 2) ? 3 : 2]); over(fx + d, y, G5[1]); }
    for (let y = wy; y <= wy + 2; y++) for (let x = cx - 4; x <= cx + 4; x++) over(x, y, y === wy + 1 ? XKR_RED[3] : y === wy ? XKR_RED[4] : XKR_RED[1]);
    over(fx, wy + 1, G5[4]); for (let y = wy + 3; y <= wy + 5; y++) { over(fx, y, G5[y === wy + 5 ? 1 : 3]); over(fx + d, y, G5[2]); }
  } else {
    const lb = tx0 + 1, rb = tx1 - 1;
    if (!up) {   // estola en H con bordado
      for (let y = tt; y < wy; y++) for (const bx of [lb, rb]) { over(bx - 1, y, G5[3]); over(bx, y, (y % 2) ? G5[4] : G5[2]); }
      const cy = tt + 2; for (let x = lb; x <= rb; x++) { over(x, cy, G5[3]); over(x, cy + 1, (x % 2) ? G5[2] : G5[1]); }
      over(cx, cy + 1, G5[4]);
    } else for (let y = tt; y < wy; y++) for (const bx of [lb, rb]) over(bx, y, G5[2]);   // de espaldas: tirantes de la canasta
    // faja roja con bordes claros y rombo dorado
    for (let x = tx0 - 1; x <= tx1 + 1; x++) { over(x, wy, XKR_WH[1]); over(x, wy + 1, XKR_RED[3]); over(x, wy + 2, XKR_RED[2]); over(x, wy + 3, XKR_WH[0]); }
    if (!up) { over(cx, wy + 1, G5[4]); over(cx - 1, wy + 2, G5[2]); over(cx + 1, wy + 2, G5[2]); over(cx, wy + 2, G5[1]); over(cx - 1, wy + 1, G5[1]); over(cx + 1, wy + 1, G5[1]); }
    // faldones dorados bajo la faja
    for (let y = wy + 4; y <= Math.min(lt + 2, wy + 7); y++) for (const bx of [lb, rb]) { over(bx - 1, y, G5[2]); over(bx, y, y === Math.min(lt + 2, wy + 7) ? XKR_WH[1] : G5[3]); }
    // orejas puntiagudas a los lados de la cabeza
    const ey = Math.round(m.ey); for (const s of [-1, 1]) { const ex = Math.round(m.hx - 0.5 + s * (m.hrx + 0.5));
      [[0, 0, 1], [1, -1, 2], [2, -1, 1], [2, -2, 2], [3, -2, 1], [4, -3, 1], [1, 0, 0]].forEach(([ax, ay, c]) => p.set(ex + s * ax, ey + ay, XKR_FUR[c]));
      if (!up) p.set(ex + s * 1, ey - 1 + 1, XKR_RED[1]); }
    // lengua larga y roja
    if (!up) { const my = Math.round(m.ey) + 4, tx = Math.round(m.hx) - 1, ln = Math.max(5, sy + 3 - my);
      for (let k = 0; k <= ln; k++) { const y = my + k, x = tx + (k > ln * 0.6 ? 1 : 0); p.set(x, y, k === ln ? XKR_RED[2] : XKR_RED[3]); if (k < ln - 1) p.set(x + 1, y, k < 2 ? XKR_RED[2] : XKR_RED[4]); }
      p.set(tx - 1, my, XKR_RED[0]); p.set(tx + 2, my, XKR_RED[0]); }
  }
  if (up) basket();
  xkrHands(p, m, hands);
  // cadena colgando de una mano hasta el suelo
  if (hands.length && !up) { let hx = null, hy = 0; for (const [x, y] of hands) if (hx === null || (side ? x * d > hx * d : x < hx) || (x === hx && y > hy)) { hx = x; hy = y; }
    for (let y = hy + 1, k = 0; y <= base + 1; y++, k++) put(hx + ((k >> 1) % 2 ? 0 : 0), y, XKR_CH[k % 2 ? 0 : 1]);
    for (let k = 1; k <= 3; k++) put(hx - (side ? -d : 1) * k, base + 1, XKR_CH[k % 2 ? 1 : 0]); } }
const XKR_ROBE = ['#2a0a0e', '#4a1016', '#6e1820', '#94222c', '#b8343c'].map(h => C(h));
function xkrRobe(p, m, L, lt, base, x0, x1, SKN, anim, f) { const ty = Math.round(m.torsoTop), side = m.side, up = m.up, d = m.d || 1, cx = Math.round(m.cx) - (side ? 0 : 1);
  const sway = anim === 'walk' ? ((f | 0) % 2 ? 1 : -1) : 0, H = p.h;
  // torso: la ropa pasa a rojo (no la piel/pelaje de las manos)
  for (let y = ty; y < lt; y++) for (let x = x0; x <= x1; x++) { const c = p.get(x, y); if (!uA(c) || XKR_FUR.includes(c) || XKR_FACE.includes(c) || XKR_CH.includes(c)) continue; p.set(x, y, xkrPick(XKR_RED, c)); }
  // falda larga hasta el suelo, ensanchándose
  const half0 = Math.max(3, Math.round(m.tw / 2) + 1), hemY = Math.min(H - 1, base + 1), span = Math.max(1, hemY - lt);
  for (let y = lt; y <= hemY; y++) { const k = (y - lt) / span, hw = half0 + Math.round(k * 3), back = side ? -d * Math.round(k * 2.5) : 0, sh = Math.round(k * sway);
    for (let x = cx - hw + back + sh; x <= cx + hw + back + sh + (side ? 0 : 1); x++) { const rel = (x - (cx + back + sh)) / hw, fold = ((x - sh) % 3 + 3) % 3 === 0;
      let c = rel < -0.55 ? XKR_ROBE[3] : rel > 0.55 ? XKR_ROBE[1] : XKR_ROBE[2]; if (side) c = rel * d > 0.3 ? XKR_ROBE[3] : rel * d < -0.4 ? XKR_ROBE[1] : XKR_ROBE[2]; if (fold) c = XKR_ROBE[1]; if (y === lt) c = XKR_ROBE[3]; p.set(x, y, c); } }
  // bajo deshilachado que roza y se arrastra (de perfil, cola de tela por detrás)
  const hk = side ? -d : 0, hw1 = half0 + 3;
  for (let x = cx - hw1 + (side ? -d * 3 : 0) + sway - 1; x <= cx + hw1 + (side ? -d * 3 : 0) + sway + 2; x++) { const n = ((x * 7 + 3) % 5); const extra = n < 2 ? 1 : 0; for (let e = 0; e <= extra; e++) { const y = hemY + e; if (y < H) p.set(x, y, e ? XKR_ROBE[0] : (n === 4 ? XKR_ROBE[2] : XKR_ROBE[1])); } }
  if (side) for (let k = 0; k < 4; k++) { const x = cx - d * (hw1 + 1 + k) + sway, y = hemY - (k > 2 ? 1 : 0); if (y < H) { p.set(x, y, XKR_ROBE[k % 2 ? 0 : 1]); if (y - 1 >= 0 && k < 2) p.set(x, y - 1, XKR_ROBE[2]); } }
  // abertura delantera y orillas con piel blanca desgreñada (como la foto)
  if (!up) { const fxs = side ? [cx + d * (half0 - 1)] : [cx, cx + 1]; for (let y = ty + 1; y <= (side ? hemY : lt); y++) { const k = (y - lt) / span, sh = y >= lt ? Math.round(Math.max(0, k) * sway) : 0;
      for (const fx of fxs) { const jitter = ((y * 5 + fx) % 4 === 0) ? (side ? d : (fx === cx ? -1 : 1)) : 0; p.set(fx + sh, y, (y + fx) % 3 ? XKR_WH[2] : XKR_WH[3]); if (jitter) p.set(fx + sh + jitter, y, XKR_WH[1]); } } }
  // pezuñas asomando bajo el bajo (de frente)
  if (!side && !up && anim === 'walk') { const hx = cx + ((f | 0) % 2 ? -2 : 2); if (hemY + 1 < H) { p.set(hx, hemY + 1, C('#2a2420')); p.set(hx + 1, hemY + 1, C('#2a2420')); } }
  // cinturón de cadena
  for (let x = x0; x <= x1; x++) if (uA(p.get(x, lt)) && !XKR_WH.includes(p.get(x, lt))) p.set(x, lt, XKR_CH[x % 2]); }
function xkrHood(p, m, hairAt) { const hx = m.hx - 0.5, hy = m.hy, rx = m.hrx + 1.6, ry = m.hry + 1.4, side = m.side, up = m.up, d = m.d, ey = m.ey;
  const fx = hx + (side ? d * 1.6 : 0), fy = ey + 2.2, frx = side ? m.hrx * 0.62 : m.hrx - 1.2, fry = m.hry * 0.82;
  for (let y = Math.floor(hy - ry - 1); y <= Math.ceil(hy + ry); y++) for (let x = Math.floor(hx - rx - 1); x <= Math.ceil(hx + rx + 1); x++) {
    const a = ((x - hx) / rx) ** 2 + ((y - hy) / ry) ** 2; if (a > 1) continue; const inFace = !up && (((x - fx) / frx) ** 2 + ((y - fy) / fry) ** 2) <= 1; if (inFace) continue;
    const rim = !up && (((x - fx) / (frx + 1.3)) ** 2 + ((y - fy) / (fry + 1.3)) ** 2) <= 1;
    if (rim && hairAt && hairAt.has(y * p.w + x) && y > fy - fry) continue;   // 8.13: la capucha tapa el pelo; solo el flequillo asoma por el borde
    if (rim) { p.set(x, y, (x + y) % 3 ? XKR_WH[2] : XKR_WH[3]); continue; }
    const sh = (x - hx) / rx * (side ? -d : 1); p.set(x, y, y < hy - ry * 0.55 ? XKR_RED[sh < -0.2 ? 4 : 3] : sh > 0.45 ? XKR_RED[1] : XKR_RED[2]); }
  // punta de la capucha caída hacia atrás
  const tipX = Math.round(hx + (side ? -d * (rx + 1) : rx * 0.6)), tipY = Math.round(hy - ry * 0.4); for (let k = 0; k < 4; k++) { p.set(tipX + (side ? -d * k : k), tipY + k, XKR_RED[k < 2 ? 2 : 1]); }
  p.set(tipX + (side ? -d * 4 : 4), tipY + 4, XKR_WH[3]); p.set(tipX + (side ? -d * 4 : 4), tipY + 5, XKR_WH[2]);
  // 8.13 (Sergio, con fotos de Krampus de capucha: «una barba mejor y que se vea la lengua, siguiendo el negro»): barba larga
  // gris y blanca en mechones que llega a la cintura, bigote caído, boca abierta con colmillos y la lengua roja colgando.
  if (!up) { const BD = XKR_BD, by = Math.round(ey + 3), bx = Math.round(fx) + (side ? d : 0), wy = Math.round(m.waistY || m.torsoTop + 5) + 2, L0 = Math.max(7, wy - by);
    const w = side ? 3 : Math.max(3, Math.round(m.hrx * 0.85));
    for (let x = bx - w; x <= bx + w - (side ? 0 : 1); x++) { const t = Math.abs(x - bx + 0.5) / (w + 0.5), len = Math.round(L0 * (1 - t * 0.55) - ((x * 5) % 3));
      for (let k = 0; k <= len; k++) { const y = by + k, xx = x + (k > len * 0.6 ? Math.sign(bx - x) : 0), sh = (x + 40) % 3;
        p.set(xx, y, k === len ? BD[1] : k < 2 ? BD[4] : sh === 0 ? BD[2] : sh === 1 ? BD[3] : BD[4]); } }
    // bigote caído a los lados de la boca
    const my = Math.round(ey + 3);
    if (!side) { for (const s2 of [-1, 1]) { const mx = bx + (s2 < 0 ? -2 : 1); p.set(mx, my, BD[3]); p.set(mx + s2, my + 1, BD[3]); p.set(mx + s2 * 2, my + 2, BD[2]); p.set(mx + s2 * 2, my + 3, BD[1]); }
      // boca abierta con colmillos y lengua larga
      p.set(bx - 1, my, C('#0a0608')); p.set(bx, my, C('#0a0608')); p.set(bx - 1, my + 1, C('#2a0408')); p.set(bx, my + 1, C('#2a0408'));
      p.set(bx - 2, my, XKR_WH[3]); p.set(bx + 1, my, XKR_WH[3]);
      const ln = Math.max(6, Math.round(L0 * 0.75)); for (let k = 1; k <= ln; k++) { const y = my + k, x = bx - 1 + (k > ln * 0.7 ? 1 : 0); p.set(x, y, k === ln ? XKR_RED[2] : XKR_RED[3]); if (k < ln - 1) p.set(x + 1, y, k < 2 ? XKR_RED[2] : XKR_RED[4]); } }
    else { const mx = bx + d * 1; p.set(mx, my, C('#0a0608')); p.set(mx + d, my, XKR_WH[3]); p.set(mx + d, my + 1, BD[3]);
      for (let k = 1; k <= 6; k++) { p.set(mx + d * (1 + (k > 3 ? 1 : 0)), my + k, k === 6 ? XKR_RED[2] : XKR_RED[3]); } } } }
const XKR_BD = ['#4a4646', '#7a7674', '#a6a29e', '#d0ccc6', '#f2eee8'].map(h => C(h));
hookAfter('drawHero', (r, p, L, dir, anim, f) => { if (!L || L.sr !== 'krampus' || !p) return; try { xkrDraw(p, L, dir, anim, f, L.srF | 0); } catch (e) { errOnce('xkr1', e); } });
// ---------- botín: Krampus la suelta ----------
// 8.13 (Sergio: «no sea asegurado, salga el drop con un asegurado de 30 veces»): 15 % en cada victoria y, si no ha
// salido, segura en la 30.ª (S.krP cuenta las victorias sin ella; vuelve a 0 al salir)
const XKR_PITY = 30;
hookAfter('killMob', (r, m) => { if (!m || m.mid !== 'xm_krampus') return; const S = xmS(); S.krP = (S.krP | 0) + 1;
  if (S.krP >= XKR_PITY || Math.random() < 0.15) { S.krT = (S.krT | 0) + 1; S.krP = 0; giveItem('xm_tr_krampus', 1, true);
    banner('😈 ' + L2('¡Transformación Krampus!', 'Krampus Transformation!'), L2('Krampus soltó su forma. Úsala en el inventario (también se puede intercambiar).', 'Krampus dropped his form. Use it in the inventory (it can also be traded).')); }
  else toast('😈 ' + L2('Transformación Krampus: 15 % por victoria · segura en ', 'Krampus Transformation: 15% per win · guaranteed in ') + (XKR_PITY - S.krP) + L2(' victorias más', ' more wins'), 'info');
  markDirty(true); });
// tienda de Santa: también con caramelos (como «pity», la más cara)
hookAfter('xmCarShop', (rows) => Array.isArray(rows) && !rows.some(r => r[0] === 'xm_tr_krampus') ? rows.concat([['xm_tr_krampus', 600]]) : rows);
// ---------- 2 habilidades propias del Krampus Navideño (Sergio: «unas 2 habilidades buenas que se vean referentes a
// Krampus»): sustituyen al Saco y a la Noche cuando estás en la forma navideña.
// - Cencerros de Krampus: los cencerros que lleva Krampus en la cintura suenan 3 veces; cada tañido es una onda que
//   daña, empuja hacia fuera y aturde un instante (los niños traviesos salen corriendo).
// - Lista de Traviesos: desenrollas la lista y apuntas a hasta 6 enemigos cercanos 10 s: reciben un 25 % más de daño
//   y, si caen mientras están en la lista, sueltan un carbón que te cura un 5 %.
XM_ICON_EXTRA.krbell = (g, r, el, poly, ln) => { el(32, 58, 18, 4, 'rgba(0,0,0,.25)'); ln(32, 6, 32, 14, '#5a3a1a', 4);
  for (const [bx, by, s] of [[22, 30, 1], [42, 34, 0.85]]) { poly([bx - 10 * s, by + 14 * s, bx + 10 * s, by + 14 * s, bx + 7 * s, by - 6 * s, bx - 7 * s, by - 6 * s], '#8a6408'); poly([bx - 8 * s, by + 12 * s, bx + 8 * s, by + 12 * s, bx + 5.5 * s, by - 5 * s, bx - 5.5 * s, by - 5 * s], '#d8a830'); poly([bx - 6 * s, by + 10 * s, bx - 3 * s, by + 10 * s, bx - 3 * s, by - 3 * s, bx - 4.5 * s, by - 3 * s], '#ffe890');
    r(bx - 11 * s, by + 13 * s, 22 * s, 3 * s, '#6a4a08'); el(bx, by + 17 * s, 3 * s, 3 * s, '#3a2410'); r(bx - 2, by - 10 * s, 4, 5 * s, '#5a3a1a'); }
  ln(14, 14, 50, 14, '#3a3a44', 3); for (let x = 16; x < 50; x += 6) el(x, 14, 2.4, 1.8, '#c4c4d0');
  for (const [x, y, a] of [[6, 26, 0], [58, 26, 3.14]]) for (let i = 0; i < 3; i++) { g.strokeStyle = 'rgba(255,232,144,' + (0.9 - i * 0.25) + ')'; g.lineWidth = 2; g.beginPath(); g.arc(x + (a ? -1 : 1) * 2, y, 4 + i * 4, a - 0.7, a + 0.7); g.stroke(); } };
XM_ICON_EXTRA.krlist = (g, r, el, poly, ln) => { el(32, 58, 18, 4, 'rgba(0,0,0,.25)'); r(12, 10, 40, 44, '#c8a878'); r(14, 10, 36, 44, '#f0dcb0'); r(14, 10, 6, 44, '#fff0cc');
  el(32, 10, 22, 4, '#a8844a'); el(32, 9, 20, 3, '#d8b880'); el(32, 54, 22, 4, '#a8844a'); el(32, 55, 20, 3, '#d8b880');
  for (let i = 0; i < 6; i++) { const y = 18 + i * 6; r(18, y, 18 - (i % 3) * 3, 2, '#5a3a2a'); ln(40, y - 1, 46, y + 3, '#c82434', 2); ln(46, y - 1, 40, y + 3, '#c82434', 2); }
  el(48, 48, 7, 7, '#1a1216'); el(46, 46, 2.5, 2, '#5a4a4a'); xmSpark(r, 10, 12, 2, '#ffffff'); };
for (const [id, n, cd, mp, ic, eff, d] of [
  ['srk5', L2('Cencerros de Krampus', 'Krampus Bells'), 14, 28, 'krbell', { k: 'kbell', m: 1.5, mr: 0.13 }, L2('Tus cencerros suenan 3 veces: cada tañido hace {m}% de daño alrededor, empuja a los enemigos y los aturde un instante.', 'Your bells ring 3 times: each toll deals {m}% damage around you, pushes enemies away and stuns them briefly.')],
  ['srk6', L2('Lista de Traviesos', 'Naughty List'), 24, 34, 'krlist', { k: 'klist', m: 1.2, mr: 0.1 }, L2('Apuntas a hasta 6 enemigos cercanos 10 s ({m}% de daño): reciben un 25 % más de daño y, si caen en la lista, sueltan carbón que te cura un 5 %.', 'You write down up to 6 nearby enemies for 10 s ({m}% damage): they take 25% more damage and, if they fall while listed, drop coal that heals you 5%.')]]) sk(id, 'sr_krampus', 0, 0, n, 'act', 1, null, { mp, cd, icon: ['xmi', ic], eff, d, srk: eff.k, max: 10 });
const XKR_F2 = ['srk1', 'srk2', 'srk5', 'srk6'];
hookAfter('srSet', () => { const P = G.P; if (!P) return; if (P.sr === 'krampus' && P.srF === 2) { P.slots = XKR_F2.slice(); for (const id of XKR_F2) P.skills[id] = Math.min(10, srRank()); uiDirty.hud = true; }
  else { delete P.skills.srk5; delete P.skills.srk6; if (P.slots) P.slots = P.slots.map(s => s === 'srk5' || s === 'srk6' ? null : s); } });
// el chequeo de casillas del motor solo mira la primera; si algo cambia las del Krampus Navideño, se restauran
V33_TICKS.push(() => { const P = G.P; if (P && P.sr === 'krampus' && P.srF === 2 && !dfFormMix(P) && (P.slots[2] !== 'srk5' || P.slots[3] !== 'srk6') && P.slots[0] === 'srk1') { P.slots = XKR_F2.slice(); for (const id of XKR_F2) P.skills[id] = P.skills[id] || Math.min(10, srRank()); uiDirty.hud = true; } });
hookBefore('srCast', (id) => { const P = G.P, s = SK[id], e = s && s.eff; if (!e || (e.k !== 'kbell' && e.k !== 'klist')) return;
  const r = P.skills[id] || 1, atk = P.S.atk * ((e.m || 1) + (e.mr || 0) * (r - 1)) * (1 + (P.S.skillP || 0) / 100);
  setAnim(P, 'cast'); P.busy = 0.35;
  if (e.k === 'kbell') { XKR.bell = { t: 0, n: 0, dmg: atk, map: G.map.id }; }
  else { const T = G.ents.filter(m => m.type === 'mob' && !m.dying && m.map === G.map.id && !m.friendly && Math.hypot(m.x - P.x, m.y - P.y) < 150).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y)).slice(0, 6);
    XKR.list = { t: 0, map: G.map.id }; T.forEach((m, i) => delayAct(0.25 + i * 0.1, () => { if (m.dying) return; m.xkL = G.t + 10; hitMob(m, atk, { kb: 0 }); burst(m.x, m.y - 20, 8, { sp: 40, up: 30, g: 60, life: 0.5, c: ['#c82434', '#f0dcb0', '#ffffff'], s: 2 }); sfx('ui'); }));
    if (!T.length) toast(L2('No hay ningún travieso cerca', 'No naughty ones nearby'), 'info'); else sfx('quest'); }
  P.combatT = G.t; return HOOK_SKIP; });
// +25 % de daño a los de la lista (se suma al Castigo/Noche del gancho de hitMob)
hookAround('hitMob', (next, m, base, ...rest) => next(m, m && (m.xkL || 0) > G.t ? base * 1.25 : base, ...rest));
hookAfter('killMob', (r, m) => { const P = G.P; if (!P || !m || !((m.xkL || 0) > G.t)) return; m.xkL = 0; const h = Math.max(1, Math.round(P.S.maxhp * 0.05)); P.hp = Math.min(P.S.maxhp, P.hp + h);
  XKR.coal.push({ x: m.x, y: m.y, t: 0 }); floatText(P.x, P.y - 40, '+' + h, '#6aff7a'); });
XKR.coal = [];
V33_TICKS.push(dt => { dt = dt || 0.016; const P = G.P; if (!P) return; const B = XKR.bell;
  if (B) { if (B.map !== G.map.id) XKR.bell = null; else { B.t += dt; while (B.n < 3 && B.t >= 0.1 + B.n * 0.5) { B.n++;
        for (const m of G.ents) { if (m.type !== 'mob' || m.dying || m.map !== G.map.id || m.friendly) continue; const dx = m.x - P.x, dy = m.y - P.y, L = Math.hypot(dx, dy); if (L > 92) continue; hitMob(m, B.dmg, { kb: 0 }); m.stun = Math.max(m.stun || 0, m.boss ? 0.2 : 0.6);
          if (!m.boss && L > 1) { const nx = m.x + dx / L * 22, ny = m.y + dy / L * 22; if (!blockedFor(G.map, Math.floor(nx / 16), Math.floor(ny / 16), m.L || 0)) { m.x = nx; m.y = ny; } } }
        G.shake = Math.max(G.shake || 0, 2.5); sfx('boom'); }
      if (B.t > 1.6) XKR.bell = null; } }
  if (XKR.list) { XKR.list.t += dt; if (XKR.list.t > 1.4 || XKR.list.map !== G.map.id) XKR.list = null; }
  if (XKR.coal.length) { for (const c of XKR.coal) c.t += dt; for (let i = XKR.coal.length - 1; i >= 0; i--) if (XKR.coal[i].t > 1) XKR.coal.splice(i, 1); } });
// dibujos (lienzos guardados)
function xkrSpr2(k) { if (XKR_SPR[k]) return XKR_SPR[k]; let c;
  if (k === 'bell') c = xmArt(14, 14, (g, r, el, poly, ln) => { ln(14, 2, 14, 6, '#5a3a1a', 2.5); poly([4, 22, 24, 22, 20, 6, 8, 6], '#8a6408'); poly([6, 20, 22, 20, 18.5, 7, 9.5, 7], '#d8a830'); poly([8, 18, 11, 18, 11, 8, 10, 8], '#ffe890'); r(3, 21, 22, 3, '#6a4a08'); el(14, 25, 2.5, 2.5, '#3a2410'); });
  else if (k === 'wave') { c = mkCanvas(96, 96); const g = c.getContext('2d'); for (let i = 0; i < 3; i++) { g.strokeStyle = ['rgba(255,232,144,0.85)', 'rgba(255,200,90,0.55)', 'rgba(200,36,52,0.4)'][i]; g.lineWidth = 3 - i * 0.6; g.beginPath(); g.arc(48, 48, 44 - i * 5, 0, 7); g.stroke(); } }
  else if (k === 'list') c = xmArt(16, 20, (g, r, el, poly, ln) => { r(4, 4, 24, 32, '#c8a878'); r(5, 4, 22, 32, '#f0dcb0'); el(16, 4, 13, 2.5, '#a8844a'); el(16, 36, 13, 2.5, '#a8844a'); for (let i = 0; i < 5; i++) { const y = 9 + i * 5.5; r(8, y, 11 - (i % 3) * 2, 1.6, '#5a3a2a'); ln(21, y - 1, 25, y + 2, '#c82434', 1.5); ln(25, y - 1, 21, y + 2, '#c82434', 1.5); } });
  else if (k === 'mark') c = xmArt(8, 8, (g, r, el, poly, ln) => { el(8, 8, 7, 7, 'rgba(26,18,22,.75)'); ln(4, 4, 12, 12, '#ff3a4a', 2.6); ln(12, 4, 4, 12, '#ff3a4a', 2.6); ln(4, 4, 12, 12, '#ffb0b8', 1); });
  else if (k === 'coal') c = xmArt(8, 8, (g, r, el) => { el(8, 9, 6, 5, '#0e0a0c'); el(7, 8, 4.5, 3.5, '#2a2226'); el(5.5, 7, 1.6, 1.2, '#6a5a5e'); el(10, 11, 1.4, 1, '#ff6a1a'); });
  return (XKR_SPR[k] = c); }
WORLD_DRAW.push((cx, cy) => { const P = G.P; if (!P) return; const B = XKR.bell, Ls = XKR.list; let anyMark = false;
  if (B) { const x = Math.round(P.x - cx), y = Math.round(P.y - cy); for (let i = 0; i < B.n; i++) { const tt = B.t - (0.1 + i * 0.5); if (tt < 0 || tt > 0.6) continue; const k = tt / 0.6, R = 20 + k * 80; ctx.globalAlpha = 1 - k; ctx.drawImage(xkrSpr2('wave'), x - R, y - R * 0.5 - 6, R * 2, R); }
    ctx.globalAlpha = 1; const sw = Math.sin(B.t * 18) * 0.5; for (const s of [-1, 1]) { ctx.save(); ctx.translate(x + s * 11, y - 34); ctx.rotate(sw * s); ctx.drawImage(xkrSpr2('bell'), -7, 0, 14, 14); ctx.restore(); } }
  if (Ls) { const k = Math.min(1, Ls.t / 0.25), a = Math.min(1, (1.4 - Ls.t) / 0.3), x = Math.round(P.x - cx + 14), y = Math.round(P.y - cy - 44); ctx.globalAlpha = a; ctx.drawImage(xkrSpr2('list'), x - 8, y, 16, Math.max(2, Math.round(20 * k))); ctx.globalAlpha = 1; }
  for (const m of G.ents) if (m.type === 'mob' && (m.xkL || 0) > G.t && !m.dying && m.map === G.map.id) { ctx.drawImage(xkrSpr2('mark'), Math.round(m.x - cx - 6), Math.round(m.y - cy - (m.hgt || 30) - 14 + Math.sin(G.t * 4) * 1.5), 12, 12); anyMark = true; }
  for (const c of XKR.coal) { ctx.globalAlpha = 1 - c.t; ctx.drawImage(xkrSpr2('coal'), Math.round(c.x - cx - 6), Math.round(c.y - cy - 10 - c.t * 16), 12, 12); } ctx.globalAlpha = 1; });
