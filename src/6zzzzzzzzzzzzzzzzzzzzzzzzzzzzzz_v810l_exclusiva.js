// ============================================================
// 8.11 (Sergio: «lo de Navidad, la ropa en el inventario, la habilidad y lo que se consiga ahí tendrán un recuadro rojo:
// rareza exclusiva, traducido en los 7 idiomas»). Rareza nueva RAR_EX (rojo) para todo lo que sale del Polo Norte:
// ropa única, habilidades de temporada, armas secundarias de Navidad, regalos, caramelos y dulces. En el inventario y
// en el intercambio llevan un recuadro rojo (CSS estático, sin animación: nada por fotograma) y en la descripción pone
// «Exclusiva». La 6 sin color (la Bomba de Gel Real ya la usaba) recibe el rojo claro de la 5 para que no salga vacía.
// ============================================================
const RAR_EX = 7;
if (RARC[6] === undefined) RARC[6] = RARC[5];
RARC[RAR_EX] = '#ff2a3a';
const XM_EX_IDS = Object.keys(ITEMS).filter(id => /^(xm_|xmc_|xsk_)/.test(id));
for (const id of XM_EX_IDS) { const I = ITEMS[id]; I.rar = RAR_EX; I.xmEx = 1; I.d = '🎄 ' + L2('Exclusiva de Navidad', 'Christmas exclusive') + ' · ' + (I.d || ''); }
const XMEX_IS = s => !!(s && ITEMS[s.id] && ITEMS[s.id].xmEx);
hookAfter('renderPanel', () => { try { const P = G.P, B = $('#panel'); if (!P || !B) return;
  for (const b of B.querySelectorAll('.slot[data-i]')) b.classList.toggle('xmex', XMEX_IS(P.inv[+b.dataset.i]));
} catch (e) { errOnce('xmex', e); } });
// filas del intercambio y de los baúles (llevan el icono del objeto): se marcan si el objeto es exclusivo
hookAfter('openModal', () => { try { for (const r of document.querySelectorAll('#modal .srow')) { const b = r.querySelector('b'); if (!b) continue; const col = (b.getAttribute('style') || '').toLowerCase(); if (col.includes(RARC[RAR_EX])) r.classList.add('xmex'); } } catch (e) { errOnce('xmex2', e); } });
{ const st = document.createElement('style');
  st.textContent = '.slot.xmex,.srow.xmex{position:relative;border-color:#ff2a3a!important;box-shadow:0 0 0 1px #7a0a14,0 0 7px rgba(255,42,58,.65),inset 0 0 8px rgba(255,60,70,.28)!important}'
    + '.slot.xmex::before{content:"";position:absolute;inset:1px;border:1px solid rgba(255,200,200,.35);border-radius:inherit;pointer-events:none;z-index:2}';
  document.head.appendChild(st); }
