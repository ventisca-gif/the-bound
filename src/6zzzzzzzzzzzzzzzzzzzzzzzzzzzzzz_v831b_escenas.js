// ============================================================
// 8.31 · ESCENAS DE LOS JEFES (Sergio: «al empezar su misión de jefe… que se repita, pero darle skip siempre»)
// Al empezar la pelea con un jefe de la historia o importante, el jefe habla: la cámara va hasta él, dice lo suyo, contestas
// (a veces eligiendo la respuesta) y empieza el combate. Usa el motor de cinemáticas de Navidad (xmCine, v810c): el mundo
// está parado mientras dura y «Saltar ⏭» está siempre. Textos en tools/dev/escenas/*.txt → v831a (7 idiomas).
// En grupo la ven todos a la vez (abajo, «en grupo»). Sale cada vez que aparece el jefe; en Ajustes se puede dejar solo la primera vez o quitarlas.
// ============================================================
SAVEKEYS.push('escV');
const ESC = { m: null };
const escMode = () => storage.get('thebound.escj') || (navigator.webdriver ? '0' : '2');   // 2 siempre · 1 solo la primera vez · 0 nunca
function escCan(m) {
  const P = G.P, M = G.map; if (!m || !m.boss || m.escD || m.dying || m.hp <= 0 || !P || P.dead || P.downed || !M || !ESJ[m.mid]) return false;
  if (SCENE || XCN.on || (typeof CINE !== 'undefined' && CINE.on) || ACT.k || (typeof DUEL !== 'undefined' && DUEL)) return false;
  if (M.arena || (typeof TI !== 'undefined' && TI) || M.id === 'torre_infinita' || svOn() || m.summoned || m.arenaMob) return false;
  if (m.map !== M.id && m.map !== P.map || Math.hypot(m.x - P.x, m.y - P.y) > 340) return false;
  if (escLate(m)) return false;
  const k = escMode(); return k === '2' || k === '1' && !(P.escV || []).includes(m.mid);
}
const escDir = (a, b) => { const x = b.x - a.x, y = b.y - a.y; return Math.abs(x) > Math.abs(y) ? (x < 0 ? 'left' : 'right') : (y < 0 ? 'up' : 'down'); };
// pasos de la escena a partir de sus frases: B jefe, P jugador, N narrador, ? respuestas, 1/2 lo que contesta a cada una
function escSteps(m, who) {
  const P = G.P, T = ESJ[m.mid], out = [], op = T.filter(t => t[0] === '?'), n = m.name, B = (tx, grita) => ({ say: m, n, tx, escB: grita ? 2 : 1 });
  out.push({ cam: m, wait: 0.55, escIn: 1 }, { cam: m, wait: 0.75, escRoar: 1 });
  if (!ESG.sid && (P.bossKills || {})[m.mid]) { const E = ESJ._eco; out.push({ say: null, n: '', tx: E[(P.bossKills[m.mid] + n.length) % E.length][1] }); }
  let puesto = 0; const last = T.length - 1;
  T.forEach((t, i) => { const [q, tx] = t;
    if (q === 'B') out.push(B(tx, i === last)); else if (q === 'P') out.push({ say: who || 'P', n: who ? who.name : undefined, tx }); else if (q === 'N') out.push({ say: null, n: '', tx });
    else if (q === '?' && !puesto) { puesto = 1; out.push({ say: 'P', tx: '', ask: op.map((o, j) => [o[1], T.filter(r => r[0] === String(j + 1)).map(r => B(r[1], 1))]) }); } });
  return out;
}
function escPlay(m, sid) { const P = G.P; escGroup(m, sid); m.escD = 1; ESC.m = m; P.escV = P.escV || []; if (!P.escV.includes(m.mid)) { P.escV.push(m.mid); markDirty(); }
  m.dir = escDir(m, P); P.dir = escDir(P, m); setAnim(P, 'idle'); setAnim(m, 'idle');
  xmCine(escSteps(m, escWho()), () => { ESC.m = null; escOps(null); m.mcd = Math.max(m.mcd || 0, 1); m.cd = Math.max(m.cd || 0, 0.8); setAnim(m, 'idle'); if (!m.dying && G.map && m.map === G.P.map) { G.shake = 5; sfx('boss'); } }); }
hookAfter('showBoss', (r, m) => { if (m) { try { if (escCan(m)) escPlay(m); } catch (e) { errOnce('escena', e); } } });
// ---------- en grupo (online y multijugador local) ----------
// Todos los del grupo que están cerca ven la misma escena a la vez. Cada uno manda `es` = [jefe, escena, respuesta, saltar]:
// las frases avanzan solas al mismo ritmo, contesta quien la empezó (los demás ven quién está contestando) y se salta cuando
// todos los que la están viendo pulsan Saltar. Quien llega con el combate empezado no la ve: entra directo a pelear.
const ESG = { sid: '', mid: '', pick: -1, vote: 0, n: 0, seen: new Set(), fin: {} };
const escMates = () => { const P = G.P, o = []; if (PARTY.id) for (const r of G.remote.values()) if (r.pt === PARTY.id && r.map === P.map && !r.dn && dist(r.x, r.y, P.x, P.y) < 700) o.push(r); return o; };
const escIn = () => { const o = []; for (const r of G.remote.values()) if (r.pt === PARTY.id && r.esS === ESG.sid && G.t - r.esT < 3) o.push(r); return o; };
const escMine = () => !ESG.sid || ESG.sid.split(':')[1] === NET.myId;
const escWho = () => { if (escMine()) return null; const id = ESG.sid.split(':')[1]; for (const r of G.remote.values()) if (r.id === id) return r; return null; };
const escLate = m => PARTY.id && (jfFresh(m) || G.t - (ESG.fin[m.mid] === undefined ? -99 : ESG.fin[m.mid]) < 60);
function escGroup(m, sid) { ESG.mid = m.mid; ESG.pick = -1; ESG.vote = 0; ESG.sid = sid || (escMates().length ? (iAmLeader() ? 'a' : 'b') + ':' + NET.myId + ':' + (++ESG.n) + (Date.now() % 1e5) : ''); }
function escEndG() { if (ESG.sid) { ESG.seen.add(ESG.sid); ESG.fin[ESG.mid] = G.t; } ESG.sid = ''; const b = XCN.el && XCN.el.querySelector('.xcskip'); if (b) b.textContent = L2('Saltar ⏭', 'Skip ⏭'); }
hookAfter('partyPresence', (r, o) => { if (ESG.sid && XCN.on) o.es = [ESG.mid, ESG.sid, ESG.pick, ESG.vote]; });
hookAfter('partyRecv', (q, r, pr) => { const e = pr.es, P = G.P; if (!P || !PARTY.id || r.pt !== PARTY.id) return; if (!Array.isArray(e) || typeof e[1] !== 'string' || !/^[ab]:[\w-]{1,24}:\d{1,12}$/.test(e[1]) || !Object.hasOwn(ESJ, e[0])) { if (r.esS) { ESG.fin[r.esM] = G.t; r.esS = ''; } return; }
  r.esM = e[0]; r.esS = e[1]; r.esT = G.t; r.esV = e[3] ? 1 : 0; const own = e[1].split(':')[1] === r.id;
  if (ESG.sid && XCN.on) {
    if (e[0] === ESG.mid && e[1] < ESG.sid && ESG.pick < 0) { const w0 = escWho() || 'P'; ESG.seen.add(ESG.sid); ESG.sid = e[1]; const w = escWho(); if (w) for (const s of [XCN.cur, ...XCN.q]) if (s && s.say === w0 && !s.ask) { s.say = w; s.n = w.name; } if (XCN.cur && XCN.cur.ask) escAskUI(XCN.cur); }   // dos la empezaron a la vez: manda la del líder
    if (e[1] === ESG.sid && own && e[2] >= 0) { ESG.pick = e[2] | 0; if (XCN.cur && XCN.cur.ask) escPick(ESG.pick, 1); }
    return; }
  if (SCENE || XCN.on || P.dead || P.downed || r.map !== P.map || ESG.seen.has(e[1]) || escMode() === '0' || ACT.k) return;
  const m = G.ents.find(x => x.type === 'mob' && x.boss && x.mid === e[0] && !x.dying && !x.escD && x.map === P.map && dist(x.x, x.y, P.x, P.y) < 700); if (!m) return;
  m.escD = 1; if (m.state !== 'fight') { m.state = 'fight'; m.mcd = 1; m.lostT = 0; showBoss(m); setMusic('boss'); } escPlay(m, e[1]); });
hookBefore('xcSkip', () => { if (!ESG.sid || !XCN.on || ESG.go) return; const o = escIn(); if (!o.length) return; ESG.vote = 1; if (!o.every(r => r.esV)) return HOOK_SKIP; });
hookAfter('sceneUpdate', () => { if (!ESG.sid || !XCN.on) return; const s = XCN.cur, o = escIn(), n = o.filter(r => r.esV).length + ESG.vote, b = XCN.el.querySelector('.xcskip'), tx = L2('Saltar ⏭', 'Skip ⏭') + (o.length ? ' ' + n + '/' + (o.length + 1) : ''); if (b.textContent !== tx) b.textContent = tx;
  if (ESG.vote && o.every(r => r.esV)) { ESG.go = 1; try { xcSkip(); } finally { ESG.go = 0; } return; }
  if (!s || s.say === undefined || s.fin) return;
  if (s.ask) { if (ESG.pick >= 0) escPick(ESG.pick, 1); else if (s.t > (escMine() ? 10 : 15) || !escMine() && s.t > 2 && !escWho()) escPick(0, 1); }
  else if (XCN.typ >= XCN.txt.length && s.t > 1.8 + XCN.txt.length * 0.055) s.fin = 1; });
hookBefore('xcTap', () => { if (ESG.sid && escIn().length && XCN.cur && XCN.cur.say !== undefined && XCN.typ >= XCN.txt.length) return HOOK_SKIP; });
function escAskUI(s) { const w = escWho(); if (w) { escOps(null); const t = w.name + ' ' + L2('está contestando…', 'is answering…'); XCN.txt = t; XCN.typ = 0; XCN.tw = 0; } else { escOps(s); XCN.el.querySelector('.xctx').textContent = L2('¿Qué le dices?', 'What do you say?'); } }
// ---------- respuestas ----------
function escOps(s) { const el = XCN.el; if (!el) return; let b = el.querySelector('.xcop'); if (!s) { if (b) b.remove(); el.classList.remove('ask'); return; }
  if (!b) { b = document.createElement('div'); b.className = 'xcop'; el.appendChild(b); } el.classList.add('ask'); b.innerHTML = '';
  s.ask.forEach(([t], i) => { const o = document.createElement('button'); o.textContent = t; o.addEventListener('pointerdown', ev => ev.stopPropagation()); o.addEventListener('click', ev => { ev.stopPropagation(); escPick(i); }); b.appendChild(o); }); }
function escPick(i, grp) { const s = XCN.cur; if (!s || !s.ask || s.fin || !s.ask[i] || !grp && !escMine()) return; ESG.pick = i; sfx('ui'); escOps(null); const w = escWho(); XCN.q.unshift({ say: w || 'P', n: w ? w.name : undefined, tx: s.ask[i][0] }, ...s.ask[i][1]); s.fin = 1; }
hookBefore('xcTap', () => { if (XCN.cur && XCN.cur.ask) return HOOK_SKIP; });
hookAfter('xcStart', (r, s) => { if (s.ask) escAskUI(s); else escOps(null);
  const m = ESC.m; if (!m) return; if (s.escRoar || s.escB === 2) { setAnim(m, 'atk'); m.escA = 1; if (s.escRoar) { sfx('boss'); burst(m.x, m.y - (m.hgt || 30) * 0.5, 18, { sp: 70, up: 40, g: 40, life: 0.8, c: ['#ffffff', '#ffe08a', '#c070ff'] }); } } });
hookAfter('xcEnd', () => { escOps(null); escEndG(); ESC.m = null; });
// el jefe respira mientras habla y hace su gesto una vez al rugir (el mundo está parado: nadie más se mueve)
hookAfter('sceneUpdate', (r, dt) => { const m = ESC.m; if (!m || !XCN.on) return; dt = dt || 0.016; const n = animN(m, m.anim), f = m.af; stepAnim(m, dt, m.anim === 'atk' ? 7 : 4); if (m.escA && m.af < f) { m.escA = 0; setAnim(m, 'idle'); } });
// un golpe que ya venía de antes (proyectil, veneno, otro jefe) no hace daño mientras habla; si aun así mueres, la escena se cierra
hookAround('hurtPlayer', (next, ...a) => XCN.on && ESC.m ? 0 : next(...a));
hookAfter('playerDie', () => { if (XCN.on && ESC.m && G.P && G.P.dead) xcEnd(); });
// teclado: Intro o espacio para seguir, 1-2 para responder, Esc para saltar
addEventListener('keydown', e => { if (!XCN.on) return; const k = e.key; if (k === 'Escape') xcSkip(); else if (k === 'Enter' || k === ' ') { if (!e.repeat) xcTap(); } else if (k === '1' || k === '2') escPick(+k - 1); else return; e.preventDefault(); e.stopPropagation(); }, true);
{ const st = document.createElement('style'); st.textContent = `#xmCine .xcop{position:absolute;left:0;right:0;bottom:calc(20vh + 10px);display:flex;flex-direction:column;gap:7px;align-items:center;padding:0 1em}
#xmCine .xcop button{max-width:min(640px,88vw);width:100%;background:rgba(18,12,30,.92);color:#fff;border:2px solid #ffd23a;border-radius:10px;padding:.55em 1em;font:inherit;font-size:clamp(13px,2.3vh,18px);line-height:1.25;text-align:left;pointer-events:auto}
#xmCine .xcop button::before{content:'\\25B8  ';color:#ffd23a}#xmCine .xcop button:active{background:#4a2a7a}#xmCine.ask .xcgo{display:none}body.xmcine #secChip,body.xmcine #sbBan{display:none!important}`; document.head.appendChild(st); }
// ---------- ajuste ----------
hookAfter('renderOpts', (r, B) => { try { if (!B || B.querySelector('#oEsc')) return; const fr = B.querySelector('.frame') || B, hs = [...fr.querySelectorAll('h3')], before = hs.find(x => /Partida|Save|Game data/i.test(x.textContent)) || null, d = document.createElement('div'), k = escMode();
  d.innerHTML = `<h3>🎬 ${L2('Escenas de los jefes', 'Boss scenes')}</h3><div class="row" id="oEsc">${[['2', L2('Siempre', 'Always')], ['1', L2('Solo la primera vez', 'First time only')], ['0', L2('Nunca', 'Never')]].map(([v, t]) => `<button class="btn sm${k === v ? ' gold' : ''}" data-v="${v}">${t}</button>`).join('')}</div>`;
  if (before) fr.insertBefore(d, before); else fr.appendChild(d);
  for (const b of d.querySelectorAll('button')) b.onclick = () => { storage.set('thebound.escj', b.dataset.v); for (const x of d.querySelectorAll('button')) x.classList.toggle('gold', x === b); };
} catch (e) { errOnce('escopts', e); } });
if (typeof GSIS !== 'undefined') GSIS.push(['escenas', '🎬 ' + L2('Escenas de los jefes', 'Boss scenes'), () => [
  L2('Los jefes importantes y los de la historia hablan contigo antes de pelear, y a veces eliges qué contestar.', 'Story and important bosses talk to you before the fight, and sometimes you choose your answer.'),
  L2('La escena se puede saltar siempre con «Saltar ⏭». En Ajustes eliges si salen siempre, solo la primera vez o nunca.', 'You can always skip the scene with «Skip ⏭». In Settings you choose whether they play always, the first time only or never.'),
  L2('En grupo, la escena sale a la vez para los que estáis cerca: contesta quien la empezó y se salta cuando todos lo piden.', 'In a group, the scene plays at the same time for everyone nearby: whoever started it answers, and it is skipped when everyone asks.')]]);
