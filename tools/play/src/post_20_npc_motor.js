// ================= Play 1.0.16: todos los NPCs con el motor del juego =================
// Solo edición Play Store (el APK original no cambia). 59 NPCs tenían un dibujo aparte con otro estilo de pixel art:
// los 40 primeros cazadores del gremio, los 6 monarcas, los 8 Vigías del Alba y los 5 góticos. Aquí se dibujan con
// drawHero (el chibi HD del jugador), con su pelo, piel y colores de siempre, en las 4 direcciones y con todas las
// animaciones. Fenrik (lobo) y Lienya (diosa de energía) siguen siendo criaturas y no cambian.
// Formato: [género, pelo, piel, peinado, cuerpo, prenda, color principal, color de adorno, pantalón, capa (0 = sin capa)]
const NPM = {
  hn_0: ['m', 'castano', 1, 2, 0, 'leather', 'marron', 'beige', 'marron', 'beige'],
  hn_1: ['m', 'platino', 0, 0, 3, 'shadow', 'negro', 'naranja', 'negro', 0],
  hn_2: ['f', 'turquesa', 0, 1, 0, 'shadow', 'negro', 'rojo', 'negro', 'granate'],
  hn_3: ['f', 'blanco', 0, 1, 0, 'robe', 'morado', 'amarillo', 'negro', 0],
  hn_4: ['m', 'blanco', 2, 0, 0, 'coat', 'negro', 'turquesa', 'negro', 'granate'],
  hn_5: ['f', 'rosa', 0, 7, 5, 'leather', 'amarillo', 'negro', 'negro', 0],
  hn_6: ['f', 'blanco', 0, 7, 6, 'plate', 'gris', 'granate', 'granate', 'granate'],
  hn_7: ['f', 'gris', 0, 2, 0, 'robe', 'turquesa', 'marron', 'negro', 0],
  hn_8: ['f', 'morado', 0, 1, 0, 'plate', 'marino', 'amarillo', 'marino', 0],
  hn_9: ['m', 'rubio', 0, 1, 2, 'robe', 'marino', 'blanco', 'marino', 0],
  hn_10: ['f', 'blanco', 0, 1, 0, 'shadow', 'negro', 'morado', 'negro', 'morado'],
  hn_11: ['f', 'turquesa', 0, 1, 0, 'robe', 'verde', 'negro', 'negro', 0],
  hn_12: ['f', 'blanco', 0, 2, 0, 'leather', 'negro', 'naranja', 'negro', 0],
  hn_13: ['m', 'azul', 0, 10, 2, 'robe', 'verde', 'oliva', 'negro', 0],
  hn_14: ['f', 'rosa', 0, 2, 0, 'coat', 'marino', 'rosa', 'marino', 0],
  hn_15: ['m', 'negro', 1, 1, 5, 'robe', 'negro', 'morado', 'negro', 'morado'],
  hn_16: ['m', 'verde', 0, 0, 0, 'tunic', 'verde', 'negro', 'negro', 0],
  hn_17: ['f', 'morado', 0, 7, 5, 'coat', 'marino', 'rojo', 'marino', 'rojo'],
  hn_18: ['m', 'rubio', 0, 2, 0, 'coat', 'morado', 'gris', 'negro', 0],
  hn_19: ['m', 'gris', 0, 2, 0, 'shadow', 'granate', 'negro', 'negro', 'granate'],
  hn_20: ['m', 'gris', 1, 0, 0, 'coat', 'marino', 'naranja', 'marino', 0],
  hn_21: ['m', 'blanco', 2, 5, 2, 'plate', 'granate', 'blanco', 'negro', 'beige'],
  hn_22: ['m', 'gris', 0, 2, 0, 'shadow', 'amarillo', 'negro', 'negro', 0],
  hn_23: ['m', 'platino', 0, 0, 0, 'shadow', 'negro', 'naranja', 'negro', 0],
  hn_24: ['m', 'gris', 0, 1, 0, 'shadow', 'oliva', 'amarillo', 'negro', 0],
  hn_25: ['f', 'turquesa', 0, 7, 5, 'robe', 'morado', 'rosa', 'negro', 0],
  hn_26: ['m', 'naranja', 0, 1, 0, 'leather', 'naranja', 'verde', 'marron', 0],
  hn_27: ['f', 'blanco', 0, 1, 0, 'robe', 'negro', 'amarillo', 'negro', 0],
  hn_28: ['m', 'blanco', 3, 5, 0, 'leather', 'oliva', 'marron', 'marron', 'oliva'],
  hn_29: ['m', 'turquesa', 0, 10, 2, 'coat', 'verde', 'marino', 'negro', 0],
  hn_30: ['f', 'blanco', 0, 47, 6, 'robe', 'oliva', 'marron', 'negro', 'oliva'],
  hn_31: ['f', 'rubio', 0, 1, 0, 'shadow', 'negro', 'rojo', 'negro', 'rojo'],
  hn_32: ['m', 'castano', 1, 2, 3, 'leather', 'marron', 'beige', 'marron', 'beige'],
  hn_33: ['m', 'verde', 5, 0, 5, 'robe', 'marino', 'rojo', 'marino', 'rojo'],
  hn_34: ['f', 'turquesa', 0, 1, 0, 'robe', 'morado', 'negro', 'negro', 0],
  hn_35: ['m', 'verde', 0, 13, 0, 'robe', 'oliva', 'verde', 'negro', 0],
  hn_36: ['m', 'rubio', 0, 2, 0, 'tunic', 'turquesa', 'marron', 'marron', 0],
  hn_37: ['f', 'rosa', 0, 7, 5, 'coat', 'verde', 'rosa', 'negro', 0],
  hn_38: ['m', 'azul', 0, 1, 3, 'robe', 'marino', 'amarillo', 'marino', 0],
  hn_39: ['m', 'castano', 1, 0, 0, 'robe', 'beige', 'marron', 'marron', 0],
  mon_vaelor: ['m', 'negro', 1, 1, 2, 'shadow', 'negro', 'morado', 'negro', 'morado'],
  mon_thorgar: ['m', 'rubio', 2, 13, 5, 'plate', 'oliva', 'amarillo', 'marron', 'oliva'],
  mon_ilhan: ['m', 'gris', 0, 2, 2, 'shadow', 'granate', 'rojo', 'negro', 'granate'],
  mon_kiro: ['m', 'blanco', 2, 0, 0, 'coat', 'negro', 'turquesa', 'negro', 0],
  mon_seren: ['f', 'naranja', 0, 1, 0, 'coat', 'verde', 'rojo', 'negro', 0],
  mon_brutus: ['m', 'castano', 1, 0, 5, 'plate', 'marron', 'beige', 'marron', 'beige'],
  // Vigías del Alba: su uniforme es el cosmético c_vig_* (abrigo, pantalón y botas)
  vig_selene: ['f', 'negro', 0, 7, 4, 'vig'], vig_liora: ['f', 'rubio', 1, 0, 1, 'vig'], vig_maren: ['f', 'castano', 1, 20, 0, 'vig'],
  vig_nim: ['f', 'negro', 0, 2, 3, 'vig'], vig_kael: ['m', 'negro', 0, 1, 2, 'vig'], vig_bram: ['m', 'rubio', 0, 2, 0, 'vig'],
  vig_doran: ['m', 'castano', 0, 4, 0, 'vig'], vig_torvald: ['m', 'castano', 1, 13, 3, 'vig'],
  // góticos: ropa gótica del juego
  goth_morwenna: ['f', 'negro', 1, 47, 1, 'goth', { body: 'c_vestido_gotico', feet: 'c_botas_goticas', head: 'c_tiara_gotica' }],
  goth_lilith: ['f', 'negro', 1, 25, 10, 'goth', { body: 'c_vestido_encaje', feet: 'c_botas_goticas' }],
  goth_nyx: ['f', 'platino', 4, 7, 1, 'goth', { body: 'c_vestido_gotico', feet: 'c_botas_goticas' }, { k: 'dress', m: 'morado', s: 'negro' }],
  goth_raven: ['m', 'negro', 4, 26, 4, 'goth', { body: 'c_levita_gotica', back: 'c_capa_gotica', feet: 'c_botas_goticas' }],
  goth_dorian: ['m', 'negro', 4, 24, 4, 'goth', { body: 'c_levita_gotica', feet: 'c_botas_goticas' }, { k: 'coat', m: 'negro', s: 'azul' }, 'marino'],
};
const NPM_EYES = { m: 'cafe', f: 'cafe' };
function npmLook(id, cls) {
  const s = NPM[id], C = k => CLOTH[k] || CLOTH.negro;
  const app = Object.assign({}, DEF_APP, { g: s[0], hair: s[1], skin: s[2], hs: s[3], bt: s[4], eyes: id.startsWith('goth_') ? 'rojo' : NPM_EYES[s[0]], top: [0, 'negro'], bot: [0, 'negro'], shoe: [0, 'negro'] });
  let L;
  if (s[5] === 'vig') { L = heroLook('guerrero', app, {}, { body: 'c_vig_abrigo', legs: 'c_vig_pantalon', feet: 'c_vig_botas' }, {}); L.back = null; L.weapon = null; return L; }
  if (s[5] === 'goth') {
    const cos = {}; for (const k in s[6]) if (COSM[s[6][k]]) cos[k] = s[6][k];
    L = heroLook('bardo', app, {}, cos, {}); L.weapon = null; if (!cos.back) L.back = null;
    if (s[7]) L.top = { k: s[7].k, m: C(s[7].m), s: C(s[7].s) };
    if (s[8]) L.back = { k: 'cape', o: C(s[8]), i: CLOTH.negro, tr: C(s[8]) };
    if (!COSM.c_vestido_gotico && s[0] === 'f' && !s[7]) L.top = { k: 'dress', m: CLOTH.negro, s: CLOTH.morado };
    return L;
  }
  app.top = [0, s[6]]; app.bot = [0, s[8]]; app.shoe = [0, 'negro'];
  L = heroLook(cls || 'guerrero', app, { weapon: 6 }, {}, {});
  L.top = { k: s[5], m: C(s[6]), s: C(s[7]) }; L.bot = { k: 'pants', m: C(s[8]), s: uMulP(C(s[8]), 0.7) }; L.feet = { k: 'boots', m: CLOTH.negro };
  L.back = s[9] ? { k: 'cape', o: C(s[9]), i: uMulP(C(s[9]), 0.7), tr: C(s[7]) } : (cls === 'arquero' ? L.back : null);
  if (cls === 'asesino' && !s[9]) L.scarf = C(s[7]);
  return L;
}
const NPM_ATL = {};
function npmAtlas(id, cls) { return NPM_ATL[id] || (NPM_ATL[id] = buildAtlas(npmLook(id, cls), HERO_ANIMS, drawHero)); }
hookAround('npcAtlas', (next, id) => (NPM[id] && (id.startsWith('vig_') || id.startsWith('goth_'))) ? npmAtlas(id) : next(id));
hookAround('hnAtlas', (next, h) => (h && !h.elite && NPM[h.id]) ? npmAtlas(h.id, h.cls) : next(h));
