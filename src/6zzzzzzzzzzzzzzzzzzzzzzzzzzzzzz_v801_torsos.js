// ================= 8.01: CORRECCIÓN RÁPIDA, TORSOS CUBIERTOS (apto para +10) =================
// Petición de Sergio (12 dic 2026): los puntos del pecho de los ogros y demás se leían como senos. Las mujeres van siempre con el pecho tapado;
// los hombres pueden ir con el torso al aire, pero sin marcas.
// Los dos bultos color piel del traje 'orc'/'goblin' se leían como senos: se quitaron en 32_art_chars.js.
// Los hombres de las tribus van con el torso al aire y una correa de cuero cruzada; las mujeres llevan siempre el pecho tapado.
for (const k of ['rz8_ogro', 'rz8_ogro_ch', 'rz8_cv_berserker', 'rz8_esc_lancero', 'rz8_esc_escupidor']) if (HLOOKS[k]) HLOOKS[k].strap = true;
// la realeza femenina y la arquera, sin el sombreado de busto (van vestidas; así no se insinúa nada)
for (const k of ['rz8_cv_arquera', 'rz8_cv_reina', 'rz8_ogra_reina', 'rz8_reina', 'rz8_esc_jefa']) if (HLOOKS[k]) HLOOKS[k].rz9nobust = 1;
RZS_REINA_LOOK.rz9nobust = 1;
if (typeof NPCS !== 'undefined' && NPCS[RZS_RN] && NPCS[RZS_RN].look) NPCS[RZS_RN].look.rz9nobust = 1;
hookAround('drawHumanoid', (next, p, L, ...a) => { if (!(L && L.rz9nobust) || typeof BUST_ON === 'undefined') return next(p, L, ...a); const o = BUST_ON; BUST_ON = false; try { return next(p, L, ...a); } finally { BUST_ON = o; } });
