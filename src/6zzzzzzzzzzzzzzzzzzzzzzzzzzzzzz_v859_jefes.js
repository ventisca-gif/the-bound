'use strict';
// ===================== Jefes de nivel 600 a 700: menos defensa (28 dic 2026) =====================
// Ventisca: «Bájale 2 minutos y pruébalo, o sea nadie hace tantos oficios» y «¿era mejor idea quitarle defensa en lugar
// de vida?». La defensa de estos jefes frenaba el 73-76 % de cada golpe. Se baja solo la defensa: la vida, el ataque, los
// premios y la experiencia siguen igual, y así los golpes también se ven más grandes.
// Medido con 7 clases y 3 preparaciones (una pelea por jefe, clase y preparación, antes y después). Jugador con dos
// despertares y equipo viejo: las peleas más largas bajan unos 2 minutos (Amaru 7:21 → 4:59, Smoker 6:04 → 3:51) y las de
// 4 a 5 minutos, 1 minuto o más. Las cortas no se tocan. Las muertes por minuto de pelea quedan igual (1,5 y 1,0).
// La edición de Play llega al nivel 600 y no cambia.
const JEF_DEF = { con_arlong: 0.7, logue_arc_smoker: 0.55, logue_captain: 0.7, alvida_sube: 0.55, glp_broker: 0.6, glp_warden: 0.55,
  dr_chess: 0.75, dr_kuromarimo: 0.7, dr_chessmarimo: 0.6, dr_wapol: 0.55, alabasta_boss_one: 0.75, alabasta_boss_croc2: 0.7, alabasta_boss_croc3: 0.6,
  skyj_boss_bellamy: 0.6, skyj_boss_satori: 0.55, skyj_boss_shura: 0.55, skyj_boss_gedatsu: 0.6, skyj_boss_ohm: 0.6, skyj_boss_wyper: 0.55, skyj_boss_enel: 0.55, skyj_boss_enelFinal: 0.55, mhq_garp: 0.65,
  exp_boss_tide: 0.75, exp_boss_sand: 0.6, exp_boss_rival: 0.6, exp_boss_dial: 0.55, exp_boss_maxim: 0.65 };   // expediciones: los mismos jefes de vuelta
if (MAXLV >= 700) for (const id in JEF_DEF) if (BOSSES[id] && BOSSES[id].def > 0) BOSSES[id].def = +(BOSSES[id].def * JEF_DEF[id]).toFixed(3);
