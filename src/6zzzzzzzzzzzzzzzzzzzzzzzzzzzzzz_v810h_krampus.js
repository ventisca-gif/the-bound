// ============================================================
// 8.10 · NAVIDAD (h): KRAMPUS, el jefe de la cueva del noreste del Polo Norte (como el cartel de Sergio, sin sangre)
// Pixel art propio a 2× (no sigue las estructuras de cuerpo): pelaje negro desgreñado, cuernos de carnero retorcidos,
// ojos amarillos, lengua larga, cadenas y cencerros, varas de abedul en la mano y cesto de mimbre a la espalda, pezuñas.
// Se adapta al nivel del jugador (1-700). No entra en la Torre, ni en las listas de jefes del mundo ni en los combates
// automáticos (quest: 'xm' → tiStoryBoss). Al vencerlo: Estrella del Gran Árbol (misión 7). Después se puede
// volver a retar cada día real (da cascabeles y un regalo).
// ============================================================
BOSSES.xm_krampus = { n: L2('Krampus', 'Krampus'), lv: 40, art: ['quad', 'black', 2.2, true, { hi: 'xmk' }], hp: 16, atk: 0.8, def: 1.0, spd: 44, moves: ['charge', 'slam', 'roots'], acc: 'xm_cascabel', drops: [['xm_cascabel', 1, 25]], quest: 'xm', r: 28 };
const XMK = { atl: null, hi: null };
// un fotograma de Krampus a 2× (d: 'down' | 'up' | 'left'; f: paso; pose: 'idle' | 'walk' | 'atk' | 'hurt')
function xmKrampusDraw(g, ox, oy, d, f, pose) { const r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(ox + x, oy + y, w, h); }, el = (x, y, rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(ox + x, oy + y, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, 7); g.fill(); };
  const poly = (pts, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < pts.length; i += 2) g[i ? 'lineTo' : 'moveTo'](ox + pts[i], oy + pts[i + 1]); g.closePath(); g.fill(); };
  const FUR = '#1c1418', FUR2 = '#2e2228', FUR3 = '#46363c', SK = '#1a1214', HORN = '#8a7a64', HORN2 = '#c4b498', HORN3 = '#5e5040', EYE = '#ffd23a', TONG = '#d8465a', CH = '#8a8a96', CH2 = '#c8c8d4';
  const up = d === 'up', side = d === 'left', step = pose === 'walk' ? [0, 1, 0, -1][f % 4] : 0, lift = pose === 'atk' ? [-6, 4, 0][f] || 0 : 0, bob = pose === 'idle' ? (f ? 1 : 0) : Math.abs(step) * 3;
  const cx = 60, by = 156; g.save(); if (side) { g.translate(ox * 2 + 120, 0); g.scale(-1, 1); g.translate(-0, 0); }
  // sombra
  el(cx, by, 34, 7, 'rgba(0,0,0,.3)');
  // piernas de cabra con pezuñas
  for (const s of [-1, 1]) { const sx = cx + s * 14 + (side ? s * -4 : 0), st = s * step * 8, lf = s * step > 0 ? 5 : 0, fy = by - 8 - lf;   // 8.14: zancada más larga y el pie que avanza se levanta
    poly([sx - 9, by - 52, sx + 9, by - 52, sx + 7 + st * 0.3, by - 28, sx + 4 + st, fy, sx - 5 + st, fy, sx - 6 + st * 0.3, by - 28], FUR);
    for (let k = 0; k < 5; k++) r(sx - 9 + k * 4 + st * 0.3, by - 34 + (k % 2) * 3, 3, 7, FUR2); r(sx - 5 + st, fy - 2, 10, 8, '#141012'); r(sx - 5 + st, fy - 2, 10, 2, '#3a3236'); r(sx - 1 + st, fy - 2, 1, 8, '#000000'); }
  // cesto de mimbre a la espalda (detrás si mira abajo, delante si mira arriba)
  const basket = () => { const bx = cx - 26, by0 = by - 120 - bob; r(bx, by0, 52, 44, '#7a5428'); for (let k = 0; k < 6; k++) r(bx + 2, by0 + 4 + k * 7, 48, 3, '#a8763c'); for (let k = 0; k < 7; k++) r(bx + 4 + k * 7, by0, 2, 44, '#5a3a1a');
    r(bx - 2, by0 - 3, 56, 6, '#b8864a'); r(bx - 2, by0 - 3, 56, 2, '#d8a868'); for (let k = 0; k < 5; k++) { r(bx + 8 + k * 9, by0 - 16 + (k % 2) * 5, 2, 16, '#6a4a2a'); r(bx + 7 + k * 9, by0 - 18 + (k % 2) * 5, 4, 3, '#4a3218'); } };
  if (!up) basket();
  // cuerpo peludo (pelaje en mechones) y cadenas cruzadas
  const ty = by - 58 - bob + lift * 0.3; el(cx, ty - 22, 30, 32, FUR); for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2, rx = cx + Math.cos(a) * 28, ry = ty - 22 + Math.sin(a) * 30; poly([rx - 4, ry, rx + 4, ry, rx + Math.cos(a) * 9, ry + Math.sin(a) * 9 + 3], FUR); }
  for (let k = 0; k < 9; k++) poly([cx - 26 + k * 6.5, ty + 4, cx - 22 + k * 6.5, ty + 4, cx - 24 + k * 6.5, ty + 14 + (k % 3) * 3], FUR);
  for (let k = 0; k < 16; k++) { const x = cx - 22 + ((k * 37) % 44), y = ty - 44 + ((k * 23) % 44); r(x, y, 2, 6, k % 3 ? FUR2 : FUR3); }
  if (!up) { el(cx, ty - 16, 13, 16, '#2a1e22'); for (let k = 0; k < 5; k++) r(cx - 9 + k * 4, ty - 26 + (k % 2) * 3, 2, 18, '#3a2c30'); }
  if (!up) for (let k = 0; k < 10; k++) { const t = k / 9, x = cx - 26 + t * 52, y = ty - 44 + t * 40; el(x, y, 3.2, 2.2, CH); el(x - 1, y - 1, 1.6, 1, CH2); }
  // cencerros colgando del cinturón de cadena
  r(cx - 28, ty - 2, 56, 4, '#5a5a66'); for (const [x, s] of [[-16, 1], [0, 1.2], [16, 1]]) { const bx = cx + x, bb = ty + 2 + (pose === 'walk' ? (f % 2) * 2 : 0); poly([bx - 4 * s, bb, bx + 4 * s, bb, bx + 6 * s, bb + 10 * s, bx - 6 * s, bb + 10 * s], '#b8860e'); poly([bx - 3 * s, bb + 1, bx, bb + 1, bx - 2 * s, bb + 9 * s, bx - 5 * s, bb + 9 * s], '#ffd84a'); el(bx, bb + 10 * s, 1.8 * s, 1.8 * s, '#3a2a10'); }
  // brazos: el izquierdo con las varas de abedul, el derecho con la cadena; garras grises
  const atk = pose === 'atk', ar = step * 9;   // 8.14: brazos que se balancean al andar y se alzan al atacar
  for (const s of [-1, 1]) { const sx = cx + s * 30, sy = ty - 36, hy = atk ? sy + [-30, 44, 30][f] : sy + 34 + s * -ar; poly([sx - 7, sy, sx + 7, sy, sx + 6 + s * 4, hy, sx - 6 + s * 4, hy], FUR); for (let k = 0; k < 4; k++) poly([sx - 7 + k * 4, hy - 6, sx - 4 + k * 4, hy - 6, sx - 5 + k * 4 + s * 3, hy + 4], FUR2);
    el(sx + s * 4, hy + 2, 6, 5, SK); const cu = atk && f === 0 ? -1 : 1; for (let k = 0; k < 3; k++) poly([sx + s * 4 - 5 + k * 4, hy + 2 + cu * 2, sx + s * 4 - 3 + k * 4, hy + 2 + cu * 2, sx + s * 4 - 4 + k * 4, hy + 2 + cu * 8], '#c8c0b8');
    if (s < 0) { for (let k = 0; k < 6; k++) { g.strokeStyle = k % 2 ? '#6a4a2a' : '#4a3218'; g.lineWidth = 2; g.beginPath(); g.moveTo(ox + sx - 4, oy + hy + 2); if (atk && f === 0) g.lineTo(ox + sx - 32 - k * 3, oy + hy - 10 - k * 3); else g.lineTo(ox + sx - 18 - k * 3, oy + hy - 40 - k * 4 + (atk && f === 1 ? 30 : 0)); g.stroke(); } r(sx - 7, hy - 2, 7, 5, '#a8763c'); }
    else for (let k = 0; k < 7; k++) { el(sx + 6, hy + 10 + k * 6, 2.6, 3.2, CH); el(sx + 5, hy + 9 + k * 6, 1.2, 1.4, CH2); } }
  // cabeza: hocico de cabra, cuernos de carnero retorcidos, orejas puntiagudas, ojos amarillos, lengua larga, colmillos
  const hx = cx, hy = ty - 62 + (pose === 'atk' ? [-4, 6, 0][f] || 0 : 0);
  for (const s of [-1, 1]) { // cuernos: espiral hacia atrás y arriba
    g.strokeStyle = HORN3; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(ox + hx + s * 10, oy + hy - 10); g.bezierCurveTo(ox + hx + s * 26, oy + hy - 34, ox + hx + s * 44, oy + hy - 24, ox + hx + s * 40, oy + hy - 6); g.quadraticCurveTo(ox + hx + s * 36, oy + hy + 6, ox + hx + s * 28, oy + hy - 2); g.stroke();
    g.strokeStyle = HORN; g.lineWidth = 8; g.stroke(); g.strokeStyle = HORN2; g.lineWidth = 2.5; g.beginPath(); g.moveTo(ox + hx + s * 12, oy + hy - 14); g.bezierCurveTo(ox + hx + s * 26, oy + hy - 34, ox + hx + s * 42, oy + hy - 26, ox + hx + s * 40, oy + hy - 10); g.stroke();
    for (let k = 0; k < 6; k++) { const t = k / 6, x = hx + s * (12 + t * 30), y = hy - 14 - Math.sin(t * Math.PI) * 18; r(x - 1, y - 3, 2, 6, HORN3); }
    poly([hx + s * 14, hy - 4, hx + s * 30, hy - 2, hx + s * 16, hy + 4], FUR); poly([hx + s * 16, hy - 3, hx + s * 26, hy - 1, hx + s * 17, hy + 2], '#3a2a2e'); }
  g.lineCap = 'butt'; el(hx, hy, 16, 17, FUR); for (let k = 0; k < 9; k++) poly([hx - 16 + k * 4, hy - 10, hx - 12 + k * 4, hy - 10, hx - 14 + k * 4, hy - 20 - (k % 2) * 4], FUR);
  if (!up) { el(hx, hy + 8, 11, 10, '#2a1e22'); el(hx, hy + 12, 8, 6, SK); el(hx - 1, hy + 10, 5, 2.5, '#2e2226'); r(hx - 5, hy + 10, 3, 2, '#1a0a0a'); r(hx + 2, hy + 10, 3, 2, '#1a0a0a');
    // ojos que brillan, cejas fruncidas
    for (const s of [-1, 1]) { poly([hx + s * 3, hy - 4, hx + s * 12, hy - 7, hx + s * 11, hy - 3], '#0a0608'); el(hx + s * 7, hy - 1, 3.5, 2.6, EYE); el(hx + s * 7, hy - 1, 1, 2.2, '#1a0a0a'); r(hx + s * 7 - 2, hy - 3, 1, 1, '#ffffff'); }
    // boca abierta con colmillos y lengua larga (sin sangre)
    el(hx, hy + 17, 8, 4, '#3a0a14'); for (const s of [-1, 1]) { poly([hx + s * 6, hy + 14, hx + s * 3, hy + 14, hx + s * 4.5, hy + 20], '#f4ead8'); }
    const tl = pose === 'atk' ? 30 : 22 + (f % 2) * 2; g.strokeStyle = '#a02838'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(ox + hx, oy + hy + 18); g.bezierCurveTo(ox + hx + 4, oy + hy + 28, ox + hx - 6, oy + hy + 28 + tl * 0.5, ox + hx + 2, oy + hy + 18 + tl); g.stroke();
    g.strokeStyle = TONG; g.lineWidth = 3.5; g.stroke(); g.strokeStyle = '#ff8a96'; g.lineWidth = 1; g.beginPath(); g.moveTo(ox + hx - 1, oy + hy + 20); g.bezierCurveTo(ox + hx + 3, oy + hy + 28, ox + hx - 6, oy + hy + 26 + tl * 0.5, ox + hx + 1, oy + hy + 16 + tl); g.stroke(); g.lineCap = 'butt';
    // barba de chivo
    for (let k = 0; k < 5; k++) poly([hx - 8 + k * 4, hy + 20, hx - 5 + k * 4, hy + 20, hx - 6 + k * 4 + (k - 2), hy + 30 + (k % 2) * 4], FUR); }
  else { for (let k = 0; k < 8; k++) r(hx - 12 + k * 3, hy - 8 + (k % 2) * 3, 2, 14, FUR2); basket(); }
  // cola de cabra
  if (up) poly([cx - 4, ty + 6, cx + 4, ty + 6, cx + 2 + step * 2, ty + 20, cx - 2 + step * 2, ty + 20], FUR);
  g.restore(); }
function xmKrampusAtlas() { if (XMK.atl) return XMK.atl; let N = 0; for (const a in MOBANIM) N = Math.max(N, MOBANIM[a][0] + MOBANIM[a][1]);
  const FWh = 120, FHh = 168, hi = mkCanvas(FWh * N, FHh * 4), x = hi.getContext('2d'); const DD = ['down', 'left', 'right', 'up'];
  DIRS.forEach((dir, di) => { for (const a in MOBANIM) for (let f = 0; f < MOBANIM[a][1]; f++) { const ox = (MOBANIM[a][0] + f) * FWh, oy = di * FHh; const d = dir === 'right' ? 'left' : dir;
    if (dir === 'right') { x.save(); x.translate(ox * 2 + FWh, 0); x.scale(-1, 1); xmKrampusDraw(x, ox, oy, 'down', f, a); x.restore(); } else xmKrampusDraw(x, ox, oy, d === 'left' ? 'down' : d, f, a);
    if (a === 'hurt') { x.save(); x.beginPath(); x.rect(ox, oy, FWh, FHh); x.clip(); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(255,255,255,.38)'; x.fillRect(ox, oy, FWh, FHh); x.restore(); } } });
  const FW = FWh >> 1, FH = FHh >> 1, img = mkCanvas(FW * N, FH * 4), ix = img.getContext('2d'); ix.imageSmoothingEnabled = true; ix.drawImage(hi, 0, 0, img.width, img.height);
  const idx = {}; for (const a in MOBANIM) idx[a] = MOBANIM[a][0]; return (XMK.atl = { img, hi, fw: FW, fh: FH, idx, ax: FW >> 1, ay: FH - 6 }); }
hookAround('mobAtlasFor', (next, art) => { if (art && art[4] && art[4].hi === 'xmk') return xmKrampusAtlas(); return next(art); });
// ---------------- la pelea ----------------
const XMK_ST = { m: null };
function xmKrampusLv() { return Math.max(5, Math.min(MAXLV || 700, (G.P.lv | 0) + 2)); }
function xmKrampusFight() { const M = G.map, S = xmS(); if (!M || M.id !== 'xm_polo' || XMK_ST.m && !XMK_ST.m.remove && XMK_ST.m.hp > 0) return; const [ax, ay] = XMP.arena;
  const first = S.st === 6 && !S.ok, P = G.P;
  const spawn = () => { const m = spawnMob('xm_krampus', xmKrampusLv(), (ax + 2) * 16 + 8, (ay - 2) * 16 + 8, 0, null, true); m.map = M.id; m.state = 'chase'; m.aggroR = 400; m.xmK = 1; m.noLeash = 1; m.home = { x: m.x, y: m.y }; G.ents.push(m); XMK_ST.m = m; showBoss(m); setMusic('boss'); G.shake = 8; };
  // 8.13 (Sergio: «las cinemáticas del evento se puedan repetir siempre, solo darle a Saltar»): la entrada de Krampus sale en cada pelea
  const intro = [{ cam: [ax + 2, ay - 2] }, { fn: () => { G.shake = 10; sfx('hurt'); burst((ax + 2) * 16, (ay - 2) * 16, 26, { sp: 70, up: 50, g: 80, life: 1, c: ['#1c1418', '#46363c', '#e4eefa'] }); } }, { wait: 0.6 }];
  if (!first) { xmCine(intro.concat([{ say: null, n: 'Krampus', tx: L2('¿Otra vez tú? Esta vez no te escapas: ¡a mi saco!', 'You again? This time you won\'t escape: into my sack!') },
    { say: 'P', tx: L2('Ya te gané una vez. ¡Lo haré otra!', 'I beat you once. I\'ll do it again!') }, { cam: null }]), spawn); return; }
  xmCine(intro.concat([
    { say: null, n: 'Krampus', tx: L2('¿Quién se atreve a entrar en MI cueva? ¿Otro amigo del gordo de rojo?', 'Who dares enter MY cave? Another friend of the fat man in red?') },
    { say: null, n: 'Krampus', tx: L2('La Estrella es mía. Sin ella no hay trineos... ¡y sin trineos no hay Navidad! ¡JA!', 'The Star is mine. No Star, no sleighs... and no sleighs, no Christmas! HA!') },
    { say: 'P', tx: L2('Devuélvela, o te la quito yo.', 'Give it back, or I\'ll take it.') },
    { say: null, n: 'Krampus', tx: L2('¡Inténtalo, si te atreves!', 'Try it, if you dare!') }, { cam: null }]), spawn); }
// entrar en la arena con la misión 6 (o retarlo de nuevo cada día)
V33_TICKS.push(() => { const M = G.map; if (!M || M.id !== 'xm_polo' || !xmLive() || (typeof XCN !== 'undefined' && XCN.on) || ACT.k) return; const S = xmS(), P = G.P, [ax, ay] = XMP.arena;
  if (Math.hypot(P.x - (ax * 16 + 8), P.y - (ay * 16 + 8)) > 40) return; if (XMK_ST.m && !XMK_ST.m.remove && XMK_ST.m.hp > 0) return;
  if (S.st === 6 && !S.ok) { xmKrampusFight(); return; } });
XACT.xm_krampus = [() => xmS().st >= 7 ? '😈 ' + L2('Retar a Krampus', 'Challenge Krampus') + (xmS().kd === xmToday() ? ' ✓' : '') : '', 'sword', () => { const S = xmS(); if (S.st < 7) return; if (S.kd === xmToday()) { toast(L2('Krampus está descansando. Vuelve mañana.', 'Krampus is resting. Come back tomorrow.'), 'info'); return; } xmKrampusFight(); }];
hookAfter('xmMakePolo', (M) => { if (!M || M.xmKr) return; M.xmKr = 1; xmPut(M, 'cartel', XMP.arena[0] - 2, XMP.arena[1] + 1, { xact: 'xm_krampus' }); });
hookAfter('killMob', (r, m) => { if (!m || m.mid !== 'xm_krampus') return; const S = xmS(); XMK_ST.m = null; showBoss(null); setMusic(null);
  if (S.st === 6 && !S.ok) { S.st = 7; S.ok = 0; markDirty(true); setTimeout(() => xmCine([{ say: null, n: 'Krampus', tx: L2('¡Uf! Vale, vale... toma tu estrellita. Pero el año que viene vuelvo.', 'Oof! Fine, fine... take your little star. But I\'ll be back next year.') },
    { fn: () => { burst(G.P.x, G.P.y - 30, 24, { sp: 60, up: 60, g: 60, life: 1.1, c: ['#ffd84a', '#ffffff', '#fff2b0'] }); sfx('coin'); } }, { anim: 'P', an: 'cheer', tt: 1 }], () => { banner('⭐ ' + L2('¡La Estrella del Gran Árbol!', 'The Great Tree\'s Star!'), XM_MIS[7].go()); xmHudSet(); }), 700); }
  else { S.kd = xmToday(); giveItem('xm_regalo', 1); if (typeof xmMis === 'function') xmMis(); markDirty(true); } });
// si sales del Polo Norte en plena pelea, Krampus vuelve a su cueva
hookBefore('setMap', () => { if (XMK_ST.m) { XMK_ST.m.remove = true; XMK_ST.m = null; showBoss(null); } });
