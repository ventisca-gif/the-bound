// ================= v7.81: PERFIL DE JUGADOR, AMISTAD E INTERCAMBIO (las dos ediciones, solo ganchos) =================
// Online (Photon) y multijugador local (WiFi): todo viaja en la «presencia» que ya manda cada jugador (V6_PRES/V6_RECVS de v556).
//  - Tocar a otro jugador abre un menú pequeño con 3 opciones: 👤 Ver perfil (otra ventana pequeña con equipo y estadísticas,
//    que se piden con pq81 y él responde con pf81 unos segundos), ⭐ amistad y 🤝 intercambiar. «Perfil privado» oculta lo tuyo.
//  - Amistad: lista propia (P.fr81, compartida entre modos); al otro le sale un aviso (fa81).
//  - Intercambio con 30 niveles de diferencia como mucho y del mismo modo (en Supervivencia la moneda es el Vínculo Platinum).
//    Armas, armaduras, materiales… (no objetos de misión, ligados, cosméticos ni bloqueados) y dinero (también donar).
//    Al llegar una solicitud sale un aviso arriba con Aceptar/Rechazar; en Ajustes se pueden desactivar (P.notr81, nt81).
// SIN DUPLICADOS (depósito): al confirmar, lo que ofreces sale de tu inventario a P.t81esc y se guarda la partida ANTES de
//  publicar tu firma (huella de [tu oferta, la suya]). El otro solo cambia si ve tu firma válida, y al hacerlo guarda el
//  número del intercambio en P.t81done. Tú recibes lo suyo cuando ves su firma o su «hecho». Si quitas la confirmación, lo
//  apartado vuelve solo cuando el otro confirma haber visto tu cambio (sv/sk) sin haber cambiado. Si se corta la conexión,
//  lo apartado espera: al volver a coincidir online, le preguntas (esq81) y su respuesta (esa81, según P.t81done) decide si
//  recibes lo suyo o te devuelve lo tuyo. Así nunca acaban los objetos en los dos lados.
// Con una ventana abierta el juego está en pausa y Photon no envía (phnTick no corre): s81Push lo envía mientras dure.
SAVEKEYS.push('fr81', 'priv81', 'notr81', 'id81', 't81done', 't81esc');
if (typeof GM_SHARED !== 'undefined') GM_SHARED.push('fr81', 'priv81', 'notr81', 'id81', 't81done');   // t81esc es del modo (objetos del modo)
const S81 = { want: new Map(), prof: new Map(), pfT: -99, view: null, fa: [], faSeen: new Set(), inv: null, no: null, pfAsk: 0, ans: null, invEl: null };
const T81 = { s: null, last: '' };
const T81_LV = 30, T81_SLOTS = 8, T81_RX = /^(ev_|pass|tb_|vip)/;
const s81Now = () => performance.now() / 1000;
function s81Mode(P) { P = P || G.P; return P && P.gm === 'sv' ? 's' : P && P.gm === 'pd' ? 'p' : 'n'; }
const S81_MODEN = { n: L2('Normal', 'Normal'), p: L2('Muerte permanente', 'Permadeath'), s: L2('Supervivencia', 'Survival') };
const s81Is = id => { const m = $('#modal'); return !!(m && !m.hidden && document.getElementById(id)); };
function s81Remote(id) { for (const r of G.remote.values()) if (r.id === id) return r; return null; }
function s81Friend(r) { const L = G.P && G.P.fr81; if (!L || !r) return null; return L.find(f => (r.k81 && f.i === r.k81) || (r.mk && f.k === r.mk) || f.n === r.name) || null; }
function s81Key() { const P = G.P; if (!P.id81) P.id81 = 'c' + Date.now().toString(36) + Math.floor(Math.random() * 2176782336).toString(36); return P.id81; }
const s81Modal = () => { const m = $('#modal'); return !!(m && !m.hidden); };

// ---------- lo que publico ----------
function s81Mine() {
  const P = G.P; if (P.priv81) return { pv: 1 }; const S = P.S || {}, eq = {};
  for (const sl in P.equip) { const e = P.equip[sl]; if (e && ITEMS[e.id]) eq[sl] = [e.id, e.up | 0]; }
  const o = { pw: S.power | 0, hp: S.maxhp | 0, mp: S.maxmp | 0, atk: S.atk | 0, def: S.def | 0, cr: Math.round(S.crit || 0), sp: Math.round(S.spd || 0), eq };
  if (P.clan && P.clan.n) o.gd = [String(P.clan.ic || '🛡').slice(0, 4), String(P.clan.n).slice(0, 24)];
  return o;
}
V6_PRES.push(o => {
  const P = G.P, t = s81Now(); o.g81 = s81Mode(); o.k81 = s81Key(); if (P.priv81) o.pv81 = 1; else if (P.S) o.pw81 = P.S.power | 0; if (P.notr81) o.nt81 = 1;
  const ask = []; for (const [id, w] of S81.want) { if (t - w < 6) ask.push(id); else S81.want.delete(id); } if (ask.length) o.pq81 = ask.slice(0, 4);
  if (t - S81.pfT < 6) o.pf81 = s81Mine();
  S81.fa = S81.fa.filter(f => t - f[1] < 8); if (S81.fa.length) o.fa81 = S81.fa.map(f => f[0]);
  if (S81.no && t - S81.no.t < 6) o.tn81 = [S81.no.to, S81.no.n]; else S81.no = null;
  const s = T81.s; if (s) o.t81 = { w: s.w, n: s.n, ph: s.ph, it: s.it, g: s.g, ok: s.ok || 0, v: s.v | 0, sv: s.th ? s.th.v | 0 : 0, sk: s.th ? s.th.ok || 0 : 0 };
  const E = P.t81esc; if (E && (!s || s.n !== E.n)) o.esq81 = [E.k, E.n];
  if (S81.ans && t - S81.ans.t < 6) o.esa81 = [S81.ans.n, S81.ans.d]; else S81.ans = null;
});

// ---------- lo que leo de los demás ----------
const s81Int = (v, a, b) => { v = Math.round(+v || 0); return v < a ? a : v > b ? b : v; };
const s81Str = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
function s81CleanProf(d) {
  if (!d || typeof d !== 'object') return null; if (d.pv) return { pv: 1 };
  const o = { pw: s81Int(d.pw, 0, 1e9), hp: s81Int(d.hp, 0, 1e9), mp: s81Int(d.mp, 0, 1e9), atk: s81Int(d.atk, 0, 1e9), def: s81Int(d.def, 0, 1e9), cr: s81Int(d.cr, 0, 100), sp: s81Int(d.sp, 0, 999), eq: {} };
  if (d.eq && typeof d.eq === 'object') for (const sl in d.eq) { const e = d.eq[sl]; if (Array.isArray(e) && typeof e[0] === 'string' && ITEMS[e[0]] && /^[a-z0-9_]{1,16}$/i.test(sl)) o.eq[sl] = [e[0], s81Int(e[1], 0, 99)]; }
  if (Array.isArray(d.gd) && typeof d.gd[1] === 'string') o.gd = [String(d.gd[0] || '').slice(0, 4), d.gd[1].slice(0, 24)];
  return o;
}
function s81CleanTrade(t) {
  if (!t || typeof t !== 'object' || typeof t.w !== 'string' || typeof t.n !== 'string') return null;
  const it = []; if (Array.isArray(t.it)) for (const e of t.it.slice(0, T81_SLOTS)) if (Array.isArray(e) && typeof e[0] === 'string' && e[0].length < 40) it.push(t81QlOk(e[3]) ? [e[0], s81Int(e[1], 1, 99999), s81Int(e[2], 0, 99), e[3], t81DtOk(e[4])] : [e[0], s81Int(e[1], 1, 99999), s81Int(e[2], 0, 99)]);
  return { w: t.w.slice(0, 16), n: t.n.slice(0, 12), ph: ['ask', 'on', 'done'].includes(t.ph) ? t.ph : 'ask', it, g: s81Int(t.g, 0, 1e12), ok: s81Str(t.ok, 16) || 0, v: s81Int(t.v, 0, 1e9), sv: s81Int(t.sv, 0, 1e9), sk: s81Str(t.sk, 16) || 0 };
}
V6_RECVS.push((r, pr) => {
  const P = G.P, me = NET.myId; if (!P) return; r.g81 = s81Str(pr.g81, 1) || 'n'; r.pv81 = !!pr.pv81; r.nt81 = !!pr.nt81; r.k81 = s81Str(pr.k81, 40); r.pw81 = s81Int(pr.pw81, 0, 1e12); r._s81 = s81Now();
  if (Array.isArray(pr.pq81) && pr.pq81.includes(me)) { const fresh = s81Now() - S81.pfT > 3; S81.pfT = s81Now(); if (fresh) S81.pfAsk = 1; }
  if (pr.pf81 && r.id) { const d = s81CleanProf(pr.pf81); if (d) { const old = S81.prof.get(r.id), js = JSON.stringify(d); S81.prof.set(r.id, { d, t: s81Now(), js }); if (S81.view === r.id && (!old || old.js !== js) && s81Is('s81p')) s81Prof(); } }
  if (Array.isArray(pr.fa81) && pr.fa81.includes(me) && r.name && !S81.faSeen.has(r.name)) { S81.faSeen.add(r.name); toast('⭐ ' + r.name + ' ' + L2('te agregó como amigo.', 'added you as a friend.'), 'info', 4); }
  r.t81 = s81CleanTrade(pr.t81); r.tn81 = Array.isArray(pr.tn81) && pr.tn81[0] === me ? String(pr.tn81[1] || '') : '';
  try { t81Recv(r); } catch (e) { errOnce('t81 recv', e); }
  // depósito pendiente de un intercambio cortado: me preguntan a mí / me responden
  try {
    const q = pr.esq81; if (Array.isArray(q) && q[0] === P.id81 && typeof q[1] === 'string') { const n = q[1].slice(0, 12), s = T81.s;
      if (!(s && s.n === n && s.ph !== 'done')) { const d = (Array.isArray(P.t81done) && P.t81done.some(e => e[0] === n)) || (s && s.n === n && s.ph === 'done') ? 1 : 0; if (!S81.ans || S81.ans.n !== n) { S81.ans = { n, d, t: s81Now() }; S81.pfAsk = 1; } else S81.ans.t = s81Now(); } }
    const a = pr.esa81, E = P.t81esc; if (E && Array.isArray(a) && a[0] === E.n && r.k81 && r.k81 === E.k && !(T81.s && T81.s.n === E.n)) { if (a[1] === 1) t81EscFin(E.name); else t81EscBack(); }
  } catch (e) { errOnce('t81 esc', e); }
});

// ---------- tocar a un jugador ----------
function s81Hit(wx, wy) {
  const P = G.P; let best = null, bd = 1e9;
  for (const r of G.remote.values()) { if (!r.id || r.map !== P.map || r.ghost) continue; const z = r.z || 0, dx = Math.abs(wx - r.x), top = r.y - 34 - z, bot = r.y + 6 - z;
    if (dx > 12 || wy < top || wy > bot) continue; const d = dx + Math.abs(wy - (r.y - 14 - z)); if (d < bd) { bd = d; best = r; } }
  return best;
}
function s81Bind() {
  const cv = $('#game'); if (!cv || cv._s81) return; cv._s81 = 1;
  cv.addEventListener('pointerdown', e => {
    if (!G.P || titleMode || !G.remote.size || s81Modal() || ($('#panel') && !$('#panel').hidden) || (typeof BLD !== 'undefined' && BLD.on)) return;
    const R = cv.getBoundingClientRect(); if (!R.width) return; const wx = (e.clientX - R.left) / R.width * VW + G.cam.x, wy = (e.clientY - R.top) / R.height * VH + G.cam.y;
    const r = s81Hit(wx, wy); if (!r) return; e.preventDefault(); e.stopPropagation(); s81Open(r.id);
  });
}
s81Bind(); window.addEventListener('load', s81Bind);

// ---------- menú pequeño (3 opciones) ----------
const S81_SLOTN = { weapon: L2('Arma', 'Weapon'), head: L2('Cabeza', 'Head'), body: L2('Cuerpo', 'Body'), legs: L2('Piernas', 'Legs'), feet: L2('Pies', 'Feet'), hands: L2('Manos', 'Hands'), acc: L2('Accesorio', 'Accessory'), acc2: L2('Accesorio', 'Accessory'), ring: L2('Anillo', 'Ring'), neck: L2('Collar', 'Necklace'), off: L2('Mano izquierda', 'Off hand'), cape: L2('Capa', 'Cape') };
function s81ItemName(id, up) { const I = ITEMS[id]; return I ? esc(I.n) + (up ? ' +' + up : '') : '❓ ' + L2('Objeto desconocido', 'Unknown item'); }
function s81Open(id) { const r = s81Remote(id); if (!r) return; S81.view = id; s81Render(); try { sfx('ui'); } catch (e) { } }
function s81Refresh() { if (s81Is('s81')) s81Render(); else if (s81Is('s81p')) s81Prof(); }
function s81Head(r, big) { const C = CLASSES[r.cls], fr = s81Friend(r), pw = r.pv81 ? '🔒' : r.pw81 ? fmt(r.pw81) : '…';
  return `<div class="s81h"><canvas class="s81pic${big ? ' big' : ''}" width="96" height="96"></canvas><div><h3>${esc(r.name || '?')}${fr ? ' ⭐' : ''}</h3><p class="hint">${L2('Nv.', 'Lv.')} ${r.lv | 0} · ${C ? esc(C.n) : '?'} · ${S81_MODEN[r.g81] || S81_MODEN.n}</p><p class="s81pw">⚡ ${L2('Poder', 'Power')}: <b>${pw}</b></p></div></div>`; }
// foto del personaje tal como se ve ahora en el mapa (piel, peinado, armadura y cosméticos), con el mismo dibujo HD que el juego
function s81Pic(r) { try {
  const cv = $('#mbody .s81pic'); if (!cv) return; let A = r.atlas; if (!A) { A = remoteAtlas(r); r.atlas = A; } if (!A || !(A.fw > 0)) return;
  const x = cv.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, cv.width, cv.height);
  const k = Math.max(1, Math.floor(Math.min(cv.width / A.fw, cv.height / A.fh))), w = A.fw * k, h = A.fh * k, col = A.idx && A.idx.idle != null ? A.idx.idle : 0;
  atlasBlit(x, A, col, 0, Math.round((cv.width - w) / 2), cv.height - h, w, h);
  if (A.ready === false || (A.hdL && !A.hd)) setTimeout(() => { if ($('#mbody .s81pic') === cv) s81Pic(r); }, 500);
} catch (e) { errOnce('s81 pic', e); } }
function s81Render() {
  const P = G.P, r = s81Remote(S81.view); if (!r) { if (s81Is('s81') || s81Is('s81p')) closeModal(); S81.view = null; return; }
  const fr = s81Friend(r), inv = S81.inv && S81.inv.id === r.id && T81.s === null ? S81.inv : null, diff = Math.abs((P.lv | 0) - (r.lv | 0));
  const why = t81Why(r), inTr = !!(T81.s && T81.s.w === r.id);
  openModal(`<div id="s81">${s81Head(r)}
    ${inv ? `<div class="s81inv">🤝 ${L2('Quiere intercambiar contigo.', 'Wants to trade with you.')}<div class="row"><button class="btn gold sm" id="s81acc">${L2('Aceptar', 'Accept')}</button><button class="btn sm" id="s81dec">${L2('Rechazar', 'Decline')}</button></div></div>` : ''}
    <div class="s81m"><button class="btn" id="s81pv">👤 ${L2('Ver perfil', 'View profile')}</button>
    <button class="btn${fr ? '' : ' gold'}" id="s81fr">${fr ? '💔 ' + L2('Quitar amistad', 'Remove friend') : '⭐ ' + L2('Agregar amistad', 'Add friend')}</button>
    <button class="btn" id="s81tr" ${(why || inv) && !inTr ? 'disabled' : ''}>🤝 ${inTr ? L2('Volver al intercambio', 'Back to the trade') : L2('Intercambiar', 'Trade')}</button></div>
    ${why && !inv && !inTr ? `<p class="hint">${why}</p>` : diff ? `<p class="hint">${L2('Diferencia de nivel', 'Level difference')}: ${diff} / ${T81_LV}</p>` : ''}
    <button class="btn sm" id="s81x">${L2('Cerrar', 'Close')}</button></div>`, 'party s81sm'); s81Pic(r);
  $('#s81x').onclick = () => { S81.view = null; closeModal(); };
  $('#s81pv').onclick = () => { S81.want.set(r.id, s81Now()); s81Push(); s81Prof(); sfx('ui'); };
  $('#s81fr').onclick = () => { s81ToggleFriend(r); s81Render(); };
  $('#s81tr').onclick = () => inTr ? t81Win() : t81Ask(r);
  if (inv) { $('#s81acc').onclick = () => t81Accept(r); $('#s81dec').onclick = () => { t81Decline(r); s81Render(); }; }
}
// ---------- ventana pequeña del perfil ----------
function s81Prof() {
  const r = s81Remote(S81.view); if (!r) { if (s81Is('s81p')) closeModal(); S81.view = null; return; }
  const pf = S81.prof.get(r.id), d = pf && pf.d, tit = r.title && typeof TIT_ID !== 'undefined' && TIT_ID[r.title];
  let body;
  if (r.pv81 || (d && d.pv)) body = `<p class="hint">🔒 ${L2('Perfil privado: no muestra su equipo ni sus estadísticas.', 'Private profile: their gear and stats are hidden.')}</p>`;
  else if (!d) body = `<p class="hint">⏳ ${L2('Pidiendo su equipo y sus estadísticas…', 'Asking for their gear and stats…')}</p>`;
  else {
    const st = [['❤', L2('Vida', 'HP'), fmt(d.hp)], ['💧', L2('Maná', 'Mana'), fmt(d.mp)], ['⚔', L2('Ataque', 'Attack'), fmt(d.atk)], ['🛡', L2('Defensa', 'Defense'), fmt(d.def)], ['🎯', L2('Crítico', 'Critical'), d.cr + '%'], ['👟', L2('Velocidad', 'Speed'), d.sp]];
    const eq = Object.entries(d.eq);
    body = `<div class="s81st">${st.map(s => `<div><span>${s[0]} ${s[1]}</span><b>${s[2]}</b></div>`).join('')}</div>
      <h4>${L2('Equipo', 'Gear')}</h4><div class="slist s81eq">${eq.map(([sl, e]) => `<div class="srow">${iconHTML(ITEMS[e[0]].icon, 20)}<div class="sn"><b>${s81ItemName(e[0], e[1])}</b><small>${S81_SLOTN[sl] || esc(sl)}${ITEMS[e[0]].lv ? ' · ' + L2('Nv.', 'Lv.') + ' ' + ITEMS[e[0]].lv : ''}</small></div></div>`).join('') || `<p class="hint">${L2('No lleva equipo.', 'No gear equipped.')}</p>`}</div>`;
  }
  const extra = [tit ? '«' + esc(tit[1] || r.title) + '»' : '', d && d.gd ? esc(d.gd[0]) + ' ' + esc(d.gd[1]) : ''].filter(Boolean).join(' · ');
  openModal(`<div id="s81p">${s81Head(r, 1)}${extra ? `<p class="hint">${extra}</p>` : ''}${body}
    <div class="row"><button class="btn sm" id="s81b">← ${L2('Volver', 'Back')}</button><button class="btn sm" id="s81x">${L2('Cerrar', 'Close')}</button></div></div>`, 'party s81sm'); s81Pic(r);
  $('#s81b').onclick = () => s81Render();
  $('#s81x').onclick = () => { S81.view = null; closeModal(); };
}
function s81ToggleFriend(r) {
  const P = G.P; P.fr81 = Array.isArray(P.fr81) ? P.fr81 : []; const f = s81Friend(r);
  if (f) { P.fr81 = P.fr81.filter(q => q !== f); toast('💔 ' + r.name + ' ' + L2('ya no está en tus amigos.', 'is no longer your friend.'), 'info'); }
  else { if (P.fr81.length >= 100) { toast(L2('Ya tienes 100 amigos.', 'You already have 100 friends.'), 'warn'); return; } P.fr81.push({ n: String(r.name || '').slice(0, 20), k: typeof r.mk === 'string' ? r.mk : '', i: r.k81 || '', c: r.cls || '', t: Date.now() }); S81.fa.push([r.id, s81Now()]); s81Push(); toast('⭐ ' + r.name + ' ' + L2('es tu amigo.', 'is now your friend.'), 'loot'); sfx('equip'); }
  markDirty(true);
}

// ---------- aviso de solicitud (arriba, sin tapar el juego; sirve con otras ventanas abiertas) ----------
function t81Note() {
  const inv = S81.inv, r = inv && s81Remote(inv.id);
  if (!inv || !r || T81.s || titleMode) { if (S81.invEl) { S81.invEl.remove(); S81.invEl = null; } return; }
  if (S81.invEl && S81.invEl._n === inv.n) return;
  if (S81.invEl) S81.invEl.remove();
  const el = document.createElement('div'); el.id = 't81n'; el._n = inv.n;
  el.innerHTML = `<div>🤝 <b>${esc(r.name || '?')}</b> ${L2('quiere intercambiar contigo.', 'wants to trade with you.')}</div><div class="row"><button class="btn gold sm" data-n="a">${L2('Aceptar', 'Accept')}</button><button class="btn sm" data-n="d">${L2('Rechazar', 'Decline')}</button><button class="btn sm" data-n="p">👤</button></div>`;
  el.addEventListener('pointerdown', e => e.stopPropagation());
  el.querySelector('[data-n=a]').onclick = () => { const q = s81Remote(inv.id); if (!q) return; if (s81Modal() && !s81Is('s81') && !s81Is('s81p')) closeModal(); t81Accept(q); t81Note(); };
  el.querySelector('[data-n=d]').onclick = () => { const q = s81Remote(inv.id); t81Decline(q); t81Note(); if (S81.view === inv.id) s81Refresh(); };
  el.querySelector('[data-n=p]').onclick = () => { if (s81Modal() && !s81Is('s81') && !s81Is('s81p')) return toast(L2('Cierra la ventana abierta primero.', 'Close the open window first.'), 'info'); s81Open(inv.id); };
  document.body.appendChild(el); S81.invEl = el;
  try { sfx('quest'); if (navigator.vibrate) navigator.vibrate(120); } catch (e) { }
}

// ---------- Ajustes: perfil privado, solicitudes de intercambio, amigos y depósito pendiente ----------
hookAfter('renderOpts', (_r, B) => { try {
  if (!B || !B.querySelector || B.querySelector('#oPriv81')) return; const box = B.querySelector('.opts') || B.querySelector('.frame'); if (!box) return; const P = G.P; if (!P) return;
  const L = Array.isArray(P.fr81) ? P.fr81 : [], on = n => [...G.remote.values()].some(r => (n.i && r.k81 === n.i) || r.name === n.n || (n.k && r.mk === n.k)), E = P.t81esc;
  const div = document.createElement('div');
  div.innerHTML = `<h3>👥 ${L2('Amigos y perfil', 'Friends and profile')}</h3><label class="tg"><input type="checkbox" id="oPriv81" ${P.priv81 ? 'checked' : ''}> 🔒 ${L2('Perfil privado (los demás no ven tu equipo ni tus estadísticas)', 'Private profile (others cannot see your gear or stats)')}</label>
    <label class="tg"><input type="checkbox" id="oNoTr81" ${P.notr81 ? 'checked' : ''}> 🚫 ${L2('No recibir solicitudes de intercambio', 'Do not receive trade requests')}</label>
    <p class="hint">${L2('Toca a otro jugador (online o WiFi) para ver su perfil, agregarlo como amigo o intercambiar.', 'Tap another player (online or WiFi) to see their profile, add them as a friend or trade.')}</p>
    ${E ? `<p class="hint">⏳ ${L2('Intercambio pendiente con', 'Pending trade with')} <b>${esc(E.name)}</b>: ${L2('se cortó la conexión al confirmar. Lo que ofrecías está apartado y se resolverá solo (lo suyo o lo tuyo de vuelta) al coincidir otra vez online con esa persona.', 'the connection dropped while confirming. What you offered is set aside and will settle by itself (their items, or yours back) when you are online with that person again.')}</p>` : ''}
    <div class="slist">${L.map((f, i) => `<div class="srow"><div class="sn"><b>${on(f) ? '🟢' : '⚪'} ${esc(f.n)}</b><small>${CLASSES[f.c] ? esc(CLASSES[f.c].n) : ''}${on(f) ? ' · ' + L2('conectado contigo', 'connected with you') : ''}</small></div><button class="btn sm" data-fr81="${i}">${L2('Quitar', 'Remove')}</button></div>`).join('') || `<p class="hint">${L2('Aún no tienes amigos agregados.', 'You have not added any friends yet.')}</p>`}</div>`;
  const h3 = [...box.querySelectorAll('h3')].find(h => /Partida|Save/.test(h.textContent)); if (h3) box.insertBefore(div, h3); else box.appendChild(div);
  div.querySelector('#oPriv81').onchange = e => { P.priv81 = e.target.checked ? 1 : 0; S81.pfT = -99; s81Push(); markDirty(true); };
  div.querySelector('#oNoTr81').onchange = e => { P.notr81 = e.target.checked ? 1 : 0; if (P.notr81 && S81.inv) t81Decline(s81Remote(S81.inv.id)); t81Note(); s81Push(); markDirty(true); };
  div.querySelectorAll('[data-fr81]').forEach(b => b.onclick = () => { P.fr81 = L.filter((_, i) => i !== +b.dataset.fr81); markDirty(true); try { renderPanel(); } catch (e) { } });
} catch (e) { errOnce('v781 opts', e); } });

// =====================================================================================
// INTERCAMBIO
// =====================================================================================
function t81Cur() { return svOn() ? (G.P.sv.vp | 0) : Math.floor(G.P.gold || 0); }
function t81CurAdd(n) { if (svOn()) G.P.sv.vp = Math.max(0, (G.P.sv.vp | 0) + n); else G.P.gold = Math.max(0, (G.P.gold || 0) + n); uiDirty.hud = true; }
const t81CurN = () => svOn() ? 'VP' : L2('oro', 'gold');
function t81ItemOk(id) { const I = ITEMS[id]; return !!I && I.t !== 'quest' && I.t !== 'cos' && !I.cos && !I.bound && !T81_RX.test(id); }
function t81SlotOk(s) { return s && !s.lock && t81ItemOk(s.id); }
function t81Val(id, q, up, ql) { const I = ITEMS[id]; return I ? Math.max(0, Math.round((I.price || 0) * q * (1 + 0.25 * (up | 0)) * (T81_QLV[ql] || 1))) : 0; }   // cada mejora +25 %
// 7.87: la calidad de las armaduras (Mala, Buena, Excelente, Shiny) viaja en el intercambio como 4.º dato y se conserva
const T81_QLV = { mala: 0.8, buena: 1.5, exc: 3, shiny: 12 };
const t81QlOk = q => typeof q === 'string' && q !== 'normal' && typeof ARMQ !== 'undefined' && ARMQ.some(a => a[0] === q);
const t81Ql = sl => sl && !ITEMS[sl.id]?.stack && t81QlOk(sl.ql) ? sl.ql : '';
function t81QlTag(ql) { if (!t81QlOk(ql)) return ''; const q = armqOf(ql); return ` <span class="arq${ql === 'shiny' ? ' shq' : ''}" style="color:${q[4]}">${ql === 'shiny' ? '✦ ' : ''}${q[3]}</span>`; }
// 7.91: fecha en que se consiguió (se conserva al pasar de mano) y datos de la armadura con su calidad
const t81DtOk = v => { v = +v; return Number.isFinite(v) && v > 1.6e12 && v < Date.now() + 864e5 ? Math.round(v) : 0; };
const t81Dt = sl => sl && t81Ql(sl) ? t81DtOk(sl.dt) : 0;
function t81Info(id, up, ql, dt) { const I = ITEMS[id]; if (!I || I.t !== 'armor') return ''; const u = 1, out = [];
  try { if (t81QlOk(ql)) { const pc = armqK(ql, I, 'def') * 100; out.push(`<span style="color:${armqOf(ql)[4]}">${pc > 0 ? '+' : ''}${pc < 10 && pc > -10 ? pc.toFixed(1).replace(/\.0$/, '') : Math.round(pc)} %</span>`); }
    const k = t81QlOk(ql) ? 1 + armqK(ql, I, 'def') : 1, kh = t81QlOk(ql) ? 1 + armqK(ql, I, 'hpB') : 1;
    if (I.def) out.push('🛡 ' + fmt(Math.round(I.def * k * u))); if (I.hpB) out.push('❤ ' + fmt(Math.round(I.hpB * kh * u)));
    if (ql === 'shiny') out.push('✦ ' + L2('Resplandor', 'Radiance'));
    if (t81DtOk(dt)) out.push('📅 ' + new Date(t81DtOk(dt)).toLocaleDateString()); } catch (e) { }
  return out.length ? ' · ' + out.join(' · ') : ''; }
function t81Why(r) {
  const P = G.P; if (!netOnline()) return L2('No estás conectado.', 'You are not connected.');
  if (!r || !r.id) return L2('Ese jugador no responde.', 'That player is not answering.');
  if (P.dead || P.pdDead || P.ghost) return L2('No puedes intercambiar ahora.', 'You cannot trade now.');
  if (typeof svCr === 'function' && svOn() && svCr()) return L2('En modo creativo no se intercambia.', 'No trading in creative mode.');
  if ((r.g81 || 'n') !== s81Mode()) return L2('Solo se intercambia entre jugadores del mismo modo de juego.', 'You can only trade with players in the same game mode.');
  if (Math.abs((P.lv | 0) - (r.lv | 0)) > T81_LV) return L2('Hay más de 30 niveles de diferencia: no se puede intercambiar.', 'More than 30 levels apart: you cannot trade.');
  if (r.map !== P.map) return L2('Tenéis que estar en el mismo mapa.', 'You must be on the same map.');
  if (T81.s && T81.s.w !== r.id) return L2('Ya estás en otro intercambio.', 'You are already in another trade.');
  if (P.t81esc && !(T81.s && T81.s.n === P.t81esc.n)) return L2('Tienes un intercambio pendiente: se resolverá al coincidir online con esa persona (Ajustes › Amigos).', 'You have a pending trade: it will settle when you are online with that person (Settings › Friends).');
  if (r.nt81 && !(T81.s && T81.s.w === r.id)) return L2('Ese jugador no acepta solicitudes de intercambio.', 'That player does not accept trade requests.');
  return '';
}
function t81Hash(a, b) { const c3 = L => (L || []).map(e => e.slice(0, 3)), s = JSON.stringify([c3(a.it), a.g, c3(b.it), b.g]); /* 7.87: sin la calidad (las versiones viejas no la ven) */ let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return 'h' + h.toString(36); }
const t81New = (r, n, ph) => ({ w: r.id, n, ph, it: [], g: 0, ok: 0, v: 1, t0: s81Now(), name: r.name, k: r.k81 || '', th: null, rv: 0 });
function t81Bump(s) { s.v = (s.v | 0) + 1; }
function t81Ask(r) {
  const why = t81Why(r); if (why) { toast(why, 'warn'); return; }
  T81.s = t81New(r, Math.floor(Math.random() * 2176782336).toString(36), 'ask');
  s81Push(); toast('🤝 ' + L2('Solicitud enviada a', 'Request sent to') + ' ' + r.name + '…', 'info', 3); t81Win();
}
function t81Accept(r) {
  const inv = S81.inv; if (!inv || !r || inv.id !== r.id) return; const why = t81Why(r); if (why) { toast(why, 'warn'); return; }
  S81.inv = null; T81.s = t81New(r, inv.n, 'on'); s81Push(); t81Win();
}
function t81Decline(r) { const inv = S81.inv; if (inv) { S81.no = { to: inv.id, n: inv.n, t: s81Now() }; S81.inv = null; s81Push(); } }
function t81End(msg, kind) {
  const s = T81.s; T81.s = null; T81.last = ''; s81Push();
  const E = G.P && G.P.t81esc; if (s && E && E.n === s.n) msg = '⏳ ' + L2('El intercambio quedó a medias: lo que ofrecías está apartado hasta confirmar con', 'The trade was left halfway: what you offered is set aside until it is checked with') + ' ' + s.name + '.';
  if (msg) toast(msg, kind || 'info', 5); if (s && s81Is('t81')) closeModal();
}
// depósito: apartar lo que ofrezco (y guardar) / devolverlo / recibir lo suyo
function t81EscPut(s, t) {
  const P = G.P;
  for (const [id, q, up, ql, dt] of s.it) if (q < 1 || t81Have(id, up, ql, dt) < t81Offered(id, up, ql, dt)) { toast(L2('Ya no tienes lo que ofrecías.', 'You no longer have what you offered.'), 'warn'); return false; }
  if (t81Cur() < s.g) { toast(L2('No tienes ese dinero.', 'You do not have that money.'), 'warn'); return false; }
  for (const [id, q, up, ql, dt] of s.it) if (!t81Take(id, q, up, ql, dt)) { toast(L2('Ya no tienes lo que ofrecías.', 'You no longer have what you offered.'), 'warn'); return false; }
  if (s.g) t81CurAdd(-s.g);
  P.t81esc = { n: s.n, k: s.k, name: String(s.name || '?').slice(0, 20), mine: { it: s.it.map(e => e.slice()), g: s.g }, th: { it: t.it.map(e => e.slice()), g: t.g }, h: '', t: Date.now() };
  return true;
}
function t81EscBack() {
  const P = G.P, E = P.t81esc; if (!E) return; P.t81esc = null;
  for (const [id, q, up, ql, dt] of E.mine.it) t81Give(id, q, up, ql, dt); if (E.mine.g) t81CurAdd(E.mine.g);
  calcStats(P); saveGame(false); toast('↩ ' + L2('Te devolvieron lo que habías apartado para el intercambio.', 'What you had set aside for the trade was returned.'), 'info', 4);
  if (T81.s && T81.s.n === E.n) { T81.s.rv = 0; t81Win(); }
}
function t81EscFin(name) {
  const P = G.P, E = P.t81esc; if (!E) return; P.t81esc = null;
  for (const [id, q, up, ql, dt] of E.th.it) if (ITEMS[id]) t81Give(id, q, up, ql, dt); if (E.th.g) t81CurAdd(E.th.g);
  P.t81done = (Array.isArray(P.t81done) ? P.t81done : []).filter(e => e[0] !== E.n).concat([[E.n, Date.now()]]).slice(-100);
  calcStats(P); saveGame(false); sfx('chest');
  const got = E.th.it.filter(e => ITEMS[e[0]]).map(e => e[1] + '× ' + ITEMS[e[0]].n); if (E.th.g) got.push(fmt(E.th.g) + ' ' + t81CurN());
  toast('🤝 ' + L2('Intercambio hecho con', 'Trade done with') + ' ' + (name || E.name) + (got.length ? ': ' + got.join(', ') : ''), 'loot', 6);
}
function t81Fin(r) {
  const s = T81.s; if (!s || s.ph === 'done') return; t81EscFin(r ? r.name : s.name);
  s.ph = 'done'; s.t0 = s81Now(); s81Push();
  if (s81Is('t81')) closeModal();
  setTimeout(() => { if (T81.s === s) { T81.s = null; s81Push(); } }, 6000);   // sigo publicando «hecho» con mi firma unos segundos para que el otro también lo vea
}
function t81Recv(r) {
  const P = G.P, me = NET.myId, t = r.t81, s = T81.s;
  if (r.tn81 && s && s.w === r.id && r.tn81 === s.n) { t81End('🤝 ' + r.name + ' ' + L2('rechazó el intercambio.', 'declined the trade.'), 'warn'); return; }
  // me piden intercambiar
  if (!s && t && t.w === me && t.ph === 'ask') {
    if (!S81.inv || S81.inv.n !== t.n) { if (S81.no && S81.no.n === t.n) return;
      if (P.notr81 || t81Why(r)) { S81.no = { to: r.id, n: t.n, t: s81Now() }; return; }   // desactivadas (o no se puede): se rechaza solo
      S81.inv = { id: r.id, n: t.n, t: s81Now() }; t81Note(); if (S81.view === r.id) s81Refresh(); }
    else S81.inv.t = Math.min(S81.inv.t, s81Now());
    return;
  }
  if (S81.inv && S81.inv.id === r.id && (!t || t.w !== me || t.n !== S81.inv.n)) { S81.inv = null; t81Note(); if (S81.view === r.id) s81Refresh(); }
  if (!s || s.w !== r.id) return;
  const mine = !!(t && t.w === me && t.n === s.n);
  if (s.ph === 'ask' && t && t.w === me && t.ph === 'ask' && t.n !== s.n && me < r.id) { s.n = t.n; s.ph = 'on'; s.t0 = s81Now(); S81.inv = null; t81Note(); s81Push(); t81Win(); return; }   // los dos se pidieron a la vez: acepta el de id menor
  if (s.ph === 'ask') { if (mine && (t.ph === 'on' || t.ph === 'done')) { s.ph = 'on'; s.t0 = s81Now(); s81Push(); toast('🤝 ' + r.name + ' ' + L2('aceptó el intercambio.', 'accepted the trade.'), 'info'); t81Win(); } return; }
  if (s.ph === 'done') return;
  if (!mine) { t81End('🤝 ' + r.name + ' ' + L2('cerró el intercambio.', 'closed the trade.'), 'warn'); return; }
  if (s.th && t.v < (s.th.v | 0)) return;   // mensaje viejo fuera de orden
  s.th = t; const E = P.t81esc && P.t81esc.n === s.n ? P.t81esc : null;
  if (E) {
    if (t.ph === 'done' && t.sk === E.h) { t81Fin(r); return; }                                   // él ya cambió con mi firma
    if (s.ok && s.ok === E.h && t.ok && t.ok === t81Hash(t, E.mine) && E.h === t81Hash(E.mine, t)) { t81Fin(r); return; }   // las dos firmas valen
    if (s.ok && s.ok !== t81Hash(s, t)) { s.ok = 0; s.rv = s.v + 1; t81Bump(s); s81Push(); }     // cambió su oferta: mi firma deja de valer
    if (!s.ok && s.rv && t.sv >= s.rv && t.sk !== E.h && t.ph !== 'done') t81EscBack();         // vio que la quité y no cambió: devuelvo lo apartado
  }
  const js = JSON.stringify([t.it, t.g, t.ok, s.ok, !!P.t81esc]);
  if (js !== T81.last) { T81.last = js; t81Win(); }
}
// lo que doy y recibo: [id, cantidad, mejora]
function t81Have(id, up, ql, dt) { let n = 0; for (const s of G.P.inv) if (s && s.id === id && t81SlotOk(s) && (ITEMS[id].stack || ((s.up | 0) === up && t81Ql(s) === (ql || '') && (!dt || t81Dt(s) === dt)))) n += s.q || 1; return n; }
function t81Offered(id, up, ql, dt) { let n = 0; for (const e of T81.s.it) if (e[0] === id && (ITEMS[id].stack || (e[2] === up && (e[3] || '') === (ql || '') && (!dt || (e[4] || 0) === dt)))) n += e[1]; return n; }
function t81Space(give, get) {
  const P = G.P; let freed = 0, need = 0; const left = new Map();
  for (const [id, q] of give) { if (ITEMS[id].stack) { left.set(id, (left.has(id) ? left.get(id) : countItem(id)) - q); if (left.get(id) <= 0) freed++; } else freed += q; }
  for (const [id, q] of get) { const I = ITEMS[id]; if (!I) return false; if (I.stack) { const has = P.inv.some(s => s && s.id === id) && !(left.has(id) && left.get(id) <= 0); if (!has) need++; } else need += q; }
  return P.inv.length - freed + need <= INV_MAX;
}
function t81Take(id, q, up, ql, dt) {   // nunca toca casillas bloqueadas
  const P = G.P, st = !!ITEMS[id].stack;
  for (let i = P.inv.length - 1; i >= 0 && q > 0; i--) { const s = P.inv[i]; if (!s || s.id !== id || s.lock || (!st && ((s.up | 0) !== up || t81Ql(s) !== (ql || '') || (dt && t81Dt(s) !== dt)))) continue; const n = s.q || 1; if (n <= q) { q -= n; P.inv.splice(i, 1); } else { s.q -= q; q = 0; } }
  uiDirty.inv = true; return q === 0;
}
function t81Give(id, q, up, ql, dt) { const P = G.P, I = ITEMS[id]; if (!I) return; if (I.stack) { const s = P.inv.find(s => s && s.id === id && !s.lock); if (s) s.q = (s.q || 1) + q; else P.inv.push({ id, q }); } else for (let k = 0; k < q; k++) { const o = up ? { id, up } : { id }; if (I.t === 'armor') { o.ql = t81QlOk(ql) ? ql : 'normal'; if (o.ql !== 'normal') o.dt = t81DtOk(dt) || Date.now(); } P.inv.push(o); } uiDirty.inv = true; }
function t81Edit() { const s = T81.s; return !!(s && s.ph === 'on' && !s.ok && !(G.P.t81esc && G.P.t81esc.n === s.n)); }
function t81Add(i, all) {
  const s = T81.s, P = G.P, sl = P.inv[i]; if (!t81Edit() || !t81SlotOk(sl)) return; const id = sl.id, I = ITEMS[id], up = sl.up | 0, ql = t81Ql(sl), dt = ql ? t81Dt(sl) : 0;
  const free = t81Have(id, up, ql, dt) - t81Offered(id, up, ql, dt); if (free <= 0) return; const q = I.stack ? (all ? free : 1) : 1;
  const e = s.it.find(e => e[0] === id && (I.stack || e[2] === up)); if (e && I.stack) e[1] += q; else { if (s.it.length >= T81_SLOTS) { toast(L2('Como mucho 8 objetos distintos.', 'At most 8 different items.'), 'warn'); return; } s.it.push(ql ? [id, q, up, ql, dt] : [id, q, I.stack ? 0 : up]); }
  t81Bump(s); s81Push(); t81Win();
}
function t81Rem(k) { const s = T81.s; if (!t81Edit()) return; s.it.splice(k, 1); t81Bump(s); s81Push(); t81Win(); }
function t81Gold(d) { const s = T81.s; if (!t81Edit()) return; s.g = d === 0 ? 0 : Math.max(0, Math.min(t81Cur(), s.g + d)); t81Bump(s); s81Push(); t81Win(); }
function t81Confirm() {
  const s = T81.s, t = s && s.th, P = G.P; if (!s || s.ph !== 'on' || !t) return;
  if (s.ok) { s.ok = 0; s.rv = s.v + 1; t81Bump(s); s81Push(); t81Win(); return; }   // quitar: lo apartado vuelve cuando él lo vea
  if (P.t81esc) return;   // aún devolviendo lo apartado
  if (!s.it.length && !s.g && !t.it.length && !t.g) { toast(L2('Pon algo en el intercambio.', 'Put something in the trade.'), 'warn'); return; }
  if (t.it.some(e => !t81ItemOk(e[0]))) { toast(L2('Te ofrece un objeto que tu juego no conoce o no se puede intercambiar.', 'They offer an item your game does not know or that cannot be traded.'), 'warn'); return; }
  if (!t81Space(s.it, t.it)) { toast(L2('No tienes sitio en el inventario.', 'Your inventory has no room.'), 'warn'); return; }
  if (!t81EscPut(s, t)) { t81Win(); return; }
  s.ok = t81Hash(s, t); P.t81esc.h = s.ok; s.rv = 0; saveGame(false);   // guardado ANTES de publicar la firma
  t81Bump(s); s81Push(); sfx('equip');
  if (t.ok && t.ok === t81Hash(t, s)) { t81Fin(s81Remote(s.w)); return; }
  t81Win();
}
function t81Verdict(give, get) {
  if (!give && !get) return ['', ''];
  if (!give) return ['🎁', L2('Regalo: recibes sin dar nada.', 'Gift: you receive without giving anything.')];
  if (!get) return ['💝', L2('Donación: das sin recibir nada.', 'Donation: you give without receiving anything.')];
  const r = get / give, pc = Math.round(Math.abs(r - 1) * 100);
  if (r >= 1.15) return ['✅', L2('Te conviene', 'Good deal for you') + ` (+${pc}%)`];
  if (r > 0.87) return ['⚖', L2('Intercambio justo', 'Fair trade')];
  return ['⚠', L2('Pierdes valor', 'You lose value') + ` (−${pc}%)`];
}
function t81Rows(list, mine) {
  return list.map((e, k) => { const I = ITEMS[e[0]], v = t81Val(e[0], e[1], e[2], e[3]); return `<div class="srow${e[3] === 'shiny' ? ' t81shiny' : ''}">${I ? (e[3] === 'shiny' && (I.t === 'armor' || (typeof rqIs === 'function' && rqIs(I))) && typeof shvIcon === 'function' ? shvIcon(e[0], iconHTML(I.icon, 22)) : iconHTML(I.icon, 22)) : '❓'}<div class="sn"><b>${s81ItemName(e[0], e[2])}${t81QlTag(e[3])}${e[1] > 1 ? ' ×' + fmt(e[1]) : ''}</b><small>≈ ${fmt(v)} ${L2('oro', 'gold')}${I && I.lv ? ' · ' + L2('Nv.', 'Lv.') + ' ' + I.lv : ''}${t81Info(e[0], e[2], e[3], e[4])}</small></div>${mine ? `<button class="btn sm" data-t81r="${k}">✖</button>` : ''}</div>`; }).join('');
}
function t81Win() {
  const s = T81.s; if (!s) return; const P = G.P;
  if (s81Modal() && !s81Is('t81') && !s81Is('s81') && !s81Is('s81p')) return;   // otra ventana abierta: se verá al cerrarla o al tocar al jugador
  const scr = $('#t81inv') ? $('#t81inv').scrollTop : 0;
  if (s.ph === 'ask') {
    openModal(`<div id="t81"><h3>🤝 ${L2('Intercambio', 'Trade')}</h3><p class="hint">⏳ ${L2('Esperando a que', 'Waiting for')} <b>${esc(s.name)}</b> ${L2('acepte…', 'to accept…')}</p><div class="row"><button class="btn" id="t81x">${L2('Cancelar', 'Cancel')}</button></div></div>`, 'party s81sm');
    $('#t81x').onclick = () => t81End(); return;
  }
  const t = s.th || { it: [], g: 0, ok: 0 }, cn = t81CurN(), E = P.t81esc && P.t81esc.n === s.n ? P.t81esc : null, ed = t81Edit();
  const give = s.it.reduce((a, e) => a + t81Val(e[0], e[1], e[2], e[3]), 0) + s.g, get = t.it.reduce((a, e) => a + t81Val(e[0], e[1], e[2], e[3]), 0) + t.g, [vi, vt] = t81Verdict(give, get);
  const theirOk = !!(t.ok && t.ok === t81Hash(t, s)), unknown = t.it.some(e => !t81ItemOk(e[0])), back = E && !s.ok;
  const inv = ed ? P.inv.map((sl, i) => [sl, i]).filter(([sl]) => t81SlotOk(sl) && t81Have(sl.id, sl.up | 0, t81Ql(sl)) - t81Offered(sl.id, sl.up | 0, t81Ql(sl)) > 0) : [];
  const gStep = [10, 100, 1000, 10000].filter(n => n <= Math.max(10, t81Cur()));
  openModal(`<div id="t81"><h3>🤝 ${L2('Intercambio con', 'Trade with')} ${esc(s.name)}</h3>
    <div class="t81g"><div><h4>${L2('Tú das', 'You give')}</h4><div class="slist">${t81Rows(s.it, ed) || `<p class="hint">${L2('Nada todavía.', 'Nothing yet.')}</p>`}</div>
      <p class="t81m">💰 ${fmt(s.g)} ${cn} <small>(${L2('tienes', 'you have')} ${fmt(t81Cur())})</small></p>${ed ? `<div class="row t81b">${gStep.map(n => `<button class="btn sm" data-t81g="${n}">+${fmt(n)}</button>`).join('')}<button class="btn sm" data-t81g="0">0</button></div>` : ''}</div>
    <div><h4>${esc(s.name)} ${L2('da', 'gives')}</h4><div class="slist">${t81Rows(t.it, 0) || `<p class="hint">${L2('Nada todavía.', 'Nothing yet.')}</p>`}</div><p class="t81m">💰 ${fmt(t.g)} ${cn}</p></div></div>
    <div class="t81v"><div>${L2('Das', 'You give')} ≈ <b>${fmt(give)}</b> · ${L2('Recibes', 'You get')} ≈ <b>${fmt(get)}</b> <small>(${L2('valor de tienda', 'shop value')})</small></div>${vi ? `<div class="t81verd">${vi} ${vt}</div>` : ''}${unknown ? `<div class="t81verd">❓ ${L2('Hay un objeto que tu juego no conoce: no se puede confirmar.', 'There is an item your game does not know: you cannot confirm.')}</div>` : ''}</div>
    <p class="hint">${s.ok ? '✔ ' + L2('Has confirmado (lo tuyo queda apartado).', 'You confirmed (your offer is set aside).') : back ? '↩ ' + L2('Devolviendo lo apartado…', 'Returning what was set aside…') : '○ ' + L2('No has confirmado.', 'You have not confirmed.')} · ${theirOk ? '✔ ' + esc(s.name) + ' ' + L2('confirmó.', 'confirmed.') : '○ ' + esc(s.name) + ' ' + L2('aún no confirma.', 'has not confirmed yet.')}</p>
    <div class="row"><button class="btn gold" id="t81ok" ${unknown || back ? 'disabled' : ''}>${s.ok ? '↩ ' + L2('Quitar confirmación', 'Unconfirm') : '✔ ' + L2('Confirmar', 'Confirm')}</button><button class="btn" id="t81x">${L2('Cancelar', 'Cancel')}</button></div>
    ${ed ? `<h4>${L2('Tu inventario', 'Your inventory')}</h4><div class="slist" id="t81inv">${inv.map(([sl, i]) => { const I = ITEMS[sl.id], qq = t81Ql(sl), dq = t81Dt(sl), n = t81Have(sl.id, sl.up | 0, qq, dq) - t81Offered(sl.id, sl.up | 0, qq, dq); return `<div class="srow${qq === 'shiny' ? ' t81shiny' : ''}">${qq === 'shiny' && (I.t === 'armor' || (typeof rqIs === 'function' && rqIs(I))) && typeof shvIcon === 'function' ? shvIcon(sl.id, iconHTML(I.icon, 22)) : iconHTML(I.icon, 22)}<div class="sn"><b>${s81ItemName(sl.id, sl.up | 0)}${t81QlTag(qq)}${I.stack ? ' ×' + fmt(n) : ''}</b><small>≈ ${fmt(t81Val(sl.id, 1, sl.up, qq))} ${L2('oro c/u', 'gold each')}${t81Info(sl.id, sl.up, qq, dq)}</small></div><button class="btn sm" data-t81a="${i}">+1</button>${I.stack && n > 1 ? `<button class="btn sm" data-t81all="${i}">${L2('Todo', 'All')}</button>` : ''}</div>`; }).join('') || `<p class="hint">${L2('No tienes nada que se pueda intercambiar.', 'You have nothing that can be traded.')}</p>`}</div>` : ''}</div>`, 'party');
  const inb = $('#t81inv'); if (inb) inb.scrollTop = scr;
  $('#t81x').onclick = () => t81End(); $('#t81ok').onclick = t81Confirm;
  $$('#modal [data-t81a]').forEach(b => b.onclick = () => t81Add(+b.dataset.t81a, false));
  $$('#modal [data-t81all]').forEach(b => b.onclick = () => t81Add(+b.dataset.t81all, true));
  $$('#modal [data-t81r]').forEach(b => b.onclick = () => t81Rem(+b.dataset.t81r));
  $$('#modal [data-t81g]').forEach(b => b.onclick = () => t81Gold(+b.dataset.t81g));
}
// cerrar la ventana (atrás, ✖ o fuera) cancela; cambiar de mapa o morir también
// (closeModal solo oculta: el contenido de la ventana que se cerró sigue en #mbody)
hookAfter('closeModal', () => { if (T81.s && T81.s.ph !== 'done' && $('#t81')) t81End(L2('Intercambio cancelado.', 'Trade cancelled.')); if ($('#s81') || $('#s81p')) S81.view = null; });

// ---------- envío mientras hay una ventana abierta (juego en pausa) y plazos ----------
function s81Push() { try { if (netOnline()) { netPresence(true); if (G.paused && typeof phnFlush === 'function' && typeof PHN !== 'undefined') { PHN.lastSend = -99; phnFlush(); } } } catch (e) { } }
setInterval(() => { try {
  const P = G.P; if (!P || titleMode) { if (S81.invEl) t81Note(); return; } const t = s81Now();
  if (S81.view) { if (s81Is('s81p')) S81.want.set(S81.view, t); else if (!s81Is('s81')) S81.view = null; }
  const s = T81.s;
  if (s) { const r = s81Remote(s.w);
    if (s.ph === 'ask' && t - s.t0 > 30) t81End(L2('No respondió a tu solicitud de intercambio.', 'They did not answer your trade request.'), 'warn');
    else if (s.ph === 'on' && (!r || t - (r._s81 || 0) > 12)) t81End(L2('Se perdió la conexión con el otro jugador: intercambio cancelado.', 'Lost connection with the other player: trade cancelled.'), 'warn');
    else if (s.ph === 'on' && P.dead) t81End(L2('Intercambio cancelado.', 'Trade cancelled.')); }
  if (S81.inv && (t - S81.inv.t > 40 || !s81Remote(S81.inv.id))) S81.inv = null;
  t81Note();
  const busy = !!(s || S81.want.size || S81.no || S81.ans || t - S81.pfT < 6 || S81.fa.length || P.t81esc);
  if (busy && G.paused) s81Push(); else if (S81.pfAsk) s81Push(); S81.pfAsk = 0;
} catch (e) { errOnce('s81 pump', e); } }, 400);

{ const st = document.createElement('style'); st.textContent = `#s81,#s81p,#t81,#t81n{font-variant-ligatures:none}.modal.s81sm #mbody{width:min(19em,100%)}#s81 h3,#s81p h3,#t81 h3{margin:2px 0 4px}.s81h{display:flex;gap:8px;align-items:center}.s81h h3{margin:0 0 2px}.s81h .hint{margin:0}.s81pic{width:60px;height:60px;flex:none;image-rendering:pixelated;background:radial-gradient(circle at 50% 70%,rgba(255,220,150,.22),rgba(0,0,0,.25) 70%);border:1px solid rgba(232,184,96,.5);border-radius:8px}.s81pic.big{width:84px;height:84px}.s81pw{margin:2px 0 0;font-size:13px;color:#ffd866}.s81m{display:flex;flex-direction:column;gap:6px;margin:8px 0}.s81m .btn{width:100%}#s81>.btn,#s81p .row{margin-top:4px}.s81st{display:grid;grid-template-columns:1fr 1fr;gap:4px;margin:6px 0}.s81st>div span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.s81st>div{display:flex;justify-content:space-between;gap:4px;background:rgba(0,0,0,.25);border-radius:6px;padding:3px 6px;font-size:12px}.s81eq{max-height:170px;overflow:auto}.s81eq .srow{padding:2px 4px}.s81inv{background:rgba(255,210,120,.12);border:1px solid rgba(255,210,120,.4);border-radius:8px;padding:6px 8px;margin:6px 0;font-size:13px}#t81n{position:fixed;left:50%;transform:translateX(-50%);top:calc(3.4em + env(safe-area-inset-top,0px));z-index:60;width:min(19em,92vw);box-sizing:border-box;background:rgba(30,16,30,.95);border:2px solid #e8b860;border-radius:10px;padding:7px 9px;color:#fff;font-size:13px;box-shadow:0 4px 14px rgba(0,0,0,.6);animation:t81in .25s ease-out}#t81n .row{margin-top:5px;gap:5px}@keyframes t81in{from{opacity:0;transform:translate(-50%,-8px)}to{opacity:1;transform:translate(-50%,0)}}.t81g{display:grid;grid-template-columns:1fr 1fr;gap:8px}.t81g h4{margin:4px 0}.t81m{margin:4px 0;font-size:13px}.t81b .btn{padding:2px 6px}.t81v{background:rgba(0,0,0,.28);border-radius:8px;padding:6px 8px;margin:6px 0;font-size:13px}.t81verd{font-weight:bold;margin-top:3px}#t81inv{max-height:180px;overflow:auto}`; document.head.appendChild(st); }
