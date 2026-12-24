// ============================================================
// 8.13 · En el Polo Norte (y la fábrica) sale arriba hasta cuándo dura el evento (Sergio: «en el polo norte arriba sale
// hasta cuando está el evento, que era el 20 de enero»): «🎄 Evento hasta el 20 de enero · quedan N días», debajo del
// cartel de la misión. El texto solo se recalcula al entrar o al cambiar de día (no en cada fotograma).
// ============================================================
function xmDaysLeft() { const d = new Date(), y = d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear(), end = new Date(y, 0, XM_END_DAY, 23, 59, 59);
  return Math.max(0, Math.ceil((end - d) / 86400000)); }
function xmEndText() { const n = xmDaysLeft(); return '🎄 ' + L2('Evento hasta el 20 de enero', 'Event until January 20') + (n > 40 ? '' : n <= 1 ? ' · ' + L2('¡último día!', 'last day!') : ' · ⏳ ' + n + ' ' + L2('días', 'days')); }
function xmBossOn() { const b = $('#bossbar'); return !!(b && b.offsetParent && !b.classList.contains('hide') && b.style.display !== 'none'); }
{ let acc = 1, key = ''; V33_TICKS.push(dt => { acc += dt || 0.016; if (acc < 0.5) return; acc = 0; const M = G.map, on = G.P && M && (M.id === 'xm_polo' || M.id === 'xm_fab') && xmLive() && !xmBossOn();
    let d = $('#xmEnd'); if (!on) { if (d) d.remove(); key = ''; return; }
    if (!d) { d = document.createElement('div'); d.id = 'xmEnd'; ($('#hud') || document.body).appendChild(d); key = ''; }
    const k = new Date().toDateString() + (typeof LANG !== 'undefined' ? LANG : '') + !!$('#xmHud'); if (k === key) return; key = k; d.textContent = xmEndText(); d.classList.toggle('low', !!$('#xmHud')); }); }
{ const st = document.createElement('style'); st.textContent = `#xmEnd{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 30px);transform:translateX(-50%);z-index:9;background:rgba(120,14,26,.85);color:#fff;border:1px solid #ffd23a;border-radius:10px;padding:2px 9px;font-size:11px;pointer-events:none;white-space:nowrap}
#xmEnd.low{top:calc(env(safe-area-inset-top,0px) + 56px)}body.xmcine #xmEnd{display:none!important}`; document.head.appendChild(st); }
// el reloj de arriba decía «Interior» en el Polo Norte y en la fábrica: nombre propio (hudName)
hookAfter('xmMakePolo', M => { if (M) M.hudName = L2('Polo Norte', 'North Pole'); });
hookAfter('xmMakeFab', M => { if (M) M.hudName = L2('Fábrica de Santa', 'Santa\'s Factory'); });
// 8.13: la llegada al Polo Norte se repite cada vez que entras desde Albor (botón «Saltar ⏭» para pasarla)
let xmPrevMap = null; hookBefore('setMap', () => { xmPrevMap = G.map ? G.map.id : null; });
hookAfter('xmEnterPolo', (r, M) => { const S = xmS(); if (!S.st || !M || xmPrevMap !== 'world' || !xmLive()) return; setTimeout(() => { if (G.map === M && !XCN.on && !ACT.k) xmIntro(); }, 700); });
