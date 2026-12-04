# The Bound · edición Play Store

Versión aparte del juego para publicar en Play Store. **No sustituye al APK original (o de amigos)**: la versión normal
(`python3 build.py`, `dist/thebound.html`, `dist/test.html`, `update/` y el APK `com.thebound.game` con su actualizador)
sigue igual y con todo su contenido. Nunca cambies el actualizador ni el APK original por esta edición.

- Compilar: `python3 tools/play/stubs.py && python3 build.py --play` → `dist/play.html` y `dist/play_test.html`.
- AAB (desde la 1.0.12): `python3 tools/play/build_gradle.py --sdk <SDK de Android> --firmar` (proyecto Gradle en
  `tools/play/android`, con Google Play Billing, AdMob y el aviso de consentimiento UMP). La tienda del juego está en
  `src/6zzzzzzzzzzzzzzzzzz_v731_tienda.js` (Pase › 🛒 Tienda; compartida desde la 7.31: en el APK original todo sale gratis, `TBP_FREE`). Cuentas, cobros y productos: `tools/play/MONETIZACION.md`.
  `build_aab.py` (dex hecho a mano, sin compras ni anuncios) queda como reserva.
- No se copia el código: `build.py --play` deja fuera los archivos de `tools/play/excluir.txt` y añade `tools/play/src/`
  (`pre_*.js` al principio, `post_*.js` antes de `zz_hooks_fin.js`). `tools/play/reemplazos.txt` cambia textos.
- Franquicias: `python3 tools/play/franquicias.py file://$PWD/dist/play_test.html` busca los nombres de `franquicias.txt` en lo
  que se ve (NPCs, cosméticos, objetos, jefes, misiones, peinados, títulos, mapas). Debe decir 0 antes de cada AAB.
  Lo que comparte archivo con lo original se renombra en `src/post_30_sin_franquicias.js` (Neru, materiales del Mar de Dawn).
- Solo en Play (1.0.16): `post_20_npc_motor.js` dibuja con el motor (`drawHero`) los 59 NPCs que tenían otro estilo de
  pixel art (cazadores 0–39, monarcas, Vigías y góticos). El APK original no cambia.
- Fuera: Japón (sus archivos base quedan porque Perú, México y España usan su dibujo; el mapa se bloquea), las idols
  crossover (Miku, Teto, Ado, Neru), todo One Piece (Mar de Dawn, Grand Line, Skypiea, Puerto del Revés, Loguetown,
  tripulación…), frutas del diablo, Engranaje 2 y 4, clase Transmutador y el actualizador interno.
- Se quedan: Perú, México, España, Brasil y las transformaciones originales.
- Peinados con nombre de anime: mismo dibujo, otro nombre (`post_00_play.js`).
- Paquete propio para Play Store (no `com.thebound.game`), versión `PLAY_VER`/`PLAY_BUILD` en `tools/play/src/pre_02_version.js`.
- Partidas importadas de la nube: se limpian clase, mapa, objetos y fruta que no existen en esta edición.
