// ============================================================
// 8.24 (las dos ediciones) · ENEMIGOS ESCULPIDOS. Sergio: «esos enemigos hazlos así, usando este nuevo detallado pixel
// art… que no cause lag, animado en ataques y todo». Todos los dibujos HD de la 7.10/7.11 (menos los slimes y la nube
// viva, que se quedan como estaban) pasan a la técnica del Guardián Astado: frente, perfil y espalda de verdad, 8 cuadros
// de caminata, 8 de ataque, 4 de reposo y golpe. Los dibujos salen de tools/art/px3d. No cambian vida, daño, movimientos,
// alcance ni botín.
// Cómo carga (PX3) para no dar tirones:
// - Al abrir solo se lee una miniatura de cada uno (un cuadro quieto): bestiario, retratos y mientras carga la hoja.
// - La hoja (webp) se descodifica fuera del hilo principal, de una en una, cuando hay un campamento o jefe cerca o un
//   enemigo de ese tipo en el mapa, y se suelta a los 40 s de no usarse.
// - Cada fotograma se recorta la primera vez que se dibuja en un lienzo pequeño: por cuadro solo viaja ese trozo a la GPU.
// ============================================================
const PX3 = { atl: {}, st: {}, lu: {}, q: [], busy: 0, vars: {}, wmini: 0 };
const PX3_ONE = { walk: 0, atk: 0, idle: 0, hurt: 0 }, PX3_ONEF = { walk: 1, atk: 1, idle: 1, hurt: 1 };
const PX3_IDX = { walk: 0, atk: 8, idle: 15, hurt: 19 }, PX3_FR = { walk: 8, atk: 8, idle: 4, hurt: 1 };
// el atlas existe siempre (las entidades lo guardan); al cargar o soltar la hoja cambian img, idx y frames del mismo objeto
function px3Atlas(id) {
  if (PX3.atl[id]) return PX3.atl[id]; const S = PX3_SRC[id], I = new Image(); I.src = S.mini;
  return PX3.atl[id] = { px3: id, img: I, mini: I, bm: null, fr: new Map(), idx: PX3_ONE, frames: PX3_ONEF, fw: S.w >> 1, fh: S.h >> 1, ax: S.w >> 2, ay: S.ay >> 1, combatWidth: S.cw || 0, vh: S.vh || 0, blitHD(c, col, row, x, y, w, h) { px3Blit(c, this, col, row, x, y, w, h); } };
}
for (const id in PX3_SRC) px3Atlas(id);
// 8.26: en la versión descargada la hoja es '@<paquete>' y sale de IndexedDB ya en binario (ver «juego en paquetes» en 6zv_update.js)
const px3Bm = async (src, id) => { let u;
  if (src[0] === '@') { const q = src.slice(1).split(':'); u = await pkRead(+q[0], q[1] || id); if (!u) throw new Error('sin paquete'); } else { const s = atob(src.slice(src.indexOf(',') + 1)), n = s.length; u = new Uint8Array(n); for (let i = 0; i < n; i++) u[i] = s.charCodeAt(i); }
  const b = new Blob([u], { type: 'image/webp' }); if (typeof createImageBitmap === 'function') return createImageBitmap(b);
  return new Promise((ok, no) => { const I = new Image(), l = URL.createObjectURL(b); I.onload = () => ok(I); I.onerror = no; I.src = l; }); };
// 8.30: en estas hojas el pie avanzaba apoyado y volvía por el aire (parecía andar hacia atrás): su caminata se pasa al revés.
// Las hojas horneadas desde la 8.30 llevan `pf: 1` (pies ya corregidos en el taller) y no necesitan esto.
const PX3_REV = new Set(('ajolote_dorado ajolote_negro ajolote_rosa arana arana_abismo arana_cueva arana_hilo arana_vertigo aranacristal araña_mastil araña_playa cangrejo cangrejo_ancla cangrejo_ermitano cangrejo_g cangrejo_mutante cb_alacran cb_dunas cb_escorpion draco_alado escarabajo_ambar escarabajo_brasa escarabajo_cielo escarabajo_perla escarabajo_reloj escorp_abismo escorp_brasa escorp_rey escorpcristal escorpion hongo_andante ignaroth ix_arana ix_coatl ix_escarabajo kragg lobohielo lobosombra mantis_jade oso reina_aracnida rey_cangrejo rey_grifo_aurion sahrak salamandra salamandra_azul salamandra_ignea salamandra_v sv_arana sv_aranab sv_aranac sv_hongob').split(' ').filter(id => PX3_SRC[id] && !PX3_SRC[id].pf));
// recorta el cuadro (col, fila del juego) de la hoja en `g`, a escala k; la fila derecha es la izquierda en espejo, salvo en las hojas de 4 filas (nr: 4, 8.75), que traen la suya
function px3Cell(g, A, col, row, dx, dy, k) { if (col && col < 8 && PX3_REV.has(A.px3)) col = 8 - col; const S = PX3_SRC[A.px3], c = S.c || 20, r = (row === 3 ? 2 : row === 0 ? 0 : row === 2 && S.nr === 4 ? 3 : 1) + 3 * Math.floor(col / c), sx = (col % c) * S.w, sy = r * S.h, w = S.w * k, h = S.h * k;
  if (row === 2 && S.nr !== 4) { g.save(); g.translate(dx + w, dy); g.scale(-1, 1); g.drawImage(A.bm, sx, sy, S.w, S.h, 0, 0, w, h); g.restore(); } else g.drawImage(A.bm, sx, sy, S.w, S.h, dx, dy, w, h); }
const px3Cv = (w, h) => { const c = mkCanvas(w, h), g = c.getContext('2d', { willReadFrequently: true }) || c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };
function px3Frame(A, col, row) { const k = row * 32 + col; let f = A.fr.get(k); if (f) return f; const B = PX3.atl[A.px3];
  if (A !== B) { const o = px3Frame(B, col, row); f = A.tx ? A.tx(o) : o; } else { const S = PX3_SRC[A.px3], [c, g] = px3Cv(S.w, S.h); px3Cell(g, A, col, row, 0, 0, 1); f = c; }
  A.fr.set(k, f); return f; }
function px3Blit(c, A, col, row, x, y, w, h) { const B = PX3.atl[A.px3]; A.lu = G.t;
  if (!B.bm) { if (A.img && A.img.width) c.drawImage(A.img, 0, 0, A.img.width, A.img.height, x, y, w, h); return; }   // cargando: miniatura quieta
  if (nitEsc() > 1 && (NIT.on || !OPT.on)) { if (A.esp && col > 7 && col < 15) col = 19 + [1, 1, 2, 3, 4, 5, 6][col - 8]; const f = px3Frame(A, col, row); c.drawImage(f, 0, 0, f.width, f.height, x, y, w, h); return; }
  c.drawImage(A.img, col * A.fw, row * A.fh, A.fw, A.fh, x, y, w, h); }
hookAround('atlasBlit', (next, c, A, col, row, x, y, w, h) => A && A.px3 ? px3Blit(c, A, col, row, x, y, w, h) : next(c, A, col, row, x, y, w, h));
hookAround('mobAtlasFor', (next, art) => { if (art) { if (art[0] === 'px3') return px3Atlas(art[1]); const h = art[4] && art[4].hi; if (typeof h === 'string' && h.startsWith('px3:')) return px3Atlas(h.slice(4)); } return next(art); });
function px3Load(id) { if (!PX3_SRC[id] || PX3.st[id]) return; const s = PX3_SRC[id].src; if (s[0] === '@' && !PK.ok[s.slice(1)]) return;   // el paquete aún no ha llegado: px3Tick lo vuelve a pedir
  PX3.st[id] = 1; PX3.q.push(id); px3Go(); }
function px3Go() { if (PX3.busy || !PX3.q.length) return; PX3.busy = 1; const id = PX3.q.shift(), A = px3Atlas(id), S = PX3_SRC[id], end = () => { PX3.busy = 0; setTimeout(px3Go, 60); };
  px3Bm(S.src, id).then(bm => {
    // hoja a media resolución (modo optimizado, destello de golpe): se arma por filas en ratos distintos
    const [img, g] = px3Cv(A.fw * 20, A.fh * 4); g.imageSmoothingEnabled = true; let r = 0;
    const T = { px3: id, bm }, step = () => { for (let c = 0; c < 20; c++) px3Cell(g, T, c, r, c * A.fw, r * A.fh, 0.5); if (++r < 4) { setTimeout(step, 16); return; }
      A.bm = bm; A.img = img; A.idx = PX3_IDX; A.frames = PX3_FR; PX3.st[id] = 2; px3Sync(id); end(); };
    setTimeout(step, 0);
  }).catch(e => { PX3.st[id] = 0; PX3.lu[id] = 0; errOnce('px3 ' + id, e); end(); }); }
function px3Free(id) { const A = PX3.atl[id]; if (PX3.st[id] !== 2) return; if (A.bm && A.bm.close) A.bm.close(); A.bm = null; A.img = A.mini; A.idx = PX3_ONE; A.frames = PX3_ONEF; A.fr.clear(); PX3.st[id] = 0; px3Sync(id); }
// copias teñidas (almas invocadas, Luna de Sangre, corruptos…): el mismo dibujo con cada cuadro teñido una sola vez
function px3Var(A, key, tx) { const id = A.px3, M = PX3.vars[id] || (PX3.vars[id] = {}); if (M[key]) return M[key]; const B = M[key] = Object.assign({}, PX3.atl[id], { fr: new Map(), tx, src: null });
  Object.defineProperty(B, 'img', { get() { const s = PX3.atl[id].img; if (this.src !== s || !this.cv) { if (!s.width) return s; this.src = s; this.cv = tx(s); } return this.cv; }, configurable: true, enumerable: true }); return B; }
function px3Sync(id) { const A = PX3.atl[id]; for (const k in PX3.vars[id] || {}) { const B = PX3.vars[id][k]; B.bm = A.bm; B.idx = A.idx; B.frames = A.frames; B.fr.clear(); } }
hookAround('tintAtlas', (next, A, f) => A && A.px3 ? px3Var(A, f, s => tintCanvas(s, f)) : next(A, f));
function px3Soul(s) { const c = mkCanvas(s.width, s.height), x = c.getContext('2d'); x.drawImage(s, 0, 0); x.globalCompositeOperation = 'color'; x.fillStyle = '#3a8cff'; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'screen'; x.fillStyle = 'rgba(30,70,140,0.55)'; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(s, 0, 0); return c; }
hookAround('soulAtlas', (next, D) => { const A = D && D.art && mobAtlasFor(D.art); return A && A.px3 ? px3Var(A, 'alma', px3Soul) : next(D); });
hookAfter('a7Free', () => { for (const id in PX3.atl) { PX3.atl[id].fr.clear(); for (const k in PX3.vars[id] || {}) PX3.vars[id][k].fr.clear(); } });

// ---------- a quién se le pone ----------
const PX3_OF = D => { const h = D && D.art && (D.art[0] === 'px3' ? 'px3:' + D.art[1] : D.art[4] && D.art[4].hi); return typeof h === 'string' && h.startsWith('px3:') ? h.slice(4) : null; };
// 8.30: estos conservan su lámina y tienen además su versión esculpida: cada uno que aparece lleva una de las dos al azar (50 %). No salen más enemigos.
const PX3_DOBLE = new Set('golem golemcristal golem_hierro golem_obs golem_rojo golem_vacio tsp_golemito golemhielo tsp_golem lobo_nocturno'.split(' ').filter(id => PX3_SRC[id]));
for (const id in PX3_SRC) if (id !== 'astado' && !PX3_DOBLE.has(id)) for (const D of [BOSSES[id], MOBS[id]]) { if (!D || !Array.isArray(D.art)) continue; D.art = D.art.slice(); D.art[4] = Object.assign({}, D.art[4], { hi: 'px3:' + id }); }
// la barra de vida y los números van a la altura del dibujo, no de su cuadro (que deja sitio para el ataque)
hookAfter('spawnMob', e => { if (e && PX3_DOBLE.has(e.mid) && e.atlas && e.atlas === mobAtlasFor(e.def.art) && Math.random() < 0.5) e.atlas = px3Atlas(e.mid);
  const A = e && e.atlas; if (!A || !A.px3) return; if (A.vh) e.hgt = Math.round(A.vh * (e.scale || 1)); PX3.lu[A.px3] = performance.now(); px3Load(A.px3); });
// 8 cuadros de caminata en lugar de 4: pasan más rápido para que los pies sigan el paso
hookAfter('updateMob', (r, m, dt) => { if (m && m.anim === 'walk' && m.atlas && m.atlas.px3 && m.atlas.bm) m.at += dt * (m.boss ? 0.3 : 0.6); });
// qué hojas hacen falta: enemigos en el mapa, y campamentos y jefes a los que te acercas
function px3Tick() { const P = G.P, W = G.world; if (!P || document.hidden) return; const now = performance.now(), use = (id, y) => { if (!id) return; PX3.lu[id] = now; if (y !== 0) px3Load(id); };
  for (const e of G.ents) if (e && e.atlas && e.atlas.px3 && !e.remove) use(e.atlas.px3);
  if (W && P.map === 'world') { const px = P.x / 16, py = P.y / 16; for (const b of W.bosses || []) if (Math.abs(b.x - px) + Math.abs(b.y - py) < 50) use(PX3_DOBLE.has(b.id) ? b.id : PX3_OF(BOSSES[b.id])); for (const c of W.camps || []) if (Math.abs(c.x - px) + Math.abs(c.y - py) < 45) use(PX3_DOBLE.has(c.mob) ? c.mob : PX3_OF(MOBS[c.mob])); }
  for (const id in PX3.st) if (PX3.st[id] === 2 && now - (PX3.lu[id] || 0) > 40000) px3Free(id); }
setInterval(() => { try { px3Tick(); } catch (e) { errOnce('px3t', e); } }, 700);
// 8.26: los que venían de una imagen estirada (r143) conservan su efecto de ataque; el golpe cae en el cuadro 4 de 8
const PX3_FX = { yeti: ['Yeti', 'beast'], ciervo: ['Ciervo Astral', 'beast'], lagarto: ['Guerrero Lagarto', 'legs'], pirata_fantasma: ['Pirata Fantasma', 'legs'] };
// 8.32: los 21 de lámina rehechos enteros conservan también su efecto (hoja e identificador antiguos: de ahí salen el color y la forma)
Object.assign(PX3_FX, { hongo: ['Hongo Saltarín', 'float', 1, 'hongo'], hongo_v: ['Hongo Venenoso', 'float', 1, 'hongo_v'], minero_esp: ['Minero Fantasma', 'legs', 1, 'minero_esp'], libelula_reina: ['Fuego Fatuo del Pantano', 'float', 2, 'libelula_reina'], fungido: ['Fúngido Errante', 'float', 3, 'fungido'], centinela_aeris: ['Centinela de Aeris', 'legs', 4, 'centinela_aeris'], alce_velado: ['Alce Velado', 'beast', 5, 'alce_velado'], arana_portal: ['Araña del Portal', 'insect', 6, 'arana_portal'], yarak: ['Yarak, el Gran Simio', 'beast', 9, 'B_yarak'], volcanus: ['Volcanus, Titán de Fuego', 'legs', 9, 'B_volcanus'], devorador_carmesi: ['Devorador Carmesí', 'legs', 10, 'B_devorador_carmesi'], reina_arpia: ['Kaelyra, Reina de las Arpías', 'wing', 10, 'B_reina_arpia'], archidemonio: ['Baalzor, el Archidemonio', 'legs', 11, 'B_archidemonio'], sin_nombre: ['El Sin Nombre', 'legs', 11, 'B_sin_nombre'], rey_sol_ixtal: ['Tonatiuh, el Rey Sol de Ixtal', 'legs', 11, 'B_rey_sol_ixtal'], alfa_nocturno: ['Alfa Nocturno', 'legs', 12, 'B_alfa_nocturno'], senor_tormentas: ['Señor de las Tormentas', 'legs', 12, 'B_senor_tormentas'], lienzo_blanco: ['El Lienzo en Blanco', 'float', 12, 'B_lienzo_blanco'], eco_vencido: ['Eco del Vencido', 'legs', 12, 'B_eco_vencido'], fragmento_sin_color: ['El Fragmento sin Color', 'float', 13, 'B_fragmento_sin_color'], sierpe_lienzo: ['La Sierpe de Tormenta', 'swim', 13, 'B_sierpe_lienzo'] });
for (const id in PX3_FX) { const q = PX3_FX[id]; PX3_FX[id] = { id: q[3] || id, name: q[0], sheet: q[2] || 1, movement: q[1] }; }
for (const id of PX3_DOBLE) { const q = R143_OF.get(id) || R143_OF.get('B_' + id); if (q) PX3_FX[id] = q; }   // el mismo efecto de golpe que su lámina
hookAfter('drawEnt', (r, e, cx, cy) => { const A = e && e.atlas; if (!A || !A.px3 || e.anim !== 'atk' || e.dying || e.remove) return; const S = PX3_FX[A.px3], f = (e.af || 0) - 3; if (!S || f < 0 || f > 3 || !A.bm) return;
  const s = (A.combatWidth || 48) / 144 * (e.scale || 1); ctx.drawImage(r143Effect(S, e.dir || 'down', f), Math.round(e.x - cx - 96 * s), Math.round(e.y - cy - (e.z || 0) - 132 * s), 192 * s, 192 * s); });
