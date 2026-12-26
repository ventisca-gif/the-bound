// ============================================================
// 8.50 (solo APK de amigos) · CIRCUITO Y ESPECTRO. Ventisca, con fotos: «la primera nivel 250 y pedirá derrotar a dr animal y conseguir 50 ADN…
// se transforma en tanque robot que da nuevas habilidades… su pasiva puede absorber los robots» y «el otro intangibilidad por segundos, garras,
// flota, se abre y saca tentáculos» (daño y parálisis), con el ADN del payaso del circo. Dibujo: tools/art/nucleos/formas6.js.
// ============================================================
// ---------- ADN ----------
Object.assign(TM_ADN, {
  circuito: { it: 'adn_circuito', mob: 'bw_doctor', n: 50, da: 10, p: 1, como: L2('Vence al Doctor Animal en el laboratorio de Bellwood: suelta 10 de ADN cada vez. Con 50, actívalo en tu inventario. Pide nivel 250.', 'Defeat Doctor Animal in the Bellwood laboratory: he drops 10 DNA each time. With 50, activate it in your inventory. Requires level 250.') },
  espectro: { it: 'adn_espectro', mob: 'bw_payaso', n: 50, da: 10, p: 1, como: L2('Vence al payaso del circo de Bellwood (nivel 60): suelta 10 de ADN cada vez. Con 50, actívalo en tu inventario. Pide nivel 60.', 'Defeat the clown in the Bellwood circus (level 60): he drops 10 DNA each time. With 50, activate it in your inventory. Requires level 60.') } });
it('adn_circuito', { n: L2('ADN de Circuito', 'Circuit DNA'), t: 'quest', stack: true, price: 0, rar: 5, icon: ['tmadn', 'circuito'], tmAdn: 'circuito', d: L2('Metal vivo que guardaba el Doctor Animal. Con 50 se activa aquí mismo y la forma Circuito queda guardada en el Brazalete.', 'Living metal kept by Doctor Animal. With 50 you activate it right here and the Circuit form is stored in the Bracelet.') });
it('adn_espectro', { n: L2('ADN de Espectro', 'Specter DNA'), t: 'quest', stack: true, price: 0, rar: 5, icon: ['tmadn', 'espectro'], tmAdn: 'espectro', d: L2('Una sombra fría que escondía el payaso del circo. Con 50 se activa aquí mismo y la forma Espectro queda guardada en el Brazalete.', 'A cold shadow hidden by the circus clown. With 50 you activate it right here and the Specter form is stored in the Bracelet.') });
// ---------- modo tanque: otras técnicas y otro ⚔ mientras dura ----------
const TM_TANQUE = 'tm_circuito_tanque', TM_INTANG = 'tm_espectro_intang', TMT_DUR = 20;
const tmTiene = (P, id) => !!(P && P.buffs && P.buffs.some(b => b.id === id && b.t > 0)), tmTanque = P => tmpForma('circuito') && tmTiene(P, TM_TANQUE);
hookAround('tmSet', (next, P, form) => form === 'circuito' && P === G.P && tmActive(P) && tmTiene(P, TM_TANQUE) ? { k: 'circuito_t', t: TM_FORMS.circuito.tanque } : next(P, form));
const TMT_BUM = P => { nujTiembla(4); sfx('boom'); };
function tmtCanon(P) { const h = TMJ.circuito, m = nearestMob(P.x, P.y, 158); if (m) P.dir = dirFromVec(m.x - P.x, m.y - P.y); const [dx, dy] = DIRV[P.dir], ang = Math.atan2(dy, dx), map = G.map, dur = Math.max(0.42, P.S.aspd * 1.25), dmg = tmDamage(P, TM_FORMS.circuito.punch * 1.35, false);
  P.atkCd = Math.max(0.5, P.S.aspd * 1.5); setAnim(P, 'atk'); P.loopAnim = false; P.combatT = G.t; tmjAct(P, 'canon', dur); sfx('fire');
  delayAct(dur * 0.62, () => { if (G.P !== P || G.map !== map || P.dead || !tmActive(P)) return; const L = m && !m.dying ? clamp(Math.hypot(m.x - P.x, m.y - P.y), 30, 138) : 124, a = m && !m.dying ? Math.atan2(m.y - P.y, m.x - P.x) : ang; hitCircle(P.x + Math.cos(a) * L, P.y + Math.sin(a) * L, 30, dmg, { kb: 20 }); G.shake = Math.max(G.shake || 0, 2); }); }
hookAround('tmAttack', (next, P, i) => { if (!(i < 0) || !tmTanque(P)) return next(P, i); if (P.dead || P.job || P.fishing || P.busy > 0 || P.dawnHelm || P.atkCd > 0) return; tmtCanon(P); });
// ---------- técnicas ----------
// el robot más cercano (o el enemigo más cercano) dentro de su alcance
const tmtPresa = (P, r) => { let b = null, d0 = 1e9; for (const m of G.ents) { if (m.type !== 'mob' || m.dying || m.remove || m.map !== G.map.id) continue; const d = Math.hypot(m.x - P.x, m.y - P.y) - (tmtRobot(m) ? 60 : 0); if (Math.hypot(m.x - P.x, m.y - P.y) < r && d < d0) { b = m; d0 = d; } } return b; };
const tmtRobot = m => !!(m && m.def && m.def.fam === 'bw_robot' && !m.boss), tmtTrae = (P, m, t0, t1, c) => { for (let j = 0; j < 8; j++) c.later(t0 + (t1 - t0) * j / 8, () => { if (m.dying || m.boss) return; const d = Math.hypot(P.x - m.x, P.y - m.y); if (d > 26) moveEnt(G.map, m, (P.x - m.x) / d * Math.min(16, d - 24), (P.y - m.y) / d * Math.min(16, d - 24)); }); };
// lazo de tentáculos: sigue a cada enemigo paralizado y se suelta con él (como mucho 10)
const tmtLazo = (P, r) => zaAtrapa(P, r, 'espectro');
Object.assign(NUJ_TEC, {
  // Circuito
  rayo: [0.85, ({ P, angle, damage, en }) => { for (let f = 4; f < 9; f++) en(f, () => { hitArc(P.x, P.y, angle, 128, 0.36, damage, f === 8 ? { kb: 30 } : {}); if (f === 4) { nujTiembla(4); sfx('bia_ray'); } }); }],
  absorber: [0.9, c => { const { P, angle, damage, en } = c, m = tmtPresa(P, 170); if (m) P.dir = dirFromVec(m.x - P.x, m.y - P.y); en(3, () => sfx('magic')); if (m) tmtTrae(P, m, 0.27, 0.7, c);
    en(8, () => { const hit = m && !m.dying && Math.hypot(m.x - P.x, m.y - P.y) < 120; if (hit) { if (tmtRobot(m)) m.hp = Math.min(m.hp, 1); hitMob(m, damage, { stun: 1 }); } else hitArc(P.x, P.y, angle, 84, 0.8, damage, { kb: -30 }); P.shield = Math.max(P.shield || 0, P.S.maxhp * 0.08); P.shieldT = 6; nujTiembla(3); sfx('buff'); }); }],
  pulso: [0.85, ({ P, damage, en }) => { for (const [f, r] of [[5, 40], [6.6, 66], [8.2, 98]]) en(f, () => { hitCircle(P.x, P.y, r, damage, { stun: 0.9, slow: 2 }); nujTiembla(4); sfx('boom'); }); }],
  tanque: [0.95, ({ P, damage, en }) => { P.ifr = Math.max(P.ifr || 0, 0.7); en(3, () => sfx('buff')); en(6, () => { hitCircle(P.x, P.y, 48, damage, { stun: 0.6, kb: 40 }); addBuff(P, TM_TANQUE, { defP: 25, atkP: 8 }, TMT_DUR); P.shield = Math.max(P.shield || 0, P.S.maxhp * 0.12); P.shieldT = 8; nujTiembla(7); sfx('boom'); }); }],
  // Circuito en modo tanque
  t_canon: [0.7, ({ P, dx, dy, damage, en }) => { en(3.6, () => { sfx('fire'); nujTiembla(4); }); en(7.4, () => { const m = nearestMob(P.x, P.y, 170), L = m ? clamp(Math.hypot(m.x - P.x, m.y - P.y), 34, 138) : 122, a = m ? Math.atan2(m.y - P.y, m.x - P.x) : Math.atan2(dy, dx); hitCircle(P.x + Math.cos(a) * L, P.y + Math.sin(a) * L, 44, damage, { stun: 0.8, kb: 40 }); TMT_BUM(P); nujTiembla(8); }); }, 'canon'],
  t_misiles: [0.95, ({ P, dx, dy, damage, en }) => { en(3, () => sfx('fire')); for (let j = 0; j < 5; j++) en(7 + j * 0.6, () => { const T = G.ents.filter(m => m.type === 'mob' && !m.dying && m.map === G.map.id && Math.hypot(m.x - P.x, m.y - P.y) < 150), m = T.length ? T[j % T.length] : null; hitCircle(m ? m.x : P.x + dx * 88 + (j - 2) * dy * 18, m ? m.y : P.y + dy * 80 + (j - 2) * dx * 14, 32, damage, { slow: 1 }); TMT_BUM(P); }); }, 'misiles'],
  t_mega: [1, ({ P, angle, damage, en }) => { en(1, () => sfx('cast')); for (let f = 3; f < 9; f++) en(f, () => { hitArc(P.x, P.y, angle, 146, 0.5, damage, f === 8 ? { kb: 60 } : { slow: 1 }); if (f % 2) { nujTiembla(6); sfx('bia_ray'); } }); }, 'megarrayo'],
  t_volver: [0.7, ({ P, damage, en }) => { removeBuff(P, TM_TANQUE); en(5, () => { hitCircle(P.x, P.y, 44, damage, { kb: 30 }); nujTiembla(3); sfx('buff'); }); }, 'tanque'],
  // Espectro
  sombra: [0.8, c => { const { P, dx, dy, angle, damage, en } = c; nujAvanza(c, 2.4, 5, clamp(nujHasta(c, 60, 24), 0, 60), 0.8); for (const [f, r, o] of [[3.4, 58, {}], [5.2, 62, {}], [7.4, 74, { kb: 30, slow: 2 }]]) en(f, () => { hitArc(P.x, P.y, angle, r, 2, damage, o); nujTiembla(o.kb ? 4 : 2); sfx(o.kb ? 'crit' : 'hit'); }); }, 'garras'],
  intangible: [0.6, ({ P, en }) => en(3, () => { addBuff(P, TM_INTANG, { spdP: 25 }, 3.5); P.slowT = 0; tmjFx('espectro', 'humo', P.x, P.y, 0.5); sfx('buff'); })],
  tentaculos: [1.15, ({ P, damage, en }) => { en(2, () => sfx('magic')); for (const f of [4, 5.4, 6.8]) en(f, () => { hitCircle(P.x, P.y, 92, damage, { stun: 2, root: 2, kb: f < 6 ? -24 : 0 }); if (f === 4) tmtLazo(P, 98); nujTiembla(5); sfx('hit'); }); }],
  posesion: [1.2, c => { const { P, damage, en, later } = c, m = nearestMob(P.x, P.y, 110); P.ifr = Math.max(P.ifr || 0, 1.1); if (m) for (let j = 0; j < 6; j++) later(0.3 + j * 0.04, () => { const d = Math.hypot(m.x - P.x, m.y - P.y); if (d > 40) moveEnt(G.map, P, (m.x - P.x) / d * (d - 38) / (6 - j), (m.y - P.y) / d * (d - 38) / (6 - j)); });
    for (const f of [4.6, 5.8, 7, 8.2]) en(f, () => { const t = m && !m.dying ? m : null; if (t) { hitMob(t, damage, { stun: 0.9, root: 0.9 }); tmpSana(P, 0.015); } else hitArc(P.x, P.y, c.angle, 80, 1, damage, {}); sfx('hit'); }); en(8.6, () => { if (m) tmjFx('espectro', 'humo', m.x, m.y, 0.5); nujTiembla(5); sfx('crit'); }); }]
});
// ---------- Circuito · Asimilación: los robots que vence pasan a formar parte de él ----------
hookAfter('killMob', (_, m) => { const P = G.P; if (!P || !m || m.map !== P.map || !tmpForma('circuito')) return; if (!tmtRobot(m)) return tmpSana(P, 0.015);
  const b = P.buffs.find(q => q.id === 'tm_circuito_carga'), n = Math.min(5, (b ? b.n || 1 : 0) + (m.mid === 'bw_dron' ? 2 : 1)); addBuff(P, 'tm_circuito_carga', { atkP: 3 * n, defP: 3 * n }, 120); const q = P.buffs.find(q => q.id === 'tm_circuito_carga'); if (q) q.n = n;
  tmpSana(P, 0.12); tmjFx('circuito', 'asimila', m.x, m.y, 0.6, { light: 60 }); floatText(P.x, P.y - 66, L2('Asimilado', 'Assimilated') + ' ' + n + '/5', '#8dff4a', true); });
// ---------- Espectro · Ser de sombra ----------
hookAround('hitMob', (next, m, base, src, ...a) => next(m, base > 0 && tmpForma('espectro') && (isNight() || !G.map.isWorld) ? base * 1.12 : base, src, ...a));
hookBefore('hurtPlayer', (base, src) => { const P = G.P; if (!P || !tmpForma('espectro') || !tmTiene(P, TM_INTANG) || (src && src.pvp)) return; if (!(P._itT > G.t - 0.35 && P._itT <= G.t)) { P._itT = G.t; floatText(P.x, P.y - 52, L2('Intangible', 'Intangible'), '#d07cff'); } return HOOK_SKIP; });
hookAround('hurtPlayer', (next, base, src, ...a) => next(src && src.pvp && base > 0 && tmpForma('espectro') && tmTiene(G.P, TM_INTANG) ? base * 0.6 : base, src, ...a));
hookAfter('updatePlayer', () => { const P = G.P; if (!P || P.cls !== 'transmutador') return; if (P.slowT > 0 && tmpForma('espectro')) P.slowT = 0;   // flota: nada del suelo lo frena
  if (!tmpForma('circuito') && tmTiene(P, TM_TANQUE)) removeBuff(P, TM_TANQUE); if (!tmpForma('espectro') && tmTiene(P, TM_INTANG)) removeBuff(P, TM_INTANG); });
// medio transparente mientras es intangible (también en la pantalla de los demás)
hookAround('atlasBlit', (next, c, A, ...a) => { const e = A && A.own; if (!e || !A.h || A.h.form !== 'espectro' || !tmjBucle(A.h, e)) return next(c, A, ...a); const g = c.globalAlpha; c.globalAlpha = g * 0.45; try { return next(c, A, ...a); } finally { c.globalAlpha = g; } });
