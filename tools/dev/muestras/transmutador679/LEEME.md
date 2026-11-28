# Corrección de efectos visibles 6.79

La prueba `visible679.py` usa toques reales en los ocho botones e instrumenta exclusivamente el `ctx` del lienzo del mapa: exige drawImage con el atlas nuevo, alpha mayor que cero y coordenadas dentro del lienzo físico (incluido su escalado HD). También separa el proyectil de la animación de lanzamiento y comprueba los puños básicos.

La prueba falla al ejecutar el HTML publicado de la 6.78 (timeout sin llamadas visibles al atlas nuevo) y pasa con la 6.79. `canvas-visible.json` registra los dibujados y las ocho capturas `*-juego.png` muestran el juego completo, sin usar el pintor aislado de las muestras anteriores.

Causa corregida: el gancho antiguo de drawFx consumía todos los efectos tm*, incluidos los que no sabía dibujar. Ahora delega los tipos desconocidos tras restaurar el contexto. El dibujador antiguo del escupitajo también deja pasar el proyectil al nuevo atlas cuando está listo.
