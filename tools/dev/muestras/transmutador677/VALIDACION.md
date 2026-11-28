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

La prueba completa del actualizador tests/upd.py pasó al repetirla: descarga gzip, reinicio, conservación de oro/partida, rechazo por SHA-256 incorrecto, aviso de APK mínimo, rollback por arranque fallido y por timeout, y fallback de gzip dañado a HTML. errs: []. Resultado completo en updater-result.txt. Regresión general e interacciones de mapas pendientes de resultado final.

Publicación pendiente: git push no dispone de credenciales y el navegador muestra GitHub sin sesión iniciada. No se solicitó autorización al conector, por petición del usuario. El código y los archivos update/ están preparados; no están publicados en main.
