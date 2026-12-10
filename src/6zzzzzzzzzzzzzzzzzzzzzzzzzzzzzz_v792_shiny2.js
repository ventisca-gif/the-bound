'use strict';
// 7.92 · Variante Shiny de la armadura (pedido de Sergio: «que las Shiny tengan un color más brillante o distinto
// que la original, una variante, y que se vea en el online, en el local y en el intercambio; el aura se mantiene»).
// · Cada pieza Shiny equipada se dibuja con su paleta girada de tono (150-239°, fijo por tier: siempre la misma
//   variante para la misma armadura), más viva y más clara, con los ribetes/secundarios pasados a oro brillante.
//   Va en gearTiers como `shv` ('hblf'), así entra en la clave del atlas y viaja en la presencia (online por la red,
//   multijugador local por teléfono/RTC: todo pasa por upsertRemote → cleanGear).
// · El icono de una pieza Shiny (inventario, intercambio) lleva el mismo giro de color con un filtro CSS.
// · Lupa › Sistemas › ✦ Armaduras Shiny y calidades.
const SHV_SL = { head: 'head', body: 'top', legs: 'bot', feet: 'feet' };
function shvHue(t) { return 150 + ((t | 0) * 37) % 90; }
function shvRGB(c, deg) { const a = c >>> 24, r = (c & 255) / 255, g = ((c >>> 8) & 255) / 255, b = ((c >>> 16) & 255) / 255; if (!a) return c;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0, l = (mx + mn) / 2;
  if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; }
  h = (h + deg / 360) % 1; s = Math.min(1, Math.max(0.55, s * 1.3)); l = Math.min(0.84, l * 0.8 + 0.14);
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q, f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 0.5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  return rgbU(Math.round(f(h + 1 / 3) * 255), Math.round(f(h) * 255), Math.round(f(h - 1 / 3) * 255), a); }
// ribete: cada color pasa al oro de su misma luz (mismo largo de paleta)
function shvGold(c) { const a = c >>> 24; if (!a) return c; const l = ((c & 255) * 0.3 + ((c >>> 8) & 255) * 0.59 + ((c >>> 16) & 255) * 0.11) / 255, G_ = GOLD, i = Math.max(0, Math.min(G_.length - 1, Math.round(l * (G_.length - 1) + 0.6)));
  return (G_[i] & 0xffffff) | (a << 24) >>> 0; }
const shvPal = (m, fn) => m && m.length && typeof m[0] === 'number' ? Array.from(m).map(fn) : m;
// 7.93: botón para ver tu armadura Shiny con su color normal (solo el aura); se guarda por personaje y se comparte entre modos
SAVEKEYS.push('shvOff'); if (typeof GM_SHARED !== 'undefined' && !GM_SHARED.includes('shvOff')) GM_SHARED.push('shvOff');
function shvToggle() { const P = G.P; if (!P) return; P.shvOff = P.shvOff ? 0 : 1; calcStats(P); P.atlas = playerAtlas(P); try { netHero(); } catch (e) { } markDirty(true); uiDirty.inv = true;
  toast(P.shvOff ? L2('Color Shiny quitado: tu armadura Shiny se ve con su color normal (el aura sigue).', 'Shiny colour off: your Shiny armour shows its normal colour (the aura stays).') : L2('Color Shiny activado.', 'Shiny colour on.'), 'info'); try { renderPanel(); } catch (e) { } }
hookAfter('gearTiers', (g, P) => { if (!g || !P || !P.equip || P.shvOff) return; let s = ''; for (const sl of ['head', 'body', 'legs', 'feet']) if (a87Is(P.equip[sl])) s += sl[0]; if (s) g.shv = s; });
hookAfter('cleanGear', (o, g) => { if (o && g && typeof g.shv === 'string') { const s = g.shv.replace(/[^hblf]/g, '').slice(0, 4); if (s) o.shv = s; } });
hookAfter('heroLook', (L, cls, app, gear, cos) => { if (!L || !gear || typeof gear.shv !== 'string') return;
  for (const sl of ['head', 'body', 'legs', 'feet']) { if (gear.shv.indexOf(sl[0]) < 0 || !gear[sl]) continue; if (cos && cos[sl] && cos[sl] !== 'base' && typeof COSM !== 'undefined' && COSM[cos[sl]]) continue;
    const f = SHV_SL[sl], v = L[f]; if (!v || typeof v !== 'object') continue; const deg = shvHue(gear[sl]), o = Object.assign({}, v);
    if (o.m) o.m = shvPal(o.m, c => shvRGB(c, deg)); if (o.s) o.s = shvPal(o.s, shvGold); if (o.tr) o.tr = shvPal(o.tr, shvGold);
    // armaduras del Lienzo: su dibujo lee la paleta del tier (lzp), así que se le da la variante aparte
    if (typeof o.k === 'string' && o.k.startsWith('lz_') && typeof LZA !== 'undefined') { const V = LZA[o.t] || LZA[27]; if (V) o.lzv = Object.assign({}, V, { c: shvPal(V.c, c => shvRGB(c, deg)), s: shvPal(V.s, shvGold) }); }
    L[f] = o; } });
// iconos
function shvCss(id) { const I = ITEMS[id]; return `hue-rotate(${shvHue(I && I.tier || 1)}deg) saturate(1.35) brightness(1.15) drop-shadow(0 0 2px #ffb8f0)`; }
function shvIcon(id, html) { return String(html).replace('<i class="ico', `<i style="filter:${shvCss(id)}" class="ico`); }
hookAfter('renderPanel', () => { try { const P = G.P, B = typeof panelTab !== 'undefined' && panelTab === 'inv' ? $('#panel') : null; if (!B || !P) return;
  for (const b of B.querySelectorAll('.slot[data-i]')) { const s = P.inv[+b.dataset.i], ic = b.querySelector('.ico'); if (ic && s && s.ql === 'shiny' && ITEMS[s.id] && ITEMS[s.id].t === 'armor') ic.style.filter = shvCss(s.id); }
  const s = typeof invSel !== 'undefined' && P.inv[invSel], hi = B.querySelector('.ihead .ico'); if (hi && s && s.ql === 'shiny' && ITEMS[s.id] && ITEMS[s.id].t === 'armor') hi.style.filter = shvCss(s.id);
  if (s && s.ql === 'shiny' && ITEMS[s.id] && ITEMS[s.id].t === 'armor') { const h = B.querySelector('.ihead small'); if (h && !h.querySelector('.shvb')) { h.insertAdjacentHTML('beforeend', `<br><button class="btn sm shvb" style="margin-top:.3em">🎨 ${P.shvOff ? L2('Color Shiny: quitado (solo aura) · Activar', 'Shiny colour: off (aura only) · Turn on') : L2('Color Shiny: activado · Quitar color', 'Shiny colour: on · Turn off')}</button>`); h.querySelector('.shvb').onclick = ev => { ev.stopPropagation(); shvToggle(); }; } } } catch (e) { } });
// Lupa › Sistemas
if (typeof GSIS !== 'undefined') GSIS.unshift(['shiny_q', '✦ ' + L2('Armaduras Shiny y calidades', 'Shiny armour and qualities'), () => [
  L2('Cada armadura que consigues (cabeza, cuerpo, piernas y pies) sale con una calidad: Mala (12 %, −5 %), Normal (76 %), Buena (10 %), Excelente (1 %) o Shiny (1 %). La calidad sube su defensa y su vida.', 'Every armour you get (head, body, legs and feet) rolls a quality: Poor (12%, −5%), Normal (76%), Good (10%), Excellent (1%) or Shiny (1%). Quality raises its defence and HP.'),
  L2('Shiny da hasta +25 %, pero nunca pasa a la armadura siguiente de su ranura; Excelente y Buena se recortan igual, así la Shiny siempre es la mejor. El detalle del inventario dice el % real.', 'Shiny gives up to +25%, but never goes above the next armour of its slot; Excellent and Good are trimmed the same way, so Shiny is always the best. The inventory detail shows the real %.'),
  L2('Pasiva Resplandor por cada pieza Shiny equipada: +2,5 % de daño y −2,5 % de daño recibido contra monstruos; en PvP −0,75 %.', 'Radiance passive for each Shiny piece equipped: +2.5% damage and −2.5% damage taken against monsters; −0.75% in PvP.'),
  L2('Variante Shiny: la pieza se ve con otro color, más vivo, y ribetes dorados (siempre la misma variante para la misma armadura). Su icono también cambia de color.', 'Shiny variant: the piece looks a different, brighter colour with golden trim (always the same variant for the same armour). Its icon changes colour too.'),
  L2('Si no te gusta el color nuevo, en el detalle de la pieza Shiny (inventario) pulsa «🎨 Color Shiny» para verla con su color normal; el aura sigue y los demás también la ven así.', 'If you don\'t like the new colour, tap «🎨 Shiny colour» in the Shiny piece details (inventory) to show its normal colour; the aura stays and others see it that way too.'),
  L2('Aura Shiny: cada pieza brilla con el color de su armadura en su zona del cuerpo; las armaduras de nivel 60, 200 y 450 tienen auras mejores (chispas, halo más grande, corona de luz).', 'Shiny aura: each piece glows with its armour\'s colour on its part of the body; level 60, 200 and 450 armour has better auras (sparkles, bigger halo, crown of light).'),
  L2('La variante y el aura se ven en el online y en el multijugador local. Las armaduras con calidad guardan la fecha en que las conseguiste, y el intercambio muestra calidad, defensa, vida y fecha (que se conserva al pasar de mano).', 'The variant and the aura are visible online and in local multiplayer. Armour with a quality stores the date you got it, and trades show quality, defence, HP and date (kept when it changes hands).')
]]);
