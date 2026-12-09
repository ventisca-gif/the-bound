// ============================================================
// 7.65 · Ajustes a mano y Supervivencia en beta (las dos ediciones, solo ganchos)
//  - Botón de tuerca ⚙ debajo del oro (o de las monedas VP en Supervivencia): abre Ajustes (openPanel('opts')).
//  - Ajustes › Juego: casilla «Jugadores cazadores» (SETTINGS.noAih = 1 los quita de todos los mapas al momento).
//  - Al elegir Supervivencia (crear personaje o cambiar de modo) se avisa de que el modo está en beta.
// ============================================================

// ---------- tuerca ⚙ debajo del oro ----------
function gearMount() { const hud = document.getElementById('hud'); if (!hud || document.getElementById('bGear')) return;
  const b = document.createElement('button'); b.id = 'bGear'; b.type = 'button'; b.title = L2('Ajustes', 'Settings'); b.setAttribute('aria-label', L2('Ajustes', 'Settings'));
  b.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); if (!G.P) return; sfx('ui'); openPanel('opts'); });
  hud.appendChild(b); gearIco(); }
function gearIco() { const b = document.getElementById('bGear'); if (!b || b.dataset.ok) return; if (typeof ICON !== 'undefined' && ICON.keys && ICON.keys.gear !== undefined) { b.innerHTML = iconHTML(['gear'], 22); b.dataset.ok = 1; } else b.textContent = '⚙'; }
{ const st = document.createElement('style');
  st.textContent = `#bGear{position:absolute;right:calc(9.6em + env(safe-area-inset-right,0px));top:calc(2.75em + env(safe-area-inset-top,0px));width:2.3em;height:2.3em;padding:0;display:flex;align-items:center;justify-content:center;background:rgba(14,9,7,.75);border:1px solid rgba(200,160,90,.55);border-radius:.6em;cursor:pointer;pointer-events:auto;z-index:5}
#bGear:active{transform:scale(.92)} #bGear .ico,#bGear canvas,#bGear img{width:1.45em;height:1.45em;image-rendering:pixelated}
#gmPick .gmBeta{background:rgba(90,160,255,.12);border:1px solid rgba(120,180,255,.45);border-radius:8px;padding:6px 10px;margin:8px 0 0;color:#cfe4ff;font-size:.92em;line-height:1.35}
#gmPick .gmBadge{display:inline-block;margin-left:6px;padding:0 5px;border-radius:4px;background:#3a7ad8;color:#fff;font-size:.72em;vertical-align:middle;letter-spacing:.05em}`;
  document.head.appendChild(st); }
gearMount(); window.addEventListener('load', gearMount); hookAfter('startGame', () => { try { gearMount(); gearIco(); } catch (e) { } });

// ---------- jugadores cazadores: se pueden quitar ----------
hookAround('aihCount', (next, M) => SETTINGS.noAih ? 0 : next(M));
function aihToggle(off) { SETTINGS.noAih = off ? 1 : 0; saveSettings(); try { if (typeof aihOnMap === 'function' && G.map) aihOnMap(G.map); } catch (e) { errOnce('aihToggle', e); }
  toast(off ? L2('Jugadores cazadores desactivados.', 'Player hunters turned off.') : L2('Jugadores cazadores activados.', 'Player hunters turned on.'), 'info', 2); }
hookAfter('renderOpts', (r, B) => { try { if (!B || B.querySelector('#oAih')) return; const h = [...B.querySelectorAll('h3')].find(x => /^(Juego|Game)/i.test(x.textContent.trim())) || B.querySelector('h3');
  const l = document.createElement('label'); l.className = 'tg'; l.innerHTML = `<input type="checkbox" id="oAih" ${SETTINGS.noAih ? '' : 'checked'}> ${L2('Jugadores cazadores: los personajes de la IA que farmean, talan y charlan por los mapas (desactívalo si molestan o va lento)', 'Player hunters: the AI characters that farm, chop and chat around the maps (turn it off if they bother you or the game is slow)')}`;
  if (h && h.nextSibling) h.parentNode.insertBefore(l, h.nextSibling); else B.querySelector('.frame') && B.querySelector('.frame').appendChild(l);
  l.querySelector('input').onchange = e => aihToggle(!e.target.checked); } catch (e) { errOnce('oAih', e); } });

// ---------- Supervivencia en beta ----------
const svBetaTxt = () => L2('🧪 Supervivencia está en beta: todavía puede tener errores y cosas por pulir. Si encuentras un fallo o se te ocurre una mejora, cuéntaselo al creador del juego.', '🧪 Survival is in beta: it may still have bugs and things to polish. If you find a bug or think of an improvement, tell the game\'s creator.');
function svBetaMark(mode) { const o = document.getElementById('gmPick'); if (!o || o.hidden) return; const c = o.querySelector('[data-gm="sv"] b'); if (c && !c.querySelector('.gmBadge')) c.insertAdjacentHTML('beforeend', '<span class="gmBadge">BETA</span>');
  if (mode !== 'sv' || o.querySelector('.gmBeta')) return; const end = o.querySelector('.gmRow.end'); if (!end) return; const p = document.createElement('p'); p.className = 'gmBeta'; p.textContent = svBetaTxt(); end.parentNode.insertBefore(p, end); }
hookAfter('gmPicker', () => { try { svBetaMark(GM.pick && GM.pick.mode); } catch (e) { errOnce('svBeta', e); } });
hookAfter('gmSwitchPicker', () => { try { svBetaMark(GM.sw && GM.sw.mode); } catch (e) { errOnce('svBeta2', e); } });
