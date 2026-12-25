# Clásico: enemigos con el estilo original de The Bound (como Krampus)

`clasico.js` dibuja cada enemigo en un lienzo a 2×, sin imágenes: formas planas con sombra, base, luz y brillo, pelo y tela en mechones, contorno oscuro de 1 px. Frente, perfil y espalda; caminata y ataque de 8 cuadros.

- `CLA[id](g, d, p)` dibuja una pose; `claPen(g)` da las herramientas (`bola`, `tubo`, `pelo`, `hebras`, `poly`, `lin`, `cur`); `claCuerpo` coloca piernas y brazos de los que andan a dos patas; `claCuadro(id, vista, animación, cuadro, total)` da el cuadro terminado.
- `python3 muestra.py salida [ids]`: lámina PNG y animación GIF (`HOY=carpeta` con los dibujos actuales para comparar).
- Ejemplos: goblin, orco, esqueleto y lobo. **Todavía no están en el juego**: falta que Sergio elija cuáles van así.
