// ============================================================
// 8.46 (solo APK) · FORMAS QUE SE CONSIGUEN CON ADN. Sergio: «se consigue con esos caballeros en el mapa Bellwood… 100 ADN… unos 5 con 40 %
// de probabilidad… se guarda en tu inventario y lo activas ahí, desaparece cuando activas y ya lo tienes en tu dial… ahí te dice cómo se consigue».
// P.tmAdn[forma] = 1 cuando ya se activó. Una forma nueva: `adn: 'objeto'` en TM_FORMS y su línea en TM_ADN.
// ============================================================
SAVEKEYS.push('tmAdn');
const TM_ADN = { bolido: { it: 'adn_bolido', mob: 'bw_caballero', n: 100, da: 5, p: 0.4 } };
it('adn_bolido', { n: L2('ADN de Bólido', 'Bolide DNA'), t: 'quest', stack: true, price: 0, rar: 5, icon: ['tmadn', 'bolido'], tmAdn: 'bolido', d: L2('Muestra que esconden los Caballeros Eternos de Bellwood. Con 100 se activa aquí mismo y la forma Bólido queda guardada en el Brazalete.', 'A sample hidden by the Forever Knights of Bellwood. With 100 you activate it right here and the Bolide form is stored in the Bracelet.') });
const tmAdnTxt = k => L2('ADN', 'DNA') + ' ' + Math.min(TM_ADN[k].n, G.P ? countItem(TM_ADN[k].it) : 0) + ' / ' + TM_ADN[k].n;
function tmAdnComo(k) { return TM_ADN[k].como || L2('Vence a los Caballeros Eternos del castillo de Bellwood (en avión desde Albor): 40 % de soltar 5 de ADN. Con 100, actívalo en tu inventario.', 'Defeat the Forever Knights in Bellwood\'s castle (by plane from Albor): 40% chance to drop 5 DNA. With 100, activate it in your inventory.'); }
hookAfter('killMob', (r, m) => { const P = G.P; if (!P || P.cls !== 'transmutador' || !m) return; for (const k in TM_ADN) { const D = TM_ADN[k]; if (m.mid !== D.mob || (P.tmAdn && P.tmAdn[k])) continue; const c = countItem(D.it); if (c >= D.n || Math.random() >= D.p) continue;
  const q = Math.min(D.da, D.n - c); if (!giveItem(D.it, q, true)) continue; floatText(m.x, m.y - 30, '+' + q + ' ' + L2('ADN', 'DNA') + ' (' + (c + q) + '/' + D.n + ')', TM_FORMS[k].col); burst(m.x, m.y - 10, 14, { sp: 40, up: 40, g: -10, life: 0.8, c: [TM_FORMS[k].col, '#8aff2a', '#ffffff'] });
  if (c + q >= D.n) { sfx('quest'); banner(L2('¡ADN completo!', 'DNA complete!'), L2('Ábrelo en tu inventario y actívalo', 'Open your inventory and activate it')); } } });
function tmAdnActiva(k) { const P = G.P, D = TM_ADN[k]; if (!P || P.cls !== 'transmutador' || (P.tmAdn && P.tmAdn[k]) || countItem(D.it) < D.n) return false; takeItem(D.it, countItem(D.it)); P.tmAdn = { ...P.tmAdn, [k]: 1 };
  if (!tmActive(P)) P.app.tmForm = k; calcStats(P); markDirty(true); sfx('level'); burst(P.x, P.y - 14, 34, { sp: 90, up: 60, g: 20, life: 1, c: [TM_FORMS[k].col, '#8aff2a', '#ffffff'] }); banner(L2('¡Nueva forma!', 'New form!') + ' ' + tmFormName(k), L2('Ya está en el dial del Brazalete', 'It is now on the Bracelet dial')); return true; }
hookAfter('renderInv', () => { const P = G.P, s = P.inv[invSel], k = s && ITEMS[s.id].tmAdn, row = k && $('.invR .row'); if (!row) return; const D = TM_ADN[k], n = countItem(s.id), b = document.createElement('button'); b.className = 'btn gold'; b.id = 'tmAdnGo'; b.disabled = n < D.n || P.cls !== 'transmutador'; b.textContent = n < D.n ? tmAdnTxt(k) : L2('Activar', 'Activate');
  b.onclick = () => { if (tmAdnActiva(k)) { invSel = -1; closePanel(); setTimeout(() => { if (G.P === P && !P.dead) tmPickOpen(true); }, 900); } }; row.prepend(b); });
// ---------- icono: cápsula de cristal con la hélice ----------
let TM_ADN_IC = null;
function tmAdnIcono() { if (TM_ADN_IC) return TM_ADN_IC; const c = mkCanvas(64, 64), g = c.getContext('2d'), R = (x, y, w, h, q) => { g.fillStyle = q; g.fillRect(x, y, w, h); };
  R(16, 8, 32, 48, '#0a100c'); R(18, 6, 28, 52, '#0a100c'); R(18, 14, 28, 36, '#123024'); R(20, 14, 24, 36, '#1c4632'); R(22, 14, 10, 36, '#24583e');
  for (const y of [6, 48]) { R(16, y, 32, 10, '#0a100c'); R(18, y + 2, 28, 6, '#5a6470'); R(18, y + 2, 28, 2, '#aab4c0'); R(22, y + 2, 6, 6, '#d8e0ea'); R(18, y + 6, 28, 2, '#39414c'); }
  const P = []; for (let y = 16; y <= 47; y++) { const a = (y - 16) / 31 * 6.6, s = Math.sin(a), z = Math.cos(a); P.push([y, 32 + s * 9, z], [y, 32 - s * 9, -z]); }
  for (let y = 18; y < 47; y += 5) { const s = Math.abs(Math.sin((y - 16) / 31 * 6.6)) * 9; if (s > 3) { R(32 - s, y, s * 2, 2, '#8a6a10'); R(32 - s, y, s, 1, '#fff0a0'); } }
  P.sort((a, b) => a[2] - b[2]); for (const [y, x, z] of P) { const X = Math.round(x); R(X - 3, y - 1, 6, 3, '#4a3204'); } for (const [y, x, z] of P) { const X = Math.round(x); R(X - 2, y, 4, 2, z > 0 ? '#f2c02a' : '#a8780e'); if (z > 0) R(X - 2, y, 2, 1, '#fff0a0'); }
  R(20, 16, 2, 28, '#8ae0b0'); R(23, 18, 1, 14, '#d0ffe4'); R(42, 18, 1, 26, '#3a7a5a'); TM_ADN_IC = c; return c; }
hookAround('genIcon', (next, spec) => { if (!spec || spec[0] !== 'tmadn') return next(spec); const c = mkCanvas(16, 16), g = c.getContext('2d'); g.drawImage(tmAdnIcono(), 0, 0, 16, 16); const im = g.getImageData(0, 0, 16, 16).data, p = new Pix(16, 16); for (let i = 0; i < 256; i++) if (im[i * 4 + 3] > 90) p.d[i] = rgbU(im[i * 4], im[i * 4 + 1], im[i * 4 + 2], 255); return p; });
let TM_ADN_URL = '';
hookAround('iconHTML', (next, spec, size = 32, extra = '') => { if (!spec || spec[0] !== 'tmadn') return next(spec, size, extra); TM_ADN_URL ||= tmAdnIcono().toDataURL(); return `<i class="ico ${extra}" style="width:${size}px;height:${size}px;background-image:url(${TM_ADN_URL});background-size:100% 100%;background-position:0 0;background-repeat:no-repeat"></i>`; });
