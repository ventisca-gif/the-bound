# Muestras y comparación 6.78

`ocho-tecnicas-motor.gif` y `.png` usan los mismos pintores de atlas y efectos que el juego. La composición amplía los sprites para revisar el arte; no representa el alcance de las técnicas. Las capturas `*-efectos.png` y las de `controles/` pertenecen al juego en ejecución.

`comparacion-nivel700.json` reutiliza el modelo de rotación de `tools/dev/pvp.py`, a nivel 700, con el mismo equipo, atributos, ascensión y maestría para las siete formas. No es una medición de daño final contra un monstruo concreto. Titán Astral queda ligeramente primero al combinar daño y resistencia (score), Coloso tiene mayor daño por segundo y golpe básico, y Prisma tiene la defensa más alta. El orden depende del criterio y del objetivo.

Pruebas: 32 fotogramas RGBA, ocho efectos distintos, orientación de puños en cuatro direcciones, iconos correspondientes y limpieza de auras al volver a humano. Los controles heredados prueban impactos/estados, guardados y progresión por nivel. No cambian daño, estadísticas, recargas ni coste de maná.
