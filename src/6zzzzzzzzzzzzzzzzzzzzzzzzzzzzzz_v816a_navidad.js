// ============================================================
// 8.16 · NAVIDAD (a): arreglos que pidió Sergio
// - Dash: 0,5 s de recarga fuera del PvP (v810k; «sin nada es muy OP»).
// - Monturas: «si te atacan o pegas algo se desactivan, igual en PvP»: al recibir daño o al atacar (golpe o habilidad)
//   te bajas de la montura, y no puedes volver a montar en 3 s.
// - Papá Noel puede repetir toda la historia de la Estrella (al repetir, las misiones dan cascabeles, no regalos).
// - Reparto de regalos (misión 5 y reparto diario): «no te guía, la flecha dorada te lleva a otro lado, de noche y de día
//   desaparecen». Ahora: solo vecinos que siempre están en la plaza de Albor (v810c, XM_DPOOL), la flecha va al más cercano
//   aunque sigas otra misión cuando estás cerca de Albor, un regalo flota sobre cada vecino que falta, no se van de paseo,
//   y el texto dice dónde está cada uno.
// ============================================================
// ---------- monturas ----------
function x16Dismount(why) { const P = G.P; if (!P || !P.mount) return; const M = G.map; if (M && blockedFor(M, Math.floor(P.x / 16), Math.floor(P.y / 16), P.L)) return;   // en el aire sobre agua: no te tira
  P.mount = null; P.mtLock = G.t + 3; try { calcStats(P); mountBtn(); } catch (e) { } floatText(P.x, P.y - 34, why === 'hit' ? L2('¡Te tiran de la montura!', 'Knocked off your mount!') : L2('Desmontas para pelear', 'You dismount to fight'), '#ffd040'); }
hookAround('hurtPlayer', (next, base, src) => { const P = G.P, h0 = P ? P.hp : 0; const r = next(base, src); if (P && P.mount && P.hp < h0) x16Dismount('hit'); return r; });
hookAfter('basicAttack', () => { if (G.P && G.P.mount) x16Dismount('atk'); });
hookAfter('useSkill', () => { if (G.P && G.P.mount) x16Dismount('atk'); });
hookBefore('toggleMount', () => { const P = G.P; if (P && !P.mount && P.mtLock > G.t) { toast('⚔ ' + L2('Estás en combate: espera ', 'You are in combat: wait ') + Math.ceil(P.mtLock - G.t) + ' s', 'warn'); return HOOK_SKIP; } });

// ---------- repetir la historia ----------
DLG_HOOKS.push((npc, opts) => { if (npc.id !== 'xm_santa' || !xmLive()) return; const S = xmS(); if (S.st < 8 || G.map.id !== 'xm_polo') return;
  opts.splice(1, 0, { label: '📖 ' + L2('Repetir la historia de la Estrella', 'Replay the Star story'), fn: () => { closeDialog(); const santa = G.map.santa, PN = XM_NPC.xm_santa[0];
    xmCine([{ face: santa, d: 'down' }, { say: santa, n: PN, tx: L2('¿Quieres vivirlo otra vez? ¡Jo, jo! Esta vez las misiones te darán cascabeles (los regalos ya los ganaste). Tu reparto diario vuelve al terminar.', 'Want to live it again? Ho, ho! This time the quests give you bells (you already earned the gifts). Your daily delivery comes back when you finish.') }],
      () => { S.rep = 1; S.st = 0; S.ok = 0; S.wr = 0; S.rn = {}; S.dl = {}; S.encN = 0; markDirty(true); xmIntro(); }); } }); });
hookAfter('xmFinale', () => { const S = xmS(); if (S.rep) setTimeout(() => { if (xmS().st >= 8) { xmS().rep = 0; markDirty(); } }, 8000); });

// ---------- reparto de regalos guiado ----------
// dónde está cada uno, contado desde el portal navideño (123,138)
const X16_WHERE = { mira: L2('al oeste del portal, junto a su casa', 'west of the portal, by her house'), rolf: L2('de guardia, justo al suroeste del portal', 'on guard, just south-west of the portal'), pip: L2('jugando al sur del portal', 'playing south of the portal'),
  marta: L2('al sur de la aldea', 'in the south of the village'), greta: L2('en su tienda del suroeste', 'at her shop in the south-west'), tomas: L2('al oeste, cerca del Gran Árbol', 'to the west, near the big tree') };
function x16Left() { if (!xmLive()) return []; const S = xmS(); if (S.st === 5 && !S.ok) return XM_DELIV.filter(k => !S.dl[k]); const D = S.st >= 8 && xmDaily(); return D && !D.done ? D.who.filter(k => !D.got.includes(k)) : []; }
// el reparto de hoy de una partida vieja con vecinos de otros pueblos: se cambia por los de Albor
hookAfter('xmDaily', (D) => { if (!D || D.done || D.x16) return; D.x16 = 1; if (D.who.every(k => XM_DPOOL.includes(k))) return; const keep = D.got.filter(k => XM_DPOOL.includes(k)), pool = XM_DPOOL.filter(k => NPCS[k] && !keep.includes(k));
  D.got = keep; D.who = keep.concat(pool.slice(0, Math.max(0, 4 - keep.length))); markDirty(); });
function x16Near() { const P = G.P, left = x16Left(); let best = null, bd = 1e9; for (const k of left) { const p = npcWorldPos(k); if (!p) continue; const d = Math.hypot(p[0] - P.x / 16, p[1] - P.y / 16); if (d < bd) { bd = d; best = k; } } return best; }
hookAround('guideTarget', (next) => { try { const P = G.P, M = G.map; const tq = P && M && M.isWorld && xmLive() && xmEvTracked(); if (tq && (tq.id === 'xm_story' || tq.id === 'xm_daily')) { const left = x16Left(); if (left.length && Math.hypot(P.x / 16 - XM_ALB.portal[0], P.y / 16 - XM_ALB.portal[1]) < 70) { const k = x16Near();
  if (k) return { npc: k, label: '🎁 ' + NPCS[k].n + ' · ' + (X16_WHERE[k] || L2('Aldea Albor', 'Albor Village')) }; } } } catch (e) { errOnce('x16g', e); } return next(); });
// los vecinos que esperan regalo no se van de paseo
let _x16T = 0; V33_TICKS.push(dt => { _x16T += dt || 0; if (_x16T < 1) return; _x16T = 0; const M = G.map; if (!M || !M.isWorld) return; const left = x16Left();
  for (const e of G.ents) if (e.type === 'npc' && e.map === 'world' && XM_DPOOL.includes(e.id)) { if (left.includes(e.id)) { if (e.x16w === undefined) e.x16w = e.wander || 0; e.wander = 0; } else if (e.x16w !== undefined) { e.wander = e.x16w; delete e.x16w; } } });
// regalo que flota sobre cada vecino que falta (lienzo guardado)
let X16_GIFT = null; function x16Gift() { return X16_GIFT || (X16_GIFT = xmArt(14, 14, (g, r, el) => { el(14, 26, 8, 2, 'rgba(0,0,0,.25)'); xmGiftBox(r, 4, 6, 20, 18, '#d8283a', '#8a1420', '#ffd23a'); r(6, 8, 4, 4, 'rgba(255,255,255,.35)'); })); }
WORLD_DRAW.push((cx, cy) => { const M = G.map; if (!M || !M.isWorld || !xmLive()) return; const left = x16Left(); if (!left.length) return; const c = x16Gift();
  for (const e of G.ents) if (e.type === 'npc' && e.map === 'world' && left.includes(e.id)) { const x = Math.round(e.x - cx - 7), y = Math.round(e.y - cy - 52 + Math.sin(G.t * 3 + e.x) * 2); if (x < -20 || y < -20 || x > VW + 20 || y > VH + 20) continue; ctx.drawImage(c, x, y, 14, 14); } });
// la misión dice dónde está cada uno
hookAfter('xmMisText', (t) => { const S = xmS(); if (!t || !(S.st === 5 && !S.ok)) return; const k = x16Near(); return k ? t + ' · ' + L2('Aldea Albor: ', 'Albor Village: ') + NPCS[k].n : t; });
hookBefore('xmSantaTalk', () => { const S = xmS(); if (S.st !== 5 || S.ok) return; const santa = G.map && G.map.santa, PN = XM_NPC.xm_santa[0]; if (!santa) return; closeDialog();
  if (!countItem('xm_paquete')) giveItem('xm_paquete', XM_DELIV.filter(k => !S.dl[k]).length);
  xmCine([{ face: santa, d: 'down' }, { say: santa, n: PN, tx: L2('Los regalos son para tus vecinos de Aldea Albor (cruza el portal: están en la plaza, junto al Gran Árbol). ', 'The gifts are for your neighbours in Albor Village (go through the portal: they are in the square, next to the big tree). ') + XM_DELIV.filter(k => !S.dl[k]).map(k => NPCS[k].n + ' (' + X16_WHERE[k] + ')').join(', ') + '. ' + L2('Un regalito flota sobre cada uno y la flecha dorada te lleva.', 'A little gift floats above each one and the golden arrow takes you there.') }]); return HOOK_SKIP; });

// ---------- armas secundarias de Navidad (Lanzador de Regalos y Cañón de Bolas de Nieve) ----------
// Sergio: «si la activas, que siempre salga en tu mano (sale un tipo de palo); son armas con recarga: activada no deberías
// atacar con tu arma principal, usar las dos a la vez es un bug». Ahora, mientras está activa (ON):
// - se ve el arma de verdad en la mano todo el rato (su dibujo, el del icono), en vez del bastón; los demás también la ven;
// - el ataque solo dispara el arma navideña: mientras recarga, o si no hay enemigo cerca, no ataca con la principal.
// Para volver a la espada, se toca otra vez la casilla. Coste: un drawImage por héroe con el arma activa.
const X16_XSEC = { xmlanza: 'xm_sec_lanza', xmcanon: 'xm_sec_canon' };
const x16XSec = () => { const P = G.P, S = P && P.rz9; return sec6On() && X16_XSEC[RZ9_SEC[S.sec].k] ? S.sec : null; };
hookAfter('heroLook', (L, cls, app, gear) => { if (L && gear && X16_XSEC[gear.sec]) L.weapon = null; });
let _x16Msg = 0;
hookBefore('basicAttack', () => { const P = G.P, id = x16XSec(); if (!id || !P || P.dead || G.paused) return; if (P.busy > 0 || P.atkCd > 0 || P.job || P.fishing) return HOOK_SKIP;
  const wait = RZ9.cd - G.t, far = !nearestMob(P.x, P.y, 220) && !(typeof pvpActive === 'function' && pvpActive());
  if (wait > 0 || far) { if (G.t > _x16Msg) { _x16Msg = G.t + 0.8; floatText(P.x, P.y - 34, wait > 0 ? '⏳ ' + Math.ceil(wait) + ' s' : L2('Sin enemigo cerca', 'No enemy nearby'), '#bfe4ff'); } return HOOK_SKIP; } });
// en la mano, todo el rato mientras está activa (el tuyo y el de los demás jugadores)
function x16HandDraw(img, x, y, d, a) { const sx = d === 'left' ? -1 : 1, hx = Math.round(x + (d === 'left' ? -7 : d === 'up' ? 6 : 7)), hy = Math.round(y - (d === 'up' ? 15 : 12)), S = 20;
  ctx.save(); ctx.globalAlpha = a * (d === 'up' ? 0.85 : 1); ctx.imageSmoothingEnabled = false; ctx.translate(hx, hy); ctx.scale(sx, 1); ctx.rotate(d === 'down' ? 0.25 : d === 'up' ? -0.5 : -0.15); ctx.drawImage(img, -S / 2, -S / 2, S, S); ctx.restore(); }
V33_TICKS.push(() => { const id = x16XSec(); if (id && !(G.P && G.P.dead)) { XMHOLD.id = id; XMHOLD.t = Math.max(XMHOLD.t, G.t + 0.3); } });
WORLD_DRAW.push((cx, cy) => { const P = G.P; if (!P || !G.remote || !G.remote.size) return; for (const r of G.remote.values()) { const k = r.gear && r.gear.sec; if (!X16_XSEC[k] || r.map !== P.map) continue; const img = xmHoldImg(X16_XSEC[k]); if (img) x16HandDraw(img, r.x - cx, r.y - cy, r.dir || 'down', 1); } });
for (const id of Object.values(X16_XSEC)) { const t = ' ' + L2('Activada, solo dispara ella: mientras recarga no atacas con tu arma principal (toca otra vez la casilla para volver a tu arma).', 'While on, only it fires: while it recharges you don\'t attack with your main weapon (tap the slot again to go back to your weapon).');
  if (RZ9_SEC[id]) RZ9_SEC[id].d += t; if (ITEMS[id]) ITEMS[id].d += t; }
