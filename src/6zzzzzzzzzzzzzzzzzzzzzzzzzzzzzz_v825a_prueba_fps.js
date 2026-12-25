// ================= 8.25: PRUEBA DE RENDIMIENTO (Ajustes › Pantalla y rendimiento) =================
// Sergio: «pruebas en teléfonos reales… ponlo en ajustes, que no cause lag, que los enemigos no lo maten y que vuelva al
// mismo lugar; si es nivel 1 no debería meterlo a otro lugar». Mide unos 30 s los fps y el peor tirón en cuatro sitios:
// donde estás, la plaza de Albor, el prado de al lado con 8 enemigos de prueba y la costa cercana (todo zona inicial).
// - Solo hay trabajo mientras se mide (PB8.on): fuera de la prueba no toca update/render ni crea nada.
// - El personaje no recibe daño ni muere, los enemigos de prueba no dan nada y no se guarda ni se envía la posición: antes
//   se guarda la partida, se saca una copia de los datos y al acabar (o cancelar) se deja todo igual que estaba.
// - No usa setMap: mueve solo la posición dentro del mundo, así no salta nada de los sistemas de viaje. Fuera del mundo
//   normal (casas, mazmorras, Supervivencia…) solo mide «Aquí», sin mover a nadie.
// - No envía nada por internet: sale lo que la persona copie.
const PB8 = { on: null, last: '' };
const PB8_MOBS = ['goblin', 'orco', 'esqueleto', 'lobo', 'bandido', 'caballero', 'gladiador', 'hechicera_violeta'];
const PB8_SPOT = { town: [118, 141], mobs: [117, 126], sea: [118, 192] };
const PB8_WAIT = 2200, PB8_LEN = 5800;
function pb8Name(k) { return k === 'town' ? L2('Pueblo', 'Town') : k === 'mobs' ? L2('Enemigos', 'Enemies') : k === 'sea' ? L2('Mar', 'Sea') : L2('Aquí', 'Here'); }

// ---------- protecciones mientras dura ----------
// Sergio: «que jamás te vuelva inmortal». La protección caduca sola: pasado el límite se termina la prueba aunque algo haya fallado.
const PB8_LIM = 55000;
function pb8On() { const R = PB8.on; if (!R) return false; if (performance.now() < R.lim) return true; pb8End(true); return false; }
hookBefore('hurtPlayer', () => { if (pb8On()) return HOOK_SKIP; });
hookBefore('playerDie', () => { if (pb8On()) return HOOK_SKIP; });
hookBefore('killMob', () => { if (pb8On()) return HOOK_SKIP; });
hookAround('hitMob', (next, ...a) => pb8On() ? 0 : next(...a));   // 0 de daño (hay habilidades que calculan con el resultado)
hookBefore('regionCheck', () => { if (pb8On()) return HOOK_SKIP; });
hookBefore('netPresence', () => { if (pb8On()) return HOOK_SKIP; });
hookBefore('netTick', dt => { if (pb8On()) { updateRemotes(dt); return HOOK_SKIP; } });
hookBefore('setMap', () => { if (pb8On()) return HOOK_SKIP; });
hookBefore('transition', () => { if (pb8On()) return HOOK_SKIP; });
hookBefore('toast', () => { if (pb8On()) return HOOK_SKIP; });
hookBefore('banner', () => { if (pb8On()) return HOOK_SKIP; });
hookBefore('a7Auto', () => { if (pb8On()) return HOOK_SKIP; });   // la calidad no cambia sola a media prueba

// ---------- copia del personaje y vuelta atrás ----------
const PB8_LIVE = new Set(['wstate']);   // el mundo sigue su curso (otros sistemas guardan referencias a él)
function pb8Clone(v) { try { return structuredClone(v); } catch (e) { return JSON.parse(JSON.stringify(v)); } }
function pb8Same(a, b) { try { return JSON.stringify(a) === JSON.stringify(b); } catch (e) { return a === b; } }
// deja `o` como `s` sin cambiar los objetos de sitio (hay sistemas que guardan referencias a ellos)
function pb8Put(o, s) {
  if (Array.isArray(s)) o.length = s.length; else for (const k of Object.keys(o)) if (!(k in s)) delete o[k];
  for (const k of Object.keys(s)) { const a = o[k], b = s[k]; if (a && b && typeof a === 'object' && typeof b === 'object' && Array.isArray(a) === Array.isArray(b) && !ArrayBuffer.isView(b)) pb8Put(a, b); else if (a !== b) o[k] = b; } }
function pb8Snap(P) { const S = { prim: {}, obj: {}, time: G.time, bits: P.exploredBits ? P.exploredBits.slice() : null, buffs: P.buffs ? P.buffs.map(b => [b, b.t]) : null, fol: [] };
  for (const k of Object.keys(P)) { const v = P[k]; if (v === null || (typeof v !== 'object' && typeof v !== 'function')) S.prim[k] = v; }
  for (const k of SAVEKEYS) { const v = P[k]; if (v && typeof v === 'object' && !PB8_LIVE.has(k)) S.obj[k] = pb8Clone(v); }
  for (const e of G.ents) if (e !== P && e.map === P.map && /^(comp|pet|kid|summon|hpet)$/.test(e.type || '')) S.fol.push([e, e.x, e.y, e.L]);
  return S; }
function pb8Back(P, S) {
  for (const k of SAVEKEYS) { if (PB8_LIVE.has(k)) continue; const v = P[k], s = S.obj[k]; if (s === undefined) { if (v && typeof v === 'object') delete P[k]; continue; } if (!pb8Same(v, s)) { if (v && typeof v === 'object' && Array.isArray(v) === Array.isArray(s)) pb8Put(v, s); else P[k] = s; } }
  for (const k of Object.keys(P)) { const v = P[k]; if ((v === null || (typeof v !== 'object' && typeof v !== 'function')) && !(k in S.prim) && !(k in S.obj)) delete P[k]; }
  Object.assign(P, S.prim); if (S.bits) P.exploredBits = S.bits; if (S.buffs) P.buffs = S.buffs.map(([b, t]) => { b.t = t; return b; }); G.time = S.time; P.target = null;
  for (const [e, x, y, L] of S.fol) { e.x = x; e.y = y; e.L = L; }
  try { calcStats(P); } catch (e) { errOnce('pb8 stats', e); } P.hp = S.prim.hp; P.mp = S.prim.mp; }

// ---------- ¿se puede? ----------
function pb8Why() { const P = G.P; if (!P || P.ghost || (typeof titleMode !== 'undefined' && titleMode)) return L2('Entra primero con tu personaje.', 'Enter with your character first.');
  if (P.dead || P.pdDead || P.down) return L2('Ahora no: espera a revivir.', 'Not now: wait until you revive.');
  if (G.t - (P.combatT || -99) < 5 || (typeof DUEL !== 'undefined' && DUEL) || (typeof CREW_DUEL !== 'undefined' && CREW_DUEL) || (typeof FR_DUEL !== 'undefined' && FR_DUEL)) return L2('Estás en combate: aléjate y prueba otra vez.', 'You are in combat: get away and try again.');
  if ((typeof ACT !== 'undefined' && ACT.k) || P.riding || P.drv || P.fishing || P.job || G.fading || (typeof CINE !== 'undefined' && CINE.on) || (typeof reel !== 'undefined' && reel.on)) return L2('Termina primero lo que estás haciendo.', 'Finish what you are doing first.');
  return ''; }
function pb8Free() { const P = G.P; return G.map === G.world && P.map === 'world' && !P.boat && !P.swim && !(typeof svOn === 'function' && svOn()); }

// ---------- la prueba ----------
function pb8Css() { if (document.getElementById('pb8css')) return; const st = document.createElement('style'); st.id = 'pb8css';
  st.textContent = `#pb8{position:fixed;inset:0;z-index:10060;touch-action:none}
#pb8 .pb8b{position:absolute;left:50%;top:calc(.6em + env(safe-area-inset-top,0px));transform:translateX(-50%);display:flex;gap:.7em;align-items:center;background:#0e0907;border:2px solid var(--gold,#d8a83a);border-radius:.7em;padding:.45em .8em;color:#fff4d8;max-width:94vw;white-space:nowrap}

.pb8r{text-align:left}.pb8r h2{margin:.1em 0 .4em}.pb8r table{width:100%;border-collapse:collapse;margin:.4em 0}.pb8r td,.pb8r th{padding:.28em .4em;border-bottom:1px solid rgba(216,168,58,.3);text-align:left}.pb8r td+td,.pb8r th+th{text-align:right;font-variant-numeric:tabular-nums}
.pb8r .g{color:#9dff8a}.pb8r .m{color:#ffd860}.pb8r .b{color:#ff7a6a}.pb8r textarea{width:100%;height:6.5em;box-sizing:border-box;font-size:.8em;user-select:text;-webkit-user-select:text}`; document.head.appendChild(st); }
function pb8Start() { if (PB8.on) return; const why = pb8Why(); if (why) { toast('📊 ' + why, 'warn'); return; }
  try { closeModal(); } catch (e) { } try { closePanel(); } catch (e) { }
  const P = G.P; saveGame(true); pb8Css();
  const box = document.createElement('div'); box.id = 'pb8'; box.innerHTML = `<div class="pb8b"><span></span><button class="btn sm" id="pb8X">${L2('Cancelar', 'Cancel')}</button></div>`; document.body.appendChild(box);
  const full = pb8Free(), R = PB8.on = { P, noSave: G.noSave, snap: pb8Snap(P), map: G.map, box, txt: box.querySelector('span'), sc: full ? ['here', 'town', 'mobs', 'sea'] : ['here'], i: -1, lim: performance.now() + PB8_LIM, t0: 0, l: 0, ts: [], res: [], mobs: [], sec: -1, full };
  G.noSave = true; for (const k in keys) keys[k] = false; inp.jx = inp.jy = 0; inp.attack = inp.act = false;
  box.querySelector('#pb8X').onclick = () => pb8End(true);
  setTimeout(() => { if (PB8.on === R) pb8End(true); }, PB8_LIM);
  try { pb8Next(performance.now()); requestAnimationFrame(pb8Frame); } catch (e) { errOnce('pb8 start', e); pb8End(true); } }
function pb8Go(k) { const s = PB8_SPOT[k], P = G.P, W = G.world; if (!s) return; let [x, y] = s;
  // si algo ocupa la casilla, la libre más cercana
  out: for (let r = 0; r < 7; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const X = s[0] + i, Y = s[1] + j; if (!blockedFor(W, X, Y, W.lvl[W.I(X, Y)])) { x = X; y = Y; break out; } }
  P.x = x * 16 + 8; P.y = y * 16 + 8; P.L = W.lvl[W.I(x, y)]; P.dir = 'down'; P.target = null; chunkBudget = 99; prewarm(W); updateCamera(0, true); }
function pb8Next(now) { const R = PB8.on; R.i++; R.ts = []; R.t0 = now; R.l = now; R.sec = -1; for (const m of R.mobs) m.remove = true; R.mobs = [];
  if (R.i >= R.sc.length) { pb8End(false); return; } const k = R.sc[R.i]; if (k === 'here') return;
  G.time = 12 * 60; pb8Go(k); const P = G.P; R.home = [P.x, P.y];
  if (k === 'mobs') PB8_MOBS.forEach((id, i) => { if (!MOBS[id]) return; const a = i / PB8_MOBS.length * 6.283, m = spawnMob(id, clamp(P.lv, 1, 60), P.x + Math.cos(a) * 88, P.y + Math.sin(a) * 66, P.L); m.pb8 = 1; m.elite = 0; R.mobs.push(m); }); }
function pb8Frame(now) { const R = PB8.on; if (!R) return; if (G.P !== R.P || G.map !== R.map) { pb8End(true); return; } requestAnimationFrame(pb8Frame);
  try { const P = R.P, t = now - R.t0, k = R.sc[R.i], d = now - R.l; R.l = now; if (d > 0) R.ts.push(d, t);
    if (P.S) P.hp = Math.max(P.hp, R.snap.prim.hp); G.paused = false;
    // camina poquito a los lados para que también cuente mover la cámara; con enemigos y en «Aquí» se queda quieto
    inp.jy = 0; inp.jx = k === 'town' || k === 'sea' ? (Math.floor(t / 650) % 2 ? -1 : 1) : 0;
    for (const m of R.mobs) { m.hp = m.maxhp; m.remove = false; if (Math.abs(m.x - P.x) > 150 || Math.abs(m.y - P.y) > 110) { m.x = m.home.x; m.y = m.home.y; } }
    const left = Math.ceil(((R.sc.length - R.i) * (PB8_WAIT + PB8_LEN) - t) / 1000); if (left !== R.sec) { R.sec = left; R.txt.textContent = '📊 ' + pb8Name(k) + ' · ' + left + ' s'; }
    if (t >= PB8_WAIT + PB8_LEN) { R.res.push(pb8Calc(k, R.ts)); pb8Next(now); } } catch (e) { errOnce('pb8', e); pb8End(true); } }
function pb8Calc(k, ts) { const a = []; let sum = 0, arr = 0; for (let i = 0; i < ts.length; i += 2) { if (ts[i + 1] > PB8_WAIT) { a.push(ts[i]); sum += ts[i]; } else if (i > 0) arr = Math.max(arr, ts[i]); }
  a.sort((x, y) => x - y); const n = a.length || 1; return { k, fps: Math.round(n * 1000 / (sum || 1)), worst: Math.round(a[n - 1] || 0), p95: Math.round(a[Math.floor(n * 0.95)] || a[n - 1] || 0), arr: Math.round(arr) }; }
function pb8End(cancel) { const R = PB8.on; if (!R) return; PB8.on = null; G.noSave = R.noSave;   // lo primero: sin protección y guardando otra vez, pase lo que pase
  R.box.remove(); for (const m of R.mobs) m.remove = true; G.ents = G.ents.filter(e => !e.pb8); inp.jx = inp.jy = 0;
  try { if (G.P === R.P) { pb8Back(R.P, R.snap); if (R.map === G.map) { chunkBudget = 99; prewarm(G.map); updateCamera(0, true); } } } catch (e) { errOnce('pb8 back', e); }
  G.shake = 0; uiDirty.hud = true; try { netPresence(true); } catch (e) { }
  if (cancel) { toast('📊 ' + L2('Prueba cancelada. Todo sigue como estaba.', 'Test cancelled. Everything is as it was.'), 'info', 4); return; }
  pb8Show(R); }
document.addEventListener('visibilitychange', () => { if (document.hidden && PB8.on) pb8End(true); });
for (const ev of ['keydown', 'keyup']) window.addEventListener(ev, e => { if (!PB8.on) return; e.stopImmediatePropagation(); if (e.key === 'Escape') pb8End(true); }, true);
// (70_main.js define onAndroidBack después de este archivo: se envuelve cuando ya ha cargado todo)
setTimeout(() => { const back = window.onAndroidBack; window.onAndroidBack = function () { if (PB8.on) { pb8End(true); return; } return back ? back.apply(this, arguments) : undefined; }; }, 0);

// ---------- resultado ----------
function pb8Phone() { const ua = navigator.userAgent || '', m = /Android ([\d.]+);\s*([^;)]+?)(?:\s+Build\/[^;)]*)?(?:;\s*wv)?\)/.exec(ua), c = /Chrome\/(\d+)/.exec(ua); let gpu = '';
  try { const g = document.createElement('canvas').getContext('webgl'); if (g) { const x = g.getExtension('WEBGL_debug_renderer_info'); gpu = String(x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER)).slice(0, 70); const l = g.getExtension('WEBGL_lose_context'); if (l) l.loseContext(); } } catch (e) { }
  const model = m && m[2] !== 'K' && !/^wv$/.test(m[2]) ? m[2].trim() : ''; let mem = 0; try { mem = Math.round(performance.memory.usedJSHeapSize / 1048576); } catch (e) { }
  return { name: m ? (model || 'Android') + ' (Android ' + m[1] + ')' : (/Windows|Mac OS|Linux|iPhone|iPad/.exec(ua) || ['?'])[0], gpu, chrome: c ? c[1] : '', cores: navigator.hardwareConcurrency || 0, ram: navigator.deviceMemory || 0, mem }; }
function pb8Sec(ms) { return (ms / 1000).toFixed(2) + ' s'; }
function pb8Show(R) { const F = pb8Phone(), low = Math.min(...R.res.map(r => r.fps)), yes = L2('sí', 'yes'), no = L2('no', 'no'), yn = v => v ? yes : no, aq = a7Get('aq', '1') === '1';
  const cls = v => v >= 45 ? 'g' : v >= 28 ? 'm' : 'b';
  const verd = low >= 50 ? '✅ ' + L2('Va muy fluido', 'Very smooth') : low >= 30 ? '👍 ' + L2('Va bien', 'Runs well') : low >= 20 ? '⚠ ' + L2('Va justo', 'Just about OK') : '🐢 ' + L2('Va lento', 'Runs slow');
  const tip8 = low >= 30 || OPT.on ? '' : A7.lite ? L2('Prueba a activar el modo optimizado en Ajustes.', 'Try turning on optimized mode in Settings.') : L2('Prueba a activar el modo ligero en Ajustes.', 'Try turning on light mode in Settings.');
  const lines = ['The Bound ' + GAME_VER + ' · ' + L2('Prueba de rendimiento', 'Performance test'), L2('Teléfono: ', 'Phone: ') + F.name + (F.cores ? ' · ' + F.cores + ' CPU' : '') + (F.ram ? ' · RAM ' + F.ram + ' GB' + (F.ram >= 8 ? '+' : '') : ''),
    'GPU: ' + (F.gpu || '?') + (F.chrome ? ' · WebView ' + F.chrome : ''), L2('Pantalla: ', 'Screen: ') + Math.round(innerWidth * devicePixelRatio) + 'x' + Math.round(innerHeight * devicePixelRatio) + ' (x' + (+devicePixelRatio).toFixed(2) + ')',
    L2('Gráficos: ', 'Graphics: ') + 'HD ' + HDS + (A8.off ? '-' : '+') + ' · ' + L2('automática ', 'automatic ') + yn(aq) + ' · ' + L2('ligero ', 'light ') + yn(A7.lite) + ' · ' + L2('optimizado ', 'optimized ') + yn(OPT.on) + ' · ' + L2('límite 30 ', '30 cap ') + yn(A7.cap30),
    ...R.res.map(r => pb8Name(r.k) + (r.k === 'here' ? ' [' + (R.full ? 'world' : G.map.id) + ']' : '') + ': ' + r.fps + ' fps · ' + L2('peor tirón ', 'worst stutter ') + r.worst + ' ms · p95 ' + r.p95 + ' ms' + (r.k === 'here' ? '' : ' · ' + L2('al llegar ', 'on arrival ') + r.arr + ' ms'))];
  if (F.mem) lines.push(L2('Memoria del juego: ', 'Game memory: ') + F.mem + ' MB'); PB8.last = lines.join('\n');
  openModal(`<div class="pb8r"><h2>📊 ${L2('Prueba de rendimiento', 'Performance test')}</h2><b>${verd}</b>${tip8 ? `<p class="hint">${tip8}</p>` : ''}
<table><tr><th>${L2('Lugar', 'Test spot')}</th><th>FPS</th><th>${L2('Peor tirón', 'Worst stutter')}</th></tr>${R.res.map(r => `<tr><td>${pb8Name(r.k)}</td><td class="${cls(r.fps)}">${r.fps}</td><td>${pb8Sec(r.worst)}</td></tr>`).join('')}</table>
<p class="hint">${L2('Tu personaje está donde lo dejaste. Copia el resultado y mándaselo a quien hace el juego: no se envía nada solo.', 'Your character is where you left it. Copy the result and send it to the game maker: nothing is sent by itself.')}${R.full ? '' : ' ' + L2('Para medir también el pueblo, los enemigos y el mar, haz la prueba al aire libre, fuera de casas, mazmorras y Supervivencia.', 'To also measure the town, the enemies and the sea, run the test outdoors, outside houses, dungeons and Survival.')}</p>
<textarea id="pb8T" readonly></textarea><div class="row"><button class="btn gold" id="pb8C">📋 ${L2('Copiar resultado', 'Copy result')}</button><button class="btn" id="pb8K">${L2('Cerrar', 'Close')}</button></div></div>`);
  const T = $('#pb8T'); T.value = PB8.last; $('#pb8K').onclick = closeModal;
  $('#pb8C').onclick = () => { T.focus(); T.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { }
    const good = () => toast('📋 ' + L2('Resultado copiado.', 'Result copied.'), 'info', 3), bad = () => ok ? good() : toast(L2('Mantén pulsado el texto para copiarlo.', 'Press and hold the text to copy it.'), 'info', 5);
    try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(PB8.last).then(good, bad); else bad(); } catch (e) { bad(); } }; }

// ---------- Ajustes ----------
hookAfter('renderOpts', (r, B) => { try { if (!B || !G.P || G.P.ghost || B.querySelector('#oPb8')) return; const a = B.querySelector('#oArt7'), l = a && a.closest('label'); if (!l) return;
  const d = document.createElement('div'); d.innerHTML = `<div class="row"><button class="btn gold" id="oPb8">📊 ${L2('Prueba de rendimiento', 'Performance test')}</button></div><p class="hint">${L2('Mide unos 30 segundos qué tan fluido va el juego en este teléfono. Tu personaje no recibe daño, no pierde nada y vuelve al mismo sitio.', 'Measures for about 30 seconds how smoothly the game runs on this phone. Your character takes no damage, loses nothing and returns to the same spot.')}</p>`;
  l.after(d); d.querySelector('#oPb8').onclick = pb8Start; } catch (e) { errOnce('pb8 opts', e); } });
