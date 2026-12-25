# px3d: enemigos esculpidos en 3D y pasados a pixel art

Cada enemigo es un modelo de formas suaves (SDF) con huesos. Se dibuja con trazado de rayos a la resolución final y se cuantiza a rampas de color a mano: sale pixel art con frente, perfil y espalda de verdad, y animación por huesos.

- `motor.py`: formas básicas, trazado, luz, rampas (`mat`) y contorno.
- `px3d.py`: más formas (`Rock`, `Cry`, `Poly`, `Cone`, `chain`), texturas, estado de la animación (`St`) y modelo (`Mdl`, `@modelo`). Animaciones: idle 4, walk 8, atk 8 (golpe en el cuadro 4), hurt 1.
- `modelos_*.py`: los modelos por familias. `modelos_01_blobs.py` (slimes y nube) **no se usa en el juego**: Sergio pidió dejarlos como estaban.
- `prueba.py id1,id2 salida.png`: vista rápida junto al original. `lamina.py "Título" ids salida.png`: lámina de antes y después para enseñar. Las dos necesitan `ORIG` = carpeta con los dibujos originales (`<id>.png`).
- `hornear_todo.py carpeta [ids]`: hornea los enemigos a `carpeta/<id>.webp` (~15 min todos). `empaquetar.py carpeta anchos.json src/..._v824a_px3_data.js`: los junta en el JS del juego (8.24). `anchos.json` = medidas de los dibujos anteriores, para no cambiar alcance ni radio. Cargador: `src/..._v824b_px3.js`.
- `hornear.py`: hoja de fotogramas → webp sin pérdida + JS del juego (`PX3_SRC`). Lo carga `PX3`.

Reglas: diseños propios, conservar el diseño de cada enemigo y sustituir un dibujo solo si el nuevo gana de frente al original.
- `astado.py`, `astado_anim.py`, `motor_astado.py`: el Guardián Astado tal como se hizo (primera versión del motor). `astado_anim.py` escribe `atlas21.png`; luego `hornear.py atlas21.png 208 190 104 174 astado <js>`.

## Estilos (`fin` de `@modelo`)

- **Esculpido** (sin `fin`): enemigos no humanos. **Poligonal** (`fin='poli'`): enemigos humanos. **Tallado** (`fin='talla'`): mezcla de los dos, guardado sin usar. El **estilo The Bound** en enemigos (como Krampus) está en `tools/art/clasico/`.
- `modelos_11_humanos.py`: piezas comunes de los humanos (`tronco, brazos, piernas, tunica, capa, cara, pelo, capucha, yelmo, sombrero, espada, vara, escudo…`) y un modelo por enemigo. `alto=` es el alto del dibujo en píxeles. Un id nuevo necesita su entrada en `anchos.json` (ancho y alto del dibujo anterior).

Tandas nuevas (8.26): un archivo `src/…_v824a_px3_dataN.js` por tanda; `release.py` hace un paquete `.pak` con cada uno (ver «Juego en paquetes» en `docs/NOTAS.md`).

## Caminata (8.30)

El pie va hacia **delante en el aire** y hacia **atrás apoyado**. Hasta la 8.29 `pata` (comun.py) y `patas` (modelos_03) lo hacían al contrario y 66 enemigos parecían andar hacia atrás. Las hojas ya publicadas se pasan al revés en el juego (`PX3_REV`, `src/…_v824b_px3.js`); las que se empaqueten desde ahora llevan `pf: 1` y no se invierten. Para comprobar un modelo: la altura del pie y su velocidad hacia delante deben subir a la vez.

## Rehacer una lámina o un dibujo roto (8.32)

`modelos_25_tejidas.py` (Tierras Tejidas) y `modelos_26_laminas.py` (21 láminas r143). Se modela mirando la lámina: `size=tam(ancho, alto, *fit)` da el tamaño que ocupa hoy en el juego. Utilidades de `modelos_26`: `cuer` (esqueleto humanoide con gestos `GES`), `jir` (tela rota que ondea), `garfio` (garras), `cuernoS`, `asta`, `sombrero` (setas), `hojaA` (cuchillas), `hoja` (hojas y plumas). `M.tilt` bajo (.08-.14) para que un sombrero o casco no tape la cara.

## Gestos: ataque y caminata (8.31)

`gestos.py` dice cómo ataca y cómo camina cada humano (`heroe`: tajo, estoc, barrido, alza, salto, giro, doble · normal, sigilo, marcha, pesado, cojo, corre) y cada cuadrúpedo (`cuad`: zarpa, embiste, brinco, muerde, alzado · normal, trote, acecho). **Un enemigo nuevo de esas familias lleva su línea ahí**, distinta de la de sus vecinos de zona. Los gólems tienen los suyos en `modelos_02_golems.py` (`atk=`).
Para volver a dibujar uno que ya está en el juego sin que cambie de tamaño: `rehornear.py carpeta ids` (mide su hoja publicada y repite la escala). Al empaquetarlo, quitar su línea vieja de `src/*_v824a_px3_data*.js` y su nombre de `PX3_REV`.
