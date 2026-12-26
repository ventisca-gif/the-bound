// ============================================================
// 8.43 (solo APK de amigos) · COLOSO NUEVO. Sergio: «renovar el coloso de Transmutador… crea iconos, sus habilidades…
// uno que lance una roca, otro golpe al suelo, otro un aplauso sónico». El dibujo sale de tools/art/coloso (hoja webp a 2×):
// reposo y caminata de 8 cuadros y cuatro ataques de 12, en las cuatro vistas. Los efectos van en capa aparte.
// Sin lag: la hoja se descodifica fuera del hilo principal solo si alguien usa la forma, cada cuadro se recorta una vez
// en un lienzo pequeño (máx. 200) y todo se suelta a los 40 s de no usarse.
// ============================================================
const CBJ = { bm: null, st: 0, lu: 0, fr: new Map(), fw: 150, fh: 136, ax: 75, ay: 125, max: 200, mini: new Image() };
CBJ.mini.src = CBH_SRC.mini;
TM_ICONS.push(...CBH_SRC.ic);   // 5 golpes · 6 roca · 7 suelo · 8 aplauso
const CBJ_ANIM = { golpes: 12, roca: 12, suelo: 12, palmada: 12 }, CBJ_KEYS = Object.keys(CBJ_ANIM);
function cbjLoad() { if (CBJ.st) return; CBJ.st = 1; px3Bm(CBH_SRC.src, 'coloso').then(b => { CBJ.bm = b; CBJ.st = 2; CBJ.lu = performance.now(); }).catch(e => { CBJ.st = 0; errOnce('coloso', e); }); }
function cbjFree() { if (CBJ.st !== 2) return; if (CBJ.bm.close) CBJ.bm.close(); CBJ.bm = null; CBJ.st = 0; CBJ.fr.clear(); }
function cbjFrame(k) { let c = CBJ.fr.get(k); if (c) return c; const f = CBH_SRC.f[k]; if (!f || !CBJ.bm) return null; const [v, g] = px3Cv(f[2], f[3]); g.drawImage(CBJ.bm, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]);
  if (CBJ.fr.size >= CBJ.max) CBJ.fr.delete(CBJ.fr.keys().next().value); CBJ.fr.set(k, v); return v; }
// dibuja un cuadro con su ancla en (x, y), en unidades del mundo
function cbjPut(c, k, x, y, s = 1) { const f = CBH_SRC.f[k], v = f && cbjFrame(k); if (v) c.drawImage(v, x + f[4] / 2 * s, y + f[5] / 2 * s, f[2] / 2 * s, f[3] / 2 * s); return !!v; }

// ---------- atlas vivo: elige el cuadro según lo que hace su dueño ----------
function cbjAtlas(e) { cbjLoad(); if (e._cbAt) return e._cbAt; const idx = {}, frames = {}; for (const a of HERO_ANIMS) { idx[a] = 0; frames[a] = 1; }
  const A = { cb43: 1, img: mkCanvas(CBJ.fw, CBJ.fh * 4), fw: CBJ.fw, fh: CBJ.fh, ax: CBJ.ax, ay: CBJ.ay, idx, frames, vh: 84, drawPortrait(cv) { cbjPortrait(cv, true); }, grande(cv) { cbjPortrait(cv); } };
  if (e === G.P || e.type === 'remote') { Object.defineProperty(A, 'own', { value: e }); Object.defineProperty(e, '_cbAt', { value: A, configurable: true, enumerable: false }); }
  const g = A.img.getContext('2d'), I = CBJ.mini, f = CBH_SRC.f.c_idle_0_0, put = () => { for (let r = 0; r < 4; r++) g.drawImage(I, CBJ.ax + f[4] / 2, r * CBJ.fh + CBJ.ay + f[5] / 2, f[2] / 2, f[3] / 2); }; if (I.naturalWidth) put(); else I.addEventListener('load', put, { once: true });
  return A; }
// retratos: siempre a su tamaño real, sin encoger ni suavizar (Sergio: «que no se vea borroso»)
function cbjPortrait(cv, bust) { const I = CBJ.mini; if (!I.naturalWidth) { I.addEventListener('load', () => cbjPortrait(cv, bust), { once: true }); return; } const w = I.naturalWidth, h = I.naturalHeight;
  if (!bust) { cv.width = cv.height = Math.max(w, h) + 8; } const x = cv.getContext('2d'), W = cv.width, H = cv.height, k = bust ? Math.max(1, Math.floor(W / 64)) : 1; x.imageSmoothingEnabled = false; x.clearRect(0, 0, W, H); x.drawImage(I, Math.round((W - w * k) / 2), bust ? 3 : H - h - 4, w * k, h * k); }
function cbjPose(e) { // [animación, cuadro, efecto]
  if (!e) return ['idle', Math.floor(G.t * 7) % 8]; const s = e._cb;
  if (s) { const k = (G.t - s.t0) / s.dur; if (k >= 0 && k < 1) return [s.k, (s.a + Math.floor(k * s.n)) % 12, 1]; e._cb = null; }
  const lx = e._cbX ?? e.x, ly = e._cbY ?? e.y, d = Math.hypot(e.x - lx, e.y - ly); e._cbX = e.x; e._cbY = e.y; if (d < 24) e._cbD = (e._cbD || 0) + d;   // el pie avanza lo que anda el cuerpo
  if (e.anim === 'walk' || e.anim === 'dash' || e.anim === 'carryw') return ['walk', Math.floor((e._cbD || 0) / 5) % 8];
  if (['atk', 'chop', 'mine', 'fish', 'gather', 'dig'].includes(e.anim)) return ['golpes', Math.floor(G.t * 14) % 12, 1];
  return ['idle', Math.floor(G.t * 7) % 8]; }
hookAround('atlasBlit', (next, c, A, col, row, x, y, w, h) => {
  if (!A || !A.cb43) return next(c, A, col, row, x, y, w, h); const e = A.own; CBJ.lu = performance.now();
  if (e && WDA.active === e && !WDA.capture) cosAuraWorld(c, A, 0, row, x, y, w, h, e);   // aura cosmética comprada
  if (!CBJ.bm) { cbjLoad(); c.drawImage(A.img, 0, row * A.fh, A.fw, A.fh, x, y, w, h); return; }
  const s = w / A.fw, X = x + A.ax * s, Y = y + A.ay * s;
  if (e && (e.dead || e.anim === 'dead')) { c.save(); c.translate(X, Y - 14 * s); c.rotate(-Math.PI / 2); cbjPut(c, 'c_idle_0_0', 0, 42 * s, s); c.restore(); return; }
  const [a, f, fx] = cbjPose(e); cbjPut(c, `c_${a}_${row}_${f}`, X, Y, s); if (fx) cbjPut(c, `e_${a}_${row}_${f}`, X, Y, s);
  if (e && e.flash > 0) { const g = A.img.getContext('2d'); g.clearRect(0, row * A.fh, A.fw, A.fh); cbjPut(g, `c_${a}_${row}_${f}`, A.ax, row * A.fh + A.ay); }   // destello al recibir un golpe
});
hookAround('tmAtlas', (next, P = G.P) => tmFormId(P) === 'coloso' ? cbjAtlas(P) : next(P));
hookAround('battleFrame685', (next, A, ...a) => A && A.cb43 ? null : next(A, ...a));   // las heridas dibujadas congelaban la animación
// sombra y altura de gigante, y soltar la hoja si nadie la usa
hookAfter('updatePlayer', () => { const P = G.P, on = tmActive(P) && tmFormId(P) === 'coloso'; if (on !== !!P._cbSh) { P._cbSh = on; P.shR = on ? 17 : 6; if (on) P.hgt = 84; else { delete P.hgt; P._cb = null; } }
  if (CBJ.st === 2 && !on && performance.now() - CBJ.lu > 40000) cbjFree(); });
// el armario enseña la ropa en el cuerpo humano, también transformado
hookAround('drawWardrobePreview', (next, dt) => { const P = G.P; if (!P || !P.atlas || !P.atlas.cb43 || !tmActive(P)) return next(dt); const o = P.atlas; P.tmFire = false; try { P.atlas = playerAtlas(P); return next(dt); } finally { P.tmFire = true; P.atlas = o; } });
hookAfter('tmPickOpen', (_, open) => { if (open && G.P && G.P.app.tmForm === 'coloso') cbjLoad(); });

// ---------- combate ----------
// 8.43: el Transmutador era la clase con menos daño a nivel máximo; la maestría del Coloso crece más con el nivel.
const CBJ_MASTERY = [4.4, 3];
hookAround('tmMastery', (next, P, tech) => tmFormId(P) === 'coloso' ? 1 + (CBJ_MASTERY[tech ? 0 : 1] - 1) * tmGrowth(P) : next(P, tech));
// en PvP cada forma lleva su parte: PVP_CLS.transmutador sigue sirviendo a las otras seis (tools/dev/pvp.py lo tiene en cuenta)
const TM_PVP_FORM = { coloso: 0.5 };
function tmPvpMul(form) { return TM_PVP_FORM[form] || 1; }
hookAround('pvpHit', (next, r, dmg, ...a) => next(r, tmActive(G.P) ? dmg * tmPvpMul(tmFormId(G.P)) : dmg, ...a));
function cbjAct(P, k, dur, a = 0, n = 12) { P._cb = { k, t0: G.t, dur, a, n }; P._cbN = ((P._cbN || 0) + 1) % 1000; P.busy = Math.max(P.busy || 0, dur * 0.9); try { netPresence(true); } catch (e) { } }
hookAround('tmAttack', (next, P, i) => {
  if (i >= 0 || !tmActive(P) || tmFormId(P) !== 'coloso') return next(P, i);
  if (P.dead || P.job || P.fishing || P.busy > 0 || P.dawnHelm || P.atkCd > 0) return; P.atkCd = P.S.aspd;   // puñetazo: un brazo distinto cada vez
  const m = nearestMob(P.x, P.y, 60); if (m) P.dir = dirFromVec(m.x - P.x, m.y - P.y); const [dx, dy] = DIRV[P.dir], ang = Math.atan2(dy, dx), dmg = tmDamage(P, TM_FORMS.coloso.punch, false), map = G.map, j = P._cbP = ((P._cbP || 0) + 1) % 4;
  setAnim(P, 'atk'); P.loopAnim = false; P.combatT = G.t; cbjAct(P, 'golpes', 0.26, (j * 3 + 11) % 12, 4);
  delayAct(0.09, () => { if (G.P !== P || G.map !== map || P.dead || !tmActive(P)) return; if (hitArc(P.x, P.y, ang, 42, 1.7, dmg, { kb: 22 })) G.shake = Math.max(G.shake || 0, 1); }); sfx('hit'); });
hookBefore('tmExtraAttack', (c, name) => { if (name.slice(0, 3) !== 'cb_') return; cbjTech(c, name.slice(3)); return HOOK_SKIP; });
function cbjTech({ P, dx, dy, angle, damage, later, ex, ey }, k) {
  const shake = v => { G.shake = Math.max(G.shake || 0, v); };
  if (k === 'golpes') { cbjAct(P, k, 0.62); for (let j = 0; j < 4; j++) later(0.07 + j * 0.155, () => { hitArc(P.x, P.y, angle, 48, 1.7, damage, { kb: j === 3 ? 55 : 4 }); shake(j === 3 ? 3 : 1.5); sfx('hit'); }); }
  if (k === 'roca') { cbjAct(P, k, 0.78); later(0.52, () => { const m = nearestMob(P.x, P.y, 190), a = m ? Math.atan2(m.y - P.y - dy * 14, m.x - P.x - dx * 24) : angle; sfx('hit');
    spawnProj('p', P.x + dx * 24, P.y + dy * 14, a, { spd: 270, dmg: damage, art: 'cbroca', ex: 40, life: 0.72, z: 54, shR: 11 }); }); }
  if (k === 'suelo') { cbjAct(P, k, 0.8); later(0.34, () => { const x = P.x + dx * 14, y = P.y + dy * 9 + 2; hitCircle(x, y, 60, damage, { stun: 1, kb: 30 }); addFx({ type: 'cbfx', k: 'grieta', n: 9, x, y, dur: 1.15, ground: 1 }); addFx({ type: 'cbfx', k: 'alza', n: 9, x, y: y + 1, dur: 0.72, light: 90 }); shake(7); sfx('boom'); }); }
  if (k === 'palmada') { cbjAct(P, k, 0.72); later(0.3, () => { hitArc(P.x, P.y, angle, 118, 1.35, damage, { stun: 0.8, kb: 75, slow: 2 }); addBuff(P, 'tm_coloso_roar', { atkP: 25 }, 7); addFx({ type: 'cbfx', k: 'onda', n: 10, r: DIRI[P.dir], x: P.x, y: P.y - (dy < 0 ? 52 : dy > 0 ? 22 : 38), dur: 0.5, light: 80 }); shake(4); sfx('boom'); }); }
}
hookAround('drawFx', (next, f, cx, cy) => { if (f.type !== 'cbfx') return next(f, cx, cy); cbjPut(ctx, `f_${f.k}_${f.r || 0}_${Math.min(f.n - 1, Math.floor(f.t / f.dur * f.n))}`, Math.round(f.x - cx), Math.round(f.y - cy)); });
hookAround('drawProj', (next, e, cx, cy) => { if (e.art !== 'cbroca') return next(e, cx, cy); const k = Math.min(1, e.t / 0.5), z = 54 * (1 - k * k) + 13 * k + Math.sin(k * Math.PI) * 8, r = Math.floor(e.t * 18) % 8;   // cae en arco y rueda
  cbjPut(ctx, `f_piedra_0_${Math.cos(e.ang) < 0 ? (8 - r) % 8 : r}`, Math.round(e.x - cx), Math.round(e.y - cy - z)); if (e.t > 0.4 && Math.random() < 0.35) part(e.x, e.y, { vz: 10, life: 0.4, c: '#a8977e', s: 2 }); });
hookAround('explode', (next, e) => { if (!e || e.art !== 'cbroca') return next(e); if (e.boomed) return; e.boomed = 1; hitCircle(e.x, e.y, e.ex, e.dmg, { stun: 0.7, kb: 45 }); addFx({ type: 'cbfx', k: 'estalla', n: 7, x: e.x, y: e.y, dur: 0.5, light: 80 }); G.shake = Math.max(G.shake || 0, 4); sfx('boom'); });
hookAfter('pvpProj', (_, e) => { if (e && e.art === 'cbroca' && e.remove) { addFx({ type: 'cbfx', k: 'estalla', n: 7, x: e.x, y: e.y, dur: 0.5, light: 80 }); sfx('boom'); } });

// ---------- online y multijugador local: los demás ven la forma (todas las del Brazalete) y los ataques del Coloso ----------
hookAfter('extraPresence', (_, o) => { const P = G.P; if (!tmActive(P)) return; o.tmf = tmFormId(P); const s = P._cb; if (s && o.tmf === 'coloso' && G.t - s.t0 < s.dur) o.tma = [CBJ_KEYS.indexOf(s.k), P._cbN, s.a, s.n, Math.round(s.dur * 100)]; });
hookAround('remoteAtlas', (next, r, ...a) => r && r.tmf ? tmAtlas(r) : next(r, ...a));
hookAfter('upsertRemote', (_, p) => { const r = p && G.remote.get(p.peer), pr = p && p.presence; if (!r || !pr) return; const f = pr.c === 'transmutador' && pr.s !== 'dead' && typeof pr.tmf === 'string' && Object.hasOwn(TM_FORMS, pr.tmf) ? pr.tmf : null;
  if ((r.tmf || null) !== f) { r.tmf = f; if (f) r.app.tmForm = f; r.atlas = remoteAtlas(r); r.shR = f === 'coloso' ? 17 : 6; r.hgt = f === 'coloso' ? 84 : f === 'astral' ? 72 : undefined; }
  const t = pr.tma; if (f === 'coloso' && Array.isArray(t) && t[1] !== r._cbN && CBJ_KEYS[t[0]]) { r._cbN = t[1]; const k = CBJ_KEYS[t[0]], dur = clamp(+t[4] || 60, 10, 120) / 100; r._cb = { k, t0: G.t, dur, a: clamp(t[2] | 0, 0, 11), n: clamp(t[3] | 0, 1, 12) };
    const [dx, dy] = DIRV[r.dir] || [0, 1], fx = (d, o) => setTimeout(() => { if (r.map === G.map.id) addFx({ type: 'cbfx', x: r.x, y: r.y, ...o() }); }, d);   // solo dibujo: el daño lo calcula quien ataca
    if (k === 'suelo') fx(340, () => { addFx({ type: 'cbfx', k: 'grieta', n: 9, x: r.x + dx * 14, y: r.y + dy * 9 + 2, dur: 1.15, ground: 1 }); return { k: 'alza', n: 9, x: r.x + dx * 14, y: r.y + dy * 9 + 3, dur: 0.72 }; });
    if (k === 'palmada') fx(300, () => ({ k: 'onda', n: 10, r: DIRI[r.dir] || 0, y: r.y - (dy < 0 ? 52 : dy > 0 ? 22 : 38), dur: 0.5 }));
    if (k === 'roca') setTimeout(() => { if (r.map === G.map.id) spawnProj('r', r.x + dx * 24, r.y + dy * 14, Math.atan2(dy, dx), { spd: 270, dmg: 0, art: 'cbroca', life: 0.72, z: 54, shR: 11, soloDib: 1 }); }, 520); } });
// la roca de otro jugador solo se ve: no golpea a nadie
hookBefore('updateProj', (e, dt) => { if (!e.soloDib) return; e.t += dt; e.x += e.vx * dt; e.y += e.vy * dt; if (e.t > e.life) { e.remove = true; addFx({ type: 'cbfx', k: 'estalla', n: 7, x: e.x, y: e.y, dur: 0.5 }); } return HOOK_SKIP; });
{ const st = document.createElement('style'); st.textContent = '#tmControls [data-tmt]{position:relative}#tmControls [data-tmt]:disabled>:first-child{opacity:.45}#tmControls [data-tmt] span{position:absolute;inset:0;display:grid;place-items:center;font-weight:bold;font-size:1.15em;text-shadow:0 0 3px #000,0 1px 2px #000;pointer-events:none}'; document.head.appendChild(st); }   // el número de recarga va encima del icono: los botones ya no se mueven
GSIS.push(['tm843', L2('Transmutador: Coloso de cuatro brazos', 'Transmuter: four-armed Colossus'), () => [
  L2('Toca ⌚ Transformar (el Brazalete de núcleos) y elige Coloso. ⚔ golpea con un brazo distinto cada vez y las cuatro técnicas salen en la misma barra.', 'Tap ⌚ Transform (the Core Bracelet) and choose Colossus. ⚔ strikes with a different arm each time and the four techniques appear on the same bar.'),
  L2('Cuádruple golpe: cuatro puñetazos seguidos. Lanzar roca: arranca una roca, la tira al enemigo y revienta en área. Golpe sísmico: aturde a todos los que estén cerca. Aplauso sónico: onda que empuja, aturde y frena, y te da +25 % de ataque 7 s.', 'Quad strike: four punches in a row. Boulder throw: rips out a rock, hurls it at the enemy and it bursts in an area. Seismic slam: stuns everyone nearby. Sonic clap: a wave that pushes, stuns and slows, and gives you +25% attack for 7 s.'),
  L2('Es la forma más fuerte del Brazalete y su daño crece mucho con tu nivel.', 'It is the strongest form of the Bracelet and its damage grows a lot with your level.')], () => null]);
