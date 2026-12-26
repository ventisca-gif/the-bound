// ================= v7.58: MODOS DE JUEGO (las dos ediciones) =================
// Al crear un personaje se elige el modo:
//  - Normal: el juego de siempre.
//  - Supervivencia: mundo propio sin fin hecho con una semilla (src/…_v758b_survival.js). Se desbloquea con un personaje de nivel 200 (300 en la 7.58).
//  - Muerte permanente: el mundo normal, pero al morir el personaje se pierde para siempre (queda como fantasma que solo mira).
// También: modo daltónico en Ajustes.
// Estado en la partida: P.gm ('sv' | 'pd' | sin definir = normal), P.sv (supervivencia), P.pdDead (muerte permanente).
SAVEKEYS.push('gm', 'sv', 'pdDead');
const GM = { pick: null, pending: null };
const gmIs = m => !!(G.P && G.P.gm === m);
const SV_UNLOCK_LV = 200;
function svUnlocked() {
  try { if (storage.get('thebound.sv300')) return true; let mx = 0;
    for (let i = 0; i < NSLOTS; i++) { const s = loadLocal(i); if (s && (s.lv | 0) > mx) mx = s.lv | 0; }
    if (typeof accSlots === 'function') for (const v of accSlots('') || []) { const m = v && /"lv":(\d+)/.exec(v); if (m && +m[1] > mx) mx = +m[1]; }
    if (G.P && !G.P.ghost && (G.P.lv | 0) > mx) mx = G.P.lv | 0;
    if (mx >= SV_UNLOCK_LV) { storage.set('thebound.sv300', '1'); return true; } } catch (e) { }
  return false; }
// un personaje que llega a nivel 200 deja la Supervivencia abierta para siempre en este aparato
hookAfter('gainXp', () => { try { const P = G.P; if (P && !P.ghost && (P.lv | 0) >= SV_UNLOCK_LV && !storage.get('thebound.sv300')) { storage.set('thebound.sv300', '1'); toast('⛏ ' + L2('¡Modo Supervivencia desbloqueado para tus personajes nuevos!', 'Survival mode unlocked for your new characters!'), 'quest', 6); } } catch (e) { } });

// ---------- selector de modo (al tocar «Crear» en la creación de personaje) ----------
const SV_DIFF = [['facil', L2('Fácil', 'Easy'), 0.6, 0.8], ['normal', L2('Normal', 'Normal'), 1, 1], ['dificil', L2('Difícil', 'Hard'), 1.6, 1.35], ['imposible', L2('Imposible', 'Impossible'), 2.6, 1.9]];
function svRandSeed() { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 8; i++) s += a[Math.floor(Math.random() * a.length)]; return s; }
const svCleanSeed = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
document.addEventListener('click', ev => {
  const b = ev.target && ev.target.closest && ev.target.closest('#ccGo'); if (!b) return;
  if (GM.pick && GM.pick.ok) return;   // ya eligió: sigue la creación de siempre
  if (navigator.webdriver && !storage.get('thebound.gmtest')) return;   // las pruebas automáticas de siempre crean personajes normales sin pasar por el selector
  const nm = String((typeof CC !== 'undefined' && CC.name) || '').replace(/[^\p{L}\p{N} _-]/gu, '').trim(); if (nm.length < 2) return;   // la creación avisa del nombre
  ev.preventDefault(); ev.stopImmediatePropagation(); gmPicker();
}, true);
hookAfter('openCreate', () => { if (!GM.pick || !GM.pick.ok) GM.pick = null; });
function gmPicker(sel) {
  const unl = svUnlocked(); GM.pick = GM.pick || { mode: 'normal', diff: 'normal', seed: svRandSeed() }; const S = GM.pick; if (sel) S.mode = sel;
  let o = document.getElementById('gmPick'); if (!o) { o = document.createElement('div'); o.id = 'gmPick'; document.body.appendChild(o); }
  const card = (k, ic, n, d, lock) => `<button class="gmCard ${S.mode === k ? 'on' : ''} ${lock ? 'lock' : ''}" data-gm="${k}" ${lock ? 'aria-disabled="true"' : ''}><b>${ic} ${esc(n)}</b><small>${esc(d)}</small>${lock ? `<em>🔒 ${esc(lock)}</em>` : ''}</button>`;
  o.innerHTML = `<div class="gmBox frame"><h2>${L2('Elige el modo de juego', 'Choose the game mode')}</h2>
    <div class="gmCards">
      ${card('normal', '🗡', L2('Normal', 'Normal'), L2('El juego que conoces: historia, ciudades, oficios, gremios y todas sus mecánicas.', 'The game you know: story, cities, jobs, guilds and all its mechanics.'))}
      ${card('sv', '⛏', L2('Supervivencia', 'Survival'), L2('Un mundo sin fin creado con una semilla. Tala, pica, fabrica y construye. Sin historia; tu fuerza sale del equipo, no de los puntos. Hasta 4 amigos en tu mundo (online o local).', 'An endless world made from a seed. Chop, mine, craft and build. No story; your strength comes from gear, not points. Up to 4 friends in your world (online or local).'), unl ? '' : L2('Llega a nivel 200 con un personaje', 'Reach level 200 with a character'))}
      ${card('pd', '💀', L2('Muerte permanente', 'Permadeath'), L2('El mundo normal, pero si mueres (por lo que sea, también online) pierdes el personaje para siempre y te quedas como fantasma.', 'The normal world, but if you die (from anything, online too) you lose the character forever and stay as a ghost.'))}
    </div>
    ${S.mode === 'sv' ? `<div class="gmOpts"><p><b>${L2('Dificultad', 'Difficulty')}</b> <small>${L2('(solo cambia los monstruos de tu mundo de Supervivencia)', '(only changes the monsters of your Survival world)')}</small></p>
      <div class="gmRow">${SV_DIFF.map(d => `<button class="btn sm ${S.diff === d[0] ? 'gold' : ''}" data-gmd="${d[0]}">${esc(d[1])}</button>`).join('')}</div>
      <p><b>${L2('Semilla del mundo', 'World seed')}</b> <small>${L2('(la misma semilla crea el mismo mundo; compártela con tus amigos)', '(the same seed makes the same world; share it with your friends)')}</small></p>
      <div class="gmRow"><input id="gmSeed" maxlength="12" value="${esc(S.seed)}" autocomplete="off" spellcheck="false"><button class="btn sm" id="gmRnd">🎲</button></div></div>` : ''}
    ${S.mode === 'pd' ? `<p class="gmWarn">⚠ ${L2('No hay vuelta atrás: al morir no podrás revivir ni recuperar nada.', 'There is no going back: when you die you cannot revive or recover anything.')}</p>` : ''}
    <div class="gmRow end"><button class="btn" id="gmBack">${L2('Volver', 'Back')}</button><button class="btn gold" id="gmGo">${L2('Empezar', 'Start')}</button></div></div>`;
  o.hidden = false;
  o.querySelectorAll('[data-gm]').forEach(b => b.onclick = () => { const k = b.dataset.gm; if (k === 'sv' && !unl) { sfx('hurt'); toast(L2('Se desbloquea al llegar a nivel 200 con cualquier personaje.', 'Unlocks when any of your characters reaches level 200.'), 'warn', 4); return; } sfx('ui'); gmPicker(k); });
  o.querySelectorAll('[data-gmd]').forEach(b => b.onclick = () => { S.diff = b.dataset.gmd; sfx('ui'); gmPicker(); });
  const si = o.querySelector('#gmSeed'); if (si) si.oninput = () => { S.seed = svCleanSeed(si.value) || S.seed; };
  const rd = o.querySelector('#gmRnd'); if (rd) rd.onclick = () => { S.seed = svRandSeed(); sfx('ui'); gmPicker(); };
  o.querySelector('#gmBack').onclick = () => { o.hidden = true; GM.pick = null; };
  o.querySelector('#gmGo').onclick = () => { if (S.mode === 'sv') { if (!unl) return; if (si) S.seed = svCleanSeed(si.value) || svRandSeed(); }
    S.ok = true; GM.pending = { mode: S.mode, diff: S.diff, seed: S.seed }; o.hidden = true; const g = document.getElementById('ccGo'); if (g) g.click(); };
}
{ const st = document.createElement('style'); st.textContent = `
#gmPick{position:fixed;inset:0;z-index:9000;background:rgba(6,4,12,.78);display:flex;align-items:center;justify-content:center;padding:8px}
#gmPick[hidden]{display:none}
#gmPick .gmBox{max-width:760px;width:100%;max-height:96vh;overflow:auto;padding:12px 14px}
#gmPick h2{margin:0 0 8px;text-align:center}
#gmPick .gmCards{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
#gmPick .gmCard{display:flex;flex-direction:column;gap:4px;text-align:left;padding:10px;border:2px solid #5a4630;border-radius:8px;background:#1e1712;color:#f0e6d0;cursor:pointer;font:inherit}
#gmPick .gmCard b{font-size:1.05em}#gmPick .gmCard small{opacity:.85;line-height:1.3}
#gmPick .gmCard.on{border-color:#ffd040;box-shadow:0 0 0 2px rgba(255,208,64,.35) inset;background:#2a2016}
#gmPick .gmCard.lock{opacity:.55}#gmPick .gmCard em{font-style:normal;color:#ffb080;font-size:.85em}
#gmPick .gmOpts p{margin:8px 0 4px}#gmPick .gmRow{display:flex;gap:6px;flex-wrap:wrap;align-items:center}#gmPick .gmRow.end{justify-content:flex-end;margin-top:10px}
#gmPick input{font:inherit;padding:6px 8px;width:11em;letter-spacing:2px;background:#0e0a08;color:#ffe8a0;border:1px solid #6a5434;border-radius:6px}
#gmPick .gmWarn{color:#ff9a8a;margin:8px 0 0}
@media (max-width:640px){#gmPick .gmCards{grid-template-columns:1fr}}
`; document.head.appendChild(st); }

// ---------- el personaje nuevo nace con su modo ----------
hookAfter('newPlayer', P => { const g = GM.pending; if (!g || !P) return; if (g.mode === 'sv') { P.gm = 'sv'; P.sv = { seed: g.seed, diff: g.diff, born: Date.now() }; } else if (g.mode === 'pd') P.gm = 'pd'; return P; });
hookAfter('startGame', (r, save, isNew) => { const g = GM.pending; GM.pending = null; if (GM.pick) GM.pick = null; if (!isNew || !g) return;
  if (g.mode === 'pd') setTimeout(() => toast('💀 ' + L2('Muerte permanente: cuida tu vida, solo tienes una.', 'Permadeath: be careful, you only have one life.'), 'warn', 6), 2500); });

// ---------- muerte permanente ----------
function pdOn() { return gmIs('pd'); }
// Cuenta como muerte lo que en el modo normal te lleva a la pantalla de muerte. Lo que no mata en el modo normal tampoco mata aquí:
// el sueño del principio, los duelos, el coliseo y las pruebas te levantan solos. «Derribado» solo dura si hay un amigo en tu mapa
// que pueda levantarte; si no, se muere en el acto.
hookAfter('startDown', () => { const P = G.P; if (!P || P.gm !== 'pd' || !P.downed) return; if (![...G.remote.values()].some(r => r.map === P.map && !r.dn)) giveUpDown(); });
hookBefore('showDeath', () => { const P = G.P; if (!P || P.gm !== 'pd') return; if (!P.pdDead) { if (!P.dead || P.downed) return; P.pdDead = Date.now(); try { saveGame(true); } catch (e) { } } pdDeathScreen(); return HOOK_SKIP; });
hookBefore('revive', () => { const P = G.P; if (P && P.gm === 'pd' && P.pdDead) { pdGhost(); return HOOK_SKIP; } });
hookBefore('reviveFromDown', () => { const P = G.P; if (P && P.pdDead) return HOOK_SKIP; });
function pdDeathScreen() { const P = G.P;
  openModal(`<div class="death pdx"><h1>💀 ${L2('Has muerto para siempre', 'You died forever')}</h1>
    <p>${esc(P.name)} · ${L2('nivel', 'level')} ${P.lv} · ${fmt((P.stats && P.stats.kills) || 0)} ${L2('monstruos vencidos', 'monsters defeated')}</p>
    <p class="hint">${L2('En Muerte permanente no se puede revivir. Puedes quedarte como fantasma para mirar el mundo (sin luchar, hablar ni recoger nada) o borrar la partida.', 'In Permadeath you cannot revive. You can stay as a ghost to watch the world (no fighting, talking or picking anything up) or delete the save.')}</p>
    <div class="row"><button class="btn" id="pdG">👻 ${L2('Seguir como fantasma', 'Stay as a ghost')}</button><button class="btn danger" id="pdDel">🗑 ${L2('Borrar partida', 'Delete save')}</button></div></div>`, 'deathm');
  $('#pdG').onclick = () => { closeModal(); pdGhost(); };
  $('#pdDel').onclick = () => askYes(L2('¿Borrar esta partida para siempre?', 'Delete this save forever?'), pdWipe, pdDeathScreen); }
function pdWipe() { try { storage.del(slotKey(SLOT)); if (typeof wipeCloud === 'function') wipeCloud(); } catch (e) { } location.reload(); }
function pdGhost() { GM.ghost = G.P; const P = G.P; P.dead = false; P.hp = 1; P.mp = 0; P.ifr = 99; P.target = null; setAnim(P, 'idle'); if (typeof closeModal === 'function') closeModal(); uiDirty.hud = true; banner('👻 ' + L2('Fantasma', 'Ghost'), L2('Solo puedes mirar. En Ajustes puedes borrar la partida.', 'You can only watch. You can delete the save in Settings.')); }
// al cargar una partida muerta: directo a fantasma
hookAfter('startGame', () => { const P = G.P; if (P && P.gm === 'pd' && P.pdDead) setTimeout(pdGhost, 300); });
// el fantasma no lucha, no habla, no recoge, no usa nada; nadie le hace daño
const pdG = () => !!(G.P && G.P.pdDead);
for (const f of ['doInteract', 'basicAttack', 'useSkill', 'useItem', 'equipFromInv', 'startFishing', 'doDance', 'learnSkill', 'openTravel', 'openCraft', 'openWorkbench'])
  hookBefore(f, () => { if (pdG()) { toast('👻 ' + L2('Eres un fantasma: solo puedes mirar.', 'You are a ghost: you can only watch.'), 'info', 2); return HOOK_SKIP; } });
hookBefore('hurtPlayer', () => { if (pdG()) return HOOK_SKIP; });
hookBefore('playerDie', () => { if (pdG()) return HOOK_SKIP; });
V33_TICKS.push(() => { const P = G.P; if (!P || !P.pdDead || !GM.ghost || GM.ghost !== P) return; P.ifr = 99; P.dead = false; if (P.hp !== 1) P.hp = 1; });
hookAround('drawEnt', (next, e, ...a) => { if (e && e === G.P && G.P.pdDead && typeof ctx !== 'undefined') { ctx.save(); ctx.globalAlpha = 0.42; try { return next(e, ...a); } finally { ctx.restore(); } } return next(e, ...a); });
// las partidas de cada modo se reconocen en la pantalla de título
hookAfter('refreshTitle', () => { try { document.querySelectorAll('#title [data-slot]').forEach(b => { const s = loadLocal(+b.dataset.slot); if (!s || b.querySelector('.gmTag')) return; const t = s.gm === 'sv' ? '⛏' : s.gm === 'pd' ? (s.pdDead ? '👻' : '💀') : ''; if (!t) return; const sp = document.createElement('span'); sp.className = 'gmTag'; sp.textContent = ' ' + t; const bb = b.firstChild; b.insertBefore(sp, bb && bb.nextSibling); }); } catch (e) { } });

// ---------- modo daltónico (Ajustes) ----------
const CB_MODES = [['', L2('No', 'Off')], ['p', L2('Protanopía (rojo)', 'Protanopia (red)')], ['d', L2('Deuteranopía (verde)', 'Deuteranopia (green)')], ['t', L2('Tritanopía (azul)', 'Tritanopia (blue)')]];
const CB_MAT = { p: '1 0 0 0 0 -0.255 1.255 0 0 0 0.303 -0.545 1.242 0 0 0 0 0 1 0', d: '1 0 0 0 0 -0.438 1.438 0 0 0 0.262 -0.562 1.3 0 0 0 0 0 1 0', t: '1.05 -0.382 0.332 0 0 0 1.234 -0.234 0 0 0 0 1 0 0 0 0 0 1 0' };
function cbApply() { const k = SETTINGS.cb || ''; let svg = document.getElementById('cbSvg');
  if (!svg) { svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.id = 'cbSvg'; svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.style.position = 'absolute';
    svg.innerHTML = Object.keys(CB_MAT).map(m => `<filter id="cbF${m}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${CB_MAT[m]}"/></filter>`).join(''); document.body.appendChild(svg); }
  document.documentElement.classList.remove('cbp', 'cbd', 'cbt'); if (k) document.documentElement.classList.add('cb' + k); }
{ const st = document.createElement('style'); st.textContent = `html.cbp{filter:url(#cbFp)}html.cbd{filter:url(#cbFd)}html.cbt{filter:url(#cbFt)}`; /* 7.60: en la raíz para todo el juego (título, creación, ventanas, mapa…); en la raíz no rompe los position:fixed */ document.head.appendChild(st); }
hookAfter('loadSettings', () => { try { cbApply(); } catch (e) { } });
hookAfter('renderOpts', (r, B) => { try { if (!B || B.querySelector('#oCb')) return; const h = [...B.querySelectorAll('h3')].find(x => /Partida|Save|Game data/i.test(x.textContent)) || B.querySelector('h3:last-of-type'); const d = document.createElement('div');
  d.innerHTML = `<h3>${L2('Accesibilidad', 'Accessibility')}</h3><label>${L2('Modo daltónico', 'Colour-blind mode')} <select id="oCb">${CB_MODES.map(([k, n]) => `<option value="${k}" ${(SETTINGS.cb || '') === k ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label><p class="hint">${L2('Ajusta los colores para distinguir mejor rojo, verde o azul. En teléfonos lentos puede bajar un poco la fluidez.', 'Adjusts colours so red, green or blue are easier to tell apart. On slow phones it may lower smoothness a little.')}</p>`;
  if (h) h.parentNode.insertBefore(d, h); else B.appendChild(d);
  B.querySelector('#oCb').onchange = e => { SETTINGS.cb = e.target.value; saveSettings(); cbApply(); sfx('ui'); }; } catch (e) { errOnce('cb opts', e); } });
// el fantasma de Muerte permanente puede borrar su partida desde Ajustes
hookAfter('renderOpts', (r, B) => { if (!B || !pdG() || B.querySelector('#oPdDel')) return; const d = document.createElement('div'); d.innerHTML = `<h3>💀 ${L2('Muerte permanente', 'Permadeath')}</h3><p class="hint">${L2('Este personaje murió. Borra la partida para crear otro en esta ranura.', 'This character died. Delete the save to create another in this slot.')}</p><button class="btn" id="oPdDel">🗑 ${L2('Borrar partida', 'Delete save')}</button>`; B.insertBefore(d, B.firstChild); d.querySelector('#oPdDel').onclick = () => askYes(L2('¿Borrar esta partida para siempre?', 'Delete this save forever?'), pdWipe); });
try { cbApply(); } catch (e) { }

// ---------- 7.59: cambiar de modo con un personaje que ya existe (cada modo guarda su propio progreso) ----------
// Normal y Supervivencia se pueden alternar desde Ajustes. Lo de un modo se guarda aparte (P.gmStash) mientras se juega el otro;
// solo se comparte lo que es del jugador y no del modo: nombre, clase, aspecto, compras, cosméticos, títulos, gremio y tiempo jugado.
// Muerte permanente solo se elige al crear el personaje: después ya no se puede activar, ni un personaje de Muerte permanente puede cambiar de modo.
SAVEKEYS.push('gmStash');
const GM_SHARED = ['v', 'name', 'cls', 'app', 'tbid', 'shopOwn', 'pdGot', 'pdDay', 'pbx', 'adDay', 'cos', 'wardrobe', 'hideHelm', 'cosTint', 'cosSets', 'heroLooks', 'wlook', 'wlooks', 'wfx', 'wfxOwn', 'wings', 'wskin', 'wskins', 'trAuraOff', 'titles', 'title', 'tips', 'tutSeen', 'seen', 'playT', 'clan', 'clanReq5', 'cosAuraOwn', 'cosAura', 'tmAdn'];
const gmCur = P => P && P.gm === 'sv' ? 'sv' : 'normal';
function gmSwitchPicker(sel) {
  const P = G.P; if (!P || P.gm === 'pd' || P.ghost) return; const cur = gmCur(P), st = P.gmStash || {}, unl = svUnlocked();
  const S = GM.sw = GM.sw && sel === undefined ? GM.sw : Object.assign(GM.sw || { diff: 'normal', seed: svRandSeed() }, { mode: sel || (GM.sw && GM.sw.mode) || (cur === 'sv' || !(unl || st.sv) ? 'normal' : 'sv') });
  let o = document.getElementById('gmPick'); if (!o) { o = document.createElement('div'); o.id = 'gmPick'; document.body.appendChild(o); }
  const info = k => k === cur ? L2('Estás jugando este modo.', 'You are playing this mode.') : st[k] ? L2('Sigues tu progreso de este modo (nivel {n}).', 'You continue your progress in this mode (level {n}).').replace('{n}', st[k].lv | 0) : L2('Empiezas de cero en este modo; tu progreso actual queda guardado.', 'You start from scratch in this mode; your current progress stays saved.');
  const card = (k, ic, n, lock) => `<button class="gmCard ${S.mode === k ? 'on' : ''} ${lock ? 'lock' : ''}" data-gm="${k}" ${lock ? 'aria-disabled="true"' : ''}><b>${ic} ${esc(n)}${k === cur ? ` · ${L2('Jugando ahora', 'Playing now')}` : ''}</b>${lock ? `<em>🔒 ${esc(lock)}</em>` : `<small>${esc(info(k))}</small>`}</button>`;
  const fresh = S.mode === 'sv' && cur !== 'sv' && !st.sv && unl;
  o.innerHTML = `<div class="gmBox frame"><h2>${L2('Cambiar de modo', 'Change mode')}</h2>
    <p class="hint">${L2('Cada modo tiene su propio progreso: nivel, objetos, oro, misiones y casa. Se comparten tu aspecto, compras, cosméticos, títulos y gremio.', 'Each mode has its own progress: level, items, gold, quests and house. Your look, purchases, cosmetics, titles and guild are shared.')}</p>
    <div class="gmCards">
      ${card('normal', '🗡', L2('Normal', 'Normal'))}
      ${card('sv', '⛏', L2('Supervivencia', 'Survival'), unl || cur === 'sv' || st.sv ? '' : L2('Llega a nivel 200 con un personaje', 'Reach level 200 with a character'))}
      ${card('pd', '💀', L2('Muerte permanente', 'Permadeath'), L2('Solo al crear un personaje nuevo', 'Only when creating a new character'))}
    </div>
    ${fresh ? `<div class="gmOpts"><p><b>${L2('Dificultad', 'Difficulty')}</b> <small>${L2('(solo cambia los monstruos de tu mundo de Supervivencia)', '(only changes the monsters of your Survival world)')}</small></p>
      <div class="gmRow">${SV_DIFF.map(d => `<button class="btn sm ${S.diff === d[0] ? 'gold' : ''}" data-gmd="${d[0]}">${esc(d[1])}</button>`).join('')}</div>
      <p><b>${L2('Semilla del mundo', 'World seed')}</b></p>
      <div class="gmRow"><input id="gmSeed" maxlength="12" value="${esc(S.seed)}" autocomplete="off" spellcheck="false"><button class="btn sm" id="gmRnd">🎲</button></div></div>` : ''}
    <p class="gmWarn" id="gmMsg"></p><div class="gmRow end"><button class="btn" id="gmBack">${L2('Volver', 'Back')}</button><button class="btn gold" id="gmGo" ${S.mode === cur || (S.mode === 'sv' && !unl && !st.sv) ? 'disabled' : ''}>${L2('Cambiar', 'Change')}</button></div></div>`;
  o.hidden = false;
  const say = t => { const m = o.querySelector('#gmMsg'); if (m) m.textContent = '🔒 ' + t; };
  o.querySelectorAll('[data-gm]').forEach(b => b.onclick = () => { const k = b.dataset.gm;
    if (k === 'pd') { sfx('hurt'); say(L2('La muerte permanente solo se puede elegir al crear un personaje nuevo, antes de entrar al juego.', 'Permadeath can only be chosen when creating a new character, before entering the game.')); return; }
    if (k === 'sv' && !unl && cur !== 'sv' && !st.sv) { sfx('hurt'); say(L2('Se desbloquea al llegar a nivel 200 con cualquier personaje.', 'Unlocks when any of your characters reaches level 200.')); return; }
    sfx('ui'); S.mode = k; gmSwitchPicker(k); });
  o.querySelectorAll('[data-gmd]').forEach(b => b.onclick = () => { S.diff = b.dataset.gmd; sfx('ui'); gmSwitchPicker(S.mode); });
  const si = o.querySelector('#gmSeed'); if (si) si.oninput = () => { S.seed = svCleanSeed(si.value) || S.seed; };
  const rd = o.querySelector('#gmRnd'); if (rd) rd.onclick = () => { S.seed = svRandSeed(); sfx('ui'); gmSwitchPicker(S.mode); };
  o.querySelector('#gmBack').onclick = () => { o.hidden = true; GM.sw = null; };
  o.querySelector('#gmGo').onclick = () => { if (S.mode === cur) return; if (S.mode === 'pd' || (S.mode === 'sv' && !unl && !st.sv)) { sfx('hurt'); say(S.mode === 'pd' ? L2('La muerte permanente solo se puede elegir al crear un personaje nuevo, antes de entrar al juego.', 'Permadeath can only be chosen when creating a new character, before entering the game.') : L2('Se desbloquea al llegar a nivel 200 con cualquier personaje.', 'Unlocks when any of your characters reaches level 200.')); return; } if (si) S.seed = svCleanSeed(si.value) || svRandSeed(); o.hidden = true; gmSwitch(S.mode, { seed: S.seed, diff: S.diff }); };
}
function gmSwitch(target, opt) {
  const P = G.P; if (!P || P.gm === 'pd' || P.ghost || P.dead || P.downed) return false; const cur = gmCur(P); if (target === cur || (target !== 'sv' && target !== 'normal')) return false; if (target === 'sv' && !svUnlocked() && !(P.gmStash && P.gmStash.sv)) return false;
  if (G.duel || (P.fishing && typeof stopFishing === 'function' && (stopFishing(), false))) return false;
  saveGame(true); const now = serializeP(P), stash = Object.assign({}, P.gmStash || {}), keep = {}, mine = {};
  for (const k in now) { if (k === 'gmStash') continue; if (GM_SHARED.includes(k)) keep[k] = now[k]; else mine[k] = now[k]; }
  stash[cur] = mine; const base = stash[target]; delete stash[target]; const fresh = !base;
  const next = Object.assign({}, base || {}, keep); next.gmStash = stash;
  if (target === 'sv') { next.gm = 'sv'; if (fresh) next.sv = { seed: svCleanSeed(opt && opt.seed) || svRandSeed(), diff: (opt && opt.diff) || 'normal', born: Date.now() }; } else delete next.gm;
  const js = JSON.stringify(next); if (js.length > 2.4e6) { toast(L2('La partida es demasiado grande para guardar dos modos.', 'The save is too big to keep two modes.'), 'warn', 5); return false; }
  G.noSave = true; storage.set(slotKey(SLOT), js);
  try { sessionStorage.setItem('thebound.gmAuto', JSON.stringify({ slot: SLOT, fresh: fresh ? 1 : 0 })); } catch (e) { }
  const go = () => location.reload(); try { const p = cloudSave(next); if (p && p.then) withTimeout(p, 4000).then(go, go); else go(); } catch (e) { go(); }
  return true; }
// tras recargar entra solo a la partida en el modo nuevo (si empieza de cero, como personaje nuevo: con la introducción del modo)
hookAfter('refreshTitle', () => { let a = null; try { a = JSON.parse(sessionStorage.getItem('thebound.gmAuto') || 'null'); sessionStorage.removeItem('thebound.gmAuto'); } catch (e) { } if (!a) return;
  setTimeout(() => { try { SLOT = a.slot | 0; const s = loadLocal(SLOT); if (!s || !titleMode) return; audioUnlock(); startGame(s, !!a.fresh); } catch (e) { errOnce('gm auto', e); } }, 60); });
hookAfter('renderOpts', (r, B) => { try { const P = G.P; if (!B || !P || titleMode || B.querySelector('#oGm')) return; const cur = gmCur(P), d = document.createElement('div');
  const nm = P.gm === 'pd' ? L2('Muerte permanente', 'Permadeath') : cur === 'sv' ? L2('Supervivencia', 'Survival') : L2('Normal', 'Normal');
  d.innerHTML = `<h3>🎮 ${L2('Modo de juego', 'Game mode')}</h3><p class="hint">${L2('Modo actual:', 'Current mode:')} <b>${esc(nm)}</b>. ${P.gm === 'pd' ? L2('Un personaje de Muerte permanente no puede cambiar de modo.', 'A Permadeath character cannot change mode.') : L2('Cada modo guarda su propio progreso. La muerte permanente solo se elige al crear un personaje.', 'Each mode keeps its own progress. Permadeath can only be chosen when creating a character.')}</p>${P.gm === 'pd' ? '' : `<button class="btn" id="oGm">🔁 ${L2('Cambiar de modo', 'Change mode')}</button>`}`;
  const h = B.querySelector('#oCb'), anchor = h && h.closest('label') && h.closest('label').parentNode; if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(d, anchor); else B.appendChild(d);
  const b = d.querySelector('#oGm'); if (b) b.onclick = () => { sfx('ui'); try { closePanel(); } catch (e) { } gmSwitchPicker(); }; } catch (e) { errOnce('gm opts', e); } });
