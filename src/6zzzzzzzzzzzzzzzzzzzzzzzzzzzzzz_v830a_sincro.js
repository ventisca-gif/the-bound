// ============================================================
// 8.30 · JEFES Y ENEMIGOS IGUALES PARA TODO EL GRUPO (online y multijugador local; solo ganchos)
// Los enemigos normales ya los manda el líder (6d_sync.js, 6za_social.js). Aquí:
//  a) el aspecto (los gólems y el Lobo Nocturno tienen dos) viaja con cada enemigo: todos ven el mismo;
//  b) los jefes: hasta ahora solo se compartía el daño, y cada uno veía al jefe en un sitio, con otra vida y otros ataques.
//     El líder manda `jf` = [jefe, nivel, x, y, vida ‰, dirección, aspecto, nº de ataque, ataque, reloj de su mecánica, nº y ataque especial] y los demás ponen el suyo
//     ahí, con esa vida y haciendo ese mismo ataque a la vez (cada jugador esquiva el suyo);
//  c) `jk` = [jefe, nº]: al caer para uno, cae para los que peleaban con él;
//  d) mapas con enemigos que no estaban en la lista de mapas compartidos.
// Quien tenga una versión anterior ignora estos campos y sigue como antes.
// ============================================================
for (const id of ['sin_pintar']) SYNC_MAPS.add(id);
// ---------- a) aspecto ----------
const jfLook = m => PX3_DOBLE.has(m.mid) ? (m.atlas && m.atlas.px3 ? 2 : 1) : 0;
function jfSetLook(m, k) { if (!k || !PX3_DOBLE.has(m.mid) || jfLook(m) === k) return; m.atlas = k === 2 ? px3Atlas(m.mid) : mobAtlasFor(m.def.art); if (k === 2) { if (m.atlas.vh) m.hgt = Math.round(m.atlas.vh * (m.scale || 1)); px3Load(m.mid); } m.af = 0; }
hookAfter('syncPresence', (r, o) => { if (!o || !Array.isArray(o.mb) || !o.mb.length) return; let N = null; for (const a of o.mb) if (PX3_DOBLE.has(a[1])) { if (!N) { N = new Map(); for (const m of G.ents) if (m.nid && !m.ghost) N.set(m.nid, m); } const m = N.get(a[0]); if (m) a[9] = jfLook(m); } });
hookAfter('syncMemberRecv', (q, r, pr) => { if (!Array.isArray(pr.mb)) return; for (const a of pr.mb) if (a && a[9]) { const m = GHOSTS.get(a[0]); if (m) jfSetLook(m, a[9]); } });
// ---------- b) jefes ----------
const JF = { R: 720, play: 0, kn: 0, k: null, kT: -99, dead: {} };
const jfOn = m => m && m.boss && !m.duel && !m.ti && !m.arenaMob && m.def && G.map && !G.map.arena;
const jfFresh = m => m.jfT !== undefined && G.t - m.jfT < 1.6;
hookAfter('partyPresence', (r, o) => {
  if (!PARTY.id || !G.map) return; const P = G.P; if (JF.k && G.t - JF.kT < 6) o.jk = JF.k;
  if (!iAmLeader() || P.dead) return; let out = null;
  for (const m of G.ents) { if (m.type !== 'mob' || !jfOn(m) || m.map !== P.map || m.dying || m.state !== 'fight' || dist2(m.x, m.y, P.x, P.y) > JF.R * JF.R) continue;
    (out = out || []).push([m.mid, m.lv, Math.round(m.x), Math.round(m.y), Math.max(1, Math.round(m.hp / m.maxhp * 1000)), DIRS.indexOf(m.dir), jfLook(m), m.jfN | 0, m.jfM || '', Math.round((m.mech || 0) * 10), m.jfP | 0, m.jfQ || '']); if (out.length >= 3) break; }
  if (out) o.jf = out;
});
hookAround('bossMove', (next, m, mv) => {
  if (jfFresh(m) && !JF.play) return;                       // el miembro hace los ataques que manda el líder, no los suyos
  if (jfOn(m) && iAmLeader()) { m.jfN = ((m.jfN | 0) % 9999) + 1; m.jfM = mv; }
  return next(m, mv);
});
for (const f of ['nihilPick', 'lnyPick']) hookAround(f, (next, m, ...a) => { if (m && jfFresh(m) && m.jfQ) return m.jfQ; const q = next(m, ...a); if (m && jfOn(m) && iAmLeader()) { m.jfP = ((m.jfP | 0) % 9999) + 1; m.jfQ = q; } return q; });
hookAfter('partyOnBossHit', (r, m) => { if (m) m.predT = G.t + 1; });
// un golpe muy fuerte del amigo se recortaba al 25 % de la vida del jefe: ahora cuenta entero (si no, la vida «volvería a subir»)
hookBefore('partyRecv', (r, pr) => { const b = pr && pr.bd; JF.cut = 0; if (b && typeof b === 'object' && isFinite(+b.t)) JF.cut = (+b.t) - (r.bdl && r.bdl.b === b.b && r.bdl.f === b.f ? r.bdl.t : 0); });
hookAfter('partyRecv', (q, r, pr) => {
  const P = G.P; if (!P || !PARTY.id || r.pt !== PARTY.id || r.map !== P.map) return;
  if (JF.cut > 0 && iAmLeader()) { const m = G.ents.find(e => e.type === 'mob' && e.boss && e.mid === pr.bd.b && !e.dying && e.map === P.map); if (m && dist(m.x, m.y, P.x, P.y) < 900) { const x = JF.cut - m.maxhp * 0.25; if (x > 0) { m.hp -= x; if (m.hp <= 0) killMob(m); } } }
  if (Array.isArray(pr.jk) && r.jkN !== pr.jk[1]) { r.jkN = pr.jk[1]; { const m = G.ents.find(e => e.type === 'mob' && e.boss && e.mid === pr.jk[0] && !e.dying && e.map === P.map); if (m && jfOn(m) && m.hp < m.maxhp * 0.4 && dist(m.x, m.y, P.x, P.y) < 900) killMob(m); } }
  if (r.id !== PARTY.id || PARTY.id === NET.myId || !Array.isArray(pr.jf) || P.dead) return;
  for (const a of pr.jf.slice(0, 3)) {
    if (!Array.isArray(a) || !BOSSES[a[0]] || !isFinite(+a[2]) || !isFinite(+a[3]) || dist(+a[2], +a[3], P.x, P.y) > JF.R + 200) continue;
    if (G.t - (JF.dead[a[0]] || -99) < 20) continue;        // ya cayó aquí: que el líder termine el suyo
    const m = G.ents.find(e => e.type === 'mob' && e.boss && e.mid === a[0] && !e.dying && !e.remove && (e.map === P.map)); if (!m || !jfOn(m)) continue;
    const nuevo = !jfFresh(m);
    // la mecánica propia (escupir slime, erupción…) sale a la vez; Nihil y Lienya usan además el mismo ataque que eligió el del líder
    if (m.mid === 'nihil' || m.mid === 'lienya') { if (nuevo) m.jfP = a[10] | 0; else if ((a[10] | 0) !== (m.jfP | 0)) { m.jfP = a[10] | 0; m.jfQ = String(a[11] || ''); m.mech = 99; } else m.mech = 0; }
    else if (isFinite(+a[9]) && Math.abs((m.mech || 0) - a[9] / 10) > 0.6 && !(a[9] < 6 && m.mech > 3)) m.mech = a[9] / 10;
    m.jfT = G.t; m.jfx = +a[2]; m.jfy = +a[3]; jfSetLook(m, a[6]);
    if (m.state !== 'fight' && !G.pSafe && dist(m.x, m.y, P.x, P.y) < 520) m.state = 'chase';
    const hp = m.maxhp * clamp(+a[4] || 1, 1, 1000) / 1000; m.hp = m.predT > G.t ? Math.max(1, Math.min(m.hp, hp)) : hp; m._hl = m.hp;   // (el freno a las curas de los jefes no debe deshacer la vida que manda el líder)
    if (nuevo) m.jfN = a[7] | 0; else if ((a[7] | 0) !== (m.jfN | 0)) { m.jfN = a[7] | 0; const mv = String(a[8] || ''); if (m.state === 'fight' && !SCENE && /^[a-z0-9_]{2,24}$/i.test(mv)) { m.busyT = 0; JF.play = 1; try { bossMove(m, mv); m.lastMv = mv; } catch (e) { errOnce('jf', e); } JF.play = 0; } }
  }
});
hookBefore('updateMob', m => { if (m && m.boss && m.jfT !== undefined && !m.dying) { if (jfFresh(m)) { m.mcd = 60; m.farT = 0; m.comboT = 0; } else if (m.mcd > 20) m.mcd = 1.5; } });
hookAfter('updateMob', (r, m, dt) => { if (!m || !m.boss || m.dying || !jfFresh(m)) return; const dx = m.jfx - m.x, dy = m.jfy - m.y, L = Math.hypot(dx, dy); if (L < 3) return;
  if (L > 170) { m.x = m.jfx; m.y = m.jfy; } else { const k = Math.min(1, (dt || 0.016) * (m.dash ? 2 : 7)); m.x += dx * k; m.y += dy * k; } });
// ---------- c) si cae para uno, cae para todos los que peleaban ----------
hookBefore('killMob', m => { if (!m || m.dying || !jfOn(m) || !PARTY.id) return; JF.dead[m.mid] = G.t; JF.k = [m.mid, ++JF.kn]; JF.kT = G.t; });
