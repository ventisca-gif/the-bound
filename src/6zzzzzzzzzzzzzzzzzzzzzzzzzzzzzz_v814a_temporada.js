// ============================================================
// 8.14 · HABILIDADES DE TEMPORADA con su propio botón (pedido de Sergio: «sea un botón en habilidades y ahí verás en
// orden las habilidades de temporada que te equipas normal en las cuatro casillas, porque seguro vendrán más»).
// En Habilidades sale el botón «🎄 Habilidades de temporada · N/M»; al tocarlo, el panel derecho muestra la vista de
// temporada (las casillas 1-4 siguen a la izquierda). Cada temporada es una entrada de SEASON_SK, en orden: una
// temporada nueva solo añade su entrada (id, nombre, icono, claves de SK, cómo se tiene y cómo se consigue).
// ============================================================
const SEASON_SK = [
  { id: 'navidad', ico: '🎄', n: () => L2('Navidad', 'Christmas'), keys: () => Object.keys(XSK).map(k => 'xs_' + k),
    has: id => !!(xmS().sk || {})[id.slice(3)], how: () => L2('Consíguela en los regalos de Papá Noel (o intercámbiala).', 'Get it from Santa\'s gifts (or trade for it).'),
    desc: id => XSK[id.slice(3)].d() }
];
let seaView = 0;
function seaCount() { let own = 0, all = 0; for (const S of SEASON_SK) for (const id of S.keys()) { all++; if (S.has(id)) own++; } return [own, all]; }
function seaHTML() { const P = G.P, t = xskTier(P.lv), nx = XSK_TIER[t + 1], [own, all] = seaCount();
  const sec = SEASON_SK.map(S => { const ks = S.keys(), mine = ks.filter(S.has).length;
    const cards = ks.map((id, n) => { const s = SK[id], has = S.has(id), at = P.slots.indexOf(id);
      return `<div class="seac${has ? '' : ' off'}${at >= 0 ? ' on' : ''}"><div class="seai">${iconHTML(s.icon, 52)}<span class="sean">${n + 1}</span></div><div class="seab"><b>${esc(s.n)}</b><small>⏱ ${s.cd} s · 💧 ${s.mp} ${L2('maná', 'mana')}${at >= 0 ? ' · ✓ ' + L2('casilla ', 'slot ') + (at + 1) : ''}</small><p>${esc(S.desc(id))}</p>`
        + (has ? `<div class="row">${[0, 1, 2, 3].map(i => `<button class="btn sm${P.slots[i] === id ? ' gold' : ''}" data-seq="${id}" data-i="${i}">${i + 1}${P.slots[i] === id ? ' ✓' : ''}</button>`).join('')}${at >= 0 ? `<button class="btn sm" data-sun="${id}">✕</button>` : ''}</div>` : `<small class="lock">🔒 ${esc(S.how())}</small>`) + '</div></div>'; }).join('');
    return `<h4 class="seah">${S.ico} ${esc(S.n())} · ${mine}/${ks.length}</h4>${cards}`; }).join('');
  return `<div class="seav"><div class="row seatop"><button class="btn sm" id="seaBack">◂ ${L2('Volver', 'Back')}</button><b>✨ ${L2('Habilidades de temporada', 'Seasonal skills')} · ${own}/${all}</b></div>
    <p class="hint">${L2('No gastan puntos ni dependen de la clase. Se equipan en las 4 casillas como cualquier habilidad.', 'They cost no points and work for every class. Equip them in the 4 slots like any skill.')}<br>${L2('Fuerza ×', 'Power ×')}${xskPow(P.lv).toFixed(2)} · ${L2('marco ', 'frame ')}${t + 1}/7${nx ? ' · ' + L2('el siguiente, a nivel ', 'next one at level ') + nx : ''}</p>${sec}</div>`; }
hookAfter('renderSkills', (r, B) => { const P = G.P; if (!P || svOn()) return; const R = B.querySelector('.skR'); if (!R) return;
  if (seaView) { R.innerHTML = seaHTML();
    R.querySelector('#seaBack').onclick = () => { seaView = 0; sfx('ui'); renderPanel(); };
    R.querySelectorAll('[data-seq]').forEach(b => b.onclick = () => { const id = b.dataset.seq, i = +b.dataset.i, prev = P.slots.indexOf(id); if (prev >= 0) P.slots[prev] = null; P.slots[i] = id; uiDirty.hud = true; sfx('equip'); renderPanel(); });
    R.querySelectorAll('[data-sun]').forEach(b => b.onclick = () => { const i = P.slots.indexOf(b.dataset.sun); if (i >= 0) P.slots[i] = null; uiDirty.hud = true; sfx('ui'); renderPanel(); });
    return; }
  const [own, all] = seaCount();
  R.insertAdjacentHTML('afterbegin', `<button class="btn gold seabtn" id="seaOpen"><span>✨ ${L2('Habilidades de temporada', 'Seasonal skills')}</span><small>${SEASON_SK.map(S => S.ico).join(' ')} ${own}/${all} ▸</small></button>`);
  R.querySelector('#seaOpen').onclick = () => { seaView = 1; sfx('ui'); renderPanel(); }; });
// al cerrar el menú se vuelve a la vista normal
hookAfter('closePanel', () => { seaView = 0; });
{ const st = document.createElement('style'); st.textContent = `
.seabtn{display:flex;width:100%;justify-content:space-between;align-items:center;margin:0 0 .6em;padding:.55em .8em;font-size:1em}
.seabtn small{opacity:.9}
.seav .seatop{align-items:center;gap:.6em;margin-bottom:.3em}
.seav .seatop b{color:#ffd86a;font-size:1.05em}
.seah{margin:.7em 0 .3em;color:#ffd86a}
.seac{display:flex;gap:.7em;align-items:flex-start;padding:.5em .6em;margin:.35em 0;border:1px solid rgba(255,216,106,.25);border-radius:8px;background:rgba(0,0,0,.22)}
.seac.on{border-color:#ffd86a;box-shadow:0 0 0 1px rgba(255,216,106,.35) inset}
.seac.off{opacity:.55}
.seai{position:relative;flex:none}
.seai .sean{position:absolute;left:-5px;top:-5px;background:#3a2a14;color:#ffd86a;border:1px solid #ffd86a;border-radius:50%;width:1.35em;height:1.35em;font-size:.75em;display:flex;align-items:center;justify-content:center}
.seab{flex:1;min-width:0}
.seab b{display:block}
.seab small{opacity:.85}
.seab p{margin:.25em 0 .35em;font-size:.92em}
.seab .lock{display:block;margin-top:.2em}
`; document.head.appendChild(st); }

// ============================================================
// 8.14 · DASH: se ve cuándo vuelve (pedido de Sergio: «ya que tiene cooldown no avisa… que salga un número»).
// El número y un barrido oscuro salen en el botón mientras recarga (src/..._v766_restaurante.js); si lo pulsas antes
// de tiempo, el botón tiembla y se pone rojo un momento.
// ============================================================
let _seaDcd = 0;
hookBefore('dodgeRoll', () => { const P = G.P; _seaDcd = P ? (P.dashCd || 0) : 0;
  if (P && _seaDcd > 0 && !P.dead) { const b = document.getElementById('bDash'); if (b) { b.classList.remove('cdno'); void b.offsetWidth; b.classList.add('cdno'); clearTimeout(b._cdno); b._cdno = setTimeout(() => b.classList.remove('cdno'), 320); } } });
hookAfter('dodgeRoll', () => { const P = G.P; if (P && _seaDcd <= 0 && P.dashCd > 0) P.dashCdM = P.dashCd; });
{ const st = document.createElement('style'); st.textContent = `
#bDash .cd7{font-size:1.25em!important;color:#fff;text-shadow:0 0 3px #000,0 1px 0 #000,1px 0 0 #000,-1px 0 0 #000;z-index:2}
#bDash:has(.cd7) > .ico,#bDash:has(.cd7) .tb-symbol{opacity:.35}
#bDash.cdno{animation:cdno .32s}
#bDash.cdno .cd7{color:#ff6a6a}
@keyframes cdno{0%,100%{transform:translateX(0)}25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}
`; document.head.appendChild(st); }
