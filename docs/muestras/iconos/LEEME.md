# Iconos de habilidad pintados (7.49)

- `lib.py`: biblioteca (fondos, marco dorado, objetos y efectos). Se pinta a 192 px y se reduce a 48 px.
- `specs.py`: un dibujo por habilidad (`@ic('g1')`…). Las 146 habilidades de las 7 clases y sus evoluciones.
- `run.py`: genera `out/<id>.png` y hojas por clase. Necesita `skills.json` (lista de `SK`: k, cls, n), que se saca del juego.
- Para meterlos en el juego: atlas de 16 columnas en WebP sin pérdida y pegarlo en `src/6zzzzzzzzzzzzzzzzzzzzzzzzz_v749_iconos_hab.js` (`SKP_IDS`, `SKP_SRC`).
- Antes de publicar, comparar los iconos entre sí (que no se repitan) y verlos en el HUD y en el árbol de habilidades.
- 7.50 `botones.py`: iconos redondos de los botones de combate (técnica de cada arma, posturas y parry). `python3 botones.py` deja `out_btn/` y `botones.png`; el atlas va en `src/6zzzzzzzzzzzzzzzzzzzzzzzzzz_v750_botones.js` (`PBI_IDS`, `PBI_SRC`, 8 columnas de 96 px).
- 7.51 `aura.py`: icono pintado del Aura del Conquistador (`cqa`, solo APK original) -> `aura_cqa.png`; va en `src/6zzzzzzzzzzzzzzzzzzzzzzzzzzzz_v751_aura.js` (`SKQ_SRC`).
