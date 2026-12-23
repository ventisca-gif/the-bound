// ============================================================
// 8.09 · Marco arcoíris para el equipo Shiny (Sergio: «las armaduras shinys tendrán un cuadro colorido en el
// inventario y también al tradear»). Armaduras, armas y accesorios con calidad Shiny llevan un borde degradado de
// colores (rosa, celeste, oro, menta) con un brillo suave: en las casillas del inventario, en el equipo puesto y en las
// filas del intercambio (las que ya llevaban la clase t81shiny de la 7.81). Es CSS estático (sin animación: nada por
// fotograma).
// ============================================================
const SHF_IS = s => !!(s && s.ql === 'shiny' && ITEMS[s.id] && (ITEMS[s.id].t === 'armor' || ITEMS[s.id].t === 'weapon' || ITEMS[s.id].t === 'acc'));
hookAfter('renderPanel', () => { try { const P = G.P, B = $('#panel'); if (!P || !B) return;
  for (const b of B.querySelectorAll('.slot[data-i]')) b.classList.toggle('shf', SHF_IS(P.inv[+b.dataset.i]));
  for (const b of B.querySelectorAll('button.eq[data-s]')) b.classList.toggle('shf', SHF_IS(P.equip && P.equip[b.dataset.s]));
} catch (e) { errOnce('shf1', e); } });
{ const st = document.createElement('style');
  st.textContent = '.slot.shf,.eq.shf,.srow.t81shiny{position:relative;border-color:transparent!important}'
    + '.slot.shf::after,.eq.shf::after,.srow.t81shiny::after{content:"";position:absolute;inset:-3px;border-radius:inherit;padding:3px;pointer-events:none;z-index:2;'
    + 'background:conic-gradient(from 200deg,#ff4fd8,#ffd23a,#4dff9a,#3ac8ff,#a66bff,#ff4fd8);'
    + '-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}'
    + '.slot.shf,.eq.shf{box-shadow:0 0 8px rgba(255,110,220,.6),inset 0 0 10px rgba(120,210,255,.3)!important}'
    + '.srow.t81shiny{box-shadow:0 0 6px rgba(255,160,235,.45)!important;border-radius:.4em}';
  document.head.appendChild(st); }
