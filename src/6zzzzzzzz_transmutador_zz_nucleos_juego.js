// ============================================================
// 8.44 (solo APK de amigos) · LAS OTRAS CINCO FORMAS. Sergio: «eliminas todas las formas actuales menos el coloso y el titán
// astral… iconos nuevos y habilidades referentes a estas formas», «animaciones… que muevan sus brazos» y «tampoco hay que dejar
// las formas inútiles: diferencia tendrán pero todas sirven por su escalado». El dibujo sale de tools/art/nucleos y lo mueve
// 6zzzzzzzz_transmutador_zz_a_hojas.js. Los ataques duran 10 cuadros: el golpe cae cuando el dibujo lo enseña.
// ============================================================
{ const def = (k, o) => { const keys = [...new Set(Object.keys(NUH_SRC[k].f).filter(q => q[0] === 'c').map(q => q.split('_')[1]))].filter(a => a !== 'idle' && a !== 'walk' && a !== 'nada').sort((a, b) => (/^(x\d|vuelo)$/.test(a) - /^(x\d|vuelo)$/.test(b)) || (a < b ? -1 : 1));   // las de nivel 300 al final: el número de las de siempre no cambia online
    tmjDef(k, NUH_SRC[k], { anims: Object.fromEntries(keys.map(a => [a, 10])), keys, lejos: nujLejos, ...o }); };
  def('pequena', { shR: 4, paso: 1.8, cara: 0, basico: ['golpe', [0, 5], 5, 36, 14], bucle: ['tm_pequena_focus', 'enfoque', 3, 5] });
  def('insecto', { shR: 8, fps: 13, cara: 24, basico: ['golpe', [0, 5], 5, 38, 14] });
  def('cefiro', { shR: 8, paso: 9, estela: 1, cara: 4, basico: ['golpe', [0, 5], 5, 36, 8], bucle: ['tm_cefiro_over', 'sobremarcha', 1, 4] });
  def('ascua', { shR: 8, paso: 3.8, cara: 6, basico: ['golpe', [0, 5], 5, 38, 18] });
  def('prisma', { shR: 9, paso: 3.8, cara: 2, basico: ['golpe', [0, 5], 5, 40, 24] });
  def('rastreador', { shR: 12, paso: 4.6, cara: 10, basico: ['golpe', [0, 5], 5, 44, 20] });
  def('abisal', { shR: 9, paso: 4.2, cara: 26, basico: ['golpe', [0, 5], 5, 40, 16] });
  def('bolido', { shR: 12, paso: 4.2, cara: 0, basico: ['golpe', [0, 5], 5, 44, 26], rueda: 1.1 });
  def('zarzal', { shR: 11, paso: 4, cara: 4, basico: ['golpe', [0, 5], 5, 44, 14] });
  def('lobezno', { shR: 11, paso: 4.4, cara: 4, basico: ['golpe', [0, 5], 5, 44, 18], cuatro: 'galope', bucle: ['tm_lobezno_caza', 'galope', 0, 8] });
  def('circuito', { shR: 10, paso: 4.2, cara: 6, basico: ['golpe', [0, 5], 5, 104, 12, 0.62], cuatro: 'oruga', bucle: ['tm_circuito_tanque', 'oruga', 0, 8] });
  def('espectro', { shR: 9, paso: 4.2, cara: 4, basico: ['golpe', [0, 5], 5, 46, 14], bucle: ['tm_espectro_intang', 'intangible', 6, 3] });
  def('momia', { shR: 8, paso: 4, cara: 2, basico: ['golpe', [0, 5], 5, 46, 16] });
  def('franken', { shR: 15, paso: 5.4, cara: 6, fw: 200, fh: 170, ax: 100, ay: 158, basico: ['golpe', [0, 5], 5, 56, 30], bucle: ['tm_franken_choque', 'cargado', 0, 8] });
  def('vigia', { shR: 12, paso: 5, cara: 40, fw: 200, fh: 170, ax: 100, ay: 158, basico: ['golpe', [0, 5], 5, 52, 24] });
  def('duplo', { shR: 7, paso: 4.2, cara: 2, fw: 200, fh: 150, ax: 100, ay: 136, basico: ['golpe', [0, 5], 5, 44, 14] });
  def('tragon', { shR: 11, paso: 3.6, cara: 4, fw: 170, fh: 150, ax: 85, ay: 136, basico: ['golpe', [0, 5], 5, 42, 20] }); }

// ---------- proyectiles: salen de la mano a su altura y bajan hacia el enemigo; el cuadro sigue la dirección (16 giros) ----------
const NUJ_PROJ = { nu_bola: { h: 'ascua', k: 'bola', n: 2, z: [28, 13, 0.3], fin: ['estalla', 0.42] }, nu_esq: { h: 'prisma', k: 'esq', n: 1, z: [32, 12, 0.24], fin: ['rompe', 0.26] }, nu_goo: { h: 'insecto', k: 'goo', n: 2, z: [29, 8, 0.36], fin: ['salpica', 0.3] }, nu_bomba: { h: 'pequena', k: 'bomba', n: 4, z: [20, 6, 0.42, 26], fin: ['estalla', 0.5] }, nu_ola: { h: 'abisal', k: 'ola', n: 3, z: [11, 9, 0.5] }, nu_semilla: { h: 'zarzal', k: 'semilla', n: 2, z: [26, 5, 0.46, 24], fin: ['estalla', 0.46] } };
const nujArco = e => !!NUJ_PROJ[e.art].z[3];   // las que vuelan en arco explotan más fuerte
const nujFin = e => { const d = NUJ_PROJ[e.art]; if (d.fin) tmjFx(d.h, d.fin[0], e.x, e.y - (e.art === 'nu_goo' ? 2 : 10), d.fin[1], { light: 70, s: d.esc }); if (e.art === 'nu_goo') tmjFx('insecto', 'charco', e.x, e.y, NUJ_CHARCO, { ground: 1, bucle: 1 }); };
const NUJ_CHARCO = 4;
hookAround('drawProj', (next, e, cx, cy) => { const d = NUJ_PROJ[e.art]; if (!d) return next(e, cx, cy); const h = e._H || (e._H = tmsZona(d.h, e.x, e.y) || TMJ[d.h]), u = Math.min(1, e.t / d.z[2]), z = d.z[0] + (d.z[1] - d.z[0]) * u * u + (d.z[3] || 0) * Math.sin(u * Math.PI); if (!h.bm) return tmjLoad(h); h.lu = performance.now(); e.z = z;
  tmjPut(h, ctx, `f_${d.k}_${d.z[3] ? 0 : ((Math.round(e.ang / Math.PI * (d.giros || 16) / 2) % (d.giros || 16)) + (d.giros || 16)) % (d.giros || 16)}_${Math.floor(e.t * 14) % d.n}`, Math.round(e.x - cx), Math.round(e.y - cy - z));
  if (e.art === 'nu_bola' && Math.random() < 0.4 && !OPT.on) part(e.x, e.y, { z, vz: 8, life: 0.35, c: Math.random() < 0.5 ? '#f48c1c' : '#ffc83c', s: 2 }); });
hookAround('explode', (next, e) => { if (!e || !NUJ_PROJ[e.art]) return next(e); if (e.boomed) return; e.boomed = 1; nujFin(e); if (e.owner !== 'p') return;
  hitCircle(e.x, e.y, e.ex, e.dmg, e.src); G.shake = Math.max(G.shake || 0, nujArco(e) ? 4 : 2); sfx(e.art === 'nu_goo' ? 'hit' : 'boom');
  if (e.art === 'nu_goo') { const map = G.map, P = G.P; for (let t = 0.5; t < NUJ_CHARCO; t += 0.5) delayAct(t, () => { if (G.map === map && G.P === P && !P.dead) hitCircle(e.x, e.y, 34, e.dmg * 0.1, { slow: 1 }); }); } });
hookAfter('updateProj', (_, e) => { if (e.art === 'nu_esq' && e.remove && !e.soloDib) nujFin(e); });
// la ola es ancha: alcanza a todos los que toca su media luna
hookAfter('updateProj', (_, e) => { if (e.art !== 'nu_ola' || e.soloDib || e.remove) return; for (const m of G.ents) if (m.type === 'mob' && !m.dying && !e.hit.has(m) && m.map === e.map && dist2(m.x, m.y - 6, e.x, e.y) < (22 + (m.rad || 8)) ** 2) { e.hit.add(m); hitMob(m, e.dmg, e); } });
hookAfter('pvpProj', (_, e) => { if (e && e.remove && NUJ_PROJ[e.art] && e.art !== 'nu_esq') { nujFin(e); sfx('boom'); } });
// quien sea (yo u otro jugador) suelta la pieza; solo la mía lleva daño
function nujLanza(e, art, x, y, ang, o) { const mio = e === G.P; return spawnProj(mio ? 'p' : 'r', x, y, ang, { art, dmg: 0, ...o, ...(mio ? {} : { soloDib: 1, fin: nujFin }) }); }
const NUJ_TIRO = {
  bola: (e, dx, dy, a, o) => nujLanza(e, 'nu_bola', e.x + dx * 19, e.y + dy * 12, a, { spd: 300, life: 0.72, shR: 6, ...o }),
  esquirlas: (e, dx, dy, a, o) => { for (const z of [-0.17, 0, 0.17]) nujLanza(e, 'nu_esq', e.x + dx * 22, e.y + dy * 13, a + z, { spd: 330, life: 0.5, shR: 3, ...o }); },
  baba: (e, dx, dy, a, o) => nujLanza(e, 'nu_goo', e.x + dx * 19, e.y + dy * 12, a, { spd: 230, life: 0.62, shR: 5, ...o }),
  bomba: (e, dx, dy, a, o) => nujLanza(e, 'nu_bomba', e.x + dx * 12, e.y + dy * 8, a, { spd: 170, life: 0.46, shR: 4, ...o }),
  marea: (e, dx, dy, a, o) => nujLanza(e, 'nu_ola', e.x + dx * 24, e.y + dy * 15, a, { spd: 230, life: 0.55, shR: 10, pierce: 1, ...o }),
  esferas: (e, dx, dy, a, o) => { for (const z of [-0.34, 0, 0.34]) nujLanza(e, 'nu_semilla', e.x + dx * 14, e.y + dy * 9, a + z, { spd: 190, life: 0.46, shR: 4, ...o }); },
  salto: e => tmjFx('bolido', 'crater', e.x, e.y, 3.6, { ground: 1, bucle: 1 }),
  fuego: e => tmjFx('bolido', 'brasa', e.x, e.y, 1.1, { light: 40 }),
  muro: (e, dx, dy) => nujMuro(e.x + dx * 33, e.y + (dy > 0 ? 12 : dy < 0 ? -18 : 0), dx ? 1 : 0, e === G.P)
};
const NUJ_CUANDO = { bola: [0.5], esquirlas: [0.2, 0.4, 0.6], baba: [0.5], bomba: [0.5], muro: [0.4], marea: [0.5], salto: [0.6], esferas: [0.5], fuego: [0.35, 0.48, 0.61, 0.74] };   // en qué parte del ataque sale la pieza
function nujLejos(r, k, dur, tras) { const [dx, dy] = DIRV[r.dir] || [0, 1]; for (const u of NUJ_CUANDO[k] || []) tras(u * dur, () => NUJ_TIRO[k](r, dx, dy, Math.atan2(dy, dx))); }

// ---------- muro de cristal: se queda en el suelo, frena a los enemigos y para sus disparos ----------
const NUJ_MURO = 5;
function nujMuro(x, y, r, mio) { G.ents.push({ type: 'numuro', x, y, r, t: 0, mio, map: G.map.id, noShadow: 1 }); if (!mio) return null; return { x, y, hw: r ? 12 : 36, hh: r ? 20 : 10 }; }
hookBefore('drawEnt', (e, cx, cy) => { if (e.type !== 'numuro') return; if (e.geo) { gdEscudo(e, cx, cy); return HOOK_SKIP; } const h = TMJ.prisma, q = NUJ_MURO - e.t; if (!h.bm) tmjLoad(h); else { h.lu = performance.now(); tmjPut(h, ctx, `f_muro_${e.r}_${e.t < 0.08 ? 0 : e.t < 0.2 ? 1 : q < 0.1 ? 4 : q < 0.24 ? 3 : 2}`, Math.round(e.x - cx), Math.round(e.y - cy)); } return HOOK_SKIP; });
hookAfter('updatePlayer', (_, dt) => { if (!dt) return; for (const e of G.ents) { if (e.type !== 'numuro') continue; e.t += dt; if (e.t > (e.geo || NUJ_MURO) || e.map !== G.map.id) { e.remove = true; if (e.fin && e.map === G.map.id) e.fin(e); continue; } if (!e.mio) continue; const w = e.r ? 12 : 36, H = e.r ? 20 : 10;
    for (const m of G.ents) { if (m.map !== e.map || Math.abs(m.x - e.x) > w + 6 || Math.abs(m.y - e.y) > H + 8) continue; if (m.type === 'proj' && m.owner === 'm') { m.remove = true; if (e.geo) gdPara(e, m); else tmjFx('prisma', 'rompe', m.x, m.y - 10, 0.26); } else if (m.type === 'mob' && !m.dying && !m.boss) m.slow = Math.max(m.slow || 0, 0.4); } } });

// ---------- técnicas ----------
hookBefore('tmExtraAttack', (c, name) => { if (name.slice(0, 3) !== 'nu_') return; const k = name.slice(3), T = NUJ_TEC[k]; if (T) { tmjAct(c.P, T[2] || k, T[0]); T[1]({ ...c, en: (f, fn) => c.later(f / 10 * T[0], fn) }); } return HOOK_SKIP; });
const nujTiembla = v => { G.shake = Math.max(G.shake || 0, v); };
// apunta al enemigo más cercano desde donde sale el proyectil
const nujApunta = (P, dx, dy, a, L) => { const m = nearestMob(P.x, P.y, 190); return m ? Math.atan2(m.y - P.y - dy * L * 0.6, m.x - P.x - dx * L) : a; };
// avance con las colisiones del juego paso a paso: no atraviesa paredes ni entra en zonas cerradas
const nujAvanza = (c, f0, f1, dist, dur) => { const { P, dx, dy } = c, n = 10; P.ifr = Math.max(P.ifr || 0, f1 / 10 * dur); for (let j = 0; j < n; j++) c.later((f0 + (f1 - f0) * j / n) / 10 * dur, () => moveEnt(G.map, P, dx * dist / n, dy * dist / n)); };
const nujHasta = (c, max, min = 20) => { const t = nearestMob(c.P.x, c.P.y, max + 40); return t ? clamp(Math.hypot(t.x - c.P.x, t.y - c.P.y) - 26, 0, max) : Math.max(min, max * 0.7); };
// golpea una sola vez a cada enemigo que toca (yo: los ya golpeados)
function nujArrolla(P, r, dmg, src, yo) { for (const m of G.ents) if (m.type === 'mob' && !m.dying && m.map === G.map.id && !yo.has(m) && Math.hypot(m.x - P.x, (m.y - P.y) * 1.2) < r + (m.rad || 8)) { yo.add(m); hitMob(m, dmg, src); } if (pvpOn()) for (const o of pvpTargets()) if (!yo.has(o) && dist2(o.x, o.y, P.x, P.y) < (r + 8) ** 2) { yo.add(o); pvpHit(o, dmg); } }
// lazo de enredadera sobre cada enemigo atrapado: le sigue y se suelta cuando se libera o muere (como mucho 10 a la vez)
const ZA_ATRAPA = 2.6, ZA_LAZOS = new Set();
function zaAtrapa(P, r, form = 'zarzal') { for (const m of G.ents) { if (m.type !== 'mob' || m.dying || m.map !== G.map.id || !(m.root > 0) || Math.hypot(m.x - P.x, (m.y - P.y) * 1.3) > r + (m.rad || 8)) continue; let L = null; for (const q of ZA_LAZOS) if (q.m === m) L = q; if (L) { L.dur = Math.max(L.dur, L.t + m.root); continue; } if (ZA_LAZOS.size >= 10) return; const n = G.fx.length; tmjFx(form, 'lazo', m.x, m.y + 1, m.root, { bucle: 1 }); const f = G.fx[n]; if (f) { f.m = m; ZA_LAZOS.add(f); } } }
hookAfter('update', () => { for (const f of ZA_LAZOS) { const m = f.m; if (f.t >= f.dur || !G.fx.includes(f)) ZA_LAZOS.delete(f); else if (m.dying || m.remove || !(m.root > 0)) { f.dur = Math.min(f.dur, f.t + 0.12); } else { f.x = m.x; f.y = m.y + 1; } } });
const NU_FUEGO = { fire: 1, burn: 1 };
const NUJ_TEC = {
  // Ascua
  bola: [0.55, ({ P, dx, dy, angle, damage, en }) => en(5, () => { NUJ_TIRO.bola(P, dx, dy, nujApunta(P, dx, dy, angle, 19), { dmg: damage, ex: 34, src: NU_FUEGO }); sfx('fire'); })],
  llamarada: [0.9, ({ P, angle, damage, en }) => { for (let f = 4; f < 9; f++) en(f, () => { hitArc(P.x, P.y, angle, f < 5 ? 56 : 84, 0.75, damage, NU_FUEGO); sfx('fire'); }); }],
  erupcion: [0.8, ({ P, dx, dy, damage, en }) => { const yo = new Set(); for (let j = 0; j < 4; j++) en(5 + j * 0.8, () => { const d = 17 + j * 16; for (const m of G.ents) if (m.type === 'mob' && !m.dying && m.map === G.map.id && !yo.has(m) && Math.hypot(m.x - P.x - dx * d, (m.y - P.y - dy * d) * 1.2) < 21 + (m.rad || 8)) { yo.add(m); hitMob(m, damage, { ...NU_FUEGO, stun: 0.6 }); } pvpCircle(P.x + dx * d, P.y + dy * d, 21, damage); nujTiembla(3); if (!j) sfx('boom'); }); }],
  meteoro: [0.95, c => { const { P, damage, en } = c; nujAvanza(c, 1.5, 6, nujHasta(c, 90), 0.95); en(6, () => { hitCircle(P.x, P.y, 52, damage, { ...NU_FUEGO, stun: 0.8, kb: 30 }); nujTiembla(7); sfx('boom'); }); }],
  supernova: [0.95, ({ P, damage, en }) => en(5, () => { hitCircle(P.x, P.y, 64, damage, { ...NU_FUEGO, kb: 50 }); nujTiembla(7); sfx('boom'); })],
  // Prisma
  esquirlas: [0.75, ({ P, dx, dy, angle, damage, en }) => { for (const f of [2, 4, 6]) en(f, () => { NUJ_TIRO.esquirlas(P, dx, dy, nujApunta(P, dx, dy, angle, 22), { dmg: damage }); sfx('hit'); }); }],
  espada: [0.62, ({ P, angle, damage, en }) => en(4.6, () => { hitArc(P.x, P.y, angle, 54, 2.3, damage, { kb: 35 }); nujTiembla(3); sfx('hit'); })],
  muro: [0.75, ({ P, dx, dy, damage, en }) => en(4, () => { const m = NUJ_TIRO.muro(P, dx, dy); P.shield = Math.max(P.shield || 0, P.S.maxhp * (16 + 8 * tmGrowth(P)) / 100); P.shieldT = 6; addBuff(P, 'tm_prisma_wall', { defP: 25 }, 6); hitCircle(m.x, m.y, 38, damage, { stun: 0.6, kb: 30 }); nujTiembla(4); sfx('boom'); })],
  puas: [0.85, ({ P, damage, en }) => { en(5, () => { hitCircle(P.x, P.y, 38, damage, { stun: 0.9 }); nujTiembla(6); sfx('boom'); }); en(7, () => { hitCircle(P.x, P.y, 60, damage, { slow: 2 }); nujTiembla(3); }); }],
  // Céfiro
  embestida: [0.5, c => { const { P, dx, dy, angle, damage, en } = c, x = P.x, y = P.y, L = clamp(nujHasta(c, 100, 70) + 40, 60, 110); nujAvanza(c, 3, 7, L, 0.5); en(7.2, () => { const d = Math.hypot(P.x - x, P.y - y); hitArc((x + P.x) / 2, (y + P.y) / 2, angle, d / 2 + 22, 7, damage, { stun: 0.4 }); sfx('hit'); }); }],
  torbellino: [1, ({ P, damage, en }) => { for (let j = 0; j < 6; j++) en(2 + j * 1.15, () => { hitCircle(P.x, P.y, 42, damage, { kb: j < 5 ? -22 : 55 }); sfx('hit'); }); }],
  garras: [0.7, ({ P, angle, damage, en }) => { for (let j = 0; j < 6; j++) en(3 + j * 0.85, () => { hitArc(P.x, P.y, angle, 44, 1.5, damage, j === 5 ? { kb: 35 } : {}); if (j === 5) nujTiembla(3); sfx('hit'); }); }],
  sobremarcha: [0.65, ({ P, damage, en }) => en(5, () => { hitCircle(P.x, P.y, 54, damage, { stun: 0.6 }); addBuff(P, 'tm_cefiro_over', { aspdP: 40, spdP: 30, crit: 10 }, 7); nujTiembla(3); sfx('buff'); })],
  // Insecto
  baba: [0.6, ({ P, dx, dy, angle, damage, en }) => en(5, () => { NUJ_TIRO.baba(P, dx, dy, nujApunta(P, dx, dy, angle, 19), { dmg: damage, ex: 34, src: { poison: 4, slow: 3, root: 0.8 } }); sfx('hit'); })],
  aguijon: [0.6, ({ P, angle, damage, en }) => en(5, () => { hitArc(P.x, P.y, angle, 56, 0.9, damage, { poison: 6, critB: 15 }); nujTiembla(3); sfx('crit'); })],
  rafaga: [0.85, ({ P, angle, damage, en }) => { for (const f of [3.4, 5.4, 7.4]) en(f, () => { hitArc(P.x, P.y, angle, 78, 1.5, damage, { kb: 45, slow: 1 }); sfx('hit'); }); }],
  picada: [0.7, c => { const { P, dx, dy, damage, en } = c; nujAvanza(c, 3, 6, nujHasta(c, 90) + 8, 0.7); en(5.6, () => { hitCircle(P.x + dx * 18, P.y + dy * 14, 36, damage, { stun: 0.8, poison: 4 }); nujTiembla(4); sfx('boom'); }); }],
  // Forma pequeña
  plasma: [0.7, ({ P, angle, damage, en }) => { for (const f of [5, 6.1, 7.2]) en(f, () => { hitArc(P.x, P.y, angle, 104, 0.42, damage, {}); sfx('hit'); }); }],
  bomba: [0.6, ({ P, dx, dy, angle, damage, en }) => en(5, () => { const m = nearestMob(P.x, P.y, 130), d = m ? clamp(Math.hypot(m.x - P.x, m.y - P.y) - 8, 20, 110) : 78; NUJ_TIRO.bomba(P, dx, dy, nujApunta(P, dx, dy, angle, 12), { dmg: damage, ex: 46, spd: d / 0.46, src: { stun: 0.7, kb: 30 } }); })],
  voltereta: [0.6, c => { const { P, dx, dy, damage, en } = c; nujAvanza(c, 1.5, 7, clamp(nujHasta(c, 70, 50) + 10, 40, 80), 0.6); addBuff(P, 'tm_pequena_evade', { dodge: 20 }, 2); en(7, () => { hitCircle(P.x + dx * 12, P.y + dy * 8, 34, damage, { stun: 0.4 }); sfx('hit'); }); }],
  enfoque: [0.6, ({ P, en }) => en(3, () => { P.shield = Math.max(P.shield || 0, P.S.maxhp * 0.14); P.shieldT = 7; addBuff(P, 'tm_pequena_focus', { crit: 12, defP: 18, atkP: 15 }, 7); sfx('buff'); })],
  // Rastreador
  zarpazos: [0.75, ({ P, angle, damage, en }) => { for (const [f, r, o] of [[3, 50, {}], [5, 50, {}], [7.6, 62, { kb: 40 }]]) en(f, () => { hitArc(P.x, P.y, angle, r, 2, damage, o); if (o.kb) nujTiembla(4); sfx('hit'); }); }],
  salvaje: [0.6, c => { const { P, dx, dy, angle, damage, en } = c, x = P.x, y = P.y; nujAvanza(c, 3, 6, clamp(nujHasta(c, 100, 60) + 12, 40, 105), 0.6); en(6.2, () => { hitArc((x + P.x) / 2, (y + P.y) / 2, angle, Math.hypot(P.x - x, P.y - y) / 2 + 30, 7, damage, { stun: 0.8, kb: 35 }); nujTiembla(6); sfx('boom'); }); }, 'embestida'],
  rugido: [0.85, ({ P, angle, damage, en }) => en(4.6, () => { hitArc(P.x, P.y, angle, 108, 1.5, damage, { stun: 0.8, slow: 3, kb: 30 }); nujTiembla(6); sfx('boom'); })],
  rastro: [0.8, ({ P, damage, en }) => en(5.2, () => { hitCircle(P.x, P.y, 84, damage, { slow: 2 }); addBuff(P, 'tm_rastro', { crit: 12, spdP: 10 }, 8); for (const m of G.ents) if (m.type === 'mob' && !m.dying && m.map === G.map.id && Math.hypot(m.x - P.x, m.y - P.y) < 420) m.tmHuele = G.t + 8; sfx('buff'); })],
  // Bólido: rueda contra lo que toca; cada enemigo recibe el golpe al pasar por encima
  fuego: [0.8, c => { const { P, damage, en } = c, yo = new Set(), L = clamp(nujHasta(c, 130, 90) + 34, 60, 150); nujAvanza(c, 2.5, 8, L, 0.8); for (let f = 3; f <= 8; f++) en(f, () => nujArrolla(P, 27, damage, { ...NU_FUEGO, stun: 0.5, kb: 30 }, yo)); for (const f of NUJ_CUANDO.fuego) en(f * 10, () => NUJ_TIRO.fuego(P)); en(2.4, () => sfx('fire')); en(8.2, () => { hitCircle(P.x, P.y, 34, damage * 0.25, NU_FUEGO); nujTiembla(5); sfx('boom'); }); }],
  salto: [0.95, c => { const { P, damage, en } = c; nujAvanza(c, 2.5, 5.8, nujHasta(c, 110, 0), 0.95); en(6, () => { NUJ_TIRO.salto(P); hitCircle(P.x, P.y, 62, damage, { stun: 0.9, kb: 40 }); nujTiembla(9); sfx('boom'); }); }],
  tornado: [1.3, ({ P, damage, en }) => { for (let j = 0; j < 7; j++) en(2.2 + j * 1.05, () => { hitCircle(P.x, P.y, 76, damage, { kb: j < 6 ? -34 : 70, slow: 1 }); if (j === 6) nujTiembla(5); sfx('hit'); }); }],
  zigzag: [0.9, c => { const { P, dx, dy, damage, en } = c, L = clamp(nujHasta(c, 110, 70) + 40, 70, 140); P.ifr = Math.max(P.ifr || 0, 0.75);
    for (let q = 0; q < 4; q++) { const yo = new Set(), m = (q % 2 ? -1 : 1) * (q === 0 || q === 3 ? 22 : 44); for (let j = 0; j < 4; j++) en(2 + (q + j / 4) * 1.75, () => { moveEnt(G.map, P, (dx * L / 4 - dy * m) / 4, (dy * L / 4 + dx * m) / 4); nujArrolla(P, 30, damage, { stun: 0.25, kb: 12 }, yo); if (j === 3) { tmjFx('bolido', 'choque', P.x + dy * -Math.sign(m) * 16, P.y - 8 + dx * Math.sign(m) * 14, 0.28, { light: 50 }); nujTiembla(3); sfx('hit'); } }); } }],
  // Zarzal
  latigo: [0.8, ({ P, angle, damage, en }) => { for (const [f, o] of [[4, {}], [7, { kb: -40, slow: 2 }]]) en(f, () => { hitArc(P.x, P.y, angle, 98, 0.7, damage, o); nujTiembla(3); sfx('hit'); }); }],
  esferas: [0.7, ({ P, dx, dy, angle, damage, en }) => en(5, () => { const m = nearestMob(P.x, P.y, 140), d = m ? clamp(Math.hypot(m.x - P.x, m.y - P.y) - 10, 26, 120) : 84; NUJ_TIRO.esferas(P, dx, dy, nujApunta(P, dx, dy, angle, 14), { dmg: damage, ex: 44, spd: d / 0.46, src: { stun: 0.4, kb: 16 } }); sfx('fire'); })],
  enredadera: [0.85, ({ P, damage, en }) => en(5, () => { hitCircle(P.x, P.y, 78, damage, { root: ZA_ATRAPA, slow: ZA_ATRAPA }); zaAtrapa(P, 84); nujTiembla(4); sfx('boom'); })],
  zarzas: [0.95, ({ P, damage, en }) => { en(5.4, () => { hitCircle(P.x, P.y, 44, damage, { stun: 0.6 }); nujTiembla(7); sfx('boom'); }); en(6.6, () => { hitCircle(P.x, P.y, 72, damage, { root: 1.2, poison: 4 }); zaAtrapa(P, 78); nujTiembla(5); sfx('hit'); }); }],
  // Lobezno
  desgarro: [0.75, ({ P, angle, damage, en }) => { for (const [f, r, o] of [[3, 54, {}], [5.6, 54, {}], [8, 64, { kb: 30, slow: 2 }]]) en(f, () => { hitArc(P.x, P.y, angle, r, 2, damage, o); nujTiembla(o.kb ? 5 : 2); sfx(o.kb ? 'crit' : 'hit'); }); }],
  aullido: [0.95, ({ P, angle, damage, en }) => { for (const [f, r] of [[4.4, 66], [6, 96], [7.6, 118]]) en(f, () => { hitArc(P.x, P.y, angle, r, 1.25, damage, { stun: 0.7, slow: 2, kb: r > 100 ? 26 : 0 }); nujTiembla(5); sfx('boom'); }); }],
  caceria: [0.7, c => { const { P, dx, dy, damage, en } = c, yo = new Set(); nujAvanza(c, 3, 6.4, clamp(nujHasta(c, 120, 80) + 10, 50, 125), 0.7); for (const f of [4, 5, 6]) en(f, () => nujArrolla(P, 24, damage, { stun: 0.6, kb: 24 }, yo)); en(6.3, () => { hitCircle(P.x + dx * 22, P.y + dy * 18, 30, damage * 0.4, { critB: 15 }); addBuff(P, 'tm_lobezno_caza', { spdP: 40, crit: 8, dodge: 6 }, 9); nujTiembla(4); sfx('crit'); }); }],
  luna: [0.95, ({ P, damage, en }) => { en(3, () => sfx('buff')); en(7, () => { hitCircle(P.x, P.y, 82, damage, { stun: 0.9, slow: 2 }); addBuff(P, 'tm_lobezno_luna', { atkP: 12, defP: 12 }, 8); if (!pvpOn()) P.hp = Math.min(P.S.maxhp, P.hp + P.S.maxhp * 0.08); nujTiembla(6); sfx('boom'); }); }],
  // Abisal
  mordisco: [0.6, ({ P, angle, damage, en }) => en(5, () => { if (hitArc(P.x, P.y, angle, 60, 1.2, damage, { critB: 15, root: 0.8 })) P.hp = Math.min(P.S.maxhp, P.hp + (pvpOn() ? 0 : P.S.maxhp * 0.03)); nujTiembla(4); sfx('crit'); })],
  marea: [0.65, ({ P, dx, dy, angle, damage, en }) => en(5, () => { NUJ_TIRO.marea(P, dx, dy, nujApunta(P, dx, dy, angle, 24), { dmg: damage, slow: 2, kb: 25 }); sfx('hit'); })],
  remolino: [1, ({ P, damage, en }) => { for (let j = 0; j < 5; j++) en(2.4 + j * 1.25, () => { hitCircle(P.x, P.y, 60, damage, { kb: -28, slow: 1 }); sfx('hit'); }); }],
  senuelo: [0.85, ({ P, damage, en }) => en(5.4, () => { hitCircle(P.x, P.y, 76, damage, { stun: 1.3, kb: -45 }); nujTiembla(3); sfx('buff'); })]
};
GSIS.push(['tm844', L2('Transmutador: las dieciséis formas', 'Transmuter: the sixteen forms'), () => [
  L2('Toca ⌚ Transformar y gira el dial con el dedo, con las flechas o tocando una cara. Verás la forma, sus técnicas, su daño, su aguante y la vida que te da a tu nivel.', 'Tap ⌚ Transform and spin the dial with your finger, with the arrows or by tapping a face. You will see the form, its techniques, its damage, its toughness and the health it gives you at your level.'),
  L2('Todas crecen con tu nivel, y también la vida extra. Forma pequeña: poco daño, ágil y con escudo. Insecto: vuela, frena y envenena. Céfiro: la más rápida. Ascua: fuego a distancia y en área. Prisma: la que más aguanta; su muro frena a los enemigos y para sus disparos.', 'They all grow with your level, and so does the extra health. Small form: low damage, agile and shielded. Insect: flies, slows and poisons. Zephyr: the fastest. Ember: ranged and area fire. Prism: the toughest; its wall slows enemies and stops their shots.'),
  L2('Coloso y Titán Astral son las que más daño hacen, pero son más lentas.', 'Colossus and Astral Titan deal the most damage, but they are slower.'),
  L2('Todas las formas caben en una sola página del dial. El Rastreador (nivel 50) huele y marca a los enemigos cercanos, y el Abisal (nivel 100) se cura y corre más en agua, lluvia o nieve. Cada una tiene su pasiva, escrita en el dial.', 'Every form fits on a single dial page. The Tracker (level 50) smells and marks nearby enemies, and the Abyssal (level 100) heals and runs faster in water, rain or snow. Each one has its own passive, written on the dial.'),
  L2('Bólido es la más resistente y una de las que más daño hace. Ataca cerrada en una bola: mientras rueda recibe menos daño y va más rápido.', 'Bolide is the toughest and one of the strongest in damage. It attacks closed into a ball: while it rolls it takes less damage and moves faster.'),
  L2('Zarzal (nivel 150) es la que mejor atrapa: Enredadera deja quietos a todos los de cerca y las esferas de sus hombros explotan. De día, al aire libre, se cura poco a poco.', 'Bramble (level 150) is the best at trapping: Creeping vines hold everyone nearby in place and the orbs on its shoulders explode. By day, outdoors, it heals little by little.'),
  L2('Lobezno (nivel 200) es la tercera que más vida da. Su Aullido sónico sale de la boca y aturde en cono; con A cuatro patas salta sobre la presa y luego corre un 40 % más durante 9 segundos.', 'Wolfling (level 200) is the third in extra health. Its Sonic howl comes from its mouth and stuns in a cone; with On all fours it leaps at its prey and then runs 40% faster for 9 seconds.'),
  L2('Circuito (nivel 250 y 50 de ADN del Doctor Animal) es la segunda que más vida da y la tercera que más daño hace. Sus golpes llegan lejos, asimila los robots del bosque de Bellwood y con Modo tanque cambia sus cuatro técnicas durante 20 segundos: cañonazo, misiles, megarrayo y volver.', 'Circuit (level 250 and 50 of Doctor Animal\'s DNA) is the second in extra health and the third in damage. Its punches reach far, it assimilates the robots in Bellwood Forest and Tank mode swaps its four techniques for 20 seconds: cannon shot, missiles, mega beam and going back.'),
  L2('Espectro (nivel 60 y 50 de ADN del payaso del circo) flota y nada lo frena. Con Intangible los golpes de los enemigos lo atraviesan 3,5 segundos, y al abrirse sus tentáculos dañan y paralizan a todos los de cerca.', 'Specter (level 60 and 50 of the circus clown\'s DNA) floats and nothing slows it. With Intangible, enemy hits pass through it for 3.5 seconds, and when it opens up its tentacles damage and paralyze everyone nearby.'),
  tmAdnComo('bolido'), tmAdnComo('circuito'), tmAdnComo('espectro'),
  L2('El Brazalete tiene batería: 3 minutos de forma con el 100 %. En forma humana se recarga sola, 50 segundos desde cero. Si la guardas antes de que se acabe, puedes volver a usarla con lo que quede; si se agota, hay que esperar a que se llene.', 'The Bracelet has a battery: 3 minutes of form with 100%. In human form it recharges by itself, 50 seconds from zero. If you change back before it runs out you can use it again with what is left; if it runs dry, you have to wait until it is full.')], () => null]);
