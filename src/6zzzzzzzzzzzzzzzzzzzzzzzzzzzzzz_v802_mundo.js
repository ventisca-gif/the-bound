// ================= 8.02: REINA SLIME HD, ARMA SECUNDARIA, BOTÍN REAL Y UN MUNDO MÁS VIVO =================
// Sergio pidió (12-12-2026) tras la 8.00: la Reina Slime con más detalle HD, que parezca slime (gel brillante que gotea)
// y con melena larga de chica; una casilla de arma secundaria (no todas hacen daño: unas sujetan al enemigo o dan un
// buff corto; las de daño equivalen a un arma de su nivel); un arma de cada rey y una mascota o montura de cada reina;
// guerras entre campamentos, reputación con cada tribu y un mercader, patrullas de día y de noche, campamentos que se
// mudan y más NPC en ellos sin lag; y un drop raro por zona para los enemigos que solo sueltan una cosa.
// Todo con ganchos (prefijo rz9 / RZ9; guardado en P.rz9). Textos en los 7 idiomas (tools/i18n).

// ---------- 1) REINA SLIME HD: cuerpo de gel brillante, melena larga de gel que gotea y charco a sus pies ----------
// Capa extra sobre el dibujo humanoide (mismos anclajes en todas las direcciones y fotogramas). Barata: se dibuja una vez
// por fotograma al crear el atlas, no en cada cuadro del juego.
const RZ9_GEL = { H: pal(['#4a0830', '#7a1450', '#a8287a', '#d04a9c', '#f07ac0', '#ffc0e4']), S: C('#ffffff'), S2: C('#ffe4f4'), D: C('#ff9ad0', 230), D2: C('#ffc8e6', 200), PU: C('#e0509a', 210), PU2: C('#ff8cc4', 220) };
function rz9Gel(p, L, dir, anim, f) { const M = p.meta; if (!M) return; const { cx, torsoTop, tx0, tw, th, legTop, base, side, up, hx, hy } = M, H = RZ9_GEL.H, fr = f | 0;
  const emp = (x, y) => x >= 0 && y >= 0 && x < p.w && y < p.h && !p.get(x, y);
  const set = (x, y, c) => { if (x >= 0 && y >= 0 && x < p.w && y < p.h) p.set(x, y, c); };
  const isHair = v => L.hair && L.hair.includes(v);
  const hairBot = legTop + 7 + (fr % 2), hy0 = Math.round(hy);
  // brillo de gel en el pelo de la cabeza: un arco claro arriba a la izquierda
  for (let y = hy0 - 9; y <= hy0 - 3; y++) for (let x = Math.round(hx) - 7; x <= Math.round(hx) + 7; x++) { const v = p.get(x, y); if (!isHair(v)) continue; const dx = x - (hx - 3), dy = y - (hy0 - 6); if (Math.abs(dx * dx * 0.5 + dy * dy - 4) < 1.4 && dx < 2) set(x, y, dy < -1 ? RZ9_GEL.S2 : H[4]); }
  // melena larga de gel que cae hasta la cintura
  const strand = (x0, len, w, back) => { for (let i = 0; i < len; i++) { const y = hy0 - 1 + i, wob = Math.round(Math.sin((i + fr * 1.5) * 0.45) * 0.6); for (let k = 0; k < w; k++) { const x = x0 + k + wob, edge = k === 0 || k === w - 1;
        if (!back && !emp(x, y) && !isHair(p.get(x, y))) continue; const c = edge ? H[1] : (k === 1 && (i + x0) % 7 === 2 ? RZ9_GEL.S2 : k === 1 && i % 5 < 3 ? H[4] : H[2 + ((i + k) % 3 === 0 ? 1 : 0)]); set(x, y, c); } }
    const ex = x0 + (w >> 1) + Math.round(Math.sin((len + fr * 1.5) * 0.45) * 0.6), ey = hy0 - 1 + len; set(ex, ey, H[3]); set(ex, ey + 1, RZ9_GEL.D); if ((fr + x0) % 3 === 0) set(ex, ey + 3, RZ9_GEL.D2); };
  const len = hairBot - hy0;
  if (up) { // de espaldas: la melena tapa la espalda entera y gotea por abajo
    const w = tw + 6, x0 = Math.round(cx - w / 2);
    for (let y = hy0 - 2; y < hairBot; y++) for (let x = x0; x < x0 + w; x++) { const t = (x - x0) / (w - 1), edge = x === x0 || x === x0 + w - 1; const tip = y > hairBot - 3 && (x + fr) % 3 === 0; if (tip) continue;
      set(x, y, edge ? H[0] : (x - x0) % 4 === 1 ? H[1] : t < 0.35 ? H[3] : H[2]); }
    for (let x = x0 + 1; x < x0 + w - 1; x += 3) { set(x, hairBot, H[2]); set(x, hairBot + 1, RZ9_GEL.D); }
    for (let y = hy0; y < hy0 + 6; y++) set(x0 + 3, y, H[4]); set(x0 + 3, hy0 + 1, RZ9_GEL.S2); set(x0 + w - 4, hy0 + 8, H[4]); set(x0 + w - 4, hy0 + 9, RZ9_GEL.S2);
  } else if (side) { const back = dir === 'left' ? 1 : -1, x0 = Math.round(hx + back * 4) - (back < 0 ? 4 : 0); strand(x0, len, 5, false); strand(x0 + (back > 0 ? 3 : -1), len - 3, 2, true); }
  else { strand(Math.round(hx) - 10, len, 4, false); strand(Math.round(hx) + 7, len, 4, false); }
  // brillos de gel en la cara y las manos (piel), y un charco translúcido a sus pies
  if (!up) { const sk = L.skin; for (let y = hy0 - 2; y < hy0 + 2; y++) for (let x = Math.round(hx) - 6; x < Math.round(hx) - 3; x++) if (p.get(x, y) === sk[2] && (x + y) % 3 === 0) { set(x, y, sk[3]); break; } }
  for (let x = Math.round(cx) - 9; x <= Math.round(cx) + 9; x++) { const dx = Math.abs(x - cx) / 9; if (dx > 1) continue; if (emp(x, base)) set(x, base, dx < 0.6 ? RZ9_GEL.PU2 : RZ9_GEL.PU); if (dx < 0.75 && emp(x, base + 1)) set(x, base + 1, RZ9_GEL.PU); }
  if (!up) { set(Math.round(cx) - 5 + (fr % 3), base, RZ9_GEL.S2); }
}
hookAfter('drawHumanoid', (r, p, L, dir, anim, f) => { try { if (L && L.rz9gel) rz9Gel(p, L, dir, anim, f);
  // la piel de cavernícola de Morgha (rz8Cave) se dibuja encima del vestido y tapaba el sombreado del busto: se vuelve a sombrear sobre la piel
  // y el vestido de gel de la Reina Slime es tan saturado que el sombreado normal casi no se ve: se marca una segunda vez (tapado igual)
  if (L && (L.rz8cave || L.rz9gel) && L.g === 'f' && p.meta && typeof bodyBust === 'function') { const M = p.meta, side = dir === 'left' || dir === 'right'; bodyBust(p, L.rz9gel && L.btS ? L.btS : BODY_T.f[0], { tx0: Math.round(M.tx0), ty: M.torsoTop, tw: M.tw, th: M.th, side, up: dir === 'up', d: dir === 'left' ? -1 : 1 }); }
  } catch (e) { errOnce('rz9gel', e); } return r; });
// la Reina (jefa y NPC de romance) pasa a la versión HD
// 8.02: figura de mujer «Curvas» (la misma que pueden elegir las jugadoras), con busto tapado por el vestido de gel
Object.assign(RZS_REINA_LOOK, { rz9gel: 1, hairStyle: 'larga', bt: 2, btS: BODY_T.f[2], skin: pal(['#c0407a', '#ec6aa4', '#ff9cc8', '#ffd6ea']) });
Object.assign(HLOOKS.rz8_reina, RZS_REINA_LOOK);
if (typeof NPCS !== 'undefined' && NPCS[RZS_RN] && NPCS[RZS_RN].look) Object.assign(NPCS[RZS_RN].look, { rz9gel: 1, hairStyle: 'larga', bt: 2, btS: BODY_T.f[2], skin: RZS_REINA_LOOK.skin });


// ---------- 2) ESTADO 8.02 ----------
const rz9P = () => { const P = G.P; if (!P) return {}; if (!P.rz9 || typeof P.rz9 !== 'object') P.rz9 = {}; const S = P.rz9; S.pity = S.pity || {}; S.rep = S.rep || {}; return S; };
SAVEKEYS.push('rz9');
const RZ9 = { cd: 0, cdMax: 1 };
const rz9Mul = () => typeof dropEventMul === 'function' ? dropEventMul() : 1;
const rz9Pvp = () => !!(G.duel || (typeof pvpOn === 'function' && pvpOn()));
function rz9Drop(key, id, chance, pity, x, y, why) { const S = rz9P(); S.pity[key] = (S.pity[key] | 0) + 1; if (Math.random() < chance * rz9Mul() || S.pity[key] >= pity) { S.pity[key] = 0; giveItem(id, 1); lootFx(x, y, id); if (ITEMS[id].rar >= 5) setTimeout(() => banner('✨ ' + ITEMS[id].n, why || ''), 1200); return true; } return false; }

// ---------- 3) ARMA SECUNDARIA: una casilla nueva (8.03: cuadrada, a la izquierda de la barra de abajo) ----------
// «no todas hacen daño y equivalen a un arma de nivel existente»: las de apoyo sujetan o dan un buff corto; las de daño pegan
// como un arma de su nivel (relativo a tu arma principal, entre ×0,5 y ×1,2). Solo contra monstruos: en PvP no se usa.
const RZ9_SEC = {
  rz9_sec_red: { lv: 150, cd: 12, k: 'red', rar: 4, src: 'slime', n: L2('Red de Gel', 'Gel Net'), d: L2('Apoyo, sin daño: lanza una red al enemigo más cercano y lo deja pegado al suelo 2,5 s (jefes 1 s). Recarga 12 s.', 'Support, no damage: throws a net at the nearest enemy and sticks it to the ground for 2.5 s (bosses 1 s). Cooldown 12 s.') },
  rz9_sec_burbuja: { lv: 220, cd: 14, k: 'burbuja', rar: 4, src: 'slime', n: L2('Lanzaburbujas de Gel', 'Gel Bubble Blower'), d: L2('Apoyo, sin daño: burbujas en cono delante de ti que aturden 1,2 s (jefes 0,4 s). Recarga 14 s.', 'Support, no damage: a cone of bubbles in front of you that stuns for 1.2 s (bosses 0.4 s). Cooldown 14 s.') },
  rz9_sec_cuerno: { lv: 210, cd: 25, k: 'cuerno', rar: 4, src: 'ogro', n: L2('Cuerno de Guerra Ogro', 'Ogre War Horn'), d: L2('Buff: +15 % de ataque durante 6 s. Recarga 25 s.', 'Buff: +15% attack for 6 s. Cooldown 25 s.') },
  rz9_sec_hachas: { lv: 210, cd: 6, k: 'hachas', rar: 5, src: 'ogro', dmg: 1, n: L2('Hachas Arrojadizas Ogras', 'Ogre Throwing Axes'), d: L2('Daño: tres hachas en abanico; cada una pega como un arma de nivel 210. Recarga 6 s.', 'Damage: three axes in a fan; each hits like a level 210 weapon. Cooldown 6 s.') },
  rz9_sec_yoyo: { lv: 260, cd: 9, k: 'yoyo', rar: 4, src: 'cv', n: L2('Yoyó de Liana Colmillo Verde', 'Green Fang Vine Yo-yo'), d: L2('Apoyo, sin daño: engancha al enemigo más cercano, lo trae hacia ti y lo frena 3 s (a los jefes solo los frena). Recarga 9 s.', 'Support, no damage: hooks the nearest enemy, pulls it to you and slows it for 3 s (bosses are only slowed). Cooldown 9 s.') },
  rz9_sec_tambor: { lv: 270, cd: 22, k: 'tambor', rar: 4, src: 'cv', n: L2('Tambor de Guerra Colmillo Verde', 'Green Fang War Drum'), d: L2('Buff: +20 % de velocidad y +10 % de velocidad de ataque durante 5 s. Recarga 22 s.', 'Buff: +20% speed and +10% attack speed for 5 s. Cooldown 22 s.') },
  rz9_sec_espejo: { lv: 320, cd: 25, k: 'espejo', rar: 5, src: 'esc', n: L2('Espejo de Escamas', 'Scale Mirror'), d: L2('Buff: +25 % de defensa durante 6 s y te quita el veneno. Recarga 25 s.', 'Buff: +25% defense for 6 s and cures poison. Cooldown 25 s.') },
  rz9_sec_latigo: { lv: 320, cd: 7, k: 'latigo', rar: 5, src: 'esc', dmg: 1, n: L2('Látigo de Cadena Escamado', 'Scaled Chain Whip'), d: L2('Daño: latigazo en arco delante de ti, como un arma de nivel 320, que además frena 2 s. Recarga 7 s.', 'Damage: an arc lash in front of you, like a level 320 weapon, that also slows for 2 s. Cooldown 7 s.') },
  rz9_sec_bomba: { lv: 400, cd: 10, k: 'bomba', rar: 6, src: 'reina', dmg: 1, n: L2('Bomba de Gel Real', 'Royal Gel Bomb'), d: L2('Daño: bomba de gel sobre el enemigo más cercano que pega en área como un arma de nivel 400 y frena 2,5 s. Recarga 10 s.', 'Damage: a gel bomb on the nearest enemy that hits an area like a level 400 weapon and slows for 2.5 s. Cooldown 10 s.') },
};
const RZ9_SRC_TXT = { slime: L2('Slimes de nivel 100+: 0,4 % (seguro a los 250)', 'Slimes level 100+: 0.4% (guaranteed by 250)'), ogro: L2('Tribu de los Ogros: 0,5 % (seguro a los 200)', 'Ogre tribe: 0.5% (guaranteed by 200)'), cv: L2('Clan Colmillo Verde: 0,5 % (seguro a los 200)', 'Green Fang Clan: 0.5% (guaranteed by 200)'), esc: L2('Escamados: 0,5 % (seguro a los 200)', 'The Scaled: 0.5% (guaranteed by 200)'), reina: L2('La Reina Slime: 15 % (segura a los 8)', 'The Slime Queen: 15% (guaranteed by 8)') };
for (const id in RZ9_SEC) { const D = RZ9_SEC[id]; it(id, { n: D.n, t: 'cons', lv: D.lv, price: D.lv * 900, icon: ['rz9s', D.k], rar: D.rar, rz9sec: 1, d: '🗡 ' + L2('Arma secundaria', 'Secondary weapon') + ' · ' + D.d + ' ' + L2('No se usa en PvP. «Usar» la pone en la casilla secundaria. ', 'Not usable in PvP. «Use» puts it in the secondary slot. ') + RZ9_SRC_TXT[D.src] + '.' }); }
function rz9SecMul(id) { const D = RZ9_SEC[id], P = G.P, w = P.equip && P.equip.weapon, wa = (w && ITEMS[w.id] && ITEMS[w.id].atk) || 1; return Math.max(0.5, Math.min(1.2, (8 + D.lv * 3.1 + 75) / wa)); }
function rz9Aim(P, m) { if (m) return Math.atan2(m.y - P.y, m.x - P.x); return { left: Math.PI, right: 0, up: -Math.PI / 2, down: Math.PI / 2 }[P.dir] || 0; }
const RZ9_FX = {
  red: (P) => { const m = nearestMob(P.x, P.y, 170); if (!m) return false; m.root = Math.max(m.root || 0, m.boss ? 1 : 2.5); m.slow = Math.max(m.slow || 0, 2.5); floatText(m.x, m.y - (m.hgt || 30) - 6, L2('¡Atrapado!', 'Caught!'), '#ff70b0', true);
    addFx({ type: 'ring', x: m.x, y: m.y, r: 18, dur: 0.6, col: '#ff9ac8' }); burst(m.x, m.y - 6, 12, { sp: 40, up: 20, g: 60, life: 0.7, c: ['#ff9ac8', '#ffd8ec'] }); sfx('swing'); },
  burbuja: (P) => { const a = rz9Aim(P, nearestMob(P.x, P.y, 130)); let n = 0; for (const m of G.ents) { if (m.type !== 'mob' || m.dying || m.map !== G.map.id) continue; const dx = m.x - P.x, dy = m.y - P.y, d = Math.hypot(dx, dy); if (d > 120) continue; let da = Math.abs(Math.atan2(dy, dx) - a); if (da > Math.PI) da = 2 * Math.PI - da; if (da > 0.65) continue; m.stun = Math.max(m.stun || 0, m.boss ? 0.4 : 1.2); n++; }
    for (let i = 0; i < 14; i++) { const aa = a + (Math.random() - 0.5) * 1.2, r = 20 + Math.random() * 90; part(P.x + Math.cos(aa) * r, P.y + Math.sin(aa) * r - 8, { vz: 14, g: -10, life: 0.8, c: i & 1 ? '#bfefff' : '#ffc8e6' }); } sfx('cast'); if (!n) toast(L2('Las burbujas no alcanzaron a nadie', 'The bubbles hit nobody'), 'info'); },
  cuerno: (P) => { addBuff(P, 'rz9cuerno', { atkP: 15 }, 6); floatText(P.x, P.y - 46, L2('¡+15 % ataque!', '+15% attack!'), '#ffb060', true); addFx({ type: 'ring', x: P.x, y: P.y, r: 30, dur: 0.6, col: '#ffb060' }); sfx('cast'); },
  tambor: (P) => { addBuff(P, 'rz9tambor', { spdP: 20, aspdP: 10 }, 5); floatText(P.x, P.y - 46, L2('¡Ritmo de guerra!', 'War rhythm!'), '#9aff7a', true); addFx({ type: 'ring', x: P.x, y: P.y, r: 30, dur: 0.6, col: '#5aaa44' }); sfx('cast'); },
  espejo: (P) => { addBuff(P, 'rz9espejo', { defP: 25 }, 6); P.poison = 0; floatText(P.x, P.y - 46, L2('¡Escamas de espejo!', 'Mirror scales!'), '#a8ffe8', true); addFx({ type: 'ring', x: P.x, y: P.y, r: 30, dur: 0.6, col: '#62c8b4' }); sfx('cast'); },
  yoyo: (P) => { const m = nearestMob(P.x, P.y, 200); if (!m) return false; m.slow = Math.max(m.slow || 0, 3);
    if (!m.boss) { const a = Math.atan2(m.y - P.y, m.x - P.x), tx = P.x + Math.cos(a) * 30, ty = P.y + Math.sin(a) * 30; if (!blockedFor(G.map, Math.floor(tx / 16), Math.floor(ty / 16), m.L)) { m.x = tx; m.y = ty; } m.stun = Math.max(m.stun || 0, 0.3); }
    floatText(m.x, m.y - (m.hgt || 30) - 6, L2('¡Enganchado!', 'Hooked!'), '#9aff7a', true); burst(m.x, m.y - 8, 8, { sp: 40, up: 20, g: 80, life: 0.5, c: ['#5aaa44', '#3a7a22'] }); sfx('swing'); },
  hachas: (P, D, id) => { const m = nearestMob(P.x, P.y, 220), a = rz9Aim(P, m), dmg = P.S.atk * rz9SecMul(id) * 0.9; for (let i = -1; i <= 1; i++) spawnProj('p', P.x, P.y - 8, a + i * 0.22, { spd: 240, dmg, art: 'dagger', life: 0.9, rz9: 1 }); sfx('swing'); },
  latigo: (P, D, id) => { const m = nearestMob(P.x, P.y, 90), a = rz9Aim(P, m); hitArc(P.x, P.y, a, 72, 1.7, P.S.atk * rz9SecMul(id) * 1.15, { rz9: 1 });
    for (const o of G.ents) { if (o.type !== 'mob' || o.dying || o.map !== G.map.id || dist2(o.x, o.y, P.x, P.y) > 72 * 72) continue; let da = Math.abs(Math.atan2(o.y - P.y, o.x - P.x) - a); if (da > Math.PI) da = 2 * Math.PI - da; if (da < 0.85) o.slow = Math.max(o.slow || 0, 2); }
    addFx({ type: 'ring', x: P.x + Math.cos(a) * 36, y: P.y + Math.sin(a) * 36, r: 22, dur: 0.3, col: '#62c8b4' }); sfx('swing'); },
  bomba: (P, D, id) => { const m = nearestMob(P.x, P.y, 220); if (!m) return false; const x = m.x, y = m.y, r = 46, dmg = P.S.atk * rz9SecMul(id) * 1.1;
    telegraph({ shape: 'circle', x, y, r, dur: 0.45, col: 'rgba(255,112,176,0.25)', cb: () => { for (const o of G.ents) { if (o.type !== 'mob' || o.dying || o.map !== G.map.id || dist2(o.x, o.y, x, y) > r * r) continue; hitMob(o, dmg, { rz9: 1 }); o.slow = Math.max(o.slow || 0, 2.5); }
      burst(x, y, 18, { sp: 80, up: 30, g: 120, life: 0.6, c: ['#ff70b0', '#ffc0e0', '#ffffff'] }); G.shake = Math.max(G.shake || 0, 3); } }); sfx('cast'); } };
function rz9SecUse() { const P = G.P; if (!P || P.dead || G.paused) return; const S = rz9P(), id = S.sec, D = id && RZ9_SEC[id]; if (!D) { rz9SecPick(); return; }
  if (rz9Pvp()) { toast(L2('El arma secundaria no se usa en PvP', 'Secondary weapons can\'t be used in PvP'), 'warn'); return; }
  if (P.lv < D.lv) { toast(L2('Requiere nivel ', 'Requires level ') + D.lv, 'warn'); return; }
  const left = RZ9.cd - G.t; if (left > 0) { toast(ITEMS[id].n + ': ' + Math.ceil(left) + ' s', 'info'); return; }
  if (RZ9_FX[D.k](P, D, id) === false) { toast(L2('No hay ningún enemigo cerca', 'No enemy nearby'), 'info'); return; }
  RZ9.cd = G.t + D.cd; RZ9.cdMax = D.cd; rz9SecRefresh(true); }
function rz9SecEquip(id) { const P = G.P, S = rz9P(); if (!RZ9_SEC[id] || !countItem(id)) return; if (P.lv < RZ9_SEC[id].lv) { toast(L2('Requiere nivel ', 'Requires level ') + RZ9_SEC[id].lv, 'warn'); return; }
  takeItem(id, 1); if (S.sec && S.sec !== id) giveItem(S.sec, 1, true); S.sec = id; RZ9.cd = Math.max(RZ9.cd, G.t + 2); markDirty(); uiDirty.inv = true; rz9SecRefresh(true);
  toast('🗡 ' + ITEMS[id].n + ' · ' + L2('en la casilla secundaria (tecla G)', 'in the secondary slot (key G)'), 'ok'); }
function rz9SecOff() { const S = rz9P(); if (!S.sec) return; if (G.P.inv.length >= INV_MAX) { toast(L2('Inventario lleno', 'Inventory full'), 'warn'); return; } giveItem(S.sec, 1, true); S.sec = null; markDirty(); uiDirty.inv = true; rz9SecRefresh(true); }
function rz9SecPick() { const P = G.P, S = rz9P(), seen = new Set(), list = []; for (const s of P.inv) { if (s && RZ9_SEC[s.id] && !seen.has(s.id)) { seen.add(s.id); list.push(s.id); } }
  const row = (id, on) => `<div class="srow">${iconHTML(ITEMS[id].icon, 26)}<div class="sn"><b style="color:${RARC[ITEMS[id].rar || 0]}">${esc(ITEMS[id].n)}</b><small>${esc(RZ9_SEC[id].d)}</small></div>${on ? `<button class="btn sm danger" id="rz9sx">${L2('Quitar', 'Remove')}</button>` : `<button class="btn sm gold" data-rz9s="${id}">${L2('Equipar', 'Equip')}</button>`}</div>`;
  openModal(`<div class="frame"><h3>🗡 ${L2('Arma secundaria', 'Secondary weapon')}</h3><p class="hint">${L2('Tócala (o pulsa G) para usarla; mantén pulsado para cambiarla. Unas sujetan al enemigo o dan un buff corto; otras pegan como un arma de su nivel. Solo contra monstruos.', 'Tap it (or press G) to use it; long-press to change it. Some hold the enemy or give a short buff; others hit like a weapon of their level. Monsters only.')}</p>
    <div class="slist">${S.sec ? row(S.sec, true) : ''}${list.map(id => row(id, false)).join('') || (S.sec ? '' : `<p class="hint">${L2('Aún no tienes ninguna. Caen de los slimes de nivel 100+, de las tres tribus y de la Reina Slime, o se compran al mercader de cada tribu.', 'You have none yet. They drop from slimes level 100+, the three tribes and the Slime Queen, or the merchant of each tribe sells them.')}</p>`)}</div>
    <div class="row"><button class="btn" id="rz9sc">${L2('Cerrar', 'Close')}</button></div></div>`);
  $('#rz9sc').onclick = closeModal; const x = $('#rz9sx'); if (x) x.onclick = () => { rz9SecOff(); closeModal(); };
  $$('#modal [data-rz9s]').forEach(b => b.onclick = () => { rz9SecEquip(b.dataset.rz9s); closeModal(); }); }
hookBefore('useItem', (idx) => { const P = G.P, s = P && P.inv[idx]; if (!s || !RZ9_SEC[s.id]) return; rz9SecEquip(s.id); return HOOK_SKIP; });
// 8.03 (pedido de Sergio: «que sea una casilla cuadrada, sin tapar otro botón»): ya no es un botón redondo junto a las
// habilidades; es una casilla cuadrada como las de la barra, pegada a la izquierda de la barra (en vertical, dentro de
// la barra como primera casilla), donde no hay ningún otro botón.
function rz9SecMount() { if ($('#bSec')) return; const bar = $('#hotbar'); if (!bar) return; const st = document.createElement('style'); st.textContent = '#hotbar #bSec{position:absolute;right:calc(100% + .55em);bottom:.3em;overflow:hidden;border-color:#ffcf5a;box-shadow:0 0 0 2px var(--ink),0 0 0 .3em rgba(14,9,7,.6),inset 0 0 0 1px #5a4320}@media (orientation:portrait){#hotbar #bSec{position:relative;right:auto;bottom:auto;order:-1}}#bSec .ico{pointer-events:none}#bSec u{position:absolute;left:0;right:0;bottom:0;background:rgba(0,0,0,.65);pointer-events:none}#bSec em{position:absolute;inset:0;display:grid;place-items:center;font-style:normal;font-weight:700;color:#fff;text-shadow:0 0 3px #000;pointer-events:none}#bSec i{position:absolute;right:.15em;top:.05em;font-size:.62em;font-style:normal;color:#ffe08a;pointer-events:none}';
  document.head.appendChild(st); const b = document.createElement('button'); b.className = 'hb'; b.id = 'bSec'; b.hidden = true; b.title = L2('Arma secundaria (G) · mantén pulsado para cambiar', 'Secondary weapon (G) · long-press to change'); b.setAttribute('aria-label', b.title); bar.appendChild(b);
  let lp = null, done = false; b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); done = false; lp = setTimeout(() => { done = true; rz9SecPick(); }, 550); });
  const up = e => { clearTimeout(lp); if (!done && e.type === 'pointerup') rz9SecUse(); }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); }
function rz9SecRefresh(force) { const b = $('#bSec'), P = G.P; if (!b || !P) return; const S = P.rz9 || {}, has = !!(S.sec || P.lv >= 150 || P.inv.some(s => s && RZ9_SEC[s.id])); if (b.hidden === has) b.hidden = !has;   // 8.06: !! (con S.sec texto la casilla no volvía a verse) if (!has) return;
  const left = Math.max(0, RZ9.cd - G.t), pc = left > 0 ? Math.ceil(left / RZ9.cdMax * 10) * 10 : 0, key = (S.sec || '-') + pc;
  if (!force && b.dataset.k === key) return; b.dataset.k = key;
  b.innerHTML = (S.sec ? iconHTML(ITEMS[S.sec].icon, 34) : '<b style="color:#ffe08a;font-size:1.3em">🗡</b>') + (pc ? `<u style="height:${pc}%"></u><em>${Math.ceil(left)}</em>` : '') + '<i>G</i>'; }
V33_TICKS.push(() => { try { rz9SecMount(); rz9SecRefresh(); } catch (e) { errOnce('rz9sec', e); } });
window.addEventListener('keydown', e => { if (e.code !== 'KeyG' || e.repeat || !G.P || (document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) || !$('#modal').hidden) return; rz9SecUse(); });
// iconos propios de las armas secundarias (cada una con su dibujo; ninguno repite uno del juego)
function rz9IconSec(k) { const p = new Pix(16, 16), ol = C('#1a1220');
  const pk = [C('#a8306a'), C('#ff70b0'), C('#ffc0e0'), C('#ffffff')], wd = [C('#4a2a14'), C('#7a4a24'), C('#a8743c')], mt = [C('#4a4a58'), C('#8a8a9a'), C('#d8d8e8')], gr = [C('#1e4a14'), C('#3a7a22'), C('#5aaa44'), C('#9aff7a')], tq = [C('#0e5a50'), C('#2a9a8a'), C('#62c8b4'), C('#a8ffe8')];
  if (k === 'red') { for (let i = 0; i < 4; i++) { p.line(3 + i * 3, 2, 3 + i * 3 - 2, 13, pk[1]); p.line(2, 3 + i * 3, 13, 3 + i * 3 - 1, pk[1]); } for (const [x, y] of [[5, 5], [8, 8], [11, 4], [4, 11]]) p.set(x, y, pk[2]); p.ball(12, 12, 2, 2, [pk[0], pk[1], pk[2]]); }
  else if (k === 'burbuja') { p.rect(2, 9, 5, 3, pk[0]); p.hl(2, 9, 5, pk[1]); p.rect(6, 10, 3, 1, wd[1]); for (const [x, y, r] of [[10, 9, 2.4], [12, 4, 2], [7, 4, 1.6], [14, 9, 1.2]]) { p.ball(x, y, r, r, [C('#5a9ad0'), C('#bfefff'), C('#e8faff')]); p.set(Math.round(x - r / 2), Math.round(y - r / 2), pk[3]); } }
  else if (k === 'cuerno') { for (let i = 0; i < 11; i++) { const x = 2 + i, y = Math.round(12 - Math.sin(i / 10 * Math.PI * 0.9) * 6), w = 1 + Math.round(i / 4); for (let q = 0; q < w; q++) p.set(x, y - q, i % 3 === 0 ? C('#a8946c') : C('#f4ead0')); } p.hl(1, 12, 2, C('#7a4a2a')); p.rect(11, 3, 3, 4, C('#f4ead0')); p.hl(11, 3, 3, C('#fffaf0')); p.vl(5, 9, 3, C('#c83a24')); p.vl(8, 7, 3, C('#c83a24')); }
  else if (k === 'hachas') { for (const [ox, oy] of [[0, 0], [5, 3]]) { p.line(3 + ox, 13 - oy + 2, 9 + ox, 4 - oy + 2, wd[1]); p.ball(9 + ox, 4 - oy + 2, 2.6, 2, [mt[0], mt[1], mt[2]]); p.set(10 + ox, 3 - oy + 2, mt[2]); } p.hl(2, 14, 3, C('#c83a24')); }
  else if (k === 'yoyo') { p.ball(10, 10, 3.6, 3.6, [gr[0], gr[1], gr[2]]); p.hl(7, 10, 7, gr[3]); p.set(10, 10, C('#d83a24')); for (let i = 0; i < 8; i++) p.set(2 + Math.round(i * 0.9), 2 + i, i & 1 ? gr[2] : C('#a8743c')); p.set(9, 8, C('#ffffff')); }
  else if (k === 'tambor') { p.rect(3, 6, 10, 7, wd[1]); p.vl(3, 6, 7, wd[0]); p.vl(12, 6, 7, wd[2]); p.ball(8, 6, 5, 1.6, [C('#c8b088'), C('#e8d8b0'), C('#fff4d8')]); for (let x = 4; x <= 11; x += 2) p.line(x, 7, x + 1, 12, gr[2]); p.hl(3, 12, 10, wd[0]); p.line(11, 1, 14, 5, wd[2]); p.set(10, 1, C('#f4ead0')); }
  else if (k === 'espejo') { p.ball(8, 7, 5, 5.4, [tq[0], tq[1], tq[2]]); p.ball(8, 7, 3.4, 3.8, [C('#7ab8d8'), C('#c8f0ff'), C('#ffffff')]); p.line(5, 6, 7, 4, pk[3]); p.rect(7, 12, 2, 3, wd[1]); p.hl(6, 14, 4, GOLD[3]); for (const [x, y] of [[3, 5], [13, 5], [3, 9], [13, 9]]) p.set(x, y, tq[3]); }
  else if (k === 'latigo') { p.rect(2, 11, 2, 4, wd[1]); p.set(2, 10, GOLD[3]); let x = 3, y = 10; for (let i = 0; i < 12; i++) { const nx = 3 + i, ny = Math.round(9 - Math.sin(i / 2) * 3 - i * 0.3); p.line(x, y, nx, ny, i & 1 ? tq[2] : mt[1]); x = nx; y = ny; } p.set(x, y, tq[3]); p.set(x + 1, y - 1, tq[3]); }
  else if (k === 'bomba') { p.ball(8, 10, 4.6, 4.6, [pk[0], pk[1], pk[2]]); p.set(6, 8, pk[3]); p.set(7, 7, pk[3]); p.rect(7, 4, 3, 2, GOLD[3]); p.line(9, 4, 12, 1, wd[2]); p.set(13, 1, C('#ffe08a')); p.set(12, 0, C('#ff8a3a')); p.set(4, 14, pk[1]); p.set(12, 14, pk[1]); }
  return p; }
hookAround('genIcon', (next, spec) => spec && spec[0] === 'rz9s' ? rz9IconSec(spec[1]) : next(spec));
// botín de armas secundarias: 0,5 % en las tribus (seguro a los 200), 0,4 % en slimes 100+ (seguro a los 250), 15 % con la Reina (segura a los 8)
const RZ9_SEC_BY = { ogro: ['rz9_sec_cuerno', 'rz9_sec_hachas'], cv: ['rz9_sec_yoyo', 'rz9_sec_tambor'], esc: ['rz9_sec_espejo', 'rz9_sec_latigo'], slime: ['rz9_sec_red', 'rz9_sec_burbuja'] };
const rz9Pick = a => a[Math.floor(Math.random() * a.length)];
hookAfter('killMob', (r, m) => { try { if (!m || !m.def || m.boss || m.summoned || !G.P) return; const t = m.def.tribu;
  if (t && RZ9_SEC_BY[t]) rz9Drop('sec_' + t, rz9Pick(RZ9_SEC_BY[t]), 0.005, 200, m.x, m.y, L2('Arma secundaria · tecla G', 'Secondary weapon · key G'));
  else if (m.lv >= 100 && rz8IsSlime(m)) rz9Drop('sec_slime', rz9Pick(RZ9_SEC_BY.slime), 0.004, 250, m.x, m.y, L2('Arma secundaria · tecla G', 'Secondary weapon · key G')); } catch (e) { errOnce('rz9secdrop', e); } });

// ---------- 4) BOTÍN REAL: un arma de cada rey y una mascota o montura de cada reina ----------
// Armas de rey: una por clase, del nivel del rey y un 8 % por encima de un arma normal de ese nivel, con un efecto propio.
const RZ9_KW = {
  rz8_gran_ogro: { k: 'ogro', lv: 215, tier: 9, rar: 5, n: ['de Grumak', 'Grumak\'s'], tint: ['#5a3a1a', '#a8743c', '#e8d8b0', '#f4ead0'], fx: L2('Rompehuesos: cada 6.º golpe aturde 0,8 s (jefes 0,25 s).', 'Bonebreaker: every 6th hit stuns for 0.8 s (bosses 0.25 s).') },
  rz8_caudillo_cv: { k: 'cv', lv: 285, tier: 11, rar: 5, n: ['de Urzhak', 'Urzhak\'s'], tint: ['#1e4a14', '#3a7a22', '#9aff7a', '#d83a24'], fx: L2('Tajo de caudillo: cada 5.º golpe da un segundo tajo del 50 %.', 'Warlord slash: every 5th hit lands a second 50% slash.') },
  rz8_esc_rey: { k: 'esc', lv: 322, tier: 13, rar: 6, n: ['de Ssarok', 'Ssarok\'s'], tint: ['#0e5a50', '#2a9a8a', '#a8ffe8', '#7ae04a'], fx: L2('Colmillo de rey: cada golpe envenena 4 s.', 'King\'s fang: every hit poisons for 4 s.') } };
const RZ9_KWID = {}, RZ9_KW_EN = { guerrero: 'Sword', mago: 'Staff', arquero: 'Bow', asesino: 'Daggers', bardo: 'Lute', invocador: 'Scythe', pez: 'Fins' };
for (const b in RZ9_KW) { const K = RZ9_KW[b]; for (const c in WBASE) { const [bn, g, art, mul] = WBASE[c], id = 'rz9_rw_' + K.k + '_' + c; RZ9_KWID[id] = K;
  it(id, { n: L2(bn + ' ' + K.n[0], K.n[1] + ' ' + RZ9_KW_EN[c]), t: 'weapon', slot: 'weapon', cls: c, lv: K.lv, tier: K.tier, atk: Math.round((8 + K.lv * 3.1 + K.tier * 5) * mul * 1.08), crit: c === 'arquero' ? 12 : c === 'asesino' ? 18 : 0, mpB: c === 'mago' || c === 'invocador' ? Math.round(K.lv * 0.45) : c === 'bardo' ? Math.round(K.lv * 0.33) : 0, price: K.lv * 3500, icon: ['rz9w', art, b], rar: K.rar,
    d: '👑 ' + K.fx + ' ' + L2('10 % con el rey, seguro a los 12 intentos. Se puede comerciar.', '10% from the king, guaranteed by the 12th try. Tradeable.') }); } }
hookAfter('hitMob', (dmg, m, base, src) => { try { const P = G.P, w = P && P.equip && P.equip.weapon, K = w && RZ9_KWID[w.id]; if (!K || !m || m.dying || !(dmg > 0) || (src && (src.rz9 || src.rz8))) return;
  m.rz9h = (m.rz9h | 0) + 1;
  if (K.k === 'ogro' && m.rz9h % 6 === 0) { m.stun = Math.max(m.stun || 0, m.boss ? 0.25 : 0.8); floatText(m.x, m.y - (m.hgt || 30) - 10, L2('¡Crac!', 'Crack!'), '#e8d8b0', true); G.shake = Math.max(G.shake || 0, 2); }
  else if (K.k === 'cv' && m.rz9h % 5 === 0) setTimeout(() => { if (!m.dying && m.hp > 0) hitMob(m, Math.round(base * 0.5), { rz9: 1 }); }, 120);
  else if (K.k === 'esc') { m.poison = Math.max(m.poison || 0, 4); m.poisonD = Math.max(m.poisonD || 0, Math.round(P.S.atk * 0.12)); } } catch (e) { errOnce('rz9kw', e); } });
// icono propio: el arma de su clase con los colores del rey y su emblema (colmillo, colmillo verde o escama)
function rz9IconKW(art, b, next) { const src = next([art, RZ9_KW[b].tier]), p = new Pix(16, 16), T = RZ9_KW[b].tint.map(h => C(h));
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const c = src.get(x, y); if (!uA(c)) continue; const l = (uR(c) * 0.3 + uG(c) * 0.59 + uB(c) * 0.11) / 255; p.set(x, y, uMix(c, T[Math.min(3, Math.floor(l * 3.6))], 0.6)); }
  const e = RZ9_KW[b].k; if (e === 'ogro') { p.vl(13, 11, 3, C('#f4ead0')); p.set(14, 11, C('#f4ead0')); p.set(13, 14, C('#a8946c')); } else if (e === 'cv') { p.vl(13, 11, 3, C('#d0f4a8')); p.set(14, 11, C('#d0f4a8')); p.set(13, 14, C('#5a9a3a')); p.set(12, 11, C('#d83a24')); } else { p.ball(13, 13, 1.8, 1.8, [C('#0e5a50'), C('#2a9a8a'), C('#a8ffe8')]); }
  return p; }
hookAround('genIcon', (next, spec) => spec && spec[0] === 'rz9w' ? rz9IconKW(spec[1], spec[2], next) : next(spec));
// Regalos de las reinas: objetos que se pueden comerciar; al usarlos te dan la mascota o la montura.
PETS.rz9_lobezno = { n: L2('Lobezno de Morgha', 'Morgha\'s Wolf Pup'), d: L2('Muerde a tus enemigos (25 % de tu ataque) y te da +3 % de ataque.', 'Bites your enemies (25% of your attack) and gives you +3% attack.'), act: 'bite', look: { b: '#6a6a72', b2: '#d8d8e0', ear: 'pointy', tail: 'bushy', eye: '#ffd040' } };
PETS.rz9_lagarto = { n: L2('Lagarto de Sszara', 'Sszara\'s Lizard'), d: L2('+10 % de defensa y tus golpes envenenan a veces.', '+10% defense and your hits sometimes poison.'), look: { b: '#2a9a8a', b2: '#a8ffe8', ear: 'pointy', tail: 'thin', eye: '#ffd040' } };
PETS.rz9_slime_real = { n: L2('Slime Real', 'Royal Slime'), d: L2('Te cura un 1,5 % de vida cada 5 s y te da +5 % de defensa.', 'Heals 1.5% of your life every 5 s and gives +5% defense.'), act: 'heal', look: { kind: 'slime', b: '#c8387a', b2: '#ffc0e0' } };
MOUNTS.rz9_corcel_cv = { n: L2('Corcel de Guerra Colmillo Verde', 'Green Fang War Steed'), sp: 1.9, egg: 'rz9_riendas_zhara', col: ['#1e2a14', '#3a4a22', '#5a6a34', '#8a9a5a'], mane: '#d83a24' };
const RZ9_QG = {
  rz8_ogra_reina: { id: 'rz9_silbato_morgha', pet: 'rz9_lobezno', lv: 212, n: L2('Silbato de Hueso de Morgha', 'Morgha\'s Bone Whistle'), ic: 'silbato' },
  rz8_cv_reina: { id: 'rz9_riendas_zhara', mount: 'rz9_corcel_cv', lv: 280, n: L2('Riendas de Guerra de Zhara', 'Zhara\'s War Reins'), ic: 'riendas' },
  rz8_matriarca_esc: { id: 'rz9_huevo_sszara', pet: 'rz9_lagarto', lv: 325, n: L2('Huevo Escamado de Sszara', 'Sszara\'s Scaled Egg'), ic: 'huevo' },
  rz8_reina_slime: { id: 'rz9_gota_real', pet: 'rz9_slime_real', lv: 400, n: L2('Gota Real de la Reina Slime', 'The Slime Queen\'s Royal Drop'), ic: 'gota' } };
const RZ9_QGID = {}; for (const b in RZ9_QG) { const Q = RZ9_QG[b]; RZ9_QGID[Q.id] = Q; const what = Q.pet ? L2('la mascota «', 'the pet «') + PETS[Q.pet].n + '» (' + PETS[Q.pet].d + ')' : L2('la montura «', 'the mount «') + MOUNTS[Q.mount].n + '» (×' + MOUNTS[Q.mount].sp + L2(' de velocidad)', ' speed)');
  it(Q.id, { n: Q.n, t: 'cons', lv: 1, price: Q.lv * 2500, icon: ['rz9q', Q.ic], rar: 5, d: '👑 ' + L2('Úsalo para conseguir ', 'Use it to get ') + what + '. ' + L2('12 % con la reina, seguro a los 10 intentos. Se puede comerciar.', '12% from the queen, guaranteed by the 10th try. Tradeable.') }); }
hookBefore('useItem', (idx) => { const P = G.P, s = P && P.inv[idx], Q = s && RZ9_QGID[s.id]; if (!Q) return;
  if (Q.pet) { if ((P.pets || []).includes(Q.pet)) { toast(L2('Ya tienes esa mascota', 'You already have that pet'), 'info'); return HOOK_SKIP; } takeItem(s.id, 1); givePet(Q.pet, true); banner('🐾 ' + PETS[Q.pet].n, L2('Nueva mascota: equípala en la pestaña Mascotas', 'New pet: equip it in the Pets tab')); }
  else { P.mounts = P.mounts || []; if (P.mounts.includes(Q.mount)) { toast(L2('Ya tienes esa montura', 'You already have that mount'), 'info'); return HOOK_SKIP; } takeItem(s.id, 1); P.mounts.push(Q.mount); P.lastMount = Q.mount; if (typeof mountBtn === 'function') mountBtn(); banner('🐎 ' + MOUNTS[Q.mount].n, L2('Nueva montura: pulsa «Montar»', 'New mount: press «Ride»')); }
  markDirty(true); uiDirty.inv = true; return HOOK_SKIP; });
hookAfter('petStats', (r, P, S) => { const k = P && P.pet; if (k === 'rz9_lobezno') S.atk = Math.round(S.atk * 1.03); else if (k === 'rz9_lagarto') S.def = Math.round(S.def * 1.1); else if (k === 'rz9_slime_real') S.def = Math.round(S.def * 1.05); });
hookAfter('hitMob', (dmg, m, base, src) => { try { const P = G.P; if (!P || P.pet !== 'rz9_lagarto' || !m || m.dying || !(dmg > 0) || (src && src.rz9) || Math.random() > 0.15) return; m.poison = Math.max(m.poison || 0, 3); m.poisonD = Math.max(m.poisonD || 0, Math.round(P.S.atk * 0.08)); } catch (e) { } });
hookAfter('bossKilled', (r, m) => { try { const P = G.P; if (!m || !P) return; const b = m.mid;
  for (const kb in RZ9_KW) if (b === kb) { const id = 'rz9_rw_' + RZ9_KW[kb].k + '_' + (P.cls in WBASE ? P.cls : 'guerrero'); if (rz9Drop('kw_' + kb, id, 0.1, 12, m.x, m.y, '👑 ' + RZ9_KW[kb].fx)) { } }
  const Q = RZ9_QG[b]; if (Q) setTimeout(() => rz9Drop('qg_' + b, Q.id, 0.12, 10, m.x, m.y, L2('Regalo de reina: úsalo desde el inventario', 'Queen\'s gift: use it from the inventory')), 900);
  if (b === 'rz8_reina_slime') setTimeout(() => rz9Drop('sec_reina', 'rz9_sec_bomba', 0.15, 8, m.x, m.y, L2('Arma secundaria · tecla G', 'Secondary weapon · key G')), 1800);
  } catch (e) { errOnce('rz9boss', e); } });
function rz9IconQ(k) { const p = new Pix(16, 16), bn = [C('#a8946c'), C('#e8d8b0'), C('#fffaf0')];
  if (k === 'silbato') { p.rect(3, 7, 10, 3, bn[1]); p.hl(3, 7, 10, bn[2]); p.hl(3, 9, 10, bn[0]); p.ball(3, 8, 2, 2, bn); p.ball(13, 8, 2, 2, bn); p.set(7, 8, C('#4a2a14')); p.set(10, 8, C('#4a2a14')); p.line(4, 10, 2, 14, C('#c83a24')); p.set(2, 15, C('#c83a24')); }
  else if (k === 'riendas') { for (let i = 0; i < 12; i++) { p.set(2 + i, Math.round(4 + Math.sin(i / 2.2) * 2), C('#7a4a24')); p.set(2 + i, Math.round(11 - Math.sin(i / 2.2) * 2), C('#7a4a24')); } p.ball(8, 8, 2.4, 2.4, [C('#7a4f14'), C('#d39e2e'), C('#fff0a0')]); p.vl(2, 4, 8, C('#4a2a14')); p.set(13, 6, C('#d83a24')); p.set(13, 9, C('#d83a24')); p.set(8, 8, C('#3ac83a')); }
  else if (k === 'huevo') { p.ball(8, 9, 4.6, 5.8, [C('#0e5a50'), C('#2a9a8a'), C('#62c8b4')]); for (const [x, y] of [[6, 6], [9, 8], [6, 11], [10, 12], [8, 4]]) { p.set(x, y, C('#a8ffe8')); p.set(x + 1, y, C('#0e5a50')); } p.set(6, 5, C('#ffffff')); }
  else if (k === 'gota') { for (let y = 2; y <= 14; y++) { const w = y < 8 ? Math.round((y - 2) * 0.7) : Math.round(4.6 * Math.sqrt(1 - Math.pow((y - 10) / 5, 2))); for (let x = 8 - w; x <= 8 + w; x++) p.set(x, y, x < 8 - w + 1 ? C('#a8306a') : x > 8 + w - 1 ? C('#c8387a') : C('#ff70b0')); } p.set(6, 9, C('#ffffff')); p.set(6, 10, C('#ffd8ec')); p.hl(6, 4, 5, GOLD[3]); p.set(8, 3, GOLD[4]); }
  return p; }
hookAround('genIcon', (next, spec) => spec && spec[0] === 'rz9q' ? rz9IconQ(spec[1]) : next(spec));

// ---------- 5) DROP RARO POR ZONA para los enemigos que solo soltaban una cosa ----------
// 1 % (seguro a los 150 en esa zona), accesorio de la casilla de accesorio, se puede comerciar.
const RZ9_ZR = {
  cueva: { id: 'rz9_zr_eco', lv: 120, n: L2('Anillo de Eco Profundo', 'Deep Echo Ring'), x: { crit: 3 }, c: ['#3a3a5a', '#7a7ab0', '#c8c8ff'], f: 'anillo', w: L2('cuevas', 'caves') },
  volcan: { id: 'rz9_zr_brasa', lv: 150, n: L2('Brasa Eterna', 'Eternal Ember'), x: { atk: 1.15 }, c: ['#7a1a0a', '#e85a1a', '#ffd040'], f: 'brasa', w: L2('volcán', 'volcano') },
  portal: { id: 'rz9_zr_portal', lv: 160, n: L2('Fragmento de Portal', 'Portal Shard'), x: { mpB: 300 }, c: ['#3a1a6a', '#8a4ad8', '#e0b8ff'], f: 'cristal', w: L2('portales', 'portals') },
  velo: { id: 'rz9_zr_velo', lv: 290, n: L2('Lágrima del Velo', 'Veil Tear'), x: { hpB: 1.2 }, c: ['#2a4a7a', '#6aa8e8', '#e0f4ff'], f: 'gota', w: L2('el Velo', 'the Veil') },
  sinpintar: { id: 'rz9_zr_pincel', lv: 320, n: L2('Pincel sin Pintar', 'Unpainted Brush'), x: { crit: 4 }, c: ['#8a8a98', '#e8e8f0', '#ffffff'], f: 'pincel', w: L2('la zona sin pintar', 'the unpainted zone') },
  cb: { id: 'rz9_zr_oni', lv: 430, n: L2('Máscara de Oni', 'Oni Mask'), x: { atk: 1.15 }, c: ['#7a0a14', '#d82a2a', '#ffd040'], f: 'mascara', w: L2('el Camino de los Bambúes', 'the Bamboo Path') },
  torre_inf: { id: 'rz9_zr_reloj', lv: 500, n: L2('Engranaje del Reloj', 'Clockwork Gear'), x: { def: 1.2 }, c: ['#5a4014', '#c8962e', '#fff0a0'], f: 'engranaje', w: L2('la Torre Infinita', 'the Infinite Tower') } };
const RZ9_ZRID = {};
for (const z in RZ9_ZR) { const Z = RZ9_ZR[z], o = { n: Z.n, t: 'acc', slot: 'acc', lv: Z.lv, atk: Math.round(Z.lv * 2.4 * (Z.x.atk || 1)), def: Math.round(Z.lv * 1.6 * (Z.x.def || 1)), hpB: Math.round(Z.lv * 10 * (Z.x.hpB || 1)), price: Z.lv * 200, icon: ['rz9z', z], rar: 5 };
  if (Z.x.crit) o.crit = Z.x.crit; if (Z.x.mpB) o.mpB = Z.x.mpB; o.d = L2('Drop raro de los enemigos de ', 'Rare drop from the enemies of ') + Z.w + L2(' que solo soltaban una cosa: 1 %, seguro a los 150. Se puede comerciar.', ' that only dropped one thing: 1%, guaranteed by 150. Tradeable.'); it(Z.id, o); RZ9_ZRID[Z.id] = z; }
const RZ9_ZMOB = {};
hookAfter('startGame', () => { try { for (const id in MOBS) { const D = MOBS[id]; if (RZS_NODROP.test(id) || id.startsWith('rz8_') || id.startsWith('rz9_') || !D.drops) continue;
  if (D.drops.filter(d => !String(d[0]).startsWith('rz8_es_') && !String(d[0]).startsWith('rz9_zr_')).length > 1) continue;
  const z = (D.reg || [])[0] || (D.cave ? 'cueva' : ''); const Z = RZ9_ZR[z]; if (!Z) continue; RZ9_ZMOB[id] = z; if (!D.drops.some(d => d[0] === Z.id)) D.drops.push([Z.id, 0.01]); } RZ9.zN = Object.keys(RZ9_ZMOB).length; } catch (e) { errOnce('rz9zr', e); } });
hookAfter('killMob', (r, m) => { try { const z = m && RZ9_ZMOB[m.mid]; if (!z || !G.P) return; const S = rz9P(), Z = RZ9_ZR[z], k = 'zr_' + z; S.pity[k] = (S.pity[k] | 0) + 1;
  if (S.pity[k] >= 150) { S.pity[k] = 0; giveItem(Z.id, 1); lootFx(m.x, m.y, Z.id); banner('💎 ' + Z.n, L2('¡Seguro a los 150! (pity)', 'Guaranteed at 150! (pity)')); } } catch (e) { errOnce('rz9zk', e); } });
hookAfter('giveItem', (r, id) => { try { const z = RZ9_ZRID[id], S = G.P && G.P.rz9; if (z && S && S.pity) S.pity['zr_' + z] = 0; } catch (e) { } });
function rz9IconZ(z) { const p = new Pix(16, 16), Z = RZ9_ZR[z], [d, m, l] = Z.c.map(h => C(h));
  if (Z.f === 'anillo') { for (let a = 0; a < 40; a++) { const t = a / 40 * Math.PI * 2; p.set(Math.round(8 + Math.cos(t) * 5), Math.round(9 + Math.sin(t) * 4), t > 3.4 && t < 6 ? l : m); } p.ball(8, 4, 2.2, 2, [d, m, l]); for (const r of [6.5, 7.5]) { p.set(Math.round(8 - r), 9, l); p.set(Math.round(8 + r), 9, l); } }
  else if (Z.f === 'brasa') { p.ball(8, 10, 4, 3.6, [d, m, l]); for (let i = 0; i < 4; i++) p.line(6 + i, 7, 5 + i * 2, 2 + (i & 1) * 2, i & 1 ? l : m); p.set(8, 10, C('#ffffff')); }
  else if (Z.f === 'cristal') { p.poly && p.poly([[8, 1], [13, 7], [8, 15], [3, 7]], m); p.line(8, 1, 3, 7, l); p.line(8, 1, 8, 15, l); p.line(13, 7, 8, 15, d); p.line(3, 7, 8, 15, d); p.set(6, 5, C('#ffffff')); }
  else if (Z.f === 'gota') { for (let y = 2; y <= 14; y++) { const w = y < 8 ? Math.round((y - 2) * 0.6) : Math.round(4 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 10) / 5, 2)))); for (let x = 8 - w; x <= 8 + w; x++) p.set(x, y, x === 8 - w ? d : x === 8 + w ? m : l); } p.set(7, 9, C('#ffffff')); }
  else if (Z.f === 'pincel') { p.line(3, 13, 10, 6, C('#a8743c')); p.line(4, 13, 11, 6, C('#7a4a24')); p.rect(10, 4, 2, 3, C('#b8b8c8')); for (let i = 0; i < 4; i++) p.line(11, 4, 13 + (i >> 1), 1 + (i & 1), i & 1 ? l : m); p.set(2, 14, d); p.set(5, 15, m); p.set(3, 15, l); }
  else if (Z.f === 'mascara') { p.ball(8, 9, 5.4, 5.6, [d, m, m]); p.line(3, 3, 5, 6, l); p.line(13, 3, 11, 6, l); p.rect(5, 8, 2, 1, C('#1a1220')); p.rect(10, 8, 2, 1, C('#1a1220')); p.hl(5, 12, 7, C('#fffaf0')); p.set(5, 11, C('#fffaf0')); p.set(11, 11, C('#fffaf0')); }
  else if (Z.f === 'engranaje') { for (let a = 0; a < 8; a++) { const t = a / 8 * Math.PI * 2; p.rect(Math.round(8 + Math.cos(t) * 6) - 1, Math.round(8 + Math.sin(t) * 6) - 1, 2, 2, m); } p.ball(8, 8, 5, 5, [d, m, l]); p.ball(8, 8, 2, 2, [C('#1a1220'), C('#1a1220'), d]); p.set(6, 5, C('#ffffff')); }
  return p; }
hookAround('genIcon', (next, spec) => spec && spec[0] === 'rz9z' ? rz9IconZ(spec[1]) : next(spec));

// ---------- 6) UN MUNDO MÁS VIVO: aldeanos, mercader, reputación, patrullas, guerras entre campamentos y campamentos que se mueven ----------
// Pensado para no dar lag: aldeanos y mercaderes son NPC normales (los lejanos casi no se actualizan, 6zzzzzzz_v656);
// patrullas y guerras solo existen cerca del jugador (como los campamentos), con un máximo de 4 atacantes y una guerra a la vez;
// la lógica corre 4 veces por segundo, no en cada fotograma, y los que se alejan más de 900 px se borran.
const RZ9_RIVAL = { ogro: 'cv', cv: 'esc', esc: 'ogro' };
const RZ9_MAT = { ogro: ['rz8_colmillo_ogro', 'rz8_piel_ogro'], cv: ['rz8_colmillo_verde', 'rz8_tinte_tribal'], esc: ['rz8_escama_antigua', 'rz8_veneno_verde'] };
const RZ9_RANK = [[0, L2('Desconocido', 'Stranger')], [50, L2('Amigo', 'Friend')], [150, L2('Aliado', 'Ally')], [300, L2('Hermano de la tribu', 'Tribe sibling')]];
const rz9Rep = t => Math.floor((rz9P().rep || {})[t] || 0);
const rz9Rank = t => { const r = rz9Rep(t); let k = 0; for (let i = 0; i < RZ9_RANK.length; i++) if (r >= RZ9_RANK[i][0]) k = i; return k; };
function rz9AddRep(t, v, why) { const S = rz9P(), k0 = rz9Rank(t); S.rep[t] = Math.min(999, (S.rep[t] || 0) + v); const k1 = rz9Rank(t);
  if (why) toast('🤝 ' + RZS_TRIBE[t].n + ' +' + v + ' ' + L2('reputación', 'reputation') + ' · ' + why, 'ok');
  if (k1 > k0) setTimeout(() => banner('🤝 ' + RZS_TRIBE[t].n + ': ' + RZ9_RANK[k1][1], L2('Su mercader te ofrece cosas nuevas y más baratas', 'Their merchant offers you new and cheaper things')), 600); markDirty(); }
// matar enemigos de su tribu rival te gana su amistad (poco a poco; no se pierde reputación por cazar)
hookAfter('killMob', (r, m) => { try { const t = m && m.def && m.def.tribu; if (!t || !G.P || m.rz9side) return; for (const a in RZ9_RIVAL) if (RZ9_RIVAL[a] === t) { const S = rz9P(); S.rep[a] = Math.min(999, (S.rep[a] || 0) + 0.2); } } catch (e) { } });
// aldeanos y mercader (looks de su tribu, siempre vestidos; las mujeres llevan el pecho tapado como el resto de la tribu)
const rz9Look = (k, o) => LK(Object.assign({}, HLOOKS[k] || {}, o || {}));
const RZ9_NPCL = {
  ogro: [[L2('Aldeano ogro', 'Ogre villager'), 'rz8_ogro', {}], [L2('Aldeana ogra', 'Ogre villager'), 'rz8_ogra_reina', { hat: null, crown: null }]],
  cv: [[L2('Cazador Colmillo Verde', 'Green Fang hunter'), 'rz8_cv_guerrero', {}], [L2('Recolectora Colmillo Verde', 'Green Fang gatherer'), 'rz8_cv_arquera', {}]],
  esc: [[L2('Pescador escamado', 'Scaled fisher'), 'rz8_esc_lancero', {}], [L2('Tejedora escamada', 'Scaled weaver'), 'rz8_esc_escupidor', { g: 'f', hairStyle: 'long' }]] };
const RZ9_LINES = {
  ogro: [L2('Grumak dice que los humanos son blanditos.', 'Grumak says humans are squishy.'), L2('¿Traes carne? Aquí todo se cambia por carne.', 'Bring meat? Everything here trades for meat.'), L2('Los verdes del pantano nos roban las cabras.', 'The green ones from the swamp steal our goats.')],
  cv: [L2('El tambor suena: alguien viene.', 'The drum beats: someone is coming.'), L2('Urzhak quiere las escamas de los Escamados.', 'Urzhak wants the scales of the Scaled.'), L2('Zhara caza mejor que todos nosotros juntos.', 'Zhara hunts better than all of us together.')],
  esc: [L2('Ssss… el sol calienta bien hoy.', 'Ssss… the sun is nice and warm today.'), L2('Los ogros pisan nuestros huevos. No lo olvidamos.', 'The ogres step on our eggs. We don\'t forget.'), L2('Sszara cambia de piel cada luna.', 'Sszara sheds her skin every moon.')] };
for (const t in RZ9_NPCL) { RZ9_NPCL[t].forEach(([n, k, o], j) => { NPCS['rz9_ald_' + t + j] = { n, title: RZS_TRIBE[t].n, look: rz9Look(k, o), lines: RZ9_LINES[t] }; });
  NPCS['rz9_merc_' + t] = { n: L2('Mercader de la tribu', 'Tribe merchant'), title: RZS_TRIBE[t].n, look: rz9Look(t === 'ogro' ? 'rz8_ogro_ch' : t === 'cv' ? 'rz8_cv_chaman' : 'rz8_esc_escupidor', { hat: 'straw' }),
    lines: [L2('Si eres amigo de la tribu, te vendo mejor.', 'If you\'re a friend of the tribe, I sell you better things.'), L2('Trae tributo y la tribu te recordará.', 'Bring tribute and the tribe will remember you.')] }; }
// campamentos que se mueven: cada día (UTC, igual para todos los jugadores) los campamentos de cada tribu se desplazan un poco
const RZ9_SHIFT = [[0, 0], [6, -4], [-5, 5]], RZ9_BASE = {};
hookBefore('makeCamps', () => { try { const day = Math.floor(Date.now() / 864e5); let i = 0; for (const t in RZS_TRIBE) { const T = RZS_TRIBE[t]; if (!RZ9_BASE[t]) RZ9_BASE[t] = T.camps.map(c => c.slice()); const o = RZ9_SHIFT[(day + i++) % 3]; T.camps = RZ9_BASE[t].map(([x, y]) => [x + o[0], y + o[1]]); } RZ9.day = day; } catch (e) { errOnce('rz9shift', e); } });
hookAfter('makeCamps', (r, W) => { try { RZ9.pat = [];
  for (const t in RZS_TRIBE) { const spots = (RZS.spots || []).filter(s => s.t === t && !s.boss); if (!spots.length) continue;
    spots.forEach((s, j) => { const [x, y] = freeTileNear(W, s.x - 2, s.y + 3); W.npcDefs.push({ id: 'rz9_ald_' + t + (j & 1), x, y, wander: 3 });
      if (j === 0) { const [mx, my] = freeTileNear(W, s.x + 3, s.y + 3); W.npcDefs.push({ id: 'rz9_merc_' + t, x: mx, y: my, face: 'down' }); } });
    // patrulla: recorre los campamentos de su tribu; de noche va más gente
    if (spots.length > 1) { const route = spots.map(s => [s.x * 16 + 8, s.y * 16 + 8]), lens = route.map((a, i) => Math.hypot(route[(i + 1) % route.length][0] - a[0], route[(i + 1) % route.length][1] - a[1])), tot = lens.reduce((a, b) => a + b, 0);
      const mob = RZS_CAMP_MOBS[t][0], M = MOBS[mob], c = { x: spots[0].x, y: spots[0].y, mob, lv: Math.round((M.lv[0] + M.lv[1]) / 2), n: 2, r: 2, alive: [], dead: [], L: W.lvl[W.I(spots[0].x, spots[0].y)], noElite: 1, rz8: t, rz9pat: { route, lens, tot } };
      W.camps.push(c); RZ9.pat.push(c); } }
  } catch (e) { errOnce('rz9camps', e); } });
const RZ9_PSPD = 14; // px/s de la patrulla
function rz9PatPos(c) { const R = c.rz9pat; let d = (Date.now() / 1000 * RZ9_PSPD) % R.tot, i = 0; while (d > R.lens[i]) { d -= R.lens[i]; i++; } const a = R.route[i], b = R.route[(i + 1) % R.route.length], k = R.lens[i] ? d / R.lens[i] : 0; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
function rz9PatTick() { const W = G.world; if (!W || !RZ9.pat) return; const night = typeof isNight === 'function' && isNight();
  for (const c of RZ9.pat) { const [px, py] = rz9PatPos(c), tx = Math.floor(px / 16), ty = Math.floor(py / 16); c.n = night ? 4 : 2; if (!blockedFor(W, tx, ty, c.L)) { c.x = tx; c.y = ty; }
    c.alive.forEach((m, j) => { if (m.remove || m.dying) return; m.home = { x: px, y: py }; m.rz9pat = 1; if (m.state === 'idle') m.wt = { x: px + (j - 1) * 14, y: py + (j & 1) * 10 }; }); } }
hookAfter('spawnMob', (e, mid, lv, x, y, L, camp) => { try { if (camp && camp.rz9pat && e) { e.rz9pat = 1; if (isNight()) e.aggroR = Math.max(e.aggroR || 90, 120); } } catch (er) { } });
// guerra entre campamentos: una partida de la tribu rival ataca un campamento cerca de ti; tú decides a quién ayudar
const RZ9_W = { acc: 0, wacc: 0, war: null, next: 0, spotCd: {} };
function rz9WarStart(s) { const P = G.P, W = G.world, def = s.t, att = Object.keys(RZ9_RIVAL).find(a => RZ9_RIVAL[a] === def) || RZ9_RIVAL[def];
  const camps = W.camps.filter(c => c.rz8 === def && !c.rz9pat && Math.abs(c.x - s.x) <= 3 && Math.abs(c.y - s.y) <= 3), defs = [].concat(...camps.map(c => c.alive.filter(m => !m.dying && !m.remove)));
  if (defs.length < 2) return false; const lv = camps[0].lv, n = isNight() ? 4 : 3, list = RZS_CAMP_MOBS[att], ang = Math.random() * Math.PI * 2, A = [];
  for (let i = 0; i < n; i++) { let tx = Math.round(s.x + Math.cos(ang) * 7 + (i - 1)), ty = Math.round(s.y + Math.sin(ang) * 7 + (i & 1)); if (blockedFor(W, tx, ty, camps[0].L)) { tx = s.x + (i - 1); ty = s.y + 3; }
    const m = spawnMob(list[i % list.length], lv, tx * 16 + 8, ty * 16 + 8, camps[0].L, null); if (!m) continue; m.home = { x: s.x * 16 + 8, y: s.y * 16 + 8 }; m.rz9side = 'att'; m.aggroR = 40; m.noXpMul = 1; A.push(m); }
  for (const m of defs) { m.rz9side = 'def'; m.rz9ag = m.aggroR; m.aggroR = 40; }
  RZ9_W.war = { s, def, att, A, camps, t0: G.t, pk: { att: 0, def: 0 } }; RZ9_W.spotCd[s.x + ',' + s.y] = G.t + 600;
  if (A[0]) { A[0].chat = RZ9_SHOUT[att]; A[0].chatT = G.t; } if (defs[0]) { defs[0].chat = RZ9_SHOUT[def]; defs[0].chatT = G.t + 1.5; }
  banner('⚔ ' + L2('Guerra de tribus', 'Tribe war'), RZS_TRIBE[att].n + L2(' ataca un campamento de ', ' attacks a camp of ') + RZS_TRIBE[def].n + L2('. Ayuda al bando que quieras.', '. Help whichever side you want.')); sfx('horn'); return true; }
const RZ9_SHOUT = { ogro: L2('¡Aplastad a los intrusos!', 'Crush the intruders!'), cv: L2('¡Por Urzhak! ¡Al ataque!', 'For Urzhak! Attack!'), esc: L2('Ssss… ¡morded!', 'Ssss… bite!') };
function rz9WarEnd(win, why) { const w = RZ9_W.war; if (!w) return; RZ9_W.war = null; RZ9_W.next = G.t + 240;
  for (const m of w.A) if (!m.dying && !m.remove) { if (win === 'def' || why) { m.remove = true; burst(m.x, m.y - 10, 6, { sp: 40, up: 20, g: 80, life: 0.5, c: ['#d8c8a0', '#8a7a5a'] }); } m.rz9side = null; }
  for (const c of w.camps) for (const m of c.alive) if (m.rz9side) { m.rz9side = null; m.aggroR = m.rz9ag || m.aggroR; }
  if (why) return; const t = win === 'def' ? w.def : w.att, helped = win === 'def' ? w.pk.att : w.pk.def;
  if (!helped) { toast(L2('La guerra terminó sin tu ayuda', 'The war ended without your help'), 'info'); return; }
  const P = G.P, g = Math.round(w.camps[0].lv * 60); P.gold += g; giveItem(RZ9_MAT[t][0], 3); rz9AddRep(t, 10, L2('ganaste la guerra con ellos', 'you won the war with them'));
  banner('🏆 ' + L2('¡Victoria de ', 'Victory for ') + RZS_TRIBE[t].n + '!', '+' + fmt(g) + L2(' de oro, 3 ', ' gold, 3 ') + ITEMS[RZ9_MAT[t][0]].n + L2(' y +10 de reputación', ' and +10 reputation')); uiDirty.hud = true; markDirty(); }
hookAfter('killMob', (r, m) => { try { const w = RZ9_W.war; if (w && m && m.rz9side && w.pk[m.rz9side] !== undefined) w.pk[m.rz9side]++; } catch (e) { } });
function rz9WarTick() { const P = G.P, W = G.world; if (!P || !W || P.map !== 'world' || G.map !== W || (typeof syncActive === 'function' && syncActive())) { if (RZ9_W.war) rz9WarEnd(null, 'away'); return; }
  const w = RZ9_W.war;
  if (w) { const A = w.A.filter(m => !m.dying && !m.remove && m.hp > 0), D = [].concat(...w.camps.map(c => c.alive.filter(m => !m.dying && !m.remove && m.hp > 0)));
    if (dist2(P.x, P.y, w.s.x * 16, w.s.y * 16) > 900 * 900) return rz9WarEnd(null, 'away');
    if (!A.length) return rz9WarEnd('def'); if (!D.length) { for (const m of A) { m.chat = L2('¡El campamento es nuestro!', 'The camp is ours!'); m.chatT = G.t; } setTimeout(() => { for (const m of A) if (!m.dying) m.remove = true; }, 3000); return rz9WarEnd('att'); }
    if (G.t - w.t0 > 120) { toast(L2('Los atacantes se retiran', 'The attackers retreat'), 'info'); return rz9WarEnd(null, 'time'); } return; }
  if (G.t < RZ9_W.next || Math.random() > 0.04) return; const px = P.x / 16, py = P.y / 16;
  const s = (RZS.spots || []).find(s => !s.boss && Math.abs(s.x - px) + Math.abs(s.y - py) < 18 && Math.abs(s.x - px) + Math.abs(s.y - py) > 5 && G.t > (RZ9_W.spotCd[s.x + ',' + s.y] || 0));
  if (s && !rz9WarStart(s)) RZ9_W.next = G.t + 20; }
// pelea entre enemigos: cada bando busca al más cercano del otro; nadie baja del 20 % de vida por culpa del otro bando (el remate es tuyo)
hookBefore('updateMob', (m, dt) => { const w = RZ9_W.war; if (!w || !m.rz9side || m.dying || m.boss || m.state === 'chase' || m.stun > 0 || m.freeze > 0 || m.map !== G.map.id) return;
  if (!m.rz9tg || m.rz9tg.dying || m.rz9tg.remove || G.t > (m.rz9tgT || 0)) { m.rz9tgT = G.t + 1; let best = null, bd = 260 * 260; const pool = m.rz9side === 'att' ? [].concat(...w.camps.map(c => c.alive)) : w.A;
    for (const o of pool) { if (o.dying || o.remove) continue; const d = dist2(o.x, o.y, m.x, m.y); if (d < bd) { bd = d; best = o; } } m.rz9tg = best; }
  const tg = m.rz9tg; if (!tg) return; const P = G.P;
  for (const k of ['slow', 'root', 'mark']) if (m[k] > 0) m[k] -= dt; if (m.flash > 0) m.flash -= dt; m.cd -= dt;
  if (!P.dead && dist2(m.x, m.y, P.x, P.y) < 40 * 40 && P.L === m.L) { m.state = 'chase'; return; }
  const dx = tg.x - m.x, dy = tg.y - m.y, L = Math.hypot(dx, dy);
  if (L > 22) { const sp = m.spd * (m.slow > 0 ? 0.5 : 1) * (m.root > 0 ? 0 : 1); mobFace(m, dx, dy); moveEnt(G.map, m, dx / L * sp * dt, dy / L * sp * dt); setAnim(m, 'walk', true); stepAnim(m, dt, 8); }
  else { mobFace(m, dx, dy); if (m.cd <= 0) { m.cd = 1.1 + Math.random() * 0.6; setAnim(m, 'atk'); const dmg = Math.max(1, Math.round(tg.maxhp * 0.05)), floor = Math.round(tg.maxhp * 0.2);
      if (tg.hp > floor) { tg.hp = Math.max(floor, tg.hp - dmg); tg.flash = 0.12; floatText(tg.x, tg.y - (tg.hgt || 30), dmg, '#ffb080'); burst(tg.x, tg.y - 12, 3, { sp: 50, up: 20, g: 100, life: 0.3, c: ['#ffe8c0', '#ffffff'] }); } }
    stepAnim(m, dt, 8); if (m.anim !== 'atk') setAnim(m, 'idle', true); }
  return HOOK_SKIP; });
// mercader de la tribu: lo que vende depende de tu reputación; el tributo te da reputación
function rz9MercStock(t) { const k = rz9Rank(t), L = [];
  for (const id of RZ9_MAT[t]) L.push([id, 0, Math.round(ITEMS[id].price * 6)]);
  const sec = RZ9_SEC_BY[t]; L.push([sec[0], 1, ITEMS[sec[0]].lv * 2500]); L.push([sec[1], 2, ITEMS[sec[1]].lv * 2500]); L.push(['rz8_collar_' + t, 3, ITEMS['rz8_collar_' + t].lv * 4000]);
  const off = [0, 5, 10, 15][k]; return L.map(([id, need, pr]) => ({ id, need, ok: k >= need, pr: Math.round(pr * (100 - off) / 100) })); }
function rz9MercOpen(t) { const P = G.P, k = rz9Rank(t), r = rz9Rep(t), nx = RZ9_RANK[k + 1];
  openModal(`<div class="frame"><h3>${RZS_TRIBE[t].e} ${esc(RZS_TRIBE[t].n)}</h3><p class="hint">${L2('Reputación', 'Reputation')}: <b>${r}</b> · ${esc(RZ9_RANK[k][1])}${nx ? ' · ' + L2('siguiente', 'next') + ': ' + esc(nx[1]) + ' (' + nx[0] + ')' : ''}. ${L2('Sube ganando guerras con ellos, cazando a su tribu rival o con tributo.', 'Raise it by winning wars with them, hunting their rival tribe or with tribute.')}</p>
    <div class="slist">${rz9MercStock(t).map(o => `<div class="srow">${iconHTML(ITEMS[o.id].icon, 24)}<div class="sn"><b style="color:${RARC[ITEMS[o.id].rar || 0]}">${esc(ITEMS[o.id].n)}</b><small>${o.ok ? '' : L2('Necesitas ser ', 'You need to be ') + esc(RZ9_RANK[o.need][1])}</small></div><button class="btn sm gold" data-rz9b="${o.id}" ${o.ok && P.gold >= o.pr ? '' : 'disabled'}>${iconHTML(['coin'], 12)} ${fmt(o.pr)}</button></div>`).join('')}</div>
    <div class="row"><button class="btn" id="rz9mt" ${countItem(RZ9_MAT[t][0]) >= 10 ? '' : 'disabled'}>${L2('Dar tributo', 'Give tribute')} (10 ${esc(ITEMS[RZ9_MAT[t][0]].n)} → +5)</button><button class="btn" id="rz9mc">${L2('Cerrar', 'Close')}</button></div></div>`);
  $('#rz9mc').onclick = closeModal; $('#rz9mt').onclick = () => { if (countItem(RZ9_MAT[t][0]) < 10) return; takeItem(RZ9_MAT[t][0], 10); rz9AddRep(t, 5, L2('tributo', 'tribute')); rz9MercOpen(t); };
  $$('#modal [data-rz9b]').forEach(b => b.onclick = () => { const o = rz9MercStock(t).find(o => o.id === b.dataset.rz9b); if (!o || !o.ok || P.gold < o.pr) return; P.gold -= o.pr; giveItem(o.id, 1); sfx('coin'); uiDirty.hud = true; markDirty(); rz9MercOpen(t); }); }
DLG_HOOKS.push((npc, opts) => { const m = /^rz9_merc_(ogro|cv|esc)$/.exec(npc.id); if (!m) return; const t = m[1];
  opts.unshift({ label: L2('Comerciar', 'Trade') + ' · ' + RZ9_RANK[rz9Rank(t)][1], icon: ['coin'], fn: () => { closeDialog(); rz9MercOpen(t); } }); });
V33_TICKS.push(dt => { try { RZ9_W.acc += dt || 0; if (RZ9_W.acc < 0.25) return; RZ9_W.acc = 0; if (!G.P || !G.world || G.P.map !== 'world') return; rz9PatTick(); RZ9_W.wacc = (RZ9_W.wacc | 0) + 1; if (RZ9_W.wacc >= 4) { RZ9_W.wacc = 0; rz9WarTick(); } } catch (e) { errOnce('rz9world', e); } });

// ---------- 8.02 · sección «Tribus» en el mapa del mundo ----------
// Sergio: «en el mapa salga nueva sección tribus». En el mapa del mundo se marcan los campamentos de cada tribu (donde
// están HOY, porque se mueven cada día), la guarida de su realeza con una corona, la patrulla y la guerra en curso; y en
// la columna de la derecha sale la sección Tribus con nivel, región, realeza, reputación y la ira de la Reina Slime.
let RZ9_MAPT = true; try { RZ9_MAPT = localStorage.getItem('thebound.rz9mapt') !== '0'; } catch (e) { }
function rz9MapGroups(t) { const W = G.world, out = []; if (!W || !W.camps) return out;
  for (const c of W.camps) { if (c.rz8 !== t || c.rz9pat) continue; if (!out.some(o => Math.abs(o.x - c.x) <= 4 && Math.abs(o.y - c.y) <= 4)) out.push({ x: c.x, y: c.y }); } return out; }
function rz9MapCrown(x, X, Y, col) { x.fillStyle = '#ffd23a'; x.strokeStyle = '#2a1a08'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(X - 6, Y + 3); x.lineTo(X - 6, Y - 3); x.lineTo(X - 3, Y); x.lineTo(X, Y - 5); x.lineTo(X + 3, Y); x.lineTo(X + 6, Y - 3); x.lineTo(X + 6, Y + 3); x.closePath(); x.fill(); x.stroke(); x.fillStyle = col; x.fillRect(X - 1, Y, 2, 2); }
function rz9MapDraw(x, sc) { const W = G.world;
  for (const t of Object.keys(RZS_TRIBE)) { const T = RZS_TRIBE[t];
    for (const g of rz9MapGroups(t)) { const X = g.x * sc, Y = g.y * sc; x.fillStyle = T.c; x.strokeStyle = '#120a06'; x.lineWidth = 2; x.beginPath(); x.moveTo(X, Y - 8); x.lineTo(X + 8, Y + 5); x.lineTo(X - 8, Y + 5); x.closePath(); x.stroke(); x.fill(); x.fillStyle = '#1a0e08'; x.fillRect(X - 1, Y - 1, 3, 6); }
    for (const b of (W.bosses || [])) if (RZS_BOSS_OF[t].includes(b.id)) rz9MapCrown(x, b.x * sc, b.y * sc - 2, T.c);
    for (const c of W.camps) if (c.rz8 === t && c.rz9pat) { x.fillStyle = T.c; x.strokeStyle = '#fff6d8'; x.lineWidth = 1.5; x.beginPath(); x.arc(c.x * sc, c.y * sc, 3, 0, 7); x.fill(); x.stroke(); } }
  const w = RZ9_W.war; if (w && w.s) { const X = w.s.x * sc, Y = w.s.y * sc, r = 9 + Math.sin(G.t * 5) * 2; x.strokeStyle = '#ff3a2a'; x.lineWidth = 3; x.beginPath(); x.arc(X, Y, r, 0, 7); x.stroke(); x.fillStyle = '#ffe8c0'; x.font = 'bold 12px monospace'; x.textAlign = 'center'; x.fillText('⚔', X, Y - r - 3); } }
function rz9MapHTML() { const P = G.P, S = rz8P(), w = RZ9_W.war;
  const rows = Object.keys(RZS_TRIBE).map(t => { const T = RZS_TRIBE[t], R = REGIONS.find(r => r.k === T.reg), roy = RZS_BOSS_OF[t].map(id => (RZS_BOSSES[id] || BOSSES[id] || { n: id }).n).join(' · '), k = rz9Rank(t), war = w && (w.def === t || w.att === t);
    return `<div class="mreg rz9mt"><b><i style="display:inline-block;width:.7em;height:.7em;background:${T.c};border:1px solid #000;margin-right:.3em"></i>${T.e} ${esc(T.n)}</b><small>Nv. ${T.lv[0]}–${T.lv[1]} · ${esc(R ? R.n : T.reg)} · ${rz9MapGroups(t).length} ${L2('campamentos', 'camps')}</small><small>👑 ${esc(roy)}</small><small>${L2('Reputación', 'Reputation')}: ${rz9Rep(t)} · ${esc(RZ9_RANK[k][1])}${war ? ' · <b style="color:#ff7a6a">⚔ ' + (w.def === t ? L2('le atacan', 'under attack') : L2('está atacando', 'attacking')) + '</b>' : ''}</small></div>`; }).join('');
  const q = `<div class="mreg rz9mt"><b>👑 ${esc((RZS_BOSSES.rz8_reina_slime || { n: 'Reina Slime' }).n)}</b><small>Nv. 400 · ${L2('aparece donde matas slimes (mundo y cuevas)', 'appears where you kill slimes (world and caves)')}</small><small>${L2('Ira', 'Wrath')}: ${Math.min(S.ira | 0, RZS_IRA)} / ${RZS_IRA}${P.lv < RZS_REINA_LV ? ' · ' + L2('desde nivel ', 'from level ') + RZS_REINA_LV : ''}</small></div>`;
  return `<h3 class="rz9mh" style="display:flex;justify-content:space-between;align-items:center">${L2('Tribus', 'Tribes')}<button class="btn sm" id="rz9mtg">${RZ9_MAPT ? L2('Ocultar', 'Hide') : L2('Mostrar', 'Show')}</button></h3>${RZ9_MAPT ? rows + q + `<p class="hint" style="margin:.2em 0">▲ ${L2('campamento (cambian de sitio cada día)', 'camp (they move every day)')} · 👑 ${L2('realeza', 'royals')} · ● ${L2('patrulla', 'patrol')} · ⚔ ${L2('guerra', 'war')}</p>` : ''}`; }
hookAfter('renderMap', (r, B) => { try { const C = qolMapCur(), cvs = $('#wm'); if (!C || C.id !== 'world' || !cvs || !cvs.width || !G.P) return;
    if (RZ9_MAPT) rz9MapDraw(cvs.getContext('2d'), cvs.width / C.M.w);
    const host = (B && B.querySelector ? B : document).querySelector('.mapregs'); if (!host) return; host.querySelectorAll('.rz9mh,.rz9mt,.rz9mp').forEach(e => e.remove());
    const box = document.createElement('div'); box.className = 'rz9mp'; box.innerHTML = rz9MapHTML(); const h = [...host.querySelectorAll('h3')].find(e => /Regiones|Regions/.test(e.textContent)); host.insertBefore(box, h || host.firstChild);
    const tg = box.querySelector('#rz9mtg'); if (tg) tg.onclick = () => { RZ9_MAPT = !RZ9_MAPT; try { localStorage.setItem('thebound.rz9mapt', RZ9_MAPT ? '1' : '0'); } catch (e) { } sfx('ui'); renderMap(B); };
  } catch (e) { errOnce('rz9map', e); } });
