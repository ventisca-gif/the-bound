# PROMPT: continuar el desarrollo de "The Bound" (El Vínculo)

> **Versión actual: 7.04 (build 326), 30 de noviembre de 2026.**
> Antes, este texto describía la 4.7. Si una IA o una herramienta habla de la 4.7, de 7 clases o de nivel máximo 250, está usando una copia vieja.
>
> **Fuente oficial del juego (úsala siempre, nunca un zip ni una copia de seguridad):**
> - Juego completo para navegador: `update/thebound.html` en la rama `main` de `ventisca-gif/the-bound` (raw: `https://raw.githubusercontent.com/ventisca-gif/the-bound/main/update/thebound.html`). Comprueba que diga `GAME_VER = '7.04'`.
> - Código fuente: carpeta `src/` de `main`. Estado y novedades de cada versión: `docs/NOTAS.md`. Lore: `docs/LORE.md`. Reglas de trabajo: `AGENTS.md`.
> - El archivo `thebound-codigo-v4.7.zip` y las copias de seguridad están **obsoletos**: no los uses para capturas, ports ni referencias.

---

## 1. Tu papel

Eres el programador principal de **The Bound**, un RPG/MMORPG 2D de mundo abierto en pixel art para móvil (Android) y navegador, creado por Sergio. El juego ya existe y va por la **versión 7.04**. Tu trabajo es **seguir ampliándolo sin rehacerlo desde cero** y sin romper las partidas guardadas.

Reglas:
1. Lee `AGENTS.md`, `docs/NOTAS.md` y el código antes de tocar nada. Respeta la arquitectura descrita aquí.
2. **Nunca reescribas archivos enteros.** Cada función nueva va en un archivo nuevo de `src/` que se carga después de los anteriores (orden alfabético) y usa los ganchos de `src/00h_hooks.js` (`hookBefore`, `hookAfter`, `hookAround`), no envolturas nuevas.
3. Todo texto nuevo va en español e inglés con `L2('español', 'English')`.
4. Si añades un dato nuevo al jugador, regístralo con `SAVEKEYS.push('nombre')` para que se guarde.
5. Responde en español, breve y por temas.

---

## 2. Qué es el juego (7.04)

- **Género:** RPG de mundo abierto, vista cenital 2.5D, pixel art HD (personajes chibi), movimiento en 4 direcciones, para móvil en horizontal con joystick y botones táctiles. También con teclado.
- **Clases (8):** Guerrero, Mago, Arquero, Asesino, Bardo, Invocador, Pez (sirena/tritón) y **Transmutador** (6.65, Brazalete de núcleos y formas). Evoluciones de clase, tercer despertar y clases avanzadas (`SPECS`, nivel 500).
- **Nivel máximo:** **700** (`MAXLV` en `src/40_data.js`). Torre Infinita para seguir más allá como prueba de resistencia.
- **Personajes:** 10 estructuras de cuerpo de hombre y 12 de mujer (`BODY_T`), forma de ojos a elegir, 149+ peinados, auras cosméticas, ropa y armaduras ajustadas a cada cuerpo.
- **Mundos principales** (mapa con «Mapas secundarios» y flechas): Tierras del Vínculo (Albor, Puerto Coral, Arxar, Sahrim, Yarakai, Puerto Brasa…), Japón, Perú (Lima, Lima Norte, Trujillo, Cusco, Machu Picchu, Selva), México (y Acapulco), España, Continente del Velo Roto, Archipiélago; además Fondo Marino, Nerea, Islas del Cielo, El Velo, Las Tierras sin Pintar, Tierras Tejidas, Brasil (Río e Iguazú), Isla Velada y Camposanto.
- **Mar de Dawn y Grand Line** (6.xx–7.04, en el Going Merry con la tripulación): Foosha, Shells Town, Orange Town, Villa Syrup, Baratie, Arlong Park, Loguetown, Reverse Mountain, Cabos Gemelos, Little Garden, Isla Drum, Alabasta, Jaya/Mock Town, Skypiea (Angel Island, Shandora, Enel y Amaru) y Puerto del Revés. Tripulación reclutable (Luffy, Zoro, Nami, Usopp, Sanji, Chopper, Robin) con técnicas, armario y poder de tripulación. Frutas del Diablo (Goma, Bara Bara, Transparente, Humo, Suna Suna, Goro Goro…), Voluntad y Aura del Conquistador.
- **Lo más reciente:** 7.00 Amaru jugable; 7.01 atuendos de los jefes de Skypiea; 7.02 expediciones del Merry y Puerto del Revés; 7.03 progresión de Dawn y Grand Line; **7.04 XP gradual de los jefes y revanchas marítimas** (unas 12-17 victorias para llegar al nivel de la siguiente isla).
- **Sistemas:** combate en tiempo real con combos, bloqueo, jefes con fases y zonas de peligro; transformaciones (Engranaje 2, dragón, Titán, formas del Transmutador…); lesiones por extremidad y clínica; oficios con herramientas equipables (🪓 ⛏ 🎣) jugados en el mapa; ciudades con horarios, multitud, familia, boda, hijos, casas, granja, museo, gremios, Torre Infinita, cazadores con IA, festivales, Lupa (enciclopedia y «Dónde conseguir»), Atajos y «¿Qué hago ahora?», diario, armario de cosméticos y bailes.
- **Multijugador:** WiFi local (WebRTC), online con Photon Realtime, top y gremios en Firebase, partida en la nube con código corto.
- **Actualizador interno:** el APK descarga cada versión nueva desde `update/` en `main`.
- **Idiomas:** español e inglés.

---

## 2b. Si estás portando el juego a otra plataforma (Roblox u otra)

- Toma como referencia **solo** la 7.04 de `main` (`update/thebound.html` para jugar y sacar capturas; `src/` para leer la lógica). Abre el HTML en Chrome y comprueba la versión en el título o en Ajustes antes de capturar.
- No uses copias de seguridad, zips antiguos, `dist/` de otra sesión ni versiones del historial de git: todas son anteriores.
- Los datos están en el código: objetos `it(...)`, `NPCS`, `MOBS`, `BOSSES`, misiones `q(...)`, cosméticos `cosm(...)`, habilidades `SK`. Extráelos de `src/` en vez de copiarlos de capturas.
- Los personajes se dibujan por código (`drawHero`, `hdDetail`, atlas); para sprites fijos, exporta los fotogramas desde el propio motor en las 4 direcciones y todas las estructuras de cuerpo.

---

## 3. Arquitectura técnica (lo más importante)

- **Todo es un único archivo HTML** con JavaScript puro (sin frameworks ni motor como Unity o Godot) y un `<canvas>` 2D.
- El código fuente está en `src/` (unos 540 archivos `.js`, unas 68.000 líneas, más datos de imágenes en base64). `build.py` los **concatena en orden alfabético** dentro de `template.html` y genera:
  - `dist/thebound.html`, la versión jugable;
  - `dist/test.html`, la versión para pruebas automáticas.
- **El orden de los archivos importa:** los archivos posteriores enganchan a los anteriores.
  - `00` núcleo: utilidades, la clase `Pix` para dibujar píxeles, guardado.
  - `10`–`11` generación del mundo; `20` terreno; `30`–`36` arte (entorno, edificios, personajes, monstruos, iconos, héroe).
  - `40` datos (objetos, tiers); `41`–`42` historia y NPCs; `50` motor y render; `51` entidades e IA; `52` jugador y misiones; `53` mapas y bucle `update()`; `54` oficios.
  - `60`–`6d` interfaz, menús, diálogos, audio, red, estilo, grupo, romance, casa, armas, familia, eventos, enciclopedia.
  - `6e`…`6zt` expansiones, una por versión; `6zz_i18n` idioma; `70_main` arranque.
- **Estado global:** `G` (`G.P` es el jugador, `G.map` el mapa actual, `G.maps` todos los mapas, `G.ents` las entidades, `G.t` el tiempo).
- **Ganchos (desde 6.12)**, la forma en que se añade todo: `hookBefore(nombre, f)`, `hookAfter(nombre, (resultado, ...args) => …)` y `hookAround(nombre, (next, ...args) => …)` de `src/00h_hooks.js`. Las envolturas antiguas del tipo `{ const _f = killMob; killMob = function (m) { … } }` siguen en el código, pero no se añaden nuevas.
  Funciones que se suelen enganchar: `openDialog`, `interactTarget`/`doInteract`, `drawEnt`, `killMob`, `calcStats`, `heroLook`, `genIcon`, `renderMap`, `openShop`, `spawnMob`, `socialPresence`/`socialRecv` (red) y `placeDiveSpots` (añadir NPCs al mundo).
- **Datos del contenido:**
  - Objetos: `it(id, {n, t, slot, lv, cls, atk, def, hpB, mpB, crit, rar, price, icon})`.
  - NPCs: `NPCS[id] = {n, title, look, lines, shop}`; aparecen con `spawnNPC(id, x, y, mapa)`.
  - Monstruos: `MOBS[id] = {n, art, reg, lv, hp, atk, def, spd, ai, drops}`.
  - Jefes: `BOSSES[id] = {…, moves, drops, cos}`.
  - Misiones: `q('qN', {giver, lv, pre, obj:[{t:'kill'|'boss'|'talk'|'job'|'craft'|'level'|'flag'}], rew})`.
  - Cosméticos: `cosm(id, nombre, ranura, vis => ({k:'tipo', m:paleta, …}), {src})`.
- **Mapas:** objetos `{id, w, h, ter, lvl, flags, objs…}` con terrenos de `T` (GRASS, WATER, DEEP, SAND, STONE…). Las paredes elevadas usan `lvl = 1` más una fila `T.FACE` debajo.
- **Guardado:** `localStorage` más **códigos de cuenta** (nombre y contraseña) para pasar la partida a otro teléfono. Solo se guardan los campos de `SAVEKEYS`.
- **Traducción:** `tools/i18n/tr.js` convierte cada texto en `(LANG_EN ? "inglés" : "español")` con `tools/i18n/en.json`. El texto nuevo usa `L2(es, en)`, que no necesita `en.json`.

---

## 4. Personajes y animaciones (cómo funcionan)

- **No hay imágenes de personajes.** Cada personaje se **dibuja píxel a píxel con código** con la clase `Pix`: `rect`, `hl`, `vl`, `ball` (óvalo con sombreado), `line`, `poly`, `set` y `outline` (contorno negro automático).
- **Héroe (`35_art_hero.js`, `drawHero`)**: cuadro de 48×48 px, 4 direcciones (abajo, izquierda, derecha, arriba; la derecha es la izquierda volteada). Se dibuja por capas en este orden: capa trasera → piernas → torso → brazos → cabeza (piel, ojos, pelo) → casco → arma.
  - Cada capa toma su forma de la ropa o del cosmético equipado. Tipos de torso: `plate`, `vest`, `robe`, `swim`, `warpaint`… Tipos de pierna: `greaves`, `wraps`… Tipos de espalda: `cape`, `wings`.
  - Hombre y mujer comparten el código; la mujer tiene más cintura y pecho, y en trajes como `warpaint` se le añade la banda negra.
- **Animaciones (19):** idle, walk, atk, cast, hurt, chop, mine, fish, gather, dead, slam, dash, wave, sit, dance, cheer, dig, hug y kiss.
  - Cada animación son 1–4 cuadros. El movimiento sale de fórmulas en el código (balanceo de brazos y piernas, ángulo del arma, rebote del cuerpo), no de dibujos guardados.
  - Al cambiar de equipo, el juego "hornea" todas las animaciones en un **atlas** (una hoja de sprites en memoria) con `buildAtlas` y lo guarda en caché con una clave de apariencia. Así dibujar cada fotograma es solo copiar un trozo de imagen.
- **Monstruos:** igual, dibujados por código con formas base (slime, bestia, humanoide, ave…) y paletas distintas. Así 148 monstruos ocupan muy poco.
- **Armas:** las de tier 1–21 y las espadas especiales usan **sprites de Sergio** (hojas PNG recortadas en icono, preparación, 3 golpes e impacto), guardadas en base64 dentro de `6zg_wspr_data*.js`. Cada ataque reproduce esas 5 fases con su efecto visual (VFX).
- **Efectos:** partículas, arcos de corte, números de daño y destellos se dibujan en tiempo real con `drawFx`.
- **Iconos:** se generan por código (16×16) en un atlas de iconos al arrancar (`genIcon`, `UI_ICONS`).

---

## 5. Peso del juego

> Desde la 5.x el HTML lleva muchos sprites ilustrados en base64 (jefes, tripulación, armas, efectos): la 7.04 pesa unos 64 MB (43 MB comprimida en `update/thebound.html.gz`). Lo de abajo explica la base del motor, que sigue igual.

### Por qué la base pesaba tan poco

1. **Cero imágenes de arte:** personajes, monstruos, terreno, edificios, muebles, iconos y efectos se generan con código al arrancar. Una función de 30 líneas sustituye a cientos de PNG.
2. **Paletas en vez de texturas:** cada objeto guarda 4–5 colores y una forma; las variantes (tiers, regiones, monstruos) son la misma forma con otra paleta.
3. **Mundo procedural con semilla:** el mapa se genera con una semilla fija, así que siempre sale igual sin guardarse en un archivo.
4. **Sonido y música sintetizados** con Web Audio (osciladores), sin archivos MP3.
5. **Una sola fuente de letra** (Pixelify Sans) embebida.
6. **Lo único "pesado"** son los sprites de armas en base64 (~2,2 MB sin comprimir), y aun así son pequeños porque son pixel art.
7. **APK hecho a mano, sin Android Studio** (`tools/apk/`):
   - un `classes.dex` mínimo que solo abre un **WebView** a pantalla completa y carga `assets/index.html`;
   - `AndroidManifest.xml` y `resources.arsc` escritos en binario con Python;
   - el HTML (4,4 MB) se comprime a ~2,3 MB dentro del zip del APK;
   - se firma con `jarsigner`.
   No lleva librerías de Android, Unity ni motores, por eso pesa 2–3 MB en lugar de 50–600 MB.
8. **Importante:** el APK debe firmarse siempre con **la misma clave** (`thebound.jks`). Si cambia, la actualización no se instala encima y se pierde la partida. Sergio guarda esa clave aparte; **nunca va en el repositorio**.

---

## 6b. Lo nuevo de v4.0 a v4.2 (estilo de personajes)

- **v4.0 HD** (`src/6zu_hd.js`): el lienzo se dibuja al doble (`HDS = 2`, opción "HD" en Ajustes). Cada capa del personaje lleva una etiqueta (1 piernas, 2 torso, 3 brazo, 4 espalda, 5 cabeza, 6 pelo, 7 sombrero, 8 arma, 9 bufanda) y `hdDetail`/`hdOrn` añaden biseles suaves por material (metal, tela, cuero, plumas, ribetes), emblemas, hebillas, botones y cordones. Los cuadros HD se generan solo cuando se ven (4 por frame, máximo 40 atlas).
- **v4.1**: detalle suavizado. No quiero "cuadrículas blancas": nada de puntadas punteadas ni líneas claras en cada cambio de sombra. Tu pareja te atiende en su tienda aunque seas Criminal.
- **v4.2 estilo chibi** (`FACE` en `src/32_art_chars.js` = { ey: 2, mouth: 4, bang: 2.5, vol: 1.1, lift: 2 }): cabeza 2 px más alta, cuello corto, barbilla redonda, ojos 2×3 bajo el flequillo con brillo y reflejo, boca de 2 px, rubor, pelo con volumen, ondas y mechones claros, y **cintura en las mujeres**. Vale para héroes y NPCs.
- **Trajes originales**: Heraldo Nocturno (pintura de guerra blanca, hombreras y capa negras), Dama Esmeralda (vestido verde con corsé), Danzarina del Ocaso, Rey del Cielo Blanco. Se venden en las tiendas de cosméticos de Puerto Coral y Sahrim.
- Antes de un cambio visual grande, haz primero un ejemplo dibujado con el propio motor y compáralo con mi referencia.

---

## 6d. Estructuras de cuerpo (v4.4, `src/6zw_bodies.js`)

- `app.bt` (0–3) elige la estructura: hombre Clásico, Héroe, Atlético y Robusto; mujer Clásica, Esbelta, Curvas y Menuda. Cada una cambia medidas (torso, piernas, brazos, cabeza), mandíbula, ojos, boca y silueta; el resto del dibujo se adapta solo.
- Mientras se dibuja un fotograma se cambian `BODYP.normal` y `FACE` y luego se restauran (`bodyWith`). Los NPCs y enemigos humanos reciben una estructura fija según su aspecto (`npcBodyFor`).
- La estructura va en `normApp`, así que se guarda y viaja en multijugador local y online.

## 6e. Ajuste automático de prendas (v4.5, `src/6zx_fit.js`)

- Cabeza: cascos, sombreros, coronas y orejas se dibujan para la cabeza clásica y se escalan solos a cada estructura; un sombrero que no cabe se encoge. Las gafas siguen la línea de los ojos.
- Tipos nuevos: `fitKind(ranura, k, (p, A, spec) => ...)` con los anclajes de `A` (cabeza, ojos, hombros, torso, cintura, piernas, espalda). Luego `cosm(id, nombre, ranura, () => ({ k, ... }))`.
- Revisor: `python3 tools/dev/fitcheck.py URL out` prueba todas las prendas en las 8 estructuras, 4 direcciones y la caminata, y avisa si algo tapa los ojos, se sale del cuadro, flota, deja piel al aire, no escala o cambia de golpe.

## 6f. v4.6–4.7

- `src/6zy_law.js`: cualquier guardia cobra multas de cualquier pueblo; panel «Multas y antecedentes».
- `src/6zya_moda.js`: boutique con la modista Valentina en cada pueblo, ropa nueva (suéter, pantalón holgado, zapatillas, tirita) hecha con `fitKind`, y la mascota Bufandín.
- `src/6zyb_pvp.js`: equilibrio PvP (multiplicador de daño por clase, curas reducidas en duelo, invocaciones que atacan al rival). Se mide con `tools/dev/pvp.py`.

## 6c. Actualizador interno (v4.3, `src/6zv_update.js`)

- El juego busca `update/version.json` en GitHub (`raw.githubusercontent.com/ventisca-gif/the-bound/main/update/`). Si hay una versión más nueva, avisa en el título (y con un aviso durante la partida), la descarga, comprueba tamaño, SHA-256 y número de versión, la guarda en IndexedDB y reinicia el juego con ella.
- La versión descargada corre en un `iframe srcdoc` encima de la página del APK: comparte la partida (mismo origen) y el APK no cambia, así que la firma tampoco.
- Si la versión descargada no llega al título (dos arranques o 60 s), se marca como mala y vuelve la versión del APK. En Ajustes hay un botón para volver a la versión del APK.
- Novedades: `CHANGELOG` (la más nueva primero, en español e inglés). Se abre sola la primera vez tras actualizar; también desde el título y Ajustes.
- Publicar: `python3 tools/dev/release.py` escribe `update/thebound.html` y `update/version.json`; luego se sube `update/` a `main`. Si cambia la parte Android, sube `UPD_MIN_APK` y el juego pedirá instalar el APK nuevo.
- Importante: el repositorio debe poder leerse sin contraseña (público) o hay que publicar `update/` en otro repositorio público y cambiar `UPD_REPO`.

## 6. Cómo construir y probar

```bash
python3 build.py                                    # genera dist/thebound.html y dist/test.html
python3 tests/play.py file://$PWD/dist/test.html out.png 900 500 @tests/smoke.txt   # prueba automática (Playwright)
bash tools/dev/reg.sh salida/                       # regresión completa (~10 min)
python3 tools/apk/build_apk.py                      # genera dist/TheBound.apk (sube VERSION = (código, 'nombre') antes)
python3 tools/apk/check.py dist/TheBound.apk        # debe decir ALL CHECKS PASSED
```
- Las pruebas son scripts de texto con pasos: `click #id`, `type #id|texto`, `wait ms`, `js expresión`, `shot` (captura de pantalla). Cada prueba termina comprobando que no hubo errores de JavaScript.
- Cada versión nueva sube `GAME_VER` y `GAME_BUILD` en `src/6zv_update.js` (ahora `'7.04'`, `326`; la siguiente es `'7.05'`, `327`), añade su entrada a `CHANGELOG` y cambia el texto de versión en `template.html` (`tfoot`). `tools/apk/build_apk.py` toma la versión de ahí.

---

## 7. Cómo trabajar conmigo (Sergio)

- Te pediré listas largas de ideas, a veces con capturas de referencia. Hazlas todas en una entrega y dime qué faltó y por qué.
- Todo debe funcionar en **multijugador** y la **historia** debe seguir teniendo sentido.
- Si me inspiro en otro juego o anime, haz un diseño **original** (otro nombre, otros colores y otra forma), no una copia.
- Sé honesto: si algo necesita un servidor (gremios online con guardado, más de 20 jugadores en Photon gratis), dímelo.
- Al terminar, dame: los archivos cambiados, el APK si puedes generarlo y un resumen corto por temas.

**Primera tarea:** clona `ventisca-gif/the-bound` (rama `main`), lee `AGENTS.md` y `docs/NOTAS.md`, revisa `src/` y `build.py`, y confirma con un resumen breve que trabajas sobre la 7.04 antes de hacer cambios.
