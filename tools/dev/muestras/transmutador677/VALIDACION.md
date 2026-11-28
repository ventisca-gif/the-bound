# The Bound 6.77 — Insecto y Forma pequeña

Base remota verificada: aa0532d (6.76, build 298), 28 de noviembre de 2026.

Pruebas aprobadas en esta continuación:
- Compilación completa, 459 archivos JavaScript.
- tests/transmutador/forms677.py: cuatro direcciones con joystick táctil, ataque nativo, ocho técnicas, estados, vuelo, regreso humano, selección guardada y daño creciente en niveles 1/100/300/500/700.
- tests/transmutador/browser.py: creación, formas anteriores, controles, equipo humano y retratos.
- tests/saves.py: partida 6.76 de nivel 700 conservada en 6.77.
- tools/dev/fitcheck.py --strict: 2 043 prendas, 1 329 900 dibujos, cero avisos.
- Paquete update/: tamaños, SHA-256 y descompresión gzip verificados.
- tools/dev/pvp.py: Transmutador 0.998745; todas las clases entre 0.99 y 1.01.

La prueba completa del actualizador tests/upd.py pasó al repetirla: descarga gzip, reinicio, conservación de oro/partida, rechazo por SHA-256 incorrecto, aviso de APK mínimo, rollback por arranque fallido y por timeout, y fallback de gzip dañado a HTML. errs: []. Resultado completo en updater-result.txt. Regresión general terminada: sin PAGEERROR ni envolturas nuevas, ajuste estricto sin avisos y sin premios duplicados. La prueba de todos los NPCs informa dos definiciones antiguas sin lines (glp_broker/glp_warden), que ya estaban en 6.76 y no son cambios de esta versión. Interacciones de todos los mapas: RESULTS vacío, cero fallos.

Publicación mediante la conexión autorizada de GitHub: PR #293. El servidor compila, comprueba formas/combate/PvP, partidas y capas, y valida la actualización y su recuperación antes de generar update/.
