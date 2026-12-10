'use strict';
// 7.90 · Precios de lujo: el oro se gana fácil a nivel alto (≈2 M/h con monstruos, restaurante ≈2,7 M/día),
// así que lo que solo sirve para verse bien (ropa del armario y tiendas de moda, tintes, auras, bailes,
// peluquería) sube con el nivel. Lo necesario (pociones, herramientas, armas y armaduras) no cambia.
// ×1 a nivel 1-20, ×2 a nivel 100, ×5,2 a 300, ×9 a 400, ×20 (tope) a ~700.
function luxMul() { const P = G.P, lv = (P && P.lv) || 1; return Math.min(20, 1 + Math.pow(Math.max(0, lv) / 100, 1.5)); }
function luxPr(n) { const m = luxMul(); if (m < 1.02) return Math.max(0, +n || 0); return Math.max(1, Math.round((+n || 0) * m / 10) * 10 || +n || 1); }
// Ropa (t: 'cos'): solo el precio de compra en las tiendas (renderShop en 62_dialogs.js); vender no cambia.
// Aviso en las tiendas de ropa
hookAfter('renderShop', () => { try {
  if (typeof shopState === 'undefined' || shopState.kind === 'sell') return; const m = luxMul(); if (m < 1.05) return;
  const list = (SHOPS[shopState.kind] && SHOPS[shopState.kind][shopState.town]) || []; if (!list.some(id => ITEMS[id] && ITEMS[id].t === 'cos')) return;
  const g = document.querySelector('#modal .goldline'); if (!g || g.querySelector('.luxh')) return;
  g.insertAdjacentHTML('beforeend', ` <small class="luxh" style="opacity:.75">· 💎 ${L2('Ropa a precio de lujo ×', 'Clothes at luxury price ×')}${m.toFixed(1).replace(/\.0$/, '')} ${L2('(sube con tu nivel)', '(rises with your level)')}</small>`);
} catch (e) { errOnce('lux', e); } });
