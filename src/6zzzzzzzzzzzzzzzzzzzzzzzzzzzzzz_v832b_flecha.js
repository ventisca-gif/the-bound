// ============================================================
// 8.32 · QUÉ SEÑALA LA FLECHA AMARILLA (explicación para quien empieza, en el panel de Misiones)
// Arriba de cada misión dice a cuál te guía la flecha y cómo cambiarla. Lo navideño: ver xmEvTracked en v812a_eventos.
// ============================================================
hookAfter('renderQuests', (r, B) => { try { if (!B || qFilt === 'done') return; const R = B.querySelector('.qR'), P = G.P; if (!R || !P || typeof svOn === 'function' && svOn()) return;
  const ev = typeof xmEvTracked === 'function' && xmLive() ? xmEvTracked() : null, id = P.track && P.quests.active[P.track] ? P.track : null, n = ev ? '🎄 ' + ev.n : id ? QD(id).n : '';
  const d = document.createElement('div'); d.className = 'qflecha';
  d.innerHTML = `<i></i><span>${n ? L2('La flecha amarilla te guía a:', 'The yellow arrow leads you to:') + ' <b>' + esc(n) + '</b>. ' : ''}${L2('Para que te lleve a otra, tócala en la lista y pulsa «Seguir».', 'To be led to another one, tap it in the list and press “Track”.')}</span>`;
  R.prepend(d); } catch (e) { errOnce('qflecha', e); } });
{ const st = document.createElement('style'); st.textContent = '.qflecha{display:flex;gap:8px;align-items:center;margin:0 0 8px;padding:6px 9px;border:2px solid #c8962a;background:rgba(255,210,58,.12);font-size:.86em;line-height:1.3}.qflecha i{flex:none;width:18px;height:16px;background:#ffd23a;clip-path:polygon(0 0,100% 50%,0 100%,28% 50%)}.qflecha b{color:#ffd23a}'; document.head.appendChild(st); }
