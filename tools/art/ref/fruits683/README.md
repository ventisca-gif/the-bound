# Cinco frutas · The Bound 6.83

Atlas de VFX originales, generados para este juego; no son sprites oficiales extraídos. Cada PNG es RGBA 1254×1254, cuatro filas de habilidades y cuatro columnas de anticipación, crecimiento, impacto y disipación. El empaquetador guarda WebP lossless/exact a la resolución original. Nikyu usa límites verticales revisados `[0,314,610,880,1254]` para aislar la cúpula de la explosión sin cortar figuras. Los límites de las otras celdas se redondean individualmente (1254 no es múltiplo de cuatro), sin acumular desplazamiento. Los proyectiles apuntan a la derecha y se rotan con el ataque. Se combinan con el cuerpo/animación nativos; no sustituyen personajes.

Los prompts iniciales están en prompts.json. Nikyu recibió una edición adicional con creación de imágenes para quitar la neblina blanca continua, conservando las dieciséis figuras y transparencias. Prompt de edición: “Remove the continuous white cloudy/hazy background behind all effects. Preserve all sixteen separate paw/pressure effect shapes, their internal white highlights and pink edges, the exact 4x4 arrangement, and the transparent background. No continuous sheet-wide haze or white rectangle. Keep HD resolution.”

## Referencias primarias de One Piece

- Kuzan / Hie Hie: https://one-piece.com/character/kuzan/index.html
- Enel / Goro Goro: https://one-piece.com/character/Eneru/index.html
- Crocodile / Suna Suna: https://one-piece.com/character/Crocodile/index.html
- Kuma / Nikyu Nikyu: https://one-piece.com/character/Bartholomew_Kuma/index.html
- Doflamingo / Ito Ito: https://one-piece.com/character/doflamingo/index.html
- Despertar de Doflamingo en Dressrosa: https://one-piece.com/story/dressrosa/index.html
- Ice Age: https://one-piece.com/figure/o579/index.html
- Ursus Shock, volumen 50: https://one-piece.com/comics/o50/index.html

Nombres y poderes inspiran las técnicas; daño, duración, áreas y barrera de Nikyu son adaptaciones jugables. No se afirma un despertar canónico confirmado para las cinco frutas. Se integran con los despertares y transformaciones que ya tenía The Bound mediante sus estadísticas totales. God Thread usa ocho pulsos que representan dieciséis puntas, no dieciséis instancias de daño.

Potencia por impacto: `S.atk * (m + mr * (dfRank()-1)) * (1 + S.skillP/100)`. Los multiplicadores, número de impactos, maná, recarga y descripciones ES/EN están en `DF683_ROWS`, en `src/6zzzzzzzz_fruits683_play.js`. El impacto final pasa por hitMob y sus reglas de defensa, críticos y pasivas.

Edición final de Nikyu: se solicitó recolocar las dieciséis figuras en cuatro filas/columnas iguales, con márgenes transparentes amplios y sin cruzar límites. La revisión visual requirió los límites verticales explícitos anteriores.
