// ================= 7.71 RENDIMIENTO A FONDO (pedido de Sergio: «sigue bajando los fps en gama media») =================
// Medido con el perfilador de CPU a ×4 en Albor y Arxar:
// - El HUD reescribía el DOM sin cambiar nada (#bCor y #soroHud ocultos ~120 veces por segundo, #acts, #bTec, #bPos…):
//   cada escritura obliga al navegador a recalcular estilos. Ahora una escritura que no cambia nada no se hace
//   (`hidden`, `textContent` de un solo texto, `className`, `title` y classList add/remove/toggle). Es exactamente equivalente.
// - Despachador de ganchos sin cierres ni copias por llamada (00h_hooks.js) y textos del mundo en caché (drawTxt).
// - Calidad automática por niveles (7.70 + modo ligero): dibujos HD de aldeas fuera → modo ligero (sin hierba al
//   viento, sin clima dibujado, menos gente lejos) → modo optimizado. Un solo detector: el antiguo de la 4.14
//   (6zyi_optimo.js) ya no actúa por su cuenta; lo manda la casilla «Calidad automática».
{ const g = (P, k, same) => { const d = Object.getOwnPropertyDescriptor(P, k); if (!d || !d.set || !d.get) return;
    Object.defineProperty(P, k, { configurable: true, enumerable: d.enumerable, get: d.get, set(v) { try { if (same.call(this, d.get.call(this), v)) return; } catch (e) { } d.set.call(this, v); } }); };
  g(HTMLElement.prototype, 'hidden', (o, v) => o === !!v);
  g(HTMLElement.prototype, 'title', (o, v) => o === String(v));
  g(Element.prototype, 'className', (o, v) => o === String(v));
  // solo si dentro hay un único texto (o nada): así nunca se salta un cambio de estructura
  g(Node.prototype, 'textContent', function (o, v) { const f = this.firstChild; if (this.nodeType !== 1 || (f && (f !== this.lastChild || f.nodeType !== 3))) return false; return o === (v == null ? '' : String(v)); });
  const T = DOMTokenList.prototype, tg = T.toggle, ad = T.add, rm = T.remove;
  T.toggle = function (t, f) { if (f !== undefined && this.contains(t) === !!f) return !!f; return f === undefined ? tg.call(this, t) : tg.call(this, t, f); };
  T.add = function () { for (let i = 0; i < arguments.length; i++) if (!this.contains(arguments[i])) return ad.apply(this, arguments); };
  T.remove = function () { for (let i = 0; i < arguments.length; i++) if (this.contains(arguments[i])) return rm.apply(this, arguments); }; }

// ---------- modo ligero (nivel 2 de la calidad automática; también a mano en Ajustes) ----------
A7.lite = a7Get('lite', '0') === '1';
function a7Lite(on) { A7.lite = !!on; a7Set('lite', on ? '1' : '0'); }
hookAfter('v718Opt', r => r || A7.lite);
hookBefore('drawWeather', () => { if (A7.lite) return HOOK_SKIP; });
hookAfter('v74Dens', d => A7.lite && typeof d === 'number' ? d * 0.6 : d);
// el detector antiguo (lag > 45 ms durante 8 s → modo optimizado) ya no decide solo: lo hace a7Auto si la casilla está puesta
OPT.manual = true;

// ---------- hierba al viento (7.18) más barata: mismo dibujo, sin crear un texto de color por cada brizna en cada fotograma ----------
hookBefore('v718DrawGrass', (M, cx, cy) => { const k = V718.wind; if (k < 0.22 || !M || !M._v718g || v718Opt()) return HOOK_SKIP;
  const c0 = Math.floor(cx / 128), c1 = Math.floor((cx + VW) / 128), r0 = Math.floor(cy / 128), r1 = Math.floor((cy + VH) / 128), w = G.t * (3 + k * 3), a = k * 1.4, b = V718.wdir * k; let last = null;
  for (let ry = r0; ry <= r1; ry++) for (let rx = c0; rx <= c1; rx++) { const tips = M._v718g.get(rx + ',' + ry); if (!tips) continue;
    let cs = tips._cs; if (!cs) { cs = tips._cs = []; for (let i = 0; i < tips.length; i += 6) cs.push(`rgb(${tips[i + 2]},${tips[i + 3]},${tips[i + 4]})`); }
    for (let i = 0, j = 0; i < tips.length; i += 6, j++) { const X = tips[i], Y = tips[i + 1], sx = X - cx, sy = Y - cy; if (sx < -4 || sy < 0 || sx > VW + 4 || sy > VH) continue;
      const dx = Math.round(Math.sin(w + X * 0.09 + Y * 0.05) * a + b * (1.2 - tips[i + 5] * 0.25)); if (!dx) continue;
      const c = cs[j]; if (c !== last) { ctx.fillStyle = c; last = c; } ctx.fillRect(sx + dx, sy, 1, 1); } }
  return HOOK_SKIP; });

// 7.72: el modo optimizado ya no frena a 30 FPS (con la calidad automática dejaba a los celulares de gama media clavados en 30); es una casilla aparte
A7.cap30 = a7Get('cap30', '0') === '1';
hookAfter('optFpsCap', r => r === 30 && !A7.cap30 ? 0 : r === 0 && A7.cap30 && G.P ? 30 : undefined);
// 7.73: el HD de aldeas que apagó la calidad automática de la 7.70/7.71 vuelve a encenderse una vez (Sergio: «el HD no causa lag, mantenlo»)
if (a7Get('hdart773', '') !== '1') { a7Set('hdart773', '1'); if (a7Get('hdart', '1') === '0') { a7Set('hdart', '1'); A8.off = false; } }
