// ================= v7.81: PERFIL DE JUGADOR, AMISTAD E INTERCAMBIO (las dos ediciones, solo ganchos) =================
// Online (Photon) y multijugador local (WiFi): todo viaja en la «presencia» que ya manda cada jugador (V6_PRES/V6_RECVS de v556).
//  - Tocar a otro jugador en el mapa abre su perfil: nombre, nivel, clase, título, gremio, equipo y estadísticas
//    (se piden con pq81 y él responde con pf81 unos segundos). Con «Perfil privado» (Ajustes) no se ve tu equipo ni tus estadísticas.
//  - Agregar amistad: lista propia (P.fr81, compartida entre modos); al otro le sale un aviso (fa81).
//  - Intercambio entre jugadores con 30 niveles de diferencia como mucho y del mismo modo (Normal, Muerte permanente o
//    Supervivencia, donde la moneda es el Vínculo Platinum). Armas, armaduras, materiales… (no objetos de misión, ligados,
//    cosméticos ni bloqueados) y dinero (se puede donar sin pedir nada). Cada uno publica su oferta (t81); al confirmar firma
//    las dos ofertas tal como las ve (huella de [la mía, la suya]) y solo se cambia cuando las dos firmas coinciden con lo que
//    hay ahora: si alguien toca su oferta, las confirmaciones dejan de valer. Debajo sale el valor de tienda de cada objeto y
//    si el cambio te conviene, es justo o pierdes.
// Con una ventana abierta el juego está en pausa y Photon no envía (phnTick no corre): s81Pump lo envía cada 0,4 s mientras dure.
SAVEKEYS.push('fr81', 'priv81');
if (typeof GM_SHARED !== 'undefined') GM_SHARED.push('fr81', 'priv81');
const S81 = { want: new Map(), prof: new Map(), pfT: -99, view: null, fa: [], faSeen: new Set(), inv: null, no: null, pfAsk: 0 };
const T81 = { s: null, last: '' };
const T81_LV = 30, T81_SLOTS = 8, T81_RX = /^(ev_|pass|tb_|vip)/;
const s81Now = () => performance.now() / 1000;
function s81Mode(P) { P = P || G.P; return P && P.gm === 'sv' ? 's' : P && P.gm === 'pd' ? 'p' : 'n'; }
const S81_MODEN = { n: L2('Normal', 'Normal'), p: L2('Muerte permanente', 'Permadeath'), s: L2('Supervivencia', 'Survival') };
const s81Is = id => { const m = $('#modal'); return !!(m && !m.hidden && document.getElementById(id)); };
function s81Remote(id) { for (const r of G.remote.values()) if (r.id === id) return r; return null; }
function s81Friend(r) { const L = G.P && G.P.fr81; if (!L || !r) return null; return L.find(f => (r.mk && f.k === r.mk) || f.n === r.name) || null; }

// ---------- lo que publico ----------
function s81Mine() {
  const P = G.P; if (P.priv81) return { pv: 1 }; const S = P.S || {}, eq = {};
  for (const sl in P.equip) { const e = P.equip[sl]; if (e && ITEMS[e.id]) eq[sl] = [e.id, e.up | 0]; }
  const o = { pw: S.power | 0, hp: S.maxhp | 0, mp: S.maxmp | 0, atk: S.atk | 0, def: S.def | 0, cr: Math.round(S.crit || 0), sp: Math.round(S.spd || 0), eq };
  if (P.clan && P.clan.n) o.gd = [String(P.clan.ic || '🛡').slice(0, 4), String(P.clan.n).slice(0, 24)];
  return o;
}
V6_PRES.push(o => {
  const P = G.P, t = s81Now(); o.g81 = s81Mode(); if (P.priv81) o.pv81 = 1;
  const ask = []; for (const [id, w] of S81.want) { if (t - w < 6) ask.push(id); else S81.want.delete(id); } if (ask.length) o.pq81 = ask.slice(0, 4);
  if (t - S81.pfT < 6) o.pf81 = s81Mine();
  S81.fa = S81.fa.filter(f => t - f[1] < 8); if (S81.fa.length) o.fa81 = S81.fa.map(f => f[0]);
  if (S81.no && t - S81.no.t < 6) o.tn81 = [S81.no.to, S81.no.n]; else S81.no = null;
  const s = T81.s; if (s) o.t81 = { w: s.w, n: s.n, ph: s.ph, it: s.it, g: s.g, ok: s.ok || 0 };
});

// ---------- lo que leo de los demás ----------
const s81Int = (v, a, b) => { v = Math.round(+v || 0); return v < a ? a : v > b ? b : v; };
function s81CleanProf(d) {
  if (!d || typeof d !== 'object') return null; if (d.pv) return { pv: 1 };
  const o = { pw: s81Int(d.pw, 0, 1e9), hp: s81Int(d.hp, 0, 1e9), mp: s81Int(d.mp, 0, 1e9), atk: s81Int(d.atk, 0, 1e9), def: s81Int(d.def, 0, 1e9), cr: s81Int(d.cr, 0, 100), sp: s81Int(d.sp, 0, 999), eq: {} };
  if (d.eq && typeof d.eq === 'object') for (const sl in d.eq) { const e = d.eq[sl]; if (Array.isArray(e) && typeof e[0] === 'string' && ITEMS[e[0]] && /^[a-z0-9_]{1,16}$/i.test(sl)) o.eq[sl] = [e[0], s81Int(e[1], 0, 99)]; }
  if (Array.isArray(d.gd) && typeof d.gd[1] === 'string') o.gd = [String(d.gd[0] || '').slice(0, 4), d.gd[1].slice(0, 24)];
  return o;
}
function s81CleanTrade(t) {
  if (!t || typeof t !== 'object' || typeof t.w !== 'string' || typeof t.n !== 'string') return null;
  const it = []; if (Array.isArray(t.it)) for (const e of t.it.slice(0, T81_SLOTS)) if (Array.isArray(e) && typeof e[0] === 'string' && e[0].length < 40) it.push([e[0], s81Int(e[1], 1, 99999), s81Int(e[2], 0, 99)]);
  return { w: t.w.slice(0, 16), n: t.n.slice(0, 12), ph: ['ask', 'on', 'done'].includes(t.ph) ? t.ph : 'ask', it, g: s81Int(t.g, 0, 1e12), ok: typeof t.ok === 'string' ? t.ok.slice(0, 16) : 0 };
}
V6_RECVS.push((r, pr) => {
  const me = NET.myId; r.g81 = typeof pr.g81 === 'string' ? pr.g81.slice(0, 1) : 'n'; r.pv81 = !!pr.pv81; r._s81 = s81Now();
  if (Array.isArray(pr.pq81) && pr.pq81.includes(me)) { const fresh = s81Now() - S81.pfT > 3; S81.pfT = s81Now(); if (fresh) S81.pfAsk = 1; }
  if (pr.pf81 && r.id) { const d = s81CleanProf(pr.pf81); if (d) { const old = S81.prof.get(r.id), js = JSON.stringify(d); S81.prof.set(r.id, { d, t: s81Now(), js }); if (S81.view === r.id && (!old || old.js !== js)) s81Refresh(); } }
  if (Array.isArray(pr.fa81) && pr.fa81.includes(me) && r.name && !S81.faSeen.has(r.name)) { S81.faSeen.add(r.name); toast('⭐ ' + r.name + ' ' + L2('te agregó como amigo.', 'added you as a friend.'), 'info', 4); }
  r.t81 = s81CleanTrade(pr.t81); r.tn81 = Array.isArray(pr.tn81) && pr.tn81[0] === me ? String(pr.tn81[1] || '') : '';
  try { t81Recv(r); } catch (e) { errOnce('t81 recv', e); }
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
    if (!G.P || titleMode || !G.remote.size || ($('#modal') && !$('#modal').hidden) || ($('#panel') && !$('#panel').hidden) || (typeof BLD !== 'undefined' && BLD.on)) return;
    const R = cv.getBoundingClientRect(); if (!R.width) return; const wx = (e.clientX - R.left) / R.width * VW + G.cam.x, wy = (e.clientY - R.top) / R.height * VH + G.cam.y;
    const r = s81Hit(wx, wy); if (!r) return; e.preventDefault(); e.stopPropagation(); s81Open(r.id);
  });
}
s81Bind(); window.addEventListener('load', s81Bind);

// ---------- ventana de perfil ----------
const S81_SLOTN = { weapon: L2('Arma', 'Weapon'), head: L2('Cabeza', 'Head'), body: L2('Cuerpo', 'Body'), legs: L2('Piernas', 'Legs'), feet: L2('Pies', 'Feet'), hands: L2('Manos', 'Hands'), acc: L2('Accesorio', 'Accessory'), acc2: L2('Accesorio', 'Accessory'), ring: L2('Anillo', 'Ring'), neck: L2('Collar', 'Necklace'), off: L2('Mano izquierda', 'Off hand'), cape: L2('Capa', 'Cape') };
function s81ItemName(id, up) { const I = ITEMS[id]; return I ? esc(I.n) + (up ? ' +' + up : '') : '❓ ' + L2('Objeto desconocido', 'Unknown item'); }
function s81Open(id) { const r = s81Remote(id); if (!r) return; S81.view = id; S81.want.set(id, s81Now()); s81Push(); s81Render(); try { sfx('ui'); } catch (e) { } }
function s81Refresh() { if (s81Is('s81')) s81Render(); }
function s81Render() {
  const P = G.P, r = s81Remote(S81.view); if (!r) { if (s81Is('s81')) closeModal(); return; }
  const C = CLASSES[r.cls], pf = S81.prof.get(r.id), d = pf && pf.d, fr = s81Friend(r), tit = r.title && typeof TIT_ID !== 'undefined' && TIT_ID[r.title];
  const inv = S81.inv && S81.inv.id === r.id && T81.s === null ? S81.inv : null, diff = Math.abs((P.lv | 0) - (r.lv | 0));
  let body;
  if (r.pv81 || (d && d.pv)) body = `<p class="hint">🔒 ${L2('Perfil privado: no muestra su equipo ni sus estadísticas.', 'Private profile: their gear and stats are hidden.')}</p>`;
  else if (!d) body = `<p class="hint">⏳ ${L2('Pidiendo su equipo y sus estadísticas…', 'Asking for their gear and stats…')}</p>`;
  else {
    const st = [['⚡', L2('Poder', 'Power'), fmt(d.pw)], ['❤', L2('Vida', 'HP'), fmt(d.hp)], ['💧', L2('Maná', 'Mana'), fmt(d.mp)], ['⚔', L2('Ataque', 'Attack'), fmt(d.atk)], ['🛡', L2('Defensa', 'Defense'), fmt(d.def)], ['🎯', L2('Crítico', 'Critical'), d.cr + '%'], ['👟', L2('Velocidad', 'Speed'), d.sp]];
    const eq = Object.entries(d.eq);
    body = `<div class="s81st">${st.map(s => `<div><span>${s[0]} ${s[1]}</span><b>${s[2]}</b></div>`).join('')}</div>
      <h4>${L2('Equipo', 'Gear')}</h4><div class="slist">${eq.map(([sl, e]) => `<div class="srow">${iconHTML(ITEMS[e[0]].icon, 24)}<div class="sn"><b>${s81ItemName(e[0], e[1])}</b><small>${S81_SLOTN[sl] || esc(sl)}${ITEMS[e[0]].lv ? ' · ' + L2('Nv.', 'Lv.') + ' ' + ITEMS[e[0]].lv : ''}</small></div></div>`).join('') || `<p class="hint">${L2('No lleva equipo.', 'No gear equipped.')}</p>`}</div>`;
  }
  const tradeWhy = t81Why(r), inTr = !!(T81.s && T81.s.w === r.id);
  openModal(`<div id="s81"><h2>👤 ${esc(r.name || '?')}${fr ? ' ⭐' : ''}</h2>
    <p class="hint">${L2('Nv.', 'Lv.')} ${r.lv | 0} · ${C ? esc(C.n) : '?'} · ${S81_MODEN[r.g81] || S81_MODEN.n}${tit ? ' · «' + esc(tit[1] || r.title) + '»' : ''}${d && d.gd ? ' · ' + esc(d.gd[0]) + ' ' + esc(d.gd[1]) : ''}</p>
    ${inv ? `<div class="s81inv">🤝 <b>${esc(r.name)}</b> ${L2('quiere intercambiar contigo.', 'wants to trade with you.')}<div class="row"><button class="btn gold" id="s81acc">${L2('Aceptar', 'Accept')}</button><button class="btn" id="s81dec">${L2('Rechazar', 'Decline')}</button></div></div>` : ''}
    <div class="row"><button class="btn${fr ? '' : ' gold'}" id="s81fr">${fr ? '💔 ' + L2('Quitar amistad', 'Remove friend') : '⭐ ' + L2('Agregar amistad', 'Add friend')}</button>
    <button class="btn" id="s81tr" ${(tradeWhy || inv) && !inTr ? 'disabled' : ''}>🤝 ${inTr ? L2('Volver al intercambio', 'Back to the trade') : L2('Intercambiar', 'Trade')}</button></div>
    ${tradeWhy && !inv && !inTr ? `<p class="hint">${tradeWhy}</p>` : diff ? `<p class="hint">${L2('Diferencia de nivel', 'Level difference')}: ${diff} / ${T81_LV}</p>` : ''}
    ${body}
    <div class="row"><button class="btn" id="s81x">${L2('Cerrar', 'Close')}</button></div></div>`, 'party');
  $('#s81x').onclick = () => { S81.view = null; closeModal(); };
  $('#s81fr').onclick = () => { s81ToggleFriend(r); s81Render(); };
  const tb = $('#s81tr'); if (tb) tb.onclick = () => inTr ? t81Win() : t81Ask(r);
  if (inv) { $('#s81acc').onclick = () => t81Accept(r); $('#s81dec').onclick = () => { t81Decline(r); s81Render(); }; }
}
function s81ToggleFriend(r) {
  const P = G.P; P.fr81 = Array.isArray(P.fr81) ? P.fr81 : []; const f = s81Friend(r);
  if (f) { P.fr81 = P.fr81.filter(q => q !== f); toast('💔 ' + r.name + ' ' + L2('ya no está en tus amigos.', 'is no longer your friend.'), 'info'); }
  else { if (P.fr81.length >= 100) { toast(L2('Ya tienes 100 amigos.', 'You already have 100 friends.'), 'warn'); return; } P.fr81.push({ n: String(r.name || '').slice(0, 20), k: r.mk || '', c: r.cls || '', t: Date.now() }); S81.fa.push([r.id, s81Now()]); s81Push(); toast('⭐ ' + r.name + ' ' + L2('es tu amigo.', 'is now your friend.'), 'loot'); sfx('equip'); }
  markDirty(true);
}

// ---------- Ajustes: perfil privado y lista de amigos ----------
hookAfter('renderOpts', (_r, B) => { try {
  if (!B || !B.querySelector || B.querySelector('#oPriv81')) return; const box = B.querySelector('.opts') || B.querySelector('.frame'); if (!box) return; const P = G.P; if (!P) return;
  const L = Array.isArray(P.fr81) ? P.fr81 : [], on = n => [...G.remote.values()].some(r => r.name === n.n || (n.k && r.mk === n.k));
  const div = document.createElement('div');
  div.innerHTML = `<h3>👥 ${L2('Amigos y perfil', 'Friends and profile')}</h3><label class="tg"><input type="checkbox" id="oPriv81" ${P.priv81 ? 'checked' : ''}> 🔒 ${L2('Perfil privado (los demás no ven tu equipo ni tus estadísticas)', 'Private profile (others cannot see your gear or stats)')}</label>
    <p class="hint">${L2('Toca a otro jugador (online o WiFi) para ver su perfil, agregarlo como amigo o intercambiar.', 'Tap another player (online or WiFi) to see their profile, add them as a friend or trade.')}</p>
    <div class="slist">${L.map((f, i) => `<div class="srow"><div class="sn"><b>${on(f) ? '🟢' : '⚪'} ${esc(f.n)}</b><small>${CLASSES[f.c] ? esc(CLASSES[f.c].n) : ''}${on(f) ? ' · ' + L2('conectado contigo', 'connected with you') : ''}</small></div><button class="btn sm" data-fr81="${i}">${L2('Quitar', 'Remove')}</button></div>`).join('') || `<p class="hint">${L2('Aún no tienes amigos agregados.', 'You have not added any friends yet.')}</p>`}</div>`;
  const h3 = [...box.querySelectorAll('h3')].find(h => /Partida|Save/.test(h.textContent)); if (h3) box.insertBefore(div, h3); else box.appendChild(div);
  div.querySelector('#oPriv81').onchange = e => { P.priv81 = e.target.checked ? 1 : 0; S81.pfT = -99; netPresence(true); markDirty(true); };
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
function t81Val(id, q, up) { const I = ITEMS[id]; return I ? Math.max(0, Math.round((I.price || 0) * q * (1 + 0.25 * (up | 0)))) : 0; }   // cada mejora +25 %
function t81Why(r) {
  const P = G.P; if (!netOnline()) return L2('No estás conectado.', 'You are not connected.');
  if (!r || !r.id) return L2('Ese jugador no responde.', 'That player is not answering.');
  if (P.dead || P.pdDead || P.ghost) return L2('No puedes intercambiar ahora.', 'You cannot trade now.');
  if (typeof svCr === 'function' && svOn() && svCr()) return L2('En modo creativo no se intercambia.', 'No trading in creative mode.');
  if ((r.g81 || 'n') !== s81Mode()) return L2('Solo se intercambia entre jugadores del mismo modo de juego.', 'You can only trade with players in the same game mode.');
  if (Math.abs((P.lv | 0) - (r.lv | 0)) > T81_LV) return L2('Hay más de 30 niveles de diferencia: no se puede intercambiar.', 'More than 30 levels apart: you cannot trade.');
  if (r.map !== P.map) return L2('Tenéis que estar en el mismo mapa.', 'You must be on the same map.');
  if (T81.s && T81.s.w !== r.id) return L2('Ya estás en otro intercambio.', 'You are already in another trade.');
  return '';
}
function t81Hash(a, b) { const s = JSON.stringify([a.it, a.g, b.it, b.g]); let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return 'h' + h.toString(36); }
function t81Ask(r) {
  const why = t81Why(r); if (why) { toast(why, 'warn'); return; }
  T81.s = { w: r.id, n: Math.floor(Math.random() * 2176782336).toString(36), ph: 'ask', it: [], g: 0, ok: 0, t0: s81Now(), name: r.name, th: null };
  s81Push(); toast('🤝 ' + L2('Solicitud enviada a', 'Request sent to') + ' ' + r.name + '…', 'info', 3); t81Win();
}
function t81Accept(r) {
  const inv = S81.inv; if (!inv || inv.id !== r.id) return; const why = t81Why(r); if (why) { toast(why, 'warn'); return; }
  S81.inv = null; T81.s = { w: r.id, n: inv.n, ph: 'on', it: [], g: 0, ok: 0, t0: s81Now(), name: r.name, th: null }; s81Push(); t81Win();
}
function t81Decline(r) { const inv = S81.inv; if (inv) { S81.no = { to: inv.id, n: inv.n, t: s81Now() }; S81.inv = null; s81Push(); } }
function t81End(msg, kind) { const s = T81.s; T81.s = null; T81.last = ''; s81Push(); if (msg) toast(msg, kind || 'info', 4); const m = $('#modal'); if (s && m && !m.hidden && $('#t81')) closeModal(); }
function t81Recv(r) {
  const P = G.P, me = NET.myId, t = r.t81, s = T81.s;
  if (r.tn81 && s && s.w === r.id && r.tn81 === s.n) { t81End('🤝 ' + r.name + ' ' + L2('rechazó el intercambio.', 'declined the trade.'), 'warn'); return; }
  // me piden intercambiar
  if (!s && t && t.w === me && t.ph === 'ask') {
    if (!S81.inv || S81.inv.n !== t.n) { if (S81.no && S81.no.n === t.n) return; if (t81Why(r)) return;
      S81.inv = { id: r.id, n: t.n, t: s81Now() }; sfx('ui'); toast('🤝 ' + r.name + ' ' + L2('quiere intercambiar contigo: toca a su personaje.', 'wants to trade with you: tap their character.'), 'info', 6);
      const m = $('#modal'); if (!m || m.hidden || (s81Is('s81') && S81.view === r.id)) s81Open(r.id); }
    return;
  }
  if (S81.inv && S81.inv.id === r.id && (!t || t.w !== me || t.n !== S81.inv.n)) { S81.inv = null; if (S81.view === r.id) s81Refresh(); }
  if (!s || s.w !== r.id) return;
  const mine = !!(t && t.w === me && t.n === s.n);
  if (s.ph === 'ask' && t && t.w === me && t.ph === 'ask' && t.n !== s.n && me < r.id) { s.n = t.n; s.ph = 'on'; s.t0 = s81Now(); S81.inv = null; s81Push(); t81Win(); return; }   // los dos se pidieron a la vez: acepta el de id menor
  if (s.ph === 'ask') { if (mine && (t.ph === 'on' || t.ph === 'done')) { s.ph = 'on'; s.t0 = s81Now(); s81Push(); toast('🤝 ' + r.name + ' ' + L2('aceptó el intercambio.', 'accepted the trade.'), 'info'); t81Win(); } return; }
  if (s.ph === 'done') return;
  if (!mine) { t81End('🤝 ' + r.name + ' ' + L2('cerró el intercambio.', 'closed the trade.'), 'warn'); return; }
  const js = JSON.stringify([t.it, t.g, t.ok]); s.th = t;
  if (s.ok && s.ok !== t81Hash(s, t)) s.ok = 0;   // cambió su oferta: mi confirmación ya no vale
  if (s.ok && t.ok && t.ok === t81Hash(t, s)) { t81Do(r); return; }
  if (js !== T81.last) { T81.last = js; t81Win(); }
}
// lo que doy y recibo: [id, cantidad, mejora]
function t81Have(id, up) { let n = 0; for (const s of G.P.inv) if (s && s.id === id && t81SlotOk(s) && (ITEMS[id].stack || (s.up | 0) === up)) n += s.q || 1; return n; }
function t81Offered(id, up) { let n = 0; for (const e of T81.s.it) if (e[0] === id && (ITEMS[id].stack || e[2] === up)) n += e[1]; return n; }
function t81Space(give, get) {
  const P = G.P; let freed = 0, need = 0; const left = new Map();
  for (const [id, q, up] of give) { if (ITEMS[id].stack) { const k = id; left.set(k, (left.get(k) ?? countItem(id)) - q); if (left.get(k) <= 0) freed++; } else freed += q; }
  for (const [id, q] of get) { const I = ITEMS[id]; if (!I) return false; if (I.stack) { const has = P.inv.some(s => s && s.id === id) && !(left.has(id) && left.get(id) <= 0); if (!has) need++; } else need += q; }
  return P.inv.length - freed + need <= INV_MAX;
}
function t81Take(id, q, up) {
  const P = G.P; if (ITEMS[id].stack) return takeItem(id, q);
  for (let k = 0; k < q; k++) { const i = P.inv.findIndex(s => s && s.id === id && (s.up | 0) === up && !s.lock); if (i < 0) return false; P.inv.splice(i, 1); } uiDirty.inv = true; return true;
}
function t81Give(id, q, up) { const P = G.P, I = ITEMS[id]; if (I.stack) { giveItem(id, q, true); return; } for (let k = 0; k < q; k++) P.inv.push(up ? { id, up } : { id }); uiDirty.inv = true; }
function t81Do(r) {
  const s = T81.s, t = s.th, P = G.P;
  for (const [id, q, up] of s.it) if (t81Have(id, up) < t81Offered(id, up) || q < 1) { t81End(L2('Ya no tienes lo que ofrecías: intercambio cancelado.', 'You no longer have what you offered: trade cancelled.'), 'warn'); return; }
  if (t81Cur() < s.g) { t81End(L2('No tienes ese dinero: intercambio cancelado.', 'You do not have that money: trade cancelled.'), 'warn'); return; }
  if (t.it.some(e => !t81ItemOk(e[0])) || !t81Space(s.it, t.it)) { t81End(L2('No caben los objetos: intercambio cancelado.', 'The items do not fit: trade cancelled.'), 'warn'); return; }
  for (const [id, q, up] of s.it) t81Take(id, q, up); if (s.g) t81CurAdd(-s.g);
  for (const [id, q, up] of t.it) t81Give(id, q, up); if (t.g) t81CurAdd(t.g);
  s.ph = 'done'; s.t0 = s81Now(); s81Push(); calcStats(P); markDirty(true); sfx('chest');
  const got = t.it.map(e => e[1] + '× ' + ITEMS[e[0]].n); if (t.g) got.push(fmt(t.g) + ' ' + t81CurN());
  toast('🤝 ' + L2('Intercambio hecho con', 'Trade done with') + ' ' + r.name + (got.length ? ': ' + got.join(', ') : ''), 'loot', 6);
  const m = $('#modal'); if (m && !m.hidden && $('#t81')) closeModal();
  setTimeout(() => { if (T81.s === s) { T81.s = null; s81Push(); } }, 5000);   // sigo publicando la oferta firmada unos segundos para que el otro también la vea
}
function t81Add(i, all) {
  const s = T81.s, P = G.P, sl = P.inv[i]; if (!s || s.ph !== 'on' || !t81SlotOk(sl)) return; const id = sl.id, I = ITEMS[id], up = sl.up | 0;
  const free = t81Have(id, up) - t81Offered(id, up); if (free <= 0) return; const q = I.stack ? (all ? free : 1) : 1;
  const e = s.it.find(e => e[0] === id && (I.stack || e[2] === up)); if (e && I.stack) e[1] += q; else { if (s.it.length >= T81_SLOTS) { toast(L2('Como mucho 8 objetos distintos.', 'At most 8 different items.'), 'warn'); return; } s.it.push([id, q, I.stack ? 0 : up]); }
  s.ok = 0; s81Push(); t81Win();
}
function t81Rem(k) { const s = T81.s; if (!s || s.ph !== 'on') return; s.it.splice(k, 1); s.ok = 0; s81Push(); t81Win(); }
function t81Gold(d) { const s = T81.s; if (!s || s.ph !== 'on') return; s.g = d === 0 ? 0 : Math.max(0, Math.min(t81Cur(), s.g + d)); s.ok = 0; s81Push(); t81Win(); }
function t81Confirm() {
  const s = T81.s, t = s && s.th; if (!s || s.ph !== 'on' || !t) return;
  if (s.ok) { s.ok = 0; s81Push(); t81Win(); return; }
  if (!s.it.length && !s.g && !t.it.length && !t.g) { toast(L2('Pon algo en el intercambio.', 'Put something in the trade.'), 'warn'); return; }
  if (t.it.some(e => !t81ItemOk(e[0]))) { toast(L2('Te ofrece un objeto que tu juego no conoce o no se puede intercambiar.', 'They offer an item your game does not know or that cannot be traded.'), 'warn'); return; }
  if (!t81Space(s.it, t.it)) { toast(L2('No tienes sitio en el inventario.', 'Your inventory has no room.'), 'warn'); return; }
  if (t81Cur() < s.g) { s.g = t81Cur(); }
  s.ok = t81Hash(s, t); s81Push(); sfx('equip');
  if (t.ok && t.ok === t81Hash(t, s)) { const r = s81Remote(s.w); if (r) { t81Do(r); return; } }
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
  return list.map((e, k) => { const I = ITEMS[e[0]], v = t81Val(e[0], e[1], e[2]); return `<div class="srow">${I ? iconHTML(I.icon, 22) : '❓'}<div class="sn"><b>${s81ItemName(e[0], e[2])}${e[1] > 1 ? ' ×' + fmt(e[1]) : ''}</b><small>≈ ${fmt(v)} ${L2('oro', 'gold')}${I && I.lv ? ' · ' + L2('Nv.', 'Lv.') + ' ' + I.lv : ''}</small></div>${mine ? `<button class="btn sm" data-t81r="${k}">✖</button>` : ''}</div>`; }).join('');
}
function t81Win() {
  const s = T81.s; if (!s) return; const m = $('#modal'), P = G.P;
  if (m && !m.hidden && !$('#t81') && !$('#s81')) return;   // otra ventana abierta: se verá al cerrarla o al tocar al jugador
  const scr = $('#t81inv') ? $('#t81inv').scrollTop : 0;
  if (s.ph === 'ask') {
    openModal(`<div id="t81"><h2>🤝 ${L2('Intercambio', 'Trade')}</h2><p class="hint">⏳ ${L2('Esperando a que', 'Waiting for')} <b>${esc(s.name)}</b> ${L2('acepte…', 'to accept…')}</p><div class="row"><button class="btn" id="t81x">${L2('Cancelar', 'Cancel')}</button></div></div>`, 'party');
    $('#t81x').onclick = () => t81End(); return;
  }
  const t = s.th || { it: [], g: 0, ok: 0 }, cn = t81CurN();
  const give = s.it.reduce((a, e) => a + t81Val(e[0], e[1], e[2]), 0) + s.g, get = t.it.reduce((a, e) => a + t81Val(e[0], e[1], e[2]), 0) + t.g, [vi, vt] = t81Verdict(give, get);
  const theirOk = !!(t.ok && t.ok === t81Hash(t, s)), unknown = t.it.some(e => !t81ItemOk(e[0]));
  const inv = P.inv.map((sl, i) => [sl, i]).filter(([sl]) => t81SlotOk(sl) && t81Have(sl.id, sl.up | 0) - t81Offered(sl.id, sl.up | 0) > 0);
  const gStep = [10, 100, 1000, 10000].filter(n => n <= Math.max(10, t81Cur()));
  openModal(`<div id="t81"><h2>🤝 ${L2('Intercambio con', 'Trade with')} ${esc(s.name)}</h2>
    <div class="t81g"><div><h4>${L2('Tú das', 'You give')}</h4><div class="slist">${t81Rows(s.it, 1) || `<p class="hint">${L2('Nada todavía.', 'Nothing yet.')}</p>`}</div>
      <p class="t81m">💰 ${fmt(s.g)} ${cn} <small>(${L2('tienes', 'you have')} ${fmt(t81Cur())})</small></p><div class="row t81b">${gStep.map(n => `<button class="btn sm" data-t81g="${n}">+${fmt(n)}</button>`).join('')}<button class="btn sm" data-t81g="0">0</button></div></div>
    <div><h4>${esc(s.name)} ${L2('da', 'gives')}</h4><div class="slist">${t81Rows(t.it, 0) || `<p class="hint">${L2('Nada todavía.', 'Nothing yet.')}</p>`}</div><p class="t81m">💰 ${fmt(t.g)} ${cn}</p></div></div>
    <div class="t81v"><div>${L2('Das', 'You give')} ≈ <b>${fmt(give)}</b> · ${L2('Recibes', 'You get')} ≈ <b>${fmt(get)}</b> <small>(${L2('valor de tienda', 'shop value')})</small></div>${vi ? `<div class="t81verd">${vi} ${vt}</div>` : ''}${unknown ? `<div class="t81verd">❓ ${L2('Hay un objeto que tu juego no conoce: no se puede confirmar.', 'There is an item your game does not know: you cannot confirm.')}</div>` : ''}</div>
    <p class="hint">${s.ok ? '✔ ' + L2('Has confirmado.', 'You confirmed.') : '○ ' + L2('No has confirmado.', 'You have not confirmed.')} · ${theirOk ? '✔ ' + esc(s.name) + ' ' + L2('confirmó.', 'confirmed.') : '○ ' + esc(s.name) + ' ' + L2('aún no confirma.', 'has not confirmed yet.')}</p>
    <div class="row"><button class="btn gold" id="t81ok" ${unknown ? 'disabled' : ''}>${s.ok ? '↩ ' + L2('Quitar confirmación', 'Unconfirm') : '✔ ' + L2('Confirmar', 'Confirm')}</button><button class="btn" id="t81x">${L2('Cancelar', 'Cancel')}</button></div>
    <h4>${L2('Tu inventario', 'Your inventory')}</h4><div class="slist" id="t81inv">${inv.map(([sl, i]) => { const I = ITEMS[sl.id], n = t81Have(sl.id, sl.up | 0) - t81Offered(sl.id, sl.up | 0); return `<div class="srow">${iconHTML(I.icon, 22)}<div class="sn"><b>${s81ItemName(sl.id, sl.up | 0)}${I.stack ? ' ×' + fmt(n) : ''}</b><small>≈ ${fmt(t81Val(sl.id, 1, sl.up))} ${L2('oro c/u', 'gold each')}</small></div><button class="btn sm" data-t81a="${i}">+1</button>${I.stack && n > 1 ? `<button class="btn sm" data-t81all="${i}">${L2('Todo', 'All')}</button>` : ''}</div>`; }).join('') || `<p class="hint">${L2('No tienes nada que se pueda intercambiar.', 'You have nothing that can be traded.')}</p>`}</div></div>`, 'party');
  const inb = $('#t81inv'); if (inb) inb.scrollTop = scr;
  $('#t81x').onclick = () => t81End(); $('#t81ok').onclick = t81Confirm;
  $$('#modal [data-t81a]').forEach(b => b.onclick = () => t81Add(+b.dataset.t81a, false));
  $$('#modal [data-t81all]').forEach(b => b.onclick = () => t81Add(+b.dataset.t81all, true));
  $$('#modal [data-t81r]').forEach(b => b.onclick = () => t81Rem(+b.dataset.t81r));
  $$('#modal [data-t81g]').forEach(b => b.onclick = () => t81Gold(+b.dataset.t81g));
}
// cerrar la ventana (atrás, ✖ o fuera) cancela; cambiar de mapa o morir también
// (closeModal solo oculta: el contenido de la ventana que se cerró sigue en #mbody)
hookAfter('closeModal', () => { if (T81.s && T81.s.ph !== 'done' && $('#t81')) t81End(L2('Intercambio cancelado.', 'Trade cancelled.')); if ($('#s81')) S81.view = null; });

// ---------- envío mientras hay una ventana abierta (juego en pausa) y plazos ----------
function s81Push() { try { if (netOnline()) { netPresence(true); if (G.paused && typeof phnFlush === 'function' && typeof PHN !== 'undefined') { PHN.lastSend = -99; phnFlush(); } } } catch (e) { } }
setInterval(() => { try {
  const P = G.P; if (!P || titleMode) return; const t = s81Now();
  if (S81.view) { if (s81Is('s81')) S81.want.set(S81.view, t); else S81.view = null; }
  const s = T81.s;
  if (s) { const r = s81Remote(s.w);
    if (s.ph === 'ask' && t - s.t0 > 30) t81End(L2('No respondió a tu solicitud de intercambio.', 'They did not answer your trade request.'), 'warn');
    else if (s.ph === 'on' && (!r || t - (r._s81 || 0) > 12)) t81End(L2('Se perdió la conexión con el otro jugador: intercambio cancelado.', 'Lost connection with the other player: trade cancelled.'), 'warn');
    else if (P.dead) t81End(L2('Intercambio cancelado.', 'Trade cancelled.')); }
  if (S81.inv && t - S81.inv.t > 40) S81.inv = null;
  const busy = !!(s || S81.want.size || S81.no || t - S81.pfT < 6 || S81.fa.length);
  if (busy && G.paused) s81Push(); else if (S81.pfAsk) s81Push(); S81.pfAsk = 0;
} catch (e) { errOnce('s81 pump', e); } }, 400);

{ const st = document.createElement('style'); st.textContent = `#s81,#t81{font-variant-ligatures:none}.s81st{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:4px;margin:6px 0}.s81st>div{display:flex;justify-content:space-between;gap:6px;background:rgba(0,0,0,.25);border-radius:6px;padding:4px 8px;font-size:12px}.s81inv{background:rgba(255,210,120,.12);border:1px solid rgba(255,210,120,.4);border-radius:8px;padding:6px 8px;margin:6px 0}.t81g{display:grid;grid-template-columns:1fr 1fr;gap:8px}.t81g h4{margin:4px 0}.t81m{margin:4px 0;font-size:13px}.t81b .btn{padding:2px 6px}.t81v{background:rgba(0,0,0,.28);border-radius:8px;padding:6px 8px;margin:6px 0;font-size:13px}.t81verd{font-weight:bold;margin-top:3px}#t81inv{max-height:180px;overflow:auto}`; document.head.appendChild(st); }
