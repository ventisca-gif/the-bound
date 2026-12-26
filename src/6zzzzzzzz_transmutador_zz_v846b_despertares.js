// ============================================================
// 8.46 (solo APK) · LOS TRES DESPERTARES DEL TRANSMUTADOR y poder de sus formas frente a las demás clases.
// Sergio: «cada forma avanza su poder para dar frente a las clases… las clases tienen 3 despertares, transformaciones propias, trazos».
// Antes solo tenía la Ascensión (con el nombre del guerrero): sin Evolución de clase la misión principal q42 no se podía completar.
// ============================================================
// 1) Ascensión (nivel 190, Oráculo Ysolde): su nombre y el segundo golpe también transformado
ASC.transmutador = { n: L2('Portador del Núcleo', 'Core Bearer'), d: L2('Cada golpe de tus formas lanza un segundo golpe de energía (60 %).', 'Every hit of your forms throws a second hit of energy (60%).'), col: '#8aff2a' };
hookAround('tmAttack', (next, P, i, ...a) => { const cd = P.atkCd, k = tmKey(tmSet(P, tmFormId(P)), i), c0 = P.cds[k] || 0, r = next(P, i, ...a);
  if (i < 0 && P.app && P.app.asc && P.atkCd > cd) { const f = tmFormId(P), map = G.map; delayAct(0.24, () => { if (G.P !== P || G.map !== map || P.dead || !tmActive(P) || tmFormId(P) !== f) return; const [dx, dy] = DIRV[P.dir], x = P.x + dx * 26, y = P.y + dy * 22; hitCircle(x, y, 26, tmDamage(P, TM_FORMS[f].punch, false) * 0.6, {}); addFx({ type: 'slash', x: P.x, y: P.y, ang: Math.atan2(dy, dx) + 0.3, arc: 2.1, r: 38, dur: 0.18, col: ASC.transmutador.col }); }); }
  if (i >= 0 && P.evo === 'transmutador' && (P.cds[k] || 0) > c0) P.cds[k] *= 0.85;   // 2) Evolución: Núcleo Despierto
  return r; });
// 2) Evolución de clase (nivel 240, Isla del Telar): maestro, tres pruebas y pasiva
EVO.transmutador = { n: L2('Heraldo de los Núcleos', 'Herald of the Cores'), pas: L2('Núcleo Despierto: las técnicas de tus formas recargan un 15 % antes.', 'Awakened Core: your forms\' techniques recharge 15% faster.'), col: '#8aff2a', look: CLOTH.verde };
EVO_STEPS.transmutador = [{ t: 'kill', m: 'golem_telar', n: 20, txt: L2('Vence a 20 Gólems del Telar', 'Defeat 20 Loom Golems') }, { t: 'boss', b: 'tifon' }, { t: 'flag', f: 'duelo_transmutador', txt: L2('Vence a tu propia sombra', 'Defeat your own shadow') }];
EVO_CLS.push('transmutador');
NPCS.evo_transmutador = { n: L2('Maestra Núcleo', 'Master Nucleo'), title: L2('Maestro de ', 'Master of ') + CLASSES.transmutador.n, look: ANGEL(HAIRS.negro, EVO.transmutador.look), wings: 1, lines: [L2('Tu clase puede ir más allá. Si te atreves.', 'Your class can go further. If you dare.')], quests: ['evo_transmutador_1', 'evo_transmutador_2', 'evo_transmutador_3'] };
for (let k = 1; k <= 3; k++) { const G0 = QUESTS['evo_guerrero_' + k]; q('evo_transmutador_' + k, { ...G0, id: 'evo_transmutador_' + k, n: EVO.transmutador.n + ' ' + ['I', 'II', 'III'][k - 1], giver: 'evo_transmutador', pre: k > 1 ? 'evo_transmutador_' + (k - 1) : 'q41', cls: 'transmutador', obj: [EVO_STEPS.transmutador[k - 1]] }); }
hookAfter('completeQuest', (r, id) => { if (id === 'evo_transmutador_3' && G.P.cls === 'transmutador') banner(L2('¡EVOLUCIÓN!', 'EVOLUTION!'), EVO.transmutador.n + ' \xB7 ' + EVO.transmutador.pas); });
// 3) Tercer despertar (nivel 500): dos ramas
SPECS.transmutador = [['nucleo_feroz', L2('Núcleo Feroz', 'Fierce Core'), { atkP: 15, crit: 3 }, L2('+15 % de ataque y +3 de crítico', '+15% attack and +3 crit')], ['nucleo_blindado', L2('Núcleo Blindado', 'Armoured Core'), { hpP: 12, defP: 10 }, L2('+12 % de vida y +10 % de defensa', '+12% HP and +10% defence')]];
// los libros de la Biblioteca del Telar también cuentan con las formas del Brazalete
hookAfter('calcStats', (S, P) => { if (P !== G.P || !S || !P.books || P.srF || !tmActive(P)) return; const b = k => bookSum(k), m = (k, v) => { if (v) S[k] = Math.round(S[k] * (1 + v / 100)); }; m('atk', b('atkP')); m('def', b('defP')); m('maxhp', b('hpP')); if (b('crit')) S.crit = Math.min(70, S.crit + b('crit')); if (b('dodge')) S.dodge = Math.min(60, (S.dodge || 0) + b('dodge')); if (b('spdP')) S.spd *= 1 + b('spdP') / 100; });
// Las otras clases suman desde el nivel 250 las transformaciones de su linaje (con maestría y fusiones); las formas crecen a la vez.
// En duelo no cuenta (tmPvpMul lo descuenta): allí cada clase ya va igualada.
const TM_DESP = 0.28, tmDesp = lv => 1 + TM_DESP * clamp((lv - 250) / 250, 0, 1);
hookAround('tmPvpMul', (next, f, lv) => next(f) / tmDesp(lv || G.P.lv));
