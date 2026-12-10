// ================= v7.81: ONLINE QUE OCUPA MENOS PLAZAS (las dos ediciones, solo ganchos) =================
// El plan gratis de Photon admite 20 conexiones a la vez en TODO el juego (mundos y salas privadas juntos); con más, al
// siguiente le sale «servidor lleno» y no se cobra nada. Más mundos no darían más plazas, así que se gastan menos:
//  1. La pantalla de título ya no entra 25 s en la sala 'tb_top' de Photon (lo hacía cada vez que se abría el juego):
//     el top de héroes ya sale de Firebase (v432). Solo si Firebase no está, se usa como antes al abrir el top.
//  2. Con el juego en segundo plano más de 90 s se suelta la conexión; al volver se reconecta solo a la misma sala.
//  3. Conectado sin estar en ninguna sala (mirando la lista de mundos) más de 2 minutos: se desconecta.
hookBefore('hrsTitleSync', function (force) { if (!force || (typeof topOk === 'function' && topOk())) return HOOK_SKIP; });
const PHN81 = { hid: 0, lob: 0 };
document.addEventListener('visibilitychange', () => {
  if (typeof PHN === 'undefined') return; clearTimeout(PHN81.hid);
  if (!document.hidden) return;
  PHN81.hid = setTimeout(() => { if (!document.hidden || !PHN.c || !PHN.room) return; const L = { room: PHN.room, priv: PHN.priv };
    try { phnOff(); } catch (e) { } PHN.manualOff = false; PHN.lost = L; PHN.retry = 0; PHN.msg = ''; }, 90000);
});
// (con la lista de mundos abierta el juego está en pausa y phnTick no corre: se mide con un reloj aparte)
setInterval(() => { try {
  if (typeof PHN === 'undefined' || !PHN.c || PHN.room || PHN.busy || PHN.want || PHN.lost || PHN.st !== 'lobby') { PHN81.lob = 0; return; }
  const t = Date.now(); if (!PHN81.lob) { PHN81.lob = t; return; } if (t - PHN81.lob < 120000) return; PHN81.lob = 0;
  phnOff(); PHN.manualOff = false; PHN.msg = L2('Desconectado para no ocupar plaza en el servidor: vuelve a mirar los mundos cuando quieras entrar.', 'Disconnected so you do not take a server slot: look at the worlds again when you want to join.'); phnRefresh();
} catch (e) { errOnce('phn81 lobby', e); } }, 5000);
