// ================= v7.83: MÁS PLAZAS LIBRES EN EL ONLINE (las dos ediciones, solo ganchos) =================
// Plan gratis de Photon: 20 conectados a la vez en todo el juego. Para que se llene menos y molestar menos cuando se llena:
//  1. Inactivo en un mundo online (sin tocar la pantalla ni moverse) 5 minutos (10 en sala privada): aviso a los 30 s y se
//     suelta la plaza. Al volver a tocar o moverse, vuelve solo a la misma sala.
//  2. «Servidor lleno»: mensaje claro (el juego sigue sin conexión) y reintento solo cada minuto, hasta 30 veces, de lo
//     último que se quiso hacer (entrar a un mundo, a una sala con código, volver a la sala o ver los mundos).
const PHN83 = { act: Date.now(), x: 0, y: 0, warn: 0, afk: null, last: null, full: null };
const PHN83_FULL = 'El servidor está lleno: el plan gratis permite 20 jugadores conectados a la vez.';
['pointerdown', 'keydown', 'touchstart'].forEach(ev => document.addEventListener(ev, () => phn83Active(), { passive: true, capture: true }));
function phn83Active() {
  PHN83.act = Date.now(); PHN83.warn = 0;
  const L = PHN83.afk; if (!L || document.hidden || typeof PHN === 'undefined') return;
  PHN83.afk = null; if (PHN.c || !G.P || titleMode) return;
  PHN83.last = ['r', L]; PHN.lost = L; PHN.retry = 0; PHN.manualOff = false; PHN.msg = '';
  toast('🌐 ' + L2('Volviendo al online…', 'Rejoining online…'), 'info', 3); try { phnConnect(); } catch (e) { }
}
// lo último que el jugador quiso hacer (para reintentarlo si está lleno)
hookBefore('phnJoinWorld', i => { PHN83.last = ['w', i]; PHN83.afk = null; });
hookBefore('phnJoinCode', raw => { PHN83.last = ['c', raw]; PHN83.afk = null; });
hookBefore('phnOff', () => { const e = window.event; if (e && (e.type === 'click' || e.type === 'pointerup')) { PHN83.full = null; PHN83.afk = null; } });   // «Desconectar» del jugador: deja de reintentar
hookBefore('phnRefresh', () => { try {
  if (PHN.msg !== PHN83_FULL) return;
  const F = PHN83.full; const n = F ? F.n + 1 : 1;
  if (n > 30) { PHN83.full = null; PHN.msg = L2('El online sigue lleno. Puedes seguir jugando sin conexión y volver a intentarlo más tarde.', 'Online is still full. You can keep playing offline and try again later.'); return; }
  PHN83.full = { n, at: Date.now() + 60000, act: PHN83.last || (PHN.lost ? ['r', PHN.lost] : ['l']) };
  PHN.lost = null; PHN.msg = L2('El online está lleno ahora mismo (plan gratis: 20 jugadores a la vez). Puedes seguir jugando sin conexión: el juego lo vuelve a intentar solo cada minuto.', 'Online is full right now (free plan: 20 players at a time). You can keep playing offline: the game tries again by itself every minute.') + ` (${n}/30)`;
  if (n === 1) toast('🌐 ' + L2('Online lleno: se reintenta solo cada minuto.', 'Online full: retrying by itself every minute.'), 'warn', 4);
} catch (e) { errOnce('phn83 full', e); } });
hookAfter('phnJoined', () => { if (PHN83.full) { PHN83.full = null; toast('🌐 ' + L2('¡Hubo sitio! Ya estás online.', 'A slot opened! You are online now.'), 'quest', 4); } PHN83.act = Date.now(); });
setInterval(() => { try {
  if (typeof PHN === 'undefined' || !G.P || titleMode) return; const now = Date.now();
  // reintento cuando estaba lleno
  const F = PHN83.full;
  if (F && !document.hidden && now >= F.at && (!PHN.c || PHN.st === 'lobby') && !PHN.room && !PHN.busy) {
    F.at = now + 60000; const a = F.act;
    if (a[0] === 'w') phnJoinWorld(a[1]); else if (a[0] === 'c') phnJoinCode(a[1]);
    else if (a[0] === 'r') { PHN.lost = a[1]; PHN.retry = 0; PHN.manualOff = false; phnConnect(); } else phnConnect();
    PHN83.last = a;
  }
  if (F && phnIn()) PHN83.full = null;
  // inactividad dentro de una sala
  if (!phnIn()) { PHN83.warn = 0; return; }
  const P = G.P; if (Math.abs(P.x - PHN83.x) > 2 || Math.abs(P.y - PHN83.y) > 2) { PHN83.x = P.x; PHN83.y = P.y; PHN83.act = now; PHN83.warn = 0; }
  const lim = (PHN.priv ? 600 : 300) * 1000, idle = now - PHN83.act;
  if (idle > lim - 30000 && !PHN83.warn) { PHN83.warn = 1; toast('💤 ' + L2('Llevas un rato sin moverte: en 30 s saldrás del online para dejar sitio. Toca la pantalla para seguir.', 'You have been idle for a while: in 30 s you will leave online to free a slot. Tap the screen to stay.'), 'warn', 6); }
  if (idle > lim) {
    const L = { room: PHN.room, priv: PHN.priv }; phnOff(); PHN.manualOff = false; PHN83.afk = L; PHN83.warn = 0;
    PHN.msg = L2('Saliste del online por estar inactivo, para dejar sitio a otros. Toca la pantalla o muévete y vuelves solo.', 'You left online for being idle, to free a slot for others. Tap the screen or move and you rejoin by yourself.');
    toast('💤 ' + L2('Fuera del online por inactividad. Toca para volver.', 'Out of online for being idle. Tap to come back.'), 'info', 6); phnRefresh();
  }
} catch (e) { errOnce('phn83 tick', e); } }, 5000);
