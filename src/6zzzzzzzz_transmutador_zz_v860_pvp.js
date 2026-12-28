// 8.60 (solo APK): lo que cada forma del Transmutador pega a OTROS JUGADORES cambia con el nivel. Antes el factor era fijo: a nivel 150 perdían casi
// todos los duelos y a nivel 700 ganaban casi todos. Ni la vida ni el daño a monstruos y jefes pasan por aquí. Se mide con tests/clases860/node (ffm.js, solvef.js).
const TM_PVP_NV = {
  pequena: [[60, 1.12], [150, 0.95], [300, 0.74], [500, 0.45], [700, 0.34]],
  insecto: [[60, 1.57], [150, 1.50], [300, 1.13], [500, 0.69], [700, 0.50]],
  cefiro: [[60, 1.00], [150, 1.10], [300, 0.91], [500, 0.53], [700, 0.42]],
  ascua: [[60, 1.29], [150, 1.44], [300, 1.19], [500, 0.72], [700, 0.58]],
  prisma: [[60, 0.87], [150, 0.79], [300, 0.59], [500, 0.36], [700, 0.27]],
  coloso: [[60, 1.29], [150, 1.43], [300, 1.27], [500, 0.76], [700, 0.57]],
  astral: [[60, 1.13], [150, 1.06], [300, 0.93], [500, 0.50], [700, 0.35]],
  rastreador: [[60, 1.11], [150, 1.12], [300, 0.87], [500, 0.55], [700, 0.40]],
  abisal: [[150, 1.51], [300, 1.13], [500, 0.69], [700, 0.48]],
  bolido: [[60, 0.84], [150, 0.89], [300, 0.75], [500, 0.40], [700, 0.30]],
  zarzal: [[150, 0.99], [300, 0.79], [500, 0.49], [700, 0.32]],
  lobezno: [[300, 0.89], [500, 0.53], [700, 0.37]],
  circuito: [[300, 0.56], [500, 0.40], [700, 0.33]],
  espectro: [[60, 1.21], [150, 1.26], [300, 1.00], [500, 0.56], [700, 0.38]],
  momia: [[300, 1.12], [500, 0.69], [700, 0.41]],
  franken: [[500, 0.59], [700, 0.38]],
  vigia: [[60, 1.47], [150, 1.33], [300, 1.21], [500, 0.73], [700, 0.47]]
};
function tmPvpNv(f, lv) { const T = TM_PVP_NV[f]; if (!T) return 1; if (lv <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (lv <= T[i][0]) { const [a, x] = T[i - 1], [b, y] = T[i]; return x + (y - x) * (lv - a) / (b - a); } return T[T.length - 1][1]; }
hookAround('tmPvpMul', (next, f, lv) => next(f, lv) * tmPvpNv(f, lv || G.P?.lv || 1));
