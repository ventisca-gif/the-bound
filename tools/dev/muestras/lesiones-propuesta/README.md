# Propuesta visual de lesiones (base 6.81)

Muestra solicitada por Ventisca. No es una actualización del combate ni está activada en la APK.

## Sistema existente revisado

`src/6zz6_v459.js` guarda una única lesión en `P.inj={k,d}`: contusión, cojera o `rota`. `injMaybe(m,dmg)` requiere diferencia de nivel >=15 **o** daño real >=25 % de vida máxima. Para la fractura, además, diferencia >=25 o daño >=35 %, con tirada menor de 0,04. Las lesiones menores usan los siguientes umbrales 0,12 y 0,30. Una lesión de menor o igual severidad no sustituye a la actual.

La fractura existente reduce velocidad al 40 % y ataque al 90 %, dura cuatro días y cuesta 3.000 de oro curar con Iris. El sistema aún no distingue lado, brazos ni dos piernas. La animación actual de `drawEnt` aplica escala vertical 0,58–0,72 y cizallamiento al contexto entero: también deforma cara, ropa y demás capas.

## Muestra

- Sano (referencia nativa), una pierna (apoyo asimétrico/cojera y venda), un brazo (codo flexionado en cabestrillo), dos piernas (cuerpo bajo, piernas detrás y tracción alternada de brazos), dos brazos, y combinación piernas + brazo.
- Usa `drawHero`, `bodySpec`, anclajes `p.meta`, paletas de la ropa base y `hdDetail`/`hdOrn`. Recompone torso y miembros con articulaciones; la cabeza y el pelo se copian sin cambiar tamaño. Cabello largo conserva el diseño original.
- Todas las 10 estructuras masculinas y 12 femeninas; frente, espalda e izquierda/derecha reales. Ningún cambio a estadísticas, reglas, controles, guardado o código de producción. La muestra no pretende validar todas las prendas especiales ni transformaciones.
- `ejemplo.gif`: comparación animada masculina/femenina. `todos-masculinos.png` y `todos-femeninos.png`: una fila por estructura, seis estados. `cuatro-direcciones.png`: muestras de cojera, cabestrillo y arrastre en ambos sexos.

## Reproducir

Con Playwright, Pillow y Chrome: `python3 tools/dev/lesiones_muestra.py file://$PWD/update/thebound.html`. Se puede indicar `THEBOUND_CHROME` si el ejecutable tiene otra ruta.

Verificación: 22 cuerpos × 4 direcciones × 5 lesiones × 4 fotogramas = 1.760 casos. Compara los píxeles de cabeza con el original HD en cada caso; no se aplastan. Resultado en `resultado.json`.

Para una integración posterior habría que ampliar el estado por extremidad y su migración, curación/doctor, estadísticas, poses de reposo/ataque y presencia online, y sustituir la deformación antigua. Esta rama conserva únicamente la propuesta visual solicitada.
