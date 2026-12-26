// ============================================================
// 8.46 · SIEMPRE NÍTIDO. Sergio (con captura de una forma del Transmutador): «quiero que dibuje su HD siempre aunque esté apagado».
// Con «Gráficos HD» apagado la pantalla se dibujaba a la mitad (HDS = 1) y todo lo dibujado a 2x (formas, enemigos, la ciudad) perdía
// uno de cada dos puntos. Ahora el lienzo va siempre a 2x (nitEsc, 50_engine.js) y ese ajuste solo quita el detalle caro.
// Red de seguridad: si con el HD apagado un teléfono baja de 24 FPS durante 12 s, vuelve a la pantalla a 1x tres días.
// ============================================================
const NIT_T = { low: 0 };
if (Date.now() - (+a7Get('nitno', '0') || 0) < 3 * 864e5) { NIT.on = false; try { resize(); } catch (e) { } }
hookAfter('a7Auto', (_, v) => { if (!NIT.on || HDS > 1) { NIT_T.low = 0; return; } if (!G.P || G.paused || document.hidden || (typeof titleMode !== 'undefined' && titleMode) || performance.now() - OPT.bootT < 20000 || performance.now() - OPT.lastIn > 80000) return;
  NIT_T.low = v < 24 ? NIT_T.low + 1 : Math.max(0, NIT_T.low - 2); if (NIT_T.low < 12) return; NIT.on = false; a7Set('nitno', String(Date.now())); resize(); });
// quitar el modo optimizado después de recargar no devolvía el HD: lo que había se guardaba solo en memoria
hookAround('optApply', (next, on, auto) => { const p = OPT.prev, hd = HDS > 1; if (on && hd) a7Set('opthd', '1'); const r = next(on, auto); if (!on) { if (!p && a7Get('opthd', '0') === '1' && HDS < 2) setHD(true); a7Set('opthd', '0'); } return r; });
