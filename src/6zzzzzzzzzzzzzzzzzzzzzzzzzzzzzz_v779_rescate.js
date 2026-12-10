// ================= 7.79: SIN QUEDARSE ENCERRADO =================
// Sergio: «atravesé la pared y no puedo salir». En la casa con jardín (6zl_house) el Telar de recuerdos se colocaba en
// (7,2), fuera de la casa, y al usarlo el juego te ponía 18 px más abajo: dentro, al otro lado de la pared.
// Ahora: el telar va dentro del salón en una casilla con paso (tzSpot), tejer solo te acerca si no hay pared por medio
// (v779SafeMove), en las casas un repaso cada 2 s te saca a la casilla con salida más cercana si quedas encerrado, y en
// Ajustes hay un botón para volver a Aldea Albor.
function v779Reach(M, sx, sy) { const seen = new Uint8Array(M.w * M.h); if (sx < 0 || sy < 0 || sx >= M.w || sy >= M.h || blockedFor(M, sx, sy, 0)) return seen;
  const q = [sx, sy]; seen[M.I(sx, sy)] = 1;
  for (let k = 0; k < q.length; k += 2) { const x = q[k], y = q[k + 1];
    for (let d = 0; d < 4; d++) { const X = x + (d === 0) - (d === 1), Y = y + (d === 2) - (d === 3); if (X < 0 || Y < 0 || X >= M.w || Y >= M.h) continue; const i = M.I(X, Y); if (seen[i] || blockedFor(M, X, Y, 0)) continue; seen[i] = 1; q.push(X, Y); } }
  return seen; }
function v779Start(M) { if (M.upperOf) { for (let r = 0; r < 4; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const x = 24 + dx, y = 4 + dy; if (x > 0 && y > 0 && x < M.w && y < M.h && !blockedFor(M, x, y, 0)) return [x, y]; } return null; }
  return M.exit && M.exit.x >= 0 ? [M.exit.x, M.exit.y - 1] : null; }
// sitio del telar en la casa con jardín: salón (x 13-18, y 9-14), con paso por debajo y sin cerrar ningún camino
function tzSpot(M) { const st = v779Start(M); if (!st) return null; const seen = v779Reach(M, st[0], st[1]); let n0 = 0; for (const v of seen) n0 += v;
  const C = []; for (let y = 9; y <= 13; y++) for (let x = 13; x <= 18; x++) { const i = M.I(x, y); if (!seen[i] || !seen[M.I(x, y + 1)] || M.objAt[i] >= 0 || (M.inMask && !M.inMask[i])) continue; C.push([Math.abs(x - 17) + Math.abs(y - 12), x, y]); }
  C.sort((a, b) => a[0] - b[0]);
  for (const [, x, y] of C) { const i = M.I(x, y), s0 = M.solidO[i]; M.solidO[i] = 1; const s2 = v779Reach(M, st[0], st[1]); M.solidO[i] = s0; let n = 0; for (const v of s2) n += v; if (n === n0 - 1) return [x, y]; }
  return null; }
// acercar al jugador solo si no hay pared entre medias
function v779SafeMove(x, y) { const P = G.P, M = G.map; if (!M) return; const d = Math.hypot(x - P.x, y - P.y), n = Math.max(1, Math.ceil(d / 4));
  for (let k = 1; k <= n; k++) { const X = P.x + (x - P.x) * k / n, Y = P.y + (y - P.y) * k / n; if (blockedFor(M, Math.floor(X / 16), Math.floor(Y / 16), P.L || 0)) return; }
  P.x = x; P.y = y; }
// rescate automático en las casas
const V779 = { t: 0 };
V33_TICKS.push(dt => { V779.t += dt || 0; if (V779.t < 2) return; V779.t = 0; const M = G.map, P = G.P; if (!M || !P || !M.bnew || P.dead || ACT.k || G.paused) return;
  const st = v779Start(M); if (!st) return; const seen = v779Reach(M, st[0], st[1]), tx = Math.floor(P.x / 16), ty = Math.floor(P.y / 16);
  if (tx >= 0 && ty >= 0 && tx < M.w && ty < M.h && seen[M.I(tx, ty)]) return;
  let best = null, bd = 1e9; for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) { if (!seen[M.I(x, y)]) continue; const dd = (x - tx) * (x - tx) + (y - ty) * (y - ty); if (dd < bd) { bd = dd; best = [x, y]; } }
  if (!best) return; P.x = best[0] * 16 + 8; P.y = best[1] * 16 + 10; toast('🧭 ' + L2('Estabas en un sitio sin salida: te hemos movido al lado.', 'You were somewhere with no way out: we moved you next to it.'), 'info', 4); });
// botón de Ajustes: volver a la aldea principal
function v779Albor() { const P = G.P; if (!P) return;
  if (typeof svOn === 'function' && svOn()) { toast('⛏ ' + L2('En Supervivencia no se puede viajar a la aldea.', 'You cannot travel to the village in Survival.'), 'warn'); return; }
  if (P.dead || P.pdDead) { toast(L2('Ahora no puedes viajar.', 'You cannot travel right now.'), 'warn'); return; }
  if (ACT.k && typeof actEnd === 'function') actEnd();
  try { closeModal(); } catch (e) { } try { closePanel && closePanel(); } catch (e) { }
  travelTo('albor', () => toast('🏘 ' + L2('Has vuelto a Aldea Albor.', 'You are back in Albor Village.'), 'info', 4)); }
hookAfter('renderOpts', (_r, B) => { try { if (!B || !B.querySelector || B.querySelector('#oAlbor')) return; const box = B.querySelector('.opts') || B.querySelector('.frame'); if (!box) return;
  const div = document.createElement('div'); div.innerHTML = `<h3>🧭 ${L2('¿Atascado?', 'Stuck?')}</h3><p class="hint">${L2('Te lleva a la piedra de viaje de Aldea Albor, estés donde estés.', 'Takes you to the Albor Village waystone, wherever you are.')}</p><div class="row"><button class="btn" id="oAlbor">🏘 ${L2('Volver a la aldea principal', 'Return to the main village')}</button></div>`;
  const h3 = [...box.querySelectorAll('h3')].find(h => /Partida|Save/.test(h.textContent)); if (h3) box.insertBefore(div, h3); else box.appendChild(div);
  div.querySelector('#oAlbor').onclick = v779Albor; } catch (e) { if (typeof errOnce === 'function') errOnce('v779 opts', e); } });
