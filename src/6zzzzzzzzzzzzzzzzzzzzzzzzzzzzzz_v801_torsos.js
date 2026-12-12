// ================= 8.01: CORRECCIÓN RÁPIDA, TORSOS CUBIERTOS (apto para +10) =================
// Petición de Sergio (12 dic 2026): los puntos del pecho de los ogros y demás se leían como senos. Las mujeres van siempre con el pecho tapado;
// los hombres pueden ir con el torso al aire, pero sin marcas.
// Los dos bultos color piel del traje 'orc'/'goblin' se leían como senos: se quitaron en 32_art_chars.js.
// Los hombres de las tribus van con el torso al aire y una correa de cuero cruzada; las mujeres llevan siempre el pecho tapado.
for (const k of ['rz8_ogro', 'rz8_ogro_ch', 'rz8_cv_berserker', 'rz8_esc_lancero', 'rz8_esc_escupidor']) if (HLOOKS[k]) HLOOKS[k].strap = true;
// 8.02: Sergio: «si son mujeres que sí tengan pechos… solo que cubras esa parte». Las mujeres conservan el busto del juego (6zw_bodies), siempre bajo la ropa.
