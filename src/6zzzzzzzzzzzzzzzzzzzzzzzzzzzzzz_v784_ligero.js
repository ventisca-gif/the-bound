// ================= v7.84: ONLINE CON MENSAJES LIGEROS (las dos ediciones, solo ganchos, solo Photon) =================
// Cada jugador mandaba su presencia entera (~0,8-1,5 KB: aspecto, equipo, rangos, todo lo de cada sistema) 5 veces por
// segundo. Ahora, por internet (Photon), se manda entera solo cada 5 s, al entrar alguien en la sala o si cambia mucho
// (mensaje «base», _f = número de base) y entre medias solo lo que cambió respecto a esa base (_d = número de la base,
// _r = claves quitadas): casi siempre id, x, y, dirección y animación (~60-100 B). Quien recibe junta el cambio con la
// última base de ese jugador y el juego ve exactamente el mismo objeto que antes. Si no tiene esa base (acaba de entrar,
// o se perdió), ignora los cambios hasta la siguiente base (≤ 5 s). Las bases siempre van a toda la sala, no solo al grupo
// del mapa. Mismo número de mensajes, ~6-8 veces menos datos. Solo se mandan cambios si todos los de la sala tienen esta
// versión (lt84 en la base); con alguien de una versión vieja se sigue mandando todo como antes. WiFi local no cambia.
const LT84 = { base: null, bj: null, seq: 0, bt: -99, n: 0, force: 1, rx: new Map(), sent: 0, full: 0 };
function lt84AllNew() { for (const r of G.remote.values()) if (r.phn && !r.lt84) return false; return true; }
hookBefore('phnFlush', function () { try {
  if (!phnIn() || !PHN.out || G.t - PHN.lastSend < PHN_RATE) return;
  const o = PHN.out; if (o._f || o._d) return;   // ya preparado
  let n = 0; try { n = PHN.c.myRoomActorCount ? PHN.c.myRoomActorCount() | 0 : 0; } catch (e) { }
  if (n > LT84.n) LT84.force = 1; LT84.n = n;   // alguien entró: que reciba una base enseguida
  const J = {}; for (const k in o) J[k] = JSON.stringify(o[k]);
  let full = LT84.force || !LT84.base || performance.now() - LT84.bt > 5000 || !lt84AllNew(), d = null;
  if (!full) {
    d = { id: o.id, _d: LT84.seq }; let sz = 0, tot = 0; const B = LT84.bj, rm = [];
    for (const k in J) { tot += J[k].length + k.length; if (k !== 'id' && J[k] !== B[k]) { d[k] = o[k]; sz += J[k].length + k.length; } }
    for (const k in B) if (!(k in J)) rm.push(k); if (rm.length) d._r = rm;
    if (sz > tot * 0.6) full = true;   // cambió casi todo: mejor una base nueva
  }
  if (full) {
    LT84.seq = LT84.seq % 999999 + 1; LT84.base = o; LT84.bj = J; LT84.bt = performance.now(); LT84.force = 0;
    PHN.out = Object.assign({}, o, { _f: LT84.seq, lt84: 1 }); PHN.lastAll = -99; LT84.full++;   // la base va a toda la sala
  } else PHN.out = d;
  LT84.sent++;
} catch (e) { errOnce('lt84 send', e); } });
hookAround('phnRecv', function (next, code, content, actorNr) {
  if (code !== 1 || typeof content !== 'string' || (content.indexOf('"_d":') < 0 && content.indexOf('"_f":') < 0)) return next(code, content, actorNr);
  let p; try { p = JSON.parse(content); } catch (e) { return; } if (!p || typeof p !== 'object' || Array.isArray(p)) return;
  const an = actorNr | 0;
  if (p._f) { LT84.rx.set(an, { s: p._f, o: p }); return next(code, content, actorNr); }
  const c = LT84.rx.get(an); if (!c || c.s !== p._d) return;   // sin su base: esperar a la siguiente
  const m = Object.assign({}, c.o, p); delete m._d; delete m._r; if (Array.isArray(p._r)) for (const k of p._r) if (typeof k === 'string' && k !== 'id') delete m[k];
  return next(code, JSON.stringify(m), actorNr);
});
hookAfter('phnLeftRoom', () => { LT84.rx.clear(); LT84.base = null; LT84.bj = null; LT84.force = 1; LT84.n = 0; });
hookAfter('phnJoined', () => { LT84.force = 1; });
V6_RECVS.push((r, pr) => { r.lt84 = !!pr.lt84; });
