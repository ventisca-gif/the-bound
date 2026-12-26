// ============================================================
// 8.45 (solo APK de amigos) · Pasivas de las formas de la sección 2 del dial.
// Rastreador · Olfato: marca a los enemigos cercanos (también a oscuras o fuera de la pantalla) y les hace +15 %.
// Abisal · Sangre fría: en agua, lluvia o nieve se cura y corre +25 %; +25 % a los enemigos con poca vida.
// ============================================================
const TMP_OLFATO = 190, tmpForma = k => tmActive(G.P) && tmFormId(G.P) === k;
const tmpHuele = (P, m) => m.type === 'mob' && !m.dying && !m.remove && m.map === P.map && ((m.tmHuele || 0) > G.t || dist2(m.x, m.y, P.x, P.y) < TMP_OLFATO * TMP_OLFATO);
hookAround('hitMob', (next, m, base, src, ...a) => { const P = G.P; if (m && base > 0 && tmActive(P)) { const f = tmFormId(P); if (f === 'rastreador' && tmpHuele(P, m)) base *= 1.15; else if (f === 'abisal' && m.hp < m.maxhp * 0.3) base *= 1.25; else if (f === 'zarzal' && m.root > 0) base *= 1.15; else if (f === 'lobezno' && P.hp < P.S.maxhp * 0.5) base *= 1.15; } return next(m, base, src, ...a); });
// marca: cuatro esquinas alrededor del enemigo; fuera de la pantalla, una huella en el borde. Dibujos guardados en lienzos.
const TMP_ART = {};
function tmpMarca(w, h) { const k = w + 'x' + h; if (TMP_ART[k]) return TMP_ART[k]; const c = mkCanvas(w * 2, h * 2), g = c.getContext('2d'), W = w * 2, H = h * 2, L = 11;
  for (const [o, col] of [[0, '#3a1604'], [1, '#ff9a2e'], [2, '#ffe0a0']]) { g.fillStyle = col; const t = o === 2 ? 1 : 5 - o * 2; for (const sx of [0, 1]) for (const sy of [0, 1]) { const x = sx ? W - o - L + o : o, y = sy ? H - o - t : o; g.fillRect(x, y, L - o, t); g.fillRect(sx ? W - o - t : o, sy ? H - L : o, t, L - o); } }
  return (TMP_ART[k] = c); }
function tmpHuella() { if (TMP_ART.h) return TMP_ART.h; const c = mkCanvas(30, 30), g = c.getContext('2d'), P = (e, C) => { g.fillStyle = C; for (const [x, y, a, b] of [[15, 20, 7, 5.6], [6, 13, 2.8, 3.6], [11.6, 7.4, 3, 4], [18.4, 7.4, 3, 4], [24, 13, 2.8, 3.6]]) { g.beginPath(); g.ellipse(x, y, a + e, b + e, 0, 0, 7); g.fill(); } }; P(2, '#3a1604'); P(0, '#ff9a2e'); g.translate(-1, -1.2); g.scale(1, 1); P(-1.6, '#ffd27a'); return (TMP_ART.h = c); }
WORLD_DRAW.push((cx, cy) => { const P = G.P; if (!tmpForma('rastreador') || P.dead) return; const a0 = ctx.globalAlpha; let n = 0;
  for (const m of G.ents) { if (m.type !== 'mob' || !tmpHuele(P, m)) continue; if (++n > 24) break; const x = m.x - cx, y = m.y - cy;
    if (x > 0 && x < VW && y > 6 && y < VH + 10) { const w = Math.round(clamp((m.rad || 8) * 2 + 14, 26, 90) / 4) * 4, h = Math.round(clamp((m.hgt || 30) + 8, 26, 100) / 4) * 4, c = tmpMarca(w, h); ctx.globalAlpha = (m.tmHuele || 0) > G.t ? 1 : 0.62 + Math.sin(G.t * 5) * 0.18; ctx.drawImage(c, Math.round(x - w / 2), Math.round(y + 5 - h), w, h); }
    else { ctx.globalAlpha = 0.9; ctx.drawImage(tmpHuella(), Math.round(clamp(x, 14, VW - 14) - 7.5), Math.round(clamp(y, 34, VH - 14) - 7.5), 15, 15); } }
  ctx.globalAlpha = a0; });
// ¿está mojado o en la nieve?
function tmpMojado(P) { const M = G.map; if (!M || !M.ter) return false; if (M.xm || M.id === 'submarino') return true; if (M.isWorld && ['rain', 'storm', 'snow'].includes(curWx())) return true;
  const tx = Math.floor(P.x / 16), ty = Math.floor(P.y / 16); for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) { const i = tileAt(M, tx + x, ty + y), t = i < 0 ? -1 : M.ter[i]; if (t === T.WATER || t === T.DEEP || t === T.FALL || (!x && !y && t === T.SNOW)) return true; } return false; }
let tmpT = 0;
hookAfter('updatePlayer', (_, dt) => { if (!(dt > 0) || (tmpT += dt) < 0.5) return; tmpT = 0; const P = G.P; if (!tmpForma('abisal') || P.dead || !tmpMojado(P)) return;
  if (P.hp < P.S.maxhp && !pvpOn()) { P.hp = Math.min(P.S.maxhp, P.hp + P.S.maxhp * 0.008); uiDirty.hud = true; if (!OPT.on) burst(P.x, P.y - 14, 3, { sp: 14, up: 22, life: 0.5, c: ['#9be04a', '#bfefff'] }); }
  const b = P.buffs.find(q => q.id === 'tm_abisal_frio'); if (b) b.t = b.dur; else addBuff(P, 'tm_abisal_frio', { spdP: 25 }, 1.3); });
// 8.47 · Zarzal · Savia: +15 % a los atrapados (arriba); de día y al aire libre se cura un 0,4 % cada segundo.
let tmpS = 0; const tmpSol = () => !!(G.map && G.map.isWorld && !isNight());
hookAfter('updatePlayer', (_, dt) => { if (!(dt > 0) || (tmpS += dt) < 1) return; tmpS = 0; const P = G.P; if (!tmpForma('zarzal') || P.dead || pvpOn() || P.hp >= P.S.maxhp || !tmpSol()) return; P.hp = Math.min(P.S.maxhp, P.hp + P.S.maxhp * 0.004); uiDirty.hud = true; if (!OPT.on) burst(P.x, P.y - 14, 3, { sp: 14, up: 22, life: 0.6, c: ['#92da56', '#fff6b8'] }); });
// 8.46 · Bólido · Caparazón: cerrado en bola (mientras ataca y un momento después) recibe un 20 % menos y rueda un 25 % más rápido.
function tmpBola(P) { return tmpForma('bolido') && ((P._cb && G.t - P._cb.t0 < P._cb.dur) || G.t - (P._rdT ?? -9) < 1.1); }
hookAround('hurtPlayer', (next, base, src, ...a) => next(base > 0 && G.P && tmpBola(G.P) ? base * 0.8 : base, src, ...a));
hookAfter('updatePlayer', (_, dt) => { const P = G.P; if (!(dt > 0) || !P || P.cls !== 'transmutador') return; const b = P.buffs.find(q => q.id === 'tm_bolido_rueda'); if (P.dead || !tmpBola(P)) return; if (b) { if (b.t < 0.2) b.t = b.dur; } else addBuff(P, 'tm_bolido_rueda', { spdP: 25 }, 0.5); });
// 8.48 · Lobezno · Sed de caza: con menos de media vida pega +15 % (arriba) y recupera un 0,6 % cada segundo; cada enemigo vencido, un 3 %.
let tmpC = 0; const tmpSana = (P, k) => { if (P.dead || pvpOn() || P.hp >= P.S.maxhp) return; P.hp = Math.min(P.S.maxhp, P.hp + P.S.maxhp * k); uiDirty.hud = true; if (!OPT.on) burst(P.x, P.y - 14, 3, { sp: 14, up: 22, life: 0.6, c: ['#a6c8ff', '#ffffff'] }); };
hookAfter('updatePlayer', (_, dt) => { if (!(dt > 0) || (tmpC += dt) < 1) return; tmpC = 0; const P = G.P; if (tmpForma('lobezno') && P.hp < P.S.maxhp * 0.5) tmpSana(P, 0.006); });
hookAfter('killMob', (_, m) => { const P = G.P; if (P && m && m.map === P.map && tmpForma('lobezno')) tmpSana(P, 0.03); });
