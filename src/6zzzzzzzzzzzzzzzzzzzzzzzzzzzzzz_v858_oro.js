'use strict';
// ===================== 8.58 — Oro de nivel alto (500 a 700) =====================
// Ventisca (27 dic 2026): «De 500 a 700 necesita subir el oro, ¿no? Si es necesario sube algo».
// Medido: cada pieza de equipo cuesta 2,4-4,5 millones y un enemigo de nivel 550 daba 607 de oro. Minería y tala ya dan
// 2,5-3,5 millones por hora en su mejor zona, así que no se tocan; la pesca da unos 0,1. Con ×2 el juego se compra 10-20
// niveles antes; con ×3 no mejora más. No acorta mucho las horas: de 600 a 700 mandan los jefes y las muertes.
// Sube poco a poco desde el nivel 500: a partir del 550, enemigos ×2 y jefes ×1,5. Por debajo de 500 no cambia nada.
const ORO_HI = { from: 500, to: 550, mob: 2, boss: 1.5 };
hookAfter('mobStats', (s, def, lv, boss) => {
  if (!s || !(lv > ORO_HI.from)) return;
  s.gold = Math.round(s.gold * (1 + ((boss ? ORO_HI.boss : ORO_HI.mob) - 1) * Math.min(1, (lv - ORO_HI.from) / (ORO_HI.to - ORO_HI.from))));
  return s;
});
