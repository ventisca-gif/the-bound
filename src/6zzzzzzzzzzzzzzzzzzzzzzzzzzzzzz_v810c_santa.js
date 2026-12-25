// ============================================================
// 8.10 · NAVIDAD (c): Papá Noel, Señora Noel, duendes, renos, CINEMÁTICAS EN PLENO JUEGO e historia con misiones
// Cinemática: el juego sigue en el mapa (los personajes caminan de verdad), con franjas negras, la cámara que sigue a
// quien habla y el texto que se escribe solo abajo (toca para seguir, «Saltar» para terminarla). Va como un SCENE propio
// (kind 'xm'), así el héroe no se mueve ni ataca mientras dura.
// ============================================================
// ---------------- personajes ----------------
const XM_NPC = {
  xm_santa: [L2('Papá Noel', 'Santa Claus'), L2('Polo Norte', 'North Pole'), { g: 'm', hs: 0, hair: 'blanco', skin: 0, eyes: 'azul' }, { body: 'c_xm_santa', head: 'c_xm_santa_cab' }],
  xm_noel: [L2('Señora Noel', 'Mrs. Claus'), L2('Puesto de dulces', 'Sweets stall'), { g: 'f', hs: 3, hair: 'blanco', skin: 0, eyes: 'azul' }, { body: 'c_xm_santa', head: 'c_xm_noel_cab' }],
  xm_ramita: [L2('Ramita', 'Twig'), L2('Jefa de los duendes', 'Head elf'), { g: 'f', hs: 1, hair: 'rojo', skin: 0, eyes: 'verde' }, { body: 'c_xm_elfo', head: 'c_xm_elfo_cab' }],
  xm_pino: [L2('Pino', 'Pine'), L2('Duende cartero', 'Postman elf'), { g: 'm', hs: 0, hair: 'rubio', skin: 1, eyes: 'cafe' }, { body: 'c_xm_elfo', head: 'c_xm_elfo_cab' }],
};
const XM_ELF_APP = [['m', 0, 'castano', 0], ['f', 2, 'rubio', 1], ['m', 3, 'negro', 2], ['f', 0, 'castano', 0], ['m', 1, 'rojo', 0], ['f', 4, 'negro', 3], ['m', 2, 'rubio', 1], ['f', 1, 'castano', 2]];
const XM_ELF_N = [L2('Duende Chispa', 'Spark the Elf'), L2('Duende Canela', 'Cinnamon the Elf'), L2('Duende Tuerca', 'Bolt the Elf'), L2('Duende Nevada', 'Snowy the Elf'), L2('Duende Brillo', 'Glimmer the Elf'), L2('Duende Pimienta', 'Pepper the Elf'), L2('Duende Bellota', 'Acorn the Elf'), L2('Duende Musgo', 'Moss the Elf')];
const XM_ELF_L = [L2('¡No hay tiempo que perder! Faltan pocos días para Navidad.', 'No time to waste! Christmas is just days away.'), L2('Este tren de juguete tiene 312 piezas. Llevo 311.', 'This toy train has 312 pieces. I\'ve done 311.'), L2('Si ves una galleta suelta, no es mía. Bueno, sí.', 'If you see a loose cookie, it isn\'t mine. Well, it is.'), L2('El papel rojo para los niños buenos y el verde... también para los buenos.', 'Red paper for the good kids, and green... also for the good kids.'), L2('¡Jo, jo! Así se ríe el jefe. Yo todavía practico.', 'Ho, ho! That\'s how the boss laughs. I\'m still practising.'), L2('Cuidado con la cueva del noreste. Ahí vive Krampus.', 'Careful with the cave in the north-east. Krampus lives there.')];
for (const id in XM_NPC) { const [n, title] = XM_NPC[id]; NPCS[id] = { n, title, look: LK({}), lines: [], quests: [] }; }
XM_ELF_APP.forEach((a, i) => { NPCS['xm_elf' + i] = { n: XM_ELF_N[i], title: L2('Fábrica de Santa', 'Santa\'s Factory'), look: LK({}), lines: [XM_ELF_L[i % XM_ELF_L.length], XM_ELF_L[(i + 2) % XM_ELF_L.length]], quests: [] }; });
NPCS.xm_santa.lines = [L2('¡Jo, jo, jo! ¿Has sido bueno este año? Yo creo que sí.', 'Ho, ho, ho! Have you been good this year? I think so.')];
NPCS.xm_noel.lines = [L2('Chocolate caliente, galletas recién hechas... ¡y regalos por cascabeles!', 'Hot chocolate, fresh cookies... and gifts for bells!')];
NPCS.xm_ramita.lines = [L2('Aquí se hace la magia. Con mucho pegamento, eso sí.', 'This is where the magic happens. With lots of glue, mind you.')];
NPCS.xm_pino.lines = [L2('¡El portal navideño está abierto hasta el 31 de enero! Entra y saluda a Papá Noel.', 'The Christmas portal is open until 31 January! Go in and say hi to Santa.')];
const XM_ANIMS = ['idle', 'walk', 'chop', 'gather', 'cheer', 'wave', 'atk', 'dance'];
function xmNpcLook(id) { if (XM_NPC[id]) return [XM_NPC[id][2], XM_NPC[id][3]]; const i = +id.replace('xm_elf', ''), a = XM_ELF_APP[i] || XM_ELF_APP[0]; return [{ g: a[0], hs: a[1], hair: a[2], skin: a[3], eyes: 'cafe' }, { body: 'c_xm_elfo', head: 'c_xm_elfo_cab' }]; }
for (const id of Object.keys(XM_NPC).concat(XM_ELF_APP.map((a, i) => 'xm_elf' + i))) NPCS[id].atlas = () => getAtlas('XMN_' + id, () => { const [app, cos] = xmNpcLook(id), L = xmNpcCos(() => heroLook('guerrero', app, { weapon: 0 }, cos, {})); L.weapon = null; L.back = null; return xmNpcCos(() => buildAtlas(L, XM_ANIMS, drawHero)); });
// los duendes que trabajan no tapan las mesas: se habla con ellos solo si no hay otra cosa delante
hookAround('interactTarget', (next) => { const r = next(); if (!(r && r.kind === 'npc' && r.e && r.e.xmMute)) return r; const mu = G.ents.filter(e => e.xmMute && e.map === G.P.map); for (const e of mu) e.type = 'npc_xm'; try { return next() || r; } finally { for (const e of mu) e.type = 'npc'; } });
// animación propia de los personajes del Polo Norte (trabajar, saludar, pasear)
function xmNpcTick(e, dt) { if (e.xmPath && !XCN.on) { const p = e.xmPath[e.xmPi]; const dx = p[0] * 16 + 8 - e.x, dy = p[1] * 16 + 8 - e.y; if (Math.hypot(dx, dy) < 2) { e.xmPi = (e.xmPi + 1) % e.xmPath.length; e.xmWait = 0.6 + Math.random() * 1.6; } if (e.xmWait > 0) { e.xmWait -= dt; e.anim = e.xmWork || 'idle'; } else npcStep(e, p[0] * 16 + 8, p[1] * 16 + 8, e.xmSp || 34, dt); }
  if (e.anim !== 'walk') { e.at = (e.at || 0) + dt; const n = (ANIMS[e.anim] || [0, 2])[1], fps = e.anim === 'chop' ? 5 : e.anim === 'cheer' || e.anim === 'dance' ? 6 : 2; if (e.at > 1 / fps) { e.at = 0; e.af = (e.af + 1) % n; } } }
V33_TICKS.push(dt => { const M = G.map; if (!M || !(M.id === 'xm_polo' || M.id === 'xm_fab' || M.isWorld)) return; for (const e of G.ents) if (e.xmNpc && e.map === M.id) xmNpcTick(e, dt || 0.016); });
function xmNpc(id, M, x, y, o) { const e = spawnNPC(id, x * 16 + 8, y * 16 + 8, M.id, Object.assign({ face: 'down' }, o || {})); if (e) { e.scene = 1; e.xmNpc = 1; e.xmPi = 0; if (o && o.work) { e.anim = o.work; e.xmWork = o.work; } } return e; }
// ---------------- renos (arte HD propio, 2 fotogramas) ----------------
const XM_REN = [[L2('Copito', 'Snowflake'), '#8a5a34'], [L2('Avellana', 'Hazel'), '#7a4a2a'], [L2('Trueno', 'Thunder'), '#6a3e22']];
function xmRenArt(i, fr, dir) { const k = 'ren' + i + fr + dir; if (XMA.hd[k]) return XMA.hd[k]; const col = XM_REN[i][1];
  const c = xmArt(40, 34, (g, r, el, poly) => { const L = xmK(col, 1.3), D = xmK(col, 0.7), bob = fr ? 1 : 0; el(40, 64, 26, 4, 'rgba(40,60,90,.28)');
    const legs = fr ? [[18, 2], [28, -2], [48, -2], [58, 2]] : [[18, -2], [28, 2], [48, 2], [58, -2]]; for (const [x, o] of legs) { r(x + o, 44, 5, 18, D); r(x + o, 58, 5, 4, '#2a1a10'); }
    el(38, 40 - bob, 24, 12, D); el(37, 38 - bob, 22, 10, col); el(34, 34 - bob, 14, 5, L); el(36, 46 - bob, 16, 4, '#e8dcc8'); poly([12, 34 - bob, 4, 30 - bob, 10, 40 - bob], col);
    // cabeza, astas, hocico y collar con cascabel
    const hx = 62, hy = 22 - bob; r(56, hy + 8, 9, 14, col); el(hx, hy, 9, 8, col); el(hx + 7, hy + 3, 6, 4, L); el(hx + 12, hy + 3, 2.5, 2.5, i === 0 ? '#e8303c' : '#2a1a10'); r(hx - 1, hy - 3, 2, 2, '#1a1a1a'); r(hx - 1, hy - 3, 1, 1, '#ffffff');
    g.strokeStyle = '#d8c090'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(hx - 4, hy - 6); g.lineTo(hx - 8, hy - 18); g.lineTo(hx - 14, hy - 22); g.moveTo(hx - 7, hy - 15); g.lineTo(hx - 1, hy - 21); g.moveTo(hx + 1, hy - 6); g.lineTo(hx + 4, hy - 17); g.lineTo(hx + 9, hy - 20); g.stroke();
    r(54, hy + 12, 12, 3, '#c81e2a'); el(60, hy + 16, 2.5, 2.5, '#ffd23a'); el(hx - 7, hy - 4, 3, 2, D); });
  return (XMA.hd[k] = { c, ax: 20, ay: 32 }); }
hookBefore('drawEnt', (e, cx, cy) => { if (e.type !== 'xmren') return; try { const moving = e.mv > 0; const s = xmRenArt(e.ri, moving ? (Math.floor(G.t * 6) % 2) : (Math.floor(G.t * 1.5) % 2 && 0), 'r'); const x = Math.round(e.x - cx), y = Math.round(e.y - cy);
  if (e.fl) { ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1); ctx.drawImage(s.c, -s.ax, -s.ay, s.c.width / 2, s.c.height / 2); ctx.restore(); } else ctx.drawImage(s.c, x - s.ax, y - s.ay, s.c.width / 2, s.c.height / 2);
  if (e.lost && !XCN.on) { const b = Math.sin(G.t * 4) * 2; ctx.fillStyle = '#ffd23a'; ctx.fillRect(x - 1, y - 44 + b, 3, 7); ctx.fillRect(x - 1, y - 35 + b, 3, 2); } } catch (err) { errOnce('xmren', err); } return HOOK_SKIP; });
function xmRenTick(e, dt) { e.mv = 0; if (e.goto) { const dx = e.goto[0] - e.x, dy = e.goto[1] - e.y, d = Math.hypot(dx, dy); if (d < 3) { e.goto = null; if (e.onArrive) { const f = e.onArrive; e.onArrive = null; f(); } } else { const v = Math.min(d, (e.sp || 60) * dt); e.x += dx / d * v; e.y += dy / d * v; e.mv = 1; if (Math.abs(dx) > 0.5) e.fl = dx < 0; } return; }
  e.wt = (e.wt || 0) - dt; if (e.wt <= 0) { e.wt = 2 + Math.random() * 3; if (Math.random() < 0.5) { const a = Math.random() * 6.283; e.goto = [e.hx + Math.cos(a) * 20, e.hy + Math.sin(a) * 12]; e.sp = 18; } } }
V33_TICKS.push(dt => { const M = G.map; if (!M || M.id !== 'xm_polo') return; for (const e of G.ents) if (e.type === 'xmren' && e.map === M.id) xmRenTick(e, dt || 0.016); });
// ---------------- población del Polo Norte y la fábrica ----------------
const XM_REN_LOST = [[56, 36], [5, 14], [40, 41]];
function xmEnterPolo(M) { const S = xmS(); G.ents = G.ents.filter(e => !(e.map === M.id && (e.xmNpc || e.type === 'xmren')));
  const santa = xmNpc('xm_santa', M, XMP.santa[0], XMP.santa[1] + 1); M.santa = santa;
  xmNpc('xm_noel', M, XMP.stall[0], XMP.stall[1] + 1);
  const e1 = xmNpc('xm_elf0', M, 27, 31); e1.xmPath = [[27, 31], [37, 31], [37, 36], [27, 36]];
  const e2 = xmNpc('xm_elf1', M, 9, 34, { work: 'gather' }); e2.xmMute = 1; e2.dir = 'right';
  const e3 = xmNpc('xm_elf2', M, 14, 33); e3.xmPath = [[14, 33], [10, 30], [14, 28]]; e3.xmWork = 'gather';
  const e4 = xmNpc('xm_elf3', M, 42, 16); e4.xmPath = [[42, 16], [46, 22], [38, 26], [42, 16]];
  const e5 = xmNpc('xm_elf4', M, 25, 24, { work: 'cheer' }); e5.dir = 'right';
  // renos: en el establo, o perdidos si toca la misión de encontrarlos
  XM_REN.forEach((r, i) => { const lost = S.st === 2 && !S.ok && !S.rn[i]; const p = lost ? XM_REN_LOST[i] : [6 + i * 3, 25]; G.ents.push({ type: 'xmren', ri: i, x: p[0] * 16 + 8, y: p[1] * 16 + 10, hx: p[0] * 16 + 8, hy: p[1] * 16 + 10, map: M.id, noShadow: 1, lost, fl: i % 2 === 0 }); });
  if (!S.st && !XCN.on) setTimeout(() => { if (G.map === M && !xmS().st) xmIntro(); }, 700);
  else xmHudSet(); }
function xmEnterFab(M) { G.ents = G.ents.filter(e => !(e.map === M.id && e.xmNpc));
  const ra = xmNpc('xm_ramita', M, 16, 5); ra.dir = 'down';
  XMFP.benches.forEach(([x, y], i) => { const e = xmNpc('xm_elf' + (i + 2), M, x + (i % 2), y + 1, { work: 'chop' }); e.dir = 'up'; e.xmMute = 1; });
  const a = xmNpc('xm_elf0', M, 3, 11); a.xmPath = [[3, 11], [12, 11]]; a.xmWork = 'gather'; a.xmSp = 26;
  const b = xmNpc('xm_elf1', M, 19, 5, { work: 'gather' }); b.dir = 'up'; b.xmMute = 1;
  const c = xmNpc('xm_elf6', M, 9, 6, { work: 'gather' }); c.dir = 'up'; c.xmMute = 1;
  const d = xmNpc('xm_elf7', M, 17, 18); d.xmPath = [[17, 18], [17, 9], [14, 9], [14, 18]]; d.xmWork = 'gather';
  xmHudSet(); }
// juguetes que avanzan por la cinta (arte guardado, se dibuja como una lista corta)
const XM_TOYS = ['tren', 'oso', 'robot', 'pelota', 'cubo'];
Object.assign(XM_ART, {
  tren: [10, 8, 5, 7, (g, r, el) => { r(2, 4, 14, 8, '#d8283a'); r(10, 0, 6, 6, '#d8283a'); r(3, 5, 6, 2, '#ff6a74'); el(5, 13, 2.5, 2.5, '#2a2a30'); el(13, 13, 2.5, 2.5, '#2a2a30'); r(14, 1, 4, 3, '#ffd23a'); }],
  oso: [10, 10, 5, 9, (g, r, el) => { el(10, 12, 6, 6, '#a86a3a'); el(10, 6, 5, 5, '#a86a3a'); el(6, 2, 2, 2, '#a86a3a'); el(14, 2, 2, 2, '#a86a3a'); el(10, 7, 2, 1.5, '#e8c8a0'); r(8, 5, 1, 1, '#1a1a1a'); r(11, 5, 1, 1, '#1a1a1a'); r(7, 10, 6, 2, '#c81e2a'); }],
  robot: [10, 10, 5, 9, (g, r, el) => { r(4, 8, 12, 10, '#8a9ab8'); r(5, 2, 10, 7, '#aab8d4'); r(7, 4, 2, 2, '#3aff8a'); r(11, 4, 2, 2, '#3aff8a'); r(9, 0, 2, 2, '#e8303c'); r(6, 11, 8, 2, '#ffd23a'); }],
  pelota: [8, 8, 4, 7, (g, r, el) => { el(8, 8, 7, 7, '#3a7ae0'); r(1, 7, 14, 2, '#ffd23a'); el(5, 5, 2, 2, '#ffffff'); }],
  cubo: [8, 8, 4, 7, (g, r) => { r(1, 2, 14, 13, '#2a8a4a'); r(2, 3, 12, 3, '#5ac07a'); r(6, 6, 4, 6, '#ffffff'); r(7, 8, 2, 1, '#2a8a4a'); }],
});
WORLD_DRAW.push((cx, cy) => { const M = G.map; if (!M || M.id !== 'xm_fab') return; const y = XMFP.belt[0] * 16 + 6, x0 = XMFP.belt[1] * 16, x1 = XMFP.belt[2] * 16 + 16, span = x1 - x0;
  for (let k = 0; k < 7; k++) { const x = x0 + ((G.t * 22 + k * span / 7) % span); const s = xmHd(XM_TOYS[k % 5]); if (s) ctx.drawImage(s.c, Math.round(x - s.ax - cx), Math.round(y - s.ay - cy), s.c.width / 2, s.c.height / 2); } });

// ============================================================
// CINEMÁTICAS EN PLENO JUEGO
// ============================================================
const XCN = { on: 0, q: [], cur: null, cam: null, done: null, el: null, typ: 0, txt: '', tw: 0 };
function xcActor(k) { if (!k) return null; if (k === 'P') return G.P; if (typeof k === 'object') return k; return G.ents.find(e => e.map === G.map.id && (e.id === k || e.xmTag === k)) || null; }
function xcUI(on) { let el = XCN.el; if (on && !el) { el = XCN.el = document.createElement('div'); el.id = 'xmCine'; el.innerHTML = '<div class="xcb xct"></div><div class="xcb xcbt"><div class="xcbox"><b class="xcn"></b><span class="xctx"></span><i class="xcgo">▸</i></div></div><button class="xcskip"></button>'; document.body.appendChild(el);
    el.addEventListener('pointerdown', ev => { if (ev.target.classList.contains('xcskip')) { xcSkip(); return; } xcTap(); }); }
  if (!el) return; el.querySelector('.xcskip').textContent = L2('Saltar ⏭', 'Skip ⏭'); el.classList.toggle('on', !!on); document.body.classList.toggle('xmcine', !!on); }
function xmCine(steps, done) { if (XCN.on) { if (done) done(); return; } XCN.on = 1; XCN.q = steps.slice(); XCN.done = done; XCN.cur = null; XCN.cam = 'P'; SCENE = { kind: 'xm', e: null, t: 0, dur: 1e9 }; closePanel && closePanel(); xcUI(true); xcSay(null); }
function xcSay(st) { const el = XCN.el; if (!el) return; const box = el.querySelector('.xcbox'); if (!st) { box.style.visibility = 'hidden'; return; } box.style.visibility = 'visible'; el.querySelector('.xcn').textContent = st.n || ''; XCN.txt = st.tx; XCN.typ = 0; XCN.tw = 0; el.querySelector('.xctx').textContent = ''; el.querySelector('.xcgo').style.opacity = 0; }
function xcTap() { const s = XCN.cur; if (!s || s.say === undefined) return;   // 8.15: las frases de Krampus llevan say: null (antes no se podían pasar tocando)
  if (XCN.typ < XCN.txt.length) { XCN.typ = XCN.txt.length; XCN.el.querySelector('.xctx').textContent = XCN.txt; return; } s.fin = 1; }
function xcEnd() { const d = XCN.done; XCN.on = 0; XCN.cur = null; XCN.q = []; XCN.cam = null; XCN.done = null; if (SCENE && SCENE.kind === 'xm') SCENE = null; xcUI(false); const P = G.P; if (P) { setAnim(P, 'idle'); P.busy = 0; } for (const e of G.ents) if (e.xcHold) { e.xcHold = 0; } updateCamera(0, false); if (d) try { d(); } catch (e) { errOnce('xcdone', e); } }
function xcSkip() { const q = [XCN.cur].concat(XCN.q); XCN.q = []; for (const s of q) { if (!s) continue; try { if (s.walk) { const e = xcActor(s.walk); if (e) { e.x = s.to[0] * 16 + 8; e.y = s.to[1] * 16 + 8; e.anim = 'idle'; } } else if (s.fn && !s.ran) { s.ran = 1; s.fn(); } else if (s.face) { const e = xcActor(s.face); if (e) e.dir = s.d; } } catch (e) { errOnce('xcskip', e); } } xcEnd(); }
// un paso: {walk, to:[tx,ty], sp} · {say, n, tx} · {face, d} · {anim, an, t} · {cam} · {wait} · {fn}
function xcStart(s) { s.t = 0; if (s.say !== undefined) { const e = xcActor(s.say); if (e) XCN.cam = e; xcSay({ n: s.n || (e && e.def ? e.def.n : e === G.P ? G.P.name : ''), tx: s.tx }); sfx('talk'); }
  else xcSay(null);
  if (s.cam !== undefined) XCN.cam = s.cam; if (s.anim) { const e = xcActor(s.anim); if (e) { e.anim = s.an; e.af = 0; e.at = 0; e.xcHold = 1; if (e === G.P) setAnim(e, s.an); } }
  if (s.face) { const e = xcActor(s.face); if (e) e.dir = s.d; } if (s.fn) { s.ran = 1; s.fn(); } }
hookAround('sceneUpdate', (next, dt) => { if (!SCENE || SCENE.kind !== 'xm') return next(dt); dt = dt || 0.016; const P = G.P;
  if (!XCN.cur) { XCN.cur = XCN.q.shift(); if (!XCN.cur) { xcEnd(); return; } xcStart(XCN.cur); } const s = XCN.cur; s.t += dt; let fin = false;
  if (s.walk) { const e = xcActor(s.walk); if (!e) fin = true; else { const tx = s.to[0] * 16 + 8, ty = s.to[1] * 16 + 8; if (Math.hypot(tx - e.x, ty - e.y) < 2.5 || s.t > 12) { e.x = tx; e.y = ty; e.anim = 'idle'; if (s.d) e.dir = s.d; fin = true; } else { npcStep(e, tx, ty, s.sp || 46, dt); if (e === P) stepAnim(P, 0, 1); } if (s.cam === undefined && !s.nocam) XCN.cam = e; } }
  else if (s.say !== undefined) { XCN.tw += dt; const n = Math.min(XCN.txt.length, Math.floor(XCN.tw * 38)); if (n !== XCN.typ && XCN.typ < XCN.txt.length) { XCN.typ = n; XCN.el.querySelector('.xctx').textContent = XCN.txt.slice(0, n); } if (XCN.typ >= XCN.txt.length) { XCN.el.querySelector('.xcgo').style.opacity = 1; if (s.auto && s.t > 1.4 + XCN.txt.length * 0.035) fin = true; } if (s.fin) fin = true; }
  else if (s.anim) { if (s.t >= (s.t0 || s.tt || 1.2)) fin = true; }
  else if (s.wait !== undefined) { if (s.t >= s.wait) fin = true; }
  else fin = true;
  // animaciones de los que están quietos en la escena
  for (const e of G.ents) if (e.xmNpc && e.map === G.map.id && e.anim !== 'walk') xmNpcTick(e, dt);
  if (P.anim !== 'walk') stepAnim(P, dt, P.anim === 'cheer' || P.anim === 'dance' ? 6 : 2.5);
  if (fin) { if (s.walk) { const e = xcActor(s.walk); if (e === P) setAnim(P, 'idle'); } XCN.cur = null; } });
// la cámara sigue a quien habla o camina (suave)
hookBefore('updateCamera', (dt, snap) => { if (!XCN.on || !XCN.cam) return; const M = G.map, t = XCN.cam === 'P' ? G.P : Array.isArray(XCN.cam) ? { x: XCN.cam[0] * 16 + 8, y: XCN.cam[1] * 16 + 8 } : XCN.cam; if (!t || !M) return;
  const bx = ESC.m && !Array.isArray(XCN.cam) ? ESC.m : null, hb = bx && Math.hypot(bx.x - t.x, bx.y - t.y) < 170;   // 8.31: con un jefe, entero entre las dos franjas; si hablas tú, los dos en el cuadro
  let tx = (hb ? (bx.x * 2 + t.x) / 3 : t.x) - VW / 2, ty = hb ? bx.y - (bx.z || 0) - Math.max(20, (bx.hgt || 0) / 2) - VH * 0.465 : t.y - 20 - VH / 2; const mw = M.w * 16, mh = M.h * 16; tx = mw < VW ? (mw - VW) / 2 : clamp(tx, 0, mw - VW); ty = mh < VH ? (mh - VH) / 2 : clamp(ty, 0, mh - VH);
  if (snap) { G.cam.x = tx; G.cam.y = ty; } else { const k = 1 - Math.pow(0.04, dt || 0.016); G.cam.x += (tx - G.cam.x) * k; G.cam.y += (ty - G.cam.y) * k; } return HOOK_SKIP; });
{ const st = document.createElement('style'); st.textContent = `#xmCine{position:fixed;inset:0;z-index:60;pointer-events:none}#xmCine.on{pointer-events:auto}
#xmCine .xcb{position:absolute;left:0;right:0;background:#000;transition:transform .5s ease;height:13vh}#xmCine .xct{top:0;transform:translateY(-100%)}#xmCine .xcbt{bottom:0;transform:translateY(100%);height:20vh;display:flex;align-items:center;justify-content:center}
#xmCine.on .xct,#xmCine.on .xcbt{transform:none}#xmCine .xcbox{max-width:min(880px,92vw);width:100%;color:#fff;font-size:clamp(14px,2.4vh,20px);line-height:1.35;padding:0 1em;position:relative;text-shadow:0 1px 0 #000}
#xmCine .xcn{display:block;color:#ffd23a;font-size:.9em;margin-bottom:.15em}#xmCine .xcgo{position:absolute;right:.6em;bottom:-.2em;color:#ffd23a;font-style:normal;animation:xcb 0.8s infinite alternate}@keyframes xcb{to{transform:translateX(4px)}}
#xmCine .xcskip{position:absolute;top:2.2vh;right:1.2em;background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.35);border-radius:8px;padding:.3em .8em;font:inherit;font-size:13px;display:none}#xmCine.on .xcskip{display:block}
body.xmcine #hud{opacity:0!important;pointer-events:none!important}body.xmcine #mgHud,body.xmcine #xmHud{display:none!important}
#xmHud{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 6px);transform:translateX(-50%);z-index:9;background:rgba(20,30,50,.82);color:#fff;border:1px solid #ffd23a;border-radius:10px;padding:3px 10px;font-size:12px;pointer-events:none;white-space:nowrap;max-width:70vw;overflow:hidden;text-overflow:ellipsis}`; document.head.appendChild(st); }

// ============================================================
// HISTORIA: «La Estrella del Gran Árbol»
// st 0 sin empezar · 1 envolver regalos · 2 renos perdidos · 3 guerra de bolas de nieve · 4 patinaje en el lago ·
// 5 repartir regalos en Albor · 6 Krampus · 7 la estrella · 8 terminada (después: reparto diario)
// S.ok = la misión actual ya está hecha (vuelve con Papá Noel)
// ============================================================
const XM_MIS = [null,
  { n: () => L2('Ayuda a envolver regalos', 'Help wrap gifts'), go: () => L2('Ve a la Fábrica de Santa y habla con Ramita. Envuelve 8 regalos en las mesas.', 'Go to Santa\'s Factory and talk to Twig. Wrap 8 gifts at the tables.'), at: () => G.map.id === 'xm_fab' ? [21, 16] : XMP.fabDoor },
  { n: () => L2('Los renos perdidos', 'The lost reindeer'), go: () => L2('Copito, Avellana y Trueno se han escapado. Búscalos por el Polo Norte y tócalos para que vuelvan al establo.', 'Snowflake, Hazel and Thunder have run away. Find them around the North Pole and touch them so they go back to the stable.'), at: () => { const S = xmS(), i = [0, 1, 2].find(k => !S.rn[k]); return i === undefined ? XMP.stable : XM_REN_LOST[i]; } },
  { n: () => L2('Guerra de bolas de nieve', 'Snowball fight'), go: () => L2('Gana la guerra de bolas de nieve contra los duendes en el campo del suroeste.', 'Win the snowball fight against the elves in the south-west field.'), at: () => [14, 42] },
  { n: () => L2('Estrellas en el lago helado', 'Stars on the frozen lake'), go: () => L2('Patina por el lago helado del este y recoge 15 estrellas en 40 segundos (cuidado con las grietas).', 'Skate across the frozen lake to the east and collect 15 stars in 40 seconds (watch out for the cracks).'), at: () => [43, 21] },
  { n: () => L2('Reparte regalos en Albor', 'Deliver gifts in Albor'), go: () => L2('Lleva un regalo a Mira, Rolf, Pip y Marta en Aldea Albor.', 'Take a gift to Mira, Rolf, Pip and Marta in Albor Village.'), at: null },
  { n: () => L2('¡Krampus se llevó la Estrella!', 'Krampus took the Star!'), go: () => L2('Ve a la cueva del noreste y derrota a Krampus para recuperar la Estrella del Gran Árbol.', 'Go to the cave in the north-east and defeat Krampus to get the Great Tree\'s Star back.'), at: () => XMP.arena },
  { n: () => L2('La Estrella del Gran Árbol', 'The Great Tree\'s Star'), go: () => L2('Lleva la Estrella a Papá Noel, en la plaza del Gran Árbol.', 'Take the Star to Santa, in the Great Tree square.'), at: () => XMP.santa },
];
const XM_DELIV = ['mira', 'rolf', 'pip', 'marta'];
// 8.16 (Sergio: «no te guía, de noche y de día desaparecen»): el reparto diario solo con vecinos que siempre están en la plaza de Albor
const XM_DPOOL = ['mira', 'rolf', 'pip', 'marta', 'greta', 'tomas'];
function xmMisText() { const S = xmS(); if (!xmLive()) return ''; if (S.st >= 8) { const D = xmDaily(); return D && !D.done ? '🎁 ' + L2('Reparto del día: ', 'Today\'s delivery: ') + D.got.length + '/' + D.who.length : ''; }
  if (!S.st) return '🎄 ' + L2('Entra al portal navideño de Albor', 'Go through the Christmas portal in Albor'); const m = XM_MIS[S.st]; if (!m) return '';
  if (S.ok) return '🎄 ' + L2('Vuelve con Papá Noel', 'Go back to Santa'); let ex = ''; if (S.st === 2) ex = ' ' + Object.keys(S.rn).length + '/3'; if (S.st === 5) ex = ' ' + Object.keys(S.dl).length + '/4'; if (S.st === 1) ex = ' ' + (S.wr | 0) + '/8'; return '🎄 ' + m.n() + ex; }
function xmHudSet() { const M = G.map, show = xmLive() && M && (M.id === 'xm_polo' || M.id === 'xm_fab' || (xmS().st === 5 && !xmS().ok) || (xmS().st >= 8 && xmDaily() && !xmDaily().done && M.isWorld)); let d = $('#xmHud');
  const t = show ? xmMisText() : ''; if (!t) { if (d) d.remove(); return; } if (!d) { d = document.createElement('div'); d.id = 'xmHud'; ($('#hud') || document.body).appendChild(d); } if (d.textContent !== t) d.textContent = t; }
let _xmHudT = 0; V33_TICKS.push(dt => { _xmHudT += dt || 0; if (_xmHudT < 0.5) return; _xmHudT = 0; if (G.P) xmHudSet(); });
// flecha guía hacia el objetivo de la misión
function xmGuide() { const S = xmS(), M = G.map; if (!xmLive() || !M) return null; if (S.st >= 8) { const D = xmDaily(); if (D && !D.done && M.isWorld) { const w = D.who.find(k => !D.got.includes(k)); return w ? { npc: w } : null; } return null; }
  if (!S.st) return M.isWorld ? { loc: XM_ALB.portal } : null; if (M.id === 'xm_polo' || M.id === 'xm_fab') { if (S.ok || S.st === 7) return M.id === 'xm_fab' ? { loc: [15, 20] } : { loc: XMP.santa }; if (S.st === 5) return { loc: XMP.portal }; const m = XM_MIS[S.st]; if (m && m.at) { if (M.id === 'xm_fab' && S.st !== 1) return { loc: [15, 20] }; return { loc: m.at() }; } return null; }
  if (M.isWorld) { if (S.st === 5 && !S.ok) { const w = XM_DELIV.find(k => !S.dl[k]); return w ? { npc: w } : { loc: XM_ALB.portal }; } if (S.st < 8) return { loc: XM_ALB.portal }; } return null; }
hookBefore('drawGuide', (cx, cy) => { const M = G.map; if (!M || M.isWorld || !(M.id === 'xm_polo' || M.id === 'xm_fab')) return; const t = xmGuide(); if (t && t.loc && typeof drawWpArrow === 'function') drawWpArrow(cx, cy, t.loc); return HOOK_SKIP; });
// en el mundo: si no sigues otra misión, la flecha apunta a lo de Navidad (cuando estás en Albor o tienes reparto)
hookAround('guideTarget', (next) => { const r = next(); if (r) return r; try { const P = G.P; if (!xmLive() || !G.map || !G.map.isWorld || !xmEvTracked()) return r; const S = xmS(); const near = Math.hypot(P.x / 16 - XM_ALB.portal[0], P.y / 16 - XM_ALB.portal[1]) < 40; if ((S.st === 5 && !S.ok) || (S.st >= 8 && xmDaily() && !xmDaily().done) || (near && S.st < 8)) { const t = xmGuide(); if (t) return Object.assign({ label: xmMisText() }, t); } } catch (e) { errOnce('xmguide', e); } return r; });

// ---------------- la cinemática de llegada ----------------
function xmIntro() { const M = G.map, P = G.P, S = xmS(); if (M.id !== 'xm_polo') return; const santa = M.santa; if (!santa) return; const first = !S.st;   // 8.13: se puede repetir (Saltar ⏭)
  // Papá Noel sale de la fábrica y viene hacia ti; dos duendes corren detrás
  santa.x = XMP.fabDoor[0] * 16 + 8; santa.y = (XMP.fabDoor[1] + 1) * 16 + 8; santa.dir = 'down';
  const e0 = G.ents.find(e => e.id === 'xm_elf0' && e.map === M.id), e3 = G.ents.find(e => e.id === 'xm_elf3' && e.map === M.id);
  if (e0) { e0.x = 31 * 16; e0.y = 14 * 16; e0.xcKeep = e0.xmPath; e0.xmPath = null; } if (e3) { e3.x = 34 * 16; e3.y = 14 * 16; e3.xcKeep = e3.xmPath; e3.xmPath = null; }
  const PN = XM_NPC.xm_santa[0];
  xmCine([
    { cam: [32, 30], wait: 0.6 }, { anim: 'P', an: 'wave', tt: 0.9 },
    { say: 'P', tx: L2('¿Dónde estoy? Qué frío... ¡y cuántas luces!', 'Where am I? So cold... and so many lights!') },
    { cam: [32, 15], wait: 1.0 }, { fn: () => { santa.anim = 'cheer'; } }, { say: santa, n: PN, tx: L2('¡Jo, jo, jo! ¡Un visitante de Albor!', 'Ho, ho, ho! A visitor from Albor!') },
    { walk: santa, to: [32, 32], sp: 44, d: 'down' }, { fn: () => { if (e0) { e0.xmTag = 'e0'; } if (e3) e3.xmTag = 'e3'; } },
    { walk: 'P', to: [32, 36], sp: 40, d: 'up', nocam: 1 }, { face: santa, d: 'down' },
    { say: santa, n: PN, tx: L2('Bienvenido al Polo Norte. Soy Papá Noel, y estos traviesos son mis duendes.', 'Welcome to the North Pole. I\'m Santa Claus, and these rascals are my elves.') },
    { walk: e0 || 'P', to: [30, 33], sp: 70, nocam: 1 }, { walk: e3 || 'P', to: [34, 33], sp: 70, nocam: 1 }, { anim: e0 || 'P', an: 'cheer', tt: 0.1 }, { anim: e3 || 'P', an: 'wave', tt: 0.1 },
    { say: e0 || santa, tx: L2('¡Hola! ¿Vienes a ayudar? ¡Di que sí, di que sí!', 'Hi! Are you here to help? Say yes, say yes!') },
    { say: santa, n: PN, tx: L2('Te cuento lo que pasa: esta noche se apagó el Gran Árbol de la plaza y alguien se llevó su Estrella.', 'Here\'s what happened: tonight the Great Tree in the square went dark, and someone took its Star.') },
    { cam: [32, 22], wait: 1.2 }, { cam: santa, say: santa, n: PN, tx: L2('Sin la Estrella, los trineos no encuentran el camino y los regalos se mezclan. ¡Y faltan pocos días!', 'Without the Star, the sleighs can\'t find their way and the gifts get mixed up. And there are only a few days left!') },
    { say: 'P', tx: L2('¡Yo te ayudo! ¿Por dónde empiezo?', 'I\'ll help you! Where do I start?') },
    { anim: santa, an: 'cheer', tt: 1.0 }, { say: santa, n: PN, tx: L2('¡Así me gusta! Empieza en la fábrica: Ramita necesita manos para envolver regalos. Cada vez que me ayudes, tendrás tu regalo.', 'That\'s the spirit! Start at the factory: Twig needs hands to wrap gifts. Every time you help me, you\'ll get a gift.') },
    { fn: () => { if (first) { S.st = 1; S.ok = 0; markDirty(true); } } },
    { walk: santa, to: [XMP.santa[0], XMP.santa[1] + 1], sp: 40, d: 'down', nocam: 1 }, { cam: 'P', wait: 0.4 },
  ], () => { if (e0) { e0.xmPath = e0.xcKeep; e0.xmTag = null; } if (e3) { e3.xmPath = e3.xcKeep; e3.xmTag = null; } if (first) banner('🎄 ' + XMT.name(), XM_MIS[1].go()); xmHudSet(); });
}

// ---------------- diálogos ----------------
const XM_REW = (n) => { if (!xmS().rep) for (let k = 0; k < (n || 1); k++) giveItem('xm_regalo', 1); giveItem('xm_cascabel', 10 * (n || 1)); /* 8.16: al repetir la historia, solo cascabeles */ if (typeof xmMis === 'function') xmMis(); };
function xmSantaTalk() { const S = xmS(), PN = XM_NPC.xm_santa[0], M = G.map, santa = G.ents.find(e => e.id === 'xm_santa' && e.map === M.id);
  closeDialog(); if (!santa) return;
  const line = (tx) => ({ say: santa, n: PN, tx }), pl = (tx) => ({ say: 'P', tx });
  if (S.st === 0) { xmIntro(); return; }
  if (S.st === 7) { xmFinale(); return; }
  if (!S.ok) { xmCine([{ face: santa, d: 'down' }, line(XM_MIS[S.st].go())]); return; }
  // misión hecha: regalo y la siguiente
  const next = S.st + 1, T = {
    1: [L2('¡Qué lazos tan bonitos! Ramita dice que eres más rápido que tres duendes juntos.', 'Such pretty bows! Twig says you\'re faster than three elves put together.'), L2('Ahora un problema peludo: mis renos se han escapado. ¿Me ayudas a encontrarlos?', 'Now a furry problem: my reindeer have run off. Will you help me find them?')],
    2: [L2('¡Copito, Avellana y Trueno, en casa! Ya me imaginaba que te harían caso.', 'Snowflake, Hazel and Thunder, home again! I knew they\'d listen to you.'), L2('Los duendes te han retado a una guerra de bolas de nieve. Es tradición... y nunca pierden. ¿O sí?', 'The elves have challenged you to a snowball fight. It\'s tradition... and they never lose. Or do they?')],
    3: [L2('¡Jo, jo! ¡Ganaste a los duendes! Llevan una semana sin parar de hablar de ello.', 'Ho, ho! You beat the elves! They\'ll be talking about it all week.'), L2('El lago helado brilla con estrellas caídas del Gran Árbol. ¡Recógelas patinando!', 'The frozen lake is sparkling with stars that fell from the Great Tree. Skate and collect them!')],
    4: [L2('¡Doce estrellas! El árbol ya brilla un poco más.', 'Twelve stars! The tree is shining a little brighter.'), L2('Mis trineos no salen sin la Estrella, así que necesito un cartero de confianza. Lleva estos regalos a tus vecinos de Albor.', 'My sleighs can\'t leave without the Star, so I need a trusty courier. Take these gifts to your neighbours in Albor.')],
    5: [L2('¡Todos contentos en Albor! Pero ya sé quién se llevó la Estrella...', 'Everyone in Albor is happy! But now I know who took the Star...'), L2('Krampus. Vive en la cueva del noreste y odia la Navidad. Ten cuidado: es fuerte, pero tú lo eres más.', 'Krampus. He lives in the cave in the north-east and hates Christmas. Be careful: he\'s strong, but you\'re stronger.')],
    6: [L2('¡La Estrella!', 'The Star!'), ''] }[S.st];
  const steps = [{ face: santa, d: 'down' }, { anim: santa, an: 'cheer', tt: 0.8 }, line(T[0]), { fn: () => { XM_REW(1); } }];
  if (T[1]) steps.push(line(T[1]));
  if (S.st === 4) steps.push({ fn: () => { giveItem('xm_paquete', 4); } }, pl(L2('¡Voy volando! Bueno... andando.', 'I\'ll fly there! Well... walk.')));
  steps.push({ fn: () => { S.st = next; S.ok = 0; S.wr = 0; markDirty(true); if (next === 2) xmEnterPolo(G.map); } });
  xmCine(steps, () => { const m = XM_MIS[next]; if (m) banner('🎄 ' + m.n(), m.go()); xmHudSet(); }); }
it('xm_paquete', { n: L2('Paquete de Papá Noel', 'Santa\'s parcel'), t: 'quest', stack: true, price: 0, rar: 3, icon: ['xmi', 'gift'], quest: 1, d: L2('Un regalo para un vecino de Albor. Entrégaselo hablando con él.', 'A gift for a neighbour in Albor. Hand it over by talking to them.') });
DLG_HOOKS.push((npc, opts) => { if (!xmLive()) return; const S = xmS(), id = npc.id;
  if (id === 'xm_santa') { opts.unshift({ label: '<b class="q">!</b> ' + (S.ok || S.st === 7 ? L2('Hablar de la misión', 'Talk about the quest') : S.st >= 8 ? L2('¿Qué hay de nuevo?', 'What\'s new?') : L2('¿Qué hago ahora?', 'What do I do now?')), cls: 'quest', fn: () => S.st >= 8 ? xmDailyTalk() : xmSantaTalk() }); }
  if (id === 'xm_noel') opts.unshift({ label: '🍪 ' + L2('Puesto de la Señora Noel (cascabeles)', 'Mrs. Claus\'s stall (bells)'), fn: () => { closeDialog(); xmShop(); } });
  if (id === 'xm_ramita' && S.st === 1 && !S.ok) opts.unshift({ label: '<b class="q">!</b> ' + L2('¿Cómo envuelvo regalos?', 'How do I wrap gifts?'), cls: 'quest', fn: () => { closeDialog(); xmCine([{ say: npc, tx: L2('¡Por fin, ayuda! Ve a una mesa de envolver (las de papel de colores) y pulsa su botón. Dobla, pega y pon el lazo justo a tiempo.', 'Help at last! Go to a wrapping table (the ones with coloured paper) and press its button. Fold, tape and add the bow right on time.') }, { say: npc, tx: L2('Envuelve 8 regalos y te ganas el respeto de todos los duendes. Y una galleta.', 'Wrap 8 gifts and you\'ll earn the respect of every elf. And a cookie.') }]); } });
  // repartir regalos en Albor (misión 5 y repartos diarios)
  if (S.st === 5 && !S.ok && XM_DELIV.includes(id) && !S.dl[id]) opts.unshift({ label: '🎁 ' + L2('Entregar el regalo de Papá Noel', 'Hand over Santa\'s gift'), cls: 'quest', fn: () => xmDeliver(npc, () => { S.dl[id] = 1; takeItem('xm_paquete', 1); if (Object.keys(S.dl).length >= 4) { S.ok = 1; banner('🎄 ' + L2('¡Regalos entregados!', 'Gifts delivered!'), L2('Vuelve al Polo Norte con Papá Noel.', 'Go back to Santa at the North Pole.')); } markDirty(true); }) });
  const D = S.st >= 8 && xmDaily(); if (D && !D.done && D.who.includes(id) && !D.got.includes(id)) opts.unshift({ label: '🎁 ' + L2('Entregar el regalo del día', 'Hand over today\'s gift'), cls: 'quest', fn: () => xmDeliver(npc, () => { D.got.push(id); if (D.got.length >= D.who.length) { D.done = 1; XM_REW(1); banner('🎁 ' + L2('¡Reparto del día terminado!', 'Today\'s delivery done!'), L2('Papá Noel te manda un regalo y cascabeles.', 'Santa sends you a gift and bells.')); } markDirty(true); }) });
});
// entrega con una mini cinemática: el vecino abre el regalo y se alegra
function xmDeliver(npc, done) { closeDialog(); const nm = npc.def.n, P = G.P; const R = [L2('¿Un regalo de Papá Noel? ¡Para mí! ¡Gracias!', 'A gift from Santa? For me! Thank you!'), L2('¡Una bufanda de lana! Justo lo que necesitaba este invierno.', 'A wool scarf! Just what I needed this winter.'), L2('¡Galletas de jengibre! Prometo compartirlas... alguna.', 'Gingerbread cookies! I promise to share them... some.'), L2('¡Qué ilusión! Dile a Papá Noel que este año me porté bien.', 'How exciting! Tell Santa I was good this year.')];
  xmCine([{ face: 'P', d: npc.y < P.y ? 'up' : 'down' }, { anim: 'P', an: 'gather', tt: 0.6 }, { fn: () => { burst(npc.x, npc.y - 18, 18, { sp: 60, up: 50, g: 80, life: 0.9, c: ['#ff3a4a', '#ffd23a', '#3ad06a', '#ffffff'] }); sfx('coin'); } }, { anim: npc, an: 'idle', tt: 0.3 }, { say: npc, n: nm, tx: R[(hash2(npc.x | 0, npc.y | 0, 5) * R.length) | 0] }], () => { npc.scene = npc.xmNpc ? 1 : 0; done(); xmHudSet(); }); }

// ---------------- la tienda de la Señora Noel ----------------
const XM_SHOP = [['xm_regalo', 80], ['xm_chocolate', 4], ['xm_galleta', 3], ['paneton', 6]];
function xmShop() { const P = G.P, have = countItem('xm_cascabel');
  const rows = XM_SHOP.filter(([id]) => ITEMS[id]).map(([id, c]) => `<button class="btn xmsb" data-i="${id}" data-c="${c}" ${have < c ? 'disabled' : ''} style="display:flex;align-items:center;gap:.5em;width:100%;margin:.25em 0">${iconHTML(ITEMS[id].icon, 32)}<span style="flex:1;text-align:left">${esc(ITEMS[id].n)}</span><b>${c} 🔔</b></button>`).join('');
  xMsg('🍪 ' + XM_NPC.xm_noel[0], `<p>${L2('Tienes', 'You have')} <b>${have}</b> 🔔 ${esc(ITEMS.xm_cascabel.n)}.</p>${rows}<p style="opacity:.75;font-size:.85em">${L2('Los regalos traen ropa navideña o habilidades de temporada que aún no tienes. Nunca se repiten.', 'Gifts hold Christmas clothes or seasonal skills you don\'t have yet. They never repeat.')}</p>`);
  for (const b of document.querySelectorAll('.xmsb')) b.onclick = () => { const c = +b.dataset.c; if (countItem('xm_cascabel') < c) return; takeItem('xm_cascabel', c); giveItem(b.dataset.i, 1); sfx('coin'); markDirty(true); xmShop(); }; }

// ---------------- misión 2: renos ----------------
V33_TICKS.push(() => { const M = G.map, P = G.P, S = P && xmS(); if (!M || M.id !== 'xm_polo' || S.st !== 2 || S.ok || XCN.on) return;
  for (const e of G.ents) if (e.type === 'xmren' && e.lost && e.map === M.id && Math.hypot(e.x - P.x, e.y - P.y) < 26) { e.lost = 0; S.rn[e.ri] = 1; markDirty(true); sfx('coin'); const nm = XM_REN[e.ri][0];
    floatText(e.x, e.y - 40, '♥ ' + nm, '#ffd23a'); e.hx = (6 + e.ri * 3) * 16 + 8; e.hy = 25 * 16 + 10; e.goto = [e.hx, e.hy]; e.sp = 90;
    if (Object.keys(S.rn).length >= 3) { S.ok = 1; banner('🦌 ' + L2('¡Todos los renos en casa!', 'All reindeer home!'), L2('Vuelve con Papá Noel.', 'Go back to Santa.')); } else toast('🦌 ' + nm + ' ' + L2('vuelve al establo', 'heads back to the stable') + ' (' + Object.keys(S.rn).length + '/3)', 'quest'); xmHudSet(); } });

// ---------------- final: la Estrella en el Gran Árbol ----------------
function xmFinale() { const M = G.map, S = xmS(), santa = M.santa, PN = XM_NPC.xm_santa[0]; if (!santa || M.id !== 'xm_polo') return;
  const elves = G.ents.filter(e => e.map === M.id && /^xm_elf/.test(e.id || ''));
  xmCine([{ walk: santa, to: [31, 27], sp: 40, d: 'up' }, { walk: 'P', to: [33, 27], sp: 40, d: 'up', nocam: 1 },
    { say: santa, n: PN, tx: L2('Ha llegado el momento. ¿Quieres hacer los honores?', 'The moment has come. Would you like to do the honours?') },
    { anim: 'P', an: 'cast', tt: 0.8 }, { fn: () => { S.st = 8; S.ok = 0; markDirty(true); sfx('level'); const P = G.P; for (let k = 0; k < 5; k++) setTimeout(() => burst(32 * 16 + 8, 23 * 16 - 100 - k * 10, 30, { sp: 110, up: 60, g: 40, life: 1.4, c: ['#ffd23a', '#ff3a4a', '#3ad06a', '#4aa8ff', '#ffffff'] }), k * 300); } },
    { cam: [32, 18], wait: 1.4 }, { fn: () => { for (const e of elves) { e.anim = 'cheer'; e.xcHold = 1; } santa.anim = 'cheer'; } },
    { say: santa, n: PN, tx: L2('¡Mira cómo brilla! ¡Jo, jo, jo! ¡La Navidad está salvada!', 'Look at it shine! Ho, ho, ho! Christmas is saved!') },
    { say: santa, n: PN, tx: L2('Gracias, de corazón. Toma, esto es para ti. Y vuelve cada día: siempre tengo regalos que repartir.', 'Thank you, from the bottom of my heart. Here, this is for you. And come back every day: I always have gifts to deliver.') },
    { fn: () => { XM_REW(2); } }, { anim: 'P', an: 'cheer', tt: 1.4 }], () => { for (const e of elves) { e.anim = e.xmWork || 'idle'; e.xcHold = 0; } banner('⭐ ' + L2('¡Navidad salvada!', 'Christmas saved!'), L2('Cada día Papá Noel tiene un reparto nuevo. Los minijuegos dan cascabeles.', 'Every day Santa has a new delivery. The minigames give bells.')); xmHudSet(); }); }

// ---------------- después de la historia: el reparto del día (fecha real) ----------------
function xmDaily() { const S = xmS(); if (S.st < 8) return null; const day = xmToday(); if (!S.dy || S.dy.d !== day) { const pool = XM_DPOOL.filter(k => NPCS[k]); const who = []; let h = day; while (who.length < 4 && pool.length) { h = (h * 1103515245 + 12345) >>> 0; who.push(pool.splice(h % pool.length, 1)[0]); } S.dy = { d: day, who, got: [], done: 0, on: 0 }; }
  return S.dy.on ? S.dy : null; }
function xmDailyTalk() { const S = xmS(); closeDialog(); xmDaily(); const D = S.dy, santa = G.ents.find(e => e.id === 'xm_santa' && e.map === G.map.id), PN = XM_NPC.xm_santa[0];
  if (D.done) { xmCine([{ say: santa, n: PN, tx: L2('¡Hoy ya repartiste todo! Vuelve mañana. Mientras, los minijuegos dan cascabeles para el puesto de mi esposa.', 'You\'ve delivered everything today! Come back tomorrow. Meanwhile, the minigames give bells for my wife\'s stall.') }]); return; }
  if (D.on) { xmCine([{ say: santa, n: PN, tx: L2('Te faltan: ', 'Still to go: ') + D.who.filter(k => !D.got.includes(k)).map(k => NPCS[k].n).join(', ') + '.' }]); return; }
  xmCine([{ say: santa, n: PN, tx: L2('¡Jo, jo! Hoy tengo regalos para ', 'Ho, ho! Today I have gifts for ') + D.who.map(k => NPCS[k].n).join(', ') + L2(', en Albor. ¿Me ayudas?', ', in Albor. Will you help me?') }, { fn: () => { D.on = 1; markDirty(true); } }], () => xmHudSet()); }

// ---------------- Pino y el portal en Albor ----------------
function xmAlborSetup() { const W = G.world; if (!W || W.xmDone) return; W.xmDone = 1; if (!xmOn()) return;
  const [px, py] = XM_ALB.portal; G.ents.push({ type: 'xmf', fk: 'portal', x: px * 16 + 8, y: py * 16 + 14, map: 'world', noShadow: 1, xmf: 1 });
  ipObj(W, 'rs7_inv', px, py, { solid: false, xact: 'xm_portal' }); W.solidO[py * W.w + px] = 0;
  const e = spawnNPC('xm_pino', (px + 2) * 16 + 8, (py + 1) * 16 + 4, 'world', { face: 'left' }); if (e) { e.scene = 1; e.xmNpc = 1; e.anim = 'wave'; e.xmWork = 'wave'; } }
XACT.xm_portal = [() => '🌀 ' + L2('Portal navideño: ir al Polo Norte', 'Christmas portal: go to the North Pole'), 'ways', () => xmGoPolo()];
hookAfter('startGame', () => { try { xmAlborSetup(); } catch (e) { errOnce('xmalb', e); } });
XACT.xm_casa = [() => '🏠 ' + L2('Casa de Papá Noel', 'Santa\'s house'), 'house', () => xMsg('🏠 ' + L2('Casa de Papá Noel', 'Santa\'s house'), L2('Huele a galletas y a chimenea. En la puerta cuelga un cartel: «Volvemos en Nochebuena. Si es urgente, pregunte en la fábrica».', 'It smells of cookies and a fireplace. A sign hangs on the door: "Back on Christmas Eve. If it\'s urgent, ask at the factory."'))];
XACT.xm_trineo = [() => '🛷 ' + L2('Mirar el trineo', 'Look at the sleigh'), 'ways', () => { const S = xmS(); xMsg('🛷 ' + L2('El trineo de Papá Noel', 'Santa\'s sleigh'), S.st >= 8 ? L2('Cargado hasta arriba y con la Estrella guiando el camino. ¡Listo para Nochebuena!', 'Loaded to the top, with the Star guiding the way. Ready for Christmas Eve!') : L2('Cargado de regalos, pero sin la Estrella del Gran Árbol los renos no saben hacia dónde volar.', 'Loaded with gifts, but without the Great Tree\'s Star the reindeer don\'t know which way to fly.')); }];
XACT.xm_arbol = [() => '🎄 ' + L2('Gran Árbol', 'Great Tree'), 'star', () => { const S = xmS(); xMsg('🎄 ' + L2('Gran Árbol del Polo Norte', 'Great Tree of the North Pole'), S.st >= 8 ? L2('Brilla con todas sus luces y la Estrella en lo alto. Desde aquí se ve hasta Albor.', 'It shines with all its lights and the Star on top. You can see it from Albor.') : L2('Le faltan luces y la Estrella. Cada misión que completes encenderá una parte.', 'It is missing lights and its Star. Each quest you complete lights up a part.')); }];
XACT.xm_lista = [() => '📜 ' + L2('Leer la lista de Papá Noel', 'Read Santa\'s list'), 'book', () => xMsg('📜 ' + L2('La lista', 'The list'), L2('Una lista larguísima de nombres con marcas verdes. Encuentras el tuyo: «', 'A very long list of names with green ticks. You find yours: "') + esc(G.P.name) + L2('» — ✔ bueno. Al lado alguien ha dibujado una galleta.', '" — ✔ good. Someone has drawn a cookie next to it.'))];
XACT.xm_cesta = [() => '🧺 ' + L2('Cesta de juguetes', 'Toy basket'), 'bag', () => toast(L2('Juguetes recién salidos de la cinta, listos para envolver.', 'Toys fresh off the belt, ready to be wrapped.'), 'info')];
