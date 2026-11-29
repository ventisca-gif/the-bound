# Muestra de las veinte técnicas con el motor original

Prototipo visual solicitado por Ventisca: recrea los ataques de las cinco frutas con Pix, sus polígonos, trazos, elipses, paletas y sombreado. No incorpora imágenes generadas de ataques. Conserva personajes, controles y técnicas de 6.83. Esta rama es una muestra para revisar, no una publicación nueva del actualizador.

- Hie Hie: sable con facetas, faisán con plumas y cola, pilares de hielo y suelo de escarcha.
- Goro Goro: descarga ramificada, pilar eléctrico, dragón con cuernos y colmillos y esfera Raigo.
- Suna Suna: cuchilla con arena, tornado con escombros, arena movediza y terreno fracturado.
- Nikyu Nikyu: huella de presión, seis huellas, cúpula de repulsión y Ursus Shock.
- Ito Ito: cinco hilos de colores, látigo, jaula de hilos y dieciséis puntas convergentes.

Cada técnica tiene doce fotogramas deterministas. Se generan solo al necesitarlos y se reutilizan mediante caché LRU de hasta 64 cuadros (192²); no se crean imágenes ni partículas sin límite. El personaje se dibuja por separado con buildHeroAtlas/atlasBlit. No cambia el daño, área, maná, recarga, progresión, guardados o protocolo NFX.

## Comparación medida del paquete

| Contenido | 6.83 con atlas | Muestra nativa |
|---|---:|---:|
| Juego sin comprimir | 62.619.875 bytes | 54.055.319 bytes |
| Descarga gzip nivel 9 | 41.949.851 bytes | 35.455.081 bytes |

Ahorro: 8.564.556 bytes sin comprimir y 6.494.770 bytes de descarga. El nuevo dibujador ocupa 12.780 bytes. La demostración independiente mide unos 94 KB, incluidos los personajes originales dibujados por el motor. Estas medidas no equivalen al almacenamiento total de Android, que incluye APK, cachés y partidas.

## Muestras y reproducción

- [Vista general animada de las veinte técnicas](../tools/dev/muestras/fruits-native/all.gif)
- [Hie Hie](../tools/dev/muestras/fruits-native/hie.gif), [Goro Goro](../tools/dev/muestras/fruits-native/goro.gif), [Suna Suna](../tools/dev/muestras/fruits-native/suna.gif), [Nikyu Nikyu](../tools/dev/muestras/fruits-native/nikyu.gif), [Ito Ito](../tools/dev/muestras/fruits-native/ito.gif).
- [Demostración HTML sin conexión](../tools/dev/muestras/fruits-native/frutas-motor.html): cinco frutas, cuatro direcciones, cuerpo masculino/femenino y pausa. Los efectos se calculan con el mismo código Pix del juego; las pequeñas imágenes de personajes son exportaciones de sus atlas nativos.
- Fuentes: src/6zzzzzzzz_fruits684_native.js y src/6zzzzzzzz_fruits683_visual.js. Las fuentes de los atlas anteriores quedan en tools/art para comparar, pero sus cinco módulos se excluyen del juego.
- Compilar: `python3 build.py`.
- Pruebas y muestras: `python3 tests/fruits/native_preview.py file://$PWD/dist/test.html tools/dev/muestras/fruits-native`.
- HTML independiente y tamaños: `python3 tools/dev/fruits_native_demo.py file://$PWD/dist/test.html`.

Verificación: veinte botones reales dibujan en el mapa; 240 fotogramas distintos y reproducibles; ochenta casos de habilidad/dirección; estado del lienzo y atlas del personaje conservados; caché limitada a 64. Renderizado inicial mediano ~0,4 ms y percentil 95 ~1,6 ms en la máquina de prueba; no es una medición de rendimiento de un teléfono. El HTML se probó en vista móvil, con las cinco frutas, cuatro direcciones y dos personajes. La batería de comportamiento de frutas admite ambos dibujadores.
