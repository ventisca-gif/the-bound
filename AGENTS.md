# The Bound

> **Al empezar un chat nuevo, lee `docs/NOTAS.md`**: estado actual, qué se hizo en cada versión, pendientes y cómo trabajar con Sergio.
> **Antes de tocar la historia, NPCs que cuenten lore, jefes de la historia o cinemáticas, lee `docs/LORE.md`**: el lore oficial y las reglas para ampliarlo sin contradicciones.

The Bound es un RPG 2D de mundo abierto con movimiento en cuatro direcciones.

## Las tres versiones de The Bound (no confundir)

1. **APK original** (también «versión de amigos»; `python3 build.py`, APK `com.thebound.game`, actualizador de GitHub en `update/`): la versión completa. Aquí sí van franquicias y crossovers (One Piece, idols, etc.). Es la que se publica con `tools/dev/release.py`.
2. **Port de Roblox**: lo hizo Sergio aparte; no está en este repositorio.
3. **Edición Play Store** (`python3 tools/play/stubs.py && python3 build.py --play`, AAB `com.thebound.play` con `tools/play/build_gradle.py` desde la 1.0.12: compras de Google Play y anuncios con recompensa de AdMob, ver `tools/play/MONETIZACION.md`): **100 % legal, sin franquicias ni contenido de terceros**. Ver `tools/play/LEEME.md`.

Antes de armar cada AAB de Play pasa `python3 tools/play/franquicias.py file://$PWD/dist/play_test.html`: debe decir 0 avisos. Si se añade una franquicia nueva al APK original, añade sus nombres a `tools/play/franquicias.txt`; lo que comparta archivo con lo original se renombra en `tools/play/src/post_30_sin_franquicias.js` o con `tools/play/reemplazos.txt`.

Las últimas versiones de cada edición y la tabla de diferencias están al principio de `docs/NOTAS.md`: compruébalas siempre. Play tampoco lleva contenido que suba la edad (p. ej. las citas ilustradas con bikini de la 7.41/7.42).

Reglas: lo nuevo con franquicias va solo al APK original (y a `tools/play/excluir.txt` si cae en un archivo que Play Store usa). **Nunca** cambies el actualizador, el APK original ni su clave por culpa de la edición Play Store. Antes de tocar `build.py`, comprueba que `python3 build.py` sigue saliendo idéntico.

## Los tres modos de juego (desde 7.58)

Al crear un personaje se elige el modo (`P.gm`). Todo lo de los modos va con ganchos en `src/6zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_v758a_modos.js` (selector, cambio de modo, muerte permanente, daltónico), `..._v758b_survival.js` (mundo de Supervivencia) y `..._v760_survival2.js` (nadar, botes, cama, monstruos de la noche, guía, suelos y casitas) y `..._v761_survival3.js` (casilla de construir, árboles que no rebrotan y semillas, casas medianas, vecinos, asedio, resfriado, moneda Vínculo Platinum, comandos «/» y modo creativo) y `..._v763_subsuelo.js` (palas, capas bajo tierra Subsuelo/Cavernas/Abismo/Inframundo, cuevas, minerales e ignita, monstruos de cueva) y `..._v764_minas.js` (minas con raíles y vagones, hueco de luz, subir apilando bloques). Supervivencia está en beta (aviso al elegirla, `..._v765_ajustes.js`). Está en las dos ediciones.

1. **Normal** (`P.gm` sin definir): el juego de siempre (historia, ciudades, oficios, gremios, etc.).
2. **Supervivencia** (`P.gm = 'sv'`, datos en `P.sv`): se abre cuando un personaje del aparato llega a **nivel 200** (`SV_UNLOCK_LV`, marca `thebound.sv300`). Mundo 2D sin fin hecho con una semilla, en regiones de 96×96 (`svMakeMap`) con los biomas, suelos, árboles, lagos, acantilados y decoración del mundo normal y biomas propios. Sin historia ni puntos de atributo; la dificultad (fácil, normal, difícil, imposible) solo cambia sus monstruos. Hambre, mesa de trabajo, construcción, nadar y botes, cama para dormir de noche, zombis, esqueletos y arañas que solo salen aquí de noche, guía Nilo que te acompaña, hasta 4 amigos en el mismo mundo (online o local). Desde la 7.61: casilla 🧱 para colocar/romper delante, árboles que no rebrotan (sueltan semillas), vecinos en tus casas, moneda propia **Vínculo Platinum** (monedas plateadas `P.sv.vp`, solo de monstruos; el oro no se gana ni se gasta allí), se ve la armadura sin casco ni cosméticos, cualquier clase usa todo el equipo, comandos «/» y modo creativo (inmortal, sin armas ni armaduras, nada pasa a Supervivencia). No se puede ir al mundo normal (`setMap` bloqueado).
3. **Muerte permanente** (`P.gm = 'pd'`): el mundo normal, pero al morir (por lo que sea) el personaje queda como fantasma que solo mira (`P.pdDead`) o se borra. **Solo se elige al crear el personaje, antes de entrar al juego**: después sale bloqueada y un personaje de Muerte permanente no puede cambiar de modo.

Reglas:
- **Progreso separado:** Ajustes › 🎮 Modo de juego cambia un personaje entre Normal y Supervivencia (`gmSwitch`). Lo del modo que se deja se guarda en `P.gmStash[modo]`; solo se comparte `GM_SHARED` (nombre, clase, aspecto, compras, cosméticos, títulos, gremio, tiempo jugado). Una clave nueva de `SAVEKEYS` es progreso del modo salvo que se añada a `GM_SHARED`.
- En Supervivencia no se pasan objetos con el modo Normal (baúl compartido, mercado y correo bloqueados) y el Salón de héroes guarda el personaje Normal.
- Lo nuevo que dependa del mundo normal (mapas, viajes, NPCs de ciudad, botones del HUD) debe comprobar `svOn()` y no hacer nada o avisar en Supervivencia; los botones que no sirven allí se ocultan con `body.gmsv #id{display:none}`.
- Monstruos solo de Supervivencia: `reg: ['svnoche']` y `svOnly: 1` (no salen en ninguna región normal).
- El modo daltónico (`SETTINGS.cb`, Ajustes › Accesibilidad) filtra todo el juego (`html.cbp/cbd/cbt`) en cualquier modo; no cambies los colores del juego para él.
- Todo texto nuevo de los modos va en los 7 idiomas (español, inglés, portugués, japonés, turco, francés y alemán).
- Pruebas: los tests automáticos no ven el selector salvo que pongan `localStorage['thebound.gmtest']` (y `thebound.sv300` para desbloquear Supervivencia).

## Sprites, ropa y efectos de ataque

- Usa el sprite original como base para conservar la cara, el pelo, las proporciones y la cuadrícula de píxeles.
- Cada atuendo terminado debe verse en todos los fotogramas de caminata. Muestra el frente al bajar, la espalda al subir y el perfil correspondiente al ir a izquierda o derecha.
- Comprueba la posición de capas, bolsillos, adornos y otros accesorios asimétricos en cada vista. Conserva su lado al adaptar las animaciones.
- Mantén la animación del personaje y los efectos visuales de ataque en capas separadas para combinarlos durante el juego.

## Animación de caminata

- Prepara un ciclo de caminata para cada dirección: abajo (frente), arriba (espalda), izquierda y derecha. Usa la caminata original como base y conserva la cantidad, el orden y la duración de sus fotogramas cuando ya estén definidos.
- Alterna el apoyo de los pies y acompaña cada paso con el movimiento de los brazos. Adapta la ropa, el pelo y los accesorios a la pose de cada fotograma. Si el personaje lleva un arma, mantenla alineada con la mano que la sostiene.
- Conserva el tamaño de celda y el punto de anclaje del sprite original. Revisa en bucle las cuatro caminatas y su transición a reposo para detectar saltos de posición o cambios de ropa entre fotogramas.
- Toma como referencia la caminata del juego: pasos cortos, poco rebote vertical y cambios de dirección ágiles. Al crear un atuendo, adapta la ropa a los fotogramas originales de cada dirección para conservar ese movimiento.

## Estilo HD de referencia (desde v4.0–4.2)

- Toma siempre como base los sprites HD actuales del juego (personajes chibi de v4.2 dibujados con `drawHero`/`drawHumanoid` y el detalle HD de `src/6zu_hd.js`) para crear sprites, ropa, NPCs y criaturas nuevas. No partas de estilos anteriores a la v4.0.
- Respeta `FACE` en `src/32_art_chars.js` (cabeza 2 px más alta, ojos 2×3 bajo el flequillo, boca de 2 px, pelo con volumen y cintura en las mujeres) y las etiquetas de capa `TG(n)` para que el detalle HD se aplique.
- Mantén el detalle HD suave y continuo: sin puntadas punteadas ni líneas claras en cada cambio de sombra (nada de "cuadrículas blancas").
- Antes de un cambio visual grande, haz una muestra dibujada con el propio motor y compárala con la referencia.
- Hay 10 estructuras de cuerpo de hombre y 12 de mujer (`BODY_T` en `src/6zw_bodies.js`, ampliado en `src/6zyzx_v445.js` y `src/6zzzzzk_cuerpos.js`; la 0 es la clásica). Se añaden siempre al final (los índices viejos no cambian) y `FIT_BODIES` las incluye todas. La forma de ojos se elige aparte (`app.eyst`, `src/6zzzzzl_ojos.js`). Ropa, armaduras, cosméticos, peinados y armas nuevos deben verse bien en todas: usa las medidas del dibujo (`tw`, `th`, `hx`, `hy`, `FACE.ey`, `B.*`), no números fijos. Revísalo con `tools/dev/grid.py` y `tools/dev/mock.py`.
- Ajuste automático (`src/6zx_fit.js`): lo que va en la cabeza se dibuja para la cabeza clásica y se escala solo a cada estructura (y se encoge si un sombrero alto no cabe en el cuadro); lo pegado a la cara (gafas) usa la línea de los ojos. Un cosmético nuevo que reutiliza un tipo existente (`k`) se adapta sin hacer nada.
- Para un tipo de prenda nuevo usa `fitKind(ranura, k, (p, A, spec) => ...)` y dibuja solo con los anclajes de `A` (`hx`, `hy`, `hrx`, `hry`, `headTop`, `ey`, `eyes`, `tx0`, `tw`, `torsoTop`, `th`, `waistY`, `shL`, `shR`, `shY`, `legTop`, `base`, `side`, `up`, `d`). Opciones `{ face }`, `{ float }` y `{ skin }`.
- Antes de publicar ropa, armaduras, cosméticos o alas nuevas, pasa `python3 tools/dev/fitcheck.py file://$PWD/dist/test.html out` (también corre en `tools/dev/reg.sh`). Debe decir 0 avisos en estructuras nuevas.
- No borres estructuras ni cambies la clásica. La estructura Héroe copia los ojos de la referencia de Sergio (ceja de 3 px del color del pelo, 1 fila de piel, ojo 2×2 con brillo arriba a la izquierda, boca de 1 px).

## Versiones y actualizador interno

- La versión del juego y del APK está en `src/6zv_update.js` (`GAME_VER`, `GAME_BUILD`). `tools/apk/build_apk.py` la lee de ahí.
- Para publicar una versión: sube `GAME_VER`/`GAME_BUILD`, añade su entrada al principio de `CHANGELOG` (español e inglés), actualiza el pie `tfoot` de `template.html` y ejecuta `python3 tools/dev/release.py`. Sube `update/` a la rama `main`: los teléfonos leen `update/version.json` en raw.githubusercontent.com. Desde la 6.56 `update/` lleva `thebound.html` y `thebound.html.gz` (descarga comprimida); sube siempre los dos. Desde la 8.26 lleva además los paquetes `enemigos-*.pak` (dibujos de los enemigos): súbelos también, a los dos repositorios.
- La página debe tener solo caracteres Latin-1 (`build.py` escapa el JS y tiene un `assert`): el actualizador la guarda como texto en IndexedDB y con un solo carácter > U+00FF ocupa el doble y falla (límite ~133 MB). En `template.html` usa `&#x…;` (o `\XXXX` en CSS) para los símbolos.
- Sergio autoriza fusionar siempre: al terminar una versión, abre el pull request a `main` y fusiónalo tú mismo sin preguntar.
- Sube `UPD_MIN_APK` solo si cambia la parte Android (`tools/apk/`). Entonces hay que instalar el APK nuevo a mano.
- Firma el APK con la clave del APK original (`THEBOUND_KEYSTORE` y `THEBOUND_SIGNING_PASSWORD`). Nunca la subas al repositorio. La clave antigua (de la 4.3) se perdió; el 2 de diciembre de 2026 Sergio aprobó crear una clave nueva (alias `thebound`), que guarda él (Drive). Los APK firmados con ella no se instalan encima de los antiguos: hay que desinstalar antes (guardar la partida en la nube o con código). Quien ya tiene el juego sigue actualizándose por el actualizador sin reinstalar. Si Sergio no puede dar la clave, pregúntale antes de crear otra.
- **Dónde están las claves de firma (APK original de amigos y Play Store):** en el Google Drive de Sergio, carpeta privada **«The Bound – claves»** (id `1MkxuXlEXeTb74IEnQtcOY1WWhofnbP4U`, con «I» mayúscula después de `74`). Contiene `thebound.jks` + `clave-apk-original.txt` (APK original, alias `thebound`), `thebound-play-upload.keystore` + `clave-play-upload.txt` (Play Store, alias `upload`) y `LEEME.txt`. Con el conector Google Drive, bájalas a una carpeta temporal solo para firmar y bórralas después; nunca al repositorio ni al chat. Si el conector no está, pide a Sergio que lo conecte en claude.ai y abra un chat nuevo.
- Prueba del actualizador: `python3 tests/upd.py file://$PWD/dist/test.html out.png`.

## PvP

- El equilibrio entre clases a nivel máximo se mide con `python3 tools/dev/pvp.py file://$PWD/dist/test.html` (`--raw` sin ajustes, `--solve` sugiere multiplicadores).
- Los ajustes solo de PvP están en `src/6zyb_pvp.js`: `PVP_CLS` (daño por clase), `PVP_HEAL` y `PVP_HEALC` (curas y escudos durante un duelo). No toques el daño contra monstruos para equilibrar el PvP.
- Al añadir habilidades, armas o pasivas que cambien el daño, la vida o las curas, vuelve a pasar `pvp.py --solve` y actualiza `PVP_CLS`. La fuerza media de cada clase debe quedar entre 0,9 y 1,1.

## Trabajos y actividades

- Los oficios y actividades se juegan dentro del mapa (joystick, ⚔, NPCs y objetos en el mundo), nunca en ventanas/modales. Solo la lotería y la piñata pueden usar ventana. Usa el estado `ACT` de `src/6zz9zzzz_enjuego.js`.
- Excepción pedida por Sergio (7.26): la cocina de casa y la caja del supermercado se juegan a pantalla entera, con el dedo, en el lienzo `CK` de `src/6zzzzzzzzzzzzz_v726b_pantalla.js` (`ckOpen(pantalla)`, botones con `ckBtn`, mano con `ckHand`). Un oficio nuevo a pantalla entera solo si Sergio lo pide; usa ese mismo lienzo, no ventanas HTML.

## Regla permanente de Sergio: máxima calidad HD y sin lag (desde 7.66-7.67)

- Todo lo nuevo o renovado (mapas, interiores, muebles, suelos, paredes, objetos, NPCs, efectos) se hace con la **mejor calidad posible en HD**, como el restaurante y la sede del gremio de la 7.66 (`src/6zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_v766_restaurante.js`): pixel art moderno a doble resolución, con sombreado suave, brillos, contorno y detalles (mantel, vela, vetas de madera, ribetes dorados…), nunca bloques planos.
- Técnica de referencia: suelo y paredes por casillas precalculadas a 2× (`rs7TileKey`/`rs7Tile`, `sd7Tile`) que salen directas de `hookAround('renderChunk')`; muebles como entidades `type: 'rs7f'` dibujadas a 2× en `hookBefore('drawEnt')` (`RS7_ART`, `r7Art`), con el objeto del mapa invisible (`rs7_inv`) para la colisión y la acción. Reutiliza esas funciones en lugar de crear otras.
- **Siempre revisar que no cause lag** antes de publicar: medir con CPU ×4 (CDP `Emulation.setCPUThrottlingRate`) los fps, el tiempo de `update`/`render` y el peor fotograma al entrar, y compararlo con la versión anterior (ver `perf766.py` en la 7.67 de `docs/NOTAS.md`). Nada de degradados, `getImageData` ni texto/emojis con `fillText` en cada fotograma: guárdalos en lienzos (`r7Glow`, `r7Txt`); el arte pesado se prepara en ratos libres (`r7Warm`) y se respeta el modo optimizado (`OPT.on`) y `HDS`.
- Muestra el resultado con capturas a `deviceScaleFactor: 2` antes de publicar.
- **En cada actualización (pedido de Sergio, 7.73):** compara los fps con la versión anterior antes de publicar, con la calidad automática apagada, a CPU ×1, ×4 y ×6 (gama alta, media y baja) en un pueblo con mucha gente (Albor), el Velo Roto, el mar y un interior (`ab.py`/`tiers.sh` de la 7.71 en `docs/NOTAS.md`). Si lo nuevo baja los fps o da tirones, arréglalo antes de publicar. La calidad automática va paso a paso (7.74): modo ligero (< 34 fps) → dibujos HD de aldeas apagados (< 28) → modo optimizado (< 22), y ningún modo frena a 30 fps salvo la casilla «Limitar a 30 FPS».

## Regla permanente de Sergio: diseño de los enemigos (24 dic 2026)

- Los enemigos y jefes van **bien diseñados y detallados, como los dibujos HD de la 7.11 (Rey Slime, Ent, Ignaroth, Faraón, Seraviel…) y el Guardián Astado de la 8.23**: que cada uno **se distinga** a primera vista por su silueta, sus colores y sus detalles. No importa que parezcan algo 3D por la profundidad.
- **Solo los enemigos.** Los NPC y los jugadores siguen con su diseño normal (chibi HD del motor), igual que lo demás.
- Los nuevos se hacen con el taller `tools/art/px3d/` (frente, perfil y espalda de verdad, caminata y ataque animados, sin lag con `PX3`). Los slimes y la nube viva se quedan como están.
- Un dibujo existente solo se sustituye si Sergio ha visto el antes y el después.
- **No se tocan:** slimes y Reina Slime, tribus (`rz8_*`), franquicias (mar Dawn y demás) ni Krampus. Ya están todos hechos (8.29).
- **Tampoco se sustituyen los que usan su lámina original (r143: Huargo Espectral, Lobo Nocturno, Vael, Morena Verde…)**: a Sergio le gustan tal como son (en la 8.32 pidió rehacer enteras 21 concretas, Volcanus entre ellas, y las 19 de Tierras Tejidas; lista en `docs/NOTAS.md`). Si se hace una versión nueva, sale **junto a la lámina, al 50 %** (`PX3_DOBLE`, como los gólems y el Lobo Nocturno de la 8.30), nunca en su lugar. Se mejora cómo se dibujan y se mueven (`src/6zz9zz1_r143_runtime.js`), no el dibujo. Detalle en `docs/NOTAS.md`.
- **Los 4 estilos de The Bound (Sergio, 25 dic 2026; el cuarto, Ventisca, 26 dic 2026; no mezclarlos en un mismo enemigo):**
  1. **Estilo The Bound**: el original del juego y su base; **no se pierde nunca**. Lo llevan **todos los jugadores, la ropa y los NPC**, y en enemigos, los que se dibujan como Krampus (formas dibujadas por el propio juego a 2×, `src/…_v810h_krampus.js` y `tools/art/clasico/`).
  2. **Estilo Esculpido**: con volumen y textura, como el Guardián Astado y los 92 de la 8.24 (`tools/art/px3d/`, sin `fin`). Para **enemigos que no son humanos**: es donde va la mayoría. Los que ya están así no se cambian.
  3. **Estilo Poligonal** (Sergio también lo llama «diagonal»): facetas planas como un juego 3D antiguo (`@modelo(..., fin='poli')`, piezas en `modelos_10_humanos.py` y `modelos_11_humanos.py`). Para **enemigos humanos**.
  4. **Estilo Cómic a tinta** (Ventisca lo eligió entre tres nuevos para el payaso del circo, 8.50): contorno negro grueso, sombras de negro puro con rayas de tinta y pocos colores vivos (`tools/art/estilos/payaso.js`, `E = 'tinta'`; `hornear.py` saca la hoja `PX3`). El mismo archivo dibuja también «serie animada» y «pintado», que no se usan salvo que lo pidan. Solo para los enemigos que pidan con él.
  - («Tallado» = Esculpido con facetas, `fin='talla'`: le gustó, pero no se usa salvo que lo pida.)

## Regla permanente de Sergio: efectos de las habilidades (25 dic 2026)

- Toda habilidad nueva (de clase, temporada, transformación, arma o jefe) lleva sus **efectos en el estilo The Bound**: pixel art HD a 2× con los colores del juego, silueta clara, brillo y contorno, como los de las habilidades navideñas (`src/…_v812c_xsk_hd.js`) y las de Krampus. Nada de círculos lisos ni brillos genéricos.
- El efecto se entiende solo con verlo: carga, golpe y final, y coincide con lo que hace la habilidad (alcance, zona, congelar, quemar, curar…).
- **Si no llega al nivel, no se deja a medias**: se prueba algo nuevo para mejorar el estilo (más cuadros, otra forma, partículas con dibujo propio, luz) y se enseña a Sergio el antes y el después.
- Sin lag: los dibujos se preparan una vez en lienzos, con un máximo de partículas, y se respeta el modo optimizado. El efecto va en una capa aparte del personaje.

## Regla permanente de Sergio: escenas y cinemáticas (25 dic 2026)

- Mientras dura una escena **el tiempo se para** para quien la ve (`src/…_v832a_pausa.js`), también online y en multijugador local, y siempre se puede saltar.
- **Nunca se queda inmortal después**: una escena nueva cuelga de `SCENE` y se cierra sola si te trasladas, mueres o se queda a medias. Añade su caso a `tests/escena_pausa.py` (`URL 0` y `URL 1`).

## Regla permanente de Ventisca: cuerpos, pelo y auras

- Todo personaje, cosmético, pelo y aura debe seguir las **estructuras femeninas y masculinas (todas las de `BODY_T`)**, en cuatro direcciones, con el motor original (`drawHero`, `hdDetail`, atlas y anclajes). No sustituir caras, proporciones ni sprites por figuras genéricas.
- Las auras cosméticas usan el fotograma final del atlas y sus medidas; no hacer una máscara fija por peinado. Los peinados futuros deben adaptarse sin registrar otra aura. Mantener VFX y sprite en capas separadas, cachés limitadas y modo optimizado.
- Guardar auras cosméticas en `cosAuraOwn`/`cosAura`. **No reutilizar `P.auras`**: contiene efectos temporales de habilidades. Usar el oro existente; no añadir otra moneda ni modificar estadísticas para estas auras.

## Herramientas y barra de abajo (desde 5.64)

- Hachas, picos y cañas se equipan en el inventario (`P.tEq`) y se usan con su casilla de la barra (🪓 `hbAxe`, ⛏ `hbPick`, 🎣 `hbRod`); ⚔ no recolecta. Toda herramienta nueva debe ser `it(id, { t: 'tool', tool: 'tala' | 'mineria' | 'pesca', power, lv, icon })` para que funcione sola con su casilla. Recursos de nivel 12+ piden `toolNeed(job, tier)`.
- Al añadir oficios, aparecen solos en ▦ Atajos › ¿Qué hago ahora? (sección de oficios, `src/6zzz8_v567.js`); dales `JOB_GUIDE[k]` con `how` y `find` para que salga cómo y la flecha.


## Ciudades y vida diaria (desde 5.74-5.76)

- Lo de las ciudades (Lima, Lima Norte, Trujillo, Cusco, Machu Picchu, México, España), la familia y la vida diaria se explica en Lupa › 🏙 Ciudades y vida (`LUPA_CIU` en `src/6zzzk_v576_barrios.js`). Todo evento o sistema nuevo de ese tipo debe tener su entrada ahí y, si pasa hoy, salir en «Hoy en las ciudades».
- Horarios y multitud: `V74_CITY` y `v74Dens` (`src/6zzzi_v574_vida.js`); un mapa de ciudad nuevo se añade a `V74_CITY` con la expresión de sus NPCs de multitud y su NPC ancla. Las entidades nuevas que no sean objetos del mapa no deben tener el campo `k` (el render lo trata como objeto).

## Código sin apilar: ganchos (desde 6.12)

- No añadas envolturas nuevas del tipo `calcStats = function () { const r = _cs(...) ... }`. Muchas funciones ya tienen 40-70 capas (`drawEnt`, `killMob`, `calcStats`, `interactTarget`…).
- Usa los ganchos de `src/00h_hooks.js`: `hookBefore(nombre, f)` (devuelve `HOOK_SKIP` para no ejecutar la función), `hookAfter(nombre, (resultado, ...args) => …)` (si devuelve algo, sustituye el resultado) y `hookAround(nombre, (next, ...args) => …)`. `src/zz_hooks_fin.js` los instala en una sola capa al final; se comportan como la envoltura más externa. Un gancho que falla no rompe el juego (avisa con `errOnce`).
- Solo sirven para funciones globales declaradas con `function`. No cambies envolturas antiguas que funcionan solo por cambiarlas.
- `python3 tools/dev/capas.py` (también en `tools/dev/reg.sh`) avisa si una función gana envolturas sobre `tools/dev/capas_ref.json`.

## Pruebas antes de publicar (desde 6.12)

- `bash tools/dev/reg.sh out` (regresión, ropa, capas y doble toque: `tests/doble_toque.py` busca recompensas de diálogo que se cobran dos veces) y `python3 tests/upd.py file://$PWD/dist/test.html out.png`.
- Partidas antiguas: `python3 tests/saves.py file://$PWD/dist/test.html` carga partidas de versiones viejas (de `update/thebound.html` del historial) y comprueba que se juegan y se vuelven a guardar.
- Acciones del mapa en su sitio: `python3 tests/xact_sitio.py file://$PWD/dist/test.html` va a cada objeto con acción de cada mapa y la usa.
