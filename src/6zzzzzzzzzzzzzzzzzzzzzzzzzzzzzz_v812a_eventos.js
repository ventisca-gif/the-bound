// ============================================================
// 8.12 (Sergio: «en las misiones, si aceptas una misión navideña, que salga en misiones de evento; si hablas con
// alguien se quita y ya no sale más» y «Krampus no sé dónde está»).
// - Panel de misiones: apartado «🎄 Misiones de evento» arriba con todo lo navideño en curso (historia de Papá Noel,
//   reparto del día, encargo de envolver, reto diario a Krampus). Al tocar una se ve qué hacer y «Seguir».
// - Rastreador de la izquierda: la misión de evento que sigues (xmS().trk) se queda ahí aunque hables con otros NPCs.
//   Al empezar una misión navideña nueva se sigue sola; si eliges «Seguir» en una misión normal, se deja de seguir.
// - Flecha: con Krampus seguido apunta a su cueva (noreste del Polo) y fuera del Polo, al portal de Albor.
// ============================================================
const XEV = { sel: null, last: '', ids: '' };
function xmEvList() { const out = []; if (typeof xmLive !== 'function' || !xmLive() || !G.P) return out; const S = xmS();
  if (S.st < 8) { const m = XM_MIS[S.st];
    out.push({ id: 'xm_story', n: S.st ? (m ? m.n() : '') : L2('Navidad en el Polo Norte', 'Christmas at the North Pole'), prog: xmMisText().replace(/^🎄 /, ''),
      d: !S.st ? L2('Cruza el portal navideño que hay junto al gran árbol de Aldea Albor.', 'Go through the Christmas portal next to the big tree in Albor Village.') : S.ok ? L2('Vuelve con Papá Noel, en la plaza del Gran Árbol del Polo Norte.', 'Go back to Santa, in the Great Tree square at the North Pole.') : (m ? m.go() : ''), st: S.st }); }
  const D = S.st >= 8 ? xmDaily() : null;
  if (D && !D.done) out.push({ id: 'xm_daily', n: L2('Reparto del día', 'Today\'s delivery'), prog: D.got.length + '/' + D.who.length, d: L2('Lleva un regalo a: ', 'Take a gift to: ') + D.who.map(k => NPCS[k] ? NPCS[k].n + (D.got.includes(k) ? ' ✓' : '') : k).join(', ') + '.' });
  if (S.enc) out.push({ id: 'xm_enc', n: L2('Encargo de Santa', 'Santa\'s errand'), prog: (S.encN | 0) + '/4', d: L2('Envuelve 4 regalos en las mesas de la Fábrica de Santa y vuelve a por tu Regalo sorpresa.', 'Wrap 4 gifts at the tables in Santa\'s Factory and come back for your Surprise Gift.') });
  if (S.st >= 7 && S.kd !== xmToday()) out.push({ id: 'xm_kr', n: L2('Reto diario: Krampus', 'Daily challenge: Krampus'), prog: '😈', d: L2('Krampus vive en la cueva del noreste del Polo Norte (sigue la flecha). Toca el cartel de la entrada para retarlo: se adapta a tu nivel y suelta un Regalo de Papá Noel y, a veces, la transformación Krampus.', 'Krampus lives in the cave in the north-east of the North Pole (follow the arrow). Touch the sign at the entrance to challenge him: he adapts to your level and drops a Santa\'s Gift and, sometimes, the Krampus transformation.') });
  if (S.st >= 1 && S.st < 6) out.push({ id: 'xm_kr0', n: L2('Krampus acecha', 'Krampus lurks'), prog: '🔒', d: L2('Krampus vive en la cueva del noreste del Polo Norte. En la misión 6 de la historia de Papá Noel robará la Estrella del Gran Árbol y tendrás que derrotarlo; después podrás retarlo cada día.', 'Krampus lives in the cave in the north-east of the North Pole. In mission 6 of Santa\'s story he steals the Great Tree\'s Star and you must defeat him; after that you can challenge him every day.') });
  return out; }
// 8.32 (una jugadora: «seguía la historia y de repente me guio al evento… quise volver y me sigue enviando al portal»):
// lo navideño ya no le quita el sitio a tu misión. Fuera del Polo Norte solo se sigue si lo eliges tú en Misiones (S.trkM), si Papá Noel
// te mandó repartir por Albor, o si no te queda nada más que hacer (XEV.libre). Dentro del Polo guía el evento, salvo que elijas otra misión.
const xmEvDentro = () => !!G.map && /^xm_/.test(G.map.id || '');
function xmEvTracked() { const S = xmS(), A = xmEvList().filter(e => e.id !== 'xm_kr0'); if (!A.length || S.trk === 'off') return null;
  if (S.trkM) { const m = A.find(e => e.id === S.trkM); if (m) return m; }
  if (xmEvDentro() || XEV.libre) return A.find(e => e.id === S.trk) || A[0];
  return S.st === 5 && !S.ok ? A.find(e => e.id === 'xm_story') || null : null; }
function xmEvOff() { try { const S = xmS(); S.trk = 'off'; S.trkM = null; XEV.last = '?'; markDirty(); } catch (e) { errOnce('xmevoff', e); } }
// elegir cualquier otra misión (panel, mapa, entregar o bitácora) devuelve la flecha a esa misión
document.addEventListener('click', ev => { if (ev.target.closest && ev.target.closest('#qtrack,#qgo,#qmap,[data-bgo^="q:"],[data-bgo^="t:"]')) xmEvOff(); }, true);
hookAfter('setMap', () => { const d = xmEvDentro(); if (d === XEV.den) return; const antes = XEV.den; XEV.den = d; if (antes === undefined || !G.P || !xmLive()) return; const S = xmS();
  if (d) { if (S.trk === 'off') S.trk = null; } else if (G.map && G.map.isWorld && !xmEvTracked() && (S.tipF | 0) < 2) { S.tipF = (S.tipF | 0) + 1; toast(L2('La flecha amarilla vuelve a tu misión. Se cambia en 📜 Misiones › Seguir.', 'The yellow arrow is back on your quest. Change it in 📜 Quests › Track.'), 'quest'); } XEV.last = '?'; });
// revisar cada segundo: misiones nuevas se siguen solas; el rastreador se actualiza si cambia el progreso
{ let acc = 0; V33_TICKS.push(dt => { acc += dt || 0.016; if (acc < 1) return; acc = 0; const P = G.P; if (!P || typeof xmLive !== 'function' || !xmLive()) return;
  const S = xmS(), L = xmEvList(), ids = L.map(e => e.id).join(','); const prev = XEV.ids ? XEV.ids.split(',') : null; XEV.ids = ids;
  if (prev) { const nw = L.find(e => !prev.includes(e.id) || (e.id === 'xm_story' && e.st !== XEV.st)); if (nw && nw.id !== 'xm_kr0' && xmEvDentro()) S.trk = nw.id; }
  if (S.trkM && !L.some(e => e.id === S.trkM)) S.trkM = null;
  XEV.libre = !Object.keys(P.quests.active).length && !Object.keys(QUESTS).some(k => QUESTS[k].main && canOffer(k));
  const st = L.find(e => e.id === 'xm_story'); XEV.st = st ? st.st : null;
  if (S.trk && S.trk !== 'off' && !L.some(e => e.id === S.trk)) S.trk = L.length ? L[0].id : null;
  const t = xmEvTracked(), key = t ? t.id + t.n + t.prog : ''; if (key !== XEV.last) { XEV.last = key; uiDirty.quest = true; if (typeof updateTracker === 'function') updateTracker(); } }); }
hookAfter('updateTracker', () => { try { const t = G.P && xmEvTracked(); if (!t) { if (XEV.cart) { XEV.cart = 0; const el = $('#tracker'); if (el) el.classList.remove('xmev'); } return; } const el = $('#tracker'); if (!el) return; el.hidden = false; el.classList.remove('main'); el.classList.add('xmev'); XEV.cart = 1;
  $('#trT').textContent = '🎄 ' + t.n; $('#trD').textContent = t.prog && t.prog !== '😈' ? t.prog + ' · ' + t.d : t.d; } catch (e) { errOnce('xmev1', e); } });
// panel de misiones
hookAfter('renderQuests', (r, B) => { try { if (!B || qFilt === 'done') return; const L = xmEvList(), qL = B.querySelector('.qL'); if (!L.length || !qL) return; const S = xmS(), tr = xmEvTracked();
  const sec = document.createElement('div'); sec.className = 'xmevs';
  sec.innerHTML = `<h3 class="qcat qc-ev">🎄 ${L2('Misiones de evento', 'Event quests')} <span class="pill">${L.length}</span></h3>` + L.map(e => `<button class="qi qc-ev ${XEV.sel === e.id ? 'sel' : ''}" data-xev="${e.id}"><span class="ex">${tr && tr.id === e.id ? '◆' : '!'}</span><div><b>${esc(e.n)}</b><small>${esc(L2('Evento · Navidad', 'Event · Christmas') + (e.prog && e.prog !== '😈' && e.prog !== '🔒' ? ' · ' + e.prog : ''))}</small></div></button>`).join('');
  const tabs = qL.querySelector('.qtabs'); if (tabs) tabs.after(sec); else qL.prepend(sec);
  qL.addEventListener('click', ev => { const b = ev.target.closest('[data-q],[data-qf],[data-qd]'); if (b) XEV.sel = null; }, true);
  for (const b of sec.querySelectorAll('[data-xev]')) b.onclick = () => { XEV.sel = b.dataset.xev; renderPanel(); };
  const tb = B.querySelector('#qtrack'); if (tb && tr) { tb.textContent = 'Seguir en pantalla'; tb.classList.add('gold'); }
  const e = XEV.sel && L.find(x => x.id === XEV.sel), R = B.querySelector('.qR'); if (!e || !R) return;
  R.innerHTML = `<h2>🎄 ${esc(e.n)}</h2><p class="sub">${L2('Misión de evento · Navidad en el Polo Norte', 'Event quest · Christmas at the North Pole')}</p><p>${esc(e.d)}</p>${e.prog && e.prog !== '😈' && e.prog !== '🔒' ? `<h3>${L2('Progreso', 'Progress')}</h3><p><b>${esc(e.prog)}</b></p>` : ''}
    ${e.id === 'xm_kr0' ? '' : `<div class="row"><button class="btn ${tr && tr.id === e.id ? '' : 'gold'}" id="xevTrack">${tr && tr.id === e.id ? L2('Siguiendo ✓', 'Tracking ✓') : L2('Seguir', 'Track')}</button></div>`}`;
  const b = R.querySelector('#xevTrack'); if (b) b.onclick = () => { S.trk = S.trkM = e.id; XEV.last = ''; markDirty(); updateTracker(); renderPanel(); };
} catch (e) { errOnce('xmev2', e); } });
// flecha hacia lo que sigues
hookAround('xmGuide', (next) => { const t = G.P && xmEvTracked(), M = G.map; if (!t && M && G.P && xmS().trk === 'off') { if (M.id === 'xm_polo') return { loc: XMP.portal }; if (M.id === 'xm_fab') return { loc: [15, 20] }; } if (t && M) { if (t.id === 'xm_kr') return M.id === 'xm_polo' ? { loc: XMP.arena } : M.id === 'xm_fab' ? { loc: [15, 20] } : M.isWorld ? { loc: XM_ALB.portal } : null;
  if (t.id === 'xm_enc') return M.id === 'xm_polo' ? { loc: XMP.fabDoor } : M.id === 'xm_fab' ? { loc: [21, 16] } : M.isWorld ? { loc: XM_ALB.portal } : null; } return next(); });
hookAround('guideTarget', (next) => { try { const t = G.P && xmEvTracked(), M = G.map; if (t && M && M.isWorld) { const g = xmGuide(); if (g) return Object.assign({ label: '🎄 ' + t.n }, g); } } catch (e) { errOnce('xmev3', e); } return next(); });
{ const st = document.createElement('style'); st.textContent = '.qcat.qc-ev{color:#ff6a7a;border-left:4px solid #ff2a3a}.qi.qc-ev{border-left:4px solid #ff2a3a}.qi.qc-ev .ex{color:#ffd23a}#tracker.xmev{border-color:#ff2a3a!important;box-shadow:0 0 6px rgba(255,42,58,.45)}'; document.head.appendChild(st); }
// 8.12: el minimapa del Polo Norte salía como «INTERIOR»: es un mapa exterior, se dibuja como los demás
hookAfter('xmMakePolo', (M) => { if (M) M.overviewMinimap = true; });
// …con su propia vista nevada (el suelo del Polo se dibuja con casillas propias, M.xk): nieve, caminos, plaza, lago helado,
// nieve profunda/rocas y edificios (objetos sólidos)
hookAround('mapOverview', (next, M) => { if (!M || M.id !== 'xm_polo') return next(M); if (MAP_OV[M.id] && MAP_OV[M.id].w === M.w) return MAP_OV[M.id].c;
  const c = mkCanvas(M.w, M.h), x = c.getContext('2d'), id = x.createImageData(M.w, M.h), d = new Uint32Array(id.data.buffer);
  const K = { 0: C('#e8f0fa'), 1: C('#c8bca8'), 2: C('#8ac8ec'), 3: C('#4a6a58'), 4: C('#d4dce8') };
  for (let i = 0; i < M.w * M.h; i++) { let col = K[M.xk[i]] || K[0]; if (M.solidO && M.solidO[i] && M.xk[i] !== 3) col = C('#b04a3a'); if (M.xk[i] === 0 && ((i * 2654435761) >>> 28) === 0) col = C('#d8e4f2'); d[i] = col; }
  x.putImageData(id, 0, 0); MAP_OV[M.id] = { w: M.w, c }; return c; });
