// ================= 8.53 (solo APK) · NADAR: en el lago del valle y bajo el agua, con todas las formas del Transmutador =================
// Ventisca (26 dic 2026): «un lago que podemos meternos», «la forma Ascua se apaga y Coloso ahí», «la forma pez podrá nadar más rápido, en ese mundo
// submarino y en los de The Bound, con un buff y su cola», «todas las formas podrán nadar con una animación».
// Sin lag: el nado de las formas es el cuadro de siempre girado y ondulado al pintarlo; Abisal lleva cuadros propios con cola (nada, tools/art/nucleos).
const NAD = { on: null, sin: new Set(['ascua', 'coloso']), av: 0 }, NAD_SUB = new Set(['bw_mar', 'submarino', 'nerea']);
const nadAgua = (M, x, y) => { if (!M || !(M.bvLago || M.id === 'bellwood' && miForma('abisal', 'fumarola'))) return false; const i = M.I(x >> 4, y >> 4); return M.ter[i] === T.WATER; };
const nadFondo = id => NAD_SUB.has(id), nadForma = e => e === G.P ? (tmActive(e) ? tmFormId(e) : null) : e.type === 'remote' && e.tmf ? tmFormId(e) : null;
const nadPez = f => f === 'abisal' || f === 'fumarola', nadVuela = P => nxVuela(P) || nadForma(P) === 'avispon';   // 8.73: Fumarola nada como Abisal y Avispón pasa volando
const nadEn = P => !!P && !!G.map && (nadFondo(P.map) || nadAgua(G.map, P.x, P.y));
// ---------- entrar en el lago andando ----------
hookAround('blockedFor', (next, M, tx, ty, L) => { if (NAD.on && M === NAD.on) { const i = tileAt(M, tx, ty); if (i >= 0 && M.ter[i] === T.WATER && !M.solidO[i]) return false; } return next(M, tx, ty, L); });
const nadVel = P => { const f = nadForma(P); return nadPez(f) ? 1.5 : f === 'avispon' ? 1 : f ? 0.82 : 0.68; };
hookAround('moveEnt', (next, M, e, dx, dy) => { if (!M || !M.bvLago || e !== G.P) return next(M, e, dx, dy); if (nadAgua(M, e.x, e.y)) { const v = nadVel(e); dx *= v; dy *= v; } NAD.on = M; try { return next(M, e, dx, dy); } finally { NAD.on = null; } });
// ---------- el agua apaga a Ascua y hunde a Coloso ----------
const nadNo = k => k === 'ascua' ? '🔥 ' + L2('El agua apaga a Ascua: no puede entrar.', 'Water puts Ember out: it cannot go in.') : '🪨 ' + L2('Coloso es de roca: se hundiría.', 'Colossus is made of rock: it would sink.');
hookBefore('tmToggle', (P, form) => { if (!P || P !== G.P || P.cls !== 'transmutador' || (P.tmFire && !form) || !nadEn(P)) return; const k = TM_FORMS[form] ? form : tmFormId(P); if (!NAD.sin.has(k)) return; toast(nadNo(k), 'warn'); return HOOK_SKIP; });
let nadT = 0; V33_TICKS.push(dt => { const P = G.P; if (!P || (nadT += dt || 0.016) < 0.12) return; nadT = 0; const en = nadEn(P) && !P.dead; if (P._nadIn !== en) { P._nadIn = en; if (en && nadAgua(G.map, P.x, P.y)) { sfx('swing'); burst(P.x, P.y - 4, 14, { sp: 46, up: 44, g: 90, life: 0.6, c: ['#e0f8ff', '#8ad8f8', '#ffffff'] }); } calcStats(P); }
  if (!en) { if ((P.buffs || []).some(b => b.id === 'tm_abisal_mar')) removeBuff(P, 'tm_abisal_mar'); return; } if (!tmActive(P)) return; const k = tmFormId(P);
  if (NAD.sin.has(k) && !(k === 'ascua' && nadVuela(P) && !nadFondo(P.map))) { tmApply(P, false); burst(P.x, P.y - 14, 26, { sp: 40, up: 60, g: -30, life: 1.1, c: k === 'ascua' ? ['#ffffff', '#d8e0e8', '#ff9a3a'] : ['#c8b89a', '#8a7a62', '#e0f8ff'] }); sfx('hit'); toast(k === 'ascua' ? '🔥 ' + L2('¡Pssss! El agua ha apagado a Ascua.', 'Hiss! The water put Ember out.') : '🪨 ' + L2('Coloso se hunde: vuelves a tu cuerpo.', 'Colossus sinks: you go back to your body.'), 'warn', 4); return; }
  if (nadPez(k)) { const b = P.buffs.find(b => b.id === 'tm_abisal_mar'); if (b) b.t = b.dur; else { addBuff(P, 'tm_abisal_mar', { atkP: 18, defP: 12 }, 6); if (G.t - NAD.av > 60 || NAD.av > G.t) { NAD.av = G.t; toast('🐟 ' + L2('Instinto del mar: nadas mucho más rápido, +18 % de ataque y +12 % de defensa', 'Sea instinct: you swim much faster, +18% attack and +12% defense'), 'quest', 4); } } if (!(P._nadR > G.t) || P._nadR > G.t + 2) { P._nadR = G.t + 1; P.hp = Math.min(P.S.maxhp, P.hp + P.S.maxhp * 0.008); } } });
// velocidad bajo el agua: el Fondo Marino y Nerea ya frenan al 72 % (o según las aletas); Abisal lo compensa de sobra
hookAfter('calcStats', (r, P) => { if (!P || P !== G.P || !P.S || !nadFondo(P.map)) return; const k = nadForma(P); if (P.map === 'bw_mar') P.S.spd *= nadPez(k) ? 1.42 : k ? 0.95 : 0.85; else if (nadPez(k)) P.S.spd *= P.map === 'submarino' ? 1.9 : 1.42; });
// ---------- dibujo ----------
function nadOnda(e, x, y, w) { const q = Math.sin(G.t * 3 + e.x) * 1.4; for (const [k, a] of [[0, 0.8], [5, 0.35]]) { ctx.strokeStyle = `rgba(230,248,255,${a})`; ctx.beginPath(); ctx.ellipse(x, y + 1, w + k + q, 3 + k * 0.35, 0, 0, 6.29); ctx.stroke(); } }
hookAround('drawEnt', (next, e, cx, cy, ...a) => { if (!e) return next(e, cx, cy, ...a); const M = G.map;
  if (e.type === 'mob') { if (e.map !== 'bw_mar' || !e.def || !e.def.swim) return next(e, cx, cy, ...a); const z = e.z; e.z = (z || 0) + 5 + Math.sin(G.t * 2 + e.x * 0.1) * 2; try { return next(e, cx, cy, ...a); } finally { e.z = z; } }
  if ((e.type !== 'player' && e.type !== 'remote') || typeof ctx === 'undefined' || e.dead) return next(e, cx, cy, ...a); const f = nadForma(e);
  if (nadFondo(e.map)) { const m = e.map; if (!f) { if (m !== 'bw_mar') return next(e, cx, cy, ...a); e.map = 'submarino'; try { return next(e, cx, cy, ...a); } finally { e.map = m; } }
    const z = e.z; e.map = 'bw_mar'; e._nado = 2; e.z = (z || 0) + 6 + Math.sin(G.t * 2.4 + (e.x % 7)) * 2; if (Math.random() < (e.anim === 'walk' ? 0.12 : 0.03)) part(e.x + (Math.random() - 0.5) * 8, e.y - 8, { z: 20, vz: 26, life: 1.2, c: '#e0f8ff', s: 1 }); try { return next(e, cx, cy, ...a); } finally { e.map = m; e.z = z; e._nado = 0; } }
  if (!nadAgua(M, e.x, e.y) || ((f === 'ascua' || f === 'avispon') && nadVuela(e))) return next(e, cx, cy, ...a);
  // en la superficie: el cuerpo asoma por encima de la línea del agua
  const bob = Math.sin(G.t * 2 + e.x * 0.05) * 1.3, h = f && TMJ[f] ? TMJ[f].hgt : 34, wy = Math.round((e.y - cy - (f ? h * 0.24 : 8) + bob) * 2) / 2, x = Math.round(e.x - cx), lado = e.dir === 'left' || e.dir === 'right', nada = f && e.anim === 'walk' && lado, w = nada ? h * 0.52 : f ? 7 + h * 0.13 : 9;
  ctx.save(); ctx.beginPath(); ctx.rect(x - 90, wy - 160, 180, 160); ctx.clip(); e._nado = 1; try { next(e, cx, cy, ...a); } finally { e._nado = 0; ctx.restore(); } nadOnda(e, x, wy, w);
  if (e.anim === 'walk' && Math.random() < 0.3) { const d = DIRV[e.dir]; part(e.x - d[0] * w + (Math.random() - 0.5) * 8, e.y - (f ? h * 0.24 : 8) - d[1] * 4, { vz: 14, life: 0.45, c: '#e0f8ff', s: 2 }); } });
// cuánto se tumba cada forma (las que ya andan agachadas, menos)
const NAD_G = { cefiro: 0.4, lobezno: 0.45, rastreador: 0.15, insecto: 0.15, bolido: 0.3, espectro: 0.5 };
// las formas nadan tumbadas hacia donde van; Abisal con su cola
hookAround('tmjPose', (next, h, e) => { const r = next(h, e); if (!e || !e._nado || !nadPez(h.form) || !['idle', 'walk'].includes(r[0])) return r; return ['nada', Math.floor(G.t * (r[0] === 'walk' ? 13 : 6)) % 10]; });
hookAround('atlasBlit', (next, c, A, col, row, x, y, w, H) => { const e = A && A.h && A.h.hgt && A.own; if (!e || !e._nado || c !== ctx) return next(c, A, col, row, x, y, w, H); const h = A.h, s = w / A.fw, X = x + A.ax * s, Y = y + A.ay * s, z = h.hgt * s, an = e.anim === 'walk', q = Math.sin(G.t * (an ? 7 : 2.6) + (e.x % 9)); if (nadPez(h.form)) { if (e._nado === 1) { c.save(); c.translate(0, z * (row === 1 || row === 2 ? 0.2 : 0.12)); try { return next(c, A, col, row, x, y, w, H); } finally { c.restore(); } } return next(c, A, col, row, x, y, w, H); }
  if (e._cb || (h.rueda && G.t - (e._rdT ?? -9) < h.rueda)) return next(c, A, col, row, x, y, w, H);   // atacando se endereza
  const L = row === 1 ? -1 : row === 2 ? 1 : 0, gi = (NAD_G[h.form] ?? 0.9) * (e._nado === 1 ? 0.6 : 1), r = L ? L * (an ? gi : 0.15) + q * (an ? 0.09 : 0.05) : q * (an ? 0.13 : 0.05), py = Y - z * 0.45; c.save(); c.translate(X, py + (e._nado === 1 ? z * (an && L ? 0.06 : 0.14) : 0)); c.rotate(r); c.transform(1, 0, q * (an ? 0.1 : 0.03), 1, 0, 0); if (an && !L) c.scale(1, 0.94 + q * 0.04); c.translate(-X, -py); try { return next(c, A, col, row, x, y, w, H); } finally { c.restore(); } });
// quien pinta las formas (tmjPinta) no llama a los demás: va el último, o los ganchos que mueven, giran o esconden el cuerpo (8.50, 8.52 y este) no hacen nada
{ const L = HOOKS.atlasBlit.around; L.push(L.splice(L.indexOf(tmjPinta), 1)[0]); }
if (typeof BUFF_META !== 'undefined' && BUFF_META) BUFF_META.tm_abisal_mar = { n: L2('Instinto del mar', 'Sea instinct'), icon: '🐟' };
// ---------- música ----------
hookAfter('currentMusic', () => { const P = G.P; if (!P || P.ghost || G.bossBar) return; if (P.map === 'bw_mar') return 'ocean'; if (P.map === 'bw_pantano') return 'bw_bosque'; });
