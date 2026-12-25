// ============================================================
// 8.32 · RESTABLECER LOS PUNTOS DE ESTADÍSTICAS (Sergio: «que te devuelva los puntos según tu nivel, 3 por nivel, y cueste 100k de oro»)
// Los atributos tienen tres partes: la base de la clase, lo que sube solo con cada nivel (CLASSES.grow) y los 3 puntos por nivel que
// repartes tú. Aquí se rehacen las dos primeras desde el nivel 1, igual que en gainXp, y se devuelven justo 3 × (nivel − 1) puntos: da
// igual cuántas veces se haga, nunca se ganan ni se pierden puntos. También se reparten de 1, 10, 100 o todos.
// ============================================================
const RP = { cost: 100000, n: 1, ask: 0 };
const rpPts = lv => 3 * Math.max(0, (lv | 0) - 1);
function rpBase(cls, lv) { const C_ = CLASSES[cls], A = Object.assign({}, C_.base), F = { str: 0, int: 0, dex: 0, vit: 0 }; for (let l = 1; l < lv; l++) for (const k in C_.grow) { F[k] = (F[k] || 0) + C_.grow[k]; const w = Math.floor(F[k]); A[k] += w; F[k] -= w; } return { A, F }; }
// Los decimales de lo que sube solo por nivel (0,4 de Inteligencia, 0,8 de Destreza…) no se guardaban: cada vez que abrías la partida se
// perdían y salías con algún punto de menos. Ahora se guardan; una partida vieja recupera los que tocan a su nivel.
SAVEKEYS.push('attrF');
hookAfter('initPlayerRuntime', (r, P) => { try { if (!P || !CLASSES[P.cls] || !P.attr) return; const F = P.attrF; if (F && ['str', 'int', 'dex', 'vit'].every(k => F[k] >= 0 && F[k] < 1)) return; P.attrF = rpBase(P.cls, P.lv).F; } catch (e) { errOnce('rp3', e); } });
const rpOff = () => { const P = G.P; return !P || !P.attr || !CLASSES[P.cls] || P.lv < 2 || typeof svOn === 'function' && svOn(); };
const rpLimpio = () => { const P = G.P, b = rpBase(P.cls, P.lv); return P.apts === rpPts(P.lv) && ['str', 'int', 'dex', 'vit'].every(k => P.attr[k] === b.A[k]); };
function rpDo() { const P = G.P; if (rpOff() || P.dead || P.downed) return false; if (G.map && G.map.arena) { toast(L2('Ahora no: termina primero el combate.', 'Not now: finish the fight first.'), 'bad'); return false; }
  if (rpLimpio()) { toast(L2('Ya tienes todos tus puntos sin repartir.', 'All your points are already unspent.'), 'info'); return false; }
  if (!(P.gold >= RP.cost)) { toast(L2('Te falta oro: cuesta ', 'Not enough gold: it costs ') + fmt(RP.cost) + '.', 'bad'); return false; }
  const b = rpBase(P.cls, P.lv), vh = P.S.maxhp ? P.hp / P.S.maxhp : 1, vm = P.S.maxmp ? P.mp / P.S.maxmp : 1; P.gold -= RP.cost; P.attr = b.A; P.attrF = b.F; P.apts = rpPts(P.lv); calcStats(P);
  P.hp = clamp(Math.round(P.S.maxhp * vh), 1, P.S.maxhp); P.mp = clamp(Math.round(P.S.maxmp * vm), 0, P.S.maxmp); RP.ask = 0; uiDirty.hud = true; sfx('level'); toast('↺ ' + L2('Puntos para repartir: ', 'Points to spend: ') + P.apts, 'quest'); markDirty(true); return true; }
const rpMul = c => { const P = G.P; return P.apts > 1 ? [1, 10, 100, 0].filter(n => n === 0 || n === 1 || P.apts > n).map(n => `<button class="${c} rpn ${RP.n === n ? 'on gold' : ''}" data-rpn="${n}">${n ? '+' + n : L2('Todos', 'All')}</button>`).join('') : ''; };
const rpHTML = (c, corto) => { const P = G.P, si = RP.ask > performance.now(); return `<div class="rprow">${rpMul(c)}<button class="${c} rpb ${si ? 'danger' : ''}" data-rp="1">${si ? L2('¿Seguro? Toca otra vez', 'Sure? Tap again') : '↺ ' + L2('Restablecer', 'Reset')} · ${iconHTML(['coin'], 14)} ${fmt(RP.cost)}</button></div>${corto ? '' : `<p class="hint umut rph">${L2('Restablecer te devuelve los 3 puntos de cada nivel para repartirlos de nuevo:', 'Resetting gives you back the 3 points of every level to spend again:')} ${rpPts(P.lv)}</p>`}`; };
function rpWire(R, pinta) { R.querySelectorAll('[data-rpn]').forEach(b => b.onclick = () => { RP.n = +b.dataset.rpn; sfx('ui'); pinta(); });
  R.querySelector('[data-rp]').onclick = () => { if (RP.ask > performance.now()) { RP.ask = 0; rpDo(); } else { if (rpLimpio()) { toast(L2('Ya tienes todos tus puntos sin repartir.', 'All your points are already unspent.'), 'info'); return; } RP.ask = performance.now() + 5000; sfx('ui'); } pinta(); };
  // «+» pone de golpe los que hayas elegido: aquí todos menos uno, y el último (con el recálculo) lo pone el botón de siempre
  R.querySelectorAll('.plus,.uplus').forEach(b => b.parentElement.addEventListener('click', ev => { if (ev.target.closest('.plus,.uplus') !== b) return;  const P = G.P, k = b.dataset.a, n = Math.min(RP.n || P.apts, P.apts) - 1; if (n > 0 && P.attr[k] !== undefined) { P.attr[k] += n; P.apts -= n; markDirty(); } }, true)); }
hookAfter('renderChar', (r, B) => { try { if (rpOff() || !B) return; const A = B.querySelector('.attrs'); if (!A) return; A.insertAdjacentHTML('afterend', rpHTML('btn sm')); rpWire(B, renderPanel); } catch (e) { errOnce('rp1', e); } });
hookAfter('uitFicha', () => { try { const E = document.getElementById('uitFicha'), P = G.P; if (rpOff() || !E) return; const U = E.querySelectorAll('.ul>.uin')[2]; if (!U) return; U.insertAdjacentHTML('beforeend', rpHTML('ubtn sm', 1)); rpWire(E, uitFicha); } catch (e) { errOnce('rp2', e); } });
{ const st = document.createElement('style'); st.textContent = '.rprow{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0 2px}.rprow .rpb{margin-left:auto}.rprow .ubtn{flex:none;width:auto;padding:.25em .7em}.rprow .ubtn.on{outline:2px solid #ffd23a}.rph{margin:2px 0 6px}'; document.head.appendChild(st); }
