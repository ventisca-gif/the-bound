// ================= 7.55 · GREMIOS 2.0 (las dos ediciones) =================
// Pedido de Sergio: rangos (jefe 👑, hasta 2 oficiales ⭐ que pueden expulsar), votaciones, última conexión de cada
// miembro, pantalla de fundar con color de estandarte, emblema y color del emblema, lista con «Inspeccionar»,
// gremios abiertos o por solicitud, más miembros con el nivel y una sede-casona mucho más grande.
// Servidor (Firebase, el mismo de 5.47): campos nuevos en cl (bc, ec, ds, op, pw; m hasta 60), cv/{gremio}/{votación}
// y cr/{gremio}/{jugador}. Sergio tiene que pegar docs/firebase_rules.json otra vez; sin eso todo lo antiguo sigue
// funcionando y lo nuevo avisa con g5Rules().
// Se dibuja en una sola capa: hookBefore('clanOpen') con HOOK_SKIP sustituye la ventana (incluye los botones de la 5.48).
const G5_BC = ['#c83a3a', '#e07a2a', '#d8b030', '#3aa04a', '#2aa89a', '#3a7ad0', '#8a4ad0', '#d05aa0', '#c8c8d0', '#3a3446'];
const G5_OFF = 2, G5_POLL_H = 72;
for (const e of ['🕷', '☠', '🐲', '🦁', '🐍', '🦉', '🌀', '☀', '🗡', '🏰', '🔱', '💎', '🎭', '🐾', '🍁', '🦋']) if (!CLAN_EMB.includes(e)) CLAN_EMB.push(e);
SAVEKEYS.push('clanReq5', 'g5Chest', 'g5Train');
const g5Cap = lv => Math.min(60, 30 + (Math.max(1, lv | 0) - 1) * 2);
const g5Col = (i, d) => G5_BC[Number.isInteger(+i) && +i >= 0 && +i < G5_BC.length ? +i : d];
function g5Badge(v, cls) { v = v || {}; const bc = g5Col(v.bc, 0), ec = g5Col(v.ec, 8); return `<span class="g5b ${cls || ''}" style="background:${bc};border-color:${ec};text-shadow:0 0 2px ${ec},0 0 5px ${ec}">${esc(v.ic || '🛡')}</span>`; }
function g5Role(k, m) { if (CLAN.info && CLAN.info.o === k) return 'jefe'; return m && m.r === 'oficial' ? 'oficial' : 'miembro'; }
const g5MyRole = () => g5Role(clanMe(), CLAN.mem && CLAN.mem[clanMe()]);
const g5Staff = () => { const r = g5MyRole(); return r === 'jefe' || r === 'oficial'; };
const g5RoleIc = r => r === 'jefe' ? '👑' : r === 'oficial' ? '⭐' : '';
const g5RoleN = r => r === 'jefe' ? L2('Jefe', 'Leader') : r === 'oficial' ? L2('Oficial', 'Officer') : L2('Miembro', 'Member');
function g5Ago(t) { if (!t) return '—'; const s = Math.max(0, (Date.now() - t) / 1000);
  if (s < 300) return '🟢 ' + L2('En línea', 'Online'); if (s < 3600) return L2('Hace ' + Math.floor(s / 60) + ' min', Math.floor(s / 60) + ' min ago');
  if (s < 86400) return L2('Hace ' + Math.floor(s / 3600) + ' h', Math.floor(s / 3600) + ' h ago'); const d = Math.floor(s / 86400); return d === 1 ? L2('Hace 1 día', '1 day ago') : L2('Hace ' + d + ' días', d + ' days ago'); }
const g5Rules = () => toast(L2('El servidor de gremios aún no tiene esta función (falta actualizar sus reglas).', 'The guild server does not have this feature yet (its rules need updating).'), 'warn', 5);
const g5Ok = (s) => { if (s) toast(s, 'quest'); CLAN.at = 0; clanLoad(); };
const g5Name = s => { const n = cleanStr(s || '', 20).trim(); return typeof nameBad === 'function' && nameBad(n) ? '' : n; };

// el rango no se pierde cuando el propio jugador vuelve a escribir su fila (clanLoad la reescribe al abrir).
// Al fundar o unirse se vacían CLAN.mem/CLAN.info, así no se arrastra el rango de un gremio anterior.
hookAfter('clanMeRow', r => { try { const P = G.P, c = P && P.clan; if (!c || !r) return r; if (CLAN.info) { c.own = CLAN.info.o === clanMe() ? 1 : 0; const m = CLAN.mem && CLAN.mem[clanMe()]; r.r = c.own ? 'jefe' : m && m.r === 'oficial' ? 'oficial' : 'miembro'; } } catch (e) { } return r; });
// después de cargar el gremio: votaciones, solicitudes, poder y solicitudes aceptadas
hookBefore('clanOpen', () => { g5Open(); return HOOK_SKIP; });
function g5Extra() { const P = G.P, c = P && P.clan; if (!c || !clanNet() || CLAN.busy || !CLAN.mem || CLAN.g5at === CLAN.at) return; CLAN.g5at = CLAN.at;
  Promise.all([clanReq('cv/' + c.id).catch(() => null), g5Staff() ? clanReq('cr/' + c.id).catch(() => null) : Promise.resolve(null)]).then(([v, r]) => { CLAN.polls = v || {}; CLAN.reqs = r || {};
    // limpieza: votaciones terminadas hace más de 3 días
    if (g5Staff()) for (const [k, p] of Object.entries(CLAN.polls)) if (p && +p.e && Date.now() - p.e > 3 * 864e5) { delete CLAN.polls[k]; clanReq('cv/' + c.id + '/' + k, { m: 'DELETE' }).catch(() => { }); }
    // poder del gremio (suma de niveles) para la lista
    const pw = Object.values(CLAN.mem || {}).reduce((a, m) => a + (+m.lv || 0), 0); if (g5Staff() && CLAN.info && CLAN.info.pw !== pw) { CLAN.info.pw = pw; clanReq('cl/' + c.id, { m: 'PATCH', b: { pw } }).catch(() => { }); }
    if ($('#modal .clan')) g5Open(); }); }
function g5ReqCheck() { const P = G.P, q = P.clanReq5; if (P.clan || !q || !q.id || !clanNet()) return;
  if (Date.now() - (q.t || 0) > 14 * 864e5) { P.clanReq5 = null; return; }
  clanReq('cm/' + q.id + '/' + clanMe()).then(m => { if (!m || P.clan) return; return clanReq('cl/' + q.id).then(I_ => { if (!I_) { P.clanReq5 = null; return; }
    P.clan = { id: q.id, n: I_.n, tg: I_.tg, ic: I_.ic, own: 0, lv: clanLv(I_.xp) }; P.clanReq5 = null; markDirty(true); sfx('quest'); banner((I_.ic || '🛡') + ' ' + I_.n, L2('¡Te aceptaron en el gremio!', 'You were accepted into the guild!')); clanLoad(); }); }).catch(() => { }); }

// ---------- acciones ----------
function g5Create() { const P = G.P, n = g5Name($('#g5N') && $('#g5N').value), tg = cleanStr(($('#g5T') && $('#g5T').value) || '', 4).trim().toUpperCase(), F = CLAN.f5 || {}, ic = F.ic || CLAN_EMB[0];
  if (n.length < 3) return toast(L2('El nombre necesita de 3 a 20 letras (y sin palabras feas).', 'The name needs 3-20 letters (and no rude words).'), 'warn');
  if (!/^[A-Z0-9ÁÉÍÓÚÑ]{2,4}$/.test(tg)) return toast(L2('La sigla son 2-4 letras o números.', 'The tag is 2-4 letters or numbers.'), 'warn');
  if (P.gold < CLAN_COST) return toast(L2('Fundar un gremio cuesta ', 'Founding a guild costs ') + fmt(CLAN_COST) + L2(' de oro.', ' gold.'), 'warn');
  const id = (tg + '_' + Date.now().toString(36)).toLowerCase(), base = { n, tg, ic, o: clanMe(), xp: 0, m: 1, t: clanTs }, full = Object.assign({ bc: F.bc | 0, ec: F.ec === undefined ? 8 : F.ec | 0, op: F.op ? 1 : 0, ds: cleanStr(F.ds || '', 60) }, base);
  CLAN.busy = true; CLAN.mem = CLAN.info = null; g5Open();
  clanReq('cl/' + id, { m: 'PUT', b: full }).catch(() => clanReq('cl/' + id, { m: 'PUT', b: base }))
    .then(() => { P.gold -= CLAN_COST; P.clan = { id, n, tg, ic, own: 1, lv: 1 }; P.clanReq5 = null; return clanReq('cm/' + id + '/' + clanMe(), { m: 'PUT', b: clanMeRow() }); })
    .then(() => { CLAN.busy = false; CLAN.tab = 'info'; uiDirty.hud = true; markDirty(true); sfx('quest'); banner(ic + ' ' + n, L2('¡Has fundado tu gremio!', 'You founded your guild!')); clanSay(L2('¡Gremio fundado!', 'Guild founded!'), true); clanLoad(); }).catch(clanFail); }
function g5Join(id) { const P = G.P, C_ = (CLAN.list && CLAN.list[id]) || (CLAN.insp && CLAN.insp.id === id && CLAN.insp.info); if (!C_) return; const cap = g5Cap(clanLv(C_.xp));
  if ((C_.m || 0) >= cap) return toast(L2('Ese gremio está lleno.', 'That guild is full.'), 'warn');
  if (+C_.op === 1) { CLAN.busy = true; g5Open(); return clanReq('cr/' + id + '/' + clanMe(), { m: 'PUT', b: { n: cleanStr(P.name, 20) || '?', lv: clamp(P.lv | 0, 1, MAXLV), c: String(P.cls || '').slice(0, 12), t: clanTs } })
    .then(() => { CLAN.busy = false; P.clanReq5 = { id, n: C_.n, t: Date.now() }; markDirty(true); sfx('quest'); toast(L2('Solicitud enviada. Te avisaremos cuando te acepten.', 'Request sent. You will be told when you are accepted.'), 'quest', 4); g5Open(); })
    .catch(() => { CLAN.busy = false; g5Rules(); g5Open(); }); }
  CLAN.busy = true; CLAN.mem = CLAN.info = null; g5Open(); P.clan = { id, n: C_.n, tg: C_.tg, ic: C_.ic, own: 0, lv: clanLv(C_.xp) };
  clanReq('cm/' + id + '/' + clanMe(), { m: 'PUT', b: clanMeRow() }).then(() => clanReq('cm/' + id, { q: 'shallow=true' })).then(m => clanReq('cl/' + id + '/m', { m: 'PUT', b: Object.keys(m || {}).length || 1 }).catch(() => { }))
    .then(() => { CLAN.busy = false; CLAN.tab = 'info'; P.clanReq5 = null; markDirty(true); sfx('quest'); banner((C_.ic || '🛡') + ' ' + C_.n, L2('¡Te has unido al gremio!', 'You joined the guild!')); clanSay(L2('se ha unido al gremio.', 'joined the guild.'), true); clanLoad(); }).catch(e => { P.clan = null; clanFail(e); }); }
function g5Count(cid) { return clanReq('cm/' + cid, { q: 'shallow=true' }).then(m => clanReq('cl/' + cid + '/m', { m: 'PUT', b: Math.max(1, Object.keys(m || {}).length) })).catch(() => { }); }
function g5SetRole(k, r) { const c = G.P.clan, m = CLAN.mem && CLAN.mem[k]; if (!c || !m) return;
  if (r === 'oficial' && Object.entries(CLAN.mem).filter(([q, x]) => q !== k && g5Role(q, x) === 'oficial').length >= G5_OFF) return toast(L2('Solo puede haber ' + G5_OFF + ' oficiales.', 'There can only be ' + G5_OFF + ' officers.'), 'warn');
  clanReq('cm/' + c.id + '/' + k + '/r', { m: 'PUT', b: r }).then(() => { clanSay(r === 'oficial' ? L2('nombró oficial a ', 'made an officer: ') + m.n : L2('quitó el rango de oficial a ', 'removed the officer rank from ') + m.n, true); g5Ok(); }).catch(clanFail); }
function g5Kick(k) { const c = G.P.clan, m = CLAN.mem && CLAN.mem[k], me = g5MyRole(), his = g5Role(k, m); if (!c || !m || k === clanMe()) return;
  if (!(me === 'jefe' || (me === 'oficial' && his === 'miembro'))) return;
  askYes(L2('¿Expulsar a ' + m.n + ' del gremio?', 'Kick ' + m.n + ' from the guild?'), () => clanReq('cm/' + c.id + '/' + k, { m: 'DELETE' }).then(() => g5Count(c.id)).then(() => { clanSay(L2('expulsó a ', 'kicked ') + m.n + '.', true); g5Ok(L2(m.n + ' ya no está en el gremio.', m.n + ' is no longer in the guild.')); }).catch(clanFail), g5Open); }
function g5Give(k) { const c = G.P.clan, m = CLAN.mem && CLAN.mem[k]; if (!c || !m || g5MyRole() !== 'jefe') return;
  askYes(L2('¿Ceder el puesto de jefe a ' + m.n + '? Tú pasarás a ser oficial.', 'Hand leadership to ' + m.n + '? You will become an officer.'), () => clanReq('cl/' + c.id + '/o', { m: 'PUT', b: k }).then(() => Promise.all([clanReq('cm/' + c.id + '/' + k + '/r', { m: 'PUT', b: 'jefe' }), clanReq('cm/' + c.id + '/' + clanMe() + '/r', { m: 'PUT', b: 'oficial' })]))
    .then(() => { c.own = 0; markDirty(true); clanSay(L2('cedió el puesto de jefe a ', 'handed leadership to ') + m.n + '.', true); g5Ok(); }).catch(clanFail), g5Open); }
function g5Accept(k, yes) { const c = G.P.clan, q = CLAN.reqs && CLAN.reqs[k]; if (!c || !q) return; const lv = clanLv(CLAN.info && CLAN.info.xp);
  if (yes && Object.keys(CLAN.mem || {}).length >= g5Cap(lv)) return toast(L2('El gremio está lleno.', 'The guild is full.'), 'warn');
  const job = yes ? clanReq('cm/' + c.id + '/' + k, { m: 'PUT', b: { n: cleanStr(q.n, 20) || '?', lv: clamp(+q.lv || 1, 1, 700), c: String(q.c || '').slice(0, 12), r: 'miembro', t: clanTs } }).then(() => g5Count(c.id)) : Promise.resolve();
  job.then(() => clanReq('cr/' + c.id + '/' + k, { m: 'DELETE' })).then(() => { if (yes) clanSay(L2('aceptó a ', 'accepted ') + q.n + '.', true); delete CLAN.reqs[k]; g5Ok(); }).catch(clanFail); }
function g5Save(b) { const c = G.P.clan; if (!c) return; clanReq('cl/' + c.id, { m: 'PATCH', b }).then(() => { Object.assign(CLAN.info || {}, b); delete XSPR._c_sede_banner; g5Ok(L2('Gremio actualizado.', 'Guild updated.')); }).catch(g5Rules); }
function g5PollNew() { const c = G.P.clan, q = cleanStr(($('#g5Q') || {}).value || '', 80).trim(), o = $$('#modal .g5opt').map(i => cleanStr(i.value, 24).replace(/\|/g, '/').trim()).filter(Boolean);
  if (q.length < 3 || o.length < 2) return toast(L2('Escribe la pregunta y al menos 2 opciones.', 'Write the question and at least 2 options.'), 'warn');
  if (Object.values(CLAN.polls || {}).filter(p => p && +p.e > Date.now()).length >= 5) return toast(L2('Ya hay 5 votaciones abiertas.', 'There are already 5 open votes.'), 'warn');
  const k = Date.now().toString(36); clanReq('cv/' + c.id + '/' + k, { m: 'PUT', b: { q, o: o.join('|'), by: cleanStr(G.P.name, 20) || '?', t: clanTs, e: Date.now() + G5_POLL_H * 36e5 } })
    .then(() => { clanSay(L2('abrió una votación: ', 'opened a vote: ') + q, true); g5Ok(); }).catch(g5Rules); }
function g5Vote(k, i) { const c = G.P.clan, p = CLAN.polls && CLAN.polls[k]; if (!c || !p || +p.e < Date.now()) return;
  clanReq('cv/' + c.id + '/' + k + '/v/' + clanMe(), { m: 'PUT', b: i }).then(() => { p.v = p.v || {}; p.v[clanMe()] = i; sfx('click'); g5Open(); }).catch(g5Rules); }
function g5Inspect(id) { CLAN.view = 'insp'; CLAN.insp = { id, info: CLAN.list && CLAN.list[id], mem: null }; g5Open();
  Promise.all([clanReq('cl/' + id), clanReq('cm/' + id)]).then(([i, m]) => { if (!CLAN.insp || CLAN.insp.id !== id) return; CLAN.insp.info = i; CLAN.insp.mem = m || {}; g5Open(); }).catch(() => { CLAN.view = 'list'; clanFail(); }); }
function g5Search() { const q = cleanStr(($('#g5S') || {}).value || '', 20).trim(); CLAN.q = q; if (!q) return g5Open();
  const hit = Object.values(CLAN.list || {}).some(v => v && v.n && v.n.toLowerCase().includes(q.toLowerCase())); if (hit) return g5Open();
  clanReq('cl', { q: 'orderBy=%22n%22&equalTo=' + encodeURIComponent(JSON.stringify(q)) }).then(r => { Object.assign(CLAN.list = CLAN.list || {}, r || {}); if (!r || !Object.keys(r).length) toast(L2('No hay ningún gremio con ese nombre exacto.', 'No guild has that exact name.'), 'info'); g5Open(); }).catch(() => g5Open()); }

// ---------- ventana ----------
const g5Perks = lv => [[1, L2('+1 % de experiencia y oro de monstruos por nivel (máx. 10 %)', '+1% monster experience and gold per level (max 10%)')], [1, L2('Miembros: ', 'Members: ') + g5Cap(lv) + ' / 60'],
  [3, L2('Cofre diario en la sede (más oro con el nivel)', 'Daily chest in the hall (more gold with level)')], [5, L2('Muñecos de entrenamiento en la sede', 'Training dummies in the hall')], [8, L2('Sala de trofeos encendida', 'Trophy room lit up')], [12, L2('Estandarte dorado en la sede', 'Golden banner in the hall')]];
function g5Colors(sel, key) { return `<div class="g5cols">${G5_BC.map((c, i) => `<button class="g5c${sel === i ? ' on' : ''}" style="background:${c}" data-g5c="${key}:${i}" aria-label="${i}"></button>`).join('')}</div>`; }
function g5Row(id, v) { const lv = clanLv(v.xp), cap = g5Cap(lv), full = (v.m || 0) >= cap, req = +v.op === 1, mine = G.P.clanReq5 && G.P.clanReq5.id === id;
  return `<div class="g5row">${g5Badge(v)}<div class="g5i"><b>${esc(v.n)}</b> <small>[${esc(v.tg)}]</small><br><small>${L2('Nivel ', 'Level ')}${lv} · ${v.m || 1}/${cap} · ${v.pw ? fmt(v.pw) + ' ' + L2('poder', 'power') + ' · ' : ''}${req ? L2('Por solicitud', 'By request') : L2('Abierto', 'Open')}</small>${v.ds ? `<br><small class="g5ds">${esc(v.ds)}</small>` : ''}</div>
    <div class="g5a"><button class="btn sm" data-g5i="${esc(id)}">${L2('Inspeccionar', 'Inspect')}</button><button class="btn sm ${full || mine ? '' : 'gold'}" data-g5j="${esc(id)}" ${full || mine ? 'disabled' : ''}>${full ? L2('Lleno', 'Full') : mine ? L2('Enviada', 'Sent') : req ? L2('Solicitar', 'Request') : L2('Unirme', 'Join')}</button></div></div>`; }
function g5MemRow(k, m, info, act) { const r = (info && info.o === k) ? 'jefe' : m.r === 'oficial' ? 'oficial' : 'miembro', me = g5MyRole(), you = k === clanMe();
  let b = ''; if (act && !you) { if (me === 'jefe') b += r === 'oficial' ? `<button class="btn sm" data-g5r="${esc(k)}:miembro" title="${L2('Quitar oficial', 'Remove officer')}">⬇</button>` : `<button class="btn sm" data-g5r="${esc(k)}:oficial" title="${L2('Nombrar oficial', 'Make officer')}">⭐</button>`;
    if (me === 'jefe') b += `<button class="btn sm" data-g5g="${esc(k)}" title="${L2('Ceder jefe', 'Hand leadership')}">👑</button>`;
    if (me === 'jefe' || (me === 'oficial' && r === 'miembro')) b += `<button class="btn sm" data-g5k="${esc(k)}" title="${L2('Expulsar', 'Kick')}">✖</button>`; }
  return `<div class="g5row"><div class="g5i"><b>${g5RoleIc(r)} ${esc(m.n || '?')}</b>${you ? ' · ' + L2('tú', 'you') : ''}<br><small>${g5RoleN(r)} · ${L2('Nv. ', 'Lv. ')}${m.lv || 1} · ${esc(CLASSES[m.c] ? CLASSES[m.c].n : m.c || '')}</small></div><div class="g5seen">${g5Ago(+m.t)}</div><div class="g5a">${b}</div></div>`; }
function g5Open() { const P = G.P; if (!P) return; const c = P.clan, off = !clanNet(); let body = '', title = L2('Gremios', 'Guilds');
  if (off) body = `<p class="hint">📡 ${L2('Los gremios funcionan online: conéctate a internet (wifi o datos) para crear uno, buscar o unirte.', 'Guilds work online: connect to the internet (wifi or data) to create, search or join one.')}</p>${c ? `<p><b>${esc(c.ic)} ${esc(c.n)} [${esc(c.tg)}]</b> · ${L2('nivel ', 'level ')}${c.lv || 1}<br><small>${clanPerk(c.lv || 1)}</small></p>` : ''}<div class="row"><button class="btn gold" id="clR">${L2('Reintentar', 'Retry')}</button></div>`;
  else if (CLAN.busy) body = `<p class="hint">⏳ ${L2('Conectando…', 'Connecting…')}</p>`;
  else if (CLAN.err) body = `<p class="hint">⚠ ${esc(CLAN.err)}</p><div class="row"><button class="btn gold" id="clR">${L2('Reintentar', 'Retry')}</button></div>`;
  else if (CLAN.view === 'insp' && CLAN.insp) { const I_ = CLAN.insp.info || {}, mem = Object.entries(CLAN.insp.mem || {}).sort((a, b) => (b[1].t || 0) - (a[1].t || 0)), lv = clanLv(I_.xp); title = esc(I_.n || '…');
    body = `<div class="g5head">${g5Badge(I_, 'big')}<div><b>${esc(I_.n || '')}</b> [${esc(I_.tg || '')}]<br><small>${L2('Nivel ', 'Level ')}${lv} · ${mem.length || I_.m || 1}/${g5Cap(lv)} · ${+I_.op === 1 ? L2('Por solicitud', 'By request') : L2('Abierto', 'Open')}</small>${I_.ds ? `<br><small>${esc(I_.ds)}</small>` : ''}</div></div>
      <div class="clist">${CLAN.insp.mem ? mem.map(([k, m]) => g5MemRow(k, m, I_, false)).join('') : '<p class="hint">⏳</p>'}</div>
      <div class="row">${!c ? `<button class="btn gold" data-g5j="${esc(CLAN.insp.id)}">${+I_.op === 1 ? L2('Solicitar', 'Request') : L2('Unirme', 'Join')}</button>` : ''}<button class="btn" id="g5Back">◀ ${L2('Volver', 'Back')}</button></div>`; }
  else if (!c) { const F = CLAN.f5 = CLAN.f5 || { bc: 0, ec: 8, ic: CLAN_EMB[0], op: 0 }, q_ = (CLAN.q || '').toLowerCase(), rows = Object.entries(CLAN.list || {}).filter(([, v]) => v && v.n && (!q_ || (v.n + ' ' + v.tg).toLowerCase().includes(q_))).sort((a, b) => (b[1].xp || 0) - (a[1].xp || 0)), rq = P.clanReq5;
    body = `<div class="g5cols2"><div class="g5box"><h4>${L2('Fundar un gremio', 'Found a guild')}</h4><p class="hint">${L2('Dirige tu propio equipo: invita jugadores, elige quién puede unirse y nombra oficiales.', 'Lead your own team: invite players, choose who can join and name officers.')}</p>
      <div class="g5head">${g5Badge(F, 'big')}<div style="flex:1"><input id="g5N" maxlength="20" placeholder="${L2('Nombre (3-20 letras)', 'Name (3-20 letters)')}" value="${esc(F.n || '')}"><input id="g5T" maxlength="4" placeholder="${L2('Sigla', 'Tag')}" value="${esc(F.tg || '')}" style="width:5em;text-transform:uppercase;margin-top:.3em"></div></div>
      <small>${L2('Color del estandarte', 'Banner colour')}</small>${g5Colors(F.bc | 0, 'bc')}<small>${L2('Emblema', 'Emblem')}</small><div class="g5emb">${CLAN_EMB.map(e => `<button class="g5e${F.ic === e ? ' on' : ''}" data-g5e="${e}">${e}</button>`).join('')}</div>
      <small>${L2('Color del emblema', 'Emblem colour')}</small>${g5Colors(F.ec | 0, 'ec')}
      <input id="g5D" maxlength="60" placeholder="${L2('Descripción (opcional)', 'Description (optional)')}" value="${esc(F.ds || '')}" style="width:100%;margin:.3em 0"><label><input type="checkbox" id="g5O" ${F.op ? 'checked' : ''}> ${L2('Solo por solicitud', 'By request only')}</label>
      <div class="row"><button class="btn gold" id="g5C">${L2('Fundar gremio', 'Found guild')} · ${fmt(CLAN_COST)} ${L2('de oro', 'gold')}</button></div><p class="hint">${L2('El nombre no se puede cambiar después.', 'The name cannot be changed later.')}</p></div>
      <div class="g5box"><h4>${L2('Únete a un gremio', 'Join a guild')}</h4>${rq ? `<p class="hint">📨 ${L2('Solicitud enviada a ', 'Request sent to ')}<b>${esc(rq.n || '')}</b>. <button class="btn sm" id="g5RqX">${L2('Cancelar', 'Cancel')}</button></p>` : ''}
      <div class="row"><input id="g5S" placeholder="${L2('Nombre del gremio', 'Guild name')}" value="${esc(CLAN.q || '')}" style="flex:1;min-width:7em"><button class="btn sm gold" id="g5Sb">${L2('Buscar', 'Search')}</button></div>
      <div class="clist">${rows.length ? rows.map(([id, v]) => g5Row(id, v)).join('') : `<p class="hint">${L2('Aún no hay gremios. ¡Funda el primero!', 'No guilds yet. Found the first one!')}</p>`}</div></div></div>`; }
  else { const I_ = CLAN.info || {}, lv = clanLv(I_.xp), nx = Math.pow(lv, 2) * 5000, mem = Object.entries(CLAN.mem || {}).sort((a, b) => { const o = k => k[0] === I_.o ? 0 : k[1].r === 'oficial' ? 1 : 2; return o(a) - o(b) || (b[1].t || 0) - (a[1].t || 0); }),
      chat = Object.values(CLAN.chat || {}).sort((a, b) => (a.t || 0) - (b.t || 0)), T = CLAN.tab || 'info', staff = g5Staff(), nreq = Object.keys(CLAN.reqs || {}).length, polls = Object.entries(CLAN.polls || {}).filter(([, p]) => p && p.q).sort((a, b) => (b[1].e || 0) - (a[1].e || 0));
    c.own = I_.o === clanMe() ? 1 : 0; title = esc(c.n);
    body = `<div class="g5head">${g5Badge(Object.assign({ ic: c.ic }, I_), 'big')}<div><b style="font-size:1.15em">${esc(c.n)}</b> [${esc(c.tg)}] · ${L2('Nivel ', 'Level ')}${lv}${lv < 20 ? ` <small>(${fmt(I_.xp || 0)}/${fmt(nx)})</small>` : ''}<br><small>${g5RoleIc(g5MyRole())} ${g5RoleN(g5MyRole())} · ${mem.length}/${g5Cap(lv)} ${L2('miembros', 'members')}</small>${I_.ds ? `<br><small>${esc(I_.ds)}</small>` : ''}</div></div>
      <div class="row wrap">${[['info', '🏰 ' + L2('Gremio', 'Guild')], ['mem', '👥 ' + L2('Miembros', 'Members')], ['chat', '💬 Chat'], ['vote', '🗳 ' + L2('Votaciones', 'Votes') + (polls.some(([, p]) => +p.e > Date.now() && !(p.v && p.v[clanMe()] !== undefined)) ? ' •' : '')]].concat(staff ? [['req', '📨 ' + L2('Solicitudes', 'Requests') + (nreq ? ' (' + nreq + ')' : '')]] : []).concat(c.own ? [['set', '⚙ ' + L2('Ajustes', 'Settings')]] : []).map(([k, n]) => `<button class="btn sm ${T === k ? 'gold' : ''}" data-clt="${k}">${n}</button>`).join('')}</div>`;
    if (T === 'mem') body += `<p class="hint">${L2('👑 El jefe nombra hasta ' + G5_OFF + ' oficiales ⭐. Jefe y oficiales pueden expulsar (los oficiales, solo a miembros).', '👑 The leader names up to ' + G5_OFF + ' officers ⭐. Leader and officers can kick (officers, only members).')}</p><div class="clist">${mem.map(([k, m]) => g5MemRow(k, m, I_, staff)).join('')}</div>`;
    else if (T === 'chat') body += `<div class="clist clchat">${chat.length ? chat.map(m => `<div><b>${esc(m.n || '?')}</b> ${esc(m.x || '')}</div>`).join('') : `<p class="hint">${L2('Nadie ha escrito todavía.', 'Nobody has written yet.')}</p>`}</div><div class="row"><input id="clM" maxlength="120" placeholder="${L2('Escribe al gremio…', 'Write to the guild…')}" style="flex:1"><button class="btn sm gold" id="clMs">${L2('Enviar', 'Send')}</button></div>`;
    else if (T === 'vote') { body += `<div class="clist">${polls.length ? polls.map(([k, p]) => { const o = String(p.o || '').split('|'), v = p.v || {}, tot = Object.keys(v).length, mine = v[clanMe()], open = +p.e > Date.now();
        return `<div class="g5poll"><b>${esc(p.q)}</b><br><small>${esc(p.by || '')} · ${open ? L2('Termina en ', 'Ends in ') + Math.max(1, Math.ceil((p.e - Date.now()) / 36e5)) + ' h' : L2('Terminada', 'Closed')} · ${tot} ${L2('votos', 'votes')}</small>${o.map((t, i) => { const n = Object.values(v).filter(x => +x === i).length, pc = tot ? Math.round(n * 100 / tot) : 0;
          return `<button class="g5vo${+mine === i && mine !== undefined ? ' on' : ''}" data-g5v="${k}:${i}" ${open ? '' : 'disabled'}><span style="width:${pc}%"></span><em>${esc(t)}</em><i>${n} · ${pc}%</i></button>`; }).join('')}</div>`; }).join('') : `<p class="hint">${L2('No hay votaciones. El jefe y los oficiales pueden abrir una.', 'No votes yet. The leader and officers can open one.')}</p>`}</div>`;
      if (staff) body += `<h4>${L2('Nueva votación (' + G5_POLL_H + ' h)', 'New vote (' + G5_POLL_H + ' h)')}</h4><input id="g5Q" maxlength="80" placeholder="${L2('Pregunta', 'Question')}" style="width:100%"><div class="row wrap">${[1, 2, 3, 4].map(i => `<input class="g5opt" maxlength="24" placeholder="${L2('Opción ', 'Option ')}${i}" style="flex:1;min-width:6em">`).join('')}</div><div class="row"><button class="btn gold" id="g5Pn">🗳 ${L2('Abrir votación', 'Open vote')}</button></div>`; }
    else if (T === 'req') body += `<div class="clist">${nreq ? Object.entries(CLAN.reqs).map(([k, q]) => `<div class="g5row"><div class="g5i"><b>${esc(q.n || '?')}</b><br><small>${L2('Nv. ', 'Lv. ')}${q.lv || 1} · ${esc(CLASSES[q.c] ? CLASSES[q.c].n : q.c || '')} · ${g5Ago(+q.t).replace('🟢 ', '')}</small></div><div class="g5a"><button class="btn sm gold" data-g5y="${esc(k)}">✔</button><button class="btn sm" data-g5n="${esc(k)}">✖</button></div></div>`).join('') : `<p class="hint">${L2('No hay solicitudes pendientes.', 'No pending requests.')}</p>`}</div>`;
    else if (T === 'set' && c.own) { const S = CLAN.s5 = CLAN.s5 || { bc: g5Col(I_.bc, 0) === G5_BC[I_.bc | 0] ? I_.bc | 0 : 0, ec: I_.ec === undefined ? 8 : I_.ec | 0, ds: I_.ds || '', op: +I_.op === 1 ? 1 : 0, ic: c.ic };
      body += `<div class="g5head">${g5Badge(S, 'big')}<small>${L2('Así se verá vuestro emblema en la lista y en la sede.', 'This is how your emblem looks in the list and in the hall.')}</small></div><small>${L2('Color del estandarte', 'Banner colour')}</small>${g5Colors(S.bc, 'sbc')}<small>${L2('Color del emblema', 'Emblem colour')}</small>${g5Colors(S.ec, 'sec')}
        <input id="g5Ds" maxlength="60" placeholder="${L2('Descripción', 'Description')}" value="${esc(S.ds)}" style="width:100%;margin:.3em 0"><label><input type="checkbox" id="g5Op" ${S.op ? 'checked' : ''}> ${L2('Solo por solicitud (el jefe y los oficiales aceptan)', 'By request only (leader and officers accept)')}</label><div class="row"><button class="btn gold" id="g5Sv">${L2('Guardar', 'Save')}</button></div>`; }
    else body += `<h4>${L2('Ventajas por nivel', 'Perks by level')}</h4>${g5Perks(lv).map(([l, t]) => `<div class="g5perk${lv >= l ? ' on' : ''}">${lv >= l ? '✔' : '🔒 ' + L2('Nv. ', 'Lv. ') + l} ${esc(t)}</div>`).join('')}
      <p class="hint">${L2('Dona oro para subir el nivel (10 de oro = 1 de experiencia).', 'Donate gold to level up (10 gold = 1 experience).')}</p><div class="row wrap">${[10000, 100000, 1000000].map(g => `<button class="btn sm" data-cld="${g}">${L2('Donar ', 'Donate ')}${fmt(g)}</button>`).join('')}</div><p><small>${L2('Has donado: ', 'You donated: ')}${fmt(P.clanDon || 0)}</small></p>
      <div class="row wrap"><button class="btn gold" id="clSede">🏰 ${L2('Ir a la sede', 'Go to the hall')}</button><button class="btn" id="clWar">⚔ ${L2('Misiones y guerra', 'Missions and war')}</button><button class="btn sm" id="clL">${L2('Dejar el gremio', 'Leave the guild')}</button></div>`; }
  openModal(`<div class="frame clan g5"><h3>🛡 ${title}</h3>${body}<div class="row">${!off && !CLAN.busy ? `<button class="btn sm" id="clR2">⟳ ${L2('Actualizar', 'Refresh')}</button>` : ''}<button class="btn" id="clX">${L2('Cerrar', 'Close')}</button></div></div>`);
  const on = (s, f) => { const e = $(s); if (e) e.onclick = f; }, keep = () => { const F = CLAN.f5; if (!F) return; for (const [id, k] of [['#g5N', 'n'], ['#g5T', 'tg'], ['#g5D', 'ds']]) { const e = $(id); if (e) F[k] = e.value; } const o = $('#g5O'); if (o) F.op = o.checked ? 1 : 0; };
  on('#clX', () => { CLAN.view = 'list'; closeModal(); }); on('#clR', clanLoad); on('#clR2', () => { CLAN.at = 0; clanLoad(); }); on('#g5C', () => { keep(); g5Create(); }); on('#g5Back', () => { CLAN.view = 'list'; CLAN.insp = null; g5Open(); });
  on('#clL', () => askYes(L2('¿Dejar el gremio?', 'Leave the guild?'), clanLeave, g5Open)); on('#clSede', () => { closeModal(); sedeGo(); }); on('#clWar', () => { closeModal(); cgBoard(); });
  on('#g5Sb', g5Search); on('#g5RqX', () => { const q = P.clanReq5; if (q && clanNet()) clanReq('cr/' + q.id + '/' + clanMe(), { m: 'DELETE' }).catch(() => { }); P.clanReq5 = null; markDirty(true); g5Open(); });
  on('#clMs', () => { const i = $('#clM'); clanSay(i.value); i.value = ''; }); on('#g5Pn', g5PollNew);
  on('#g5Sv', () => { const I0 = CLAN.info || {}, S = CLAN.s5 || { bc: I0.bc | 0, ec: I0.ec === undefined ? 8 : I0.ec | 0 }; S.ds = $('#g5Ds').value; S.op = $('#g5Op').checked ? 1 : 0; g5Save({ bc: S.bc, ec: S.ec, ds: cleanStr(S.ds, 60), op: S.op }); CLAN.s5 = null; });
  { const i = $('#clM'); if (i) { i.onkeydown = e => { if (e.key === 'Enter') { clanSay(i.value); i.value = ''; } }; const ch = document.querySelector('#modal .clchat'); if (ch) ch.scrollTop = ch.scrollHeight; } }
  { const s = $('#g5S'); if (s) s.onkeydown = e => { if (e.key === 'Enter') g5Search(); }; }
  $$('#modal [data-g5c]').forEach(b => b.onclick = () => { keep(); const [k, i] = b.dataset.g5c.split(':'); if (k === 'bc' || k === 'ec') CLAN.f5[k] = +i; else if (CLAN.s5) { CLAN.s5.ds = $('#g5Ds').value; CLAN.s5.op = $('#g5Op').checked ? 1 : 0; CLAN.s5[k.slice(1)] = +i; } g5Open(); });
  $$('#modal [data-g5e]').forEach(b => b.onclick = () => { keep(); CLAN.f5.ic = b.dataset.g5e; g5Open(); });
  $$('#modal [data-g5i]').forEach(b => b.onclick = () => g5Inspect(b.dataset.g5i)); $$('#modal [data-g5j]').forEach(b => b.onclick = () => g5Join(b.dataset.g5j));
  $$('#modal [data-g5r]').forEach(b => b.onclick = () => { const [k, r] = b.dataset.g5r.split(':'); g5SetRole(k, r); }); $$('#modal [data-g5k]').forEach(b => b.onclick = () => g5Kick(b.dataset.g5k)); $$('#modal [data-g5g]').forEach(b => b.onclick = () => g5Give(b.dataset.g5g));
  $$('#modal [data-g5y]').forEach(b => b.onclick = () => g5Accept(b.dataset.g5y, true)); $$('#modal [data-g5n]').forEach(b => b.onclick = () => g5Accept(b.dataset.g5n, false));
  $$('#modal [data-g5v]').forEach(b => b.onclick = () => { const [k, i] = b.dataset.g5v.split(':'); g5Vote(k, +i); });
  $$('#modal [data-clt]').forEach(b => b.onclick = () => { CLAN.tab = b.dataset.clt; g5Open(); }); $$('#modal [data-cld]').forEach(b => b.onclick = () => clanDonate(+b.dataset.cld));
  if (c && !off && !CLAN.busy) g5Extra(); else if (!c && !off && !CLAN.busy && P.clanReq5 && !CLAN.rq5at) { CLAN.rq5at = 1; g5ReqCheck(); } }
// la última conexión se actualiza sola mientras juegas (cada 10 min)
let g5HbT = 30;
V33_TICKS.push(dt => { g5HbT -= dt || 0; if (g5HbT > 0) return; g5HbT = 600; const P = G.P; if (!P || !clanNet()) return;
  if (P.clan) clanReq('cm/' + P.clan.id + '/' + clanMe(), { m: 'PATCH', b: { t: clanTs, lv: clamp(P.lv | 0, 1, MAXLV) } }).catch(() => { }); else { CLAN.rq5at = 0; g5ReqCheck(); } });
{ const st = document.createElement('style'); st.textContent = `.g5b{display:inline-flex;align-items:center;justify-content:center;width:2.2em;height:2.2em;border:3px solid;border-radius:.45em .45em 1.1em 1.1em;font-size:1.05em;flex:none;box-shadow:inset 0 -3px rgba(0,0,0,.25)}.g5b.big{width:3.2em;height:3.4em;font-size:1.6em}
.g5 .g5head{display:flex;gap:.6em;align-items:center;margin:.3em 0}.g5 .g5row{display:flex;gap:.5em;align-items:center;padding:.35em;margin:.25em 0;background:rgba(0,0,0,.22);border:1px solid rgba(255,220,140,.18);border-radius:.4em}
.g5 .g5i{flex:1;min-width:0}.g5 .g5ds{opacity:.8}.g5 .g5a{display:flex;gap:.25em;flex-wrap:wrap;justify-content:flex-end}.g5 .g5seen{font-size:.8em;opacity:.85;white-space:nowrap}
.g5 .g5cols2{display:grid;grid-template-columns:1fr 1.25fr;gap:.6em}@media (max-width:620px){.g5 .g5cols2{grid-template-columns:1fr}}.g5 .g5box{background:rgba(0,0,0,.18);border:1px solid rgba(255,220,140,.2);border-radius:.5em;padding:.5em}
.g5 .g5cols,.g5 .g5emb{display:flex;flex-wrap:wrap;gap:.25em;margin:.2em 0 .45em}.g5 .g5c{width:1.7em;height:1.7em;border:2px solid #1a120a;border-radius:.3em}.g5 .g5c.on{outline:3px solid #fff}
.g5 .g5e{width:2em;height:2em;background:#2a2036;border:1px solid #5a4a6a;border-radius:.3em;font-size:1.05em}.g5 .g5e.on{background:#ffd040;border-color:#fff}
.g5 .g5perk{padding:.15em 0;opacity:.6}.g5 .g5perk.on{opacity:1}.g5 .g5poll{padding:.4em;margin:.3em 0;background:rgba(0,0,0,.2);border-radius:.4em}
.g5 .g5vo{position:relative;display:flex;width:100%;margin:.2em 0;padding:.35em .5em;background:#21182c;border:1px solid #5a4a6a;border-radius:.3em;color:inherit;overflow:hidden;text-align:left}.g5 .g5vo span{position:absolute;left:0;top:0;bottom:0;background:rgba(255,208,64,.28)}
.g5 .g5vo em{position:relative;flex:1;font-style:normal}.g5 .g5vo i{position:relative;font-style:normal;opacity:.85}.g5 .g5vo.on{border-color:#ffd040}.g5 input{max-width:100%}`; document.head.appendChild(st); }

// ================= SEDE-CASONA =================
// 44×30: vestíbulo, gran salón con el estandarte del gremio (sus colores), sala de trofeos (oeste), sala de entrenamiento
// (este), comedor y biblioteca al norte. Los 8 huecos de decorar de la 5.48 (s1-s8) se conservan y se añaden 16 más.
const SEDE5_SLOTS = [['s1', 13, 8], ['s2', 17, 7], ['s3', 26, 7], ['s4', 30, 8], ['s5', 13, 15], ['s6', 30, 15], ['s7', 17, 18], ['s8', 26, 18],
  ['s9', 3, 4], ['s10', 3, 9], ['s11', 40, 4], ['s12', 40, 9], ['s13', 13, 22], ['s14', 30, 22], ['s15', 18, 25], ['s16', 25, 25],
  ['s17', 3, 15], ['s18', 9, 15], ['s19', 34, 15], ['s20', 40, 15], ['s21', 10, 4], ['s22', 33, 4], ['s23', 13, 11], ['s24', 30, 11]];
for (const [s, x, y] of SEDE5_SLOTS) if (!SEDE_SLOTS.some(q => q[0] === s)) SEDE_SLOTS.push([s, x, y]);
Object.assign(SEDE_CAT, { armorstand: [L2('Armadura de exposición', 'Display armour'), 15000], weaprack: [L2('Armero', 'Weapon rack'), 12000], throne: [L2('Trono del jefe', 'Leader\'s throne'), 30000], pillar: [L2('Columna', 'Pillar'), 8000] });
hookAround('makeSede', () => { const id = 'sede_gremio', w = 44, h = 30, N = w * h, I = (x, y) => y * w + x; G.ents = G.ents.filter(e => e.map !== id);
  const M = { id, w, h, ter: new Uint8Array(N).fill(T.IWALL), lvl: new Uint8Array(N), reg: new Uint8Array(N), flags: new Uint8Array(N), isWorld: false, chunks: new Map(), dark: 0.04, music: 'town', I, sede: 1 };
  const fill = (x0, y0, x1, y1, t) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) M.ter[I(x, y)] = t; };
  fill(1, 2, w - 2, h - 2, T.PLANK);
  // muros interiores: alas oeste (x 1-8) y este (x 35-42), norte (y 2-6) con puertas
  for (let y = 2; y < h - 1; y++) { M.ter[I(9, y)] = T.IWALL; M.ter[I(34, y)] = T.IWALL; }
  for (let x = 10; x < 34; x++) M.ter[I(x, 6)] = T.IWALL; for (let x = 1; x < 9; x++) M.ter[I(x, 12)] = T.IWALL; for (let x = 35; x < w - 1; x++) M.ter[I(x, 12)] = T.IWALL;
  for (const [x, y] of [[9, 9], [9, 10], [9, 17], [9, 18], [34, 9], [34, 10], [34, 17], [34, 18], [15, 6], [16, 6], [27, 6], [28, 6], [4, 12], [5, 12], [38, 12], [39, 12]]) M.ter[I(x, y)] = T.PLANK;
  fill(19, 7, 24, h - 2, T.CARPET); fill(11, 8, 32, 9, T.CARPET); fill(2, 13, 8, h - 2, T.COBBLE); fill(35, 13, w - 2, h - 2, T.COBBLE); fill(11, 2, 20, 5, T.CARPET);
  const ex = w >> 1; M.ter[I(ex, h - 1)] = T.PLANK; M.ter[I(ex - 1, h - 1)] = T.PLANK; M.exit = { x: ex, y: h - 1 }; initMapObjs(M);
  const lv = clanLv(CLAN.info && CLAN.info.xp);
  ipObj(M, 'sede_banner', 21, 7, { solid: false }); ipObj(M, 'sede_board', 25, 8, { xact: 'cgboard' }); ipObj(M, 'sede_cofre', 18, 8, { xact: 'g5chest' });
  for (const x of [11, 32]) for (const y of [10, 16, 22]) ipObj(M, 'lamp', x, y, { solid: false });
  // sala de trofeos (oeste, abajo): un trofeo por cada hito de nivel del gremio
  [[3, 18, 3], [6, 18, 5], [3, 23, 8], [6, 23, 12], [3, 27, 16], [6, 27, 20]].forEach(([x, y, l]) => ipObj(M, lv >= l ? 'tr_trofeo' : 'sede_pedestal', x, y, { xact: 'g5trofeo', g5l: l }));
  // sala de entrenamiento (este, abajo): muñecos
  for (const [x, y] of [[37, 17], [40, 17], [37, 22], [40, 22], [38, 27]]) ipObj(M, 'sede_muneco', x, y, { xact: 'g5train' });
  // columnas a los lados de la alfombra, trono bajo el estandarte, plantas en las puertas
  for (const y of [11, 15, 19, 23]) { ipObj(M, 'pillar', 17, y); ipObj(M, 'pillar', 26, y); }
  ipObj(M, 'throne', 21, 10); for (const [x, y] of [[20, h - 3], [23, h - 3], [10, 8], [33, 8], [10, 19], [33, 19]]) ipObj(M, 'plant', x, y);
  ipObj(M, 'weaprack', 36, 13); ipObj(M, 'armorstand', 40, 13); ipObj(M, 'armorstand', 42, 26); ipObj(M, 'weaprack', 2, 13); ipObj(M, 'fireplace', 31, 2); ipObj(M, 'rug', 5, 7, { solid: false }); ipObj(M, 'rug', 38, 7, { solid: false });
  // comedor (norte) y biblioteca (noroeste)
  ipObj(M, 'table', 24, 3); ipObj(M, 'table', 28, 3); ipObj(M, 'bookshelf', 2, 2); ipObj(M, 'bookshelf', 4, 2); ipObj(M, 'bookshelf', 6, 2); ipObj(M, 'bookshelf', 37, 2); ipObj(M, 'plant', 41, 2);
  for (const [s, x, y] of SEDE5_SLOTS) { const f = CG.d[s]; const o = f ? ipObj(M, f, x, y) : ipObj(M, 'sede_slot', x, y, { solid: false }); o.xact = 'cgslot'; o.slot = s; }
  M.wdist = null; G.maps[id] = M; return M; });
// el estandarte usa los colores y el emblema del gremio (dorado desde el nivel 12)
{ const _sb = XSPR.sede_banner; XSPR.sede_banner = () => { const I_ = CLAN.info, c = G.P && G.P.clan; if (!I_ || !c) return _sb(); const [cv, g] = XC(48, 56), bc = g5Col(I_.bc, 0), ec = g5Col(I_.ec, 8), gold = clanLv(I_.xp) >= 12;
  g.fillStyle = '#5a3a1e'; g.fillRect(2, 2, 44, 4); g.fillStyle = gold ? '#ffd040' : '#3a2410'; g.fillRect(1, 1, 3, 6); g.fillRect(44, 1, 3, 6);
  g.fillStyle = bc; g.beginPath(); g.moveTo(7, 6); g.lineTo(41, 6); g.lineTo(41, 44); g.lineTo(24, 54); g.lineTo(7, 44); g.closePath(); g.fill();
  g.strokeStyle = gold ? '#ffd040' : ec; g.lineWidth = 2; g.stroke(); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(7, 38, 34, 3);
  g.font = '20px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = ec; g.shadowBlur = 6; g.fillText(c.ic || '🛡', 24, 25); g.shadowBlur = 0;
  return { c: cv, ax: 24, ay: 54 }; }; }
XSPR.sede_cofre = () => { const [c, g] = XC(22, 18); g.fillStyle = '#6a3a1a'; g.fillRect(2, 6, 18, 11); g.fillStyle = '#8a5a2a'; g.fillRect(2, 2, 18, 6); g.fillStyle = '#ffd040'; g.fillRect(2, 7, 18, 2); g.fillRect(9, 6, 4, 5); g.fillStyle = '#3a1a0a'; g.fillRect(10, 8, 2, 2); return { c, ax: 11, ay: 17 }; };
XSPR.sede_pedestal = () => { const [c, g] = XC(16, 22); g.fillStyle = '#5a5a66'; g.fillRect(3, 10, 10, 11); g.fillStyle = '#7a7a86'; g.fillRect(2, 8, 12, 3); g.fillRect(2, 19, 12, 2); return { c, ax: 8, ay: 21 }; };
XSPR.sede_muneco = () => { const [c, g] = XC(18, 30); g.fillStyle = '#5a3a1e'; g.fillRect(8, 12, 2, 17); g.fillRect(3, 14, 12, 2); g.fillStyle = '#d8b878'; g.fillRect(5, 10, 8, 10); g.beginPath(); g.arc(9, 7, 4, 0, 7); g.fill(); g.fillStyle = '#c83a3a'; g.beginPath(); g.arc(9, 15, 2.5, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(9, 15, 1, 0, 7); g.fill(); return { c, ax: 9, ay: 29 }; };
XACT.g5chest = [() => '🎁 ' + L2('Cofre del gremio', 'Guild chest'), 'gift', () => { const P = G.P, lv = clanLv(CLAN.info && CLAN.info.xp), d = calDay();
  if (lv < 3) return toast(L2('El cofre se abre con el gremio en nivel 3.', 'The chest opens at guild level 3.'), 'info'); if (P.g5Chest === d) return toast(L2('Ya abriste el cofre hoy. Vuelve mañana.', 'You already opened the chest today. Come back tomorrow.'), 'info');
  P.g5Chest = d; const g = 3000 * lv + P.lv * 40; P.gold += g; giveItem('ofm_medalla', 1 + Math.floor(lv / 5)); sfx('coin'); toast('🎁 +' + fmt(g) + L2(' de oro y medallas del gremio', ' gold and guild medals'), 'loot', 4); markDirty(true); }];
XACT.g5train = [() => '🎯 ' + L2('Entrenar', 'Train'), 'atk', () => { const P = G.P, lv = clanLv(CLAN.info && CLAN.info.xp), d = calDay();
  if (lv < 5) return toast(L2('Los muñecos se usan con el gremio en nivel 5.', 'The dummies unlock at guild level 5.'), 'info'); if (P.g5Train === d) return toast(L2('Ya entrenaste hoy.', 'You already trained today.'), 'info');
  P.g5Train = d; setAnim(P, 'atk', true); sfx('hit'); gainXp(Math.round(xpToNext(P.lv) * (0.02 + lv * 0.002))); floatText(P.x, P.y - 40, L2('¡Buen entrenamiento!', 'Good training!'), '#ffd040'); markDirty(true); }];
XACT.g5trofeo = [o => '🏆 ' + L2('Trofeo de nivel ', 'Level trophy ') + o.g5l, 'star', o => toast(clanLv(CLAN.info && CLAN.info.xp) >= o.g5l ? L2('Vuestro gremio llegó al nivel ' + o.g5l + '.', 'Your guild reached level ' + o.g5l + '.') : L2('Se enciende con el gremio en nivel ' + o.g5l + '.', 'Lights up at guild level ' + o.g5l + '.'), 'info')];
if (typeof GSIS !== 'undefined') GSIS.unshift(['g5gremio', '🛡 ' + L2('Gremios 2.0', 'Guilds 2.0'), () => [
  L2('Fundar: elige color del estandarte, emblema, color del emblema, descripción y si es abierto o por solicitud.', 'Found: choose banner colour, emblem, emblem colour, description and whether it is open or by request.'),
  L2('Rangos: el jefe 👑 nombra hasta 2 oficiales ⭐, cede el puesto y expulsa; los oficiales aceptan solicitudes y expulsan a miembros.', 'Ranks: the leader 👑 names up to 2 officers ⭐, hands over leadership and kicks; officers accept requests and kick members.'),
  L2('Miembros: cada uno muestra su última conexión. Votaciones de 72 h que abren el jefe y los oficiales.', 'Members: each one shows their last connection. 72-hour votes opened by the leader and officers.'),
  L2('Nivel: más miembros (30 a 60), cofre diario (nivel 3), muñecos de entrenamiento (nivel 5), trofeos y estandarte dorado. La sede es ahora una casona con salón, trofeos, entrenamiento, comedor, biblioteca y 24 huecos para decorar.', 'Level: more members (30 to 60), daily chest (level 3), training dummies (level 5), trophies and golden banner. The hall is now a manor with great hall, trophies, training, dining room, library and 24 decoration spots.')], () => null]);
