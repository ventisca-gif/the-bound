// ============================================================
// 8.51 (solo APK de amigos) · MAESTRÍA, PASIVAS QUE FALTABAN Y REVIVIR EN BELLWOOD. Ventisca: «agrega maestría para cada uno hasta el 100… unas
// 5 horas de juego para llegar al max, mejora algo el daño… y algo la vida sin hacerlo tan op… agrega pasivas a las formas que falta… si muere que
// salga otra vez en bellwood».
// P.tmM[forma] = experiencia acumulada (0 … TMX_MAX). Se gana luchando transformado: 1 por segundo de combate y un extra por enemigo, con tope,
// así que limpiar enemigos débiles no acelera nada. En duelo la maestría no cuenta.
// ============================================================
SAVEKEYS.push('tmM');
const TMX_MAX = 28770, TMX_DMG = 0.0015, TMX_HP = 0.001;   // ~1,6 por segundo de lucha → 5 h; al 100: +15 % de daño y +10 % de vida
const tmxNec = n => 60 * n + 2.3 * n * (n - 1);   // experiencia total para llegar al nivel n (100 → 28.770)
const tmxXp = (P, k) => { const v = P && P.tmM && typeof P.tmM === 'object' ? +P.tmM[k] : 0; return v > 0 ? Math.min(TMX_MAX, v) : 0; };
function tmxNv(P, k) { const x = tmxXp(P, k); if (x < 60) return 0; let a = 0, b = 100; while (a < b) { const m = (a + b + 1) >> 1; if (tmxNec(m) <= x) a = m; else b = m - 1; } return a; }
function tmxInfo(P, k) { const n = tmxNv(P, k), a = tmxNec(n), b = tmxNec(n + 1); return { n, u: n >= 100 ? 1 : (tmxXp(P, k) - a) / (b - a), dmg: n * TMX_DMG * 100, hp: n * TMX_HP * 100 }; }
const tmxPc = v => (Math.round(v * 10) / 10).toLocaleString(L2('es', 'en'), { maximumFractionDigits: 1 });
let tmxCubo = 0;   // extra de este segundo (tope)
function tmxGana(P, v) { const k = tmFormId(P); if (!(v > 0) || !tmActive(P) || tmxXp(P, k) >= TMX_MAX) return; const n0 = tmxNv(P, k); if (!P.tmM || typeof P.tmM !== 'object') P.tmM = {}; P.tmM[k] = Math.round(Math.min(TMX_MAX, tmxXp(P, k) + v) * 10) / 10; const n = tmxNv(P, k); if (n <= n0) return;
  const hp = P.hp / Math.max(1, P.S.maxhp); calcStats(P); P.hp = Math.max(1, Math.round(P.S.maxhp * hp)); markDirty(); uiDirty.hud = true; const F = TM_FORMS[k], gran = n % 10 === 0 || n === 1; floatText(P.x, P.y - (P.hgt || 36) - 8, L2('Maestría', 'Mastery') + ' ' + n, F.gem[1], gran);
  if (!gran) return; sfx('level'); burst(P.x, P.y - 14, 26, { sp: 70, up: 60, g: 10, life: 0.8, c: [...F.gem, '#ffffff'] }); toast('\u2B50 ' + tmFormName(k) + ' · ' + L2('Maestría', 'Mastery') + ' ' + n + ': +' + tmxPc(n * TMX_DMG * 100) + ' % ' + L2('de daño', 'damage') + ', +' + tmxPc(n * TMX_HP * 100) + ' % ' + L2('de vida', 'health'), 'quest', 5); }
hookAfter('killMob', (_, m) => { const P = G.P; if (!P || !m || m.map !== P.map || !tmActive(P)) return; if (m.boss) tmxGana(P, m.lv < P.lv - 60 ? 8 : 40); else tmxCubo = Math.min(6, tmxCubo + (m.lv < P.lv - 60 ? 1 : m.elite ? 6 : 3)); });
let tmxT = 0; hookAfter('updatePlayer', (_, dt) => { if (!(dt > 0) || (tmxT += dt) < 1) return; tmxT = 0; const P = G.P; if (!P || P.dead || !tmActive(P)) return; const x = Math.min(1.5, tmxCubo); tmxCubo -= x; const lucha = P.target && !P.target.remove && G.t - (P.target.lastHit ?? -99) < 4; tmxGana(P, (lucha ? 1 : 0) + x); });
hookAround('tmDamage', (next, P, ...a) => next(P, ...a) * (1 + tmxNv(P, tmFormId(P)) * TMX_DMG));
hookAround('tmPvpMul', (next, f, lv) => next(f, lv) / (1 + (G.P ? tmxNv(G.P, f) : 0) * TMX_DMG));   // en duelo no cuenta
hookAfter('calcStats', (S, P) => { if (!S || !tmActive(P)) return; const n = tmxNv(P, tmFormId(P)); if (n) S.maxhp = Math.round(S.maxhp * (1 + n * TMX_HP)); });

// ---------- pasivas de las siete formas que no tenían ----------
Object.assign(TM_FORMS.pequena, { pas: [['Mente brillante', 'Brilliant mind'], ['es tan pequeña que esquiva un 10 % de los golpes, y cada enemigo que vence le quita 1 segundo a sus recargas.', 'it is so small that it dodges 10% of hits, and every enemy it defeats takes 1 second off its cooldowns.']] });
Object.assign(TM_FORMS.insecto, { pas: [['Veneno volador', 'Flying venom'], ['vuela: el suelo no la frena. Sus golpes envenenan, y hace +12 % a los envenenados.', 'it flies: the ground does not slow it. Its hits poison, and it deals +12% to poisoned enemies.']] });
Object.assign(TM_FORMS.cefiro, { pas: [['Inercia', 'Momentum'], ['correr acumula impulso: su siguiente golpe hace hasta un 25 % más de daño.', 'running builds momentum: its next hit deals up to 25% more damage.']] });
Object.assign(TM_FORMS.ascua, { pas: [['Brasa viva', 'Living ember'], ['el fuego no le quema. Hace +12 % a los enemigos que arden, y sus golpes ⚔ los prenden.', 'fire does not burn it. Deals +12% to burning enemies, and its ⚔ hits set them on fire.']] });
Object.assign(TM_FORMS.prisma, { pas: [['Refracción', 'Refraction'], ['cada cuatro golpes que recibe, el cristal estalla en esquirlas que dañan a los de alrededor.', 'every four hits it takes, the crystal bursts into shards that hurt everyone around.']] });
Object.assign(TM_FORMS.coloso, { pas: [['Cuatro puños', 'Four fists'], ['cada cuarto golpe ⚔ hace temblar el suelo: daña y aturde a los de alrededor. Nada lo frena.', 'every fourth ⚔ hit shakes the ground: it hurts and stuns everyone around. Nothing slows it.']] });
Object.assign(TM_FORMS.astral, { pas: [['Órbita', 'Orbit'], ['mientras lucha, cada 4 segundos cae una estrella sobre el enemigo más cercano.', 'while fighting, every 4 seconds a star falls on the nearest enemy.']] });
hookAfter('calcStats', (S, P) => { if (S && tmActive(P) && tmFormId(P) === 'pequena') S.dodge = Math.min(60, (S.dodge || 0) + 10); });
hookAfter('killMob', (_, m) => { const P = G.P; if (!P || !m || m.map !== P.map || !tmpForma('pequena')) return; for (const k in P.cds) if (k.slice(0, 10) === 'tm_pequena' && P.cds[k] > 0) P.cds[k] = Math.max(0, P.cds[k] - 1); });
let tmxImp = 0;   // Céfiro: 0 … 1
hookAround('hitMob', (next, m, base, src, ...a) => { const P = G.P; if (!m || !(base > 0) || !tmActive(P) || (src && src.tmx)) return next(m, base, src, ...a); const f = tmFormId(P);
  if (f === 'insecto') { if (m.poison > 0) base *= 1.12; const r = next(m, base, src, ...a); if (!m.dying && !(m.poison > 1.5)) { m.poison = 3; m.poisonD = Math.max(m.poisonD || 0, Math.round(P.S.atk * 0.08)); } return r; }
  if (f === 'ascua') { if (m.burn > 0) base *= 1.12; } else if (f === 'cefiro' && tmxImp > 0.05) { base *= 1 + 0.25 * tmxImp; if (!P._tmImpT) { P._tmImpT = 1; delayAct(0.45, () => { tmxImp = 0; P._tmImpT = 0; }); } }
  return next(m, base, src, ...a); });
// ⚔ de Ascua y del Coloso: se cuenta el golpe cuando de verdad sale (la recarga sube)
hookAround('tmAttack', (next, P, i, ...a) => { const f = i < 0 && tmActive(P) ? tmFormId(P) : '', cd = P.atkCd || 0, r = next(P, i, ...a); if ((f !== 'ascua' && f !== 'coloso') || !(P.atkCd > cd)) return r; const map = G.map, vale = () => G.P === P && G.map === map && !P.dead && tmpForma(f);
  if (f === 'ascua') { delayAct(0.16, () => { if (!vale()) return; const [dx, dy] = DIRV[P.dir]; for (const m of G.ents) if (m.type === 'mob' && !m.dying && m.map === map.id && G.t - (m.lastHit ?? -9) < 0.14 && Math.hypot(m.x - P.x - dx * 20, m.y - P.y - dy * 16) < 46) { m.burn = Math.max(m.burn || 0, 2.5); m.burnD = Math.max(m.burnD || 0, Math.round(P.S.atk * 0.08)); } }); return r; }
  P._tmPu = ((P._tmPu || 0) + 1) % 4; if (!P._tmPu) delayAct(0.18, () => { if (!vale()) return; const [dx, dy] = DIRV[P.dir], x = P.x + dx * 20, y = P.y + dy * 16; hitCircle(x, y, 50, tmDamage(P, TM_FORMS.coloso.punch * 0.55, false), { stun: 0.4, tmx: 1 }); tmxGrieta(x, y); G.shake = Math.max(G.shake || 0, 4); sfx('boom'); }); return r; });
hookAfter('updatePlayer', (_, dt) => { const P = G.P; if (!(dt > 0) || !P || P.cls !== 'transmutador' || !tmActive(P) || P.dead) return; const f = tmFormId(P);
  if (f === 'cefiro') { const d = Math.hypot(P.x - (P._tmIx ?? P.x), P.y - (P._tmIy ?? P.y)); P._tmIx = P.x; P._tmIy = P.y; if (d < 24) tmxImp = clamp(tmxImp + (d > 0.4 ? dt / 1.6 : -dt / 2.5), 0, 1); }
  else if (f === 'insecto') { if (P.slowT > 0) P.slowT = 0; } else if (f === 'ascua') { if (P.burn > 0) P.burn = 0; }
  else if (f === 'coloso') { if (P.slowT > 0) P.slowT = 0; }
  else if (f === 'astral') { P._tmOr = (P._tmOr || 0) + dt; if (P._tmOr < 4 || G.t - (P.combatT ?? -99) > 4) return; const m = nearestMob(P.x, P.y, 150); if (!m) return; P._tmOr = 0; const x = m.x, y = m.y, map = G.map; addFx({ type: 'tmmeteor', x, y, dur: 0.34, s: 1.2, pal: ['#5a4cc0', '#8a7ee6', '#fff6c0', '#ffffff'] }); delayAct(0.34, () => { if (G.P !== P || G.map !== map || P.dead || !tmpForma('astral')) return; hitCircle(x, y, 26, tmDamage(P, 0.8, true), { stun: 0.3, tmx: 1 }); addFx({ type: 'tmsupernova', x, y, r: 24, dur: 0.4, small: 1 }); }); } });
// Prisma: se cuenta el golpe solo si de verdad quitó vida o escudo
hookAround('hurtPlayer', (next, base, src, ...a) => { const P = G.P; if (!P || !tmpForma('prisma') || P.dead) return next(base, src, ...a); const v = P.hp + (P.shield || 0), r = next(base, src, ...a); if (P.dead || P.hp + (P.shield || 0) >= v || (src && src.pvp)) return r; P._tmRf = ((P._tmRf || 0) + 1) % 4; if (P._tmRf) return r;
  hitCircle(P.x, P.y, 58, tmDamage(P, 1, true), { kb: 24, slow: 1.5, tmx: 1 }); for (let i = 0; i < 6; i++) { const z = i / 6 * 6.283; tmjFx('prisma', 'rompe', P.x + Math.cos(z) * 30, P.y - 12 + Math.sin(z) * 22, 0.34); } G.shake = Math.max(G.shake || 0, 3); sfx('hit'); return r; });
// grieta del Coloso: dibujada una vez a 2× en un lienzo, tres pasos
let TMX_GR = null;
function tmxGrieta(x, y) { if (!TMX_GR) TMX_GR = [0.55, 0.9, 1].map((z, f) => { const c = mkCanvas(208, 120), g = c.getContext('2d'); g.translate(104, 62);
    const linea = (w, col, o) => { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + tmHash(i, 3) * 0.3, L = (58 + tmHash(i, 5) * 38) * z; g.moveTo(Math.cos(a) * 10, Math.sin(a) * 6 + o); g.lineTo(Math.cos(a + 0.16) * L * 0.5, Math.sin(a + 0.16) * L * 0.28 + o); g.lineTo(Math.cos(a - 0.05) * L, Math.sin(a - 0.05) * L * 0.54 + o); } g.stroke(); };
    linea(7, '#24100c', 0); linea(4, '#5a2a1c', 0); linea(2, f < 2 ? '#ffb45a' : '#a8623c', 0);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + 0.2, R = 70 * z, h = [10, 26, 14][f] * (0.6 + tmHash(i, 9) * 0.7), s = 5 + tmHash(i, 7) * 6, X = Math.cos(a) * R, Y = Math.sin(a) * R * 0.52 - h; g.fillStyle = '#24100c'; g.fillRect(Math.round(X - s / 2 - 1), Math.round(Y - s / 2 - 1), Math.round(s) + 2, Math.round(s) + 2); g.fillStyle = '#8a5a3c'; g.fillRect(Math.round(X - s / 2), Math.round(Y - s / 2), Math.round(s), Math.round(s)); g.fillStyle = '#d49a6a'; g.fillRect(Math.round(X - s / 2), Math.round(Y - s / 2), Math.round(s), 2); }
    return c; });
  addFx({ type: 'custom', x, y, dur: 0.5, ground: 1, draw: (q, sx, sy, k) => { ctx.globalAlpha = k < 0.6 ? 1 : (1 - k) / 0.4; ctx.drawImage(TMX_GR[k < 0.16 ? 0 : k < 0.36 ? 1 : 2], sx - 52, sy - 31, 104, 60); ctx.globalAlpha = 1; } }); }

// ---------- al morir vuelve a Bellwood (nunca al Velo ni al Más Allá) ----------
const tmxBell = P => !!P && P.cls === 'transmutador' && P.gm !== 'sv' && !P.pdDead && typeof bwMake === 'function' && P.tmIni !== 1;
hookBefore('revive', () => { const P = G.P; if (!tmxBell(P)) return; const loss = Math.floor(P.xp * 0.1); P.dead = false; P.xp -= loss; P.hp = Math.round(P.S.maxhp * 0.6); P.mp = Math.round(P.S.maxmp * 0.6); P.poison = P.burn = 0; setAnim(P, 'idle');
  transition(() => { const M = bwMake(), W = G.world; if (P.map === 'world' || !P.retX) { P.retX = SA.term.door * 16 + 8; P.retY = (SA.term.y + SA.term.h + 1) * 16 + 8; } P.inside = BWM; setMap(M, M.spawn.x, M.spawn.y, 'down'); if (loss) toast(L2('Has perdido ', 'You lost ') + loss + ' XP', 'warn'); markDirty(true); }); return HOOK_SKIP; });
hookAfter('showDeath', () => { const b = $('#rev'); if (b && tmxBell(G.P)) b.textContent = L2('Revivir en ', 'Revive in ') + 'Bellwood'; });
GSIS.push(['tm851', '\u2B50 ' + L2('Transmutador: maestría y armas', 'Transmuter: mastery and weapons'), () => [
  L2('Cada forma tiene su maestría, del 0 al 100. Sube luchando con ella: unas 5 horas de combate para llegar al máximo. Con 100 hace un 15 % más de daño y tiene un 10 % más de vida.', 'Each form has its own mastery, from 0 to 100. It rises by fighting with it: about 5 hours of combat to reach the maximum. At 100 it deals 15% more damage and has 10% more health.'),
  L2('El arma que llevas equipada también cuenta transformado: tu ataque entero (arma, armadura, joyas y nivel) se multiplica por lo que da la forma. Con un arma mejor, todas tus formas pegan más.', 'The weapon you have equipped also counts while transformed: your whole attack (weapon, armor, jewels and level) is multiplied by what the form gives. With a better weapon, all your forms hit harder.'),
  L2('Si caes en combate, revives en Bellwood.', 'If you fall in battle, you revive in Bellwood.')
], () => null]);
