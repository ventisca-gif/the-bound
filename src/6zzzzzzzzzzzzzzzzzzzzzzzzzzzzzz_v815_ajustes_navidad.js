// ============================================================
// 8.15 · AJUSTES DE NAVIDAD (pedido de Sergio). Lo demás se cambió en su sitio:
// - Krampus más fácil (v814b: 70-110 golpes, 7,5-11 % de vida por golpe, Castigo +4 % ×4, cura 0,5 %/0,5 s tras 5 s).
// - Dash sin recarga fuera del PvP (v810k; en duelo online o local sigue la de 1,5-2 s, y el número solo sale ahí).
// - Regalos (v810a, v810k): sin habilidades, casi siempre Carbón; tienda de Santa sin habilidades y ropa a 450 🍬.
// - Diálogos de Krampus que no se podían pasar tocando (v810c, xcTap con say: null).
// Aquí: la nieve oscura de la Noche de Krampus, el Carbón y las habilidades navideñas que suelta Krampus.
// ============================================================
// ---------- nieve oscura en la Noche de Krampus (posiciones calculadas, sin estado) ----------
WORLD_DRAW.push((cx, cy) => { if (!(XKB.night > G.t) || !xkbOn(XMK_ST.m)) return; const n = typeof OPT !== 'undefined' && OPT.on ? 26 : 48, t = G.t, W = VW + 20, H = VH + 20;
  for (let i = 0; i < n; i++) { const sp = 28 + (i * 37) % 30, x = (((i * 97.3 + Math.sin(t * 0.8 + i) * 14 + t * 9) % W) + W) % W - 10, y = ((i * 53.1 + t * sp) % H) - 10, s = 2 + (i % 4 === 0);
    ctx.fillStyle = i % 3 ? 'rgba(34,20,42,.8)' : 'rgba(86,56,104,.75)'; ctx.fillRect(Math.round(x), Math.round(y), s, s); } });
// ---------- Carbón ----------
XM_ICON_EXTRA.coal = (g, r, el, poly) => { el(32, 54, 20, 4, 'rgba(0,0,0,.25)'); poly([12, 44, 18, 24, 34, 16, 50, 24, 54, 42, 40, 52, 20, 52], '#1a1214'); poly([18, 26, 34, 18, 44, 24, 30, 32], '#3a2e30'); poly([22, 40, 34, 36, 46, 42, 36, 48], '#2a2024'); r(24, 22, 4, 2, '#6a5a5e'); r(40, 30, 3, 2, '#5a4a4e'); r(30, 44, 3, 1, '#ff7a2a'); };
it('xm_carbon', { n: L2('Carbón', 'Coal'), t: 'mat', stack: true, price: 3, rar: 1, icon: ['xmi', 'coal'], d: L2('Lo que trae el regalo cuando no te has portado muy bien. Se vende por poco.', 'What the gift holds when you haven\'t been very good. Sells for little.') });
// ---------- Krampus suelta las habilidades navideñas: 20 % por victoria, una que te falte ----------
const XK15_SKILL = 0.2;
hookAfter('killMob', (r, m) => { if (!m || m.mid !== 'xm_krampus') return; const sk = XM_UNI.filter(id => ITEMS[id] && ITEMS[id].xsk && !xmHas(id)); if (!sk.length) return;
  if (Math.random() < XK15_SKILL) { const id = sk[(Math.random() * sk.length) | 0]; giveItem(id, 1, true); setTimeout(() => banner('✨ ' + L2('¡Krampus soltó una habilidad navideña!', 'Krampus dropped a Christmas skill!'), ITEMS[id].n + ' (20 %)'), 2600); }
  else setTimeout(() => toast('✨ ' + L2('Habilidades navideñas: Krampus suelta una con un 20 % por victoria.', 'Christmas skills: Krampus drops one with a 20% chance per win.'), 'info', 5), 2600); });

// ============================================================
// 8.15 · ANIMALES QUE TE SIGUEN en 🐾 Mascotas (Sergio: «a los animales que alimentas y te siguen, que haya una
// opción para que no te sigan: en mascotas saldrá el que te sigue y ahí te lo quitas o lo dejas libre»).
// Son los domesticables de la 5.12 (ciervo, zorro y gato callejero: 3 días de comida, tameSt() en P.bit). Antes solo
// se elegían en Bitácora › Mascota. Aquí: el que te sigue, «Que se quede en casa» y «Dejar libre» (vuelve a ser salvaje).
// ============================================================
function tameRelease(k) { const S = tameSt(); S.tamed = S.tamed.filter(x => x !== k); if (S.tame) S.tame[k] = { n: 0, d: -1 }; if (S.fol === k) S.fol = null; markDirty(); try { netPresence(true); } catch (e) { } }
hookAfter('renderPets', (r, B) => { const P = G.P; if (!P || (typeof svOn === 'function' && svOn())) return; const S = tameSt(); if (!S.tamed.length) return; const host = B || $('#mbody'); if (!host) return;
  const fol = S.fol && S.tamed.includes(S.fol) ? S.fol : null;
  const box = document.createElement('div'); box.className = 'frame tamebox'; box.style.cssText = 'margin-top:.6em;padding:.6em .8em';
  box.innerHTML = `<h4 style="margin:0 0 .3em">🦊 ${L2('Animales que confían en ti', 'Animals that trust you')}</h4>`
    + (fol ? `<p style="margin:.2em 0">🐾 ${L2('Te sigue: ', 'Following you: ')}<b>${esc(TAME_K[fol].n)}</b></p><div class="row"><button class="btn sm" data-tstay="1">🏠 ${L2('Que se quede en casa', 'Let it stay home')}</button><button class="btn sm" data-tfree="${fol}">🌿 ${L2('Dejar libre', 'Set it free')}</button></div>`
      : `<p class="hint" style="margin:.2em 0">${L2('Ninguno te sigue ahora: están en tu casa.', 'None is following you now: they are at your house.')}</p>`)
    + `<div class="row" style="margin-top:.4em">${S.tamed.filter(k => k !== fol).map(k => `<button class="btn sm" data-tfol="${k}">🐾 ${esc(TAME_K[k].n)}: ${L2('que me siga', 'follow me')}</button><button class="btn sm" data-tfree="${k}">🌿</button>`).join('')}</div>`;
  host.appendChild(box);
  box.querySelectorAll('[data-tstay]').forEach(b => b.onclick = () => { S.fol = null; markDirty(); try { netPresence(true); } catch (e) { } sfx('ui'); renderPanel(); });
  box.querySelectorAll('[data-tfol]').forEach(b => b.onclick = () => { S.fol = b.dataset.tfol; markDirty(); try { netPresence(true); } catch (e) { } sfx('ui'); renderPanel(); });
  box.querySelectorAll('[data-tfree]').forEach(b => b.onclick = () => { const k = b.dataset.tfree; if (!b.dataset.ok) { b.dataset.ok = 1; b.classList.add('red'); b.textContent = '🌿 ' + L2('¿Seguro? Toca otra vez (volverá a ser salvaje)', 'Sure? Tap again (it will be wild again)'); return; } tameRelease(k); toast('🌿 ' + TAME_K[k].n + L2(' vuelve a la naturaleza.', ' returns to the wild.'), 'info'); sfx('ui'); renderPanel(); }); });
