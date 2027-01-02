// ============================================================
// 8.87 (solo APK de amigos) · ZARZA, la forma propia del Brazalete Génesis (nivel 700), y qué formas hay en cada brazalete.
// Ventisca (2 ene 2027): «bloquea las formas existentes todas excepto las fusiones… de momento que aparezca solo esta… después las pondremos como una evolución más fuerte».
// Con el Génesis puesto: Zarza y las fusiones. Con el antiguo (teléfono › Brazalete): las de siempre y las fusiones, sin Zarza. No se pierde nada: solo cambia lo que ofrece el dial.
// Para traer una forma mejorada al Génesis, basta añadir su id a GEN_FORMAS. tmLocked no cambia: las fusiones siguen pidiendo sus formas.
// Dibujo: tools/art/nucleos/formas20.js · hornear.py zarza.
// ============================================================
const GEN_FORMAS = ['zarza'];
const genPuede = (P, k) => !!TM_FORMS[k] && (!!TM_FORMS[k].fus || GEN_FORMAS.includes(k) === genOn(P)), genBase = P => genOn(P) ? GEN_FORMAS[0] : 'ascua';
const genNo = k => tmFormName(k) + ' · ' + (GEN_FORMAS.includes(k) ? L2('solo con el Brazalete Génesis puesto (teléfono › Brazalete)', 'only while wearing the Genesis Bracelet (phone › Bracelet)') : L2('está en tu brazalete antiguo: póntelo en el teléfono › Brazalete', 'it is in your old bracelet: put it on in the phone › Bracelet'));
hookAround('tmToggle', (next, P, form) => { if (!P || P !== G.P || P.cls !== 'transmutador' || (P.tmFire && !form)) return next(P, form); const k = TM_FORMS[form] ? form : tmFormId(P); if (genPuede(P, k) || tmLocked(P, k)) return next(P, form); if (!form) return next(P, genBase(P)); toast('⌚ ' + genNo(k), 'warn', 5); sfx('deny'); });
tmjDef('zarza', NUH_SRC.zarza, { anims: { golpe: 10, bola: 10, gas: 10, enredaderas: 10, llamarada: 10, vainas: 10, renacer: 10 }, keys: ['golpe', 'bola', 'gas', 'enredaderas', 'llamarada', 'vainas', 'renacer'], shR: 11, paso: 4.2, cara: 6, basico: ['golpe', [0, 5], 5, 56, 22] });
TM_MAESTRIA.zarza = [5.5, 3.5]; TM_PVP_FORM.zarza = 0.17; TM_PVP_NV.zarza = [[300, 1.17], [500, 0.71], [700, 0.47]]; VG_ELE.zarza = { burn: 3, fire: 1, poison: 4 };   // medido a nivel 700 con las mejores técnicas: Zarza 56 mil/s contra uno, Rastrueno 51, Fumarola 49, Cataclismo 44
// ---------- el gas: una nube que se queda y envenena. Cualquier fuego de quien la soltó la revienta ----------
const ZZ = { R: 62, D: 7, gas: new Set() }, ZZ_F = { burn: 3, fire: 1 };
NUJ_PROJ.nu_zbola = { h: 'zarza', k: 'bola', n: 2, z: [32, 14, 0.34], fin: ['boom', 0.42], esc: 0.62 };
const zzBum = (x, y, s = 1) => tmjFx('zarza', 'boom', x, y, 0.45, { s, light: 90 });
function zzNube(e, x, y, dmg) { for (const q of ZZ.gas) if (q.f.t >= q.f.dur || q.map !== G.map) ZZ.gas.delete(q); let n = 0; for (const q of ZZ.gas) if (q.e === e && ++n > 1) { q.f.dur = Math.min(q.f.dur, q.f.t + 0.3); ZZ.gas.delete(q); break; }
  const f = nxFx('zarza', 'nube', x, y, ZZ.D, { loop: 5, al: 0.78 }); if (!f) return; ZZ.gas.add({ e, f, dmg, map: G.map }); nxVive(e, f, { cada: 0.5, ya: 0.3, hace: f => hitCircle(f.x, f.y, ZZ.R, dmg, { poison: 5 }) }); }
// fuego en (x, y) con radio r: revienta las nubes de e que toque. A los demás jugadores solo les llega el dibujo
function zzPrende(e, x, y, r) { let si = 0; for (const q of [...ZZ.gas]) { if (q.e !== e || q.map !== G.map || q.f.t >= q.f.dur || Math.hypot(q.f.x - x, (q.f.y - y) * 1.3) > r + ZZ.R) continue; const X = q.f.x, Y = q.f.y, M = G.map; ZZ.gas.delete(q); q.f.dur = Math.min(q.f.dur, q.f.t + 0.16); si = 1; zzBum(X, Y + 6, 1.5);
    if (!biaLow()) for (const [a, b, t] of [[-44, 8, 0.1], [46, -6, 0.17], [4, 24, 0.24]]) setTimeout(() => { if (G.map === M) zzBum(X + a, Y + b, 0.75); }, t * 1000);
    if (e === G.P) { hitCircle(X, Y, 100, q.dmg * 15, { ...ZZ_F, stun: 0.9, kb: 40, critB: 10 }); nujTiembla(11); sfx('boom'); sfx('crit'); } } return si; }
hookAfter('updateProj', (_, e) => { if (e.art !== 'nu_zbola' || e.remove || !ZZ.gas.size) return; const d = e.owner === 'p' ? G.P : e._zz; if (d && zzPrende(d, e.x, e.y, -12)) { e.remove = true; if (e.owner === 'p') explode(e); else nujFin(e); } });
hookAfter('explode', (_, e) => { if (e && e.art === 'nu_zbola' && e.owner === 'p') zzPrende(G.P, e.x, e.y, 30); });
// las vainas: caen en arco, laten un momento y revientan
function zzVainas(e, dmg) { const M = G.map, T = nvBlancos(e, 180, 3), [X, Y] = fuMeta(e, 180, 96); for (let j = 0; j < 3; j++) { const m = T[j] || null, a = j * 2.1 + 0.4, x = m ? m.x : T[0] ? T[0].x + Math.cos(a) * 30 : X + Math.cos(a) * 30, y = (m ? m.y : T[0] ? T[0].y + Math.sin(a) * 20 : Y + Math.sin(a) * 20) + 2;
    setTimeout(() => { if (G.map !== M || e.remove) return; fuVuela(e, 'zarza', 'vaina', e.x, e.y, 46, x, y - 4, 0.45, 42, { loop: 9 }, () => { nxFx('zarza', 'vaina', x, y - 4, 0.34, { loop: 16 }); setTimeout(() => { if (G.map !== M) return; zzBum(x, y, 0.95); if (dmg && !G.P.dead) { hitCircle(x, y, 48, dmg, { ...ZZ_F, stun: 0.35 }); nujTiembla(5); sfx('boom'); } zzPrende(e, x, y, 30); }, 340); }); }, j * 90); } }
// enredaderas bajo cada enemigo (ocho como mucho a la vez)
function zzEnreda(e) { const L = nvBlancos(e, 150, biaLow() ? 4 : 8), [X, Y] = fuMeta(e, 150, 60), Q = L.length ? L : [-1, 0, 1].map(j => ({ x: X + j * 24, y: Y + Math.abs(j) * 8 })); for (const m of Q) for (const k of m.type && m.boss ? [-1, 0, 1] : [-1, 1]) { const f = nxFx('zarza', 'liana', m.x + k * 11, m.y + (k ? 5 : 8), 2.5, { bucle: 3, esp: k < 0 ? 1 : 0 }); if (f && m.type) nxVive(e, f, { sigue: f => { if (m.dying || m.remove) f.dur = Math.min(f.dur, f.t + 0.15); else { f.x = m.x + k * 11; f.y = m.y + (k ? 5 : 8); } } }); } }
const zzHojas = e => burst(e.x, e.y - 20, biaLow() ? 8 : 26, { sp: 90, up: 40, g: 40, life: 0.9, c: ['#e2242c', '#ffcf34', '#a8e452'] });
const ZZ_TIRO = { bola: (e, dx, dy, a, o) => { const q = nujLanza(e, 'nu_zbola', e.x + dx * 21, e.y + dy * 13, a, { spd: 320, life: 0.74, shR: 6, ...o }); if (q) q._zz = e; }, gas: (e, dx, dy, a, d) => { const [X, Y] = fuMeta(e, 160, 78); zzNube(e, X, Y, d || 0); }, enredaderas: e => zzEnreda(e), llamarada: (e, dx, dy) => { for (const l of [40, 85, 125]) zzPrende(e, e.x + dx * l, e.y + dy * l * 0.85, 14); }, vainas: (e, dx, dy, a, d) => zzVainas(e, d || 0), renacer: e => zzHojas(e) };
const ZZ_CUANDO = { bola: 0.5, gas: 0.5, enredaderas: 0.5, llamarada: 0.5, vainas: 0.45, renacer: 0.5 };
TMJ.zarza.lejos = (r, k, dur, tras) => { const [dx, dy] = DIRV[r.dir] || [0, 1]; if (ZZ_TIRO[k]) tras(ZZ_CUANDO[k] * dur, () => ZZ_TIRO[k](r, dx, dy, Math.atan2(dy, dx))); };
Object.assign(NUJ_TEC, {
  zz_bola: [0.5, ({ P, dx, dy, angle, damage, en }) => en(5, () => { ZZ_TIRO.bola(P, dx, dy, nujApunta(P, dx, dy, angle, 21), { dmg: damage, ex: 46, src: ZZ_F }); sfx('fire'); }), 'bola'],
  zz_gas: [0.8, ({ P, dx, dy, angle, damage, en }) => en(5, () => { ZZ_TIRO.gas(P, dx, dy, angle, damage); sfx('magic'); }), 'gas'],
  zz_enredaderas: [0.85, ({ P, damage, en }) => en(5, () => { zzEnreda(P); nujArrolla(P, 170, damage, { root: 2.4, stun: 0.3, poison: 4 }, new Set()); nujTiembla(6); sfx('hit'); }), 'enredaderas'],
  zz_llamarada: [1, ({ P, dx, dy, damage, en }) => { const a = Math.atan2(dy, dx); en(3, () => sfx('fire')); for (let j = 0; j < 5; j++) en(4.1 + j * 0.9, () => { hitArc(P.x, P.y, a, 132, 0.95, damage, { ...ZZ_F, kb: j === 4 ? 40 : 4 }); ZZ_TIRO.llamarada(P, dx, dy); nujTiembla(3); if (j % 2 === 0) sfx('fire'); }); }, 'llamarada'],
  zz_vainas: [0.75, ({ P, damage, en }) => en(4.5, () => { zzVainas(P, damage); sfx('swing'); }), 'vainas'],
  zz_renacer: [1.1, ({ P, damage, en }) => { P.ifr = Math.max(P.ifr || 0, 0.9); en(1, () => sfx('cast')); en(5, () => { if (!pvpOn()) P.hp = Math.min(P.S.maxhp, P.hp + P.S.maxhp * 0.22); P.poison = P.burn = 0; P.slowT = 0; P.shield = Math.max(P.shield || 0, P.S.maxhp * 0.16); P.shieldT = 5; hitCircle(P.x, P.y, 82, damage, { kb: 50, root: 0.8 }); zzHojas(P); nujTiembla(6); uiDirty.hud = true; sfx('level'); }); }, 'renacer'] });
// ---------- pasiva: Savia ardiente ----------
hookAround('hitMob', (next, m, base, src, ...a) => next(m, m && base > 0 && (m.poison > 0 || m.root > 0) && tmpForma('zarza') ? base * 1.15 : base, src, ...a));
{ let s = 0; hookAfter('updatePlayer', (_, dt) => { if (!(dt > 0) || (s += dt) < 1) return; s = 0; if (tmpForma('zarza') && tmpSol()) tmpSana(G.P, 0.005); }); }
// 8.87: las del brazalete que no llevas no salen al azar ni en los equipos (Brazalete loco, emergencia y «Mis equipos» preguntan por genPuede)
