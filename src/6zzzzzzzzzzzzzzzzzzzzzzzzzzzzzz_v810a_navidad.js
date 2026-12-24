// ============================================================
// 8.10 · EVENTO DE NAVIDAD: «La Navidad del Polo Norte» (base: fechas, estado, objetos, regalos, iconos HD)
// Pedido de Sergio (23 dic 2026): portal navideño al Polo Norte (fábrica de Santa, trineos, duendes trabajando), cinemática
// en pleno juego con Papá Noel, historia y misiones de regalos, Krampus, minijuegos y bolas de nieve, ropa navideña
// intercambiable que no se repite, habilidades de temporada intercambiables (se activan y salen en Habilidades), árbol
// en Albor y Navidad en los países con panetón. Fuera del lore principal (no lo toca). Todo dura hasta el 31 de enero
// con la FECHA REAL del teléfono (no la hora del juego). Para cualquier nivel: lo que pega se adapta a tu nivel.
// Archivos: a (esto), b (arte y mapas del Polo Norte), c (Papá Noel, duendes, cinemática, misiones), d (Krampus),
// e (ropa), f (habilidades de temporada), g (bolas de nieve y minijuegos), h (Albor y ciudades).
// ============================================================
// --- fechas (reales): del 15 de diciembre al 31 de enero ---
const XM_END_DAY = 31;   // 8.19: Sergio alargó el evento hasta el 31 de enero (antes 20)
function xmOn() { try { if (localStorage['thebound.xmtest'] === '1') return true; if (localStorage['thebound.xmtest'] === '0') return false; } catch (e) { }
  const d = new Date(), m = d.getMonth(), day = d.getDate(); return (m === 11 && day >= 15) || (m === 0 && day <= XM_END_DAY); }
// el evento también se apaga en Supervivencia (no hay mundo normal)
const xmLive = () => xmOn() && !(typeof svOn === 'function' && svOn());
const xmToday = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
// --- estado del jugador (P.xm) ---
function xmS() { const P = G.P; const S = P.xm && typeof P.xm === 'object' ? P.xm : (P.xm = {}); S.st = S.st | 0; S.got = S.got || {}; S.sk = S.sk || {}; S.elf = S.elf || {}; S.rn = S.rn || {}; S.best = S.best || {}; S.dl = S.dl || {}; return S; }
SAVEKEYS.push('xm');
// --- textos cortos ---
const XMT = { name: () => L2('Navidad en el Polo Norte', 'Christmas at the North Pole'), santa: () => L2('Papá Noel', 'Santa Claus'), polo: () => L2('Polo Norte', 'North Pole') };
// --- objetos: cascabel (moneda del evento), regalo, panetón y chocolate ---
it('xm_cascabel', { n: L2('Cascabel dorado', 'Golden bell'), t: 'mat', stack: true, price: 5, rar: 3, icon: ['xmi', 'bell'], d: L2('Moneda de la Navidad. Se gana en los minijuegos y las misiones del Polo Norte y se cambia en el puesto de la Señora Noel.', 'Christmas currency. Earn it in the North Pole minigames and quests and trade it at Mrs. Claus\'s stall.') });
it('xm_regalo', { n: L2('Regalo de Navidad', 'Christmas gift'), t: 'cons', stack: true, price: 50, rar: 4, icon: ['xmi', 'gift'], xmGift: 1, d: L2('Ábrelo: 18 % una prenda navideña que te falte, 5 % un arma secundaria navideña; si no, Carbón. Las habilidades navideñas solo las suelta Krampus.', 'Open it: 18% a Christmas outfit piece you lack, 5% a Christmas secondary weapon; otherwise Coal. Christmas skills only drop from Krampus.') });
it('xm_chocolate', { n: L2('Chocolate caliente', 'Hot chocolate'), t: 'cons', stack: true, heal: 900, price: 40, rar: 2, icon: ['xmi', 'choco'], d: L2('Taza de chocolate con nubes. Cura y quita el frío.', 'A mug of hot chocolate with marshmallows. Heals and keeps you warm.') });
it('xm_galleta', { n: L2('Galleta de jengibre', 'Gingerbread cookie'), t: 'cons', stack: true, heal: 600, price: 30, rar: 2, icon: ['xmi', 'cookie'], d: L2('Recién horneada en la cocina de los duendes.', 'Freshly baked in the elves\' kitchen.') });
// --- objetos únicos e intercambiables (ropa y habilidades): cada uno es un objeto distinto, en el inventario, ---
// --- que se intercambia como cualquier otro; al usarlo se activa (va al armario o a tus habilidades) y deja de ser intercambiable ---
const XM_UNI = [];   // ids de todos los objetos únicos (los rellenan los archivos e y f)
function xmUni(id, o) { it(id, Object.assign({ t: 'cons', price: 1500, rar: 5 }, o)); ITEMS[id].xmUni = 1; XM_UNI.push(id); }
// ¿ya lo tienes? (en el inventario, en el baúl, activado en el armario o en tus habilidades)
function xmHas(id) { const P = G.P, I = ITEMS[id]; if (!I) return true; if ((P.inv || []).some(s => s && s.id === id)) return true;
  try { if (P.bank && (P.bank.items || P.bank).some && (P.bank.items || P.bank).some(s => s && s.id === id)) return true; } catch (e) { }
  if (I.xcos && [].concat(I.xcos).every(c => (P.wardrobe || []).includes(c))) return true; if (I.xsk && xmS().sk[I.xsk]) return true; return false; }
// --- abrir un regalo: nunca repite; si ya lo tienes todo, oro y dulces ---
function xmOpenGift() { const P = G.P, miss = XM_UNI.filter(id => !xmHas(id)); let txt;
  // 8.15 (Sergio: «baja probabilidad, si no sale nada carbón, y sin habilidades navideñas»): 18 % prenda, 5 % arma secundaria, si no Carbón
  const outfits = miss.filter(id => !ITEMS[id].xsk), R = Math.random();
  if (R < 0.18 && outfits.length) { const id = outfits[(Math.random() * outfits.length) | 0]; giveItem(id, 1, true); txt = ITEMS[id].n + ' (18 %)'; }
  else if (R < 0.23) { const id = Math.random() < 0.5 ? 'xm_sec_lanza' : 'xm_sec_canon'; giveItem(id, 1, true); txt = '🗡 ' + ((ITEMS[id] || {}).n || id) + ' (5 %)'; }
  else { giveItem('xm_carbon', 1); txt = '🪨 ' + L2('Carbón... ¡otra vez será!', 'Coal... better luck next time!'); }
  burst(P.x, P.y - 20, 26, { sp: 80, up: 70, g: 80, life: 1.1, c: ['#ff3a4a', '#ffd23a', '#3ad06a', '#ffffff', '#5ab0ff'] }); sfx('level');
  banner('🎁 ' + L2('¡Regalo abierto!', 'Gift opened!'), txt); uiDirty.inv = true; markDirty(true); return txt; }
hookBefore('useItem', (idx) => { const P = G.P, s = P && P.inv[idx], I = s && ITEMS[s.id]; if (!I) return;
  if (I.xmGift) { if (P.inv.length >= INV_MAX && (s.q || 1) > 1) { toast(L2('Haz sitio en el inventario para abrir el regalo.', 'Make room in your inventory to open the gift.'), 'warn'); return HOOK_SKIP; } if (s.q > 1) s.q--; else P.inv.splice(idx, 1); xmOpenGift(); if (typeof renderPanel === 'function' && !$('#panel').hidden) renderPanel(); return HOOK_SKIP; }
  if (I.xcos) { P.inv.splice(idx, 1); let nw = 0; for (const c of [].concat(I.xcos)) if (giveCosmetic(c, true)) nw++; if (!nw) { P.gold += 300; toast(L2('Ya la tenías en el armario: +300 oro', 'You already had it in your wardrobe: +300 gold'), 'loot'); } else banner('👗 ' + I.n, L2('Ya está en tu armario (Estilo › Armario). Ya no se puede intercambiar.', 'It is now in your wardrobe (Style › Wardrobe). It can no longer be traded.')); uiDirty.inv = true; markDirty(true); if (!$('#panel').hidden) renderPanel(); return HOOK_SKIP; }
  if (I.xsk) { P.inv.splice(idx, 1); xmS().sk[I.xsk] = 1; if (typeof xmSkLearn === 'function') xmSkLearn(I.xsk); banner('✨ ' + I.n, L2('Activada: ya está en Habilidades › De temporada. Ya no se puede intercambiar.', 'Activated: it is now in Skills › Seasonal. It can no longer be traded.')); uiDirty.inv = true; markDirty(true); if (!$('#panel').hidden) renderPanel(); return HOOK_SKIP; }
});
// --- detalle del objeto en el inventario ---
hookAfter('itemUses', (r, id) => { const I = ITEMS[id]; if (!I || !(I.xmUni || I.xmGift)) return; const out = Array.isArray(r) ? r.slice() : [];
  if (I.xcos) out.unshift('👗 ' + L2('Único e intercambiable. Úsalo para guardarlo en tu armario (entonces ya no se intercambia).', 'Unique and tradeable. Use it to store it in your wardrobe (then it can no longer be traded).'));
  if (I.xsk) out.unshift('✨ ' + L2('Único e intercambiable. Úsalo para activarla: sale en Habilidades › De temporada (entonces ya no se intercambia).', 'Unique and tradeable. Use it to activate it: it appears in Skills › Seasonal (then it can no longer be traded).'));
  return out; });

// ============================================================
// ICONOS HD de los objetos navideños (64 px, dibujados una vez en ratos libres; 16 px para el lienzo)
// ============================================================
const XMI = { c: {}, url: {}, q: [], run: false };
// lienzo HD: w×h lógicos a 2×; r() rellena en píxeles HD; el() elipse; poly() polígono; luego contorno
function xmArt(w, h, fn, ol) { const c = mkCanvas(w * 2, h * 2), g = c.getContext('2d');
  const r = (x, y, ww, hh, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(ww), Math.round(hh)); };
  const el = (cx, cy, rx, ry, col) => { g.fillStyle = col; for (let y = -ry; y <= ry; y++) { const k = Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry))), hw = Math.round(rx * k); g.fillRect(Math.round(cx - hw), Math.round(cy + y), hw * 2, 1); } };
  const poly = (pts, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(pts[0], pts[0 + 1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); g.fill(); };
  const ln = (x0, y0, x1, y1, col, wd) => { g.strokeStyle = col; g.lineWidth = wd || 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  g.imageSmoothingEnabled = false; fn(g, r, el, poly, ln); if (ol !== false && typeof r7Outline === 'function') r7Outline(c, ol || '#1c1014'); return c; }
// estrellita brillante
function xmSpark(r, x, y, s, col) { r(x - s, y, s * 2 + 1, 1, col); r(x, y - s, 1, s * 2 + 1, col); r(x - 1, y - 1, 3, 3, col); }
const XMI_ART = {
  bell: (g, r, el, poly, ln) => { el(32, 34, 17, 18, '#a8720e'); el(31, 32, 15, 16, '#e0a820'); el(28, 28, 9, 9, '#ffd25a'); el(25, 24, 4, 4, '#fff2b0'); r(14, 38, 36, 6, '#a8720e'); r(16, 37, 32, 4, '#f0b830'); el(32, 48, 5, 4, '#5a3a08'); el(32, 47, 3, 2, '#2a1a06');
    r(28, 10, 8, 8, '#a8720e'); r(30, 12, 4, 4, '#3a2408'); poly([32, 16, 20, 6, 24, 18], '#c81e2a'); poly([32, 16, 44, 6, 40, 18], '#e0303c'); el(32, 16, 4, 3, '#a01420'); xmSpark(r, 48, 20, 3, '#fffbe0'); },
  gift: (g, r, el, poly, ln) => { r(10, 26, 44, 30, '#9a1420'); r(12, 26, 40, 28, '#d8283a'); r(12, 26, 40, 5, '#ff5a64'); for (let i = 0; i < 6; i++) r(14 + i * 7, 33 + (i % 2) * 8, 3, 3, '#ffd0d4');
    r(6, 18, 52, 11, '#9a1420'); r(8, 18, 48, 9, '#e8364a'); r(8, 18, 48, 3, '#ff7a84'); r(28, 18, 8, 38, '#c08a10'); r(29, 18, 6, 38, '#ffd23a'); r(30, 18, 2, 38, '#fff0a0');
    el(23, 13, 8, 6, '#c08a10'); el(23, 13, 6, 4, '#ffd23a'); el(23, 13, 3, 2, '#9a1420'); el(41, 13, 8, 6, '#c08a10'); el(41, 13, 6, 4, '#ffd23a'); el(41, 13, 3, 2, '#9a1420'); r(29, 11, 6, 7, '#e0a820'); xmSpark(r, 52, 10, 3, '#ffffff'); },
  choco: (g, r, el, poly, ln) => { el(32, 54, 20, 5, 'rgba(0,0,0,.25)'); r(14, 22, 30, 32, '#8a1a24'); r(16, 22, 26, 30, '#d23040'); r(16, 22, 6, 30, '#ff6a74'); for (let y = 28; y < 50; y += 8) r(16, y, 26, 3, '#fff2f2');
    el(29, 22, 15, 4, '#5a2a14'); el(29, 22, 13, 3, '#7a3e1c'); el(24, 20, 4, 3, '#fff8f0'); el(32, 19, 4, 3, '#ffffff'); el(28, 17, 3, 3, '#fff0e8'); r(44, 28, 8, 4, '#8a1a24'); r(48, 28, 4, 16, '#8a1a24'); r(44, 40, 8, 4, '#8a1a24'); ln(26, 12, 24, 4, 'rgba(255,255,255,.55)', 2); ln(34, 12, 36, 5, 'rgba(255,255,255,.4)', 2); },
  cookie: (g, r, el, poly, ln) => { const B = '#a8642a', L = '#d08a44', H = '#e8a85a'; el(32, 15, 11, 11, B); el(31, 14, 9, 9, L); r(22, 24, 20, 20, B); r(23, 24, 18, 19, L); r(10, 27, 44, 9, B); r(11, 28, 42, 7, L); r(22, 42, 8, 16, B); r(34, 42, 8, 16, B); r(23, 42, 6, 15, L); r(35, 42, 6, 15, L);
    r(27, 11, 3, 3, '#3a1a0a'); r(35, 11, 3, 3, '#3a1a0a'); r(29, 18, 7, 2, '#e8283a'); r(31, 29, 3, 3, '#5a6aff'); r(31, 35, 3, 3, '#5a6aff'); for (const x of [13, 17, 45, 49]) r(x, 30, 2, 3, '#ffffff'); r(23, 53, 6, 2, '#ffffff'); r(35, 53, 6, 2, '#ffffff'); r(25, 13, 2, 1, H); },
  bubble: (g, r, el) => { el(32, 32, 20, 20, '#7ab0ff'); el(28, 26, 8, 6, '#ffffff'); },
};
function xmIconCanvas(k) { if (XMI.c[k]) return XMI.c[k]; const f = XMI_ART[k] || (typeof XM_ICON_EXTRA === 'object' && XM_ICON_EXTRA[k]); if (!f) return null; const c = xmArt(32, 32, f); XMI.c[k] = c; return c; }
function xmIconUrl(k) { if (XMI.url[k]) return XMI.url[k]; const c = xmIconCanvas(k); if (!c) return null; return (XMI.url[k] = c.toDataURL()); }
// 16 px para el atlas del lienzo (barra, suelo): versión reducida del dibujo HD
hookAround('genIcon', (next, spec) => { if (!spec || spec[0] !== 'xmi') return next(spec);
  const c = xmIconCanvas(spec[1]); if (!c) return next(['star', '#ffd040']); const t = mkCanvas(16, 16), g = t.getContext('2d'); g.imageSmoothingEnabled = true; g.drawImage(c, 0, 0, 16, 16);
  const im = g.getImageData(0, 0, 16, 16).data, p = new Pix(16, 16); for (let i = 0; i < 256; i++) { const a = im[i * 4 + 3]; if (a > 90) p.d[i] = rgbU(im[i * 4], im[i * 4 + 1], im[i * 4 + 2], 255); } return p; });
hookAround('iconHTML', (next, spec, size = 32, extra = '') => { if (!spec || spec[0] !== 'xmi') return next(spec, size, extra);
  const u = xmIconUrl(spec[1]); if (!u) return next(spec, size, extra); return `<i class="ico xmi ${extra}" style="width:${size}px;height:${size}px;background-image:url(${u});background-size:100% 100%;background-position:0 0"></i>`; });
{ const st = document.createElement('style'); st.textContent = '.ico.xmi{image-rendering:auto;background-repeat:no-repeat}'; document.head.appendChild(st); }
// --- al terminar el evento: quitar sus misiones activas (las recompensas que ya tienes se quedan) ---
hookAfter('startGame', () => { try { const P = G.P; if (!P || xmOn()) return; let ch = false; for (const id in P.quests.active) if (/^xmq_/.test(id)) { delete P.quests.active[id]; ch = true; } if (P.track && /^xmq_/.test(P.track)) P.track = null; if (ch) markDirty(); } catch (e) { errOnce('xm0', e); } });
