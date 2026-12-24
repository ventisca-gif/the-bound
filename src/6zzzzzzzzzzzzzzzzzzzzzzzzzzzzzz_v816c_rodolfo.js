// ============================================================
// 8.16 · NAVIDAD (c): MISIONES DE LA ALDEA DE LOS ELFOS
// 1) «Chocolate para los duendes» (Señora Noel, se repite sin límite): lleva 5 tazas a duendes de la aldea (llevan una taza
//    encima y la flecha va al más cercano). Al volver, cascabeles y un intento de que baje la Estrellita Polar: mascota
//    exclusiva (recuadro rojo en Mascotas), 1 % por intento y segura al intento 40 (S.estN cuenta los intentos).
// 2) «La ronda de las chimeneas» (Rodolfo, misión extra con cinemáticas): de noche (19:00-6:00) Rodolfo te sigue
//    alumbrando con su nariz y bajas por las 7 chimeneas de la aldea a dejar un regalo sin despertar a nadie. Al terminar
//    viene Papá Noel. Primera vez: la mascota Rodolfito (segura, no se repite), las Astas y el Jersey de Rodolfo
//    (cosméticos) y el arma secundaria Faro de Rodolfo. Luego se puede repetir cada noche por cascabeles.
// Lore propio del evento (no toca el canon de docs/LORE.md): la nariz de Rodolfo brilla desde la noche de la Gran Nevada
// en que nació, cuando una chispa de la Estrella del Gran Árbol le cayó en el hocico; Krampus teme las luces de la aldea.
// ============================================================
const X16_EST_P = 0.01, X16_EST_PITY = 40;
function x16S() { const S = xmS(); S.cho = S.cho || { on: 0, who: [], got: [] }; S.rod = S.rod || { st: 0, on: 0, ch: {}, n: 0 }; S.estN = S.estN | 0; return S; }
const x16Night = () => { const h = (G.time / 60) % 24; return h >= 19 || h < 6; };
// ---------- mascotas exclusivas ----------
PETS.xm_estrella = { n: L2('Estrellita Polar', 'Little Polar Star'), d: L2('+6 % de ataque y +4 % de crítico; brilla, ilumina la noche y te regenera maná.', '+6% attack and +4% crit; it glows, lights up the night and regenerates your mana.'), act: 'light', fly: 1, xpet: 1,
  src: L2('Exclusiva de Navidad: «Chocolate para los duendes» de la Señora Noel (1 %, segura al intento 40)', 'Christmas exclusive: Mrs. Claus\'s «Hot chocolate for the elves» (1%, guaranteed on try 40)'), look: { kind: 'xstar', b: '#ffc81e', b2: '#fff4b0' } };
PETS.xm_renito = { n: L2('Rodolfito', 'Little Rudolph'), d: L2('+8 % de velocidad y +5 % de defensa; su nariz roja ilumina la noche y te regenera maná.', '+8% speed and +5% defense; its red nose lights up the night and regenerates your mana.'), act: 'light', xpet: 1,
  src: L2('Exclusiva de Navidad: la ronda de las chimeneas de Rodolfo (segura la primera vez)', 'Christmas exclusive: Rudolph\'s chimney round (guaranteed the first time)'), look: { kind: 'xren', b: '#9a6238', b2: '#e8d8b8' } };
hookAfter('petStats', (r, P, S) => { const k = P && P.pet; if (k === 'xm_estrella') { S.atk = Math.round(S.atk * 1.06); S.crit = Math.min(70, (S.crit || 0) + 4); } else if (k === 'xm_renito') { S.spd *= 1.08; S.def = Math.round(S.def * 1.05); } });
hookAround('genPet', (next, k) => { const L = PETS[k] && PETS[k].look; if (!L || (L.kind !== 'xstar' && L.kind !== 'xren')) return next(k);
  if (L.kind === 'xstar') { const G1 = [C('#8a5a08'), C('#d89a10'), C('#ffc81e'), C('#ffe46a'), C('#fff8d0')], ink = C('#3a2008'), pk = C('#ff8aa8');
    return mobAtlas(26, 24, (p, dir, a, f) => { const bob = a === 'walk' ? [0, 1, 2, 1][f] : a === 'idle' ? f : a === 'atk' ? [0, 2, 0][f] : 0, cx = 13, cy = 11 - bob, up = dir === 'up', side = dir === 'left';
      const star = (R, r0, col, ox) => { const pts = []; for (let i = 0; i < 10; i++) { const an = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r0 : R; pts.push([cx + (ox || 0) + Math.cos(an) * rr, cy + Math.sin(an) * rr * 0.95]); } p.poly(pts, col); };
      star(9.2, 4.2, G1[1]); star(8, 3.6, G1[2]); star(5, 2.3, G1[3], side ? -1 : -0.5); p.set(cx - 3, cy - 5, G1[4]); p.set(cx - 2, cy - 6, G1[4]); p.set(cx + 7, cy - 3, G1[4]);
      if (!up) { const o = side ? -2 : 0; p.rect(cx - 3 + o, cy, 2, 2, ink); p.set(cx - 3 + o, cy, C('#ffffff')); if (!side) { p.rect(cx + 2, cy, 2, 2, ink); p.set(cx + 2, cy, C('#ffffff')); } p.set(cx - 5 + o, cy + 2, pk); if (!side) p.set(cx + 5, cy + 2, pk); p.hl(cx - 1 + o, cy + 3, side ? 2 : 3, ink); }
      p.set(cx - 10, cy + 4 + (f % 2), G1[4]); p.set(cx + 10, cy - 6 + (f % 2), G1[4]); p.set(cx + 9, cy + 7, G1[3]); }); }
  const B = [C('#4a2a14'), C('#7a4a26'), C('#9a6238'), C('#b87e4e'), C('#d8a878')], W = C('#efe2c8'), an = C('#d8c090'), an2 = C('#b89a60'), nose = C('#ff2a3a'), nose2 = C('#ffb0b0'), ink = C('#1a1010'), red = C('#c81e2a'), gold = C('#ffd23a');
  return mobAtlas(26, 24, (p, dir, a, f) => { const side = dir === 'left', up = dir === 'up', hop = a === 'walk' ? [0, 1, 2, 1][f] : a === 'idle' ? f % 2 : 0, by = 21 - hop, cx = 13, lp = a === 'walk' ? f % 2 : 0;
    if (side) { p.ball(cx + 1, by - 6, 6.5, 3.8, [B[0], B[2], B[2], B[3]]); p.ball(cx + 1, by - 5, 4, 1.6, [W, W, W, W]); for (const [lx, o] of [[-4, lp], [-1, -lp], [3, lp], [6, -lp]]) p.rect(cx + lx, by - 3, 2, 4 - Math.abs(o), B[1]); p.set(cx + 8, by - 8, W);
      const hx = cx - 5, hy = by - 11; p.rect(hx + 1, hy + 1, 3, 4, B[2]); p.ball(hx, hy, 3.6, 3.1, [B[0], B[2], B[2], B[3]]); p.ball(hx - 2.5, hy + 1.2, 2, 1.4, [B[3], B[4], B[4], B[4]]); p.rect(hx - 5, hy, 2, 2, nose); p.set(hx - 5, hy, nose2); p.set(hx - 1, hy - 1, ink);
      p.line(hx + 1, hy - 3, hx + 2, hy - 8, an); p.line(hx + 2, hy - 6, hx + 5, hy - 8, an2); p.line(hx + 1, hy - 6, hx - 1, hy - 8, an2); p.hl(hx + 1, hy + 4, 4, red); p.set(hx + 3, hy + 5, gold); }
    else { p.ball(cx, by - 5, 5.5, 4, [B[0], B[2], B[2], B[3]]); for (const lx of [-3, 2]) p.rect(cx + lx, by - 2, 2, 3, B[1]);
      const hy = by - 12; p.ball(cx, hy, 4.4, 3.8, [B[0], B[2], B[2], B[3]]);
      for (const s of [-1, 1]) { p.line(cx + s * 2, hy - 3, cx + s * 4, hy - 8, an); p.line(cx + s * 4, hy - 6, cx + s * 6, hy - 7, an2); p.line(cx + s * 3, hy - 6, cx + s * 2, hy - 8, an2); p.set(cx + s * 5, hy - 1, B[1]); }
      if (!up) { p.set(cx - 2, hy - 1, ink); p.set(cx + 2, hy - 1, ink); p.ball(cx, hy + 2, 2, 1.4, [B[3], B[4], B[4], B[4]]); p.rect(cx - 1, hy + 2, 2, 2, nose); p.set(cx - 1, hy + 2, nose2); p.hl(cx - 3, hy + 4, 7, red); p.set(cx, hy + 5, gold); }
      else { p.hl(cx - 3, hy + 3, 7, red); p.set(cx, by - 9, W); } } }); });
// recuadro rojo de exclusiva en 🐾 Mascotas (y nunca en la tienda de Albor)
hookAfter('renderPets', (r, B) => { const host = B || $('#mbody'); if (!host) return; host.querySelectorAll('[data-petc]').forEach(cv => { const k = cv.dataset.petc, D = PETS[k]; if (!D) return;
  if (!D.xpet) { if (!(D.price > 0) && !D.pass && !(G.P.pets || []).includes(k)) { const c = cv.closest('.petc'), sm = c && c.querySelectorAll('.sn small'), lab = sm && sm[sm.length - 1]; if (lab && /oro|gold/i.test(lab.textContent)) lab.textContent = L2('Recompensa especial (se consigue jugando)', 'Special reward (earned by playing)'); } return; }   /* 8.16: antes «0 oro» o «NaN oro» */ const card = cv.closest('.petc'); if (!card) return; card.classList.add('x16ex');
  const sm = card.querySelectorAll('.sn small'); const lab = sm[sm.length - 1]; if (lab && !(G.P.pets || []).includes(k)) lab.textContent = '🎄 ' + (D.src || L2('Exclusiva', 'Exclusive')); }); });
hookAround('openPetShop', (next) => { const hid = []; for (const k in PETS) if (!PETS[k].pass && (PETS[k].xpet || !(PETS[k].price > 0))) {   /* 8.16: las que no se compran (sin precio) salían a «NaN oro» */ PETS[k].pass = 1; hid.push(k); } try { return next(); } finally { for (const k of hid) delete PETS[k].pass; } });
{ const st = document.createElement('style'); st.textContent = '.petc.x16ex{border:2px solid #ff2a3a!important;box-shadow:0 0 0 1px #5a0a10,0 0 .7em rgba(255,42,58,.55),inset 0 0 .6em rgba(255,42,58,.18)!important}.petc.x16ex b{color:#ffb0b8}'; document.head.appendChild(st); }

// ---------- 1) Chocolate para los duendes (Señora Noel) ----------
it('xm_choco', { n: L2('Taza de chocolate caliente', 'Cup of hot chocolate'), t: 'quest', stack: true, price: 0, rar: 3, icon: ['xmi', 'choco'], quest: 1, d: L2('De la Señora Noel, para los duendes de la Aldea de los Elfos. Dásela hablando con ellos (los que llevan una taza encima).', 'From Mrs. Claus, for the elves of the Elf Village. Give it by talking to them (the ones with a cup above their heads).') });
function x16ChoWho() { const M = G.map; return G.ents.filter(e => e.xmNpc && e.map === M.id && /^xm_elf/.test(e.id || '') && !e.xmMute).map(e => e.id); }
function x16ChoStart() { const S = x16S(), M = G.map, who = x16ChoWho(); if (who.length < 5) return; const pick = []; while (pick.length < 5 && who.length) pick.push(who.splice((Math.random() * who.length) | 0, 1)[0]);
  S.cho = { on: 1, who: pick, got: [] }; takeItem('xm_choco', countItem('xm_choco')); giveItem('xm_choco', 5, true); markDirty(true); }
DLG_HOOKS.push((npc, opts) => { if (!xmLive()) return; const S = x16S(), id = npc.id, C0 = S.cho;
  if (id === 'xm_noel') { const own = (G.P.pets || []).includes('xm_estrella'); const lab = C0.on ? (C0.got.length >= C0.who.length ? '☕ ' + L2('¡Ya repartí todo el chocolate!', 'I\'ve handed out all the chocolate!') : '☕ ' + L2('Chocolate para los duendes', 'Hot chocolate for the elves') + ' ' + C0.got.length + '/' + C0.who.length) : '☕ ' + L2('Chocolate para los duendes (se repite)', 'Hot chocolate for the elves (repeatable)');
    opts.unshift({ label: '<b class="q">!</b> ' + lab, cls: 'quest', fn: () => x16ChoTalk(npc, own) }); }
  if (C0.on && C0.who.includes(id) && !C0.got.includes(id) && countItem('xm_choco')) opts.unshift({ label: '☕ ' + L2('Dar chocolate caliente', 'Give hot chocolate'), cls: 'quest', fn: () => x16ChoGive(npc) }); });
function x16ChoTalk(npc, own) { closeDialog(); const S = x16S(), C0 = S.cho, N = XM_NPC.xm_noel[0], line = tx => ({ say: npc, n: N, tx });
  if (!C0.on) { xmCine([{ face: npc, d: 'down' }, line(L2('¡Hace un frío que pela! Los duendes de la aldea llevan todo el día trabajando. ¿Me ayudas a llevarles chocolate caliente? Son cinco tazas: los que lo esperan llevan una taza encima.', 'It\'s freezing! The village elves have been working all day. Will you help me take them hot chocolate? It\'s five cups: the ones waiting for it have a cup above their heads.')),
      line(own ? L2('La Estrellita Polar ya te eligió, pero los duendes siempre agradecen un chocolate. Te pagaré en cascabeles.', 'The Little Polar Star has already chosen you, but the elves always appreciate a chocolate. I\'ll pay you in bells.') : L2('Y fíjate en el cielo cuando vuelvas: a veces, a quien reparte chocolate, le baja una estrellita del Gran Árbol para quedarse con él.', 'And watch the sky when you come back: sometimes a little star comes down from the Great Tree to stay with whoever hands out chocolate.')),
      { fn: () => x16ChoStart() }], () => { banner('☕ ' + L2('Chocolate para los duendes', 'Hot chocolate for the elves'), L2('Lleva 5 tazas a los duendes del Polo Norte que llevan una taza encima. La flecha te guía.', 'Take 5 cups to the North Pole elves with a cup above their heads. The arrow guides you.')); xmHudSet(); }); return; }
  if (C0.got.length < C0.who.length) { xmCine([line(L2('Te quedan: ', 'Still to go: ') + C0.who.filter(k => !C0.got.includes(k)).map(k => NPCS[k].n).join(', ') + L2('. ¡Antes de que se enfríe!', '. Before it gets cold!'))]); return; }
  // terminado: cascabeles y, si aún no la tienes, un intento de Estrellita Polar
  S.cho = { on: 0, who: [], got: [] }; takeItem('xm_choco', countItem('xm_choco')); giveItem('xm_cascabel', own ? 10 : 6); if (own) giveItem('xm_galleta', 1);
  if (own) { xmCine([line(L2('¡Gracias, cielo! Toma tus cascabeles y una galleta recién hecha.', 'Thank you, dear! Here are your bells and a freshly baked cookie.'))]); markDirty(true); return; }
  S.estN++; const win = Math.random() < X16_EST_P || S.estN >= X16_EST_PITY; markDirty(true);
  if (!win) { xmCine([line(L2('¡Gracias, cielo! Mira el cielo... esta vez la estrellita no ha bajado. Vuelve a intentarlo otro rato.', 'Thank you, dear! Look at the sky... the little star didn\'t come down this time. Try again later.'))], () => toast('⭐ ' + L2('Estrellita Polar: intento ', 'Little Polar Star: try ') + S.estN + '/' + X16_EST_PITY + L2(' (segura al 40)', ' (guaranteed at 40)'), 'info', 5)); return; }
  const P = G.P; S.estN = 0; xmCine([line(L2('¡Gracias, cielo! Pero... ¿qué es esa luz? ¡Mira arriba!', 'Thank you, dear! But... what is that light? Look up!')), { cam: 'P', wait: 0.3 },
    { fn: () => { for (let k = 0; k < 6; k++) setTimeout(() => burst(P.x + 60 - k * 10, P.y - 160 + k * 24, 14, { sp: 40, up: 10, g: 10, life: 0.9, c: ['#ffd23a', '#fff8d0', '#ffffff'] }), k * 150); sfx('level'); } }, { wait: 1.1 },
    { fn: () => { givePet('xm_estrella', true); burst(P.x, P.y - 20, 30, { sp: 90, up: 60, g: 40, life: 1.2, c: ['#ffd23a', '#fff8d0', '#ffffff', '#ff7ad0'] }); } }, { anim: 'P', an: 'cheer', tt: 1.2 },
    line(L2('¡Una Estrellita Polar! Cae del Gran Árbol una vez cada muchas Navidades, y siempre elige a alguien de buen corazón. Ya es tuya: cuídala.', 'A Little Polar Star! One falls from the Great Tree only once every many Christmases, and it always chooses someone kind-hearted. It\'s yours now: look after it.'))],
    () => banner('⭐ ' + PETS.xm_estrella.n, L2('Mascota exclusiva. Llévala en 🐾 Mascotas: +6 % de ataque, +4 % de crítico e ilumina la noche.', 'Exclusive pet. Take it with you in 🐾 Pets: +6% attack, +4% crit and it lights up the night.'))); }
function x16ChoGive(npc) { closeDialog(); const S = x16S(), C0 = S.cho, R = [L2('¡Chocolate! Se me estaban congelando hasta las orejas.', 'Chocolate! Even my ears were freezing.'), L2('Mmm, con canela. La Señora Noel sabe que es mi favorito.', 'Mmm, with cinnamon. Mrs. Claus knows it\'s my favourite.'), L2('¡Gracias! Ahora puedo envolver otros cien regalos.', 'Thanks! Now I can wrap another hundred gifts.'), L2('Shhh, no le digas a Ramita que he parado a descansar.', 'Shhh, don\'t tell Twig I stopped for a break.'), L2('¡Qué rico! Me ha dejado bigote de chocolate, ¿verdad?', 'Delicious! It\'s given me a chocolate moustache, hasn\'t it?')];
  xmCine([{ face: npc, d: 'down' }, { anim: npc, an: 'cheer', tt: 0.6 }, { fn: () => { takeItem('xm_choco', 1); C0.got.push(npc.id); burst(npc.x, npc.y - 22, 10, { sp: 30, up: 40, g: -10, life: 0.9, c: ['#f4e8d8', '#ffffff', '#c08a5a'] }); sfx('pickup'); } }, { say: npc, tx: R[(Math.random() * R.length) | 0] }],
    () => { npc.scene = 1; markDirty(); if (C0.got.length >= C0.who.length) banner('☕ ' + L2('¡Chocolate repartido!', 'Chocolate delivered!'), L2('Vuelve con la Señora Noel, en su puesto de la plaza.', 'Go back to Mrs. Claus, at her stall in the square.')); xmHudSet(); }); }
// taza encima de los duendes que esperan
WORLD_DRAW.push((cx, cy) => { const M = G.map; if (!M || M.id !== 'xm_polo' || !G.P || !G.P.xm || !G.P.xm.cho || !G.P.xm.cho.on) return; const C0 = G.P.xm.cho, c = xmIconCanvas('choco'); if (!c) return;
  for (const e of G.ents) if (e.xmNpc && e.map === M.id && C0.who.includes(e.id) && !C0.got.includes(e.id)) { const x = Math.round(e.x - cx - 7), y = Math.round(e.y - cy - 50 + Math.sin(G.t * 3 + e.x) * 2); if (x > -20 && y > -20 && x < VW + 20 && y < VH + 20) { ctx.drawImage(c, x, y, 14, 14); if (X16N.on) X16N.ex.push(['#ffe7b0', x + 7, y + 7, 11, 0.9]); } } });

// ---------- 2) Rodolfo ----------
const X16_RN = L2('Rodolfo', 'Rudolph'), X16_LU = 'xm_elf14';
function x16RodArt(fr, glow) { const k = 'rod' + fr; if (XMA.hd[k]) return XMA.hd[k];
  const c = xmArt(40, 34, (g, r, el, poly) => { const col = '#9a6238', L = xmK(col, 1.3), D = xmK(col, 0.7), bob = fr ? 1 : 0; el(40, 64, 24, 4, 'rgba(40,60,90,.28)');
    const legs = fr ? [[18, 2], [28, -2], [48, -2], [58, 2]] : [[18, -2], [28, 2], [48, 2], [58, -2]]; for (const [x, o] of legs) { r(x + o, 44, 5, 18, D); r(x + o, 58, 5, 4, '#2a1a10'); }
    el(38, 40 - bob, 22, 11, D); el(37, 38 - bob, 20, 9, col); el(34, 34 - bob, 13, 4, L); el(36, 46 - bob, 15, 4, '#efe2c8'); poly([14, 34 - bob, 6, 30 - bob, 12, 40 - bob], col); el(9, 30 - bob, 3, 3, '#ffffff');
    const hx = 62, hy = 22 - bob; r(56, hy + 8, 9, 14, col); el(hx, hy, 9, 8, col); el(hx + 7, hy + 3, 6, 4, L); r(hx - 1, hy - 3, 3, 3, '#1a1a1a'); r(hx - 1, hy - 3, 1, 1, '#ffffff'); r(hx - 4, hy - 5, 4, 1, '#5a3218');
    g.strokeStyle = '#e0c890'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(hx - 4, hy - 6); g.lineTo(hx - 8, hy - 18); g.lineTo(hx - 14, hy - 22); g.moveTo(hx - 7, hy - 15); g.lineTo(hx - 1, hy - 21); g.moveTo(hx + 1, hy - 6); g.lineTo(hx + 4, hy - 17); g.lineTo(hx + 9, hy - 20); g.stroke();
    // bufanda roja con borla dorada y la nariz que brilla
    r(52, hy + 10, 14, 4, '#c81e2a'); r(52, hy + 10, 14, 1, '#ff5a64'); r(54, hy + 13, 4, 9, '#c81e2a'); el(56, hy + 23, 2.5, 2.5, '#ffd23a'); el(hx - 7, hy - 4, 3, 2, D);
    el(hx + 13, hy + 3, 4, 4, '#ff1a2a'); el(hx + 12, hy + 2, 2, 1.5, '#ffb0b0'); });
  return (XMA.hd[k] = { c, ax: 20, ay: 32 }); }
hookBefore('drawEnt', (e, cx, cy) => { if (e.type !== 'xmrod') return; if (typeof x16Riding === 'function' && x16Riding()) return HOOK_SKIP; /* lo montas (v816d) */ try { const s = x16RodArt(e.mv ? Math.floor(G.t * 6) % 2 : 0); const x = Math.round(e.x - cx), y = Math.round(e.y - cy);
  if (e.fl) { ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1); ctx.drawImage(s.c, -s.ax, -s.ay, s.c.width / 2, s.c.height / 2); ctx.restore(); } else ctx.drawImage(s.c, x - s.ax, y - s.ay, s.c.width / 2, s.c.height / 2);
  const nx = x + (e.fl ? -17 : 17), ny = y - 20; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55 + Math.sin(G.t * 4) * 0.15; ctx.drawImage(xmGlow('#ff2a3a', 12), nx - 12, ny - 12); ctx.restore();
  const S = G.P && G.P.xm && G.P.xm.rod; if (S && !S.on && !XCN.on && (S.st === 0 || S.st === 2 || (S.st === 1 && x16Night()))) { const b = Math.sin(G.t * 4) * 2; ctx.fillStyle = '#3a2008'; ctx.fillRect(x - 3, y - 66 + b, 7, 15); ctx.fillStyle = '#ffd23a'; ctx.fillRect(x - 2, y - 65 + b, 5, 9); ctx.fillRect(x - 2, y - 55 + b, 5, 3); } } catch (err) { errOnce('xmrod', err); } return HOOK_SKIP; });
let X16R = null;
// de noche la nariz alumbra por encima de la oscuridad del Polo (v816b)
WORLD_DRAW.push((cx, cy) => { const e = X16R; if (!e || !G.map || e.map !== G.map.id || x16NightK() <= 0 || (typeof x16Riding === 'function' && x16Riding())) return; const nx = Math.round(e.x - cx + (e.fl ? -17 : 17)), ny = Math.round(e.y - cy - 20); if (nx < -80 || ny < -80 || nx > VW + 80 || ny > VH + 80) return;
  const k = x16NightK(); X16N.ex.push(['#ff3a3a', nx, ny, 56, (0.55 + Math.sin(G.t * 4) * 0.12) * k], ['#ffb0b0', nx, ny, 10, k]); });
hookAfter('xmEnterPolo', (r, M) => { if (!M || M.id !== 'xm_polo' || !M.x16rod) return; G.ents = G.ents.filter(e => !(e.map === M.id && e.type === 'xmrod')); const [x, y] = M.x16rod;
  X16R = { type: 'xmrod', x: x * 16 + 8, y: y * 16 + 10, hx: x * 16 + 8, hy: y * 16 + 10, map: M.id, noShadow: 1, mv: 0, fl: true }; G.ents.push(X16R);
  if (!M.x16ro) { M.x16ro = 1; ipObj(M, 'rs7_inv', x, y, { solid: false, xact: 'xm_rodolfo' }); } const S = x16S(); if (S.rod.on) { X16R.x = G.P.x - 20; X16R.y = G.P.y; } });
// Rodolfo te sigue durante la ronda; si no, pasea delante de su establo
V33_TICKS.push(dt => { const M = G.map, e = X16R; if (!M || !e || e.map !== M.id || XCN.on) return; dt = Math.min(0.1, dt || 0.016); const S = G.P.xm && G.P.xm.rod, P = G.P; let tx = e.hx, ty = e.hy, sp = 22;
  if (S && S.on) { tx = P.x + (P.dir === 'left' ? 22 : -22); ty = P.y + 2; sp = Math.hypot(tx - e.x, ty - e.y) > 80 ? 150 : 80; if (Math.hypot(tx - e.x, ty - e.y) > 320) { e.x = tx; e.y = ty; } }
  else { e.wt = (e.wt || 0) - dt; if (e.wt <= 0) { e.wt = 2 + Math.random() * 3; e.gx = e.hx + (Math.random() - 0.5) * 40; e.gy = e.hy + (Math.random() - 0.5) * 10; } tx = e.gx || e.hx; ty = e.gy || e.hy; }
  const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy); e.mv = d > 4 ? 1 : 0; if (d > 4) { const v = Math.min(d, sp * dt); e.x += dx / d * v; e.y += dy / d * v; if (Math.abs(dx) > 1) e.fl = dx < 0; } });
XACT.xm_rodolfo = [() => '🦌 ' + L2('Hablar con Rodolfo', 'Talk to Rudolph'), 'heart', () => x16RodTalk()];
XACT.xm_rod_cartel = [() => '🪧 ' + L2('Establo de Rodolfo', 'Rudolph\'s stable'), 'book', () => xMsg('🦌 ' + L2('Establo de Rodolfo', 'Rudolph\'s stable'), L2('«Aquí duerme Rodolfo, el reno de la nariz de luz. Por favor, no le tapéis la nariz: se queja.» Debajo, alguien ha añadido: «Tampoco le deis zanahorias después de las ocho».', '"Rudolph, the reindeer with the shining nose, sleeps here. Please don\'t cover his nose: he complains." Underneath, someone has added: "And no carrots after eight".'))];
function x16Lucero() { return G.ents.find(e => e.id === X16_LU && e.map === G.map.id) || null; }
function x16RodTalk() { const S = x16S(), R = S.rod, rod = X16R, lu = x16Lucero(), say = tx => ({ say: rod, n: X16_RN, tx }), luS = tx => ({ say: lu || rod, n: lu ? NPCS[X16_LU].n : X16_RN, tx }), pl = tx => ({ say: 'P', tx });
  if (!rod || XCN.on) return; closeDialog(); closeModal();
  if (R.st === 0) { xmCine([{ cam: rod, wait: 0.4 }, luS(L2('¡Ah, visitante! Te presento a Rodolfo, el reno más joven del establo... y el más brillante, como verás.', 'Ah, a visitor! Meet Rudolph, the youngest reindeer in the stable... and the brightest, as you\'ll see.')),
      say(L2('¡Hola! Perdona la luz. No se me apaga ni cuando duermo.', 'Hi! Sorry about the light. It doesn\'t go out even when I sleep.')),
      luS(L2('Nació la noche de la Gran Nevada. Esa noche una chispa se soltó de la Estrella del Gran Árbol, cruzó el cielo y le cayó justo en la punta del hocico.', 'He was born on the night of the Great Snowfall. That night a spark broke off the Great Tree\'s Star, crossed the sky and landed right on the tip of his nose.')),
      say(L2('Desde entonces mi nariz brilla como un farol. Papá Noel dice que es un trocito de la Estrella que decidió quedarse conmigo.', 'Ever since, my nose has glowed like a lantern. Santa says it\'s a little piece of the Star that decided to stay with me.')),
      luS(L2('Con la nieve cerrada, los demás renos no ven ni sus propias campanas. La luz de Rodolfo atraviesa la ventisca... y a Krampus no le gusta nada.', 'In thick snow, the other reindeer can\'t even see their own bells. Rudolph\'s light cuts through the blizzard... and Krampus doesn\'t like it one bit.')),
      say(L2('Este año quiero ir delante del trineo en Nochebuena. Pero antes hay que pasar la Ronda de las Chimeneas: dejar un regalo en cada casa de la aldea sin despertar a nadie.', 'This year I want to lead the sleigh on Christmas Eve. But first I have to pass the Chimney Round: leave a gift in every house in the village without waking anyone.')),
      say(L2('Tú montas en mi lomo, yo alumbro el camino desde el cielo y tú bajas por las chimeneas... porque yo no quepo. ¿Me ayudas?', 'You ride on my back, I light the way from the sky and you go down the chimneys... because I don\'t fit. Will you help me?')),
      pl(L2('¡Claro! ¿Cuándo empezamos?', 'Of course! When do we start?')),
      say(L2('Cuando todos duerman: de noche, de 19:00 a 6:00. Ven al establo cuando oscurezca y te seguiré.', 'When everyone is asleep: at night, from 19:00 to 6:00. Come to the stable when it gets dark and I\'ll follow you.')),
      { fn: () => { R.st = 1; R.ch = {}; markDirty(true); } }], () => { banner('🦌 ' + L2('La ronda de las chimeneas', 'The chimney round'), L2('De noche, habla con Rodolfo en su establo (norte de la Aldea de los Elfos) y baja por las 7 chimeneas.', 'At night, talk to Rudolph at his stable (north of the Elf Village) and go down the 7 chimneys.')); xmHudSet(); }); return; }
  if (R.st === 2) { x16RodFinale(); return; }
  if (R.st === 1 && R.on) { const n = Object.keys(R.ch).length; xmCine([say(L2('¡Seguimos! Llevamos ', 'Let\'s keep going! We\'ve done ') + n + '/' + X16V.houses.length + L2('. Busca las chimeneas con un regalito encima.', '. Look for the chimneys with a little gift above them.'))]); return; }
  if (!x16Night()) { xMsg('🦌 ' + X16_RN, (R.st === 3 ? L2('¿Otra ronda? ¡Me encanta! Pero tiene que ser de noche (19:00-6:00), cuando todos duermen.', 'Another round? I love it! But it has to be at night (19:00-6:00), when everyone is asleep.') : L2('Las chimeneas se bajan de noche (19:00-6:00), cuando todos duermen. ¿Esperamos a que oscurezca?', 'Chimneys are for the night (19:00-6:00), when everyone is asleep. Shall we wait until it gets dark?')),
      [['⏳ ' + L2('Esperar a que anochezca', 'Wait until dark'), () => { closeModal(); transition(() => { const d = Math.floor(G.time / 1440); G.time = d * 1440 + 19 * 60 + 5; }); setTimeout(() => toast('🌙 ' + L2('Ha anochecido en el Polo Norte.', 'Night has fallen at the North Pole.'), 'info'), 700); }]]); return; }
  xmCine([say(R.st === 3 ? L2('¡Otra ronda! Esta vez seremos aún más silenciosos.', 'Another round! This time we\'ll be even quieter.') : L2('¡Ya es de noche! Súbete a mi lomo: volaremos de tejado en tejado. Las chimeneas que nos faltan tienen un regalito encima. Sin hacer ruido...', 'It\'s night now! Climb on my back: we\'ll fly from roof to roof. The chimneys we still need have a little gift above them. Not a sound...')),
    { fn: () => { if (R.st === 3) { R.st = 1; R.rep = 1; R.ch = {}; } R.on = 1; markDirty(true); } }], () => xmHudSet()); }
// bajar por una chimenea (cinemática en el mapa: el héroe sube al tejado, desaparece entre hollín y sale por la puerta)
const X16_IN = [L2('Dentro, un duendecito duerme abrazado a un osito. Dejas el regalo junto a su calcetín sin hacer ruido.', 'Inside, a little elf is asleep hugging a teddy bear. You leave the gift by their stocking without a sound.'),
  L2('Casi pisas un tren de juguete. La luz roja de Rodolfo entra por la chimenea y lo esquivas a tiempo.', 'You almost step on a toy train. Rudolph\'s red light shines down the chimney and you dodge it just in time.'),
  L2('Una abuela duende ronca en su mecedora con la labor en el regazo. Dejas el regalo bajo el árbol, de puntillas.', 'An elf granny is snoring in her rocking chair with her knitting on her lap. You leave the gift under the tree, on tiptoe.'),
  L2('Hay un plato con galletas y una nota: «Para quien baje por la chimenea». Te comes una. Era para ti, ¿no?', 'There\'s a plate of cookies and a note: "For whoever comes down the chimney". You eat one. It was for you, right?'),
  L2('El gato de la casa abre un ojo, te mira... y se vuelve a dormir. Dejas el regalo y sales.', 'The house cat opens one eye, looks at you... and goes back to sleep. You leave the gift and leave.'),
  L2('Dos gemelos duermen en literas. Dejas un regalo para cada uno y te llevas un poco de hollín de recuerdo.', 'Twins are asleep in bunk beds. You leave a gift for each and take some soot as a souvenir.'),
  L2('En la mesa hay una carta para Papá Noel a medio escribir: «Este año he sido bueno casi siempre». Sonríes y dejas el regalo.', 'There\'s a half-written letter to Santa on the table: "This year I\'ve been good almost always". You smile and leave the gift.')];
const X16_CHIM = { cabRosa: [27, -86], cabVerde: [27, -86], cabOro: [27, -86], taller: [58, -98] };
function x16ChimPos(h) { const o = X16_CHIM[h.k] || [27, -86]; return [h.e.x + o[0], h.e.y + o[1]]; }
function x16Chimney(o) { const S = x16S(), R = S.rod, hi = o && o.hi; if (!(R.st === 1 && R.on) || hi === undefined) return false; const h = X16V.houses[hi]; if (!h) return false;
  if (!x16Night()) { toast('🌙 ' + L2('Se ha hecho de día: la ronda sigue mañana por la noche.', 'Day has broken: the round continues tomorrow night.'), 'info'); return true; }
  if (R.ch[hi]) { toast('🎁 ' + L2('Aquí ya dejaste el regalo.', 'You already left the gift here.'), 'info'); return true; }
  const P = G.P, [qx, qy] = x16ChimPos(h), px = P.x, py = P.y, done = Object.keys(R.ch).length + 1, N = X16V.houses.length;
  xmCine([{ face: 'P', d: 'up' }, { anim: 'P', an: 'cast', tt: 0.35 },
    { fn: () => { P.x16hide = 1; burst(px, py - 10, 12, { sp: 60, up: 80, g: 120, life: 0.6, c: ['#ffffff', '#e4eefa'], s: 2 }); sfx('swing'); } }, { cam: [qx / 16, qy / 16 + 2], wait: 0.5 },
    { fn: () => { burst(qx, qy, 22, { sp: 40, up: 70, g: -30, life: 1.2, c: ['#2a2a30', '#4a4a52', '#6a6a72'], s: 3 }); sfx('dig'); } }, { wait: 0.6 },
    { say: null, n: '🎅', tx: X16_IN[hi % X16_IN.length] },
    { fn: () => { burst(qx, qy, 18, { sp: 40, up: 70, g: -30, life: 1.0, c: ['#2a2a30', '#4a4a52'], s: 3 }); P.x = px; P.y = py; P.x16hide = 0; R.ch[hi] = 1; markDirty(); burst(px, py - 16, 16, { sp: 60, up: 50, g: 80, life: 0.8, c: ['#ffd23a', '#ff3a4a', '#3ad06a', '#ffffff'] }); sfx('coin'); floatText(px, py - 40, '🎁 ' + done + '/' + N, '#ffd23a', true); } },
    { cam: 'P', wait: 0.2 }, { anim: 'P', an: 'cheer', tt: 0.7 }], () => { if (Object.keys(R.ch).length >= N) { R.st = 2; R.on = 0; markDirty(true); banner('🦌 ' + L2('¡Ronda completa!', 'Round complete!'), L2('Vuelve al establo con Rodolfo.', 'Go back to the stable with Rudolph.')); } xmHudSet(); });
  return true; }
hookBefore('drawEnt', (e) => { if (e === G.P && G.P.x16hide) return HOOK_SKIP; });
hookAfter('setMap', () => { if (G.P) G.P.x16hide = 0; });
// regalito sobre las chimeneas que faltan (solo de noche y con la ronda en marcha)
WORLD_DRAW.push((cx, cy) => { const M = G.map; if (!M || M.id !== 'xm_polo' || !G.P.xm || !G.P.xm.rod || !G.P.xm.rod.on || !x16Night()) return; const R = G.P.xm.rod, c = x16Gift();
  X16V.houses.forEach((h, i) => { if (R.ch[i] || !h.e) return; const [qx, qy] = x16ChimPos(h), x = Math.round(qx - cx), y = Math.round(qy - cy - 18 + Math.sin(G.t * 3 + i) * 2); if (x < -30 || y < -30 || x > VW + 30 || y > VH + 30) return;
    X16N.ex.push(['#ff4a4a', x, y, 18, 0.7], ['#ffffff', x, y, 9, 0.9]); ctx.drawImage(c, x - 7, y - 7, 14, 14); }); });
// final: llega Papá Noel; la primera vez, mascota, cosméticos y arma secundaria
cosm('c_xm_rod_astas', L2('Astas de Rodolfo', 'Rudolph\'s Antlers'), 'head', () => ({ k: 'nv_reno', m: NVP.oro }), { src: L2('Navidad · la ronda de Rodolfo', 'Christmas · Rudolph\'s round') });
cosm('c_xm_rod_jersey', L2('Jersey de Rodolfo', 'Rudolph\'s Sweater'), 'body', () => ({ k: 'sweater', m: NVP.marron, s: NVP.rojo, cuff: NVP.rojo, band: NVP.oro, r: NVP.rojo, nvd: ['dots'] }), { src: L2('Navidad · la ronda de Rodolfo', 'Christmas · Rudolph\'s round') });
function x16RodFinale() { const S = x16S(), R = S.rod, rod = X16R, M = G.map, santa = M.santa, PN = XM_NPC.xm_santa[0], P = G.P; if (!rod || !santa) return;
  const say = tx => ({ say: rod, n: X16_RN, tx }), sn = tx => ({ say: santa, n: PN, tx }), first = !R.n, sx = santa.x, sy = santa.y, [hx, hy] = M.x16rod;
  santa.x = (hx - 1) * 16 + 8; santa.y = (hy + 8) * 16 + 8;
  xmCine([{ cam: rod, wait: 0.3 }, { walk: santa, to: [hx - 1, hy + 2], sp: 60, d: 'up' },
    sn(L2('¡Jo, jo, jo! He visto la luz roja desde la plaza, de casa en casa. Y ni un solo duende despierto.', 'Ho, ho, ho! I saw the red light from the square, going from house to house. And not a single elf awake.')),
    say(L2('¡Lo conseguimos! Bueno... lo consiguió mi amigo. Yo solo alumbraba.', 'We did it! Well... my friend did. I only lit the way.')),
    sn(L2('Alumbrar es lo más importante, Rodolfo. Una Estrella no sirve de nada si nadie sigue su luz. Esta Nochebuena irás delante del trineo.', 'Lighting the way is the most important thing, Rudolph. A Star is no use if nobody follows its light. This Christmas Eve you\'ll lead the sleigh.')),
    { fn: () => { burst(rod.x, rod.y - 20, 22, { sp: 70, up: 60, g: 60, life: 1, c: ['#ff3a4a', '#ffd23a', '#ffffff'] }); sfx('level'); } }, say(L2('¡¿De verdad?! ¡Voy a practicar el despegue ahora mismo!', 'Really?! I\'m going to practise taking off right now!')),
    sn(first ? L2('Y tú, amigo de Albor, llévate esto: un poco de la luz de Rodolfo para tus viajes. Y alguien que quiere acompañarte...', 'And you, friend from Albor, take these: a little of Rudolph\'s light for your travels. And someone who wants to come with you...') : L2('Otra ronda perfecta. Toma, para el puesto de mi esposa.', 'Another perfect round. Here, for my wife\'s stall.')),
    { fn: () => { R.st = 3; R.on = 0; R.ch = {}; R.n = (R.n | 0) + 1; if (first) { givePet('xm_renito', true); giveCosmetic('c_xm_rod_astas', true); giveCosmetic('c_xm_rod_jersey', true); giveItem('xm_sec_faro', 1, true); giveItem('xm_cascabel', 20); } else giveItem('xm_cascabel', 15); markDirty(true); } },
    ...(first ? [{ anim: 'P', an: 'cheer', tt: 1.0 }, say(L2('Ese es mi primo pequeño, Rodolfito. Su nariz aún brilla poco, pero ya ilumina la noche. ¡Cuídalo!', 'That\'s my little cousin, Little Rudolph. His nose doesn\'t glow much yet, but it already lights up the night. Look after him!'))] : []),
    say(L2('Si alguna noche quieres repetir la ronda, aquí estaré.', 'If you ever want to do the round again some night, I\'ll be here.')), { walk: santa, to: [hx - 1, hy + 9], sp: 60, nocam: 1 }],
    () => { santa.x = sx; santa.y = sy; if (first) banner('🦌 ' + L2('¡Recompensas de Rodolfo!', 'Rudolph\'s rewards!'), PETS.xm_renito.n + ' (' + L2('mascota', 'pet') + ') · ' + COSM.c_xm_rod_astas.n + ' · ' + COSM.c_xm_rod_jersey.n + ' · ' + ITEMS.xm_sec_faro.n); xmHudSet(); }); }
// misión en el texto de arriba y flecha
hookAfter('xmMisText', (t) => { const S = G.P && G.P.xm; if (!S || !G.map || G.map.id !== 'xm_polo') return; const R = S.rod, C0 = S.cho;
  if (R && R.on) return '🦌 ' + L2('Chimeneas: ', 'Chimneys: ') + Object.keys(R.ch).length + '/' + X16V.houses.length + (x16Night() ? '' : ' · ' + L2('espera a la noche', 'wait for night'));
  if (R && R.st === 2) return '🦌 ' + L2('Vuelve al establo con Rodolfo', 'Go back to the stable with Rudolph');
  if (C0 && C0.on) return '☕ ' + (C0.got.length >= C0.who.length ? L2('Vuelve con la Señora Noel', 'Go back to Mrs. Claus') : L2('Chocolate: ', 'Chocolate: ') + C0.got.length + '/' + C0.who.length); });
// hookAfter: va por encima de la misión que sigas (Sergio: «la flecha dorada te lleva a otro lado»)
hookAfter('xmGuide', (r) => { const M = G.map, S = G.P && G.P.xm; if (!M || M.id !== 'xm_polo' || !S) return r; const P = G.P, R = S.rod, C0 = S.cho;
  if (R && R.on && x16Night()) { let b = null, bd = 1e9; X16V.houses.forEach((h, i) => { if (R.ch[i]) return; const d = Math.hypot(h.x * 16 - P.x, h.y * 16 - P.y); if (d < bd) { bd = d; b = [h.x, h.y + 1]; } }); if (b) return { loc: b }; }
  if (R && (R.st === 2 || (R.st === 1 && !R.on && x16Night()))) return { loc: M.x16rod };
  if (C0 && C0.on) { if (C0.got.length >= C0.who.length) return { loc: [XMP.stall[0], XMP.stall[1] + 1] }; let b = null, bd = 1e9; for (const e of G.ents) if (e.xmNpc && e.map === M.id && C0.who.includes(e.id) && !C0.got.includes(e.id)) { const d = Math.hypot(e.x - P.x, e.y - P.y); if (d < bd) { bd = d; b = [e.x / 16, e.y / 16]; } } if (b) return { loc: b }; }
  });

// ---------- Faro de Rodolfo (arma secundaria): un haz de luz roja en línea que atraviesa y deslumbra ----------
XM_ICON_EXTRA.secfaro = (g, r, el, poly, ln) => { el(32, 56, 22, 4, 'rgba(0,0,0,.22)'); ln(22, 54, 32, 38, '#5a3a1a', 6); ln(23, 53, 32, 39, '#8a5a2a', 2);
  r(20, 14, 24, 26, '#20120a'); r(23, 17, 18, 20, '#ff3a3a'); r(23, 17, 18, 8, '#ff8a8a'); r(25, 19, 5, 5, '#ffe0e0'); r(31, 17, 2, 20, '#20120a'); r(23, 26, 18, 2, '#20120a'); poly([16, 16, 32, 4, 48, 16], '#20120a'); el(32, 8, 9, 3, '#ffffff'); r(18, 38, 28, 4, '#20120a');
  for (const [x, y, w] of [[50, 22, 10], [52, 30, 8]]) { r(x, y, w, 2, '#ff6a6a'); r(x + 2, y, w - 4, 1, '#ffffff'); } g.strokeStyle = '#d8c090'; g.lineWidth = 2; g.beginPath(); g.moveTo(26, 4); g.lineTo(20, -2); g.moveTo(38, 4); g.lineTo(44, -2); g.stroke(); xmSpark(r, 12, 30, 2, '#ffffff'); };
RZ9_SEC.xm_sec_faro = { lv: 1, cd: 7, k: 'xmfaro', rar: 6, src: 'xm', dmg: 1, n: L2('Faro de Rodolfo', 'Rudolph\'s Beacon'), d: L2('Daño a distancia: un haz de luz roja sale en línea, atraviesa a todos los enemigos que toca y los deslumbra 2 s (se mueven más lento). Pega según tu poder. Recarga 7 s.', 'Ranged damage: a red light beam shoots out in a line, goes through every enemy it touches and dazzles them for 2 s (they move slower). It hits according to your power. Cooldown 7 s.') };
XM_SEC_SRC.xm_sec_faro = L2('Recompensa de la ronda de las chimeneas de Rodolfo', 'Reward for Rudolph\'s chimney round');
{ const D = RZ9_SEC.xm_sec_faro; it('xm_sec_faro', { n: D.n, t: 'cons', lv: 1, price: 2000, icon: ['xmi', 'secfaro'], rar: D.rar, rz9sec: 1, d: '🗡 ' + L2('Arma secundaria', 'Secondary weapon') + ' · ' + D.d + ' ' + L2('«Usar» la pone en la casilla secundaria. Se puede intercambiar. ', '«Use» puts it in the secondary slot. It can be traded. ') + XM_SEC_SRC.xm_sec_faro + '.' }); }
SEC6_LOOK.xmfaro = { k: 'staff', orb: ['#5a0a10', '#a01a24', '#ff3a3a', '#ffb0b0', '#ffffff'] };
X16_XSEC.xmfaro = 'xm_sec_faro'; { const t = ' ' + L2('Activada, solo dispara ella: mientras recarga no atacas con tu arma principal (toca otra vez la casilla para volver a tu arma).', 'While on, only it fires: while it recharges you don\'t attack with your main weapon (tap the slot again to go back to your weapon).'); RZ9_SEC.xm_sec_faro.d += t; ITEMS.xm_sec_faro.d += t; }
const X16_BEAM = [];
RZ9_FX.xmfaro = (P) => { const m = nearestMob(P.x, P.y, 240); if (!m) return false; const a = Math.atan2(m.y - 8 - (P.y - 10), m.x - P.x), L = 230, dmg = P.S.atk * (1.15 + Math.min(700, P.lv) / 700 * 0.5), ox = P.x + Math.cos(a) * 10, oy = P.y - 10 + Math.sin(a) * 6;
  for (const o of G.ents) { if (o.type !== 'mob' || o.dying || o.hp <= 0 || o.map !== G.map.id || o.friendly) continue; const vx = o.x - ox, vy = o.y - 8 - oy, t = vx * Math.cos(a) + vy * Math.sin(a); if (t < 0 || t > L) continue; const dd = Math.abs(-vx * Math.sin(a) + vy * Math.cos(a)); if (dd > 14 + (o.rad || 8)) continue;
    hitMob(o, dmg, { rz9: 1 }); o.slowT = Math.max(o.slowT || 0, 2); o.slowM = Math.min(o.slowM || 1, 0.5); burst(o.x, o.y - 14, 8, { sp: 50, up: 30, g: 40, life: 0.4, c: ['#ff3a3a', '#ffb0b0', '#ffffff'], s: 2 }); }
  X16_BEAM.push({ x: ox, y: oy, a, L, t: 0, map: G.map.id }); sfx('magic'); };
V33_TICKS.push(dt => { for (let i = X16_BEAM.length - 1; i >= 0; i--) { X16_BEAM[i].t += dt || 0.016; if (X16_BEAM[i].t > 0.35) X16_BEAM.splice(i, 1); } });
WORLD_DRAW.push((cx, cy) => { if (!X16_BEAM.length) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const b of X16_BEAM) { if (b.map !== G.map.id) continue; const k = 1 - b.t / 0.35; ctx.translate(Math.round(b.x - cx), Math.round(b.y - cy)); ctx.rotate(b.a);
  ctx.globalAlpha = 0.5 * k; ctx.fillStyle = '#ff2a3a'; ctx.fillRect(0, -7, b.L, 14); ctx.globalAlpha = 0.9 * k; ctx.fillStyle = '#ffb0b0'; ctx.fillRect(0, -2, b.L, 4); ctx.fillStyle = '#ffffff'; ctx.fillRect(0, -1, b.L, 1); ctx.setTransform(1, 0, 0, 1, 0, 0); } ctx.restore(); });
