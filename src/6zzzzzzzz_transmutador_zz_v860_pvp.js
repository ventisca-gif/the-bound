// 8.60 (solo APK): lo que cada forma del Transmutador pega a OTROS JUGADORES cambia con el nivel. Antes el factor era fijo: a nivel 150 perdían casi
// todos los duelos y a nivel 700 ganaban casi todos. Ni la vida ni el daño a monstruos y jefes pasan por aquí. Se mide con tests/clases860/node (ffm.js, solvef.js).
const TM_PVP_NV = {
  pequena: [[60, 1.07], [150, 0.93], [300, 0.83], [500, 0.50], [700, 0.35]],
  insecto: [[60, 1.48], [150, 1.58], [300, 1.18], [500, 0.71], [700, 0.53]],
  cefiro: [[60, 0.94], [150, 1.09], [300, 0.91], [500, 0.52], [700, 0.42]],
  ascua: [[60, 1.33], [150, 1.55], [300, 1.28], [500, 0.75], [700, 0.61]],
  prisma: [[60, 0.84], [150, 0.90], [300, 0.62], [500, 0.39], [700, 0.27]],
  coloso: [[60, 1.34], [150, 1.53], [300, 1.30], [500, 0.82], [700, 0.57]],
  astral: [[60, 1.07], [150, 1.21], [300, 0.90], [500, 0.51], [700, 0.37]],
  rastreador: [[60, 0.95], [150, 1.14], [300, 0.88], [500, 0.55], [700, 0.41]],
  abisal: [[150, 1.55], [300, 1.17], [500, 0.71], [700, 0.51]],
  bolido: [[60, 0.91], [150, 0.97], [300, 0.77], [500, 0.46], [700, 0.30]],
  zarzal: [[150, 1.03], [300, 0.82], [500, 0.50], [700, 0.34]],
  lobezno: [[300, 0.95], [500, 0.56], [700, 0.40]],
  circuito: [[300, 0.59], [500, 0.40], [700, 0.33]],
  espectro: [[60, 1.22], [150, 1.40], [300, 0.99], [500, 0.58], [700, 0.42]],
  momia: [[300, 1.16], [500, 0.69], [700, 0.44]],
  franken: [[500, 0.61], [700, 0.43]],
  vigia: [[60, 1.28], [150, 1.50], [300, 1.19], [500, 0.74], [700, 0.49]],
  duplo: [[300, 1.17], [500, 0.71], [700, 0.47]],
  tragon: [[300, 1.17], [500, 0.71], [700, 0.47]]
};
function tmPvpNv(f, lv) { const T = TM_PVP_NV[f]; if (!T) return 1; if (lv <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (lv <= T[i][0]) { const [a, x] = T[i - 1], [b, y] = T[i]; return x + (y - x) * (lv - a) / (b - a); } return T[T.length - 1][1]; }
hookAround('tmPvpMul', (next, f, lv) => next(f, lv) * tmPvpNv(f, lv || G.P?.lv || 1));
