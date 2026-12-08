// ================= v7.56: PULIDO PARA EL LANZAMIENTO =================
// Primeros minutos más claros: las misiones salen primero en los diálogos y el rastreador de misiones se lee sobre cualquier fondo.

// ---------- diálogos: misiones (! y ?) arriba, en su orden; el resto igual ----------
hookBefore('setOpts', opts => { if (!Array.isArray(opts) || opts.length < 2) return; const q = [], r = []; for (const o of opts) (o && /\bquest\b/.test(o.cls || '') ? q : r).push(o); if (!q.length || opts.slice(0, q.length).every(o => q.includes(o))) return; opts.length = 0; opts.push(...q, ...r); });

// ---------- estilos ----------
{ const st = document.createElement('style'); st.textContent = `
#tracker b,#tracker small,#tracker .ex{text-shadow:0 1px 0 #000,1px 0 0 #000,-1px 0 0 #000,0 -1px 0 #000,0 0 4px #000!important}
`; document.head.appendChild(st); }

// ---------- rendimiento ----------
// 1) El modo optimizado automático saltaba solo por debajo de ~22 imágenes/s. En la plaza de Albor llena un móvil
//    modesto va a ~25 y se queda así. Ahora salta si el juego va por debajo de ~28 imágenes/s durante 10 s seguidos
//    (mismo aviso; se puede quitar en Ajustes y entonces no vuelve a encenderse solo).
const LAG5 = { last: 0, ema: 16, t: 0 };
hookBefore('loop', ts => { try {
  const d = LAG5.last ? ts - LAG5.last : 0; LAG5.last = ts;
  if (!d || d > 250 || OPT.on || OPT.manual || document.hidden || (typeof titleMode !== 'undefined' && titleMode) || optFpsCap(ts) || ts - OPT.bootT < 20000) { LAG5.t = 0; return; }
  LAG5.ema = LAG5.ema * 0.95 + d * 0.05; LAG5.t = LAG5.ema > 36 ? LAG5.t + d : 0;
  if (LAG5.t > 10000) { LAG5.t = 0; optApply(true, true); toast(L2('Se activó el modo optimizado porque el juego iba lento. Puedes quitarlo en Ajustes.', 'Optimized mode turned on because the game was lagging. You can turn it off in Settings.'), 'info', 6); }
} catch (e) { } });
// 2) Las pestañas del rastreador miraban el estilo calculado de la fila 10 veces por segundo (fuerza a recalcular la
//    página). Basta con 2 veces por segundo.
{ const i = V33_TICKS.findIndex(f => /let bar = \$\('#trTabs'\)/.test(String(f))); if (i >= 0) { const f = V33_TICKS[i]; let t = 0; V33_TICKS[i] = () => { const n = performance.now(); if (n - t < 500) return; t = n; f(); }; } }

// ---------- confirmar dentro del juego ----------
// El juego corre dentro de un marco (srcdoc) y en la app los cuadros confirm() del navegador no salen: devolvían «no»
// sin preguntar, así que expulsar, ceder el jefe, dejar el gremio o salir de la Torre Infinita no hacían nada.
function askYes(text, yes, no) { xMsg('❔ ' + L2('Confirmar', 'Confirm'), esc(text), [[L2('Sí', 'Yes'), () => { try { yes && yes(); } catch (e) { errOnce('askYes', e); } }], [L2('No', 'No'), () => { try { no && no(); } catch (e) { } }]]); }
