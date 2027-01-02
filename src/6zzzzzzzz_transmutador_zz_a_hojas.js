// ============================================================
// Formas del Brazalete dibujadas con hojas propias (8.43 Coloso, 8.44 las otras cinco). Solo APK de amigos.
// Cada hoja (tools/art/coloso y tools/art/nucleos) lleva cuerpo, efectos pegados y piezas sueltas a 2×, en las cuatro vistas.
// Sin lag: la hoja se descodifica fuera del hilo principal solo si alguien usa la forma, cada cuadro se recorta una vez en un
// lienzo pequeño (tope por píxeles) y todo se suelta a los 40 s de no usarse.
// ============================================================
const TMJ = {}, TMJ_MAX = 7e6;   // forma → hoja; tope de píxeles recortados por hoja (~28 MB)
// anims: cuadros de cada animación; keys: ataques que se envían online; basico: [animación, tandas de cuadros, cuadros por golpe, alcance, empuje]
function tmjDef(form, S, o) { const h = TMJ[form] = { form, S, bm: null, st: 0, lu: 0, fr: new Map(), px: 0, fw: 150, fh: 136, ax: 75, ay: 125, paso: 5, fps: 7, shR: 11, mini: new Image(), ...o }; h.hgt = o.hgt || Math.round(-S.f.c_idle_0_0[5] / 2) + 6; h.mini.src = S.mini; return h; }
function tmjDe(P) { return tmActive(P) || (P && P.type === 'remote' && P.tmf) ? tmjH(P) : null; }
function tmjH(P) { const k = tmFormId(P), h = TMJ[k]; return h ? tmsDe(P, k) || h : undefined; }   // 8.79: la hoja de su forma, o la del traje que lleve puesto (…_v879a_skins.js)
function tmIco(form, k) { return (TMJ[form] ? TMJ[form].S : NUH_SRC[form]).ic[k]; }
function tmjLoad(h) { h.lu = performance.now(); if (h.st || pkFalta(h.S.src)) return; h.st = 1; px3Bm(h.S.src, 'tm_' + h.form).then(b => { h.bm = b; h.st = 2; h.lu = performance.now(); }).catch(e => { h.st = 0; errOnce('tm_' + h.form, e); }); }
function tmjFree(h) { if (h.st !== 2) return; if (h.bm.close) h.bm.close(); h.bm = null; h.st = 0; h.fr.clear(); h.px = 0; }
function tmjFrame(h, k) { const K = h.azul ? k + '~' : k; let c = h.fr.get(K); if (c) return c; const f = h.S.f[k]; if (!f || !h.bm) return null; const [v, g] = px3Cv(f[2], f[3]); if (f[6]) { g.translate(f[2], 0); g.scale(-1, 1); } g.drawImage(h.bm, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]);
  if (h.azul) h.azul(g, f[2], f[3]);   // 8.73: Fumarola en el agua, con las llamas azules (se tiñe una vez y se guarda)
  while (h.px > TMJ_MAX) { const [a, b] = h.fr.entries().next().value; h.fr.delete(a); h.px -= b.width * b.height; } h.fr.set(K, v); h.px += f[2] * f[3]; return v; }
// dibuja un cuadro con su ancla en (x, y), en unidades del mundo
function tmjPut(h, c, k, x, y, s = 1) { const f = h.S.f[k], v = f && tmjFrame(h, k); if (!v) return false; const r = c === ctx && nitEsc() < 2 && !c.imageSmoothingEnabled;   // 8.47: con la pantalla a 1x (red de seguridad de la 8.46) se promedian los puntos en vez de perder la mitad
  if (r) c.imageSmoothingEnabled = true; c.drawImage(v, x + f[4] / 2 * s, y + f[5] / 2 * s, f[2] / 2 * s, f[3] / 2 * s); if (r) c.imageSmoothingEnabled = false; return true; }

// ---------- atlas vivo: elige el cuadro según lo que hace su dueño ----------
function tmjAtlas(h, e) { tmjLoad(h); if (e._tmAt && e._tmAt.h === h) return e._tmAt; const idx = {}, frames = {}; for (const a of HERO_ANIMS) { idx[a] = 0; frames[a] = 1; }
  const A = { h, img: mkCanvas(h.fw, h.fh * 4), fw: h.fw, fh: h.fh, ax: h.ax, ay: h.ay, idx, frames, vh: h.hgt, drawPortrait(cv) { tmjPortrait(h, cv, true); }, grande(cv) { tmjPortrait(h, cv); } };
  if (e === G.P || e.type === 'remote') { Object.defineProperty(A, 'own', { value: e }); Object.defineProperty(e, '_tmAt', { value: A, configurable: true, enumerable: false }); }
  const g = A.img.getContext('2d'), I = h.mini, f = h.S.f.c_idle_0_0, put = () => { for (let r = 0; r < 4; r++) g.drawImage(I, h.ax + f[4] / 2, r * h.fh + h.ay + f[5] / 2, f[2] / 2, f[3] / 2); }; if (I.naturalWidth) put(); else I.addEventListener('load', put, { once: true });
  return A; }
// retratos: siempre a su tamaño real, sin encoger ni suavizar (Sergio: «que no se vea borroso»)
function tmjPortrait(h, cv, bust) { const I = h.mini; if (!I.naturalWidth) { I.addEventListener('load', () => tmjPortrait(h, cv, bust), { once: true }); return; } const w = I.naturalWidth, H0 = I.naturalHeight;
  if (!bust) cv.width = cv.height = Math.max(w, H0) + 8; const x = cv.getContext('2d'), W = cv.width, H = cv.height, k = bust ? Math.max(1, Math.floor(W / 64)) : 1, up = bust ? h.cara || 0 : 0; x.imageSmoothingEnabled = false; x.clearRect(0, 0, W, H); x.drawImage(I, Math.round((W - w * k) / 2) - (bust ? (h.cx || 0) * k : 0), bust ? 3 - up * k : H - H0 - 4, w * k, H0 * k); }
function tmjPose(h, e) { // [animación, cuadro, efecto]
  const idle = ['idle', Math.floor(G.t * h.fps) % 8]; if (!e) return idle; const s = e._cb, B = h.basico;
  if (s) { const k = (G.t - s.t0) / s.dur; if (k >= 0 && k < 1 && h.anims[s.k]) { const i = (s.a + Math.floor(k * s.n)) % h.anims[s.k]; if (h.rueda) { if (i < 2 && k < .5 && G.t - (e._rdT || -9) < 0.6 && s.k !== h.basico[0]) return ['rueda', 0]; if (i > 1 || s.k === h.basico[0]) e._rdT = G.t; } return [s.k, i, 1]; } e._cb = null; }
  const lx = e._cbX ?? e.x, ly = e._cbY ?? e.y, d = Math.hypot(e.x - lx, e.y - ly); e._cbX = e.x; e._cbY = e.y; if (d < 24) e._cbD = (e._cbD || 0) + d;   // el pie avanza lo que anda el cuerpo
  if (h.rueda && G.t - (e._rdT ?? -9) < h.rueda) return G.t - e._rdT > h.rueda - 0.1 ? ['fuego', 1] : ['rueda', Math.floor((e._cbD || 0) / 5.5) % 10];   // sigue rodando un momento y luego se abre
  if (h.planea && tmjBucle(h, e)) return [h.planea, Math.floor(G.t * 10) % 10];   // Boreal intangible: flota con las alas abiertas
  if (h.cuatro && tmjBucle(h, e)) return [h.cuatro, e.anim === 'walk' || e.anim === 'dash' ? Math.floor((e._cbD || 0) / 7) % 8 : 8 + Math.floor(G.t * 2) % 2, h.cuatroFx];   // Lobezno a cuatro patas
  if (e.anim === 'walk' || e.anim === 'dash' || e.anim === 'carryw') return ['walk', Math.floor((e._cbD || 0) / h.paso) % 8];
  if (['atk', 'chop', 'mine', 'fish', 'gather', 'dig'].includes(e.anim)) return [B[0], Math.floor(G.t * 14) % h.anims[B[0]], 1];
  return idle; }
// efecto que sigue al cuerpo mientras dura una mejora (rayos de la Sobremarcha, engranajes del Enfoque)
function tmjBucle(h, e) { return h.bucle && (e === G.P ? !!(e.buffs && e.buffs.some(b => b.id === h.bucle[0] && b.t > 0)) : !!e.tmb); }
// 8.50 · Céfiro corre como un rayo (Ventisca): al correr deja dos siluetas suyas y unas rayas de luz. Son los cuadros que ya están recortados: no cuesta nada.
function tmjEstela(h, e, c, a, row, k, X, Y, s) { const E = e._est || (e._est = { q: [], v: 0, t: 0 }), l = E.q[0], dt = G.t - E.t; if (dt > 0.3 || dt < 0) { E.q.length = 0; E.v = 0; } E.t = G.t;
  if (!l || Math.hypot(e.x - l[0], e.y - l[1]) > 3) { if (l && Math.hypot(e.x - l[0], e.y - l[1]) > 60) E.q.length = 0; E.q.unshift([e.x, e.y, G.t]); if (E.q.length > 12) E.q.length = 12; }
  E.v = a === 'walk' || a === 'embestida' ? Math.min(1, E.v + dt * 5) : Math.max(0, E.v - dt * 6); if (E.v < .1) return; const A0 = c.globalAlpha; let d = 0, n = 0, p = [e.x, e.y];
  for (const q of E.q) { if (G.t - q[2] > .3) break; d += Math.hypot(q[0] - p[0], q[1] - p[1]); p = q; if (d < (n + 1) * 13) continue; if (!OPT.on || !n) { c.globalAlpha = A0 * E.v * (.34 - n * .16); tmjPut(h, c, 'c' + k, Math.round((X + (q[0] - e.x) * s) * 2) / 2, Math.round((Y + (q[1] - e.y) * s) * 2) / 2, s); } if (++n > 1) break; }
  const [dx, dy] = DIRV[['down', 'left', 'right', 'up'][row]]; for (let i = 0; i < 5; i++) { const u = (G.t * 4.5 + i * .37) % 1, L = (10 + (i % 3) * 7) * s, o = (12 + u * 26) * s, z = (i - 2) * 8 * s; c.globalAlpha = A0 * E.v * (1 - u) * .85; c.fillStyle = i % 2 ? '#e4fbff' : '#58c8ff';
    if (dx) c.fillRect(Math.round(X - dx * o - (dx > 0 ? L : 0)), Math.round((Y - 24 * s + z) * 2) / 2, L, i % 2 ? .5 : 1); else c.fillRect(Math.round((X + z) * 2) / 2, Math.round(Y - 22 * s - dy * o - (dy > 0 ? L : 0)), i % 2 ? .5 : 1, L); }
  c.globalAlpha = A0; }
const tmjPinta = hookAround('atlasBlit', (next, c, A, col, row, x, y, w, H) => {   // pinta y no sigue: debe ir el último (lo coloca …_v854c_nado.js)
  if (!A || !A.h || !A.h.S) return next(c, A, col, row, x, y, w, H); const h = A.h, e = A.own; h.lu = performance.now();
  if (e && WDA.active === e && !WDA.capture) cosAuraWorld(c, A, 0, row, x, y, w, H, e);   // aura cosmética comprada
  if (!h.bm) { tmjLoad(h); c.drawImage(A.img, 0, row * A.fh, A.fw, A.fh, x, y, w, H); return; }
  const s0 = w / A.fw, X = x + A.ax * s0; let Y = y + A.ay * s0; const s = h.esc && e && c === ctx ? s0 * h.esc(e) : s0;   // esc: Grandote es más grande que su hoja (8.70)
  if (e && (e.dead || e.anim === 'dead')) { c.save(); c.translate(X, Y - 14 * s); c.rotate(-Math.PI / 2); tmjPut(h, c, 'c_idle_0_0', 0, h.hgt / 2 * s, s); c.restore(); return; }
  const [a, f, fx] = tmjPose(h, e), k = `_${a}_${row}_${f}`, B = !fx && !h.cuatroFx && e && tmjBucle(h, e) ? `_${h.bucle[1]}_${row}_${h.bucle[2] + Math.floor(G.t * 9) % h.bucle[3]}` : null;
  if (h.roca && a !== h.bucle[1] && a !== 'x1' && e && tmjBucle(h, e)) { tmjPut(h, c, `e0_${h.bucle[1]}_${row}_${8 + Math.floor(G.t * 6) % 2}`, X, Y, s); const q = h.S.f.c_vuelo_0_8; Y += (q[5] + q[3]) / 2 * s; }   // 8.52: Ascua ataca sin bajarse de la roca
  if (h.estela && e && c === ctx) tmjEstela(h, e, c, a, row, k, X, Y, s);
  if (fx) tmjPut(h, c, 'e0' + k, X, Y, s); if (B) tmjPut(h, c, 'e0' + B, X, Y, s); tmjPut(h, c, 'c' + k, X, Y, s); if (fx) tmjPut(h, c, 'e1' + k, X, Y, s) || tmjPut(h, c, 'e' + k, X, Y, s); if (B) tmjPut(h, c, 'e1' + B, X, Y, s);
  if (e && e.flash > 0) { const g = A.img.getContext('2d'); g.clearRect(0, row * A.fh, A.fw, A.fh); if (s === s0) tmjPut(h, g, 'c' + k, A.ax, row * A.fh + A.ay); }   // destello al recibir un golpe
});
hookAround('tmAtlas', (next, P = G.P) => { const h = tmjH(P); return h ? tmjAtlas(h, P) : next(P); });
hookAround('battleFrame685', (next, A, ...a) => A && A.h && A.h.S ? null : next(A, ...a));   // las heridas dibujadas congelaban la animación
// sombra y altura de cada forma, y soltar las hojas que nadie usa
hookAfter('updatePlayer', () => { const P = G.P, h = tmActive(P) ? tmjH(P) : null; if ((h || null) !== (P._tmSh || null)) { P._tmSh = h || undefined; P.shR = h ? h.shR : 6; if (h) P.hgt = h.hgt; else delete P.hgt; P._cb = null; } if (h) h.lu = performance.now();
  for (const k in TMJ) if (TMJ[k].st === 2 && performance.now() - TMJ[k].lu > 40000) tmjFree(TMJ[k]); });
// el armario enseña la ropa en el cuerpo humano, también transformado
hookAround('drawWardrobePreview', (next, dt) => { const P = G.P; if (!P || !P.atlas || !P.atlas.h || !P.atlas.h.S || !tmActive(P)) return next(dt); const o = P.atlas; P.tmFire = false; try { P.atlas = playerAtlas(P); return next(dt); } finally { P.tmFire = true; P.atlas = o; } });

// ---------- combate ----------
// La maestría de cada forma crece con el nivel: [técnicas, golpes] ×1 en el nivel 1 → este valor en MAXLV (ver docs/NOTAS.md 8.44)
const TM_MAESTRIA = { pequena: [5.4, 3.3], insecto: [5.2, 3.3], cefiro: [4.9, 3], ascua: [5.2, 3.1], prisma: [4.8, 3.1], coloso: [5.3, 3.5], astral: [4.9, 3.2], rastreador: [4.9, 3.1], abisal: [5, 3.1], bolido: [4.6, 3], zarzal: [5.2, 3.15], lobezno: [5.4, 3.3], circuito: [4.95, 3.07], espectro: [5.7, 3.5], momia: [5.65, 3.45], franken: [5.2, 3.3], vigia: [5.45, 3.4], duplo: [5.3, 3.3], tragon: [5.35, 3.35] };
hookAround('tmMastery', (next, P, tech) => { const M = TM_MAESTRIA[tmFormId(P)]; return (M ? 1 + (M[tech ? 0 : 1] - 1) * tmGrowth(P) : next(P, tech)) * tmDesp(P.lv); });   // tmDesp: …_zz_v846b_despertares.js
// en PvP cada forma lleva su parte sobre PVP_CLS.transmutador (tools/dev/pvp.py lo tiene en cuenta)
/* 8.70: baja lo mismo que subió la vida de la forma */ const TM_PVP_FORM = { coloso: 0.4, astral: 0.44, prisma: 0.42, ascua: 0.52, cefiro: 0.59, insecto: 0.65, pequena: 0.66, rastreador: 0.58, abisal: 0.44, bolido: 0.37, zarzal: 0.55, lobezno: 0.47, circuito: 0.58, espectro: 0.57, momia: 0.325, franken: 0.44, vigia: 0.35, duplo: 0.382, tragon: 0.35 };
function tmPvpMul(form) { return TM_PVP_FORM[form] || 1; }
hookAround('pvpHit', (next, r, dmg, ...a) => next(r, tmActive(G.P) ? dmg * tmPvpMul(tmFormId(G.P)) : dmg, ...a));
function tmjAct(P, k, dur, a = 0, n = 0) { const h = TMJ[tmFormId(P)]; P._cb = { k, t0: G.t, dur, a, n: n || h.anims[k] }; P._cbN = ((P._cbN || 0) + 1) % 1000; P.busy = Math.max(P.busy || 0, dur * 0.9); try { netPresence(true); } catch (e) { } }
// 8.51: lo llama tmAttack desde dentro. Antes era un gancho exterior y los de los demás módulos (segundo golpe de la Ascensión, cañón del tanque) no corrían.
function tmjBasico(P) { const h = tmActive(P) ? TMJ[tmFormId(P)] : null; if (!h) return false;
  if (P.dead || P.job || P.fishing || P.busy > 0 || P.dawnHelm || P.atkCd > 0) return true; P.atkCd = P.S.aspd;   // ⚔: un brazo distinto cada vez
  const [k, tandas, n, r, kb, arco = 1.7] = h.basico, m = nearestMob(P.x, P.y, r + 18); if (m) P.dir = dirFromVec(m.x - P.x, m.y - P.y); const [dx, dy] = DIRV[P.dir], ang = Math.atan2(dy, dx), dmg = tmDamage(P, TM_FORMS[h.form].punch, false), map = G.map, j = P._cbP = ((P._cbP || 0) + 1) % tandas.length, dur = Math.min(0.26, P.S.aspd * 0.95);
  setAnim(P, 'atk'); P.loopAnim = false; P.combatT = G.t; tmjAct(P, k, dur, tandas[j], n);
  delayAct(dur * 0.36, () => { if (G.P !== P || G.map !== map || P.dead || !tmActive(P)) return; if (hitArc(P.x, P.y, ang, r, arco, dmg, { kb })) G.shake = Math.max(G.shake || 0, 1); }); sfx('hit'); return true; }

// ---------- online y multijugador local: los demás ven la forma y sus ataques ----------
// 8.45: Play Store no tiene esta clase y descartaba al jugador entero (ni se le veía ni se leía su chat). Se anuncia como Guerrero con
// una marca: Play ve a un guerrero normal y el APK recupera la clase de verdad.
hookAround('upsertRemote', (next, p, ...a) => { const pr = p && p.presence; return pr && pr.cr === 'transmutador' ? next({ ...p, presence: { ...pr, c: pr.cr } }, ...a) : next(p, ...a); });
hookAfter('extraPresence', (_, o) => { const P = G.P; if (P.cls === 'transmutador') { o.c = 'guerrero'; o.cr = P.cls; } if (!tmActive(P)) return; o.tmf = tmFormId(P); const h = TMJ[o.tmf], s = P._cb; if (h && tmjBucle(h, P)) o.tmb = 1; if (h && s && G.t - s.t0 < s.dur) o.tma = [h.keys.indexOf(s.k), P._cbN, s.a, s.n, Math.round(s.dur * 100)]; });
hookAround('remoteAtlas', (next, r, ...a) => r && r.tmf ? tmAtlas(r) : next(r, ...a));
hookAfter('upsertRemote', (_, p) => { const r = p && G.remote.get(p.peer), pr = p && p.presence; if (!r || !pr) return; const f = (pr.cr || pr.c) === 'transmutador' && pr.s !== 'dead' && typeof pr.tmf === 'string' && Object.hasOwn(TM_FORMS, pr.tmf) ? pr.tmf : null, h = f && (tmsDe(r, f) || TMJ[f]);
  if ((r.tmf || null) !== f || f && r._tmH !== h) { r._tmH = h; r.tmf = f; if (f) r.app.tmForm = f; r.atlas = remoteAtlas(r); r.shR = h ? h.shR : 6; r.hgt = h ? h.hgt : f === 'astral' ? 72 : undefined; } r.tmb = h && pr.tmb ? 1 : 0;
  const t = pr.tma; if (!h || !Array.isArray(t) || t[1] === r._cbN || !h.keys[t[0]]) return; r._cbN = t[1]; const k = h.keys[t[0]], N = h.anims[k], dur = clamp(+t[4] || 60, 10, 140) / 100; r._cb = { k, t0: G.t, dur, a: clamp(t[2] | 0, 0, N - 1), n: clamp(t[3] | 0, 1, N) };
  if (h.lejos && t[3] === N) h.lejos(r, k, dur, (d, fn) => setTimeout(() => { if (r.map === G.map.id && G.remote.get(p.peer) === r) try { fn(); } catch (e) { errOnce('tmlejos', e); } }, d * 1000)); });   // solo dibujo: el daño lo calcula quien ataca
// pieza suelta del mapa: { type: 'tmfx', h: forma, k, n: cuadros, r: giro, bucle: desde qué cuadro se repite }
function tmjN(form, q) { const h = TMJ[form], C = h.cta || (h.cta = {}); if (!C[q]) { let n = 0; while (h.S.f[q + n]) n++; C[q] = n; } return C[q]; }
function tmjFx(form, k, x, y, dur, o) { const r = (o && o.r) || 0; addFx({ type: 'tmfx', h: form, H: tmsZona(form, x, y), k, n: tmjN(form, `f_${k}_${r}_`), r, x, y, dur, ...o }); }
hookAround('drawFx', (next, f, cx, cy) => { if (f.type !== 'tmfx') return next(f, cx, cy); const h = f.H || TMJ[f.h], u = f.t / f.dur; if (!h.bm) return tmjLoad(h); h.lu = performance.now();
  let i = Math.min(f.n - 1, Math.floor(u * f.n)); if (f.loop) i = Math.floor(f.t * f.loop) % f.n; if (f.bucle) i = f.dur - f.t < 0.2 ? 0 : f.t < 0.12 ? 0 : f.bucle + Math.floor(f.t * 5) % (f.n - f.bucle);
  const K = `f_${f.k}_${f.r}_${i + (f.f0 || 0)}`, X = Math.round(f.x - cx), Y = Math.round(f.y - cy); if (f.al) { const A = ctx.globalAlpha; ctx.globalAlpha = A * f.al * clamp((f.dur - f.t) / 0.35, 0, 1); tmjPut(h, ctx, K, X, Y, f.s || 1); ctx.globalAlpha = A; return; } if (!f.esp) return tmjPut(h, ctx, K, X, Y, f.s || 1); ctx.save(); ctx.translate(X, Y); ctx.scale(-1, 1); tmjPut(h, ctx, K, 0, 0); ctx.restore(); });   // esp: en espejo
// el proyectil de otro jugador solo se ve: no golpea a nadie
hookBefore('updateProj', (e, dt) => { if (!e.soloDib) return; e.t += dt; e.x += e.vx * dt; e.y += e.vy * dt; if (e.t > e.life) { e.remove = true; if (e.fin) e.fin(e); } return HOOK_SKIP; });
{ const st = document.createElement('style'); st.textContent = '#tmControls [data-tmt]{position:relative}#tmControls [data-tmt]:disabled>:first-child{opacity:.45}#tmControls [data-tmt] span{position:absolute;inset:0;display:grid;place-items:center;font-weight:bold;font-size:1.15em;text-shadow:0 0 3px #000,0 1px 2px #000;pointer-events:none}'; document.head.appendChild(st); }   // el número de recarga va encima del icono: los botones ya no se mueven
